/* ===== РИСОВАНИЕ УРОВНЕЙ (режим «уровень»): новые препятствия, платформы, подсказки =====
   Фон, земля, байты, баги, HUD и герой берутся из GameArt / GameSpark (общий стиль 0.7.x: чёрный, серый, белый, красный только для опасности).
   Здесь только то, чего там нет: платформы уровня, стена, ворота, договоры, прыгуны, записи, чекпоинт, контейнер, Потеряшка, тьма, подсказки.
   Логику не трогает. Правило честности: тьма и фон никогда не скрывают опасности, платформы и края ям. */
const GameLevelView=(()=>{
 const A=()=>GameArt,TAU=6.2832;
 const PE={PH:24,PX:80};/* для GameSpark / GameArt.parts: PX подставляется каждый кадр */
 function lines(ctx,n,maxW){
  if(n.lw===maxW&&n.ln)return n.ln;
  const out=[];let cur='';
  for(const w of String(n.text||'').split(' ')){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){out.push(cur);cur=w}else cur=t}
  if(cur)out.push(cur);n.lw=maxW;n.ln=out;return out}
 const wrapX=(x,W,pad)=>{const m=W+pad*2;return((x%m)+m)%m-pad};
 /* добавка к сценам GameArt для глав 2 и 3 (серые): лента вызовов стека, стеклянные панели и манекены Кэша */
 function extra(ctx,S,W,H,gy,t,ch){
  const X=S.x;
  if(ch===2){ctx.globalAlpha=.2;ctx.fillStyle='#b8bac0';ctx.font='600 9px monospace';ctx.textAlign='left';
   const fn=['main()','render()','push()','update()','pop()','call()','run()','load()'];for(let i=0;i<9;i++)ctx.fillText(fn[i%8],6,((i*40+t*18)%(gy-10))+8);ctx.globalAlpha=1}
  else if(ch===3){
   for(let i=0;i<5;i++){const x=wrapX(i*130-X*.16,W,60);ctx.globalAlpha=.07;ctx.fillStyle='#f1f2f4';ctx.fillRect(x-22,50,44,gy-50);ctx.globalAlpha=.1;ctx.beginPath();ctx.moveTo(x-22,50);ctx.lineTo(x-4,50);ctx.lineTo(x-22,gy-50);ctx.closePath();ctx.fill()}
   ctx.globalAlpha=.55;ctx.fillStyle='#16161a';
   for(let i=0;i<4;i++){const x=wrapX(i*170+40-X*.3,W,50),y=gy-18;ctx.beginPath();ctx.arc(x,y-30,8,0,TAU);ctx.fill();ctx.fillRect(x-8,y-22,16,28);ctx.fillRect(x-10,y+6,6,12);ctx.fillRect(x+4,y+6,6,12);
    const lk=Math.max(-2,Math.min(2,(S.px-x)/60));ctx.fillStyle='#e0262b';ctx.fillRect(x-4+lk,y-32,2,2);ctx.fillRect(x+2+lk,y-32,2,2);ctx.fillStyle='#16161a'}
   ctx.globalAlpha=1}}
 /* ---------- платформы ---------- */
 function dashed(ctx,x,y,w,al){ctx.globalAlpha=al;ctx.strokeStyle='#b8bac0';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);ctx.strokeRect(x+.5,y+.5,w,12);ctx.setLineDash([]);ctx.globalAlpha=1}
let KICK=0;   /* удар бита 0..1 (GameMusic.beatKick), только рисунок */
 function plat(ctx,S,q,W,gy,t){
  let x=q.cx-S.x;const w=q.w,y=gy-q.cur;if(x>W+60||x+w<-60||q.dead)return;
  if(q.k==='fake'){dashed(ctx,x,y,w,.4);return}
  let st='',al=1,oy=0;if(S.landQ===q){const kk=(S.t-S.landT)/.14;if(kk>=0&&kk<1)oy=3.5*Math.sin(kk*Math.PI)}
  if(q.k==='blink'){const c=(S.t+q.ph)%q.per;if(c>=q.on){dashed(ctx,x,y,w,.25);return}if(c>q.on-.7){st='warn';if(Math.sin(t*30)>0)al=.4}}
  if(q.fs===1){st='warn';x+=Math.sin(t*60)*1.6}
  if(q.fs===2)al=Math.max(0,1-q.drop/160);
  if(q.tone==='stale')st='stale';else if(q.tone==='fresh')st='lit';
  ctx.globalAlpha=al;A().plat(ctx,x,y+oy,w,10,st);
  if(KICK>0){ctx.globalAlpha=KICK*.3*al;ctx.fillStyle='#ffffff';ctx.fillRect(x,y+oy-1,w,2)}
  if(q.k==='lift'||q.k==='mv'){ctx.fillStyle='rgba(241,242,244,.7)';const m=x+w/2;if(q.k==='lift'){ctx.fillRect(m-1,y+oy-9,2,6);ctx.beginPath();ctx.moveTo(m-4,y+oy-8);ctx.lineTo(m,y+oy-13);ctx.lineTo(m+4,y+oy-8);ctx.fill()}else ctx.fillRect(m-9,y+oy-8,18,2)}
  ctx.globalAlpha=1}
 /* ---------- предметы, которых нет в GameArt ---------- */
 function item(ctx,S,it,W,gy,t,font,dark,th){
  const k=it.t,C=A().C,glow=A().glowDot;let x=it.x-S.x;
  if(k==='mm'){const x0=x,x1=x+it.w;if(x1<-20||x0>W+20)return;const a0=Math.max(0,x0),a1=Math.min(W,x1);
   ctx.save();ctx.globalAlpha=.10+.03*Math.sin(t*2);ctx.fillStyle='#8f7bff';ctx.fillRect(a0,0,a1-a0,gy);ctx.restore();
   const pw=S.x+S.px-it.x;if(pw>0&&pw<it.w&&S.def&&S.def.txt&&S.def.txt.mem){ctx.save();ctx.globalAlpha=.9;ctx.fillStyle='#e6e1ff';ctx.font='600 11px '+font;ctx.textAlign='center';ctx.fillText(S.def.txt.mem,W/2,96);ctx.restore()}
   return}
  if(k==='proj'&&!it.go){if(it.wn){const y=gy-it.h-7,a=.5+.5*Math.abs(Math.sin(t*14));ctx.globalAlpha=a;glow(ctx,W-18,y,26,C.red,.6);ctx.fillStyle=C.red;ctx.beginPath();ctx.moveTo(W-6,y);ctx.lineTo(W-22,y-9);ctx.lineTo(W-22,y+9);ctx.closePath();ctx.fill();ctx.fillStyle='#f1f2f4';ctx.fillRect(W-36,y-5,9,10);ctx.fillRect(W-38,y-8,13,2);ctx.globalAlpha=1}return}
  if(x<-60||x>W+80)return;
  const y=gy-it.h;
  if(it.decoy){ctx.save();ctx.globalAlpha=.42;ctx.fillStyle='#8a8c93';ctx.beginPath();ctx.moveTo(x-9,gy);ctx.lineTo(x,gy-22);ctx.lineTo(x+9,gy);ctx.closePath();ctx.fill();ctx.restore();return}
   if(it.echo){ctx.save();ctx.globalAlpha=.5+.25*Math.sin(t*8);ctx.strokeStyle=C.red;ctx.lineWidth=1.5;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(x-9,gy);ctx.lineTo(x,gy-22);ctx.lineTo(x+9,gy);ctx.closePath();ctx.stroke();ctx.restore();return}
   /* потолочные шипы и баги: торчат вниз от потолка */
  if(it.ceil){const hh=k==='spike'?12:22,w=k==='spike'?7:9;glow(ctx,x,GameEngine.CEIL+hh/2,hh*1.2,C.red,dark?.5:.3);ctx.fillStyle=C.red;ctx.beginPath();ctx.moveTo(x-w,GameEngine.CEIL);ctx.lineTo(x+w,GameEngine.CEIL);ctx.lineTo(x,GameEngine.CEIL+hh);ctx.closePath();ctx.fill();return}
  /* батут: серая плита с пружиной */
  if(k==='pad'){const w=it.w;ctx.fillStyle='#8a8c93';ctx.fillRect(x-w/2,gy-6,w,6);ctx.strokeStyle='#f1f2f4';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<4;i++){const yy=gy-8-i*4;ctx.moveTo(x-w/2+6,yy);ctx.lineTo(x+w/2-6,yy-2)}ctx.stroke();return}
  /* хрупкий блок: полупрозрачный куб с трещиной */
  if(k==='frag'){const yT=gy-it.h-40;ctx.fillStyle='rgba(241,242,244,.12)';ctx.fillRect(x-20,yT,40,40);ctx.strokeStyle='#d4d6db';ctx.lineWidth=1.5;ctx.strokeRect(x-20,yT,40,40);ctx.beginPath();ctx.moveTo(x-6,yT+8);ctx.lineTo(x+2,yT+18);ctx.lineTo(x-2,yT+30);ctx.stroke();return}
  /* магнитная стена: вертикальная плита 110 px с полосами */
  if(k==='mg'){const base=gy-it.h,tp=base-110;glow(ctx,x,base-55,50,'#ffffff',dark?.35:.2);ctx.fillStyle='#8a8c93';ctx.fillRect(x-7,tp,14,110);ctx.fillStyle='#16161a';for(let j=0;j<110;j+=12)ctx.fillRect(x-7,tp+j,14,2);ctx.fillStyle='#f1f2f4';ctx.fillRect(x-7,tp,14,2);return}
  /* портал-инвертор: рамка в воздухе (внутри — серый провал) */
  if(k==='inv'){const a=it.used?.35:.6+.3*Math.sin(t*5);glow(ctx,x,y-45,60,'#ffffff',a*.45);ctx.strokeStyle='#f1f2f4';ctx.lineWidth=3;ctx.strokeRect(x-14,y-90,28,90);ctx.globalAlpha=a;ctx.fillStyle='#16161a';ctx.fillRect(x-11,y-87,22,84);ctx.globalAlpha=1;return}
  /* ускоритель: плита с бегущими стрелками >>> */
  if(k==='bo'){const w=it.w;ctx.fillStyle='#16161a';ctx.fillRect(x-w/2,gy-6,w,6);ctx.fillStyle='#f1f2f4';const sh=(t*60)%18;for(let i=0;i<5;i++){const cx0=x-w/2+10+i*18+sh-18;if(cx0<x-w/2||cx0>x+w/2)continue;ctx.beginPath();ctx.moveTo(cx0,gy-20);ctx.lineTo(cx0+6,gy-14);ctx.lineTo(cx0,gy-8);ctx.lineTo(cx0+2,gy-14);ctx.closePath();ctx.fill()}return}
  /* световой провод: тонкая линия с блоками на концах */
  if(k==='line'){const yL=gy-it.h;ctx.strokeStyle='#f1f2f4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,yL);ctx.lineTo(x+it.w,yL);ctx.stroke();ctx.fillStyle='#8a8c93';ctx.fillRect(x-3,yL-3,6,6);ctx.fillRect(x+it.w-3,yL-3,6,6);return}
  if(k==='byte'||k==='gold'||k==='bug'||k==='door'||k==='shield'||k==='magnet'){
   if(k==='bug'&&dark)glow(ctx,x,gy-14,34,C.red,.5);
   if(k==='byte'&&dark)glow(ctx,x,y,30,'#ffffff',.35);
   if(k==='gold'&&KICK>0)glow(ctx,x,y,22+10*KICK,'#ffd75a',.45*KICK);
   A().item(ctx,k==='bug'?Object.assign({},it,{ang:Math.max(0,1-Math.abs(it.x-S.x-S.px)/150)}):it,x,y,gy,t,S.H,th);
   if(k==='door'&&S.doorOpen>0){const op=S.doorOpen;glow(ctx,x,gy-32,70,'#ffffff',.25+.5*op);ctx.fillStyle='rgba(255,255,255,'+(.2+.6*op)+')';ctx.fillRect(x-20,gy-60,40,56)}
   return}
  if(k==='wall'){const h=it.hh,hw=9;glow(ctx,x,gy-h/2,h*.7,'#9fe3ff',dark?.35:.18);
   ctx.save();ctx.beginPath();ctx.moveTo(x-hw,gy);ctx.lineTo(x-hw,gy-h+12);ctx.lineTo(x,gy-h);ctx.lineTo(x+hw,gy-h+12);ctx.lineTo(x+hw,gy);ctx.closePath();
   const gg=ctx.createLinearGradient(x-hw,0,x+hw,0);gg.addColorStop(0,'#e8f6ff');gg.addColorStop(.5,'#6c8aa8');gg.addColorStop(1,'#1d2a38');ctx.fillStyle=gg;ctx.fill();
   ctx.strokeStyle='rgba(180,230,255,.75)';ctx.lineWidth=1;ctx.stroke();
   ctx.strokeStyle=C.red;ctx.lineWidth=1.5;ctx.beginPath();for(let j=0;j<3;j++){const yy=gy-h*(.28+.22*j);ctx.moveTo(x-hw+2,yy);ctx.lineTo(x+(j%2?2:-2),yy-6);ctx.lineTo(x+hw-2,yy-2)}ctx.stroke();
   ctx.restore();return}
  /* шипы «битых файлов» и блок, который едет по рельсам (уровни 31+) */
  /* лазер: предупреждение пунктиром, вспышка — яркий луч; падающий блок: метка на земле, потом блок */
  if(k==='laser'){const ph=((S.t+it.ph)%it.per+it.per)%it.per,st=it.act?'on':(ph<1.1?'warn':'off');
   glow(ctx,x,gy-it.h-9,it.w*(it.act?1.2:.6),C.red,it.act?.7:.2);
   GameChapter.bus(ctx,x,gy,th,it.w,-it.h-9,st,t);
   return}
  if(k==='saw'){glow(ctx,x,gy-9,26,'#9fe3ff',dark?.4:.2);GameChapter.cooler(ctx,x,gy-9,th,t,true,14,.76);return}
  if(k==='drop'){const ph=((S.t+it.ph)%it.per+it.per)%it.per,wn=it.fast?.5:.8;
   if(ph<wn){ctx.globalAlpha=.5;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,gy+1,16,4,0,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=C.red;ctx.strokeRect(x-13,gy-26-0,26,26);ctx.globalAlpha=.4;ctx.strokeRect(x-13,gy-26,26,26);ctx.globalAlpha=1;return}
   if(!it.act)return;
   const by=gy-it.yy;glow(ctx,x,by-13,34,C.red,.35);ctx.fillStyle='#16161a';ctx.fillRect(x-13,by-26,26,26);ctx.fillStyle=C.red;ctx.fillRect(x-13,by-26,26,2);ctx.fillStyle='#8a8c93';ctx.fillRect(x-4,by-16,8,3);return}
  if(k==='spike'&&KICK>0)glow(ctx,x,gy-8,16+8*KICK,C.red,.35*KICK);
  if(k==='spike'){GameChapter.spike(ctx,x,gy,it,th,t,dark);return}
  if(k==='mov'){glow(ctx,x,gy-15,40,C.red,dark?.45:.25);ctx.fillStyle='#16161a';ctx.fillRect(x-10,gy-30,20,30);ctx.fillStyle=C.red;ctx.fillRect(x-10,gy-30,20,2);ctx.fillRect(x-10,gy-2,20,2);ctx.fillStyle='#8a8c93';ctx.fillRect(x-1,gy-22,2,14);return}
  if(k==='proj'){glow(ctx,x,y,22,C.red,.45);GameChapter.proj(ctx,x,y,th,t);return}
  if(k==='hop'){const e=GameEngine.hopE(S,it),by=gy-e;
   ctx.globalAlpha=.3;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,gy+1,10*(1-e/140),3,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
   glow(ctx,x,by-12,28,'#9fe3ff',.2);GameChapter.ram(ctx,x,by,th,t);return}
  if(k==='gate'){const st=GameEngine.gateSt(S,it),h=it.hh;
   ctx.fillStyle='#8a8c93';ctx.fillRect(x-12,gy-h-8,5,h+8);ctx.fillRect(x+7,gy-h-8,5,h+8);ctx.fillRect(x-14,gy-h-10,28,3);
   if(st===2){glow(ctx,x,gy-h/2,40,C.red,.45);ctx.fillStyle=C.red;ctx.fillRect(x-7,gy-h,14,h);ctx.fillStyle='rgba(5,5,6,.5)';for(let j=4;j<h;j+=10)ctx.fillRect(x-7,gy-j,14,3)}
   else if(st===1){ctx.globalAlpha=Math.sin(t*32)>0?.85:.15;ctx.fillStyle=C.red;ctx.fillRect(x-7,gy-h,14,h);ctx.globalAlpha=1}
   else{ctx.globalAlpha=.35;ctx.fillStyle='#f1f2f4';ctx.fillRect(x-1,gy-h,2,h);ctx.globalAlpha=1}return}
  if(k==='lore'){const yy=y+Math.sin(t*3)*3;glow(ctx,x,yy,34,'#ffffff',.3+.1*Math.sin(t*5));ctx.fillStyle='#f1f2f4';ctx.fillRect(x-9,yy-12,18,24);ctx.fillStyle='#5a5c63';ctx.fillRect(x-6,yy-7,12,2);ctx.fillRect(x-6,yy-2,12,2);ctx.fillRect(x-6,yy+3,8,2);return}
  if(k==='cp'){glow(ctx,x,y-8,30,'#ffffff',.25);ctx.fillStyle='#8a8c93';ctx.fillRect(x-1,y-26,3,38);ctx.fillStyle='#f1f2f4';ctx.beginPath();ctx.moveTo(x+2,y-26);ctx.lineTo(x+22,y-19+Math.sin(t*5)*2);ctx.lineTo(x+2,y-12);ctx.closePath();ctx.fill();return}
  if(k==='bin'){ctx.strokeStyle='#f1f2f4';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-14,y-18);ctx.lineTo(x-10,y+16);ctx.lineTo(x+10,y+16);ctx.lineTo(x+14,y-18);ctx.stroke();ctx.fillStyle='#f1f2f4';ctx.fillRect(x-17,y-22,34,4);
   ctx.globalAlpha=.6+.4*Math.sin(t*5);ctx.beginPath();ctx.moveTo(x-5,y-8);ctx.lineTo(x+5,y-8);ctx.lineTo(x,y);ctx.closePath();ctx.fill();ctx.globalAlpha=1;return}
  if(k==='lost'){
   /* Потеряшка: машет и дрожит, когда рядом Кенотаф; найденный радуется: подпрыгивает, поднимает руку, держит «спасибо» */
   const happy=!!it.dead,age=happy&&it.ft!=null?S.t-it.ft:-1,near=!happy&&Math.abs(S.px-x)<130;
   const dy=age>=0&&age<2.4?-Math.abs(Math.sin(age*9))*14*(1-age/2.4):0,dx=near?Math.sin(t*46)*1.4:0,bl=Math.sin(t*6)>-.3;
   glow(ctx,x+dx,gy-14+dy,34,happy?'#ffd34d':'#8fb6ff',dark?.4:.22);
   ctx.save();ctx.translate(x+dx,gy+dy);ctx.fillStyle='#c4d0e8';ctx.beginPath();ctx.moveTo(-10,-30);ctx.lineTo(4,-30);ctx.lineTo(10,-24);ctx.lineTo(10,0);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#0b1226';ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle='#0b1226';
   if(happy){ctx.beginPath();ctx.moveTo(-7,-19);ctx.lineTo(-5,-22);ctx.lineTo(-3,-19);ctx.moveTo(3,-19);ctx.lineTo(5,-22);ctx.lineTo(7,-19);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-5,-10);ctx.quadraticCurveTo(0,-6,5,-10);ctx.stroke()}
   else{ctx.fillRect(-6,-19,2,2);ctx.fillRect(4,-19,2,2);ctx.beginPath();ctx.moveTo(-5,-10);ctx.quadraticCurveTo(0,-14,5,-10);ctx.lineWidth=1.3;ctx.stroke()}
   /* рука: у живого машет, у найденного поднята вверх */
   ctx.beginPath();ctx.moveTo(10,-16);ctx.lineTo(happy?16:17,happy?-34:-22+Math.sin(t*5)*4);ctx.lineWidth=1.6;ctx.strokeStyle='#c4d0e8';ctx.stroke();
   ctx.restore();
   if(!happy){ctx.globalAlpha=bl?1:.2;ctx.fillStyle=C.red;ctx.font='700 14px '+font;ctx.textAlign='center';ctx.fillText('!',x+dx,gy-36);ctx.globalAlpha=1}
  }}

 /* ---------- «сок»: свет вокруг героя, частицы глубины, кольцо прыжка, праздник Потеряшки ----------
    Только косметика: слой рисуется без хитбоксов, количество частиц ограничено и зависит от GameCore.perf.q. */
 function juiceBack(ctx,S,W,gy,t,q,dark){
  const p=S.p;
  if(!dark)A().glowDot(ctx,S.px,p.y+12,150,'#ffffff',.08);/* уровень 0: тёплый свет следует за Кенотафом */
  ctx.fillStyle='#b8bac0';
  for(let i=0,n=Math.round(14*q);i<n;i++){/* задний план: мелкие медленные пылинки */
   const x=wrapX(i*53.7-S.x*.12-t*5,W,10),y=(i*89.3+t*3+i*i)%Math.max(60,gy-10);
   ctx.globalAlpha=.12+.14*Math.abs(Math.sin(t*.8+i));ctx.fillRect(x,y,1.5,1.5)}
  ctx.globalAlpha=1}
 function juiceFront(ctx,S,o,W,H,gy,t,q){
  const v=S._lv||(S._lv={ring:[],found:0,fa:0,fx:0,fy:0,on:true,lt:S.t}),p=S.p,C=A().C,glow=A().glowDot;
  const dt=Math.max(0,Math.min(.1,S.t-v.lt));v.lt=S.t;
  /* передний план: крупные быстрые частицы и штрихи прямо перед камерой, объём */
  ctx.fillStyle='#f1f2f4';
  for(let i=0,n=Math.round(6*q);i<n;i++){
   const x=wrapX(i*131-S.x*1.7-t*30,W,40),y=(i*97.1)%Math.max(80,gy-20)+Math.sin(t*.9+i)*6;
   ctx.globalAlpha=.13;ctx.fillRect(x,y,3.2,3.2);ctx.globalAlpha=.07;ctx.fillRect(x+4,y+1,12,1.4)}
  /* линии скорости на быстрых участках */
  const sp=(S.speed-300)/120;
  if(sp>0){ctx.fillStyle='#ffffff';ctx.globalAlpha=Math.min(.18,sp*.18);for(let i=0;i<5;i++){const y=(i*61+t*140)%gy,x=wrapX(i*77-t*500,W,60);ctx.fillRect(x,y,26+i*6,1)}}
  /* кольцо при прыжке */
  if(v.on&&!p.on&&p.vy<-200&&v.ring.length<3)v.ring.push({x:S.px,y:p.y+24,l:.3});
  v.on=p.on;
  ctx.lineWidth=1.5;
  for(const r of v.ring){r.l-=dt;if(r.l>0){const k=.3-r.l;ctx.globalAlpha=Math.min(.6,r.l*2.4);ctx.strokeStyle='#f1f2f4';ctx.beginPath();ctx.ellipse(r.x,r.y,8+k*110,2+k*28,0,0,6.2832);ctx.stroke()}}
  v.ring=v.ring.filter(r=>r.l>0);
  /* Потеряшка найден: золотая волна, свет и фраза жителя рядом с героем */
  if(S.found&&!v.found){v.found=1;v.fa=S.t;v.fx=S.px;v.fy=p.y+12}
  if(v.found){const age=S.t-v.fa;
   if(age<1.9){const k=age/1.9;
    glow(ctx,v.fx,v.fy,90*(1-k)+20,'#ffd34d',.5*(1-k));
    ctx.strokeStyle='#ffd34d';ctx.lineWidth=3;ctx.globalAlpha=.7*(1-k);ctx.beginPath();ctx.arc(v.fx,v.fy,10+age*170,0,6.2832);ctx.stroke();
    if(age>.15){ctx.lineWidth=1.5;ctx.globalAlpha=.5*(1-k);ctx.beginPath();ctx.arc(v.fx,v.fy,10+(age-.15)*120,0,6.2832);ctx.stroke()}
    const lo=typeof GameLevels!=='undefined'&&GameLevels.LOST[o.Lv];
    if(lo&&age>.2){ctx.font='600 13px '+o.col.font;ctx.textAlign='center';ctx.globalAlpha=Math.min(1,(1-k)*2.2);ctx.fillStyle='#ffe9a8';
     const fx=Math.max(90,Math.min(W-90,v.fx+70)),fy=v.fy-44-age*14;ctx.fillText('«'+lo[1]+'»',fx,fy);ctx.font='700 11px '+o.col.font;ctx.fillStyle='#ffffff';ctx.fillText(lo[0],fx,fy-16)}}}
  ctx.globalAlpha=1}
 /* ---------- главная функция ---------- */
 /* байты-указатели: золотая дуга из девяти байтов показывает идеальный прыжок над ямой или багом (геометрия в GameEngine.pointers) */
 function arcs(ctx,S,W,gy,t){
  for(const pt of GameEngine.pointers(S)){
   const sx=pt.x0-S.x;if(sx>W+40||sx+pt.R<-40)continue;
   ctx.save();ctx.fillStyle='#ffd34d';ctx.font='700 10px monospace';ctx.textAlign='center';
   for(let i=1;i<10;i++){const s=i/10,y=gy-pt.H*4*s*(1-s)-6;ctx.globalAlpha=.4+.3*Math.sin(t*4-i*.6);ctx.fillText(i%2?'1':'0',sx+s*pt.R,y)}
   ctx.restore()}}
 /* погоня (0.18.1): единственный преследователь — стена Сбоя (предмет 'chase', логика engine.js chaseIt). Ползёт от левого края к спине героя;
    высота и толщина берутся из предмета. Слева краснеет предупреждение, когда она близко: видно, что гонится, даже когда она за экраном. Тень-копия убрана. */
 function chasers(ctx,S,W,H,gy,t){
  const pw=S.x+S.px;
  for(const it of S.items){
   if(it.t!=='chase'||!it.on||it.dead)continue;
   const gap=pw-it.x,near=Math.max(0,Math.min(1,1-gap/420)),fx=it.x-S.x;
   if(near>0){const g=ctx.createLinearGradient(0,0,60,0);g.addColorStop(0,'rgba(255,42,58,'+(.5*near).toFixed(3)+')');g.addColorStop(1,'rgba(255,42,58,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(0,0,60,H)}
   if(fx<-80||fx>W+20)continue;
   const back=fx-it.body,top=gy-it.h;
   const g=ctx.createLinearGradient(back,0,fx,0);g.addColorStop(0,'rgba(255,42,58,0)');g.addColorStop(1,'rgba(255,42,58,.55)');
   ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(back,top,it.body,it.h);
   for(let y=top,r=0;y<gy;y+=8,r++){const sh=Math.sin(t*13+r*1.7)*(r%5===0?9:2);ctx.globalAlpha=r%3===0?.45:.2;ctx.fillStyle='#ffffff';ctx.fillRect(back+sh,y,it.body,2)}
   ctx.globalAlpha=.85;ctx.fillStyle='#ff2a3a';ctx.fillRect(fx-2,top,2,it.h);ctx.globalAlpha=1;
  }
  ctx.globalAlpha=1}
 /* зона лага (токен Lg, 0.18.1): дымка над полом на всю длину зоны и плывущие точки. Видно, где герой идёт медленнее (engine.js lagF) */
 function lagzones(ctx,S,W,H,gy,t){
  for(const it of S.items){
   if(it.t!=='lagz')continue;
   const x0=Math.max(0,it.a-S.x),x1=Math.min(W,it.b-S.x);
   if(x1<=x0)continue;
   const g=ctx.createLinearGradient(0,gy-H*.35,0,gy);g.addColorStop(0,'rgba(140,150,170,0)');g.addColorStop(1,'rgba(140,150,170,.28)');
   ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(x0,gy-H*.35,x1-x0,H*.35);
   ctx.fillStyle='rgba(220,226,235,.5)';
   const span=Math.max(1,x1-x0);
   for(let k=0;k<12;k++){const px=x0+((k*97+t*40*(1+k%3))%span),py=gy-20-((k*53)%(H*.3));ctx.globalAlpha=.25+.2*Math.sin(t*3+k);ctx.fillRect(px,py,2,2)}
  }
  ctx.globalAlpha=1}
 /* голограмма прошлой смерти (0.18.4): призрак Кенотафа там, где игрок погиб в прошлый раз */
 function ghostAt(ctx,x,gy,t,W){
  if(x<-30||x>W+30)return;
  ctx.save();ctx.globalAlpha=.3+.12*Math.sin(t*7);ctx.strokeStyle='#9fe3ff';ctx.fillStyle='rgba(159,227,255,.18)';ctx.lineWidth=1;
  ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(x,gy-34);ctx.lineTo(x,gy);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(x,gy-12,9,0,TAU);ctx.fill();ctx.stroke();
  for(let y=gy-22;y<gy-2;y+=3)ctx.fillRect(x-9,y+Math.sin(t*9+y)*.6,18,1);
  ctx.restore()}
 /* короткое кольцо-вспышка у героя при опасном сближении (0.18.4) */
 function nearRing(ctx,S,gy){
  if(S.nearT==null)return;const a=(S.t-S.nearT)/.22;if(a<0||a>=1)return;
  ctx.save();ctx.globalAlpha=(1-a)*.8;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(S.px,gy-12,14+12*a,0,TAU);ctx.stroke();ctx.restore()}
 function draw(ctx,S,o){
  const W=S.W,H=S.H,gy=S.gy,t=S.t,col=o.col,font=col.font,q=GameCore.perf.q,ch=Math.min(10,Math.ceil(o.Lv/10)),dark=!!(S.def&&S.def.dark);
  const th=GameArt.theme('level',o.Lv),C=GameArt.C;PE.PX=S.px;
  KICK=o.kick||0;   /* удар бита передаёт экран (game.js): рисование не знает про музыку */
  ctx.setTransform(o.dpr*o.sc,0,0,o.dpr*o.sc,0,0);
  GameChapter.bg(ctx,W,H,gy,S.x,t,th,q);if(q>.5)GameArt.errPops(ctx,W,gy,S.x,t,ch%2,2);GameChapter.retro(ctx,W,H,gy,t,th,q);extra(ctx,S,W,H,gy,t,ch);GameChapter.ambient(ctx,W,gy,S.x,t,th,q);
  chasers(ctx,S,W,H,gy,t);
  lagzones(ctx,S,W,H,gy,t);
  /* потолок: линия поверх, когда Кенотаф идёт по нему (портал-инвертор) */
  if(S.p.flip){ctx.fillStyle='rgba(241,242,244,.55)';ctx.fillRect(0,GameEngine.CEIL-2,W,2)}
  GameArt.voidFill(ctx,W,H,gy,th,t);
  const pits=S.pits.slice().sort((a,b)=>a.a-b.a);let cx=-10;
  for(const p of pits){const a=p.a-S.x,b=p.b-S.x;if(b<-20)continue;if(a>W+20)break;GameArt.seg(ctx,cx,Math.min(a,W+10),gy,H,S.x,th,t);cx=Math.max(cx,b)}
  GameArt.seg(ctx,cx,W+10,gy,H,S.x,th,t);
  juiceBack(ctx,S,W,gy,t,q,dark);
  if(dark){const p=S.p,g=ctx.createRadialGradient(S.px,p.y+12,30,S.px,p.y+12,200);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.86)');ctx.fillStyle=g;ctx.fillRect(0,0,W,gy);
   for(const p2 of pits){const a=p2.a-S.x,b=p2.b-S.x;ctx.fillStyle=C.red;ctx.fillRect(a-2,gy,3,10);ctx.fillRect(b-1,gy,3,10)}}
  for(const pl of S.plats)plat(ctx,S,pl,W,gy,t);
  arcs(ctx,S,W,gy,t);
  if(o.ghost!=null)ghostAt(ctx,o.ghost-S.x,gy,t,W);
  for(const it of S.items)if(it.t!=='tip')item(ctx,S,it,W,gy,t,font,dark,th);
  nearRing(ctx,S,gy);
  /* игрок: тень на земле или платформе, герой из spark.js */
  const p=S.p;let sy=gy;for(const pl of S.plats){if(pl.dead||pl.k==='fake'||S.px+8<pl.cx-S.x||S.px-8>pl.cx-S.x+pl.w)continue;const ty=gy-pl.cur;if(ty>=p.y+24-4&&ty<sy)sy=ty}
  GameArt.shadow(ctx,S.px,sy,p.y,24);
  {const bl=p.inv>0&&Math.floor(t*14)%2;
   if(!bl||GameSpark.ready()){ctx.save();if(bl)ctx.globalAlpha=.45;ctx.translate(S.px,p.y+12);if(p.flip)ctx.scale(1,-1);/* на потолке: вертикальный переворот, лицо смотрит по ходу бега */
    ctx.filter=o.look||'none';
    if(!GameSpark.draw(ctx,S,t,'level',PE)){ctx.fillStyle=col.tx;ctx.fillRect(-12,-12,24,24);ctx.fillStyle=col.bg;ctx.fillRect(-6,-4,4,5);ctx.fillRect(3,-4,4,5)}
    if(p.sh){ctx.strokeStyle=col.tx;ctx.lineWidth=2;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(0,0,21,0,TAU);ctx.stroke()}
    ctx.restore()}}
  GameArt.parts(ctx,S,t,th,q,PE);
  juiceFront(ctx,S,o,W,H,gy,t,q);
  /* HUD */
  const row=GameStory.chapters[ch-1].levels[(o.Lv-1)%10]||[];
  GameArt.hud(ctx,S,W,H,t,{th,font,hearts:true,f:Math.min(1,(S.x+S.px)/S.door),label:o.Lv+' · '+(row[1]||th.name)});
  ctx.textAlign='left';
  if(S.def&&S.def.wt){ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(14,76,80,5);ctx.fillStyle='#f1f2f4';ctx.fillRect(14,76,80*S.wt/.12,5);ctx.fillStyle='#9a9ca3';ctx.font='600 10px '+font;ctx.fillText('вес',100,82)}
  if(S.found){ctx.fillStyle='#d4d6db';ctx.font='700 11px '+font;ctx.textAlign='right';ctx.fillText('житель найден',W-12,22)}
  if(o.fx)o.fx();
  /* подсказка или запись: под названием уровня, не закрывает дорогу */
  const n=S.note;
  if(n){
   ctx.font='600 13px '+font;const ls=lines(ctx,n,W-60),lh=17,bh=ls.length*lh+(n.kind==='lore'?34:18),by=100;
   ctx.globalAlpha=Math.min(1,n.ttl*2.5);GameArt.panel(ctx,14,by,W-28,bh,10);ctx.textAlign='left';
   let y=by+22;if(n.kind==='lore'){ctx.fillStyle=C.red;ctx.font='700 11px '+font;ctx.fillText('ЗАПИСЬ',28,y);y+=18;ctx.font='600 13px '+font}
   ctx.fillStyle='#f1f2f4';for(const l of ls){ctx.fillText(l,28,y);y+=lh}ctx.globalAlpha=1}}
 return{draw}})();

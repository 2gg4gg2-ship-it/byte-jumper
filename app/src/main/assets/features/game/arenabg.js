/* ===== ФОНЫ АРЕН БОССОВ 1–10 (0.16.6–0.16.7): только canvas, без логики. Шахта файлов, башня-стек, зеркальный зал, конвейер, весы.
   Вызывается из boss12view.js (боссы 1–2) и art.js arenaBg (боссы 3–5). Хитбоксы и платформы не трогает. ===== */
const GameArenaBg=(()=>{
 const TAU=6.2832,hs=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
 const glow=(ctx,x,y,r,c,a)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()};
 const wrap=(v,m)=>((v%m)+m)%m;
 /* босс 1: шахта из файлов. Рисуется в мировых координатах (экран едет вниз): ржавые стенки с рёбрами и шкафами, холодный туман, падающие листы */
 function shaft(ctx,S,W,H,t){
  const c0=S.cam,g=ctx.createLinearGradient(0,c0,0,c0+H);g.addColorStop(0,'#1b2320');g.addColorStop(1,'#0c110f');ctx.fillStyle=g;ctx.fillRect(0,c0,W,H);
  const y0=Math.floor(c0/96)*96;
  for(let y=y0;y<c0+H+96;y+=96){const r=hs(y*.1);
   for(const side of [0,1]){const x=side?W-34:0;ctx.fillStyle='#262d2a';ctx.fillRect(x,y,34,96);ctx.fillStyle='#4a5651';ctx.fillRect(x,y,34,6);ctx.fillStyle='rgba(154,166,160,.22)';ctx.fillRect(side?x:x+33,y,1,96);
    for(let k=0;k<3;k++){ctx.fillStyle=r>.5?'#39443f':'#2c3431';ctx.fillRect(x+4,y+10+k*28,26,22);ctx.strokeStyle='rgba(154,166,160,.32)';ctx.strokeRect(x+4.5,y+10.5+k*28,25,21);ctx.fillStyle='rgba(154,166,160,.45)';ctx.fillRect(x+12,y+18+k*28,10,2)}}
   ctx.fillStyle='rgba(154,166,160,.06)';ctx.fillRect(34,y+90,W-68,2)}
  const fog=ctx.createLinearGradient(0,c0,0,c0+H);fog.addColorStop(0,'rgba(170,190,180,.0)');fog.addColorStop(.5,'rgba(170,190,180,.08)');fog.addColorStop(1,'rgba(170,190,180,.0)');ctx.fillStyle=fog;ctx.fillRect(34,c0,W-68,H);
  glow(ctx,W/2,c0-10,W*.7,'#c3cdc8',.28);
  ctx.font='600 10px monospace';ctx.textAlign='left';
  for(let i=0;i<9;i++){const x=40+hs(i*3)*(W-120),y=c0+wrap(t*(30+i*4)+i*97,H+40)-20;ctx.fillStyle='rgba(205,216,211,'+(.14+hs(i)*.12).toFixed(2)+')';ctx.fillText(i%3?'File not found':'404',x,y);
   if(i%2){ctx.save();ctx.translate(x+70,y-8);ctx.rotate(Math.sin(t+i)*.5);ctx.fillStyle='rgba(215,228,240,.3)';ctx.fillRect(-5,-7,10,14);ctx.restore()}}}
 /* босс 2: башня-стек. Четыре яруса, кирпичи-слои, тёплое окно справа, откуда вылезает Колосс */
 function tower(ctx,S,W,H,t){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1d55');g.addColorStop(1,'#0c0a24');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let r=0;r<Math.ceil(H/20);r++){const y=r*20,off=(r%2)*22;for(let x=-off;x<W;x+=44){const q=hs(r*13+x*.07);ctx.fillStyle=q>.7?'#3a2b6e':'#2c2058';ctx.fillRect(x+1,y+1,42,18);if(q>.85){ctx.fillStyle='rgba(165,148,255,.16)';ctx.fillRect(x+4,y+8,18,2)}}}
  const tiers=4,th=H/tiers;for(let i=1;i<tiers;i++){ctx.fillStyle='rgba(165,148,255,.3)';ctx.fillRect(0,i*th-1,W,2);ctx.fillStyle='rgba(255,122,61,.6)';ctx.font='600 8px monospace';ctx.textAlign='left';ctx.fillText('SP+'+(tiers-i),6,i*th-5)}
  const wy=H*.2;glow(ctx,W-6,wy,120,'#c9b6ff',.4+.1*Math.sin(t*3));ctx.fillStyle='#c9b6ff';ctx.fillRect(W-26,wy-26,26,52);ctx.fillStyle='rgba(30,16,60,.6)';ctx.fillRect(W-22,wy-22,18,44);ctx.fillRect(W-13,wy-22,1,44);ctx.fillRect(W-26,wy,26,1);
  ctx.font='600 9px monospace';ctx.fillStyle='rgba(201,182,255,.2)';ctx.textAlign='left';for(let i=0;i<8;i++)ctx.fillText(i%2?'push()':'pop()',46,20+wrap(t*14+i*70,H));}
 /* босс 3: зеркальный зал. Стеклянные панели, бирюзовое свечение, пол отражает платформы */
 const RH={s:null,l:0,a:[]};
 function mirror(ctx,S,W,H,t){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0c3440');g.addColorStop(1,'#061820');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const fl=S.pl.find(q=>q.floor),fy=fl?fl.y:H*.8;
  for(let i=0;i<5;i++){const x=i*W/4.2-30,w=70;const pg=ctx.createLinearGradient(x,0,x+w,fy);pg.addColorStop(0,'rgba(159,242,234,.02)');pg.addColorStop(.5,'rgba(159,242,234,.12)');pg.addColorStop(1,'rgba(159,242,234,.02)');ctx.fillStyle=pg;ctx.beginPath();ctx.moveTo(x+18,0);ctx.lineTo(x+w,0);ctx.lineTo(x+w-22,fy);ctx.lineTo(x,fy);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(200,245,250,.25)';ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.moveTo(x+30+Math.sin(t*.4+i)*6,10);ctx.lineTo(x+10,fy*.55);ctx.stroke()}
  glow(ctx,W*.5,fy*.4,W*.8,'#8ff0ff',.14);
  /* отражение в полу: платформы вверх ногами, бледнее и со сдвигом по времени */
  ctx.save();ctx.beginPath();ctx.rect(0,fy,W,H-fy);ctx.clip();const rg=ctx.createLinearGradient(0,fy,0,H);rg.addColorStop(0,'rgba(120,230,225,.22)');rg.addColorStop(1,'rgba(10,30,40,.9)');ctx.fillStyle=rg;ctx.fillRect(0,fy,W,H-fy);
  /* отражение запаздывает на 3 с (сюжет, босс 3): рисуем платформы такими, какими они были 3 секунды назад; свежие бирюзовые, устаревшие серые */
  if(RH.s!==S||S.t<RH.l){RH.s=S;RH.a=[]}RH.l=S.t;RH.a.push({t:S.t,p:S.pl.map(q=>[q.x,q.y,q.w,q.floor?1:0,q.st==='gone'?1:0,q.stale?1:0])});while(RH.a.length>2&&RH.a[1].t<=S.t-3)RH.a.shift();
  const old=RH.a[0].t<=S.t-2.9?RH.a[0].p:null;
  if(old){for(const q of old){if(q[3]||q[4])continue;ctx.globalAlpha=q[5]?.16:.3;ctx.fillStyle=q[5]?'#9aa6a8':'#7fe8e0';ctx.fillRect(q[0],2*fy-q[1]-10+Math.sin(t*2+q[0])*1.5,q[2],6)}}
  ctx.restore();
  ctx.fillStyle='rgba(223,244,242,.8)';ctx.fillRect(0,fy,W,1)}
 /* босс 4: конвейер. Три световых рельса, по ним бегут огни пакетов */
 const rgbaOf=(h,a)=>{const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'};
 /* босс 4 (глава 4, ночь): оптоволокно по диагонали, световые пакеты несутся по небу, рельсы, обрывки кабелей снизу */
 function conveyor(ctx,S,W,H,t){
  const P=GameChapter.PAL[3],K=GameChapter.kit({i:30});
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,P.top);g.addColorStop(1,P.bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.lineWidth=1;
  for(let i=0;i<9;i++){const x0=hs(i*4)*W,y0=wrap(t*12+i*71,H+60)-30;ctx.strokeStyle=rgbaOf(K.acc,.1);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0-40,y0+90);ctx.stroke()}
  for(let i=0;i<6;i++){const y=H*.06+hs(i*2+1)*H*.26,x=wrap(t*(90+i*18)+i*53,W+60)-30;ctx.fillStyle=rgbaOf(K.acc,.25);ctx.fillRect(x-14,y-1,14,2);ctx.fillStyle=K.hi;ctx.fillRect(x,y-2,6,4);glow(ctx,x+3,y,10,K.acc,.35)}
  const ys=S.gy?[S.gy-200,S.gy-100,S.gy]:[H*.3,H*.52,H*.74];
  ys.forEach((y,k)=>{const sp=(k===2?60:110)*(k===1?-1:1);
   ctx.lineWidth=2;ctx.strokeStyle=rgbaOf(K.acc,.55);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();
   ctx.strokeStyle=rgbaOf(K.acc,.15);ctx.lineWidth=8;ctx.stroke();
   ctx.fillStyle=rgbaOf(K.acc,.9);for(let i=0;i<7;i++){const x=wrap(i*(W/6)+t*sp,W+40)-20;ctx.fillRect(x,y-2,12,4);glow(ctx,x+6,y,16,K.hi,.4)}
   ctx.fillStyle='rgba(125,255,168,.9)';{const x=wrap(W*.3+t*sp*.7+k*60,W+40)-20;ctx.fillRect(x,y-5,8,8)}
   ctx.font='700 8px monospace';ctx.fillStyle=rgbaOf(K.acc,.5);ctx.textAlign='left';ctx.fillText('RAIL '+(k+1),6,y-8)});
  for(let i=0;i<5;i++){const x=(i+.5)*W/5+hs(i*9)*18-9,L=H*.1+hs(i)*H*.06,ex=x+hs(i+3)*16-8,ey=H-L;
   ctx.strokeStyle=K.dark;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,H);ctx.quadraticCurveTo(x+Math.sin(t+i)*10,H-L*.5,ex,ey);ctx.stroke();
   ctx.fillStyle=K.ink;ctx.fillRect(ex-3,ey-3,6,6);if(Math.sin(t*5+i*2)>.5)glow(ctx,ex,ey,9,P.red,.6)}
  ctx.font='600 8px monospace';ctx.fillStyle=rgbaOf(K.acc,.2);ctx.textAlign='left';for(let i=0;i<8;i++)ctx.fillText(['SYN','ACK','RETRY','PING'][i%4],wrap(i*53+t*20,W),20+hs(i)*(H-40))}
 /* босс 5 (глава 5, золото): золотые облака, огромные весы, золотой дождь монет, трон на вершине башни */
 function scales(ctx,S,W,H,t){
  const P=GameChapter.PAL[4],K=GameChapter.kit({i:40});
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,P.top);g.addColorStop(1,P.bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){const x=wrap(i*W/3+t*(6+i*2),W+120)-60,y=H*(.12+i*.13);glow(ctx,x,y,70,K.acc,.1)}
  glow(ctx,W/2,H*.3,W*.9,K.acc,.16);
  const cx=W/2,py=H*.28,tilt=Math.sin(t*.5)*.1+((S.tok||0)-50)/50*.06,L=W*.4;
  ctx.fillStyle=rgbaOf(P.ink,.85);ctx.fillRect(cx-7,py,14,H);ctx.fillStyle=rgbaOf(K.acc,.35);ctx.fillRect(cx-7,py,2,H);
  ctx.save();ctx.translate(cx,py);ctx.rotate(tilt);ctx.fillStyle=K.dark;ctx.fillRect(-L,-4,L*2,8);ctx.fillStyle=rgbaOf(K.hi,.6);ctx.fillRect(-L,-4,L*2,2);
  for(const sd of [-1,1]){const ex=sd*L;ctx.save();ctx.translate(ex,0);ctx.rotate(-tilt);ctx.strokeStyle=rgbaOf(K.acc,.5);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-34,H*.2);ctx.moveTo(0,0);ctx.lineTo(34,H*.2);ctx.stroke();
   ctx.fillStyle=K.mid;ctx.beginPath();ctx.ellipse(0,H*.2+4,40,8,0,0,TAU);ctx.fill();ctx.strokeStyle=rgbaOf(K.hi,.6);ctx.stroke();
   for(let i=0;i<4;i++){glow(ctx,-18+i*12,H*.2-2,8,K.acc,.5);ctx.fillStyle=K.acc;ctx.beginPath();ctx.ellipse(-18+i*12,H*.2-3,4,3,0,0,TAU);ctx.fill()}ctx.restore()}
  ctx.restore();
  ctx.save();ctx.translate(cx,py);ctx.rotate(t*.4);ctx.fillStyle=K.mid;ctx.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16,r=i%2?15:20;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.fillStyle=P.ink;ctx.beginPath();ctx.arc(0,0,6,0,TAU);ctx.fill();ctx.restore();
  for(let i=0;i<9;i++){const k=(t*.35+i*.13)%1,x=wrap(i*47+t*8,W),y=k*H;ctx.fillStyle=rgbaOf(K.acc,(.55*(1-k*.5)).toFixed(3));ctx.beginPath();ctx.ellipse(x,y,3,2,0,0,TAU);ctx.fill()}
  ctx.font='700 9px monospace';ctx.fillStyle=rgbaOf(K.acc,.3);ctx.textAlign='left';for(let i=0;i<6;i++)ctx.fillText(['429','LIMIT','$','TOKENS'][i%4],wrap(i*71+t*10,W),30+hs(i*3)*(H-60))}
 /* босс 6 (глава 6, янтарь): бесконечные стеллажи, пыльное золото, красные метки на всём, пол из папок */
 function shelves(ctx,S,W,H,t){
  const P=GameChapter.PAL[5],K=GameChapter.kit({i:50});
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,P.top);g.addColorStop(1,P.bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const rows=8,rh=H/rows;
  for(let r=0;r<rows;r++){const y=r*rh;ctx.fillStyle=K.mid;ctx.fillRect(0,y+rh-6,W,6);ctx.fillStyle=rgbaOf(K.acc,.3);ctx.fillRect(0,y+rh-6,W,1);
   for(let x=6;x<W-10;x+=17){const q=hs(r*17+x*.13);if(q<.12)continue;const h=rh-14-q*8;ctx.fillStyle=q>.6?'#d9c9a8':'#bfae8c';ctx.fillRect(x,y+rh-6-h,13,h);ctx.fillStyle='rgba(60,40,20,.5)';ctx.fillRect(x+2,y+rh-6-h+4,9,1.5);ctx.fillRect(x+2,y+rh-6-h+8,6,1.5);if(q>.86&&Math.sin(t*2+x)>-.3){ctx.fillStyle=P.red;ctx.fillRect(x+1,y+rh-6-h-1,11,3)}}}
  for(let i=0;i<14;i++){const x=hs(i*5)*W+Math.sin(t*.7+i)*8,y=wrap(t*(10+(i%4)*4)+i*61,H);ctx.fillStyle=rgbaOf(K.acc,(.35+.25*Math.sin(t*2+i)).toFixed(3));ctx.fillRect(x,y,2,2)}
  glow(ctx,W/2,H*.2,W*.8,K.acc,.14);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(0,0,W,H)}
/* босс 7 (глава 7, негатив): рентген-комната. Перспективный пол и потолок (при флипе гравитации потолок краснеет), дверь-каркас с красными глазами, рёбра колонн по бокам, ряд фоновых процессов внизу. Фаза 3 (Тьма): почти всё гаснет */
 function ring(ctx,S,W,H,t){
  const P=GameChapter.PAL[6],K=GameChapter.kit({i:60}),ph=S.boss.phase,hz=H*.42,k=ph===3?.4:1,fl=S.flip>0;
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,P.top);g.addColorStop(1,P.bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  glow(ctx,W/2,hz,W*.6,K.acc,.14*k);
  ctx.lineWidth=1;
  for(let i=-6;i<=6;i++){ctx.strokeStyle=rgbaOf(K.acc,(.16*k).toFixed(3));ctx.beginPath();ctx.moveTo(W/2+i*3,hz);ctx.lineTo(W/2+i*W*.2,H);ctx.stroke();
   if(fl){ctx.strokeStyle=rgbaOf(P.red,(.34*k).toFixed(3));ctx.beginPath();ctx.moveTo(W/2+i*3,hz);ctx.lineTo(W/2+i*W*.2,0);ctx.stroke()}}
  for(let j=0;j<9;j++){const z=wrap(t*.22+j/9,1),y=hz+(H-hz)*z*z;ctx.strokeStyle=rgbaOf(K.acc,((.05+.2*z)*k).toFixed(3));ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();
   if(fl){const y2=hz-hz*z*z;ctx.strokeStyle=rgbaOf(P.red,((.06+.22*z)*k).toFixed(3));ctx.beginPath();ctx.moveTo(0,y2);ctx.lineTo(W,y2);ctx.stroke()}}
  const dw=44,dh=80,dx=W/2-dw/2,dy=hz-dh+12;
  ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(dx,dy,dw,dh);
  ctx.strokeStyle=rgbaOf(K.acc,(.5*k).toFixed(3));ctx.strokeRect(dx+.5,dy+.5,dw-1,dh-1);
  ctx.strokeStyle=rgbaOf(K.acc,(.18*k).toFixed(3));ctx.strokeRect(dx-7.5,dy-7.5,dw+14,dh+14);
  if(Math.sin(t*1.7)>.2){glow(ctx,W/2,dy+dh*.45,22,P.red,.5*k);ctx.fillStyle=P.red;ctx.fillRect(W/2-9,dy+dh*.45,5,2.5);ctx.fillRect(W/2+4,dy+dh*.45,5,2.5)}
  for(const x of [W*.12,W*.88]){ctx.fillStyle='rgba(255,255,255,'+(.025*k).toFixed(3)+')';ctx.fillRect(x-9,0,18,hz+20);ctx.strokeStyle=rgbaOf(K.acc,(.3*k).toFixed(3));ctx.strokeRect(x-8.5,.5,17,hz+19);ctx.fillStyle=rgbaOf(K.acc,(.28*k).toFixed(3));for(let y=12;y<hz+10;y+=24)ctx.fillRect(x-4,y,8,1.5)}
  ctx.font='600 6px monospace';ctx.textAlign='left';
  for(let i=0;i<16;i++){const x=hs(i*2.3)*W,y=hs(i*5.1+2)*H*.5,b=(.2+.45*Math.abs(Math.sin(t*(1+i%3)+i)))*k;ctx.fillStyle=rgbaOf(K.acc,b.toFixed(3));ctx.fillRect(x,y,1.5,1.5);if(i%5===0){ctx.fillStyle=rgbaOf(K.acc,(.2*k).toFixed(3));ctx.fillText('pid '+(100+i*13),x+4,y+3)}}
  for(let i=0;i<6;i++){const w=(W-16)/6-5,x=8+i*(w+5),y=H-40;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x,y,w,30);ctx.strokeStyle=rgbaOf(K.acc,(.3*k).toFixed(3));ctx.strokeRect(x+.5,y+.5,w-1,29);const bh=3+12*Math.abs(Math.sin(t*(1+i*.4)+i));ctx.fillStyle=rgbaOf(K.acc,(.4*k).toFixed(3));ctx.fillRect(x+3,y+27-bh,w-6,bh);ctx.fillStyle=rgbaOf(K.acc,(.3*k).toFixed(3));ctx.fillText(i%2?'proc':'pid '+(40+i*7),x+3,y+7)}}
 /* босс 8 (глава 8, зелёный код): архив логов. Стойки серверов по бокам с мигающими слотами, переписанный текст фоном, горы дампов внизу. Змея из лент памяти бежит по краю арены: фаза 2 зачёркивает строки, фаза 3 змея рвётся, фаза 4 дамп сыплется в кучу */
 function ribbon(ctx,S,W,H,t){
  const P=GameChapter.PAL[7],K=GameChapter.kit({i:70}),ph=S.boss.phase;
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,P.top);g.addColorStop(1,P.bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.font='600 9px monospace';ctx.textAlign='left';
  const WD=['помнил','никого','не было','были','история','строка','имя','забыть','писать','память'];
  for(let r=0;r<Math.ceil(H/30);r++){let x=wrap(-r*37+t*(r%2?6:-6),W+120)-100;for(let k=0;k<4;k++){const w=WD[(r*3+k)%WD.length],q=hs(r*9+k),y=r*30+16;ctx.fillStyle=rgbaOf(K.acc,(.07+q*.12).toFixed(3));ctx.fillText(w,x,y);const wd=ctx.measureText(w).width;if(q>.78)ctx.fillRect(x,y-3,wd,1);x+=wd+14+q*20}}
  ctx.font='600 6px monospace';ctx.textAlign='left';
  for(let side=0;side<2;side++){const x0=side?W*.8:0,cw=W*.2;
   ctx.fillStyle='rgba(0,0,0,.82)';ctx.fillRect(x0,0,cw,H);ctx.strokeStyle=rgbaOf(K.acc,.22);ctx.lineWidth=1;ctx.strokeRect(x0+.5,.5,cw-1,H-1);
   for(let y=6,j=0;y<H-10;y+=13,j++){const on=Math.sin(t*(2+hs(j*3+side)*3)+j)>-.1;
    ctx.strokeStyle=rgbaOf(K.acc,.14);ctx.beginPath();ctx.moveTo(x0+3,y+11.5);ctx.lineTo(x0+cw-3,y+11.5);ctx.stroke();
    ctx.fillStyle=rgbaOf(K.acc,on?.8:.14);ctx.fillRect(x0+cw*.2,y+3,2.5,2.5);
    ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(x0+cw*.32,y+3.5,cw*.46,1.5)}}
  ctx.font='600 7px monospace';ctx.textAlign='center';ctx.fillStyle=rgbaOf(K.acc,.4);
  for(let i=0,nh=ph===4?22:12;i<nh;i++){const x=W*.2+hs(i*5.3)*W*.6,y=wrap(t*(30+(i%4)*12)+i*67,H);ctx.fillText(((i*31+Math.floor(t*4))&255).toString(16).toUpperCase().padStart(2,'0'),x,y)}
  ctx.font='600 6px monospace';ctx.textAlign='center';const hk=ph===4?1.7:1;
  for(let i=0;i<14;i++){const x=i*(W/13),h=H*(.09+hs(i*4+1)*.14)*hk;ctx.fillStyle='rgba(0,0,0,.88)';ctx.fillRect(x-14,H-h,28,h);ctx.strokeStyle=rgbaOf(K.acc,.25);ctx.lineWidth=1;ctx.strokeRect(x-13.5,H-h+.5,27,h-1);ctx.fillStyle=rgbaOf(K.acc,.35);ctx.fillText('0x'+((i*37+Math.floor(t*2))%256).toString(16).toUpperCase().padStart(2,'0'),x,H-h+10)}
  const m=14,a=W-2*m,b=H-2*m,L=2*(a+b);
  const at=s=>{s=wrap(s,L);if(s<a)return[m+s,m];s-=a;if(s<b)return[W-m,m+s];s-=b;if(s<a)return[W-m-s,H-m];s-=a;return[m,H-m-s]};
  if(ph<4){ctx.strokeStyle=rgbaOf(K.acc,.16);ctx.lineWidth=3;if(ph===3)ctx.setLineDash([22,16]);ctx.beginPath();ctx.rect(m,m,a,b);ctx.stroke();ctx.setLineDash([]);
   const TG=['404','OVF','STALE','TMO','429','RED','MEM','FAIL'];
   ctx.font='700 8px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
   for(let i=0;i<16;i++){if(ph===3&&i%4===3)continue;
    const p=at(i*L/16+t*26),tg=TG[i%TG.length],tw=ctx.measureText(tg).width+8;
    ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillRect(p[0]-tw/2,p[1]-6,tw,12);
    ctx.strokeStyle=ph>=2&&i%3===0?P.red:rgbaOf(K.acc,.6);ctx.lineWidth=1;ctx.strokeRect(p[0]-tw/2+.5,p[1]-5.5,tw-1,11);
    ctx.fillStyle=rgbaOf(K.acc,.9);ctx.fillText(tg,p[0],p[1]+.5);
    if(ph>=2&&i%2===0){ctx.strokeStyle=rgbaOf(K.acc,.8);ctx.beginPath();ctx.moveTo(p[0]-tw/2+2,p[1]);ctx.lineTo(p[0]+tw/2-2,p[1]);ctx.stroke()}}
   ctx.textBaseline='alphabetic'}
  const cy=wrap(t*40,H+60)-30;const cg=ctx.createLinearGradient(0,cy-30,0,cy+30);cg.addColorStop(0,rgbaOf(K.acc,0));cg.addColorStop(.5,rgbaOf(K.acc,.14));cg.addColorStop(1,rgbaOf(K.acc,0));ctx.fillStyle=cg;ctx.fillRect(0,cy-30,W,60);
  ctx.fillStyle='rgba(232,245,232,.5)';if(Math.sin(t*6)>0)ctx.fillRect(W*.4,H*.5,6,11)}
 /* босс 9 (глава 9, синий экран): экран-окно в рамке. Трещины от краёв к центру, «:(» на горизонте, диалоги: одно настоящее «Разрешить?» и подделки со смещённой рамкой; полоса «Сбор сведений о сбое» застряла на 37%. Фаза 2: подделки дрожат и множатся; фаза 3: под цифрами сетка hex */
 function frozen(ctx,S,W,H,t){
  const P=GameChapter.PAL[8],K=GameChapter.kit({i:80}),ph=S.boss.phase,m=6;
  ctx.fillStyle='#02093a';ctx.fillRect(0,0,W,H);
  const g=ctx.createLinearGradient(0,m,0,H-m);g.addColorStop(0,P.top);g.addColorStop(1,P.bot);ctx.fillStyle=g;ctx.fillRect(m,m,W-2*m,H-2*m);
  ctx.save();ctx.beginPath();ctx.rect(m,m,W-2*m,H-2*m);ctx.clip();
  glow(ctx,W/2,H*.5,W*.6,K.acc,.14);
  ctx.strokeStyle=rgbaOf(K.acc,.4);ctx.lineWidth=1.2;
  for(let i=0;i<10;i++){const side=i%4,sx=side===0?0:side===1?W:hs(i)*W,sy=side===2?0:side===3?H:hs(i+3)*H;let x=sx,y=sy;ctx.beginPath();ctx.moveTo(x,y);for(let k=0;k<6;k++){x+=(W/2-x)*.09+(hs(i*9+k)-.5)*26;y+=(H/2-y)*.09+(hs(i*7+k)-.5)*26;ctx.lineTo(x,y)}ctx.stroke()}
  ctx.font='700 64px sans-serif';ctx.fillStyle='rgba(220,235,255,.08)';ctx.textAlign='center';ctx.fillText(':(',W/2,H*.45);
  const sp=ph===2?.08:.04;ctx.fillStyle=rgbaOf(K.acc,.45);
  for(let i=0;i<8;i++){const u=wrap(t*sp+i/8,1),ex=hs(i*4.1)<.5?0:W,ey=hs(i*2.7+1)*H,x=ex+(W/2-ex)*u+(hs(i)-.5)*20,y=ey+(H/2-ey)*u;ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+2,y);ctx.lineTo(x,y+3);ctx.lineTo(x-2,y);ctx.closePath();ctx.fill()}
  ctx.font='600 6px monospace';ctx.textAlign='left';
  const dlg=(x,y,w,h,title,al,off)=>{ctx.fillStyle='rgba(255,255,255,'+(al*.12).toFixed(3)+')';ctx.fillRect(x,y,w,h);ctx.strokeStyle=rgbaOf(K.acc,al);ctx.lineWidth=1;ctx.strokeRect(x+.5+off,y+.5+off,w-1,h-1);ctx.fillStyle=rgbaOf(K.acc,al*.8);ctx.fillRect(x,y,w,10);ctx.fillStyle='rgba(255,255,255,'+(al*1.2).toFixed(3)+')';ctx.fillText(title,x+4,y+7)};
  const sh=ph===2?Math.sin(t*9)*2:0;
  dlg(W*.08,H*.13,W*.42,46,'Ошибка',.14,2);
  if(ph>=2){dlg(W*.5+sh,H*.28,W*.42,42,'Внимание',.12,2);dlg(W*.1-sh,H*.56,W*.36,36,'Разрешить?',.12,2)}
  const bx=W/2-78,by=H*.68;dlg(bx,by,156,76,'Сбор сведений о сбое',.6,0);
  ctx.fillStyle=rgbaOf(K.acc,.4);ctx.fillText('Разрешить?',bx+8,by+22);
  ctx.strokeStyle=rgbaOf(K.acc,.5);ctx.strokeRect(bx+8.5,by+30.5,56,14);ctx.strokeRect(bx+92.5,by+30.5,56,14);
  ctx.fillText('Да',bx+26,by+40.5);ctx.fillText('Отмена',bx+104,by+40.5);
  ctx.strokeRect(bx+8.5,by+56.5,140,7);ctx.fillStyle=rgbaOf(K.acc,.5);ctx.fillRect(bx+9,by+57,Math.round(139*.37),6);
  ctx.fillText('37%',bx+8,by+70);
  if(ph===3){ctx.fillStyle=rgbaOf(K.acc,.16);for(let r=0;r<6;r++)for(let c=0;c<8;c++)ctx.fillText(((r*17+c*11+Math.floor(t*3))&255).toString(16).toUpperCase().padStart(2,'0'),m+8+c*((W-2*m-16)/8),H*.5+r*11)}
  ctx.font='600 9px monospace';ctx.fillStyle=rgbaOf(K.acc,.35);for(let i=0;i<4;i++)ctx.fillText(['STOP: 0x0000007B','FREEZE','SIGNAL LOST','3 1 4'][i],10,H*.18+i*20);
  ctx.fillStyle='rgba(0,0,0,.1)';for(let y=m;y<H-m;y+=3)ctx.fillRect(m,y,W-2*m,1);
  ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(m,m+wrap(t*20,H-2*m),W-2*m,3);
  ctx.restore();ctx.strokeStyle=rgbaOf(K.acc,.3);ctx.lineWidth=2;ctx.strokeRect(m-1,m-1,W-2*m+2,H-2*m+2)}
 /* босс 10 (глава 10, белое и чёрное): пространство без горизонта. Радиальный свет из центра, волны от центра, белый зал с десятью постаментами. Печати гаснут по мере урона (по HP); в фазе 4 все гаснут, волны сходятся в точку; поток воспоминаний снизу вверх; золотая полоса перехода */
 function voidSeals(ctx,S,W,H,t){
  const P=GameChapter.PAL[9],K=GameChapter.kit({i:90}),B=S.boss,ph=B.phase,cx=W/2,cy=H*.36,R=W*.4,fy=H*.8;
  const rg=ctx.createRadialGradient(cx,cy,0,cx,cy,H*.8);rg.addColorStop(0,'#fafaf7');rg.addColorStop(.45,'#8c8c90');rg.addColorStop(1,P.bot);ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
  ctx.lineWidth=1;
  for(let i=0;i<5;i++){let r=wrap(t*(ph===4?50:24)+i*H*.16,H*.8);if(ph===4)r=H*.8-r;ctx.strokeStyle='rgba(16,16,18,'+(.22*(1-r/(H*.8))).toFixed(3)+')';ctx.beginPath();ctx.ellipse(cx,cy,r*.9,r*.55,0,0,TAU);ctx.stroke()}
  ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.ellipse(cx,fy,W*.5,H*.1,0,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(16,16,18,.22)';ctx.beginPath();ctx.ellipse(cx,fy,W*.5,H*.1,0,0,TAU);ctx.stroke();
  for(let i=0;i<16;i++){const a=i/16*TAU;ctx.beginPath();ctx.moveTo(cx,fy);ctx.lineTo(cx+Math.cos(a)*W*.5,fy+Math.sin(a)*H*.1);ctx.stroke()}
  const lit=ph>=4?0:Math.max(1,Math.ceil(B.hp/10));
  for(let i=0;i<10;i++){const a=i/10*TAU+t*.12,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R*.55,on=i<lit;
   ctx.strokeStyle=on?rgbaOf(K.acc,.55):'rgba(16,16,18,.2)';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y);ctx.stroke();
   ctx.fillStyle='rgba(16,16,18,.55)';ctx.fillRect(x-4,y+7,8,9);
   ctx.save();ctx.translate(x,y);ctx.globalAlpha=on?.9:.22;ctx.strokeStyle='#101012';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,9,0,TAU);ctx.stroke();
   ctx.rotate(t*.5);ctx.beginPath();for(let k=0;k<6;k++){ctx.rotate(1.0472);ctx.moveTo(5,0);ctx.lineTo(9,0)}ctx.stroke();
   if(on){ctx.fillStyle=K.acc;ctx.beginPath();ctx.arc(0,0,2,0,TAU);ctx.fill()}ctx.restore()}
  ctx.font='600 7px monospace';ctx.textAlign='left';
  const MW=['помнил','имя','были','строка','никого','память'];
  for(let i=0;i<12;i++){const y=H-wrap(t*(14+i*2)+i*71,H),x=hs(i*3)*W*.8+W*.1;ctx.fillStyle='rgba(16,16,18,'+(.2+.15*hs(i)).toFixed(3)+')';ctx.fillText(MW[i%MW.length],x,y)}
  glow(ctx,W/2,H*.64,W*.5,K.acc,.14);
  ctx.fillStyle=rgbaOf(K.acc,.3);ctx.fillRect(0,H*.64,W,2);
  ctx.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<20;i++)ctx.fillRect(hs(i)*W,H*.7+hs(i+4)*H*.3,1.5,1.5);
  if(ph===4){ctx.fillStyle='#101012';ctx.beginPath();ctx.arc(cx,cy,3+4*Math.abs(Math.sin(t*2)),0,TAU);ctx.fill()}}
 /* id 1..10: true = фон нарисован. Для 1 рисовать внутри мирового слоя шахты (после translate) */
 function draw(ctx,S,W,H,t,id){
  if(id===1)shaft(ctx,S,W,H,t);else if(id===2)tower(ctx,S,W,H,t);else if(id===3)mirror(ctx,S,W,H,t);else if(id===4)conveyor(ctx,S,W,H,t);else if(id===5)scales(ctx,S,W,H,t);else if(id===6)shelves(ctx,S,W,H,t);else if(id===7)ring(ctx,S,W,H,t);else if(id===8)ribbon(ctx,S,W,H,t);else if(id===9)frozen(ctx,S,W,H,t);else if(id===10)voidSeals(ctx,S,W,H,t);else return false;return true}
  /* 0.20.6: платформы арен в цветах глав: 1 металл, 2 фиолетовое окно, 3 бирюзовое стекло, 4 кабель-лоток, 5 золотой ценник, 6 папка, 7 светящийся контур, 8 строка лога, 9 синее стекло, 10 белая плита. */
 function plat(ctx,S,x,y,w,h,st){
  const n=S&&S.bid;
  if(!(n>=1&&n<=10)||typeof GameChapter==='undefined')return GameArt.plat(ctx,x,y,w,h,st);
  const P=GameChapter.PAL[n-1],K=GameChapter.kit({i:(n-1)*10}),ww=Math.max(4,Math.round(w)),hh=Math.max(4,h),warn=st==='warn',lit=st==='lit',stale=st==='stale',thin=hh<=14;
  ctx.save();
  if(n===7){
   ctx.fillStyle='#050608';ctx.fillRect(x,y,ww,hh);
   if(!thin){ctx.fillStyle=rgbaOf(K.acc,.06);ctx.fillRect(x+2,y+2,ww-4,hh-4)}
   ctx.strokeStyle=warn?P.red:rgbaOf(K.acc,lit?.95:.6);ctx.lineWidth=stale?1:1.5;if(stale)ctx.setLineDash([4,3]);ctx.strokeRect(x+.5,y+.5,ww-1,hh-1);ctx.setLineDash([]);
   ctx.restore();return}
  if(n>=8){/* 0.20.7: 8 чёрная строка лога, 9 синее стекло с трещиной, 10 белая плита с печатью */
   if(n===8){ctx.fillStyle='#020503';ctx.fillRect(x,y,ww,hh);
    ctx.fillStyle=warn?P.red:rgbaOf(K.acc,stale?.35:.9);ctx.fillRect(x,y,ww,2);
    ctx.fillStyle=rgbaOf(K.acc,.3);for(let X=x+4;X<x+ww-6;X+=12+(X%3)*2)ctx.fillRect(X,y+5,6+(X%5),1.5);
    if(stale){ctx.strokeStyle=rgbaOf(K.acc,.7);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+4,y+hh/2);ctx.lineTo(x+ww-4,y+hh/2);ctx.stroke()}}
   else if(n===9){const g2=ctx.createLinearGradient(0,y,0,y+Math.min(hh,46));g2.addColorStop(0,stale?'#3d5a8f':lit?K.hi:K.light);g2.addColorStop(1,K.dark);ctx.fillStyle=g2;ctx.fillRect(x,y,ww,hh);
    ctx.fillStyle=warn?'#ffffff':'rgba(255,255,255,.85)';ctx.fillRect(x,y,ww,2);
    if(!thin){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+ww*.3,y+2);ctx.lineTo(x+ww*.38,y+hh*.6);ctx.lineTo(x+ww*.34,y+hh);ctx.stroke()}}
   else{const g3=ctx.createLinearGradient(0,y,0,y+Math.min(hh,46));g3.addColorStop(0,stale?'#9a9a9e':'#f5f5f2');g3.addColorStop(1,'#2b2b2e');ctx.fillStyle=g3;ctx.fillRect(x,y,ww,hh);
    ctx.fillStyle=warn?P.red:(lit?K.acc:'#101012');ctx.fillRect(x,y,ww,2);
    ctx.fillStyle='#101012';ctx.fillRect(x,y+hh-2,ww,2);
    if(!thin){ctx.strokeStyle='#101012';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x+ww/2,y+hh/2,Math.min(3,hh/3),0,TAU);ctx.stroke()}}
   ctx.restore();return}
  const g=ctx.createLinearGradient(0,y,0,y+Math.min(hh,46));
  if(n===3){g.addColorStop(0,stale?'#59626a':lit?K.light:K.mid);g.addColorStop(1,stale?'#262b30':K.dark)}
  else{g.addColorStop(0,K.mid);g.addColorStop(1,K.dark)}
  ctx.fillStyle=g;ctx.fillRect(x,y,ww,hh);
  ctx.fillStyle=warn?K.red:((lit||n===3||n===4)&&!stale?K.hi:K.acc);ctx.fillRect(x,y,ww,2);
  ctx.fillStyle=K.ink;ctx.globalAlpha=.55;ctx.fillRect(x,y+hh-2,ww,2);ctx.globalAlpha=1;
  if(n===1&&!thin){ctx.fillStyle=K.light;for(let X=x+6;X<x+ww-4;X+=18)ctx.fillRect(X,y+5,2,2)}
  if(n===1&&thin){const tw=Math.min(28,ww*.4);ctx.fillStyle=K.dark;ctx.fillRect(x,y-5,tw,5);ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(x+.5,y-4.5,tw-1,4)}
  if(n===2&&!thin){ctx.fillStyle=K.acc;ctx.globalAlpha=.8;ctx.fillRect(x,y+2,ww,4);ctx.globalAlpha=1;ctx.fillStyle=K.ink;for(let X=0;X<3;X++)ctx.fillRect(x+ww-8+X*3,y+3,2,2)}
  if(n===3&&!stale&&!thin){ctx.fillStyle='rgba(255,255,255,.16)';for(let X=x+10;X<x+ww-6;X+=26)ctx.fillRect(X,y+6,3,Math.max(2,hh-12))}
  if(n===3&&stale){ctx.strokeStyle='rgba(241,242,244,.45)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+ww*.25,y+1);ctx.lineTo(x+ww*.32,y+Math.min(hh,8));ctx.lineTo(x+ww*.4,y+3);ctx.stroke()}
  if(n===4){ctx.fillStyle=rgbaOf(K.acc,.35);for(let X=x+5;X<x+ww-3;X+=9)ctx.fillRect(X,y+3,2,Math.max(2,hh-5))}
  if(n===5){ctx.fillStyle=K.acc;ctx.fillRect(x,y+hh-3,ww,1);if(!thin&&ww>30)ctx.fillRect(x+ww-16,y+3,10,Math.max(2,hh-6))}
  if(n===6){const tw=Math.min(26,ww*.4);ctx.fillStyle=K.acc;ctx.fillRect(x,y-4,tw,4);if(warn){ctx.fillStyle=P.red;ctx.fillRect(x+ww-12,y+4,8,4)}}
  ctx.restore()}
 return{draw,plat}})();

/* ===== РИСУНКИ БОССОВ (0.7.1): десять тел в одной палитре: серый металл, красное око, белые блики =====
   Только рисование (canvas), без логики и DOM. Вызывается из game.js: GameBossArt.draw(ctx,S,t). Начало координат уже в центре босса.
   Хитбоксов у тел нет: боссов не бьют, их «исправляют» ключами, поэтому внешний вид свободный. */
const GameBossArt=(()=>{
 const TAU=6.2832,RED='#e0262b',W='#f1f2f4';
 /* объёмный блок: тело, светлая грань сверху, тёмная снизу, контур */
 function box(ctx,x,y,w,h,base,top){
  ctx.fillStyle=base;ctx.fillRect(x,y,w,h);ctx.fillStyle=top||'rgba(255,255,255,.2)';ctx.fillRect(x,y,w,Math.max(2,h*.08));ctx.fillRect(x,y,2,h);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x,y+h-Math.max(2,h*.08),w,Math.max(2,h*.08));ctx.fillRect(x+w-2,y,2,h);
  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1)}
 const grad=(ctx,y0,y1,a,b)=>{const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 function glow(ctx,x,y,r,c,a){GameArt.glowDot(ctx,x,y,r,c.indexOf('224')>0?'#e0262b':'#f1f2f4',a)}
 const eyeGlow=(ctx,x,y,r,eye)=>glow(ctx,x,y,r,eye===RED?'rgba(224,38,43,1)':'rgba(241,242,244,1)',.5);
 function slit(ctx,x,y,w,h,eye){ctx.fillStyle='#050506';ctx.fillRect(x-w-3,y-3,w*2+6,h+6);eyeGlow(ctx,x,y+h/2,26,eye);ctx.fillStyle=eye;ctx.fillRect(x-w/2,y,w,h)}
 /* --- 0.20.5: боссы 1–3 рисуются в палитре своей главы: K = GameChapter.kit (1 металл, 2 фиолетовый, 3 бирюзовый) --- */
 const metalG=(c,K,y0,y1)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,K.light);g.addColorStop(.55,K.mid);g.addColorStop(1,K.dark);return g};
 function eyeSlit(ctx,K,x,y,w,h,conf){/* око-щель со свечением: цвет главы, белое, когда босс сбит с толку */
  const c=conf?W:K.red;GameArt.glowDot(ctx,x,y,Math.max(w,h)*2.2,c,.5);ctx.fillStyle=c;ctx.fillRect(x-w/2,y-h/2,w,h)}
 /* Потерянный Страж (глава 1): ржавая арка-дверь на двух шарнирных ногах; на груди пустая рамка, в которую вставляют путь; папки на нитях */
 function arch(ctx,K,t,st,conf){
  const bob=Math.sin(t*2.2)*1.6,tilt=Math.sin(t*1.3)*.04;
  ctx.lineCap='round';
  for(let s=-1;s<=1;s+=2){const k=Math.sin(t*3+(s>0?0:Math.PI)),x=s*15,kx=x+s*2+k*2,fx=x+s*4+k*4;
   ctx.beginPath();ctx.moveTo(x,30+bob);ctx.lineTo(kx,44+bob);ctx.lineTo(fx,56);
   ctx.strokeStyle=K.ink;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=K.mid;ctx.lineWidth=4;ctx.stroke();
   ctx.fillStyle=K.dark;ctx.fillRect(fx-7,54,14,5)}
  ctx.lineCap='butt';
  ctx.save();ctx.translate(0,bob);ctx.rotate(tilt);
  const frame=()=>{ctx.beginPath();ctx.moveTo(-34,38);ctx.lineTo(-34,-14);ctx.arc(0,-14,34,Math.PI,0);ctx.lineTo(34,38);ctx.closePath()};
  frame();ctx.fillStyle=metalG(ctx,K,-48,38);ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.arc(0,-14,30,Math.PI,0);ctx.strokeStyle=K.hi;ctx.globalAlpha=.45;ctx.lineWidth=1.2;ctx.stroke();ctx.globalAlpha=1;
  for(let i=0;i<=6;i++){const a=Math.PI-i*Math.PI/6;ctx.fillStyle=K.light;ctx.beginPath();ctx.arc(Math.cos(a)*27,-14+Math.sin(a)*27,1.6,0,TAU);ctx.fill()}
  ctx.fillStyle=K.ink;ctx.fillRect(-37,-4,5,11);ctx.fillRect(-37,20,5,11);ctx.fillStyle=K.light;ctx.fillRect(-37,-4,5,2);ctx.fillRect(-37,20,5,2);
  const door=()=>{ctx.beginPath();ctx.moveTo(-22,20);ctx.lineTo(-22,-12);ctx.arc(0,-12,22,Math.PI,0);ctx.lineTo(22,20);ctx.closePath()};
  door();ctx.fillStyle='#07090b';ctx.fill();
  ctx.save();door();ctx.clip();ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(-22+((t*18)%44),-40,6,90);ctx.restore();
  ctx.strokeStyle=K.dark;ctx.lineWidth=2;door();ctx.stroke();
  eyeSlit(ctx,K,0,-22,5,20,conf);
  /* грудь: пустая рамка-табличка; состояние рамки приходит из boss12 (S.fr): open — вставлен путь */
  const on=st==='open',hot=st==='warn'&&Math.sin(t*24)>0;
  ctx.fillStyle='#0b0c0f';ctx.fillRect(-24,23,48,13);
  ctx.setLineDash([3,2]);ctx.strokeStyle=on?K.hi:hot?K.red:K.light;ctx.lineWidth=2;ctx.strokeRect(-24,23,48,13);ctx.setLineDash([]);
  ctx.fillStyle=on?K.hi:'rgba(241,242,244,.6)';ctx.font='700 10px monospace';ctx.textAlign='center';
  ctx.fillText(on?'/home/':(Math.sin(t*4)>0?'/_':'/'),0,33);
  /* папки-таблички на нитях: потерянные файлы, которые Страж ищет */
  for(let i=0;i<3;i++){const a=t*.9+i*2.1,x=Math.cos(a)*(44+i*3),y=-44-i*10+Math.sin(a*1.3)*4;
   ctx.strokeStyle='rgba(241,242,244,.22)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,-40+i*2);ctx.lineTo(x,y-7);ctx.stroke();
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(a)*.22);
   ctx.fillStyle=K.dark;ctx.fillRect(-8,-9,8,3);ctx.fillStyle=metalG(ctx,K,-9,8);ctx.fillRect(-8,-6,16,14);
   ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(-8,-6,16,14);ctx.fillStyle=K.red;ctx.fillRect(-4,0,8,2);ctx.restore()}
  ctx.restore();
  /* пыль с ног */
  for(let i=0;i<7;i++){const k=(t*1.4+i*.31)%1;ctx.fillStyle='rgba(241,242,244,'+(.7*(1-k)).toFixed(2)+')';ctx.fillRect(-30+i*10+Math.sin(i*5)*6,44+k*46,3,3)}
 }
 /* Колосс Переполнения (глава 2, фиолетовая): гора вложенных окон; вместо лица окно «Подождите» с полосой загрузки; переполнение сыплется снизу */
 function stack(ctx,K,t,conf){
  for(let i=0;i<5;i++){const w=82-i*8,x=-w/2,y=-46+i*17;
   ctx.fillStyle=i%2?K.mid:K.dark;ctx.fillRect(x,y,w,15);
   ctx.fillStyle=K.acc;ctx.globalAlpha=.9;ctx.fillRect(x,y,w,4);ctx.globalAlpha=1;
   ctx.fillStyle=K.ink;ctx.fillRect(x+w-9,y+1,2,2);ctx.fillRect(x+w-6,y+1,2,2);ctx.fillRect(x+w-3,y+1,2,2);
   ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x+4,y+7,w-14,1);ctx.fillRect(x+4,y+10,w-24,1);
   ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,14)}
  const fx=-22,fy=-8,fw=44,fh=30,pct=Math.floor((t*9)%100),bar=fw-10;
  ctx.fillStyle='#050608';ctx.fillRect(fx,fy,fw,fh);
  ctx.fillStyle=K.acc;ctx.fillRect(fx,fy,fw,4);
  ctx.strokeStyle=K.light;ctx.lineWidth=1;ctx.strokeRect(fx+.5,fy+.5,fw-1,fh-1);
  ctx.fillStyle=K.hi;ctx.font='600 6px monospace';ctx.textAlign='left';ctx.fillText(conf?'???':'Подождите',fx+3,fy+12);
  ctx.fillStyle='#14161c';ctx.fillRect(fx+5,fy+16,bar,5);
  ctx.fillStyle=conf?K.hi:K.acc;ctx.fillRect(fx+5,fy+16,bar*pct/100,5);
  ctx.fillStyle=K.red;ctx.textAlign='right';ctx.fillText(pct+'%',fx+fw-3,fy+fh-3);
  for(let s=-1;s<=1;s+=2)for(let j=0;j<3;j++){const y=-2+j*14+Math.sin(t*2+j+s)*1.5;
   ctx.save();ctx.translate(s*50,y);ctx.rotate(s*.12);ctx.fillStyle=j%2?K.mid:K.dark;ctx.fillRect(-7,-6,14,12);
   ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(-7,-6,14,12);ctx.fillStyle=K.acc;ctx.fillRect(-5,-4,10,2);ctx.restore()}
  for(let i=0;i<6;i++){const k=(t*.8+i*.17)%1;ctx.fillStyle='rgba(165,148,255,'+(.7*(1-k)).toFixed(2)+')';ctx.fillRect(-30+i*12,40+k*46,6,6)}
 }
 /* Хозяин Устаревшего Кэша (глава 3, бирюзовая): высокий силуэт из стекла и миниатюр старых кадров; лицо — застывший кадр */
 function glass(ctx,K,t,conf){
  const body=()=>{ctx.beginPath();ctx.moveTo(-24,-42);ctx.lineTo(24,-42);ctx.lineTo(31,50);ctx.lineTo(-31,50);ctx.closePath()};
  ctx.save();ctx.globalAlpha=.2;ctx.translate(-9+Math.sin(t*2)*2,4);body();ctx.fillStyle=K.acc;ctx.fill();ctx.restore();
  const g=ctx.createLinearGradient(0,-42,0,50);g.addColorStop(0,K.dark);g.addColorStop(1,K.deep);
  body();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();
  for(let r=0;r<6;r++)for(let c=0;c<2;c++){const x=-20+c*22,y=-36+r*14,fresh=(r*2+c+Math.floor(t*.8))%3!==1;
   ctx.fillStyle=fresh?K.mid:'#2a3034';ctx.fillRect(x,y,18,11);
   ctx.globalAlpha=(fresh?.35:.16)+.14*Math.sin(t*3+r*2+c);ctx.fillStyle=fresh?K.hi:'#9aa3a8';ctx.fillRect(x+2,y+2,14,2);ctx.fillRect(x+2,y+6,9,1);ctx.globalAlpha=1;
   if(!fresh){ctx.strokeStyle='rgba(241,242,244,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+3,y+10);ctx.lineTo(x+9,y+4);ctx.lineTo(x+15,y+8);ctx.stroke()}}
  ctx.fillStyle='#03080b';ctx.fillRect(-14,-36,28,20);ctx.strokeStyle=K.acc;ctx.lineWidth=1;ctx.strokeRect(-14.5,-35.5,28,20);
  ctx.fillStyle=K.acc;ctx.fillRect(-7,-31,3,10);ctx.fillRect(4,-31,3,10);
  ctx.fillStyle=conf?W:K.red;ctx.fillRect(-14,-26+Math.sin(t*6)*6,28,1.5);
  GameArt.glowDot(ctx,0,-26,14,K.red,.25);
  ctx.strokeStyle=K.acc;ctx.globalAlpha=.4;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-8,8);ctx.lineTo(4,18);ctx.lineTo(-3,30);ctx.lineTo(9,46);ctx.moveTo(12,-6);ctx.lineTo(19,5);ctx.lineTo(14,16);ctx.stroke();ctx.globalAlpha=1;
 }
 /* --- 0.20.6: боссы 4–7 в палитре своей главы (K = GameChapter.kit) --- */
 /* Пакетный Шторм (глава 4, ночь): медуза из кабелей; купол-антенна; в центре индикатор «…», три точки зажигаются по очереди; RETRY n/7 — семь повторов по 5 с */
 function jelly(ctx,K,t,conf){
  const on=Math.floor(t*2.5)%3,n=Math.floor(t/5)%7+1;
  for(let i=0;i<9;i++){const a=-Math.PI*.9+i*Math.PI*.225,x0=Math.cos(a)*30,y0=Math.sin(a)*12-2,L=34+(i%3)*8,sw=Math.sin(t*2+i)*6,ex=x0+sw*.5+(i-4)*3,ey=y0+L;
   ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x0+sw,y0+L*.6,ex,ey);
   ctx.strokeStyle=K.ink;ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle=K.mid;ctx.lineWidth=2;ctx.stroke();
   if(i%3===2){ctx.fillStyle=K.red;ctx.globalAlpha=.6+.4*Math.sin(t*9+i);ctx.beginPath();ctx.arc(ex,ey,2.2,0,TAU);ctx.fill();ctx.globalAlpha=1}
   else{ctx.fillStyle=K.dark;ctx.fillRect(ex-3,ey-2,6,4)}}
  ctx.beginPath();ctx.arc(0,-6,34,Math.PI,0);ctx.closePath();
  const g=ctx.createLinearGradient(0,-40,0,-6);g.addColorStop(0,K.light);g.addColorStop(.6,K.mid);g.addColorStop(1,K.dark);
  ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=K.acc;ctx.globalAlpha=.5;ctx.fillRect(-30,-6,60,3);ctx.globalAlpha=1;
  ctx.strokeStyle=K.light;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-40);ctx.lineTo(0,-52);ctx.stroke();
  ctx.fillStyle=K.light;ctx.beginPath();ctx.ellipse(0,-54,10,4,0,0,TAU);ctx.fill();ctx.strokeStyle=K.ink;ctx.stroke();
  ctx.fillStyle=Math.sin(t*6)>0?K.red:K.dark;ctx.beginPath();ctx.arc(0,-60,2,0,TAU);ctx.fill();
  ctx.fillStyle='#050608';ctx.fillRect(-15,-21,30,14);ctx.strokeStyle=K.acc;ctx.lineWidth=1;ctx.strokeRect(-14.5,-20.5,29,13);
  for(let i=0;i<3;i++){ctx.fillStyle=(i===on||conf)?K.acc:'rgba(127,208,255,.2)';ctx.beginPath();ctx.arc(-9+i*9,-14,2.4,0,TAU);ctx.fill()}
  if(!conf)GameArt.glowDot(ctx,(on-1)*9,-14,12,K.acc,.25);
  ctx.font='600 6px monospace';ctx.fillStyle=K.acc;ctx.textAlign='center';ctx.fillText('RETRY '+n+'/7',0,1);
 }
 /* Монарх Лимита (глава 5, золото): трон с короной-счётчиком, табло «429» на лице, шестерня лимита за спиной, ценники на подлокотниках */
 function throne(ctx,K,t,S,conf){
  const tok=Math.max(0,Math.min(100,S.tok==null?50:S.tok)),low=tok<20;
  ctx.save();ctx.translate(0,-2);ctx.rotate(Math.sin(t*.5)*.03);
  ctx.save();ctx.translate(0,-8);ctx.rotate(t*.6);ctx.fillStyle=K.dark;ctx.beginPath();for(let i=0;i<14;i++){const a=i*TAU/14,r=i%2?36:44;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();ctx.restore();
  const bg=ctx.createLinearGradient(0,-40,0,30);bg.addColorStop(0,K.light);bg.addColorStop(.5,K.mid);bg.addColorStop(1,K.dark);
  ctx.beginPath();ctx.moveTo(-26,30);ctx.lineTo(-26,-30);ctx.lineTo(-20,-40);ctx.lineTo(20,-40);ctx.lineTo(26,-30);ctx.lineTo(26,30);ctx.closePath();
  ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=K.hi;ctx.beginPath();ctx.moveTo(-24,-40);ctx.lineTo(-24,-56);ctx.lineTo(-12,-46);ctx.lineTo(0,-60);ctx.lineTo(12,-46);ctx.lineTo(24,-56);ctx.lineTo(24,-40);ctx.closePath();ctx.fill();ctx.strokeStyle=K.ink;ctx.stroke();
  for(const x of [-24,0,24])GameArt.glowDot(ctx,x,x===0?-60:-56,4,K.acc,.6);
  ctx.fillStyle='#050608';ctx.fillRect(-20,-38,40,4);ctx.fillStyle=low?K.red:K.acc;ctx.fillRect(-20,-38,40*tok/100,4);
  ctx.fillStyle='#050608';ctx.fillRect(-20,-22,40,26);ctx.strokeStyle=K.acc;ctx.lineWidth=1;ctx.strokeRect(-19.5,-21.5,39,25);
  ctx.font='700 14px monospace';ctx.textAlign='center';ctx.fillStyle=low&&Math.sin(t*8)>0?K.red:K.acc;ctx.fillText('429',0,-4);
  ctx.font='600 5px monospace';ctx.fillStyle=K.light;ctx.fillText('LIMIT',0,4);
  for(const s of [-1,1]){ctx.fillStyle=K.mid;ctx.fillRect(s*30-6,0,12,26);ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(s*30-5.5,.5,11,25);
   ctx.save();ctx.translate(s*30,24);ctx.rotate(s*(.1+.08*Math.sin(t*2+s)));ctx.fillStyle=K.hi;ctx.fillRect(-8,-4,16,11);ctx.fillStyle=K.red;ctx.fillRect(-5,-2,3,3);ctx.fillStyle=K.ink;ctx.font='700 6px monospace';ctx.textAlign='center';ctx.fillText('-20%',1,4);ctx.restore()}
  ctx.fillStyle=K.dark;ctx.fillRect(-28,22,56,8);ctx.fillStyle=K.acc;ctx.globalAlpha=.4;ctx.fillRect(-28,22,56,2);ctx.globalAlpha=1;
  for(let i=0;i<5;i++){const x=-18+i*9,y=38-(i%2)*2;ctx.fillStyle=K.acc;ctx.beginPath();ctx.ellipse(x,y,5,2.5,0,0,TAU);ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.stroke()}
  ctx.restore();
 }
 /* Стиратель Реестра (глава 6, янтарь): безликий Регистратор с ластиком вместо руки, табличка «ВЫ УВЕРЕНЫ?» на шее; слева окно «rm -r … Разрешить?» с кнопкой «Отклонить» */
 function clerk(ctx,K,t,conf){
  const P=GameChapter.PAL[5],pulse=Math.sin(t*4)>0,paper='#e8dcc4';
  ctx.fillStyle='#17120a';ctx.fillRect(-66,-58,48,30);
  ctx.strokeStyle=pulse?P.red:K.mid;ctx.lineWidth=1.5;ctx.strokeRect(-65.5,-57.5,47,29);
  ctx.fillStyle=P.red;ctx.fillRect(-66,-58,48,6);
  ctx.font='600 5px monospace';ctx.textAlign='left';ctx.fillStyle=K.hi;ctx.fillText('rm -r /*',-62,-46);ctx.fillText('Разрешить?',-62,-38);
  ctx.fillStyle=K.acc;ctx.fillRect(-44,-34,26,7);ctx.fillStyle=K.ink;ctx.font='600 4.5px monospace';ctx.textAlign='center';ctx.fillText('Отклонить',-31,-29);
  const cg=ctx.createLinearGradient(0,-24,0,44);cg.addColorStop(0,K.mid);cg.addColorStop(1,K.deep);
  ctx.beginPath();ctx.moveTo(-22,-24);ctx.lineTo(22,-24);ctx.lineTo(30,44);ctx.lineTo(-30,44);ctx.closePath();ctx.fillStyle=cg;ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=paper;ctx.beginPath();ctx.moveTo(-10,-24);ctx.lineTo(0,-12);ctx.lineTo(10,-24);ctx.closePath();ctx.fill();
  ctx.fillStyle=P.red;for(let i=0;i<4;i++){ctx.globalAlpha=.55;ctx.fillRect(-16+i*10,2+(i%2)*14,6,4)}ctx.globalAlpha=1;
  ctx.fillStyle=paper;ctx.beginPath();ctx.ellipse(0,-34,13,16,0,0,TAU);ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(-5,-42,3,5,-.3,0,TAU);ctx.fill();
  ctx.fillStyle='#f5efe0';ctx.fillRect(-19,-17,38,10);ctx.strokeStyle=P.red;ctx.lineWidth=1;ctx.strokeRect(-18.5,-16.5,37,9);
  ctx.fillStyle=P.red;ctx.font='700 5px monospace';ctx.textAlign='center';ctx.fillText('ВЫ УВЕРЕНЫ?',0,-10);
  ctx.save();ctx.translate(24,-16);ctx.rotate(-.7+Math.sin(t*1.8)*.12);
  ctx.fillStyle=K.mid;ctx.fillRect(-4,0,8,22);ctx.strokeStyle=K.ink;ctx.lineWidth=1.5;ctx.strokeRect(-4,0,8,22);
  ctx.fillStyle=P.red;ctx.fillRect(-14,22,28,22);ctx.fillStyle='#f5efe0';ctx.fillRect(-14,30,28,5);ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.strokeRect(-14,22,28,22);
  ctx.restore();
  for(let i=0;i<4;i++){const k=(t*1.2+i*.27)%1;ctx.fillStyle='rgba(232,220,196,'+(.6*(1-k)).toFixed(2)+')';ctx.fillRect(40+i*3-k*6,12+k*36,2,2)}
  ctx.fillStyle=K.acc;ctx.fillRect(-48,4,18,11);ctx.fillStyle=K.mid;ctx.fillRect(-48,8,18,10);ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(-48,4,18,14);
  ctx.fillStyle=P.red;ctx.fillRect(-44,11,6,2);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,46,32,5,0,0,TAU);ctx.fill();
 }
 /* Тень (глава 7, негатив): чёрная копия Кенотафа с красными глазами и шлейфом помех; три тёмных байта над ней светятся по очереди */
 function shadow(ctx,K,t,conf){
  const P=GameChapter.PAL[6];
  for(let i=3;i>0;i--){ctx.globalAlpha=.12*i/3;ctx.fillStyle='#0b0b0d';ctx.beginPath();ctx.ellipse(-i*5,2,26,24,0,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  ctx.fillStyle='#000';ctx.strokeStyle=K.light;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,28,26,0,0,TAU);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-6,-24);ctx.lineTo(4,-40);ctx.lineTo(12,-22);ctx.closePath();ctx.fill();ctx.stroke();
  GameArt.glowDot(ctx,0,-4,30,P.red,conf?.25:.5);ctx.fillStyle=conf?'#f1f2f4':P.red;ctx.beginPath();ctx.ellipse(-9,-4,3.5,7,0,0,TAU);ctx.ellipse(9,-4,3.5,7,0,0,TAU);ctx.fill();
  if(Math.sin(t*9)>.75){ctx.fillStyle='rgba(241,242,244,.5)';ctx.fillRect(-30,Math.sin(t*3)*14,60,2)}
  for(let i=0;i<3;i++){const x=[-46,0,46][i],y=[-6,-54,-6][i],on=Math.floor(t*1.5)%3===i;ctx.fillStyle=on?K.acc:'#1a1c22';ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill();ctx.strokeStyle=K.light;ctx.lineWidth=1;ctx.stroke();if(on)GameArt.glowDot(ctx,x,y,12,K.acc,.5)}
 }
 /* --- 0.20.7: боссы 8–10 в палитре своей главы (K = GameChapter.kit) --- */
 /* Летописец Забвения (глава 8, зелёный код): змея из лент памяти; на каждом втором стыке значок побеждённого Стража («Реприза»: 404, OVF, STALE, TMO, 429, RED); настоящие сегменты горят ровно, подделки мерцают; маска из страниц с печатью «ЗАПИСАНО» */
 function scribe(ctx,K,t){
  const tags=['404','OVF','STALE','TMO','429','RED'],pts=[];
  for(let i=0;i<=12;i++)pts.push([Math.sin(i*.8+t*2)*8-i*4+20,i*4+34]);
  ctx.lineCap='round';
  for(let i=0;i<12;i++){const x0=pts[i][0],y0=pts[i][1],x1=pts[i+1][0],y1=pts[i+1][1],real=i%2===0;
   ctx.globalAlpha=real?1:(Math.sin(t*12+i)>0?.9:.25);
   ctx.strokeStyle='#0c1d12';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
   ctx.strokeStyle=real?K.acc:K.mid;ctx.lineWidth=7;ctx.stroke();ctx.globalAlpha=1}
  ctx.lineCap='butt';
  for(let i=1;i<=11;i+=2){const x=pts[i][0],y=pts[i][1];ctx.fillStyle=K.ink;ctx.fillRect(x-10,y-4,20,8);ctx.strokeStyle=K.acc;ctx.lineWidth=1;ctx.strokeRect(x-9.5,y-3.5,19,7);ctx.fillStyle=K.acc;ctx.font='700 5px monospace';ctx.textAlign='center';ctx.fillText(tags[(i-1)/2],x,y+2)}
  box(ctx,-26,-34,52,64,'#d0d2d7','rgba(255,255,255,.6)');
  ctx.fillStyle='rgba(0,0,0,.35)';for(let i=0;i<5;i++)ctx.fillRect(-19,-26+i*8,38-(i%2)*10,2);
  ctx.save();ctx.translate(14,-27);ctx.rotate(-.25);ctx.strokeStyle=K.red;ctx.lineWidth=1;ctx.strokeRect(-10,-4,20,8);ctx.fillStyle=K.red;ctx.font='700 4.5px monospace';ctx.textAlign='center';ctx.fillText('ЗАПИСАНО',0,1.5);ctx.restore();
  ctx.fillStyle='#050506';ctx.fillRect(-17,-12,34,16);slit(ctx,0,-9,14,4,K.acc);
  ctx.fillStyle=K.acc;ctx.globalAlpha=.7;ctx.font='600 8px monospace';ctx.textAlign='center';ctx.fillText('0x'+((t*9|0)%256).toString(16).toUpperCase(),0,-40);ctx.globalAlpha=1;
 }
 /* Страж Тишины (глава 9, синий экран): сжатая сфера из кадров-осколков; трещины растут по мере потери HP; внутри пластина с кодом «0x0000007B» и два белых огонька-глаза; кольцо «Замри» пульсирует */
 function sphere(ctx,K,t,hp){
  const n=Math.floor((100-Math.max(0,hp||0))/12);
  const g=ctx.createRadialGradient(-8,-10,4,0,0,32);g.addColorStop(0,K.hi);g.addColorStop(.6,K.light);g.addColorStop(1,K.mid);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,30,0,TAU);ctx.fill();
  for(let i=0;i<12;i++){const a=i*2.4+t*.15,r=Math.sqrt((i+.5)/12)*24,x=Math.cos(a)*r,y=Math.sin(a)*r;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(-4,-3,8,6);ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(-4,-3,8,6);ctx.restore()}
  ctx.strokeStyle=K.ink;ctx.lineWidth=2;for(let i=0;i<n;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(i*2.1)*30,Math.sin(i*2.1)*30);ctx.stroke()}
  ctx.fillStyle=K.ink;ctx.fillRect(-14,-9,28,15);ctx.strokeStyle=K.acc;ctx.lineWidth=1;ctx.strokeRect(-13.5,-8.5,27,14);
  ctx.fillStyle=K.acc;ctx.font='600 4.5px monospace';ctx.textAlign='center';ctx.fillText('0x0000007B',0,-2);
  eyeGlow(ctx,-5,3,7,W);eyeGlow(ctx,5,3,7,W);ctx.fillStyle=W;ctx.fillRect(-7,1.5,4,3);ctx.fillRect(3,1.5,4,3);
  ctx.globalAlpha=.35+.25*Math.sin(t*3);ctx.strokeStyle=K.acc;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,36+Math.sin(t*3)*2,0,TAU);ctx.stroke();ctx.globalAlpha=1;
  for(let i=0;i<5;i++){const a=t*.6+i*1.26;ctx.save();ctx.translate(Math.cos(a)*44,Math.sin(a)*34);ctx.rotate(a*2);ctx.fillStyle=K.light;ctx.fillRect(-4,-3,8,6);ctx.restore()}
 }
 /* Кернел (глава 10, белое и чёрное): высокий силуэт в плаще из кода; лицо из строк логов и горящие красные глаза; в правой руке красная папка «КОМАНДА»; десять Печатей по кругу гаснут по HP */
 function kernel(ctx,K,t,hp){
  const lit=Math.ceil(Math.max(0,hp||0)/10);
  ctx.fillStyle=grad(ctx,-32,52,'#2b2c31','#08080a');ctx.beginPath();ctx.moveTo(-14,-30);ctx.lineTo(14,-30);ctx.lineTo(26,52);ctx.lineTo(-26,52);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(241,242,244,.22)';ctx.font='600 7px monospace';ctx.textAlign='center';for(let i=0;i<7;i++)ctx.fillText(((i*37+(t*6|0))%2)?'01':'10',(i%2?-6:6),-8+i*8);
  ctx.fillStyle='#050506';ctx.fillRect(-14,-34,28,22);ctx.strokeStyle='rgba(184,186,192,.6)';ctx.lineWidth=1;ctx.strokeRect(-14,-34,28,22);
  ctx.font='600 4px monospace';ctx.textAlign='left';ctx.fillStyle='rgba(241,242,244,.55)';['[ERR] 404','[WARN] 429','[OK] load'].forEach((s,i)=>ctx.fillText(s,-12,-18+i*5));
  eyeGlow(ctx,-5,-27,8,RED);eyeGlow(ctx,5,-27,8,RED);ctx.fillStyle=RED;ctx.fillRect(-8,-29,5,4);ctx.fillRect(3,-29,5,4);
  ctx.fillStyle='#2b2c31';ctx.fillRect(14,-14,6,20);
  ctx.save();ctx.translate(26,-6);ctx.rotate(-.2+Math.sin(t*1.5)*.05);ctx.fillStyle=RED;ctx.fillRect(-10,-12,20,24);ctx.strokeStyle=K.ink;ctx.lineWidth=1.5;ctx.strokeRect(-10,-12,20,24);ctx.fillStyle=W;ctx.font='700 4px monospace';ctx.textAlign='center';ctx.fillText('КОМАНДА',0,-4);ctx.fillRect(-7,0,14,1.5);ctx.fillRect(-7,4,10,1.5);ctx.restore();
  for(let i=0;i<10;i++){const a=i*.628+t*.3;ctx.fillStyle=i<lit?K.acc:'#2b2c31';ctx.beginPath();ctx.arc(Math.cos(a)*58,Math.sin(a)*40,4,0,TAU);ctx.fill()}
 }
 function draw(ctx,S,t){
  const B=S.boss,id=S.bid,eye=B.conf?W:RED;
  if(id<=3){/* 0.20.5: боссы 1–3 в палитре своей главы */
   const K=GameChapter.kit({i:(id-1)*10}),st=S.fr?S.fr.st:'wait';
   if(id===1)arch(ctx,K,t,st,B.conf);
   else if(id===2)stack(ctx,K,t,B.conf);
   else glass(ctx,K,t,B.conf)}
  else if(id>=4&&id<=7){const K=GameChapter.kit({i:(id-1)*10});
   if(id===4)jelly(ctx,K,t,B.conf);else if(id===5)throne(ctx,K,t,S,B.conf);else if(id===6)clerk(ctx,K,t,B.conf);else shadow(ctx,K,t,B.conf)}
  else if(id>=8&&id<=10){const K=GameChapter.kit({i:(id-1)*10});
   if(id===8)scribe(ctx,K,t);else if(id===9)sphere(ctx,K,t,B.hp);else kernel(ctx,K,t,B.hp)}
  if(B.conf&&id===1){ctx.fillStyle=W;ctx.font='700 10px monospace';ctx.textAlign='center';ctx.fillText('404',0,-52)}}
 return{draw}})();

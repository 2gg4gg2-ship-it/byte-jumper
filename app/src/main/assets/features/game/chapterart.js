/* ===== chapterart.js: облик уровней по главам (слой 2, рисование). Каждые 10 уровней — свой мир:
   фон, баги и шипы. Палитра и мотивы — из описаний глав в story.js (свалка, стек, зеркала, оптоволокно,
   облака, стеллажи, рентген, лог, синий экран, белое пространство). Геометрия и хитбоксы не меняются:
   баг рисуется в радиусе R, шип — в высоте 13 px, как раньше.
   GameChapter.bg(ctx,W,H,gy,sx,t,th,q) — фон; GameChapter.bug(ctx,x,gy,it,th,t) — баг; GameChapter.spike(ctx,x,gy,it,th,t,dark) — шип. */
const GameChapter=(()=>{
 const TAU=Math.PI*2;
 const wr=(v,m)=>((v%m)+m)%m;
 const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 const chOf=th=>Math.max(1,Math.min(10,Math.floor(((th&&th.i)|0)/10)+1));
 /* палитра глав: верх и низ неба, акцент, туман, тёмная заливка */
 const PAL=[
  {top:'#1b2320',bot:'#0c110f',acc:'#9aa6a0',fog:'rgba(170,190,180,.12)',ink:'#0a0f0d',red:'#e0484d'},
  {top:'#2a1d55',bot:'#0c0a24',acc:'#a594ff',fog:'rgba(160,140,255,.10)',ink:'#080616',red:'#ff7a3d'},
  {top:'#0c3440',bot:'#061820',acc:'#8ff0ff',fog:'rgba(170,240,255,.10)',ink:'#03121a',red:'#ff5f8a'},
  {top:'#04091c',bot:'#02030c',acc:'#7fd0ff',fog:'rgba(120,200,255,.06)',ink:'#010208',red:'#ff4d6d'},
  {top:'#2d3d70',bot:'#16203f',acc:'#ffd46a',fog:'rgba(255,240,200,.14)',ink:'#0c1126',red:'#ff8a4d'},
  {top:'#2b2314',bot:'#150f07',acc:'#e3b65c',fog:'rgba(230,200,140,.08)',ink:'#0c0804',red:'#e0382f'},
  {top:'#000000',bot:'#07090d',acc:'#eef2ff',fog:'rgba(255,255,255,.03)',ink:'#000000',red:'#ff3b3b'},
  {top:'#02150a',bot:'#000000',acc:'#7dff9a',fog:'rgba(125,255,154,.06)',ink:'#000603',red:'#ffcc33'},
  {top:'#0b2ba6',bot:'#03105c',acc:'#9ccaff',fog:'rgba(156,202,255,.07)',ink:'#020a40',red:'#ffffff'},
  {top:'#f5f5f2',bot:'#2b2b2e',acc:'#ffe08a',fog:'rgba(255,255,255,.28)',ink:'#101012',red:'#e0382f'}
 ];
 const TXT=['main()','parse()','render()','step()','load()','flush()','init()'];
 const LOG=['INFO','WARN','INFO','ERROR','INFO','DEBUG','WARN'];
 /* ---------- фоны: по одному на главу ---------- */
 const PAINT={
  /* 1 Корзина: туман, горы папок, перечёркнутые значки */
  1:(c,W,H,gy,sx,t,p)=>{
   for(let i=0;i<7;i++){const x=wr(i*W/4-sx*.12,W+140)-70,h=50+rnd(i)*80,w=70+rnd(i+9)*60;c.globalAlpha=.16+.08*rnd(i+3);c.fillStyle=p.acc;c.fillRect(x,gy-h,w,h);c.fillRect(x,gy-h-7,w*.42,7)}
   c.globalAlpha=.35;c.strokeStyle=p.acc;c.lineWidth=1.2;
   for(let i=0;i<5;i++){const y=gy-40-i*30+Math.sin(t*.4+i)*4,x=wr(i*120-sx*.2,W+160)-80;c.strokeRect(x,y,20,16);c.beginPath();c.moveTo(x+4,y+4);c.lineTo(x+16,y+12);c.stroke()}
   c.globalAlpha=1;c.fillStyle=p.fog;c.fillRect(0,gy-130+Math.sin(t*.3)*6,W,70)},
  /* 2 Стек: башни из блоков-слоёв, лента call stack слева */
  2:(c,W,H,gy,sx,t,p)=>{
   for(let i=0;i<4;i++){const x=wr(i*W/2.6-sx*.22,W+160)-80,n=4+Math.floor(rnd(i)*6),bw=70+rnd(i+5)*30;
    for(let j=0;j<n;j++){c.globalAlpha=.20+.05*(j%2);c.fillStyle=j%2?p.acc:p.red;c.fillRect(x,gy-(j+1)*26,bw,24);c.globalAlpha=.4;c.fillStyle=p.ink;c.fillRect(x+6,gy-(j+1)*26+8,bw-12,4)}}
   c.globalAlpha=.55;c.font='600 9px monospace';c.fillStyle=p.acc;
   for(let i=0;i<8;i++){c.fillText(TXT[(i+Math.floor(sx/60))%TXT.length],8,40+i*18)}
   c.globalAlpha=1},
  /* 3 Кэш: зеркальные залы, копии комнат в отражениях */
  3:(c,W,H,gy,sx,t,p)=>{
   for(let i=0;i<4;i++){const x=wr(i*W/2.2-sx*.18,W+200)-100,w=54,h=gy*.9;c.globalAlpha=.16+.06*rnd(i);
    c.fillStyle=p.acc;c.beginPath();c.moveTo(x,gy);c.lineTo(x+w,gy);c.lineTo(x+w+30,gy-h);c.lineTo(x+30,gy-h);c.closePath();c.fill();
    c.globalAlpha=.07;c.beginPath();c.moveTo(x+w+30,gy);c.lineTo(x+w+60,gy);c.lineTo(x+60,gy-h);c.lineTo(x+30,gy-h);c.closePath();c.fill()}
   c.globalAlpha=.25;c.strokeStyle=p.acc;c.lineWidth=1;for(let i=0;i<6;i++){const y=gy-30-i*34;c.beginPath();c.moveTo(0,y);c.lineTo(W,y+Math.sin(t*.5+i)*3);c.stroke()}
   c.globalAlpha=1},
  /* 4 Сокет: ночное небо из оптоволокна, световые пакеты, рельсы */
  4:(c,W,H,gy,sx,t,p)=>{
   c.globalAlpha=.35;c.strokeStyle=p.acc;c.lineWidth=1;
   for(let i=0;i<9;i++){const x0=wr(i*46-sx*.5,W+120)-60;c.beginPath();c.moveTo(x0,0);c.lineTo(x0+H_(gy)*.25,gy);c.stroke()}
   c.globalAlpha=.9;c.fillStyle=p.acc;
   for(let i=0;i<14;i++){const y=30+(i%5)*(gy*.22),x=wr(i*71-sx*1.6,W+80)-40;c.globalAlpha=.5+.4*rnd(i);c.fillRect(x,y,18+rnd(i+2)*14,2.5)}
   c.globalAlpha=.5;c.fillStyle=p.acc;c.fillRect(0,gy-4,W,2);
   c.globalAlpha=1},
  /* 5 Облачные Дома: золотые башни, облака, кабели-мосты */
  5:(c,W,H,gy,sx,t,p)=>{
   for(let i=0;i<4;i++){const x=wr(i*W/2.4-sx*.15,W+160)-80,h=120+rnd(i)*90;c.globalAlpha=.30;c.fillStyle=p.acc;c.fillRect(x,gy-h,22,h);c.beginPath();c.moveTo(x-6,gy-h);c.lineTo(x+11,gy-h-28);c.lineTo(x+28,gy-h);c.fill()}
   c.globalAlpha=.22;c.fillStyle=p.fog.replace(/[\d.]+\)$/,'0.5)');
   for(let i=0;i<5;i++){const x=wr(i*110-sx*.3,W+140)-70,y=60+rnd(i+4)*120;c.beginPath();c.ellipse(x,y,46,13,0,0,TAU);c.ellipse(x+26,y-7,30,11,0,0,TAU);c.fill()}
   c.globalAlpha=.4;c.strokeStyle=p.acc;c.lineWidth=1.4;
   for(let i=0;i<3;i++){const x=wr(i*150-sx*.25,W+200)-100;c.beginPath();c.moveTo(x,gy-150);c.quadraticCurveTo(x+75,gy-80,x+150,gy-150);c.stroke()}
   c.globalAlpha=1},
  /* 6 Реестр: стеллажи с карточками имён, красные метки удаления */
  6:(c,W,H,gy,sx,t,p)=>{
   for(let r=0;r<4;r++){const y=gy-60-r*58;c.globalAlpha=.25;c.fillStyle=p.acc;c.fillRect(0,y+46,W,3);
    for(let i=0;i<9;i++){const x=wr(i*58-sx*.2-r*14,W+120)-60;c.globalAlpha=.20;c.fillStyle=p.acc;c.fillRect(x,y,40,44);
     c.globalAlpha=.7;c.fillStyle=p.ink;c.fillRect(x+5,y+8,30,3);c.fillRect(x+5,y+16,22,3);
     if(rnd(i+r*7)>.7){c.globalAlpha=.85;c.fillStyle=p.red;c.fillRect(x+4,y+26,32,5)}}}
   c.globalAlpha=1},
  /* 7 Изнанка: негатив, светящиеся контуры, всё будто в рентгене */
  7:(c,W,H,gy,sx,t,p)=>{
   c.strokeStyle=p.acc;c.lineWidth=1;
   for(let i=0;i<8;i++){const x=wr(i*64-sx*.25,W+160)-80,y=gy-40-rnd(i)*120;c.globalAlpha=.08+.10*rnd(i+2);c.strokeRect(x,y,50+rnd(i)*40,50+rnd(i+3)*60)}
   for(let i=0;i<4;i++){const x=wr(i*120-sx*.45,W+200)-100;c.globalAlpha=.10;c.beginPath();c.arc(x,gy-150-rnd(i)*60,14+rnd(i)*18,0,TAU);c.stroke()}
   c.globalAlpha=1},
  /* 8 Журнал: мир из лог-строк, зелёный текст на чёрном */
  8:(c,W,H,gy,sx,t,p)=>{
   c.font='600 9px monospace';
   for(let i=0;i<18;i++){const y=18+i*(gy/18),x=wr(-sx*(.25+(i%3)*.12)+i*17,W+200)-100,lv=(i+Math.floor(sx/80))%LOG.length;
    c.globalAlpha=.35+.25*rnd(i);c.fillStyle=lv==='ERROR'?p.red:lv==='WARN'?'#ffcc33':p.acc;c.fillText('['+LOG[lv]+'] '+(1000+((i*977)%9000))+' ok',x,y)}
   c.globalAlpha=1},
  /* 9 Синий экран: огромный «:(» на горизонте, трещины в небе */
  9:(c,W,H,gy,sx,t,p)=>{
   c.globalAlpha=.12;c.fillStyle='#ffffff';c.font='700 170px monospace';c.textAlign='left';c.fillText(':(',W*.5-(sx*.04)%60,gy-40);c.textAlign='left';
   c.globalAlpha=.5;c.strokeStyle='#ffffff';c.lineWidth=1.4;
   for(let i=0;i<5;i++){c.beginPath();let px=wr(i*90-sx*.2,W+120)-60,py=0;c.moveTo(px,py);for(let j=0;j<7;j++){px+=(rnd(i*7+j)-.5)*36;py+=gy/7;c.lineTo(px,py)}c.stroke()}
   c.globalAlpha=1},
  /* 10 Нулевая точка: белое и чёрное, постаменты Печатей, поток воспоминаний */
  10:(c,W,H,gy,sx,t,p)=>{
   for(let i=0;i<10;i++){const x=wr(i*W/5-sx*.1,W+120)-60,y=gy-40-rnd(i)*(gy*.45);c.globalAlpha=.8;c.fillStyle=p.ink;c.fillRect(x,y+14,34,5);c.fillRect(x+13,y+19,8,gy-y-19);c.globalAlpha=.5+.4*Math.sin(t*2+i);c.fillStyle=p.acc;c.fillRect(x+10,y,14,14)}
   c.globalAlpha=.12;c.fillStyle=p.ink;for(let i=0;i<8;i++){const x=wr(i*50-sx*.6,W+100)-50;c.fillRect(x,0,2,gy)}
   c.globalAlpha=1}
 };
 function H_(gy){return gy*1.4}
 function bg(ctx,W,H,gy,sx,t,th,q){
  const ch=chOf(th),p=PAL[ch-1];gy=Math.round(gy);
  const g=ctx.createLinearGradient(0,0,0,gy);g.addColorStop(0,p.top);g.addColorStop(1,p.bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,gy);ctx.clip();PAINT[ch](ctx,W,H,gy,sx,t,p,q);ctx.restore();
  ctx.fillStyle=p.bot;ctx.fillRect(0,gy,W,H-gy);
  ctx.globalAlpha=1}
 /* ---------- баги: по одному облику на главу, один и тот же размер ---------- */
 const BUG={
  1:(c,R,K,p,t)=>{ /* папка с лицом */
   c.fillStyle='#14171a';c.fillRect(-R*.95,-R*.6,R*1.9,R*1.5);c.fillRect(-R*.95,-R*.85,R*.9,R*.3);
   c.strokeStyle=p.acc;c.lineWidth=1;c.strokeRect(-R*.95,-R*.6,R*1.9,R*1.5);
   c.fillStyle=p.red;c.fillRect(-R*.45,-R*.15,R*.25,R*.3);c.fillRect(R*.2,-R*.15,R*.25,R*.3);
   c.beginPath();c.moveTo(-R*.4,R*.4);c.lineTo(R*.4,R*.4);c.strokeStyle=p.red;c.stroke()},
  2:(c,R,K,p,t)=>{ /* стопка блоков */
   for(let i=0;i<3;i++){c.fillStyle=i===1?'#1b1636':'#100d24';c.fillRect(-R*.8+i*2,-R*.9+i*R*.62,R*1.6,R*.56);c.strokeStyle=p.acc;c.strokeRect(-R*.8+i*2,-R*.9+i*R*.62,R*1.6,R*.56)}
   c.fillStyle=K.hex;c.beginPath();c.arc(-R*.2,-R*.6,R*.2,0,TAU);c.fill()},
  3:(c,R,K,p,t)=>{ /* стеклянный осколок-ромб, крутится */
   c.rotate(t*1.4);c.fillStyle='#0a1d24';c.beginPath();c.moveTo(0,-R*1.2);c.lineTo(R*.8,0);c.lineTo(0,R*1.2);c.lineTo(-R*.8,0);c.closePath();c.fill();
   c.strokeStyle=p.acc;c.lineWidth=1.2;c.stroke();c.beginPath();c.moveTo(0,-R*1.2);c.lineTo(0,R*1.2);c.moveTo(-R*.8,0);c.lineTo(R*.8,0);c.stroke();
   c.fillStyle=p.red;c.beginPath();c.arc(0,0,R*.22,0,TAU);c.fill()},
  4:(c,R,K,p,t)=>{ /* световой пакет с хвостом */
   c.fillStyle='#0b1220';c.beginPath();c.moveTo(-R*1.4,0);c.lineTo(-R*.2,-R*.5);c.lineTo(-R*.2,R*.5);c.closePath();c.fill();
   c.fillStyle='#0b1220';c.fillRect(-R*.4,-R*.6,R*1.2,R*1.2);c.strokeStyle=p.acc;c.strokeRect(-R*.4,-R*.6,R*1.2,R*1.2);
   c.fillStyle=p.red;c.beginPath();c.arc(R*.2,0,R*.2,0,TAU);c.fill()},
  5:(c,R,K,p,t)=>{ /* облако с золотым глазом */
   c.fillStyle='#f2e6c4';c.beginPath();c.arc(-R*.4,-R*.2,R*.5,0,TAU);c.arc(R*.25,-R*.35,R*.6,0,TAU);c.arc(R*.5,R*.05,R*.4,0,TAU);c.fill();
   c.fillStyle='#14120a';c.beginPath();c.arc(-R*.1,-R*.2,R*.16,0,TAU);c.fill();c.fillStyle=p.acc;c.beginPath();c.arc(-R*.08,-R*.22,R*.06,0,TAU);c.fill()},
  6:(c,R,K,p,t)=>{ /* карточка имени с красной меткой */
   c.fillStyle='#e9e2cf';c.fillRect(-R*.8,-R*.9,R*1.6,R*1.8);c.fillStyle=p.red;c.fillRect(-R*.8,-R*.9,R*1.6,R*.35);
   c.fillStyle='#1d1a12';c.beginPath();c.arc(-R*.2,R*.1,R*.2,0,TAU);c.fill();c.fillRect(-R*.45,R*.4,R*.5,R*.12)},
  7:(c,R,K,p,t)=>{ /* призрак-контур: только белая обводка и чёрный глаз */
   c.strokeStyle='#ffffff';c.lineWidth=1.4;c.beginPath();c.arc(0,-R*.1,R*.9,Math.PI,0);c.lineTo(R*.9,R*.8);c.lineTo(-R*.9,R*.8);c.closePath();c.stroke();
   c.fillStyle='#000000';c.beginPath();c.arc(-R*.3,-R*.2,R*.22,0,TAU);c.fill();c.fillStyle=p.red;c.beginPath();c.arc(-R*.3,-R*.2,R*.08,0,TAU);c.fill()},
  8:(c,R,K,p,t)=>{ /* строка лога: зелёная полоса с ERR */
   c.fillStyle='#03210f';c.fillRect(-R*1.1,-R*.6,R*2.2,R*1.2);c.strokeStyle=p.acc;c.strokeRect(-R*1.1,-R*.6,R*2.2,R*1.2);
   c.fillStyle=p.red;c.fillRect(-R*1,-R*.4,R*.4,R*.25);c.fillStyle=p.acc;c.fillRect(-R*.5,-R*.1,R*1.4,2);c.fillRect(-R*.5,R*.2,R*1,2)},
  9:(c,R,K,p,t)=>{ /* синий квадрат с трещинами */
   c.fillStyle='#0a2a80';c.fillRect(-R*.9,-R*.9,R*1.8,R*1.8);c.strokeStyle='#e8f1ff';c.lineWidth=1.2;c.strokeRect(-R*.9,-R*.9,R*1.8,R*1.8);
   c.beginPath();c.moveTo(-R*.9,-R*.2);c.lineTo(-R*.2,0);c.lineTo(R*.1,-R*.5);c.lineTo(R*.9,R*.1);c.moveTo(-R*.1,0);c.lineTo(R*.1,R*.9);c.stroke();
   c.fillStyle='#ffffff';c.beginPath();c.arc(-R*.2,-R*.3,R*.2,0,TAU);c.fill()},
  10:(c,R,K,p,t)=>{ /* белый шар с золотым кольцом и чёрным ядром */
   c.fillStyle='#f5f5f2';c.beginPath();c.arc(0,0,R*.95,0,TAU);c.fill();c.strokeStyle=p.acc;c.lineWidth=2;c.beginPath();c.arc(0,0,R*1.25,0,TAU);c.stroke();
   c.fillStyle='#0e0e10';c.beginPath();c.arc(0,0,R*.38,0,TAU);c.fill()}
 };
 function bug(c,x,gy,it,th,t){
  const ch=chOf(th),p=PAL[ch-1],K=GameSkin.of(th),R=it.big?13:10,cy=gy-R-1,j=Math.sin(t*14+it.x)*1,pu=.5+.5*Math.sin(t*5+it.x);
  c.save();c.translate(x+j,cy);
  c.globalAlpha=.25+.2*pu;c.fillStyle=p.acc;c.beginPath();c.arc(0,0,R*1.9,0,TAU);c.fill();c.globalAlpha=1;
  BUG[ch](c,R,K,p,t);
  c.restore()}
 /* ---------- шипы: форма из skins.js, отрисовка по главе ---------- */
 function spike(c,x,gy,it,th,t,dark){
  const K=GameSkin.of(th),pu=.5+.5*Math.sin(t*4+x*.07);
  c.save();
  c.globalAlpha=(dark?.5:.28)+.16*pu;c.fillStyle=K.hex;c.beginPath();c.arc(x,gy-4,dark?18:12,0,TAU);c.fill();c.globalAlpha=1;
  const pts=K.sp;const g=c.createLinearGradient(0,gy,0,gy-13);g.addColorStop(0,K.d0);g.addColorStop(.7,K.d0);g.addColorStop(1,K.d1);
  c.fillStyle=g;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(x+q[0],gy-q[1]):c.moveTo(x+q[0],gy-q[1]));c.closePath();c.fill();
  c.strokeStyle=K.hex;c.lineWidth=1.2;c.stroke();
  c.strokeStyle=K.a(.7);c.lineWidth=1;c.beginPath();c.moveTo(x-1,gy-11);c.lineTo(x+1,gy-3);c.stroke();
  if(((t*1.7+it.x*.013)%1)<.2){c.save();c.globalAlpha=.6;c.translate(((t*97+it.x)|0)%2?2:-2,0);c.fillStyle=K.hex;c.fillRect(x-7,gy-13,14,2);c.restore()}
  c.restore()}
 return{bg,bug,spike,chOf,PAL}})();

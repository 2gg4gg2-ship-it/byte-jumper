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
  /* 1 Корзина (0.20.1): кучи скомканных карточек-файлов из металла с загнутым углом и строками, перечёркнутые значки, туман у горизонта */
  1:(c,W,H,gy,sx,t,p)=>{
   const K=kit({i:0});
   for(let i=0;i<8;i++){const x=wr(i*W/3.4-sx*.14,W+150)-75,w=40+rnd(i+9)*30,h=30+rnd(i)*50+(i%3)*8;
    c.save();c.globalAlpha=.92;
    c.beginPath();c.moveTo(x,gy);c.lineTo(x,gy-h);c.lineTo(x+w-9,gy-h);c.lineTo(x+w,gy-h+9);c.lineTo(x+w,gy);c.closePath();
    c.fillStyle=cmetal(c,K,x,gy-h,x+w,gy);c.fill();cedge(c,K,.6);
    c.beginPath();c.moveTo(x+w-9,gy-h);c.lineTo(x+w-9,gy-h+9);c.lineTo(x+w,gy-h+9);c.closePath();c.fillStyle=K.light;c.fill();
    c.fillStyle=K.dark;c.globalAlpha=.5;c.fillRect(x+6,gy-h+16,w-16,2);c.fillRect(x+6,gy-h+22,w-22,2);
    c.restore()}
   c.globalAlpha=.4;c.strokeStyle=p.acc;c.lineWidth=1.2;
   for(let i=0;i<5;i++){const y=gy-44-i*28+Math.sin(t*.4+i)*4,x=wr(i*120-sx*.2,W+160)-80;c.strokeRect(x,y,20,16);c.beginPath();c.moveTo(x+4,y+4);c.lineTo(x+16,y+12);c.stroke()}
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
  if(ch===2){bg2(ctx,W,H,gy,sx,t,th,q);return}
  const g=ctx.createLinearGradient(0,0,0,gy);g.addColorStop(0,p.top);g.addColorStop(1,p.bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,gy);ctx.clip();field(ctx,W,gy,sx,t,th,q);PAINT[ch](ctx,W,H,gy,sx,t,p,q);ctx.restore();
  ctx.fillStyle=p.bot;ctx.fillRect(0,gy,W,H-gy);
  ctx.globalAlpha=1}
 /* ---------- баги: по одному облику на главу, один и тот же размер ---------- */
 /* ---------- облик препятствий по эталону v9: цвета главы (PAL), без текста; формы — из грид v5 и фото ---------- */
 const KC={};
 const cmix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
 function kit(th){const ch=chOf(th);if(KC[ch])return KC[ch];const p=PAL[ch-1];
  return KC[ch]={acc:p.acc,red:p.red,ink:p.ink,hi:cmix(p.acc,'#ffffff',.8),light:cmix(p.acc,'#ffffff',.45),mid:cmix(p.bot,p.acc,.5),dark:cmix(p.bot,'#000000',.3),deep:cmix(p.ink,'#000000',.2)}};
 const cmetal=(c,K,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,K.light);g.addColorStop(.5,K.mid);g.addColorStop(1,K.dark);return g};
 const cedge=(c,K,w)=>{c.lineWidth=w;c.strokeStyle=K.ink;c.lineJoin='round';c.lineCap='round';c.stroke()};
 const cdot=(c,x,y,r,col,a)=>{c.save();c.globalAlpha=a==null?1:a;c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();c.restore()};
 /* шип-осколок у земли (0,0): плита, две грани, блик, полоска-грань, красный кончик */
 function shard(c,K,h,w){
  const tip=w*.15,a0=c.globalAlpha;
  const tri=()=>{c.beginPath();c.moveTo(-w,0);c.lineTo(tip,-h);c.lineTo(w,0);c.closePath()};
  c.save();
  c.fillStyle=cmetal(c,K,-w-1,0,w+1,1.6);c.fillRect(-w-1.4,-1.2,2*w+2.8,2);
  tri();c.fillStyle=cmetal(c,K,-w,-h,w,0);c.fill();
  c.beginPath();c.moveTo(tip,-h);c.lineTo(w,0);c.lineTo(tip,0);c.closePath();c.fillStyle='rgba(0,0,0,.42)';c.fill();
  c.beginPath();c.moveTo(-w*.75,-h*.3);c.lineTo(tip,-h);c.lineTo(-w*.25,-h*.2);c.closePath();c.fillStyle='rgba(255,255,255,.3)';c.fill();
  c.beginPath();c.moveTo(-w*.4,-h*.12);c.lineTo(tip*.6,-h*.7);c.strokeStyle=K.hi;c.globalAlpha=a0*.35;c.lineWidth=.6;c.stroke();c.globalAlpha=a0;
  c.beginPath();c.moveTo(tip-1,-h+2.8);c.lineTo(tip,-h);c.lineTo(tip+1,-h+2.8);c.closePath();c.fillStyle=K.red;c.fill();
  tri();cedge(c,K,.9);
  c.restore()}
 /* фон «лес осколков» (0.18.10): далёкие и средние шипы того же вида, что шип на полу (плита, грани, блик, красный кончик), с ореолом акцента главы и параллаксом по sx. При низком качестве (q<=.5) только средний ряд. Только рисунок */
function field(c,W,gy,sx,t,th,q){
 const K=kit(th);
 for(let L=q>.5?0:1;L<2;L++){
  const par=L?.45:.2,step=L?150:112,seed=L*7.3,off=(sx*par)%step;
  for(let k=-1;k<=Math.ceil(W/step)+1;k++){
   const h=L?gy*(.2+.15*rnd(k+seed)):gy*(.14+.1*rnd(k+seed)),w=(L?8:5)+rnd(k+seed+3)*4,x=k*step-off;
   c.save();c.translate(x,gy);c.globalAlpha=L?.5:.28;
   const gl=c.createRadialGradient(0,-h*.35,2,0,-h*.35,h*.9);gl.addColorStop(0,K.acc);gl.addColorStop(1,'rgba(0,0,0,0)');
   c.fillStyle=gl;c.fillRect(-h,-h*1.3,h*2,h*1.3);
   shard(c,K,h,w);
   c.restore();
  }
 }
 c.globalAlpha=1;
}
function spike(c,x,gy,it,th,t,dark){
  const K=kit(th),pu=.5+.5*Math.sin(t*4+x*.07);
  c.save();
  c.globalAlpha=(dark?.5:.28)+.16*pu;c.fillStyle=K.acc;c.beginPath();c.arc(x,gy-4,dark?18:12,0,TAU);c.fill();c.globalAlpha=1;
  c.translate(x,gy);shard(c,K,13,7);
  if(((t*1.7+it.x*.013)%1)<.2){c.globalAlpha=.6;c.fillStyle=K.red;c.fillRect(-7,-13,14,2);c.globalAlpha=1}
  c.restore()}
 /* мотив главы 16×24 от земли вверх, без подписей: корзина, стопка, карточки, разъём, договор, папка, негатив, терминал, синий экран, куб */
 function motif(c,K,n){
  c.save();c.translate(-8,-24);const w=16,h=24;
  const box=(fill)=>{c.fillStyle=fill;c.fillRect(0,0,w,h);c.strokeStyle=K.ink;c.lineWidth=1;c.strokeRect(.5,.5,w-1,h-1)};
  const bar=(x,y,ww,col)=>{c.fillStyle=col;c.fillRect(x,y,ww,1.6)};
  if(n===1){
   c.beginPath();c.moveTo(1.5,5);c.lineTo(3.4,h);c.lineTo(w-3.4,h);c.lineTo(w-1.5,5);c.closePath();c.fillStyle=cmetal(c,K,0,0,w,h);c.fill();cedge(c,K,.8);
   c.fillStyle=K.light;c.fillRect(0,2,w,3);c.strokeStyle=K.ink;c.lineWidth=.8;c.strokeRect(0,2,w,3);
   for(let i=0;i<3;i++){c.beginPath();c.moveTo(5.5+i*2.8,8);c.lineTo(5.5+i*2.8,h-3);c.strokeStyle=K.dark;c.lineWidth=.6;c.stroke()}
   cdot(c,8,15,1.2,K.acc,.5);
  }else if(n===2){
   for(let i=0;i<3;i++){const y=h-(i+1)*8;c.fillStyle=cmetal(c,K,0,y,w,y+7);c.fillRect(0,y,w,7);c.strokeStyle=K.ink;c.lineWidth=.8;c.strokeRect(.4,y+.4,w-.8,6.2);bar(2,y+2,w-4,K.light);cdot(c,2,y+3.5,.6,K.ink);cdot(c,w-2,y+3.5,.6,K.ink)}
  }else if(n===3){
   c.save();c.globalAlpha=.6;box(K.deep);c.restore();
   c.fillStyle=K.acc;c.fillRect(1,1,w-2,3);
   bar(3,8,w-6,K.acc);bar(3,13,w-6,K.acc);bar(3,18,w-9,K.light);
   cdot(c,w-3,3,1.4,K.red);
  }else if(n===4){
   box(K.deep);
   c.fillStyle=cmetal(c,K,0,4,w,14);c.fillRect(1.5,12,w-3,9);c.strokeStyle=K.ink;c.lineWidth=.8;c.strokeRect(1.5,12,w-3,9);
   for(let i=0;i<3;i++){c.fillStyle=K.light;c.fillRect(3.5+i*3.6,4,1.8,8)}
   cdot(c,8,16.5,1,K.acc,.7);
  }else if(n===5){
   box(cmix(K.light,'#ffffff',.25));
   for(let i=0;i<4;i++)bar(2.5,5+i*3.4,w-5,K.dark);
   cdot(c,w-5,h-6,2.6,K.red);
   c.strokeStyle=K.dark;c.lineWidth=.5;c.beginPath();c.arc(w-5,h-6,1.2,0,TAU);c.stroke();
  }else if(n===6){
   c.fillStyle=K.mid;c.fillRect(0,2,w*.55,4);c.strokeStyle=K.ink;c.lineWidth=.8;c.strokeRect(0,2,w*.55,4);
   c.fillStyle=cmetal(c,K,0,5,w,h);c.fillRect(0,5,w,h-5);c.strokeStyle=K.ink;c.strokeRect(0,5,w,h-5);
   bar(2,11,w-4,K.ink);bar(2,15,w-4,K.ink);bar(2,19,w-7,K.ink);
  }else if(n===7){
   box(K.ink);c.strokeStyle=K.acc;c.lineWidth=1.1;c.strokeRect(1.5,1.5,w-3,h-3);
   for(let i=0;i<4;i++){c.strokeStyle=K.acc;c.globalAlpha=.7;c.strokeRect(3,5+i*4.2,w-6,2.2);c.globalAlpha=1}
  }else if(n===8){
   box(K.deep);c.fillStyle=K.acc;c.fillRect(1,1,w-2,4);
   bar(2.5,8,w-6,K.red);bar(2.5,12,w-9,K.acc);bar(2.5,16,w-5,K.light);bar(2.5,20,w-8,K.dark);
  }else if(n===9){
   box(K.dark);c.fillStyle=K.light;c.fillRect(0,0,w,4);c.strokeStyle=K.ink;c.strokeRect(0,0,w,4);
   bar(2.5,7,w-5,K.light);bar(2.5,11,w-7,K.light);
   cdot(c,5,17,1.2,K.light);cdot(c,11,17,1.2,K.light);c.strokeStyle=K.light;c.lineWidth=.8;c.beginPath();c.arc(8,21,2.2,Math.PI,TAU);c.stroke();
  }else{
   box(K.light);
   c.beginPath();c.arc(w/2,h/2,5,0,TAU);c.strokeStyle=K.red;c.lineWidth=1.4;c.stroke();cdot(c,w/2,h/2,1.2,K.ink);
  }
  c.fillStyle=K.hi;c.globalAlpha=.3;c.fillRect(1,.8,w-2,.7);c.globalAlpha=1;
  c.restore()}
 /* баг главы: мотив, стоящий на земле; радиус R (13 для большого) */
 function bug(c,x,gy,it,th,t){
  const K=kit(th),ch=chOf(th),R=it.big?13:10,j=Math.sin(t*14+it.x)*1,pu=.5+.5*Math.sin(t*5+it.x),s=2*R/24;
  c.save();c.globalAlpha=.25+.2*pu;c.fillStyle=K.acc;c.beginPath();c.arc(x+j,gy-R-1,R*1.9,0,TAU);c.fill();c.globalAlpha=1;
  c.translate(x+j,gy);c.scale(s,s);motif(c,K,ch);
  /* хмурится, когда Кенотаф рядом (it.ang 0..1): две наклонённые брови над мотивом, без текста */
  if(it.ang>.02){c.globalAlpha=Math.min(1,it.ang);c.strokeStyle=K.red;c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(-9,-31);c.lineTo(-3,-28);c.moveTo(9,-31);c.lineTo(3,-28);c.stroke()}
  c.restore()}
 /* бросок: стрелка с плавниками и красным сердечником, в цветах главы */
 function dart(c,K,t){
  for(let i=1;i<=4;i++){c.globalAlpha=.4/i;c.beginPath();c.moveTo(-8-i*4,-3.2);c.lineTo(-14-i*4,0);c.lineTo(-8-i*4,3.2);c.closePath();c.fillStyle=K.acc;c.fill()}
  c.globalAlpha=1;
  c.beginPath();c.moveTo(-6,-2);c.lineTo(-11,-7);c.lineTo(-8,0);c.lineTo(-11,7);c.lineTo(-6,2);c.closePath();c.fillStyle=K.mid;c.fill();cedge(c,K,.7);
  c.beginPath();c.moveTo(9,0);c.lineTo(1,-6);c.lineTo(-7,-2.5);c.lineTo(-4.5,0);c.lineTo(-7,2.5);c.lineTo(1,6);c.closePath();c.fillStyle=cmetal(c,K,-7,-6,9,6);c.fill();cedge(c,K,.9);
  c.beginPath();c.moveTo(7,0);c.lineTo(1,-2.2);c.lineTo(-3,0);c.closePath();c.fillStyle='rgba(255,255,255,.35)';c.fill();
  cdot(c,-1,0,1.3,K.red);cdot(c,-1,0,2.8,K.red,.25+.2*Math.sin(t*10));
 }
 function proj(c,x,y,th,t){const K=kit(th);c.save();c.translate(x,y);c.scale(.5,.5);dart(c,K,t);c.restore()}
 /* вентилятор и пила: 16 рёбер, ступица, светодиоды; full — диск целиком (пила, sc — масштаб), иначе полудиск от земли */
 function cooler(c,x,y,th,t,full,spd,sc){
  const K=kit(th);c.save();c.translate(x,y);c.scale(sc||1,sc||1);
  if(!full){c.beginPath();c.rect(-14,-15,28,15);c.clip()}
  c.beginPath();c.arc(0,0,13.2,0,TAU);c.fillStyle=cmetal(c,K,-13,-13,13,13);c.fill();cedge(c,K,1);
  c.strokeStyle=K.ink;c.lineWidth=.5;
  for(let i=0;i<8;i++){const a=Math.PI+i*Math.PI/7;c.beginPath();c.moveTo(Math.cos(a)*12.2,Math.sin(a)*12.2);c.lineTo(Math.cos(a)*10.6,Math.sin(a)*10.6);c.stroke()}
  c.save();c.rotate(t*(spd||4));
  for(let i=0;i<16;i++){c.save();c.rotate(i*TAU/16);c.fillStyle=cmetal(c,K,-1,-10.5,1,-4);c.fillRect(-1.1,-10.4,2.2,6.2);c.fillStyle=i%4===0?K.red:K.hi;c.globalAlpha=.5;c.fillRect(-1.1,-10.4,.7,6.2);c.globalAlpha=1;c.restore()}
  c.restore();
  c.beginPath();c.arc(0,0,4.2,0,TAU);c.fillStyle=cmetal(c,K,-4,-4,4,4);c.fill();cedge(c,K,.7);
  c.strokeStyle=K.ink;c.lineWidth=.6;c.beginPath();c.moveTo(-2.4,0);c.lineTo(2.4,0);c.moveTo(0,-2.4);c.lineTo(0,2.4);c.stroke();
  c.beginPath();c.arc(0,0,12,0,TAU);c.strokeStyle=K.acc;c.globalAlpha=.4+.35*Math.sin(t*6);c.lineWidth=.7;c.stroke();c.globalAlpha=1;
  cdot(c,-9,-9,1,K.red,.6+.4*Math.sin(t*9)*Math.sin(t*9));
  c.restore()}
 /* шина данных (лазер): стойки с индикаторами; луч на высоте by; st: on — горит, warn — пунктир и шкала, off — только стойки */
 function bus(c,x,gy,th,half,by,st,t){
  const K=kit(th);c.save();c.translate(x,gy);
  for(const sx of[-half,half]){c.save();c.translate(sx,0);
   c.fillStyle=cmetal(c,K,-4,-24,4,0);c.fillRect(-4,-24,8,24);c.strokeStyle=K.ink;c.lineWidth=.9;c.strokeRect(-4,-24,8,24);
   c.fillStyle=K.light;c.fillRect(-4.4,-25,8.8,2);
   c.fillStyle=K.deep;c.fillRect(-2.6,-20,5.2,14);
   for(let k=0;k<5;k++){const on=Math.sin(t*6+k*2+sx)>0;cdot(c,0,-17.5+k*2.8,.8,(k===0&&st!=='warn')?K.red:(on?K.acc:K.dark))}
   c.restore()}
  const x0=-half+4,w=2*half-8;
  if(st==='warn'){
   c.save();c.setLineDash([2.5,2.5]);c.strokeStyle=K.red;c.lineWidth=.9;c.beginPath();c.moveTo(x0,by);c.lineTo(x0+w,by);c.stroke();c.restore();
   const lvl=.47+.05*Math.sin(t*3);
   for(let s=0;s<8;s++){c.fillStyle=s/8<lvl?K.acc:K.deep;c.fillRect(-14+s*3.5,-17,2.8,4)}
  }else if(st==='on'){
   c.save();c.globalAlpha=.16;c.fillStyle=K.red;c.fillRect(x0,by-9,w,18);c.restore();
   c.fillStyle=K.red;c.fillRect(x0,by-.7,w,1.4);
   c.fillStyle=K.hi;c.globalAlpha=.8;c.fillRect(x0+((t*60)%w),by-1.2,6,.8);c.globalAlpha=1;
   const step=5,off=(t*38)%step,shift=Math.floor(t*6);
   for(let i=0,xx=x0+off;xx<x0+w-2;i++,xx+=step){
    if((i+shift)%2){c.fillStyle=K.acc;c.fillRect(xx,by-6,2.4,2.4)}
    else{c.strokeStyle=K.acc;c.lineWidth=.6;c.strokeRect(xx+.3,by-5.7,1.8,1.8)}}
  }
  c.restore()}
 /* модуль памяти (прыгун): низ по y = by, радиатор, четыре чипа, золотые контакты, мигающий индикатор */
 function ram(c,x,by,th,t){
  const K=kit(th);c.save();c.translate(x-9,by-22);
  c.beginPath();if(c.roundRect)c.roundRect(0,0,18,22,2);else c.rect(0,0,18,22);c.fillStyle=K.deep;c.fill();c.strokeStyle=K.ink;c.lineWidth=1;c.stroke();
  c.fillStyle=cmetal(c,K,0,0,18,4);c.fillRect(.6,.6,16.8,3.6);
  c.fillStyle=K.ink;for(let i=0;i<6;i++)c.fillRect(2+i*2.6,1.2,1,2.4);
  for(const y of[6,12.5]){c.fillStyle=K.dark;c.fillRect(2.2,y,13.6,5);c.fillStyle=K.light;c.fillRect(2.2,y,13.6,.5);c.strokeStyle=K.ink;c.lineWidth=.4;c.strokeRect(2.2,y,13.6,5);c.fillStyle=K.hi;c.fillRect(3.5,y+2,1,1)}
  c.fillStyle=K.acc;for(let i=0;i<8;i++)c.fillRect(2.3+i*1.9,19.4,1.1,2.2);
  cdot(c,15,20.4,.9,Math.sin(t*8)>0?K.red:K.dark);
  c.restore()}
 /* фон: биты (квадрат — 1, полый — 0) плывут вверх; в главе 7 редкая «сломанная текстура» на стене (синяя шахматка, без фиолетового) */
 function ambient(c,W,gy,sx,t,th,q){
  const K=kit(th);
  if(chOf(th)===7&&q>.5){const px=wr(260-sx*.25,W+640)-150,py=gy-74;
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#1d3f9e':'#0a0a0c';c.fillRect(px+i*7,py+j*7,7,7)}
   c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=.6;c.strokeRect(px,py,28,28)}
  c.fillStyle=K.acc;
  for(let i=0;i<18;i++){const sp=.5+((i*37)%7)/10,x=wr(i*61+t*14*sp,W),y=gy-wr(i*29+t*22*sp,gy-30);
   c.globalAlpha=Math.max(0,.18+.14*Math.sin(t*3+i));
   if(i%2)c.fillRect(x,y,1.6,1.6);else{c.strokeStyle=K.acc;c.lineWidth=.5;c.strokeRect(x+.3,y+.3,1.1,1.1)}}
  c.globalAlpha=1}

 /* ---------- ретро-слой: сканлайны и мягкая виньетка поверх фона, ПОД препятствиями (только вид, кэш на размер экрана) ---------- */
 let rc=null,rk='';
 function retro(c,W,H,gy,t,th,q){
  const key=W+'x'+H+'x'+(q>.7?1:0);
  if(key!==rk){rk=key;rc=document.createElement('canvas');rc.width=W;rc.height=H;const r=rc.getContext('2d');
   r.fillStyle='rgba(0,0,0,'+(q>.7?.13:.07)+')';for(let y=0;y<H;y+=3)r.fillRect(0,y,W,1);
   const g=r.createRadialGradient(W/2,H*.42,H*.22,W/2,H*.5,H*.82);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');r.fillStyle=g;r.fillRect(0,0,W,H)}
  c.drawImage(rc,0,0,W,H)}
 /* платформа главы (0.18.5): металлическая плита в цвете главы. Узор зависит от главы (ch%3: заклёпки, штриховка, ячейки); st: warn — красная кромка, lit — светлая кромка, stale — тусклая. Только рисунок: логика и высота 10 px прежние, тело чуть глубже */
function plat(c,th,x,y,w,h,st){
 const K=kit(th),ch=chOf(th),H=h+4,m=ch%3;
 c.save();c.beginPath();c.rect(x,y,w,H);c.clip();
 c.fillStyle=cmetal(c,K,x,y,x,y+H);c.fillRect(x,y,w,H);
 if(st==='stale'){c.fillStyle=K.deep;c.globalAlpha=.35;c.fillRect(x,y,w,H);c.globalAlpha=1}
 c.fillStyle=st==='warn'?K.red:st==='lit'?K.hi:K.light;c.fillRect(x,y,w,2);
 c.strokeStyle=K.dark;c.lineWidth=1;c.beginPath();
 if(m===0){for(let i=8;i<w-4;i+=16)cdot(c,x+i,y+H*.62,1.4,K.ink,.85)}
 else if(m===1){for(let i=-H;i<w;i+=7){c.moveTo(x+i,y+H);c.lineTo(x+i+H,y)}c.stroke()}
 else{for(let i=12;i<w;i+=18){c.moveTo(x+i+.5,y+3);c.lineTo(x+i+.5,y+H)}}
 c.stroke();
 c.restore();c.save();c.beginPath();c.rect(x+.5,y+.5,w-1,H-1);cedge(c,K,1);c.restore();
}
/* блок «осколок» (0.18.5): непрозрачный блок 40×40 в цвете главы с трещинами; вместо прежнего полупрозрачного блока со стрелкой. Рисунок, x — центр */
function block(c,th,x,yT,s){
 const K=kit(th);c.save();
 c.fillStyle=cmetal(c,K,x-s/2,yT,x+s/2,yT+s);c.fillRect(x-s/2,yT,s,s);
 c.globalAlpha=.8;c.strokeStyle=K.acc;c.lineWidth=1.5;c.strokeRect(x-s/2+5.5,yT+5.5,s-11,s-11);c.globalAlpha=1;
 c.fillStyle=K.hi;c.fillRect(x-s/2,yT,s,3);
 for(const [dx,dy] of [[-1,0],[1,0],[-1,1],[1,1]])cdot(c,x+dx*(s/2-5),yT+(dy?s-5:5),1.5,K.hi,.9);
 c.restore();c.save();c.beginPath();c.rect(x-s/2+.5,yT+.5,s-1,s-1);cedge(c,K,1.5);c.restore();
}
/* стена из багов по главам (0.18.6): у каждой главы свой акцент и узор (ch%4: полосы сбоя, блоки битов, плитка, точечный поток). Прямоугольник back..fx по высоте h, fx — передняя кромка, как прежде */
function wall(c,th,back,top,body,h,fx,gy,t){
 const K=kit(th),m=chOf(th)%4;
 c.save();c.beginPath();c.rect(back,top,body,h);c.clip();
 const g=c.createLinearGradient(back,0,fx,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,K.acc);
 c.globalAlpha=.5;c.fillStyle=g;c.fillRect(back,top,body,h);
 if(m===0){for(let y=top,r=0;y<gy;y+=8,r++){const sh=Math.sin(t*13+r*1.7)*(r%5===0?9:2);c.globalAlpha=r%3===0?.55:.25;c.fillStyle=K.hi;c.fillRect(back+sh,y,body,2)}}
 else if(m===1){for(let y=top+3,r=0;y<gy;y+=12,r++)for(let x=back+(r%2)*3;x<fx;x+=9){c.globalAlpha=Math.sin(x*.7+y*.3+t*6)>0?.7:.22;c.fillStyle=K.light;c.fillRect(x,y,4,6)}}
 else if(m===2){for(let y=top,r=0;y<gy;y+=10,r++)for(let x=back+(r%2)*5;x<fx;x+=10){c.globalAlpha=(x+y+Math.floor(t*4))%20<10?.35:.12;c.fillStyle=K.hi;c.fillRect(x,y,5,5)}}
 else{for(let y=top+3;y<gy;y+=6)for(let x=back+(y*3)%5;x<fx;x+=6){c.globalAlpha=.5*(.5+.5*Math.sin(t*9+x+y));c.fillStyle=K.hi;c.fillRect(x,y,2,2)}}
 c.restore();c.save();c.globalAlpha=.9;c.fillStyle=K.hi;c.fillRect(fx-2,top,2,h);c.restore();
}
/* монетка (0.18.7): одного красного цвета — видна на любом фоне (вместо жёлтой и цвета главы); форма своя у каждой главы (квадрат, шестиугольник, треугольник, восьмиугольник, круг). x,y — центр */
const COIN_SIDES=[4,6,3,8,0,5,4,6,3,0];
function coin(c,th,x,y,t,rad){
 const ch=chOf(th),n=COIN_SIDES[ch-1],r=rad||7,cy=y+Math.sin(t*4+x*.05)*1.2,m=ch%3;
 const path=rr=>{c.beginPath();if(!n)c.arc(x,cy,rr,0,TAU);else{for(let i=0;i<n;i++){const a=-Math.PI/2+i*TAU/n+(n===4?Math.PI/4:0),px=x+Math.cos(a)*rr,py=cy+Math.sin(a)*rr;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath()}};
 c.save();
 cdot(c,x,cy,r*1.5,'#ff4d57',.16);
 path(r);
 const g=c.createLinearGradient(x-r,cy-r,x+r,cy+r);g.addColorStop(0,'#ffd6d6');g.addColorStop(.5,'#ff4d57');g.addColorStop(1,'#a3121f');
 c.fillStyle=g;c.fill();c.lineWidth=1.2;c.strokeStyle='#2a0408';c.lineJoin='round';c.stroke();
 path(r*.8);c.lineWidth=.9;c.strokeStyle='rgba(255,236,236,.5)';c.stroke();
 c.lineCap='round';c.lineWidth=1.1;c.strokeStyle='rgba(110,6,18,.8)';c.beginPath();
 if(m===0){c.moveTo(x-r*.34,cy);c.lineTo(x+r*.34,cy);c.moveTo(x,cy-r*.34);c.lineTo(x,cy+r*.34)}
 else if(m===1){c.moveTo(x-r*.32,cy-r*.16);c.lineTo(x,cy+r*.2);c.lineTo(x+r*.32,cy-r*.16)}
 else{c.moveTo(x-r*.34,cy-r*.12);c.lineTo(x+r*.34,cy-r*.12);c.moveTo(x-r*.34,cy+r*.16);c.lineTo(x+r*.18,cy+r*.16)}
 c.stroke();
 c.beginPath();c.arc(x,cy,r*.58,Math.PI*1.1,Math.PI*1.42);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1;c.stroke();
 const sa=t*2.4+x*.1,ex=x+Math.cos(sa)*r*.7,ey=cy+Math.sin(sa)*r*.7;
 cdot(c,ex,ey,.9+.3*Math.sin(t*6+x),'#ffffff',.6);
 cdot(c,x-r*.32,cy-r*.32,r*.14,'#ffffff',.95);
 c.restore();
}
/* стена (wall, 0.18.7): призма главы — металл в цвете главы, без красных шевронов; по ней бежит светлая полоса и узор главы (ch%3). Контур как прежде: острие на gy-h, плечи на gy-h+12, ширина ±9 */
function wallPillar(c,th,x,gy,h,t,dark){
 const K=kit(th),m=chOf(th)%3,hw=9,top=gy-h;
 c.save();
 const gl=c.createRadialGradient(x,gy-h/2,2,x,gy-h/2,h*.7);gl.addColorStop(0,K.acc);gl.addColorStop(1,'rgba(0,0,0,0)');
 c.globalAlpha=dark?.35:.18;c.fillStyle=gl;c.fillRect(x-h*.7,gy-h*1.2,h*1.4,h*1.4);c.globalAlpha=1;
 c.beginPath();c.moveTo(x-hw,gy);c.lineTo(x-hw,top+12);c.lineTo(x,top);c.lineTo(x+hw,top+12);c.lineTo(x+hw,gy);c.closePath();
 c.fillStyle=cmetal(c,K,x-hw,0,x+hw,0);c.fill();cedge(c,K,1);
 c.clip();
 c.globalAlpha=.55;c.fillStyle=K.hi;c.fillRect(x-hw,gy-((t*70)%h),hw*2,3);
 c.globalAlpha=.35;c.fillStyle=K.acc;
 if(m===0){for(let y=top+14;y<gy;y+=9)c.fillRect(x-hw,y,hw*2,1.2)}
 else if(m===1){for(let i=-3;i<=3;i++)c.fillRect(x+i*2.6-.5,top,1,h)}
 else{for(let y=top+14;y<gy;y+=8)for(let i=-1;i<=1;i++)c.fillRect(x+i*4-1,y,2,2)}
 c.globalAlpha=1;cdot(c,x,top+1,1.8,K.hi,.9);
 c.restore();
}
/* архивный житель — Потеряшка (0.18.7, вместо бледного призрака): маленький «файл» главы — тело в цвете главы, силуэт свой у каждой главы (ch%3: страница с загнутым углом, капля, кубик). Машет рукой; найденный подпрыгивает и поднимает руку. x — центр по ногам, dy/dx — сдвиги анимации */
function resident(c,th,x,gy,t,happy,dy,dx,bl){
 const K=kit(th),m=chOf(th)%3,wv=Math.sin(t*6),bob=happy?-Math.abs(Math.sin(t*9))*3:0,top=m===1?-30:-28;
 c.save();c.translate(x+dx,gy+dy+bob);
 cdot(c,0,-14,15,K.acc,.1);
 c.save();c.globalAlpha=.3;c.fillStyle='#000';c.beginPath();c.ellipse(0,1,9,2.4,0,0,TAU);c.fill();c.restore();
 c.lineWidth=1.1;c.strokeStyle=K.ink;c.lineJoin='round';c.lineCap='round';
 c.beginPath();c.moveTo(0,top);c.lineTo(0,top-4);c.stroke();
 cdot(c,0,top-4,1.6,K.red,1);
 if(m===0){
  c.beginPath();c.moveTo(-9,-27);c.lineTo(3,-27);c.lineTo(9,-21);c.lineTo(9,0);c.lineTo(-9,0);c.closePath();
  c.fillStyle=cmetal(c,K,-9,-27,9,0);c.fill();c.stroke();
  c.beginPath();c.moveTo(3,-27);c.lineTo(3,-21);c.lineTo(9,-21);c.stroke();
  c.fillStyle=K.hi;c.fillRect(-7,-25,6,1.4);
  c.fillStyle=K.light;c.globalAlpha=.7;c.fillRect(-7,-4.5,13,1.2);c.fillRect(-7,-2,9,1.2);c.globalAlpha=1;
 }else if(m===1){
  c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(11,-16,9,-7);c.quadraticCurveTo(7,0,0,0);c.quadraticCurveTo(-7,0,-9,-7);c.quadraticCurveTo(-11,-16,0,-30);c.closePath();
  c.fillStyle=cmetal(c,K,-9,-30,9,0);c.fill();c.stroke();
  c.beginPath();c.moveTo(-6,-14);c.quadraticCurveTo(-7.5,-8,-4,-4);c.strokeStyle=K.hi;c.lineWidth=1.2;c.stroke();c.strokeStyle=K.ink;c.lineWidth=1.1;
  cdot(c,-4,-23,1.2,K.hi,.9);cdot(c,4,-26,.8,K.hi,.8);
 }else{
  c.fillStyle=K.mid;c.fillRect(-9,-24,18,24);c.strokeRect(-9,-24,18,24);
  c.beginPath();c.moveTo(9,-24);c.lineTo(13,-28);c.lineTo(13,-4);c.lineTo(9,0);c.closePath();c.fillStyle=K.dark;c.fill();c.stroke();
  c.beginPath();c.moveTo(-9,-24);c.lineTo(-5,-28);c.lineTo(13,-28);c.lineTo(9,-24);c.closePath();c.fillStyle=K.light;c.fill();c.stroke();
  c.fillStyle=K.acc;c.fillRect(-7,-8,14,1.5);
 }
 c.fillStyle=K.ink;c.strokeStyle=K.ink;
 if(happy){
  c.beginPath();c.moveTo(-5,-17);c.lineTo(-3,-20);c.lineTo(-1,-17);c.moveTo(3,-17);c.lineTo(5,-20);c.lineTo(7,-17);c.stroke();
  c.beginPath();c.moveTo(-4,-10);c.quadraticCurveTo(0,-5,4,-10);c.lineWidth=1.3;c.stroke();
  cdot(c,-6.5,-11,1.3,K.red,.85);cdot(c,6.5,-11,1.3,K.red,.85);
 }else{
  c.fillRect(-5,-18,2,2.2);c.fillRect(3,-18,2,2.2);
  c.beginPath();c.moveTo(-4,-10);c.quadraticCurveTo(0,-13,4,-10);c.lineWidth=1.3;c.stroke();
 }
 const limb=(p,col)=>{c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.lineWidth=2.6;c.strokeStyle=K.ink;c.stroke();c.lineWidth=1.3;c.strokeStyle=col;c.stroke()};
 if(happy){
  limb([9,-14,14,-22,12,-32],K.hi);limb([-9,-14,-14,-22,-12,-32],K.hi);
  cdot(c,12,-32,1.8,K.hi,1);cdot(c,-12,-32,1.8,K.hi,1);
  cdot(c,-14,-38+wv*1.5,1.1,'#ffffff',.9);cdot(c,15,-40-wv*1.5,1.1,K.red,.9);
 }else{
  limb([-9,-12,-12,-7,-13,-2],K.light);
  limb([9,-14,13,-18+wv*1.5,15+wv*2,-25+wv*2],K.hi);
  cdot(c,15+wv*2,-25+wv*2,1.8,K.hi,1);
 }
 c.restore();
}
/* падающий блок (drop, 0.18.7): предупреждение — пунктирная рамка главы на полу; сам блок — тяжёлый металл главы с зубьями снизу, вместо красного квадрата */
function dropWarn(c,th,x,gy,t,fast){
 const K=kit(th);c.save();
 c.globalAlpha=.5;c.fillStyle='#000';c.beginPath();c.ellipse(x,gy+1,16,4,0,0,TAU);c.fill();
 c.globalAlpha=fast?.9:.6;c.strokeStyle=K.acc;c.lineWidth=1.5;c.setLineDash([4,3]);c.strokeRect(x-13,gy-26,26,26);
 c.restore();
}
function dropBlock(c,th,x,by,t){
 const K=kit(th);c.save();
 c.fillStyle=cmetal(c,K,x-13,by-26,x+13,by);c.fillRect(x-13,by-26,26,22);
 c.fillStyle=K.acc;c.fillRect(x-13,by-26,26,2);
 c.fillStyle=K.hi;for(let i=0;i<4;i++){const x0=x-13+i*6.5;c.beginPath();c.moveTo(x0,by-4);c.lineTo(x0+3.25,by+3);c.lineTo(x0+6.5,by-4);c.closePath();c.fill()}
 c.strokeStyle=K.ink;c.lineWidth=1.2;c.strokeRect(x-12.5,by-25.5,25,25);
 c.restore();
}
/* движущаяся платформа (mv — вбок, lift — вверх-вниз, 0.18.7): стеклянная плита главы с двумя огнями под ней и бегущими точками по рельсу, вместо серых стрелок. Рисунок, геометрия как у платформы */
function mover(c,th,x,y,w,h,kind,t){
 const K=kit(th),H=h+3;
 c.save();
 c.fillStyle=cmetal(c,K,x,y,x,y+H);c.beginPath();c.rect(x,y,w,H);c.fill();cedge(c,K,1);
 c.fillStyle=K.hi;c.fillRect(x,y,w,1.5);
 const fl=.5+.5*Math.sin(t*22);c.globalAlpha=.55+.3*fl;c.fillStyle=K.acc;
 c.beginPath();c.moveTo(x+w*.2,y+H);c.lineTo(x+w*.25,y+H+4+3*fl);c.lineTo(x+w*.3,y+H);c.closePath();c.fill();
 c.beginPath();c.moveTo(x+w*.7,y+H);c.lineTo(x+w*.75,y+H+4+3*fl);c.lineTo(x+w*.8,y+H);c.closePath();c.fill();
 c.globalAlpha=.7;c.fillStyle=K.hi;
 if(kind==='mv'){for(let i=0;i<5;i++){const p=((i*w/5+t*40)%w+w)%w;c.fillRect(x+p,y-4,2,2)}}
 else{for(let i=0;i<4;i++){const p=((i*11+t*30)%44+44)%44;c.fillRect(x+w/2-1,y-6-p,2,2)}}
 c.restore();
}
/* фон главы 2 «Нижний слой» (0.18.7, пересобран заново): глубина стека. Фиолетовые лучи сверху, два слоя кадров стека с параллаксом (тёмные колонки с полосками ячеек в акценте), плывущие метки PUSH/POP, снизу тёмный пол с сеткой вместо кирпича. Только рисунок */
function bg2(c,W,H,gy,sx,t,th,q){
 const K=kit(th);
 const g=c.createLinearGradient(0,0,0,gy);g.addColorStop(0,'#120c2a');g.addColorStop(.6,'#22194a');g.addColorStop(1,'#15102f');
 c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<4;i++){const x=((i*W/3.4-sx*.06)%W+W)%W;const sg=c.createLinearGradient(x,0,x,gy);sg.addColorStop(0,'rgba(165,148,255,.22)');sg.addColorStop(1,'rgba(165,148,255,0)');c.fillStyle=sg;c.fillRect(x-16,0,32,gy)}
 const layer=(par,base,hMin,hMax,al,seed,step)=>{
  const off=(sx*par)%step;
  for(let k=-1;k<=Math.ceil(W/step)+1;k++){
   const wx=k*step-off,hh=hMin+(hMax-hMin)*(.5+.5*Math.sin(k*1.7+seed)),top=base-hh,cw=step-6;
   c.globalAlpha=al;c.fillStyle='#1d1646';c.fillRect(wx,top,cw,hh);
   c.globalAlpha=al*.9;c.fillStyle=K.acc;c.fillRect(wx,top,cw,2);
   c.globalAlpha=al*.45;c.fillStyle=K.mid;for(let yy=top+12;yy<base;yy+=12)c.fillRect(wx+3,yy,cw-6,1);
  }
 };
 layer(.25,gy-30,60,130,.5,1,52);
 layer(.5,gy-14,90,180,.75,2.4,44);
 c.globalAlpha=1;
 field(c,W,gy,sx,t,th,q);
 if(q>.4){
  c.font='600 9px monospace';c.textAlign='center';
  for(let i=0;i<6;i++){const x=((i*83-sx*.4)%W+W)%W,y=gy-60-((t*14+i*37)%140),txt=i%2?'POP':'PUSH',w=c.measureText(txt).width+8;
   c.globalAlpha=.55;c.fillStyle='#1d1646';c.fillRect(x-w/2,y-9,w,13);c.strokeStyle=K.acc;c.lineWidth=1;c.strokeRect(x-w/2+.5,y-8.5,w-1,12);
   c.globalAlpha=.9;c.fillStyle=K.hi;c.fillText(txt,x,y)}
  c.textAlign='left';
 }
 c.globalAlpha=1;
 const fg=c.createLinearGradient(0,gy,0,H);fg.addColorStop(0,'#1a1440');fg.addColorStop(1,'#07061a');
 c.fillStyle=fg;c.fillRect(0,gy,W,H-gy);
 c.save();c.beginPath();c.rect(0,gy,W,H-gy);c.clip();
 c.fillStyle=K.acc;c.globalAlpha=.8;c.fillRect(0,gy,W,1.5);c.globalAlpha=1;
 c.strokeStyle=K.mid;c.lineWidth=1;c.globalAlpha=.4;c.beginPath();
 for(let k=1;k<=7;k++){const yy=gy+k*k*2.2+4;c.moveTo(0,yy+.5);c.lineTo(W,yy+.5)}
 const vx=W/2,vy=gy-40,off=(sx*.6)%(W/7);
 for(let i=-3;i<=10;i++){const xb=i*W/7-off;c.moveTo(vx,vy);c.lineTo(xb,H)}
 c.stroke();c.restore();c.globalAlpha=1;
}
/* ускорение (bo, 0.18.6): металлическая полоса главы, над ней бегут светлые столбики в акценте главы (вместо чёрно-белых шевронов). x — центр, w — ширина, полоса 6 px как прежде */
function booster(c,th,x,gy,w,t){
 const K=kit(th);c.save();
 c.fillStyle=cmetal(c,K,x-w/2,gy-6,x-w/2,gy);c.fillRect(x-w/2,gy-6,w,6);
 c.fillStyle=K.acc;c.globalAlpha=.9;c.fillRect(x-w/2,gy-1.5,w,1.5);
 for(let i=0;i<6;i++){const bx=x-w/2+((i*w/6+t*50)%w+w)%w,hh=6+(i%3)*3;c.globalAlpha=.65;c.fillStyle=K.hi;c.fillRect(bx,gy-6-hh,2,hh)}
 c.restore();
}
/* трамплин (pad, 0.18.6): металлическая плита главы и три пружины в акценте; ширина и высота как прежде */
function pad(c,th,x,gy,w,t){
 const K=kit(th),k=.5+.5*Math.sin(t*10);c.save();
 c.fillStyle=cmetal(c,K,x-w/2,gy-6,x-w/2,gy);c.fillRect(x-w/2,gy-6,w,6);
 c.fillStyle=K.hi;c.fillRect(x-w/2,gy-7,w,1.5);
 const hh=10+3*k;c.strokeStyle=K.acc;c.lineWidth=1.6;c.beginPath();
 for(const f of [-.3,0,.3]){const sx=x+f*w;c.moveTo(sx,gy-7);c.lineTo(sx+2.5,gy-7-hh*.33);c.lineTo(sx-2.5,gy-7-hh*.66);c.lineTo(sx,gy-7-hh)}
 c.stroke();c.restore();
}
/* пол главы 2 «Нижний слой» (0.18.7, пересобран): фиолетовый пол стека, полосы ячеек с глубиной и короткие «байты». Вызывается из art.js paintGround (tex 1). Цвета здесь, а не в art.js: там запрет на фиолетовые оттенки. Только рисунок */
/* пол главы 1 (0.20.1): решётка из металла — ряды планок с тенью и бликом, заклёпки, сверху акцентная кромка и красные штрихи-предупреждения, внизу тёмная кромка */
function groundTile1(x,Hg,TILE){
 const K=kit({i:0});
 x.fillStyle=cmetal(x,K,0,0,0,Hg);x.fillRect(0,0,TILE,Hg);
 for(let y=10;y<Hg;y+=14){x.fillStyle=K.dark;x.globalAlpha=.55;x.fillRect(0,y,TILE,2);x.fillStyle=K.hi;x.globalAlpha=.25;x.fillRect(0,y-1,TILE,1)}
 x.globalAlpha=1;x.fillStyle=K.light;
 for(let y=10;y<Hg;y+=14)for(let X=6;X<TILE;X+=28){x.beginPath();x.arc(X,y+5,1.2,0,TAU);x.fill()}
 x.fillStyle=K.acc;x.fillRect(0,0,TILE,2);
 x.fillStyle=K.red;x.globalAlpha=.85;for(let X=0;X<TILE;X+=32)x.fillRect(X+4,4,14,2);
 x.globalAlpha=1;x.fillStyle=K.ink;x.fillRect(0,Hg-3,TILE,3);
}
function groundTile(x,Hg,TILE){
 const g=x.createLinearGradient(0,0,0,Hg);g.addColorStop(0,'#2b2168');g.addColorStop(.12,'#1a1446');g.addColorStop(1,'#07051a');x.fillStyle=g;x.fillRect(0,0,TILE,Hg);
 x.fillStyle='#a594ff';x.fillRect(0,0,TILE,2);
 for(let r=0,y=8;y<Hg;r++,y+=8+r*2){x.fillStyle='rgba(165,148,255,.16)';x.fillRect(0,y,TILE,1);for(let X=(r*37)%120;X<TILE;X+=120){const q=((X*31+r*97)%101)/101;if(q>.45){x.fillStyle='rgba(165,148,255,.22)';x.fillRect(X,y+2,10+q*18,2)}}}
}
return{bg,bug,spike,chOf,PAL,retro,proj,kit,cooler,bus,ram,ambient,plat,block,wall,coin,booster,pad,wallPillar,resident,dropWarn,dropBlock,mover,bg2,groundTile,groundTile1}})();

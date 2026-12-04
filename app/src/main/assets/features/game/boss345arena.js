/* ===== РИСОВАНИЕ АРЕНЫ БОССОВ 3–5 (0.23.0): фон, платформы, стены-тарифы, лаг-колонны, весы. Только canvas, без логики.
   Состояния и геометрия — boss36.js. Спрайты и снаряды — boss345art.js. Вызывается из boss36view.js. */
const GameBoss345Arena=(()=>{
 const TAU=6.2832;
 const PAL={3:['#0b1a1c','#1e3d40','#bff6f2','#7fd9d2','#5fb8b0'],4:['#070d1c','#15264a','#74f0ff','#2d5fb8','#3a6fd0'],5:['#1d1606','#3f2c0e','#ffd44a','#8a6a14','#f2c14e']};
 const pal=S=>PAL[S.bid]||PAL[3];

 /* ---------- фон (экранные координаты, до мира) ---------- */
 function bg(ctx,S,t){
  const W=S.W,H=S.H,P=pal(S);
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,P[0]);g.addColorStop(1,P[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(S.bid===3)bg3(ctx,S,t,P);else if(S.bid===4)bg4(ctx,S,t,P);else bg5(ctx,S,t,P);
 }
 /* 3 — зеркальный зал: лучи, стеклянные колонны, потолок из копий комнат, зеркальный пол */
 function bg3(ctx,S,t,P){
  const W=S.W,H=S.H,gy=S.gy;
  ctx.fillStyle=P[2];ctx.globalAlpha=.05;
  for(let i=0;i<5;i++){const x=W*(.1+i*.2);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+40,0);ctx.lineTo(x+120,gy);ctx.lineTo(x+80,gy);ctx.fill()}
  for(const x of [W*.06,W*.94]){ctx.globalAlpha=.1;ctx.fillRect(x-7,0,14,gy);ctx.globalAlpha=.5;ctx.fillRect(x-1,0,2,gy);ctx.globalAlpha=.05;ctx.fillRect(x-7,gy,14,H-gy)}
  for(let i=0;i<7;i++){const x=W*.1+i*W*.12,y=H*.04,a=.25+.2*Math.sin(t*2.2+i*1.3);
    ctx.globalAlpha=a;ctx.strokeStyle=P[3];ctx.lineWidth=1;ctx.strokeRect(x,y,W*.09,H*.07);
    ctx.beginPath();ctx.moveTo(x+3,y+H*.05);ctx.lineTo(x+W*.09-3,y+H*.05);ctx.moveTo(x+4,y+H*.03);ctx.lineTo(x+W*.04,y+H*.03);ctx.stroke()}
  ctx.globalAlpha=.08;ctx.strokeStyle=P[3];
  for(let y=gy+10;y<H;y+=12){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  ctx.globalAlpha=1;ctx.setLineDash([4,6]);ctx.strokeStyle=P[3];ctx.beginPath();ctx.moveTo(0,gy+1);ctx.lineTo(W,gy+1);ctx.stroke();ctx.setLineDash([]);
 }
 /* 4 — сокет: ночь, звёзды, оптоволокно с бегущими огнями, оборванные кабели сверху, три рельса света */
 function bg4(ctx,S,t,P){
  const W=S.W,H=S.H,gy=S.gy;
  for(let i=0;i<34;i++){const x=(i*97+13)%W,y=(i*53+29)%(gy-160)+10;ctx.globalAlpha=Math.max(.05,.3+.35*Math.sin(t*2.5+i));ctx.fillStyle=P[2];ctx.fillRect(x,y,1.5,1.5)}
  for(let i=0;i<6;i++){const x0=-60+i*80,x1=x0+230;
    ctx.globalAlpha=.1;ctx.strokeStyle=P[2];ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x1,H);ctx.stroke();
    const f=(t*.25+i*.17)%1;ctx.globalAlpha=.8;ctx.fillStyle=P[2];ctx.beginPath();ctx.arc(x0+(x1-x0)*f,H*f,2,0,TAU);ctx.fill()}
  ctx.lineWidth=2;ctx.strokeStyle=P[3];
  for(let i=0;i<3;i++){const x=W*(.2+i*.3),sw=Math.sin(t*.9+i)*4,ey=70+i*8;ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(x,0);ctx.quadraticCurveTo(x+sw,40,x+sw*1.6,ey);ctx.stroke();
    if(S.boss.phase===3&&Math.sin(t*18+i)>.6){ctx.globalAlpha=1;ctx.fillStyle='#ffe08a';ctx.beginPath();ctx.arc(x+sw*1.6,ey,2.5,0,TAU);ctx.fill()}}
  ctx.lineWidth=1;ctx.strokeStyle=P[3];ctx.globalAlpha=.35;
  for(let i=0;i<3;i++){const y=gy+16+i*12;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  ctx.globalAlpha=1;
 }
 /* 5 — облачный Дом: три слоя облаков с параллаксом, башни по бокам с окнами, золотой горизонт */
 function bg5(ctx,S,t,P){
  const W=S.W,H=S.H,gy=S.gy;
  for(let L=0;L<3;L++){const sp=(L+1)*6;
    for(let i=0;i<3;i++){const x=((i*170+L*70+t*sp)%(W+160))-80,y=H*(.12+L*.08)+i*10;
      ctx.globalAlpha=.08+L*.05;ctx.fillStyle=P[2];ctx.beginPath();ctx.ellipse(x,y,70-L*10,14,0,0,TAU);ctx.fill()}}
  ctx.globalAlpha=.85;ctx.fillStyle=P[0];
  for(const x of [0,W-44])ctx.fillRect(x,H*.25,44,gy-H*.25);
  for(const x0 of [6,W-34])for(let y=H*.3,k=0;y<gy-20;y+=22,k++){ctx.globalAlpha=.35+.35*Math.sin(t*3+k*1.7);ctx.fillStyle=P[2];ctx.fillRect(x0,y,10,8);ctx.fillRect(x0+18,y,10,8)}
  ctx.globalAlpha=.2;ctx.fillStyle=P[3];ctx.fillRect(0,gy-2,W,2);ctx.globalAlpha=1;
 }

 /* ---------- мир: платформы, стены, лаг-колонны, весы (координаты арены, с камерой) ---------- */
 function world(ctx,S,t){
  const P=pal(S);
  if(S.bid===5)beam(ctx,S,t,P);
  if(S.bid===4)for(const a of S.lagZ)lag(ctx,S,a,t,P);
  for(const q of S.pl)plat(ctx,S,q,t,P);
  if(S.bid===5)for(const w of S.walls)wall(ctx,S,w,t,P);
 }
 function plat(ctx,S,q,t,P){
  const y=q.kind==='p'?q.base+Math.tan(S.tilt)*(q.x+q.w/2-S.W/2):q.y;
  if(q.st==='gone'){ctx.globalAlpha=.2;ctx.strokeStyle=P[2];ctx.strokeRect(q.x,y,q.w,9);ctx.globalAlpha=1;return}
  if(S.bid===3){if(!q.floor){ctx.globalAlpha=.25;ctx.fillStyle=P[2];ctx.fillRect(q.x+4,2*S.gy-y-8,q.w-8,3);ctx.globalAlpha=1}
    if(q.kind==='s')matte(ctx,q,y,P);else glass(ctx,q,y,P)}
  else if(q.kind==='r')rail(ctx,S,q,y,P,t);
  else if(q.kind==='p')tray(ctx,S,q,y,P);
  else strip(ctx,q,y,P,t);
  if(q.st==='warn'){ /* предупреждение: мигающая рамка и кольцо отсчёта */
    ctx.globalAlpha=.5+.5*Math.sin(t*14);ctx.strokeStyle='#ff6f8f';ctx.strokeRect(q.x-1,y-2,q.w+2,12);ctx.globalAlpha=1;
    if(S.bid===3){const f=Math.max(0,Math.min(1,q.t));ctx.strokeStyle='#ff6f8f';ctx.beginPath();ctx.arc(q.x+q.w/2,y-9,8,-Math.PI/2,-Math.PI/2+TAU*f);ctx.stroke()}}
 }
 /* босс 3, свежий ярус: стеклянная пластина с бликом и двумя отражениями */
 function glass(ctx,q,y,P){
  const g=ctx.createLinearGradient(0,y,0,y+10);g.addColorStop(0,P[2]);g.addColorStop(1,P[4]);
  ctx.globalAlpha=.85;ctx.fillStyle=g;ctx.fillRect(q.x,y,q.w,9);ctx.globalAlpha=1;
  ctx.fillStyle=P[2];ctx.fillRect(q.x,y,q.w,2);
  ctx.globalAlpha=.7;ctx.fillRect(q.x+6,y+3,Math.min(18,q.w*.2),1.5);ctx.globalAlpha=1;
  if(!q.floor){ctx.globalAlpha=.25;ctx.fillStyle=P[3];ctx.fillRect(q.x+4,y+12,q.w-8,2);ctx.fillRect(q.x+10,y+17,q.w-20,1);ctx.globalAlpha=1}
 }
 /* босс 3, устаревший ярус: матовая серая пластина, пунктир, трещина, подпись STALE */
 function matte(ctx,q,y){
  ctx.fillStyle='#4a4d55';ctx.fillRect(q.x,y,q.w,9);
  ctx.fillStyle='#8a8c93';ctx.fillRect(q.x,y,q.w,2);
  ctx.setLineDash([3,3]);ctx.strokeStyle='#b8bac0';ctx.globalAlpha=.6;ctx.strokeRect(q.x+1.5,y+1.5,q.w-3,6);ctx.setLineDash([]);ctx.globalAlpha=1;
  const cx=q.x+q.w*.6;ctx.strokeStyle='#15161a';ctx.beginPath();ctx.moveTo(cx,y+1);ctx.lineTo(cx+3,y+5);ctx.lineTo(cx+1,y+9);ctx.stroke();
  ctx.fillStyle='#d6d8dd';ctx.globalAlpha=.7;ctx.font='700 7px monospace';ctx.textAlign='left';ctx.fillText('STALE',q.x+4,y+7);ctx.globalAlpha=1;
 }
 /* босс 4, рельс: два рельса, шпалы бегут по направлению, стрелки, корпус тележки с колёсами */
 function rail(ctx,S,q,y,P,t){
  const warnC=(S.beltWarn&&!q.floor)||q.st==='warn';
  const col=warnC&&Math.floor(t*6)%2?'#ff6f8f':P[2];
  ctx.fillStyle=P[3];ctx.fillRect(q.x,y+2,q.w,2);ctx.fillRect(q.x,y+9,q.w,2);
  const off=((t*60*q.dir)%10+10)%10;ctx.fillStyle='#22345f';
  for(let x=off;x<q.w;x+=10)ctx.fillRect(q.x+x,y+4,2,5);
  ctx.globalAlpha=.8;ctx.fillStyle=col;
  for(let k=0;k<3;k++){const ax=q.x+((t*60*q.dir+k*q.w/3)%q.w+q.w)%q.w;ctx.beginPath();ctx.moveTo(ax,y+5);ctx.lineTo(ax+6*q.dir,y+2.5);ctx.lineTo(ax+6*q.dir,y+7.5);ctx.fill()}
  ctx.globalAlpha=1;
  ctx.fillStyle='#22345f';ctx.fillRect(q.x+6,y-8,q.w-12,8);ctx.fillStyle=col;ctx.fillRect(q.x+6,y-8,q.w-12,2);
  ctx.fillStyle='#0a0f1c';ctx.beginPath();ctx.arc(q.x+12,y,2.5,0,TAU);ctx.arc(q.x+q.w-12,y,2.5,0,TAU);ctx.fill();
 }
 /* босс 5, чаша весов: лоток с бортиками и стопка монет (высота зависит от баланса) */
 function tray(ctx,S,q,y,P){
  ctx.fillStyle='#6b4f14';ctx.fillRect(q.x,y,q.w,8);
  ctx.fillStyle=P[2];ctx.fillRect(q.x,y,q.w,2);ctx.fillStyle=P[3];ctx.fillRect(q.x,y+8,q.w,2);
  ctx.fillRect(q.x,y-6,2,6);ctx.fillRect(q.x+q.w-2,y-6,2,6);
  const k=q.pan>0?S.bal:-S.bal,n=3+Math.max(0,Math.min(8,Math.round(k)));
  for(let i=0;i<n;i++){ctx.fillStyle=i%2?P[2]:P[3];ctx.beginPath();ctx.ellipse(q.x+q.w/2,y-3-i*3,6,2.2,0,0,TAU);ctx.fill()}
 }
 /* босс 5, центральная полоса под шестерёнкой: сюда падают ключи, метка-круг */
 function strip(ctx,q,y,P,t){
  ctx.fillStyle='#3a2a0c';ctx.fillRect(q.x,y,q.w,10);
  ctx.fillStyle=P[2];ctx.fillRect(q.x,y,q.w,2);
  ctx.fillStyle=P[3];for(let x=q.x+4;x<q.x+q.w-4;x+=8)ctx.fillRect(x,y+4,4,2);
  ctx.globalAlpha=.35+.25*Math.sin(t*4);ctx.strokeStyle=P[2];ctx.beginPath();ctx.arc(q.x+q.w/2,y-2,6,0,TAU);ctx.stroke();ctx.globalAlpha=1;
 }
 /* босс 5, коромысло, цепи и шестерёнка: наклон следует за S.tilt так же, как чаши */
 function beam(ctx,S,t,P){
  const W=S.W,gy=S.gy,px=W/2,py=S.gearY,tn=Math.tan(S.tilt),ex=W*.29;
  ctx.strokeStyle=P[3];ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px-ex,py+tn*-ex);ctx.lineTo(px+ex,py+tn*ex);ctx.stroke();
  ctx.lineWidth=1;ctx.setLineDash([2,2]);
  for(const s of[-1,1]){const cx=px+s*ex;ctx.beginPath();ctx.moveTo(cx,py+tn*(cx-W/2));ctx.lineTo(cx,gy+tn*(cx-W/2)-8);ctx.stroke()}
  ctx.setLineDash([]);
  ctx.save();ctx.translate(px,py);ctx.rotate(t*.6);ctx.strokeStyle=P[2];ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,12,0,TAU);ctx.stroke();
  ctx.fillStyle=P[2];for(let i=0;i<10;i++){ctx.rotate(TAU/10);ctx.fillRect(11,-2,4,4)}
  ctx.restore();
  ctx.fillStyle=P[2];ctx.globalAlpha=.8;ctx.font='700 7px monospace';ctx.textAlign='center';ctx.fillText('LIMIT',px,py+24);ctx.globalAlpha=1;ctx.lineWidth=1;
 }
 /* босс 5, стена-тариф: стекло с ценником, при разбивании скрыта (w.gone) */
 function wall(ctx,S,w,t,P){
  if(w.gone>0)return;
  const a=Math.min(1,w.life);ctx.globalAlpha=a*.25;ctx.fillStyle=P[2];ctx.fillRect(w.x,w.y,w.wd,w.h);
  ctx.globalAlpha=a*(S.boss.phase===3&&Math.floor(t*4)%2?1:.8);ctx.strokeStyle=S.boss.phase===3?'#ff6f8f':P[2];ctx.strokeRect(w.x+.5,w.y+.5,w.wd-1,w.h-1);
  ctx.fillStyle='#f1e2b8';ctx.fillRect(w.x-6,w.y+4,22,9);ctx.fillStyle='#2a1d05';ctx.font='700 6px monospace';ctx.textAlign='left';ctx.fillText('ТАРИФ',w.x-4,w.y+11);
  ctx.globalAlpha=1;
 }
 /* босс 4, лаг-колонна: дымка 1 с, потом зона (в ней замедление 30%) */
 function lag(ctx,S,a,t,P){
  const top=0,bot=S.gy+8;
  if(a.t>0){ctx.globalAlpha=.12+.08*Math.sin(t*6);ctx.fillStyle=P[4];ctx.fillRect(a.x,top,90,bot-top)}
  else{ctx.globalAlpha=.28+.12*Math.sin(t*10);ctx.fillStyle=P[4];ctx.fillRect(a.x,top,90,bot-top);
    ctx.globalAlpha=.7;ctx.strokeStyle=P[2];ctx.setLineDash([4,4]);ctx.strokeRect(a.x+.5,top+.5,89,bot-top-1);ctx.setLineDash([])}
  ctx.globalAlpha=1;
 }

 return{PAL,pal,bg,world};
})();

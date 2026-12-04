/* ===== РИСОВАНИЕ БОССОВ 3–5 (0.23.0): спрайты по фазам и снаряды/предметы. Только canvas, без логики.
   Якорь спрайта — S.boss.y (верх, ниже полосы имени HUD). Геометрия арены — boss345arena.js. */
const GameBoss345Art=(()=>{
 const E=GameEngine,TAU=6.2832;

 /* ---------- снаряды, предметы, копии героя ---------- */
 function items(ctx,S,t){
  const P=GameBoss345Arena.pal(S),p=S.p;
  /* вагонетки-пакеты (босс 4) */
  for(const s of S.sh){ctx.globalAlpha=.25;ctx.fillStyle=P[2];ctx.fillRect(s.x-(s.vx>0?26:-8),s.y-1,18,2);ctx.globalAlpha=1;
    ctx.fillStyle='#ffb3c1';ctx.fillRect(s.x-9,s.y-6,18,12);ctx.fillStyle='#8c3346';ctx.fillRect(s.x-9,s.y+2,18,4);
    ctx.fillStyle='#0a0f1c';ctx.beginPath();ctx.arc(s.x-5,s.y+7,2,0,TAU);ctx.arc(s.x+5,s.y+7,2,0,TAU);ctx.fill();
    ctx.fillStyle=P[2];ctx.fillRect(s.vx>0?s.x+7:s.x-9,s.y-3,2,2)}
  /* ACK-пакеты (босс 4): зелёный пульсирующий кружок над рельсом */
  for(const a of S.acks){ctx.fillStyle='#7dffa8';ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(a.x,a.y,7+Math.sin(t*6)*1,0,TAU);ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle='#0b2a18';ctx.fillRect(a.x-3,a.y-1,6,2)}
  /* монеты (босс 5): летящие и лежащие на чашах */
  for(const c of S.coins){
   if(c.landed){const pan=S.pl.find(q=>q.kind==='p'&&c.x>q.x&&c.x<q.x+q.w);
    const py=pan?pan.base+Math.tan(S.tilt)*(pan.x+pan.w/2-S.W/2):S.gy;
    ctx.globalAlpha=Math.min(1,c.until);ctx.fillStyle='#ffd44a';ctx.beginPath();ctx.ellipse(c.x,py-8,5,2,0,0,TAU);ctx.fill();ctx.globalAlpha=1;continue}
   ctx.fillStyle='#ffd44a';ctx.beginPath();ctx.arc(c.x,c.y,5,0,TAU);ctx.fill();
   ctx.fillStyle='#8a6a14';ctx.fillRect(c.x-2,c.y-1,4,2)}
  /* байты (босс 3, свежие) и ключи (босс 5) */
  for(const k of S.keys){
   if(k.kind==='byte'){ctx.globalAlpha=Math.min(1,k.t)*.25;ctx.fillStyle=P[2];ctx.fillRect(k.x-9,k.y-3,18,18);ctx.globalAlpha=Math.min(1,k.t);
     ctx.fillStyle=P[2];ctx.fillRect(k.x-6,k.y,12,12);ctx.fillStyle=P[0];ctx.fillRect(k.x-3,k.y+3,6,6);ctx.globalAlpha=1}
   else{ctx.strokeStyle=P[2];ctx.lineWidth=2;ctx.beginPath();ctx.arc(k.x,k.y+5,4,0,TAU);ctx.stroke();ctx.lineWidth=1;
     ctx.fillStyle=P[2];ctx.fillRect(k.x-1,k.y+9,2,9);ctx.fillRect(k.x+1,k.y+14,3,2);ctx.fillRect(k.x+1,k.y+11,2,2)}}
  /* серые бесплатные байты с чаш (босс 5) */
  for(const g of S.grey){ctx.globalAlpha=Math.min(1,g.t);ctx.fillStyle='#8a8c93';ctx.beginPath();ctx.arc(g.x,g.y,6,0,TAU);ctx.fill();
    ctx.strokeStyle='#c7c9cf';ctx.stroke();ctx.fillStyle='#2a2c33';ctx.beginPath();ctx.arc(g.x,g.y,2,0,TAU);ctx.fill();ctx.globalAlpha=1}
  /* копия героя (босс 3): полупрозрачная, с построчной разверткой; до удара — телеграмма */
  for(const a of S.tel){if(a.k!=='echo'||a.x===undefined)continue;
   ctx.globalAlpha=a.t>0?.35+.2*Math.sin(t*8):.6;ctx.fillStyle=P[2];ctx.fillRect(a.x-E.PW/2,a.y,E.PW,E.PH);
   ctx.fillStyle=P[0];for(let y=a.y+2;y<a.y+E.PH;y+=3)ctx.fillRect(a.x-E.PW/2,y,E.PW,1);ctx.globalAlpha=1}
  /* значки в руках: ACK (босс 4), ключи (босс 5) над головой героя */
  if(S.bid===4&&S.carry){ctx.fillStyle='#7dffa8';ctx.beginPath();ctx.arc(p.x,p.y-10,4,0,TAU);ctx.fill()}
  if(S.bid===5)for(let i=0;i<S.carry;i++){ctx.fillStyle=P[2];ctx.fillRect(p.x-8+i*7,p.y-14,4,6)}
 }

 /* ---------- спрайты боссов: верх = S.boss.y, центр по X ---------- */
 function boss(ctx,S,t){
  const P=GameBoss345Arena.pal(S);
  if(S.bid===3)stale(ctx,S,t,P);else if(S.bid===4)jelly(ctx,S,t,P);else throne(ctx,S,t,P);
 }
 /* босс 3, «Stale»: кадр-голова, торс из 8 миниатюр скриншотов, ноги-колонны; по фазам — мерцание и глитч */
 function stale(ctx,S,t,P){
  const cx=S.W/2,T=S.boss.y,ph=S.boss.phase;
  const gl=ph===3&&Math.floor(t/0.8)%3===0?4:0;
  const hx=cx-21+gl;
  ctx.fillStyle=P[0];ctx.fillRect(hx+2,T+2,38,30);
  ctx.strokeStyle=P[2];ctx.lineWidth=2;ctx.strokeRect(hx,T,42,34);ctx.lineWidth=1;
  ctx.fillStyle=P[3];ctx.fillRect(hx+4,T+4,4,1);ctx.fillRect(hx+34,T+29,4,1);
  ctx.fillStyle=P[2];ctx.fillRect(hx+8,T+10,8,5);
  if(ph!==2||Math.floor(t*6)%5!==0)ctx.fillRect(hx+26,T+10,8,5);
  ctx.fillRect(hx+17,T+21,3,6);ctx.fillRect(hx+22,T+21,3,6);
  if(ph===3){ctx.globalAlpha=.4;ctx.fillStyle=P[2];for(let k=0;k<3;k++){const y=T+6+((t*9+k*11)%26);ctx.fillRect(hx+2,y,38,1)}ctx.globalAlpha=1}
  for(let i=0;i<8;i++){
   const y=T+38+i*10;
   const fresh=ph===1?(i*3)%8<6:ph===2?((i+Math.floor(t*2))%4)!==0:i%3===0;
   const tx=cx-20+(ph===3&&i%2?2:0);
   ctx.fillStyle=fresh?P[3]:'#4a4d55';ctx.fillRect(tx,y,40,8);
   ctx.strokeStyle=fresh?P[2]:'#8a8c93';ctx.lineWidth=1;ctx.strokeRect(tx+.5,y+.5,39,7);
   ctx.fillStyle=fresh?P[2]:'#b8bac0';ctx.globalAlpha=.8;ctx.fillRect(tx+2,y+5,36*((t*.3+i*.13)%1),2);ctx.globalAlpha=1}
  ctx.fillStyle=P[3];ctx.globalAlpha=.5;ctx.fillRect(cx-14,T+118,5,32);ctx.fillRect(cx+9,T+118,5,32);ctx.globalAlpha=1;
 }
 /* босс 4, «Таймаут»: купол-стекло с сеткой, индикатор «…», антенна; 9 кабелей с бегущими пакетами */
 function jelly(ctx,S,t,P){
  const cx=S.W/2,T=S.boss.y,ph=S.boss.phase,base=T+17;
  ctx.save();ctx.beginPath();ctx.ellipse(cx,base,30,17,0,Math.PI,TAU);ctx.closePath();
  const g=ctx.createLinearGradient(0,T,0,base);g.addColorStop(0,P[2]);g.addColorStop(1,P[3]);
  ctx.globalAlpha=.35;ctx.fillStyle=g;ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle=P[2];ctx.lineWidth=1.5;ctx.stroke();
  ctx.clip();ctx.globalAlpha=.3;ctx.lineWidth=1;
  for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(cx+i*10,T);ctx.lineTo(cx+i*10+i*4,base);ctx.stroke()}
  for(let j=1;j<3;j++){ctx.beginPath();ctx.moveTo(cx-30,T+j*6);ctx.lineTo(cx+30,T+j*6);ctx.stroke()}
  ctx.restore();
  ctx.globalAlpha=.5+.5*Math.sin(t*6);ctx.fillStyle=P[2];ctx.beginPath();ctx.arc(cx,T-1,2,0,TAU);ctx.fill();
  for(let i=0;i<3;i++){ctx.globalAlpha=Math.floor(t/0.3)%3===i?1:.25;ctx.fillRect(cx-8+i*8-1.5,T+8,3,3)}
  ctx.globalAlpha=1;
  if(ph===2){ctx.globalAlpha=.18+.06*Math.sin(t*3);ctx.fillStyle=P[4];ctx.fillRect(cx-40,T-10,80,12);ctx.globalAlpha=1}
  for(let i=0;i<9;i++){
   const x0=cx-28+i*7,broken=ph===3&&(i===2||i===5||i===7),L=broken?30:60;
   const sx=Math.sin(t*2+i)*5,x1=x0+sx,y1=base+L;
   ctx.globalAlpha=.6;ctx.strokeStyle=ph===2?'#bff6f2':P[2];ctx.beginPath();ctx.moveTo(x0,base);ctx.quadraticCurveTo(x0+sx*.3,base+L*.6,x1,y1);ctx.stroke();
   const f=(t*.5+i*.13)%1;ctx.globalAlpha=.9;ctx.fillStyle=P[2];ctx.beginPath();ctx.arc(x0+(x1-x0)*f,base+(y1-base)*f,1.5,0,TAU);ctx.fill();
   if(broken){ctx.fillStyle='#ffe08a';ctx.globalAlpha=.5+.5*Math.sin(t*20+i);ctx.beginPath();ctx.arc(x1,y1,2,0,TAU);ctx.fill()}}
  ctx.globalAlpha=1;ctx.lineWidth=1;
 }
 /* босс 5, «429»: золотой трон, табло на месте лица, корона-счётчик с полоской лимита, ценники-тарифы */
 function throne(ctx,S,t,P){
  const cx=S.W/2,T=S.boss.y,ph=S.boss.phase;
  const gold=ctx.createLinearGradient(0,T,0,T+124);gold.addColorStop(0,P[2]);gold.addColorStop(.5,P[4]);gold.addColorStop(1,P[3]);
  ctx.fillStyle=gold;
  for(const x of[cx-46,cx-30,cx+22,cx+38])ctx.fillRect(x,T+84,8,40);
  ctx.fillRect(cx-50,T+74,100,10);
  ctx.fillRect(cx-55,T+62,13,22);ctx.fillRect(cx+42,T+62,13,22);
  ctx.fillRect(cx-55,T+22,110,42);
  ctx.fillStyle=P[0];ctx.globalAlpha=.35;
  for(const i of[-2,2]){ctx.beginPath();ctx.moveTo(cx+i*20,T+26);ctx.lineTo(cx+i*20+5,T+31);ctx.lineTo(cx+i*20,T+36);ctx.lineTo(cx+i*20-5,T+31);ctx.fill()}
  ctx.globalAlpha=1;
  for(const x of[cx-48,cx+48])for(let i=0;i<3;i++){ctx.fillStyle=i%2?P[2]:P[3];ctx.beginPath();ctx.ellipse(x,T+60-i*2,5,2,0,0,TAU);ctx.fill()}
  ctx.fillStyle='#120c02';ctx.fillRect(cx-26,T+29,52,22);ctx.strokeStyle=P[3];ctx.strokeRect(cx-26,T+29,52,22);
  const txt=ph===1?'429':ph===2?'500':'100%';
  ctx.fillStyle=ph===3&&Math.floor(t*4)%2?'#ff6f8f':P[2];ctx.font='700 16px monospace';ctx.textAlign='center';ctx.fillText(txt,cx,T+45);
  if(ph===2){ctx.fillStyle=P[2];ctx.font='700 6px monospace';ctx.fillText('ПРЕМИУМ',cx,T+60)}
  ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(cx-22,T+22);ctx.lineTo(cx-22,T+12);ctx.lineTo(cx-11,T+18);ctx.lineTo(cx,T+8);ctx.lineTo(cx+11,T+18);ctx.lineTo(cx+22,T+12);ctx.lineTo(cx+22,T+22);ctx.fill();
  const tok=Math.max(0,Math.min(100,S.tok||0));
  ctx.fillStyle='#120c02';ctx.fillRect(cx-35,T-2,70,4);ctx.fillStyle=S.lim?'#ff6f8f':P[2];ctx.fillRect(cx-35,T-2,70*tok/100,4);
  if(ph>=2){const blink=ph===3&&Math.floor(t*4)%2;
    for(const x of[cx-68,cx+46]){ctx.globalAlpha=blink?1:.9;ctx.fillStyle=blink?'#ff6f8f':'#f1e2b8';ctx.fillRect(x,T+58,22,9);ctx.fillStyle='#2a1d05';ctx.font='700 6px monospace';ctx.textAlign='left';ctx.fillText('ТАРИФ',x+2,T+65)}
    ctx.globalAlpha=1}
  ctx.textAlign='left';
 }

 return{items,boss};
})();

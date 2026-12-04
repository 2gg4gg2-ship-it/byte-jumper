/* ===== АРЕНЫ БОССОВ 6–8 (0.24.0, ТД docs/design/BOSSES_6-8_TD.md, раздел 1.1, 2.1, 3.1): только canvas, без логики.
   6 «Стеллаж»: пыльное золото, полки-папки, стёртые полки (пунктир и пыль), лазер.
   7 «Кольцо»: негатив, светящиеся контуры платформ, фаза 3 — тьма.
   8 «Лента»: зелёный дождь hex-кодов, горы дампов (параллакс), слова с вычёркиванием, стекло-тарифы.
   bg — экран (без камеры); world — мир (камеру сдвигает вызывающий). Логика — boss36.js и boss710.js. */
const GameBoss678Arena=(()=>{
 const E=GameEngine,TAU=6.2832;
 const PAL6=['#1b130e','#5a3d1c','#e8dcc4','#c9a36a','#b5654a'];
 const PAL7=['#050507','#14141f','#8a8aff','#4a3aa0'];
 const PAL8=['#06080a','#0e2a18','#3cff7a','#ff9a5a'];
 const HEX='0123456789ABCDEF';
 const pal=bid=>bid===6?PAL6:bid===7?PAL7:PAL8;

 /* фон экрана: градиент, пыль (6), звёзды-процессы (7), hex-дождь и логи (8) */
 function bg(ctx,S,t){
  const W=S.W,H=S.H,P=pal(S.bid);
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,P[0]);g.addColorStop(1,P[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(S.bid===6){ctx.fillStyle=P[3];for(let i=0;i<26;i++){ctx.globalAlpha=.25+.15*Math.sin(t+i);ctx.fillRect((i*73+t*(6+i%5)*3)%W,(i*131+t*(4+i%3)*2)%H,2,2)}ctx.globalAlpha=1}
  if(S.bid===7){ctx.fillStyle=P[2];for(let i=0;i<30;i++){ctx.globalAlpha=.15+.25*Math.abs(Math.sin(t*1.3+i));ctx.fillRect((i*47)%W,H-22+(i*29)%18,2,2)}ctx.globalAlpha=1;
    if(S.boss.phase===3){ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(0,0,W,H)}}
  if(S.bid===8){ctx.font='10px monospace';ctx.textAlign='left';ctx.fillStyle=P[2];
    for(let i=0;i<22;i++){const x=i*17+4,y=((t*70+i*53)%(H+80))-40;
      for(let k=0;k<5;k++){ctx.globalAlpha=.3*(1-k/5);ctx.fillText(HEX[(i*7+k*3+Math.floor(t*5))%16],x,y-k*12)}}
    ctx.globalAlpha=1;ctx.font='9px monospace';ctx.globalAlpha=.12;
    ctx.fillText('ERR 404   Stale   Timeout   dump 0x7F',6,28);ctx.fillText('log: rollback  commit  flush',W-150,H-14);ctx.globalAlpha=1}
 }

 /* мир: 6 — полки и лазер; 7 — кольцо и платформы; 8 — горы дампов, слова, стекло */
 function world(ctx,S,t){
  if(S.bid===6)rows6(ctx,S,t);
  else if(S.bid===7)ring7(ctx,S,t);
  else lenta8(ctx,S,t);
 }
 function rows6(ctx,S,t){
  const W=S.W,P=PAL6;
  /* задняя стена: красные метки-крестики (фиксированные позиции) */
  ctx.strokeStyle=P[4];ctx.globalAlpha=.25;ctx.lineWidth=2;ctx.beginPath();
  for(let i=0;i<12;i++){const x=(i%4)*W/4+30,y=S.WH-120-i*(S.WH/12);ctx.moveTo(x-6,y-6);ctx.lineTo(x+6,y+6);ctx.moveTo(x+6,y-6);ctx.lineTo(x-6,y+6)}
  ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1;
  ctx.fillStyle='#2e1f16';for(let i=0;i<5;i++)ctx.fillRect(i*W/4,0,6,S.WH);
  for(const q of S.pl){
    if(q.st==='gone'){ /* стёртая полка: пунктир; облачко пыли первые 1,5 с */
      ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle=P[3];ctx.globalAlpha=.6;ctx.strokeRect(q.x+1,q.y,q.w-2,8);ctx.restore();
      if(q.t>1.5){ctx.fillStyle=P[2];for(let k=0;k<5;k++){ctx.globalAlpha=.18+.1*Math.sin(t*3+k);ctx.beginPath();ctx.arc(q.x+q.w*(k+.5)/5,q.y-4-(k%2)*5,9+(k%3)*2,0,TAU);ctx.fill()}ctx.globalAlpha=1}
      continue}
    ctx.fillStyle=P[1];ctx.fillRect(q.x,q.y,q.w,8);
    /* папки на полке: коробки с полосами-подписями */
    for(let k=0;;k++){const x=q.x+4+k*30;if(x+24>q.x+q.w)break;
      ctx.fillStyle=P[3+((q.row||0)+k)%2];ctx.fillRect(x,q.y-18,24,18);ctx.fillStyle=P[0];ctx.fillRect(x+3,q.y-14,18,2)}
  }
  /* лазер: предупреждение — пунктир на высоте полки; луч — полоса 12 px, касание = удар */
  const L=S.laser;
  if(L){ctx.save();
    if(L.tw>0){ctx.setLineDash([10,8]);ctx.strokeStyle='rgba(255,111,143,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,L.y+6);ctx.lineTo(W,L.y+6);ctx.stroke()}
    else{ctx.globalAlpha=.55;ctx.fillStyle='#ff6f8f';ctx.fillRect(0,L.y,W,12);ctx.globalAlpha=1;ctx.fillStyle='#ffe0e8';ctx.fillRect(0,L.y+5,W,2)}
    ctx.restore()}
 }
 function ring7(ctx,S,t){
  const W=S.W,H=S.H,P=PAL7,dark=S.boss.phase===3;
  ctx.strokeStyle=P[3];ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(W/2,H*.5,W*.55,0,TAU);ctx.stroke();ctx.globalAlpha=1;
  for(const q of S.pl){if(q.st==='gone')continue;
    /* светящийся контур; в фазе 3 заливка 12 % — видны только контуры */
    ctx.globalAlpha=dark?.12:1;ctx.fillStyle=P[1];ctx.fillRect(q.x,q.y,q.w,8);
    ctx.globalAlpha=.8;ctx.strokeStyle=P[2];ctx.lineWidth=2;ctx.strokeRect(q.x+1,q.y-1,q.w-2,10);ctx.lineWidth=1;ctx.globalAlpha=1}
 }
 function lenta8(ctx,S,t){
  const W=S.W,H=S.H,P=PAL8;
  /* горы дампов: параллакс 0,5 (сдвиг мира уже -camX; добавляем половину камеры) */
  ctx.fillStyle='#14201a';
  for(let i=0;i<9;i++){const x=i*170+S.camX*.5-20,h=40+((i*37)%3)*18;ctx.beginPath();ctx.moveTo(x,H);ctx.lineTo(x+60,H-h);ctx.lineTo(x+130,H);ctx.fill()}
  ctx.fillStyle='#1d2d24';
  for(let i=0;i<9;i++){const x=i*170+S.camX*.5+60,h=28+((i*53)%3)*14;ctx.beginPath();ctx.moveTo(x,H);ctx.lineTo(x+50,H-h);ctx.lineTo(x+100,H);ctx.fill()}
  /* слова-платформы: подпись «слово N», строка записи, вычёркивание при предупреждении */
  for(const q of S.pl){if(q.st==='gone')continue;
    const warn=q.st==='warn';
    ctx.fillStyle=P[1];ctx.fillRect(q.x,q.y,q.w,10);
    ctx.fillStyle=warn?P[3]:P[2];ctx.fillRect(q.x,q.y,q.w,3);
    if(S.boss.phase>=2){ctx.fillStyle=P[2];ctx.globalAlpha=.5;ctx.fillRect(q.x+2,q.y+5,(q.w-4)*((t*.6+q.word*.23)%1),2);ctx.globalAlpha=1}
    ctx.font='700 9px monospace';ctx.textAlign='left';ctx.fillStyle=warn?P[3]:P[2];ctx.fillText('слово '+(q.word+1),q.x+2,q.y-4);
    if(warn){const f=Math.min(1,1-q.t/(q.wt||.6));ctx.strokeStyle=P[3];ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q.x+2,q.y-8);ctx.lineTo(q.x+2+(q.w-4)*f,q.y-8);ctx.stroke();ctx.lineWidth=1}
  }
  /* стекло-тарифы: прозрачная стена; разбитое — осколки, пока длится разбивание */
  for(const g of S.glass){
    if(g.broken>0){ctx.globalAlpha=Math.min(1,g.broken/3);ctx.fillStyle='#bff3ff';
      for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(g.x-6+k*4,g.y+10+k*10);ctx.lineTo(g.x+2+k*3,g.y+20+k*10);ctx.lineTo(g.x-4+k,g.y+30+k*10);ctx.fill()}
      ctx.globalAlpha=1;continue}
    ctx.fillStyle='rgba(191,243,255,.35)';ctx.fillRect(g.x-g.w/2,g.y,g.w,g.h);
    ctx.strokeStyle='#bff3ff';ctx.strokeRect(g.x-g.w/2+.5,g.y+.5,g.w-1,g.h-1);
  }
 }

 return{bg,world};
})();

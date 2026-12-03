/* ===== РИСОВАНИЕ БОССОВ 3–6 (0.21.0): только canvas, без логики. Логика — boss36.js.
   Каждая арена рисуется своим видом: зеркало, лента конвейера, наклонные весы, стеллаж с окнами. */
const GameBoss36View=(()=>{
 const E=GameEngine,TAU=6.2832;
 const PAL={3:['#0b1a1c','#1e3d40','#bff6f2','#7fd9d2'],4:['#070d1c','#15264a','#74f0ff','#2d5fb8'],5:['#1d1606','#3f2c0e','#ffd44a','#8a6a14'],6:['#1b130e','#4a2f1f','#e8dcc4','#c9a36a']};
 function rect(ctx,q,col){ctx.fillStyle=col;ctx.fillRect(q.x,q.y,q.w,6)}
 function draw(ctx,S,o){
  const W=S.W,H=S.H,t=S.t,p=S.p,B=S.boss,pal=PAL[S.bid]||PAL[3];
  /* масштаб уже задан game.js (dpr*sc): не сбрасываем, иначе арена рисуется мелко в углу */
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(0,-S.cam);
  /* мир */
  if(S.bid===3){ /* зеркало: отражение платформ 3 с назад под полом */
    const gy=S.gy;ctx.save();ctx.globalAlpha=.35;ctx.translate(0,gy*2);ctx.scale(1,-1);
    for(const q of S.pl){if(q.st==='gone')continue;ctx.fillStyle=pal[2];ctx.globalAlpha=.25;ctx.fillRect(q.x,q.y,q.w,6)}
    ctx.restore();
    ctx.strokeStyle=pal[3];ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(0,gy+1);ctx.lineTo(W,gy+1);ctx.stroke();ctx.setLineDash([])}
  if(S.bid===4){ /* конвейер: рельсы и стрелки направления */
    for(const q of S.pl){if(q.kind!=='r')continue;ctx.fillStyle='#22345f';ctx.fillRect(q.x,q.y+4,q.w,8);ctx.fillStyle=pal[2];
      for(let i=0;i<4;i++){const ax=q.x+((t*40*q.dir+i*q.w/4)%q.w+q.w)%q.w;ctx.beginPath();ctx.moveTo(ax,q.y+8);ctx.lineTo(ax+6*q.dir,q.y+6);ctx.lineTo(ax,q.y+4);ctx.fill()}}
    ctx.fillStyle=pal[2];ctx.globalAlpha=.4;ctx.fillRect(W/2-1,S.gy-300,2,300);ctx.globalAlpha=1}
  if(S.bid===5){ /* весы: коромысло и чаши */
    ctx.strokeStyle=pal[3];ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W/2,S.gy-270);ctx.lineTo(W/2,S.gy+6);ctx.stroke();
    ctx.lineWidth=1}
  if(S.bid===6){ /* стеллаж: вертикальные стойки */
    ctx.fillStyle='#2e1f16';for(let i=0;i<5;i++)ctx.fillRect(i*W/4,0,6,S.WH);}
  /* платформы */
  for(const q of S.pl){
    if(q.st==='gone')continue;
    let y=q.y;if(q.kind==='p')y=GameBoss36.platY(S,q);
    const col=q.st==='warn'?'#ff6f8f':q.kind==='s'?'#8a8c93':q.kind==='g'?pal[2]:pal[2];
    ctx.fillStyle=pal[1];ctx.fillRect(q.x,y,q.w,8);ctx.fillStyle=col;ctx.fillRect(q.x,y,q.w,3);
  }
  /* снаряды, ACK, монеты, байты, ключи */
  for(const s of S.sh){ctx.fillStyle='#ffb3c1';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill()}
  for(const a of S.acks){ctx.fillStyle='#7dffa8';ctx.beginPath();ctx.arc(a.x,a.y,6,0,TAU);ctx.fill()}
  for(const c of S.coins){ctx.fillStyle='#ffd44a';ctx.beginPath();ctx.arc(c.x,c.y,5,0,TAU);ctx.fill()}
  for(const k of S.keys){ctx.fillStyle=k.kind==='byte'?'#bff6f2':'#ffd44a';ctx.fillRect(k.x-6,k.y,12,12)}
  /* телеграммы и копия героя */
  for(const a of S.tel){if(a.k==='echo'){ctx.globalAlpha=a.t>0?.6:.25;ctx.fillStyle=pal[2];ctx.fillRect(a.x-E.PW/2,a.y,E.PW,E.PH);ctx.globalAlpha=1}
    if(a.k==='lag'){ctx.globalAlpha=.25+.2*Math.sin(t*10);ctx.fillStyle='#8fb8ff';ctx.fillRect(a.x,S.H-60,90,60);ctx.globalAlpha=1}}
  /* окна «Разрешить?» (в координатах экрана) */
  for(const w of S.wins){const y=w.y;ctx.fillStyle='#1c1c1f';ctx.fillRect(W-170,y,158,44);ctx.strokeStyle=w.real?'#ff6f8f':'#8a7a66';ctx.strokeRect(W-170,y,158,44);
    ctx.fillStyle='#e8f0ff';ctx.font='700 10px monospace';ctx.fillText('rm -r /стеллаж',W-162,y+16);ctx.fillText('Разрешить?',W-162,y+30);
    ctx.fillStyle=w.real?'#ff6f8f':'#8a7a66';ctx.fillRect(W-162,y+36,142*Math.max(0,w.t/1.8),3)}
  /* босс */
  const bx=S.bid===5?W/2:S.bid===6?W-70:B.x,by=S.bid===6?S.cam+H*.14:B.y;
  ctx.save();ctx.translate(bx,by);ctx.fillStyle=pal[2];ctx.beginPath();ctx.arc(0,0,22,0,TAU);ctx.fill();ctx.fillStyle=pal[0];ctx.fillRect(-10,-6,6,6);ctx.fillRect(4,-6,6,6);ctx.restore();
  /* герой */
  if(!(p.inv>0&&Math.floor(t*14)%2)){ctx.save();ctx.translate(p.x,p.y+E.PH/2);
    if(!GameSpark.draw(ctx,S,t,'arena',E)){ctx.fillStyle=o.col.tx;ctx.fillRect(-10,-12,20,24)}
    ctx.restore()}
  ctx.restore();
  /* речь, HUD, управление */
  if(S.say){ctx.textAlign='center';ctx.font='600 12px '+(o.font||'sans-serif');const w=Math.min(W-24,ctx.measureText(S.say.txt).width+20);
    ctx.fillStyle='rgba(8,8,10,.85)';ctx.fillRect(W/2-w/2,46,w,24);ctx.fillStyle=o.col.tx;ctx.fillText(S.say.txt,W/2,62)}
  GameArt.arenaHud(ctx,S,W,H,t,{font:o.font,name:GameStory.bosses[S.bid-1].name,frac:B.hp/B.max});
  GameArt.joy(ctx,o.stk?o.stk.ox:62,o.stk?o.stk.oy:H-62,o.ax,!!o.stk);GameArt.jump(ctx,W-62,H-62,o.down);
  if(o.fx)o.fx();
 }
 return{draw};
})();

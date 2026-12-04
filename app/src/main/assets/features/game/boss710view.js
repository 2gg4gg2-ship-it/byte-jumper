/* ===== РИСОВАНИЕ БОССОВ 7–10: только canvas, без логики. Логика — boss710.js.
   7–8: boss678arena.js и boss678art.js (0.24.0, ТД BOSSES_6-8_TD.md). 9–10: как в 0.22.0 (этот файл). */
const GameBoss710View=(()=>{
 const E=GameEngine,TAU=6.2832;
 const PAL={9:['#0a1030','#10306e','#8ec5ff','#ffffff'],10:['#0c0c0c','#202020','#f2f2f2','#ffd44a']};
 /* бои 9 и 10: фон, платформы, трещины, призраки, окна Кернела, сигнал «Замри», силуэт */
 function world910(ctx,S,t,pal){
  const W=S.W,H=S.H;
  if(S.bid===9){ctx.strokeStyle=pal[2];ctx.globalAlpha=.25;for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(i*W/7,0);ctx.lineTo(i*W/7+30,H);ctx.stroke()}ctx.globalAlpha=1}
  if(S.bid===10){ctx.fillStyle=pal[2];ctx.globalAlpha=.06;ctx.beginPath();ctx.arc(W/2,H*.4,W*.6,0,TAU);ctx.fill();ctx.globalAlpha=1}
  for(const q of S.pl){if(q.st==='gone'||q.hidden)continue;const warn=q.st==='warn';
    ctx.fillStyle=q.kind==='seal'?pal[3]:pal[1];ctx.fillRect(q.x,q.y,q.w,8);
    ctx.fillStyle=warn?'#ff6f8f':pal[2];ctx.fillRect(q.x,q.y,q.w,3)}
  if(S.bid===9&&S.cracks)for(const c of S.cracks){ctx.strokeStyle=c.open?'#ff6f8f':pal[2];ctx.beginPath();ctx.moveTo(c.x-12,S.gy);ctx.lineTo(c.x+12,S.gy+8);ctx.stroke()}
  if(S.names)for(const n of S.names){ctx.fillStyle='rgba(242,242,242,.6)';ctx.font='700 10px monospace';ctx.textAlign='center';ctx.fillText('?',n.x,n.y+12)}
  for(const w of S.wins||[]){ctx.fillStyle='#1c1c1f';ctx.fillRect(W-170,w.y,158,44);ctx.strokeStyle=w.real?'#ff6f8f':'#8a7a66';ctx.strokeRect(W-170,w.y,158,44)}
  const bx=W/2,by=S.bid===9?H*.3:H*.22;
  ctx.save();ctx.translate(bx,by);ctx.fillStyle=pal[2];ctx.globalAlpha=S.bid===9&&S.frozen?.6:1;ctx.beginPath();ctx.arc(0,0,22,0,TAU);ctx.fill();ctx.fillStyle=pal[0];ctx.fillRect(-10,-6,6,6);ctx.fillRect(4,-6,6,6);ctx.restore();
  /* сигнал «Замри» */
  if(S.hold){ctx.fillStyle='rgba(255,111,143,'+(.3+.3*Math.sin(t*10))+')';ctx.fillRect(0,0,W,6);ctx.fillStyle='#ffffff';ctx.font='700 12px monospace';ctx.textAlign='center';ctx.fillText('Замри: держи '+Math.round((S.hold.held/1.5)*100)+'%',W/2,40)}
 }
 function draw(ctx,S,o){
  const W=S.W,H=S.H,t=S.t,p=S.p,B=S.boss,h678=S.bid===7||S.bid===8,pal=PAL[S.bid]||PAL[10];
  /* масштаб уже задан game.js (dpr*sc): не сбрасываем, иначе арена рисуется мелко в углу */
  if(h678)GameBoss678Arena.bg(ctx,S,t);
  else{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  const camX=S.bid===8?S.camX:0;
  ctx.save();ctx.translate(-camX,0);
  if(h678){GameBoss678Arena.world(ctx,S,t);GameBoss678Art.items(ctx,S,t);GameBoss678Art.boss(ctx,S,t)}
  else world910(ctx,S,t,pal);
  /* герой */
  if(!(p.inv>0&&Math.floor(t*14)%2)){ctx.save();ctx.translate(p.x,p.y+E.PH/2);if(S.flip>0)ctx.scale(1,-1);
    if(!GameSpark.draw(ctx,S,t,'arena',E)){ctx.fillStyle=o.col.tx;ctx.fillRect(-10,-12,20,24)}
    ctx.restore()}
  ctx.restore();
  /* вспышка при смене фазы */
  if(S.flash>0){ctx.globalAlpha=Math.min(.3,S.flash/0.4*.3);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
  /* речь: для 7–8 под полосой верхней панели (как у 3–6), для 9–10 как раньше */
  if(S.say){const sy=h678?76:46;ctx.textAlign='center';ctx.font='600 12px '+(o.font||'sans-serif');const w=Math.min(W-24,ctx.measureText(S.say.txt).width+20);
    ctx.fillStyle='rgba(8,8,10,.85)';ctx.fillRect(W/2-w/2,sy,w,22);ctx.fillStyle=o.col.tx;ctx.fillText(S.say.txt,W/2,sy+15)}
  if(S.bid===8)GameBoss678Art.hud(ctx,S);
  GameArt.arenaHud(ctx,S,W,H,t,{font:o.font,name:GameStory.bosses[S.bid-1].name,frac:B.hp/B.max});
  GameArt.joy(ctx,o.stk?o.stk.ox:62,o.stk?o.stk.oy:H-62,o.ax,!!o.stk);GameArt.jump(ctx,W-62,H-62,o.down);
  if(o.fx)o.fx();
 }
 return{draw};
})();

/* ===== РИСОВАНИЕ БОССОВ 3–6: только canvas, без логики. Логика — boss36.js.
   3–5: boss345arena.js и boss345art.js (0.23.0). 6: boss678arena.js и boss678art.js (0.24.0).
   Диспетчер, вспышка смены фазы, речь, HUD и управление — общие. */
const GameBoss36View=(()=>{
 const E=GameEngine;
 function draw(ctx,S,o){
  const W=S.W,H=S.H,t=S.t,p=S.p,B=S.boss,b345=S.bid<=5;
  /* масштаб уже задан game.js (dpr*sc): не сбрасываем, иначе арена рисуется мелко в углу */
  if(b345)GameBoss345Arena.bg(ctx,S,t);else GameBoss678Arena.bg(ctx,S,t);
  ctx.save();ctx.translate(0,-S.cam);
  if(b345){GameBoss345Arena.world(ctx,S,t);GameBoss345Art.items(ctx,S,t);GameBoss345Art.boss(ctx,S,t)}
  else{GameBoss678Arena.world(ctx,S,t);GameBoss678Art.items(ctx,S,t);GameBoss678Art.boss(ctx,S,t)}
  /* герой */
  if(!(p.inv>0&&Math.floor(t*14)%2)){ctx.save();ctx.translate(p.x,p.y+E.PH/2);
    if(!GameSpark.draw(ctx,S,t,'arena',E)){ctx.fillStyle=o.col.tx;ctx.fillRect(-10,-12,20,24)}
    ctx.restore()}
  ctx.restore();
  /* вспышка при смене фазы */
  if(S.flash>0){ctx.globalAlpha=Math.min(.3,S.flash/0.4*.3);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
  /* речь, HUD, управление */
  if(S.say){ctx.textAlign='center';ctx.font='600 12px '+(o.font||'sans-serif');const w=Math.min(W-24,ctx.measureText(S.say.txt).width+20);
    ctx.fillStyle='rgba(8,8,10,.85)';ctx.fillRect(W/2-w/2,76,w,22);ctx.fillStyle=o.col.tx;ctx.fillText(S.say.txt,W/2,91)}
  GameArt.arenaHud(ctx,S,W,H,t,{font:o.font,name:GameStory.bosses[S.bid-1].name,frac:B.hp/B.max});
  GameArt.joy(ctx,o.stk?o.stk.ox:62,o.stk?o.stk.oy:H-62,o.ax,!!o.stk);GameArt.jump(ctx,W-62,H-62,o.down);
  if(o.fx)o.fx();
 }
 return{draw};
})();

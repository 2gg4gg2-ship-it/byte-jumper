/* ===== РИСОВАНИЕ БОССОВ 7–10 (0.22.0): только canvas. Логика — boss710.js. */
const GameBoss710View=(()=>{
 const E=GameEngine,TAU=6.2832;
 const PAL={7:['#07070f','#1a1a33','#8a8aff','#4a3aa0'],8:['#05080a','#0e2a18','#3cff7a','#ff9a5a'],9:['#0a1030','#10306e','#8ec5ff','#ffffff'],10:['#0c0c0c','#202020','#f2f2f2','#ffd44a']};
 function draw(ctx,S,o){
  const W=S.W,H=S.H,t=S.t,p=S.p,B=S.boss,pal=PAL[S.bid]||PAL[7];
  /* масштаб уже задан game.js (dpr*sc): не сбрасываем, иначе арена рисуется мелко в углу */
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const camX=S.bid===8?S.camX:0;
  ctx.save();ctx.translate(-camX,0);
  if(S.bid===7){ctx.strokeStyle=pal[3];ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(W/2,H*.5,W*.55,0,TAU);ctx.stroke();ctx.globalAlpha=1}
  if(S.bid===8){ctx.fillStyle=pal[2];ctx.globalAlpha=.08;for(let i=0;i<20;i++)ctx.fillRect(i*W*.17,40+(i%4)*60,W*.12,2);ctx.globalAlpha=1}
  if(S.bid===9){ctx.strokeStyle=pal[2];ctx.globalAlpha=.25;for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(i*W/7,0);ctx.lineTo(i*W/7+30,H);ctx.stroke()}ctx.globalAlpha=1}
  if(S.bid===10){ctx.fillStyle=pal[2];ctx.globalAlpha=.06;ctx.beginPath();ctx.arc(W/2,H*.4,W*.6,0,TAU);ctx.fill();ctx.globalAlpha=1}
  /* платформы */
  for(const q of S.pl){if(q.st==='gone'||q.hidden)continue;const warn=q.st==='warn';
    ctx.fillStyle=q.kind==='seal'?pal[3]:pal[1];ctx.fillRect(q.x,q.y,q.w,8);
    ctx.fillStyle=warn?'#ff6f8f':pal[2];ctx.fillRect(q.x,q.y,q.w,3);
    if(S.bid===8&&q.kind==='w'){ctx.fillStyle=pal[2];ctx.font='700 11px monospace';ctx.textAlign='left';ctx.fillText('слово '+(q.word+1),q.x+4,q.y-4)}}
  /* трещины */
  if(S.bid===9&&S.cracks)for(const c of S.cracks){ctx.strokeStyle=c.open?'#ff6f8f':pal[2];ctx.beginPath();ctx.moveTo(c.x-12,S.gy);ctx.lineTo(c.x+12,S.gy+8);ctx.stroke()}
  /* имена-призраки и байты */
  if(S.names)for(const n of S.names){ctx.fillStyle='rgba(242,242,242,.6)';ctx.font='700 10px monospace';ctx.textAlign='center';ctx.fillText('?',n.x,n.y+12)}
  for(const s of S.sh){if(s.k==='mem'){ctx.fillStyle=s.real?'#7dffa8':'#ff9a5a';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill()}
    else{ctx.fillStyle=pal[2];ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill()}}
  /* тёмные байты (Тень, «Тьма») */
  if(S.dbs)for(const d of S.dbs){if(d.dead)continue;ctx.globalAlpha=S.lit===d.i?1:.25;ctx.fillStyle='#c9b8ff';ctx.fillRect(d.x-9,d.y,18,18);ctx.globalAlpha=1}
  /* эхо и окна */
  if(S.echo&&S.bid===7){ctx.globalAlpha=.4;ctx.fillStyle=pal[3];ctx.fillRect(S.echo.x,S.echo.y,E.PW,E.PH);ctx.globalAlpha=1}
  for(const w of S.wins||[]){ctx.fillStyle='#1c1c1f';ctx.fillRect(W-170,w.y,158,44);ctx.strokeStyle=w.real?'#ff6f8f':'#8a7a66';ctx.strokeRect(W-170,w.y,158,44)}
  /* босс */
  const bx=S.bid===7?W/2:S.bid===8?S.camX+W*.8:S.bid===9?W/2:W/2;
  const by=S.bid===7?H*.25:S.bid===8?H*.16:S.bid===9?H*.3:H*.22;
  ctx.save();ctx.translate(bx,by);ctx.fillStyle=pal[2];ctx.globalAlpha=S.bid===9&&S.frozen?.6:1;ctx.beginPath();ctx.arc(0,0,22,0,TAU);ctx.fill();ctx.fillStyle=pal[0];ctx.fillRect(-10,-6,6,6);ctx.fillRect(4,-6,6,6);ctx.restore();
  /* сигнал «Замри» */
  if(S.hold){ctx.fillStyle='rgba(255,111,143,'+(.3+.3*Math.sin(t*10))+')';ctx.fillRect(0,0,W,6);ctx.fillStyle='#ffffff';ctx.font='700 12px monospace';ctx.textAlign='center';ctx.fillText('Замри: держи '+Math.round((S.hold.held/1.5)*100)+'%',W/2,40)}
  /* герой */
  if(!(p.inv>0&&Math.floor(t*14)%2)){ctx.save();ctx.translate(p.x,p.y+E.PH/2);if(S.flip>0)ctx.scale(1,-1);
    if(!GameSpark.draw(ctx,S,t,'arena',E)){ctx.fillStyle=o.col.tx;ctx.fillRect(-10,-12,20,24)}
    ctx.restore()}
  ctx.restore();
  if(S.say){ctx.textAlign='center';ctx.font='600 12px '+(o.font||'sans-serif');const w=Math.min(W-24,ctx.measureText(S.say.txt).width+20);
    ctx.fillStyle='rgba(8,8,10,.85)';ctx.fillRect(W/2-w/2,46,w,24);ctx.fillStyle=o.col.tx;ctx.fillText(S.say.txt,W/2,62)}
  GameArt.arenaHud(ctx,S,W,H,t,{font:o.font,name:GameStory.bosses[S.bid-1].name,frac:B.hp/B.max});
  GameArt.joy(ctx,o.stk?o.stk.ox:62,o.stk?o.stk.oy:H-62,o.ax,!!o.stk);GameArt.jump(ctx,W-62,H-62,o.down);
  if(o.fx)o.fx();
 }
 return{draw};
})();

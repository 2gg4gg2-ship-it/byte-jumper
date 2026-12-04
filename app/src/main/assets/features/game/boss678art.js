/* ===== СПРАЙТЫ И СНАРЯДЫ БОССОВ 6–8 (0.24.0, ТД docs/design/BOSSES_6-8_TD.md, разделы 1.2–3.2): только canvas, без логики.
   items — предметы мира (окна, бумажные имена, тёмные байты, воспоминания, пакеты, эхо);
   boss — спрайт босса (6: безликий Стиратель с ластиком; 7: Тень; 8: голова-маска и змея из лент);
   hud — счётчик копилки боя 8. Координаты мира; верх спрайтов на y = 166 (ниже полосы имени HUD). */
const GameBoss678Art=(()=>{
 const E=GameEngine,TAU=6.2832;
 const INK='#2b2b2b';

 /* предметы мира */
 function items(ctx,S,t){
  if(S.bid===6){windows(ctx,S);papers(ctx,S,t)}
  else if(S.bid===7){echo(ctx,S);darkBytes(ctx,S)}
  else{echo(ctx,S);mems(ctx,S,t)}
 }
 /* окна «Разрешить?»: одинаковые для настоящих и ложных (без подсказки); слот 0 справа, слот 1 слева */
 function windows(ctx,S){
  for(const w of S.wins){const x=w.k?12:S.W-170,y=S.cam+70;
    ctx.fillStyle='#1c1c1f';ctx.fillRect(x,y,158,44);ctx.strokeStyle='#8a7a66';ctx.strokeRect(x+.5,y+.5,157,43);
    ctx.fillStyle='#e8f0ff';ctx.font='700 10px monospace';ctx.textAlign='left';ctx.fillText('rm -r /стеллаж',x+8,y+16);ctx.fillText('Разрешить?',x+8,y+30);
    ctx.fillStyle='#ff6f8f';ctx.fillRect(x+8,y+36,142*Math.max(0,w.t/1.5),3)}
 }
 /* бумажные имена: сначала метка у края (мигает), потом полёт по полке */
 function papers(ctx,S,t){
  for(const n of S.pap){
    if(n.t>0){const x=n.vx>0?2:S.W-18;ctx.globalAlpha=.5+.5*Math.sin(t*24);ctx.strokeStyle='#e8dcc4';ctx.setLineDash([3,3]);ctx.strokeRect(x,n.y,16,10);ctx.setLineDash([]);ctx.globalAlpha=1;continue}
    ctx.fillStyle='#e8dcc4';ctx.fillRect(n.x-8,n.y,16,10);ctx.fillStyle=INK;ctx.fillRect(n.x-6,n.y+3,12,1);ctx.fillRect(n.x-6,n.y+6,8,1)}
 }
 /* эхо-копия: контур повтора пути; красный, если герой двигался за 0,5 с */
 function echo(ctx,S){
  const e=S.echo;if(!e)return;
  ctx.globalAlpha=e.moved?.5:.25;ctx.strokeStyle=e.moved?'#ff6f8f':'#8a8aff';ctx.lineWidth=1.5;
  ctx.strokeRect(e.x-E.PW/2,e.y,E.PW,E.PH);ctx.globalAlpha=1;ctx.lineWidth=1;
 }
 /* тёмные байты: собираемые в «Тьме» (светятся по очереди) и брошенные Тенью (чёрные шары с фиолетовым ободом) */
 function darkBytes(ctx,S){
  for(const b of S.sh){if(b.k!=='dk')continue;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(b.x,b.y,7,0,TAU);ctx.fill();ctx.strokeStyle='#8a5aff';ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1}
  if(!S.dbs)return;
  for(const d of S.dbs){if(d.dead)continue;ctx.globalAlpha=S.lit===d.i?1:.3;ctx.fillStyle='#c9b8ff';ctx.fillRect(d.x-9,d.y,18,18)}
  ctx.globalAlpha=1;
 }
 /* воспоминания (8): настоящие — ровный зелёный свет; поддельные — оранжевые, мерцают; пакеты «Таймаута» */
 function mems(ctx,S,t){
  for(const m of S.sh){
    if(m.k==='mem'){
      if(m.real){ctx.fillStyle='#7dffa8';ctx.beginPath();ctx.arc(m.x,m.y,9,0,TAU);ctx.fill();ctx.strokeStyle='rgba(125,255,168,.4)';ctx.beginPath();ctx.arc(m.x,m.y,13,0,TAU);ctx.stroke()}
      else{ctx.globalAlpha=.55+.45*Math.sin(t*18+m.x);ctx.fillStyle='#ff9a5a';ctx.beginPath();ctx.arc(m.x,m.y,9,0,TAU);ctx.fill();ctx.globalAlpha=1}}
    else if(m.k==='pk'){ctx.fillStyle='#ff9a5a';ctx.fillRect(m.x-13,m.y,26,12);ctx.fillStyle='#2a0f00';ctx.font='700 8px monospace';ctx.textAlign='center';ctx.fillText('ERR',m.x,m.y+9)}
  }
 }

 /* спрайты: диспетчер по бою */
 function boss(ctx,S,t){
  if(S.bid===6)boss6(ctx,S,t);else if(S.bid===7)boss7(ctx,S,t);else boss8(ctx,S,t);
 }
 /* бой 6: безликая фигура, ластик в руке, табличка «ВЫ УВЕРЕНЫ?» на шее; анкер — верх по x = W-64, y = cam+166 */
 function boss6(ctx,S,t){
  const ph=S.boss.phase;
  ctx.save();ctx.translate(S.W-64,S.cam+166);
  ctx.fillStyle='#e8dcc4';ctx.strokeStyle=INK;ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,22,16,19,0,0,TAU);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-26,46);ctx.lineTo(26,46);ctx.lineTo(22,126);ctx.lineTo(-22,126);ctx.closePath();ctx.fill();ctx.stroke();
  /* фаза 3: красные штампы на торсе мерцают */
  if(ph===3){ctx.fillStyle='#ff3b3b';ctx.globalAlpha=.35+.35*Math.sin(t*9);for(let k=0;k<3;k++)ctx.fillRect(-18+k*14,80,8,8);ctx.globalAlpha=1}
  /* табличка на шее; фаза 3 — мигает красным */
  const red=ph===3&&Math.floor(t*4)%2;
  ctx.fillStyle=red?'#ff3b3b':'#fff7e0';ctx.fillRect(-38,50,76,14);ctx.strokeRect(-38,50,76,14);
  ctx.fillStyle=red?'#fff':INK;ctx.font='700 8px monospace';ctx.textAlign='center';ctx.fillText('ВЫ УВЕРЕНЫ?',0,60);
  /* ластик: фаза 1 у бедра; фаза 2 ходит вверх-вниз и тянет пыль */
  const ey=ph===1?96:96+Math.sin(t*2.4)*18,ex=26;
  if(ph===2){ctx.strokeStyle='rgba(232,220,196,.4)';for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(ex-6-k*5,ey+4+k*6);ctx.lineTo(ex-14-k*5,ey+4+k*6);ctx.stroke()}}
  ctx.fillStyle='#e0607a';ctx.fillRect(ex,ey,34,20);ctx.strokeStyle=INK;ctx.strokeRect(ex,ey,34,20);
  ctx.fillStyle='#4a7ad8';ctx.fillRect(ex+20,ey,8,20);
  ctx.restore();
 }
 /* бой 7: Тень — чёрный силуэт с красными глазами и шлейфом помех; верх по x = W/2, y = 166 */
 function boss7(ctx,S,t){
  const ph=S.boss.phase,L=ph===3?46:30;
  ctx.save();ctx.translate(S.W/2,166);
  ctx.fillStyle='#1a1a33';
  for(let k=0;k<3;k++){ctx.globalAlpha=.4+.3*Math.sin(t*11+k);ctx.fillRect(-18-L+(k*11)%14,6+k*9,L-4,3)}
  ctx.globalAlpha=1;ctx.fillStyle='#000';
  ctx.beginPath();ctx.arc(0,9,9,0,TAU);ctx.fill();ctx.fillRect(-11,18,22,16);
  /* глаза: ровные; перед переворотом (предупреждение) мигают */
  ctx.globalAlpha=S.fw?.4+.6*Math.abs(Math.sin(t*16)):1;ctx.fillStyle='#ff3b3b';
  ctx.beginPath();ctx.arc(-4,8,2.2,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(4,8,2.2,0,TAU);ctx.fill();
  ctx.globalAlpha=1;ctx.restore();
 }
 /* бой 8: маска из страниц с линиями вместо лица и змея из шести лент; голова — x = camX + 0.8W, y = 166 */
 function boss8(ctx,S,t){
  const ph=S.boss.phase,hx=S.camX+S.W*.8,y=166;
  for(let i=0;i<6;i++){
    const sx=hx-30-i*26,sy=y+14+Math.sin(t*3+i*.7)*6;
    ctx.globalAlpha=ph===4?(Math.floor(t*12+i)%2?1:.45):1;
    ctx.fillStyle='#0e2a18';ctx.fillRect(sx-12,sy-7,24,14);ctx.strokeStyle='#3cff7a';ctx.strokeRect(sx-12,sy-7,24,14);
    /* фаза 2: строки «пишутся» — растут; фаза 3: красное вычёркивание */
    const f=ph===2?((t*.8+i*.2)%1):1;
    ctx.fillStyle='#3cff7a';ctx.fillRect(sx-9,sy-2,18*f,2);ctx.fillRect(sx-9,sy+3,12*f,1);
    if(ph===3){ctx.fillStyle='#ff9a5a';ctx.fillRect(sx-12,sy-1+(i%3)-1,24,2)}
    ctx.globalAlpha=1}
  /* маска: фаза 4 — сдвигается */
  const mx=hx-20+(ph===4?Math.sin(t*2)*6:0);
  ctx.fillStyle='#e8f0e8';ctx.fillRect(mx,y-4,40,46);ctx.strokeStyle=INK;ctx.strokeRect(mx,y-4,40,46);
  ctx.fillStyle=INK;[26,18,24,28].forEach((w,k)=>ctx.fillRect(mx+6,y+4+k*9,w,2));
 }

 /* счётчик копилки (настоящие воспоминания): под полосой имени, слева */
 function hud(ctx,S){
  ctx.fillStyle='#e8f0e8';ctx.font='700 10px monospace';ctx.textAlign='left';ctx.fillText('копилка: '+(S.bank||0),10,166);
 }

 return{items,boss,hud};
})();

/* ===== РИСУНКИ БОССОВ (0.7.1): десять тел в одной палитре: серый металл, красное око, белые блики =====
   Только рисование (canvas), без логики и DOM. Вызывается из game.js: GameBossArt.draw(ctx,S,t). Начало координат уже в центре босса.
   Хитбоксов у тел нет: боссов не бьют, их «исправляют» ключами, поэтому внешний вид свободный. */
const GameBossArt=(()=>{
 const TAU=6.2832,RED='#e0262b',W='#f1f2f4';
 /* объёмный блок: тело, светлая грань сверху, тёмная снизу, контур */
 function box(ctx,x,y,w,h,base,top){
  ctx.fillStyle=base;ctx.fillRect(x,y,w,h);ctx.fillStyle=top||'rgba(255,255,255,.2)';ctx.fillRect(x,y,w,Math.max(2,h*.08));ctx.fillRect(x,y,2,h);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x,y+h-Math.max(2,h*.08),w,Math.max(2,h*.08));ctx.fillRect(x+w-2,y,2,h);
  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1)}
 const grad=(ctx,y0,y1,a,b)=>{const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 function glow(ctx,x,y,r,c,a){GameArt.glowDot(ctx,x,y,r,c.indexOf('224')>0?'#e0262b':'#f1f2f4',a)}
 const eyeGlow=(ctx,x,y,r,eye)=>glow(ctx,x,y,r,eye===RED?'rgba(224,38,43,1)':'rgba(241,242,244,1)',.5);
 function slit(ctx,x,y,w,h,eye){ctx.fillStyle='#050506';ctx.fillRect(x-w-3,y-3,w*2+6,h+6);eyeGlow(ctx,x,y+h/2,26,eye);ctx.fillStyle=eye;ctx.fillRect(x-w/2,y,w,h)}
 /* --- 0.20.5: боссы 1–3 рисуются в палитре своей главы: K = GameChapter.kit (1 металл, 2 фиолетовый, 3 бирюзовый) --- */
 const metalG=(c,K,y0,y1)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,K.light);g.addColorStop(.55,K.mid);g.addColorStop(1,K.dark);return g};
 function eyeSlit(ctx,K,x,y,w,h,conf){/* око-щель со свечением: цвет главы, белое, когда босс сбит с толку */
  const c=conf?W:K.red;GameArt.glowDot(ctx,x,y,Math.max(w,h)*2.2,c,.5);ctx.fillStyle=c;ctx.fillRect(x-w/2,y-h/2,w,h)}
 /* Потерянный Страж (глава 1): ржавая арка-дверь на двух шарнирных ногах; на груди пустая рамка, в которую вставляют путь; папки на нитях */
 function arch(ctx,K,t,st,conf){
  const bob=Math.sin(t*2.2)*1.6,tilt=Math.sin(t*1.3)*.04;
  ctx.lineCap='round';
  for(let s=-1;s<=1;s+=2){const k=Math.sin(t*3+(s>0?0:Math.PI)),x=s*15,kx=x+s*2+k*2,fx=x+s*4+k*4;
   ctx.beginPath();ctx.moveTo(x,30+bob);ctx.lineTo(kx,44+bob);ctx.lineTo(fx,56);
   ctx.strokeStyle=K.ink;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=K.mid;ctx.lineWidth=4;ctx.stroke();
   ctx.fillStyle=K.dark;ctx.fillRect(fx-7,54,14,5)}
  ctx.lineCap='butt';
  ctx.save();ctx.translate(0,bob);ctx.rotate(tilt);
  const frame=()=>{ctx.beginPath();ctx.moveTo(-34,38);ctx.lineTo(-34,-14);ctx.arc(0,-14,34,Math.PI,0);ctx.lineTo(34,38);ctx.closePath()};
  frame();ctx.fillStyle=metalG(ctx,K,-48,38);ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.arc(0,-14,30,Math.PI,0);ctx.strokeStyle=K.hi;ctx.globalAlpha=.45;ctx.lineWidth=1.2;ctx.stroke();ctx.globalAlpha=1;
  for(let i=0;i<=6;i++){const a=Math.PI-i*Math.PI/6;ctx.fillStyle=K.light;ctx.beginPath();ctx.arc(Math.cos(a)*27,-14+Math.sin(a)*27,1.6,0,TAU);ctx.fill()}
  ctx.fillStyle=K.ink;ctx.fillRect(-37,-4,5,11);ctx.fillRect(-37,20,5,11);ctx.fillStyle=K.light;ctx.fillRect(-37,-4,5,2);ctx.fillRect(-37,20,5,2);
  const door=()=>{ctx.beginPath();ctx.moveTo(-22,20);ctx.lineTo(-22,-12);ctx.arc(0,-12,22,Math.PI,0);ctx.lineTo(22,20);ctx.closePath()};
  door();ctx.fillStyle='#07090b';ctx.fill();
  ctx.save();door();ctx.clip();ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(-22+((t*18)%44),-40,6,90);ctx.restore();
  ctx.strokeStyle=K.dark;ctx.lineWidth=2;door();ctx.stroke();
  eyeSlit(ctx,K,0,-22,5,20,conf);
  /* грудь: пустая рамка-табличка; состояние рамки приходит из boss12 (S.fr): open — вставлен путь */
  const on=st==='open',hot=st==='warn'&&Math.sin(t*24)>0;
  ctx.fillStyle='#0b0c0f';ctx.fillRect(-24,23,48,13);
  ctx.setLineDash([3,2]);ctx.strokeStyle=on?K.hi:hot?K.red:K.light;ctx.lineWidth=2;ctx.strokeRect(-24,23,48,13);ctx.setLineDash([]);
  ctx.fillStyle=on?K.hi:'rgba(241,242,244,.6)';ctx.font='700 10px monospace';ctx.textAlign='center';
  ctx.fillText(on?'/home/':(Math.sin(t*4)>0?'/_':'/'),0,33);
  /* папки-таблички на нитях: потерянные файлы, которые Страж ищет */
  for(let i=0;i<3;i++){const a=t*.9+i*2.1,x=Math.cos(a)*(44+i*3),y=-44-i*10+Math.sin(a*1.3)*4;
   ctx.strokeStyle='rgba(241,242,244,.22)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,-40+i*2);ctx.lineTo(x,y-7);ctx.stroke();
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(a)*.22);
   ctx.fillStyle=K.dark;ctx.fillRect(-8,-9,8,3);ctx.fillStyle=metalG(ctx,K,-9,8);ctx.fillRect(-8,-6,16,14);
   ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(-8,-6,16,14);ctx.fillStyle=K.red;ctx.fillRect(-4,0,8,2);ctx.restore()}
  ctx.restore();
  /* пыль с ног */
  for(let i=0;i<7;i++){const k=(t*1.4+i*.31)%1;ctx.fillStyle='rgba(241,242,244,'+(.7*(1-k)).toFixed(2)+')';ctx.fillRect(-30+i*10+Math.sin(i*5)*6,44+k*46,3,3)}
 }
 /* Колосс Переполнения (глава 2, фиолетовая): гора вложенных окон; вместо лица окно «Подождите» с полосой загрузки; переполнение сыплется снизу */
 function stack(ctx,K,t,conf){
  for(let i=0;i<5;i++){const w=82-i*8,x=-w/2,y=-46+i*17;
   ctx.fillStyle=i%2?K.mid:K.dark;ctx.fillRect(x,y,w,15);
   ctx.fillStyle=K.acc;ctx.globalAlpha=.9;ctx.fillRect(x,y,w,4);ctx.globalAlpha=1;
   ctx.fillStyle=K.ink;ctx.fillRect(x+w-9,y+1,2,2);ctx.fillRect(x+w-6,y+1,2,2);ctx.fillRect(x+w-3,y+1,2,2);
   ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x+4,y+7,w-14,1);ctx.fillRect(x+4,y+10,w-24,1);
   ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,14)}
  const fx=-22,fy=-8,fw=44,fh=30,pct=Math.floor((t*9)%100),bar=fw-10;
  ctx.fillStyle='#050608';ctx.fillRect(fx,fy,fw,fh);
  ctx.fillStyle=K.acc;ctx.fillRect(fx,fy,fw,4);
  ctx.strokeStyle=K.light;ctx.lineWidth=1;ctx.strokeRect(fx+.5,fy+.5,fw-1,fh-1);
  ctx.fillStyle=K.hi;ctx.font='600 6px monospace';ctx.textAlign='left';ctx.fillText(conf?'???':'Подождите',fx+3,fy+12);
  ctx.fillStyle='#14161c';ctx.fillRect(fx+5,fy+16,bar,5);
  ctx.fillStyle=conf?K.hi:K.acc;ctx.fillRect(fx+5,fy+16,bar*pct/100,5);
  ctx.fillStyle=K.red;ctx.textAlign='right';ctx.fillText(pct+'%',fx+fw-3,fy+fh-3);
  for(let s=-1;s<=1;s+=2)for(let j=0;j<3;j++){const y=-2+j*14+Math.sin(t*2+j+s)*1.5;
   ctx.save();ctx.translate(s*50,y);ctx.rotate(s*.12);ctx.fillStyle=j%2?K.mid:K.dark;ctx.fillRect(-7,-6,14,12);
   ctx.strokeStyle=K.ink;ctx.lineWidth=1;ctx.strokeRect(-7,-6,14,12);ctx.fillStyle=K.acc;ctx.fillRect(-5,-4,10,2);ctx.restore()}
  for(let i=0;i<6;i++){const k=(t*.8+i*.17)%1;ctx.fillStyle='rgba(165,148,255,'+(.7*(1-k)).toFixed(2)+')';ctx.fillRect(-30+i*12,40+k*46,6,6)}
 }
 /* Хозяин Устаревшего Кэша (глава 3, бирюзовая): высокий силуэт из стекла и миниатюр старых кадров; лицо — застывший кадр */
 function glass(ctx,K,t,conf){
  const body=()=>{ctx.beginPath();ctx.moveTo(-24,-42);ctx.lineTo(24,-42);ctx.lineTo(31,50);ctx.lineTo(-31,50);ctx.closePath()};
  ctx.save();ctx.globalAlpha=.2;ctx.translate(-9+Math.sin(t*2)*2,4);body();ctx.fillStyle=K.acc;ctx.fill();ctx.restore();
  const g=ctx.createLinearGradient(0,-42,0,50);g.addColorStop(0,K.dark);g.addColorStop(1,K.deep);
  body();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=K.ink;ctx.lineWidth=2;ctx.stroke();
  for(let r=0;r<6;r++)for(let c=0;c<2;c++){const x=-20+c*22,y=-36+r*14,fresh=(r*2+c+Math.floor(t*.8))%3!==1;
   ctx.fillStyle=fresh?K.mid:'#2a3034';ctx.fillRect(x,y,18,11);
   ctx.globalAlpha=(fresh?.35:.16)+.14*Math.sin(t*3+r*2+c);ctx.fillStyle=fresh?K.hi:'#9aa3a8';ctx.fillRect(x+2,y+2,14,2);ctx.fillRect(x+2,y+6,9,1);ctx.globalAlpha=1;
   if(!fresh){ctx.strokeStyle='rgba(241,242,244,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+3,y+10);ctx.lineTo(x+9,y+4);ctx.lineTo(x+15,y+8);ctx.stroke()}}
  ctx.fillStyle='#03080b';ctx.fillRect(-14,-36,28,20);ctx.strokeStyle=K.acc;ctx.lineWidth=1;ctx.strokeRect(-14.5,-35.5,28,20);
  ctx.fillStyle=K.acc;ctx.fillRect(-7,-31,3,10);ctx.fillRect(4,-31,3,10);
  ctx.fillStyle=conf?W:K.red;ctx.fillRect(-14,-26+Math.sin(t*6)*6,28,1.5);
  GameArt.glowDot(ctx,0,-26,14,K.red,.25);
  ctx.strokeStyle=K.acc;ctx.globalAlpha=.4;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-8,8);ctx.lineTo(4,18);ctx.lineTo(-3,30);ctx.lineTo(9,46);ctx.moveTo(12,-6);ctx.lineTo(19,5);ctx.lineTo(14,16);ctx.stroke();ctx.globalAlpha=1;
 }
 function draw(ctx,S,t){
  const B=S.boss,id=S.bid,eye=B.conf?W:RED;
  if(id<=3){/* 0.20.5: боссы 1–3 в палитре своей главы */
   const K=GameChapter.kit({i:(id-1)*10}),st=S.fr?S.fr.st:'wait';
   if(id===1)arch(ctx,K,t,st,B.conf);
   else if(id===2)stack(ctx,K,t,B.conf);
   else glass(ctx,K,t,B.conf)}
  else if(id===5){/* Монарх Лимита: трон с короной-счётчиком, на лице табло «429» */
   box(ctx,-32,-6,64,56,grad(ctx,-6,50,'#3b3c42','#16161a'));box(ctx,-38,-4,8,54,'#2b2c31');box(ctx,30,-4,8,54,'#2b2c31');
   ctx.fillStyle='#d9dce0';ctx.beginPath();ctx.moveTo(-26,-8);ctx.lineTo(-26,-32);ctx.lineTo(-13,-17);ctx.lineTo(0,-38);ctx.lineTo(13,-17);ctx.lineTo(26,-32);ctx.lineTo(26,-8);ctx.closePath();ctx.fill();
   ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-26,-14,52,6);ctx.fillStyle='#050506';ctx.fillRect(-21,8,42,24);eyeGlow(ctx,0,20,30,eye);ctx.fillStyle=eye;ctx.font='700 15px monospace';ctx.textAlign='center';ctx.fillText('429',0,26)}
  else if(id===6){/* Стиратель Реестра: терминал с красной шапкой и табличкой «ВЫ УВЕРЕНЫ?» */
   box(ctx,-38,-28,76,66,'#26272b');ctx.fillStyle=RED;ctx.fillRect(-38,-28,76,11);ctx.fillStyle='#fff';ctx.fillRect(-34,-24,4,4);ctx.fillRect(-28,-24,4,4);
   ctx.fillStyle='#050506';ctx.fillRect(-32,-13,64,46);ctx.fillStyle=eye;ctx.font='700 11px monospace';ctx.textAlign='center';ctx.fillText('rm -r',0,4);ctx.fillText('/*',0,19);ctx.fillRect(-4+Math.sin(t*4)*14,26,8,3);
   ctx.save();ctx.translate(44,6);ctx.rotate(-.35+Math.sin(t*2)*.1);box(ctx,-6,-4,14,26,'#d9dce0','rgba(255,255,255,.5)');ctx.fillStyle=RED;ctx.fillRect(-6,-4,14,6);ctx.restore()}
  else if(id===7){/* Тень: чёрная копия Кенотафа с красными глазами и шлейфом помех */
   for(let i=3;i>0;i--){ctx.globalAlpha=.12*i/3;ctx.fillStyle='#0b0b0d';ctx.beginPath();ctx.ellipse(-i*5,2,26,24,0,0,TAU);ctx.fill()}ctx.globalAlpha=1;
   ctx.fillStyle='#000';ctx.strokeStyle='rgba(184,186,192,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,28,26,0,0,TAU);ctx.fill();ctx.stroke();
   ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(-6,-24);ctx.lineTo(4,-40);ctx.lineTo(12,-22);ctx.closePath();ctx.fill();ctx.stroke();
   eyeGlow(ctx,0,-4,34,RED);ctx.fillStyle=RED;ctx.beginPath();ctx.ellipse(-9,-4,3.5,7,0,0,TAU);ctx.ellipse(9,-4,3.5,7,0,0,TAU);ctx.fill();
   if(Math.sin(t*9)>.75){ctx.fillStyle='rgba(241,242,244,.5)';ctx.fillRect(-30,Math.sin(t*3)*14,60,2)}}
  else if(id===8){/* Летописец Забвения: змея из лент памяти и маска из страниц */
   ctx.strokeStyle='#3b3c42';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=12;i++){const a=i/12*3.2-1.2,x=Math.sin(i*.8+t*2)*8-i*4+20,y=i*5-6;ctx[i?'lineTo':'moveTo'](x,y+30)}ctx.stroke();ctx.lineCap='butt';
   box(ctx,-26,-34,52,64,'#d0d2d7','rgba(255,255,255,.6)');ctx.fillStyle='rgba(0,0,0,.35)';for(let i=0;i<5;i++)ctx.fillRect(-19,-26+i*8,38-(i%2)*10,2);
   ctx.fillStyle='#050506';ctx.fillRect(-17,-12,34,16);slit(ctx,0,-9,14,4,eye);
   ctx.fillStyle='rgba(138,140,147,.8)';ctx.font='600 8px monospace';ctx.textAlign='center';ctx.fillText('0x'+((t*9|0)%256).toString(16).toUpperCase(),0,24)}
  else if(id===9){/* Страж Тишины: треснувшая сфера из осколков кадров */
   const hp=Math.max(0,B.hp||0),n=Math.floor((100-hp)/12);
   const g=ctx.createRadialGradient(-8,-10,4,0,0,32);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#7b7e86');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,30,0,TAU);ctx.fill();
   ctx.strokeStyle='#050506';ctx.lineWidth=2;for(let i=0;i<n;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(i*2.1)*30,Math.sin(i*2.1)*30);ctx.stroke()}
   ctx.fillStyle='#050506';ctx.fillRect(-12,-8,24,10);slit(ctx,0,-6,16,4,eye);
   for(let i=0;i<5;i++){const a=t*.6+i*1.26;ctx.save();ctx.translate(Math.cos(a)*44,Math.sin(a)*34);ctx.rotate(a*2);ctx.fillStyle='rgba(184,186,192,.8)';ctx.fillRect(-4,-3,8,6);ctx.restore()}}
  else if(id===10){/* Кернел: плащ из кода, лицо из логов, десять Печатей по кругу гаснут */
   ctx.fillStyle=grad(ctx,-32,52,'#2b2c31','#08080a');ctx.beginPath();ctx.moveTo(-14,-30);ctx.lineTo(14,-30);ctx.lineTo(26,52);ctx.lineTo(-26,52);ctx.closePath();ctx.fill();
   ctx.fillStyle='rgba(241,242,244,.22)';ctx.font='600 7px monospace';ctx.textAlign='center';for(let i=0;i<7;i++)ctx.fillText(((i*37+(t*6|0))%2)?'01':'10',(i%2?-6:6),-8+i*8);
   ctx.fillStyle='#050506';ctx.fillRect(-14,-34,28,22);ctx.strokeStyle='rgba(184,186,192,.6)';ctx.lineWidth=1;ctx.strokeRect(-14,-34,28,22);
   eyeGlow(ctx,0,-24,26,RED);ctx.fillStyle=RED;ctx.fillRect(-9,-26,5,5);ctx.fillRect(4,-26,5,5);
   const lit=Math.ceil(B.hp/10);for(let i=0;i<10;i++){const a=i*.628+t*.3;ctx.fillStyle=i<lit?W:'#2b2c31';ctx.beginPath();ctx.arc(Math.cos(a)*58,Math.sin(a)*40,4,0,TAU);ctx.fill()}}
  else{/* Пакетный Шторм: медуза из кабелей, в центре индикатор «…» */
   ctx.fillStyle=grad(ctx,-36,6,'#5a5c63','#26272b');ctx.beginPath();ctx.arc(0,0,36,Math.PI,0);ctx.fill();ctx.fillRect(-36,0,72,6);
   ctx.strokeStyle='rgba(184,186,192,.85)';ctx.lineWidth=3;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*10,6);ctx.quadraticCurveTo(i*10+Math.sin(t*3+i)*9,26,i*10+Math.sin(t*2+i)*6,44);ctx.stroke()}
   ctx.globalAlpha=Math.sin(t*6)>0?1:.3;eyeGlow(ctx,0,-8,24,eye);ctx.fillStyle=eye;ctx.beginPath();ctx.arc(0,-8,7,0,TAU);ctx.fill();ctx.globalAlpha=1}
  if(B.conf&&id===1){ctx.fillStyle=W;ctx.font='700 10px monospace';ctx.textAlign='center';ctx.fillText('404',0,-52)}}
 return{draw}})();

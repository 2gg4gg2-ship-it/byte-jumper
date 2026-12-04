/* ===== БОССЫ 3–6 (0.23.0: боссы 3–5 пересобраны по docs/design/BOSSES_3-5_TD.md) =====
   3 «Stale» — ярусы устаревают; фаза 1: 1 зона, фаза 2: 2 зоны и копии героя, фаза 3: обмен свежая↔устаревшая. Победа: 5 байтов.
   4 «Таймаут» — конвейер: рельсы разворачиваются; вагонетки; ACK к центру; фаза 2: лаг-колонны; фаза 3: обрыв рельса и серии «Повтор». Победа: 9 ACK.
   5 «429» — весы: монеты снимают токены; стены-тарифы; ключи под шестерёнкой. Победа: 9 ключей.
   6 «Красная Команда» — стеллаж: 8 рядов, ряды стираются; окна «Разрешить?» — отклонить настоящие. Победа: 9 отклонений.
   Логика без DOM. Рисование — boss36view.js (диспетчер), boss345arena.js и boss345art.js (3–5). Вызывается из arena.js (create/step/layout/reject). */
const GameBoss36=(()=>{
 const E=GameEngine,SPD=170,TAU=6.2832;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const over=(p,x,y,w,h)=>Math.abs(p.x-x)<(E.PW+w)/2&&p.y<y+h&&p.y+E.PH>y;
 function rng(a){a|=0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const NEED={3:5,4:9,5:9,6:9};
 const PH_AT={3:[2,4],4:[3,6],5:[3,6],6:[3,6]};          /* фаза 1 при n<a, фаза 2 при n<b, иначе фаза 3 */
 const BOSS_Y={3:.26,4:.26,5:.26,6:.26};              /* верх спрайта: ниже полосы имени HUD (y 124–154) */
 const T0={3:[9,3,6,0],4:[8,2.4,4.5,9],5:[1.4,4,5,0],6:[0,3.2,0,0]};   /* стартовые таймеры: a,b,c,d */
 const COIN={1:1.4,2:1.0,3:0.7};
 function say(S,txt,ttl){S.say={txt,ttl:ttl||2.5}}
 function phaseOf(S){const a=PH_AT[S.bid];if(!a)return 1;const n=S.boss.n||0;return n<a[0]?1:n<a[1]?2:3}

 /* ---------- каркас каждой арены: геометрия и правила ---------- */
 function layout(S,W,H){
  S.W=W;S.H=H;const gy=H*.84;S.gy=gy;
  if(S.bid===3){S.WH=H;S.pl=[
    {x:0,y:gy,w:W*.46,floor:1,kind:'f'},{x:W*.54,y:gy,w:W*.46,floor:1,kind:'f'},
    {x:W*.33,y:gy-120,w:W*.34,kind:'f'},{x:W*.04,y:gy-220,w:W*.22,kind:'f'},{x:W*.74,y:gy-220,w:W*.22,kind:'f'}];}
  else if(S.bid===4){S.WH=H;S.pl=[
    {x:0,y:gy,w:W*.36,dir:1,base:0,floor:1,kind:'r'},{x:W*.3,y:gy-110,w:W*.36,dir:-1,base:W*.3,kind:'r'},{x:W*.1,y:gy-220,w:W*.36,dir:1,base:W*.1,kind:'r'}];}
  else if(S.bid===5){S.WH=H;S.gearY=gy-200;S.pl=[
    {x:0,y:gy,w:W*.42,pan:-1,base:gy,kind:'p'},{x:W*.58,y:gy,w:W*.42,pan:1,base:gy,kind:'p'},
    {x:W*.42,y:gy,w:W*.16,floor:1,kind:'c'}];}
  else {S.WH=H*2.4;const rows=[];for(let i=0;i<8;i++){const y=S.WH-70-i*(S.WH-160)/7;rows.push({x:i%2?W*.36:0,y,w:W*.64,row:i,kind:'row',st:'ok',t:0,floor:i===0?1:0})}S.pl=rows;}
  for(const q of S.pl){if(q.st===undefined)q.st='ok';q.t=q.t||0}
  S.cam=clamp(S.cam||0,0,Math.max(0,S.WH-H));
  S.p.x=clamp(S.p.x,E.PW/2,W-E.PW/2);
 }

 function create(o){
  const W=o.W,H=o.H,T=T0[o.id]||T0[6];
  const S={bid:o.id,arena:true,b36:true,mode:'boss',W,H,WH:H,cam:0,rnd:rng(o.seed||7),t:0,over:null,ev:[],score:0,bytes:0,combo:0,
   hearts:3,maxHearts:3,lost:0,boss:{hp:100,max:100,phase:1,x:W/2,y:H*(BOSS_Y[o.id]||.2),n:0},
   p:{x:W*.5,y:0,vx:0,vy:0,on:false,hold:0,buf:0,coy:0,inv:0,stand:null,lastG:0},
   sh:[],tel:[],say:null,hist:[],slow:0,wins:[],pap:[],laser:null,btn:null,carry:0,coins:[],keys:[],acks:[],walls:[],grey:[],lagZ:[],
   tick:{a:T[0],b:T[1],c:T[2],d:T[3],e:0},bal:0,tilt:0,tok:100,lim:0,flash:0,beltWarn:0,ser:{k:1,left:0,t:5},rej:0,n:0};
  layout(S,W,H);
  const start=S.pl[0];S.p.x=clamp(start.x+start.w/2,E.PW/2,W-E.PW/2);S.p.y=start.y-E.PH;S.p.on=true;S.p.stand=start;S.p.lastG=S.p.y;
  if(S.bid===3)say(S,'Старое тоже можно обновить.',3);
  if(S.bid===4)say(S,'Кто… отвечает?',3);
  if(S.bid===5)say(S,'Будь моим ключом, получишь всё.',3);
  if(S.bid===6)say(S,'Забыть — милосердие.',3);
  return S;
 }

 /* прогресс боя: одна «исправленная» единица (байт, ACK, ключ, отклонённое окно); фаза меняется по n/NEED */
 function progress(S){
  if(S.over)return;
  const B=S.boss;B.n=(B.n||0)+1;
  B.hp=Math.max(0,100-B.n*100/NEED[S.bid]);
  S.score+=200;S.ev.push('fix');
  if(B.n>=NEED[S.bid]){S.over='win';S.score+=1000;S.ev.push('win');say(S,S.bid===3?'Старое тоже можно обновить.':S.bid===4?'Продолжай.':S.bid===5?'Я не владел. Я только считал.':'Теперь я пишу.',4);return}
  const ph=phaseOf(S);
  if(ph!==B.phase){B.phase=ph;S.flash=0.4;S.ev.push('phase');onPhase(S,ph)}
 }
 /* вход в фазу: что меняется в арене сразу */
 function onPhase(S,ph){
  if(S.bid===3&&ph===2)S.tick.c=2;                       /* первая копия героя через 2 с */
  if(S.bid===3&&ph===3){const led=S.pl.filter(q=>!q.floor);const keep=led[Math.floor(S.rnd()*led.length)];
    for(const q of led){q.kind=q===keep?'f':'s';q.to=0}}  /* один ярус свежий, два устаревших (~40%) */
  if(S.bid===4&&ph===3)S.tick.e=3;                       /* первый обрыв через 3 с */
  if(S.bid===5&&ph===2)S.tick.e=2;                       /* первая стена-тариф через 2 с */
  if(S.bid===6&&ph===2)S.tick.c=1.5;                     /* первое бумажное имя через 1,5 с */
  if(S.bid===6&&ph===3)S.tick.d=3;                       /* первый лазер через 3 с */
 }
 function hit(S){const p=S.p;if(p.inv>0||S.over)return;S.hearts--;S.lost++;p.inv=1.3;S.combo=0;S.ev.push('hit');if(S.hearts<=0){S.over='dead';S.ev.push('die')}}
 function fall(S){
  const p=S.p;hit(S);if(S.over)return;p.inv=1.8;
  let best=null,bd=1e9;
  for(const q of S.pl){if(q.st==='gone'||q.dead)continue;const d=Math.abs(q.x+q.w/2-p.x)+Math.abs(q.y-p.y)*1.5;if(d<bd){bd=d;best=q}}
  if(!best)best=S.pl[0];
  p.x=clamp(best.x+best.w/2,E.PW/2,S.W-E.PW/2);p.y=best.y-E.PH;p.vy=0;p.on=true;p.stand=best;p.lastG=p.y;
  if(S.bid===4)S.carry=0;                                 /* босс 4: ACK теряется при падении; ключи босса 5 остаются */
  S.ev.push('fall');
 }

 /* движение героя: как у боссов 1–2, плюс скольжение по весам и ленте конвейера, замедление (S.slow — доля) */
 function movePlayer(S,dt,inp){
  const p=S.p,PW=E.PW,PH=E.PH;
  let belt=0,slide=0;
  if(p.on&&p.stand){
   if(p.stand.kind==='r')belt=p.stand.dir*75;
   if(p.stand.kind==='p')slide=-S.tilt*150*(inp.down?0.25:1);
  }
  const sp=SPD*(1-(S.slow||0));
  p.vx=(inp.ax||0)*sp;
  p.x=clamp(p.x+(p.vx+belt+slide)*dt,PW/2,S.W-PW/2);
  if(inp.pressed)p.buf=E.JUMP_BUF;
  p.coy=p.on?E.COYOTE:p.coy-dt;p.buf-=dt;
  if(p.buf>0&&p.coy>0){p.vy=-E.JV;p.on=false;p.stand=null;p.coy=0;p.buf=0;p.hold=E.HMAX;S.ev.push('jump')}
  let g=E.G;if(inp.down&&p.vy<0&&p.hold>0){g=E.G*E.gMul(p.hold);p.hold-=dt}else if(!inp.down)p.hold=0;
  const pb=p.y+PH,air=!p.on;p.vy+=g*dt;p.y+=p.vy*dt;let on=false;
  if(p.vy>=0)for(const q of S.pl){if(q.st==='gone'||q.dead)continue;
    const qy=platY(S,q);
    if(pb<=qy+3&&p.y+PH>=qy&&p.x+PW/2>q.x&&p.x-PW/2<q.x+q.w){p.y=qy-PH;p.vy=0;on=true;p.stand=q;break}}
  p.on=on;p.inv=Math.max(0,p.inv-dt);if(on)p.lastG=p.y;
  if(!on&&p.y-p.lastG>160)fall(S);
  if(p.y>S.WH+30)fall(S);
 }
 /* текущая высота платформы: чаши весов наклоняются, остальное стоит */
 function platY(S,q){
  if(q.kind==='p'){const cx=q.x+q.w/2;return q.base+Math.tan(S.tilt)*(cx-S.W/2)}
  return q.y;
 }

 /* ---------- Босс 3: зеркальный зал ---------- */
 function warn(q,to){q.st='warn';q.t=1.0;q.to=to}
 function step3(S,dt,inp){
  const p=S.p,ph=S.boss.phase;
  S.cam=0;
  /* инвалидация кэша раз в 9 с: фаза 1 — 1 зона, фаза 2 — 2 зоны; фаза 3 — обмен свежая↔устаревшая */
  S.tick.a-=dt;
  if(S.tick.a<=0){S.tick.a=9;
    const ok=S.pl.filter(q=>!q.floor&&q.st==='ok');
    if(ph<3){const cand=ok.filter(q=>q.kind==='f');
      for(let k=0;k<(ph===1?1:2)&&cand.length;k++)warn(cand.splice(Math.floor(S.rnd()*cand.length),1)[0],'s')}
    else{const fr=ok.filter(q=>q.kind==='f'),st=ok.filter(q=>q.kind==='s');
      if(fr.length&&st.length){warn(fr[Math.floor(S.rnd()*fr.length)],'s');warn(st[Math.floor(S.rnd()*st.length)],'f')}}
    S.ev.push('warn')}
  for(const q of S.pl){if(q.floor)continue;
    if(q.st==='warn'){q.t-=dt;if(q.t<=0){q.st='ok';if(q.to){q.kind=q.to;q.to=0}}}
    else if(q.st==='gone'){q.t-=dt;if(q.t<=0){q.st='ok';q.kind='f';q.stand=0}}
    else if(q.kind==='s'){if(p.on&&p.stand===q){q.stand=(q.stand||0)+dt;if(q.stand>=0.4){q.st='gone';q.t=2.5;q.stand=0;S.ev.push('warn')}}else q.stand=0}
  }
  /* свежие байты: каждые 3 с на случайной свежей платформе, живут 6 с */
  S.tick.b-=dt;
  if(S.tick.b<=0){S.tick.b=3;const fr=S.pl.filter(q=>!q.floor&&q.st==='ok'&&q.kind==='f');
    if(fr.length){const q=fr[Math.floor(S.rnd()*fr.length)];S.keys.push({x:q.x+q.w/2,y:platY(S,q)-18,t:6,kind:'byte'})}}
  /* копия героя с задержкой 3 с: с фазы 2, каждые 6 с; касание = удар */
  S.hist.push({t:S.t,x:p.x,y:p.y});while(S.hist.length&&S.t-S.hist[0].t>3.2)S.hist.shift();
  if(ph>=2){S.tick.c-=dt;if(S.tick.c<=0){S.tick.c=6;S.tel.push({k:'echo',t:0.9,hit:0})}}
  for(const a of S.tel){a.t-=dt;const h=S.hist.length?S.hist[0]:null;if(h){a.x=h.x;a.y=h.y}
    if(!a.hit&&a.t<=0&&h&&!S.over&&over(p,h.x,h.y,E.PW,E.PH)){hit(S);a.hit=1}}
  S.tel=S.tel.filter(a=>a.t>-0.4);
  for(const k of S.keys){k.t-=dt;if(k.t<=0)k.dead=1;if(!k.dead&&over(p,k.x-5,k.y,10,18)){k.dead=1;S.bytes+=16;progress(S)}}
  S.keys=S.keys.filter(k=>!k.dead);
  movePlayer(S,dt,inp);
 }

 /* ---------- Босс 4: конвейер ---------- */
 function cart(S){const rs=S.pl.filter(q=>q.kind==='r'&&q.st!=='gone');if(!rs.length)return;
  const r=rs[Math.floor(S.rnd()*rs.length)];S.sh.push({x:r.dir>0?-20:S.W+20,y:r.y-14,vx:r.dir*150,r:12})}
 /* серии «Повтор №k»: k вагонеток с интервалом 1,6 с, пауза 5 с; номер растёт до 7 (фаза 2+) */
 function series(S,dt){const R=S.ser;
  if(R.left>0){R.t-=dt;if(R.t<=0){cart(S);R.left--;R.t=1.6;if(R.left===0){R.k=Math.min(7,R.k+1);R.t=5}}}
  else{R.t-=dt;if(R.t<=0){R.left=R.k;R.t=0}}}
 function step4(S,dt,inp){
  const W=S.W,p=S.p,ph=S.boss.phase;
  /* разворот рельсов раз в 8 с: за 0,8 с мигают, потом разворот */
  S.tick.a-=dt;
  if(S.tick.a<=0.8&&!S.beltWarn){S.beltWarn=1;S.ev.push('warn')}
  if(S.tick.a<=0){S.tick.a=8;S.beltWarn=0;for(const q of S.pl)if(q.kind==='r')q.dir=-q.dir}
  for(const q of S.pl){if(q.kind!=='r')continue;q.x+=q.dir*60*dt;if(q.x>W)q.x-=W+q.w;if(q.x+q.w<0)q.x+=W+q.w}
  /* фаза 3 — «Обрыв»: раз в 7 с один рельс (не пол) мигает 0,8 с и пропадает на 2,5 с */
  if(ph>=3){S.tick.e-=dt;if(S.tick.e<=0){S.tick.e=7;const rs=S.pl.filter(q=>q.kind==='r'&&!q.floor&&q.st==='ok');
    if(rs.length){const q=rs[Math.floor(S.rnd()*rs.length)];q.st='warn';q.t=0.8;S.ev.push('warn')}}}
  for(const q of S.pl){if(q.kind!=='r')continue;
    if(q.st==='warn'){q.t-=dt;if(q.t<=0){q.st='gone';q.t=2.5}}
    else if(q.st==='gone'){q.t-=dt;if(q.t<=0)q.st='ok'}}
  /* вагонетки: фаза 1 — каждые 2,4 с; фаза 2+ — серии */
  if(ph===1){S.tick.b-=dt;if(S.tick.b<=0){S.tick.b=2.4;cart(S)}}
  else series(S,dt);
  /* ACK-пакеты: каждые 4,5 с над рельсом; подобрал и довёз к центру = progress */
  S.tick.c-=dt;
  if(S.tick.c<=0){S.tick.c=4.5;const rs=S.pl.filter(q=>q.kind==='r'&&q.st!=='gone');if(rs.length)S.acks.push({rail:rs[Math.floor(S.rnd()*rs.length)],x:0,y:0,dead:0})}
  for(const a of S.acks){a.x=a.rail.x+a.rail.w/2;a.y=a.rail.y-16;if(!S.carry&&over(p,a.x,a.y,12,12)){a.dead=1;S.carry=1;S.ev.push('pick')}}
  S.acks=S.acks.filter(a=>!a.dead);
  /* фаза 2+ — лаг-колонны каждые 9 с: дымка 1 с, потом зона 2,5 с; в зоне замедление 30% */
  if(ph>=2){S.tick.d-=dt;if(S.tick.d<=0){S.tick.d=9;S.lagZ.push({x:20+S.rnd()*(W-110),t:1,live:2.5})}}
  for(const a of S.lagZ){if(a.t>0)a.t-=dt;else a.live-=dt}
  S.lagZ=S.lagZ.filter(a=>a.live>0);
  S.slow=S.lagZ.some(a=>a.t<=0&&p.x+E.PW/2>a.x&&p.x-E.PW/2<a.x+90)?0.3:0;
  /* вагонетки: удар при касании */
  for(const s of S.sh){s.x+=s.vx*dt;if(over(p,s.x,s.y,s.r*2,s.r*2)){s.dead=1;hit(S)}if(s.x<-40||s.x>W+40)s.dead=1}
  S.sh=S.sh.filter(s=>!s.dead);
  if(S.carry&&Math.abs(p.x-W/2)<40&&p.on){S.carry=0;S.bytes+=16;progress(S)}
  movePlayer(S,dt,inp);
 }

 /* ---------- Босс 5: весы ---------- */
 function spawnWall(S){const W=S.W;const left=S.rnd()<.5;
  S.walls.push({x:left?W*(0.12+S.rnd()*0.22):W*(0.66+S.rnd()*0.22),y:S.gy-70,wd:10,h:70,life:6,gone:0})}
 /* стены-тарифы: касание без байтов — стоп; с 1 байтом байт тратится и стекло разбивается (пропадает на 3 с) */
 function wallsStep(S,dt){
  const p=S.p;
  for(const w of S.walls){
   w.life-=dt;
   if(w.gone>0){w.gone-=dt;continue}
   if(p.y+E.PH<=w.y+2||p.y>=w.y+w.h)continue;
   if(p.x+E.PW/2<=w.x||p.x-E.PW/2>=w.x+w.wd)continue;
   if(S.bytes>=1){S.bytes--;w.gone=3;S.ev.push('break');continue}
   p.x=p.x<w.x+w.wd/2?w.x-E.PW/2:w.x+w.wd+E.PW/2;
  }
  S.walls=S.walls.filter(w=>w.life>0);
 }
 function step5(S,dt,inp){
  const W=S.W,p=S.p,gy=S.gy,ph=S.boss.phase;
  S.bal*=Math.max(0,1-0.25*dt);
  S.tilt=clamp(S.bal*0.12,-0.26,0.26);
  /* монеты на чаши: каждая атака снимает 5 токенов и наклоняет весы; фаза 1 — 1,4 с, 2 — 1,0 с, 3 — 0,7 с */
  S.tick.a-=dt;
  if(S.tick.a<=0){S.tick.a=COIN[ph];const side=S.rnd()<0.5?-1:1;
    S.coins.push({x:side<0?W*(0.08+S.rnd()*0.3):W*(0.62+S.rnd()*0.3),y:-10,t:0,side,landed:0,until:0})}
  for(const c of S.coins){
   if(c.landed){c.until-=dt;if(c.until<=0)c.dead=1;continue}
   c.y+=200*dt;c.t+=dt;
   const pan=S.pl.find(q=>q.kind==='p'&&c.x>q.x&&c.x<q.x+q.w);
   if(pan&&c.y>=platY(S,pan)-6){c.landed=1;c.until=3;S.bal+=c.side;S.tok=Math.max(0,S.tok-5);S.ev.push('byte')}
   else if(c.y>S.H+20)c.dead=1;
   if(!c.landed&&!c.dead&&!S.over&&over(p,c.x-4,c.y-4,8,8)){hit(S);c.dead=1}
  }
  S.coins=S.coins.filter(c=>!c.dead);
  /* ноль токенов: «Лимит исчерпан», замедление 20% до пополнения */
  if(S.tok<=0&&!S.lim)S.ev.push('lim');
  S.lim=S.tok<=0?1:0;S.slow=S.lim?0.2:0;
  /* серые бесплатные байты с чаш каждые 5 с: подобрал — +10 токенов (не больше 100) */
  S.tick.c-=dt;
  if(S.tick.c<=0){S.tick.c=5;const pn=S.pl.filter(q=>q.kind==='p');const q=pn[Math.floor(S.rnd()*pn.length)];S.grey.push({q,fx:0.25+S.rnd()*0.5,x:0,y:0,t:6,dead:0})}
  for(const g of S.grey){g.t-=dt;if(g.t<=0)g.dead=1;g.x=g.q.x+g.q.w*g.fx;g.y=platY(S,g.q)-16;
    if(!g.dead&&over(p,g.x-6,g.y,12,12)){g.dead=1;S.tok=Math.min(100,S.tok+10)}}
  S.grey=S.grey.filter(g=>!g.dead);
  /* ключи с шестерёнки каждые 4 с: падают на центральную полосу; до 3 в руках */
  S.tick.b-=dt;
  if(S.tick.b<=0){S.tick.b=4;S.keys.push({x:W/2,y:S.gearY+18,t:8,kind:'key'})}
  for(const k of S.keys){k.t-=dt;if(k.t<=0){k.dead=1;continue}
    if(k.y<gy-18)k.y=Math.min(gy-18,k.y+200*dt);
    if(S.carry<3&&over(p,k.x-8,k.y,16,18)){k.dead=1;S.carry++;S.ev.push('pick')}}
  S.keys=S.keys.filter(k=>!k.dead);
  /* фаза 2+: стена-тариф каждые 8 с (фаза 3 — каждые 6 с), не больше двух */
  if(ph>=2){S.tick.e-=dt;if(S.tick.e<=0){S.tick.e=ph===2?8:6;if(S.walls.length<2)spawnWall(S)}}
  movePlayer(S,dt,inp);
  wallsStep(S,dt);
  /* стоишь на центральной полосе под шестерёнкой — ключи тратятся, каждый = progress */
  if(p.on&&p.stand&&p.stand.kind==='c'){while(S.carry>0&&!S.over){S.carry--;progress(S)}}
 }

 /* ---------- Босс 6: стеллаж (0.24.0, ТД BOSSES_6-8_TD.md, раздел 1) ---------- */
 const WIN_T=1.5,ERASE_T=3,PAPER_T=3.2,PAPER_V=120;
 function winPeriod(ph){return ph===1?4.5:ph===2?3.6:5.5}
 /* стирание полок: k ближайших к герою (не пол, не полка под ногами); через 3 с возвращаются */
 function dropRows(S,k){
  const p=S.p;
  const cand=S.pl.filter(q=>!q.floor&&q.st==='ok'&&q!==p.stand).sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y));
  for(const q of cand.slice(0,k)){q.st='gone';q.t=ERASE_T}
  if(cand.length)S.ev.push('warn');
 }
 /* бумажное имя: у края на полке метка 0,6 с, потом едет 120 px/с */
 function spawnPaper(S){
  const rows=S.pl.filter(q=>!q.floor&&q.st==='ok');if(!rows.length)return;
  const q=rows[Math.floor(S.rnd()*rows.length)],left=S.rnd()<.5;
  S.pap.push({x:left?-20:S.W+20,y:q.y-10,vx:left?PAPER_V:-PAPER_V,t:.6,dead:0});
 }
 function step6(S,dt,inp){
  const p=S.p,ph=phaseOf(S),T=S.tick;
  S.cam=clamp(p.y-S.H*.6,0,S.WH-S.H);
  /* окна «Разрешить?»: одно (фазы 1–2) или два сразу (фаза 3); настоящее, не отклонённое за 1,5 с, стирает полки */
  T.b-=dt;if(T.b<=0){T.b=winPeriod(ph);for(let i=0;i<(ph===3?2:1);i++)S.wins.push({real:S.rnd()<0.7?1:0,t:WIN_T,k:i,dead:0})}
  for(const w of S.wins){if(w.dead)continue;w.t-=dt;if(w.t<=0){w.dead=1;if(w.real)dropRows(S,ph>=2?2:1)}}
  S.wins=S.wins.filter(w=>!w.dead);S.btn=S.wins.length?'rej':null;
  if(ph>=2){T.c-=dt;if(T.c<=0){T.c=PAPER_T;spawnPaper(S)}}
  for(const n of S.pap){if(n.dead)continue;if(n.t>0){n.t-=dt;continue}
   n.x+=n.vx*dt;if(n.x<-30||n.x>S.W+30){n.dead=1;continue}
   if(over(p,n.x,n.y,16,10)){hit(S);n.dead=1}}
  S.pap=S.pap.filter(n=>!n.dead);
  /* лазер (фаза 3): каждые 6 с, 1,0 с предупреждение на полке, 0,5 с луч; касание = удар */
  if(ph===3){T.d-=dt;if(T.d<=0){T.d=6;const rows=S.pl.filter(q=>!q.floor&&q.st==='ok');
   if(rows.length&&!S.laser){const q=rows[Math.floor(S.rnd()*rows.length)];S.laser={y:q.y-12,tw:1,tl:.5}}}}
  const L=S.laser;
  if(L){if(L.tw>0)L.tw-=dt;else{L.tl-=dt;if(L.tl<=0)S.laser=null;else if(p.y+E.PH>L.y&&p.y<L.y+12)hit(S)}}
  movePlayer(S,dt,inp);
 }

 function step(S,dt,inp){
  if(S.over)return;inp=inp||{};S.t+=dt;
  if(S.flash>0)S.flash-=dt;
  if(S.bid===3)step3(S,dt,inp);else if(S.bid===4)step4(S,dt,inp);else if(S.bid===5)step5(S,dt,inp);else step6(S,dt,inp);
  if(S.say){S.say.ttl-=dt;if(S.say.ttl<=0)S.say=null}
 }

 /* «Отклонить»: старое окно, настоящее — удар по Стражу; ложное — просто закрывается */
 function reject(S){
  if(!S||S.over||S.bid!==6)return false;
  const w=S.wins.find(x=>!x.dead&&x.real)||S.wins.find(x=>!x.dead);if(!w)return false;
  w.dead=1;S.rej++;
  if(w.real){progress(S)}else{S.ev.push('warn')}
  S.wins=S.wins.filter(x=>!x.dead);S.btn=S.wins.length?'rej':null;
  return true;
 }

 return{create,layout,step,reject,progress,NEED,platY,SPD,phaseOf};
})();

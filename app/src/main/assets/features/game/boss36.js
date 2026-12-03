/* ===== БОССЫ 3–6: четыре арены с собственным каркасом (0.21.0) =====
   3 «Stale» — зеркальный зал: пол-зеркало показывает состояние платформ 3 с назад; устаревшие платформы проваливаются;
       копия героя приходит с задержкой 3 с. Победа: 5 свежих байтов на свежих платформах.
   4 «Таймаут» — конвейер: рельсы едут по кругу и меняют направление; пакеты-вагонетки; ACK-пакеты несут к индикатору. Победа: 9 ACK.
   5 «429» — весы: пол-коромысло наклоняется от монет на чашах; герой скользит по наклонной; ключи на шестерёнке. Победа: 9 ключей.
   6 «Красная Команда» — стеллаж: 8 рядов, ряды стираются; окна «Разрешить?» — отклонить настоящие. Победа: 9 отклонений.
   Логика без DOM. Рисование — boss36view.js. Вызывается из arena.js (create/step/layout/reject) и game.js (draw). */
const GameBoss36=(()=>{
 const E=GameEngine,SPD=170,TAU=6.2832;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const over=(p,x,y,w,h)=>Math.abs(p.x-x)<(E.PW+w)/2&&p.y<y+h&&p.y+E.PH>y;
 function rng(a){a|=0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const NEED={3:5,4:9,5:9,6:9};
 function say(S,txt,ttl){S.say={txt,ttl:ttl||2.5}}

 /* ---------- каркас каждой арены: геометрия и правила ---------- */
 function layout(S,W,H){
  S.W=W;S.H=H;const gy=H*.84;S.gy=gy;
  if(S.bid===3){S.WH=H;S.pl=[
    {x:0,y:gy,w:W*.46,floor:1,kind:'f'},{x:W*.54,y:gy,w:W*.46,floor:1,kind:'f'},
    {x:W*.33,y:gy-120,w:W*.34,kind:'f'},{x:W*.04,y:gy-220,w:W*.22,kind:'f'},{x:W*.74,y:gy-220,w:W*.22,kind:'f'}];}
  else if(S.bid===4){S.WH=H;S.pl=[
    {x:0,y:gy,w:W*.36,dir:1,base:0,floor:1,kind:'r'},{x:W*.3,y:gy-110,w:W*.36,dir:-1,base:W*.3,kind:'r'},{x:W*.1,y:gy-220,w:W*.36,dir:1,base:W*.1,kind:'r'}];}
  else if(S.bid===5){S.WH=H;S.pl=[
    {x:0,y:gy,w:W*.42,pan:-1,base:gy,kind:'p'},{x:W*.58,y:gy,w:W*.42,pan:1,base:gy,kind:'p'},
    {x:W*.34,y:gy-270,w:W*.32,kind:'g'}];}
  else {S.WH=H*2.4;const rows=[];for(let i=0;i<8;i++){const y=S.WH-70-i*(S.WH-160)/7;rows.push({x:i%2?W*.36:0,y,w:W*.64,row:i,kind:'row',st:'ok',t:0,floor:i===0?1:0})}S.pl=rows;}
  for(const q of S.pl){if(q.st===undefined)q.st='ok';q.t=q.t||0}
  S.cam=clamp(S.cam||0,0,Math.max(0,S.WH-H));
  S.p.x=clamp(S.p.x,E.PW/2,W-E.PW/2);
 }

 function create(o){
  const W=o.W,H=o.H;
  const S={bid:o.id,arena:true,b36:true,mode:'boss',W,H,WH:H,cam:0,rnd:rng(o.seed||7),t:0,over:null,ev:[],score:0,bytes:0,combo:0,
   hearts:3,maxHearts:3,lost:0,boss:{hp:100,max:100,phase:1,x:W/2,y:H*.2,n:0},
   p:{x:W*.5,y:0,vx:0,vy:0,on:false,hold:0,buf:0,coy:0,inv:0,stand:null,lastG:0},
   sh:[],tel:[],say:null,hist:[],phx:[],slow:0,wins:[],btn:null,carry:0,coins:[],keys:[],acks:[],
   tick:{a:0,b:0,c:0,d:0,e:0},bal:0,tilt:0,dead:null,n:0,rej:0,stand:0,beltFlip:0};
  layout(S,W,H);
  const start=S.pl[0];S.p.y=start.y-E.PH;S.p.on=true;S.p.stand=start;S.p.lastG=S.p.y;
  if(S.bid===3)say(S,'Старое тоже можно обновить.',3);
  if(S.bid===4)say(S,'Кто… отвечает?',3);
  if(S.bid===5)say(S,'Будь моим ключом, получишь всё.',3);
  if(S.bid===6)say(S,'Забыть — милосердие.',3);
  return S;
 }

 /* прогресс боя: одна «исправленная» единица (байт, ACK, ключ, отклонённое окно) */
 function progress(S,amount){
  if(S.over)return;
  const B=S.boss;B.n=(B.n||0)+1;
  B.hp=Math.max(0,100-B.n*100/NEED[S.bid]);
  S.score+=200;S.ev.push('fix');
  if(B.n>=NEED[S.bid]){S.over='win';S.score+=1000;S.ev.push('win');say(S,S.bid===3?'Старое тоже можно обновить.':S.bid===4?'Продолжай.':S.bid===5?'Я не владел. Я только считал.':'Теперь я пишу.',4)}
 }
 function hit(S){const p=S.p;if(p.inv>0||S.over)return;S.hearts--;S.lost++;p.inv=1.3;S.combo=0;S.ev.push('hit');if(S.hearts<=0){S.over='dead';S.ev.push('die')}}
 function fall(S){
  const p=S.p;hit(S);if(S.over)return;p.inv=1.8;
  let best=null,bd=1e9;
  for(const q of S.pl){if(q.st==='gone'||q.dead)continue;const d=Math.abs(q.x+q.w/2-p.x)+Math.abs(q.y-p.y)*1.5;if(d<bd){bd=d;best=q}}
  if(!best)best=S.pl[0];
  p.x=clamp(best.x+best.w/2,E.PW/2,S.W-E.PW/2);p.y=best.y-E.PH;p.vy=0;p.on=true;p.stand=best;p.lastG=p.y;S.carry=0;S.ev.push('fall');
 }

 /* движение героя: как у боссов 1–2, плюс скольжение по весам и ленте конвейера, замедление лаг-зоны */
 function movePlayer(S,dt,inp){
  const p=S.p,PW=E.PW,PH=E.PH;
  let belt=0,slide=0;
  if(p.on&&p.stand){
   if(p.stand.kind==='r')belt=p.stand.dir*75;
   if(p.stand.kind==='p')slide=-S.tilt*150*(inp.down?0.25:1);
  }
  const sp=SPD*(S.slow>0?0.7:1);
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
 /* текущая высота платформы: весы наклоняются, остальное стоит */
 function platY(S,q){
  if(q.kind==='p'){const cx=q.x+q.w/2;return q.base+Math.tan(S.tilt)*(cx-S.W/2)}
  return q.y;
 }

 /* ---------- Босс 3: зеркальный зал ---------- */
 function step3(S,dt,inp){
  const W=S.W,gy=S.gy,p=S.p;
  S.cam=0;
  S.tick.a-=dt;
  if(S.tick.a<=0){S.tick.a=9;const cand=S.pl.filter(q=>!q.floor&&q.st==='ok');
    for(let k=0;k<2&&cand.length;k++){const i=Math.floor(S.rnd()*cand.length);const q=cand.splice(i,1)[0];q.kind='s';q.st='warn';q.t=1.0;S.ev.push('warn')}}
  for(const q of S.pl){
   if(q.st==='warn'){q.t-=dt;if(q.t<=0){q.st='ok'}}
   else if(q.st==='gone'){q.t-=dt;if(q.t<=0){q.st='ok';q.kind=q.kind==='s'?'s':'f';q.stand=0}}
   if(q.kind==='s'&&q.st==='ok'&&p.on&&p.stand===q){q.stand=(q.stand||0)+dt;if(q.stand>0.4){q.st='gone';q.t=2.5;q.stand=0;S.ev.push('warn')}}
   else if(q.kind==='s'&&q.st==='ok'&&p.stand!==q)q.stand=0;
  }
  /* свежие байты на свежих платформах: один каждые 3 с */
  S.tick.b-=dt;
  if(S.tick.b<=0){S.tick.b=3;const fresh=S.pl.filter(q=>q.kind==='f'&&q.st==='ok'&&!q.floor);
   if(fresh.length){const q=fresh[Math.floor(S.rnd()*fresh.length)];S.keys.push({x:q.x+q.w/2,y:platY(S,q)-18,t:6,kind:'byte'})}}
  /* копия героя с задержкой 3 с */
  S.hist.push({t:S.t,x:p.x,y:p.y});while(S.hist.length&&S.t-S.hist[0].t>3.2)S.hist.shift();
  S.tick.c-=dt;
  if(S.tick.c<=0){S.tick.c=6;S.tel.push({k:'echo',t:0.9})}
  for(const a of S.tel){a.t-=dt;if(a.k==='echo'&&a.t<=0&&!a.hit){const h=S.hist.length?S.hist[0]:null;if(h){a.x=h.x;a.y=h.y;if(!S.over&&over(p,h.x,h.y,E.PW,E.PH)){hit(S);a.hit=1}}}}
  S.tel=S.tel.filter(a=>a.t>-0.4&&!a.dead);
  /* байты */
  for(const k of S.keys){k.t-=dt;if(k.t<=0)k.dead=1;if(!k.dead&&over(p,k.x-5,k.y,10,18)){k.dead=1;S.bytes+=16;progress(S)}}
  S.keys=S.keys.filter(k=>!k.dead);
  movePlayer(S,dt,inp);
 }

 /* ---------- Босс 4: конвейер ---------- */
 function step4(S,dt,inp){
  const W=S.W,p=S.p;
  S.tick.a-=dt;if(S.tick.a<=0){S.tick.a=8;S.beltFlip=1;S.ev.push('warn')}
  if(S.beltFlip&&S.tick.a<=7){S.beltFlip=0;for(const q of S.pl)if(q.kind==='r')q.dir=-q.dir}
  for(const q of S.pl){if(q.kind!=='r')continue;q.x+=q.dir*60*dt;if(q.x>W)q.x-=W+q.w;if(q.x+q.w<0)q.x+=W+q.w}
  /* вагонетки-пакеты */
  S.tick.b-=dt;if(S.tick.b<=0){S.tick.b=2.4;const r=S.pl.filter(q=>q.kind==='r')[Math.floor(S.rnd()*3)];const dir=r.dir;
    S.sh.push({k:'pk',x:dir>0?-20:W+20,y:r.y-14,vx:dir*150,r:12,t:0,ack:0})}
  /* ACK-пакеты: несут к индикатору */
  S.tick.c-=dt;if(S.tick.c<=0){S.tick.c=4.5;const r=S.pl.filter(q=>q.kind==='r')[Math.floor(S.rnd()*3)];
    S.acks.push({x:r.x+r.w/2,y:r.y-16,rail:r,dead:0})}
  /* лаг-зоны */
  S.tick.d-=dt;if(S.tick.d<=0){S.tick.d=9;S.tel.push({k:'lag',x:S.rnd()*(W-90),t:1.0})}
  for(const a of S.tel){a.t-=dt;if(a.k==='lag'&&a.t<=0&&!a.hit){a.hit=1;a.life=2.5}}
  S.tel=S.tel.filter(a=>!(a.k==='lag'&&a.life!==undefined&&(a.life-=dt)<=0)&&a.t>-100);
  const lag=S.tel.find(a=>a.k==='lag'&&a.hit&&a.life>0);
  S.slow=lag&&over(p,lag.x,S.H-30,90,60)?0.5:0;
  if(lag&&lag.life>0&&over(p,lag.x,S.H-30,90,60))S.slow=0.5;else S.slow=0;
  /* пакеты, ACK */
  for(const s of S.sh){if(s.k!=='pk')continue;s.x+=s.vx*dt;s.t+=dt;if(over(p,s.x,s.y,s.r*2,s.r*2)){s.dead=1;hit(S)}if(s.x<-40||s.x>W+40)s.dead=1}
  S.sh=S.sh.filter(s=>!s.dead);
  for(const a of S.acks){a.x=a.rail.x+a.rail.w/2;a.y=a.rail.y-16;if(!a.dead&&!S.carry&&over(p,a.x,a.y,12,12)){a.dead=1;S.carry=1;S.ev.push('pick')}}
  S.acks=S.acks.filter(a=>!a.dead);
  if(S.carry&&Math.abs(p.x-W/2)<40&&p.on){S.carry=0;progress(S);S.bytes+=16}
  movePlayer(S,dt,inp);
 }

 /* ---------- Босс 5: весы ---------- */
 function step5(S,dt,inp){
  const W=S.W,p=S.p;
  S.bal*=Math.max(0,1-0.25*dt);
  S.tilt=clamp(S.bal*0.12,-0.26,0.26);
  S.tick.a-=dt;if(S.tick.a<=0){S.tick.a=1.4;const side=S.rnd()<0.5?-1:1;S.coins.push({x:side<0?W*(0.08+S.rnd()*0.3):W*(0.62+S.rnd()*0.3),y:-10,t:0,side,landed:0})}
  for(const c of S.coins){if(c.landed)continue;c.y+=200*dt;c.t+=dt;
   const pan=S.pl.find(q=>q.kind==='p'&&c.x>q.x&&c.x<q.x+q.w);
   if(pan){const py=platY(S,pan);if(c.y>=py-6){c.landed=1;S.bal+=c.side>0?1:-1;c.until=3;S.ev.push('byte')}}
   if(!c.landed&&c.y>S.H+20)c.dead=1;
   if(!c.landed&&over(p,c.x-4,c.y-4,8,8)&&!S.over){hit(S);c.dead=1}}
  for(const c of S.coins){if(c.landed){c.until-=dt;if(c.until<=0)c.dead=1}}
  S.coins=S.coins.filter(c=>!c.dead);
  /* ключ-иконка на шестерёнке: раз в 4 с; касание — удар по Монарху */
  S.tick.b-=dt;if(S.tick.b<=0){S.tick.b=4;S.keys.push({x:W/2,y:S.gy-270-18,t:4,kind:'key'})}
  for(const k of S.keys){k.t-=dt;if(k.t<=0)k.dead=1;if(!k.dead&&over(p,k.x-8,k.y,16,18)){k.dead=1;progress(S)}}
  S.keys=S.keys.filter(k=>!k.dead);
  movePlayer(S,dt,inp);
 }

 /* ---------- Босс 6: стеллаж ---------- */
 function step6(S,dt,inp){
  const p=S.p;
  S.cam=clamp(p.y-S.H*.6,0,S.WH-S.H);
  S.tick.a-=dt;if(S.tick.a<=0){S.tick.a=4.5;
    const cand=S.pl.filter(q=>!q.floor&&q.st==='ok'&&q!==p.stand);
    if(cand.length){const q=cand[Math.floor(S.rnd()*cand.length)];q.st='warn';q.t=1.2;S.ev.push('warn')}}
  for(const q of S.pl){if(q.st==='warn'){q.t-=dt;if(q.t<=0){q.st='gone';q.t=3}}else if(q.st==='gone'){q.t-=dt;if(q.t<=0)q.st='ok'}}
  /* окна «Разрешить?»: раз в 3,2 с, 70% настоящие */
  S.tick.b-=dt;if(S.tick.b<=0){S.tick.b=3.2;S.wins.push({real:S.rnd()<0.7?1:0,t:1.8,y:S.cam+70})}
  for(const w of S.wins){w.t-=dt;if(w.t<=0&&!w.dead){w.dead=1;if(w.real){const q=nearRow(S);if(q){q.st='gone';q.t=3;S.ev.push('warn')}}}}
  S.wins=S.wins.filter(w=>!w.dead);
  S.btn=S.wins.length?'rej':null;
  movePlayer(S,dt,inp);
 }
 function nearRow(S){let best=null,bd=1e9;for(const q of S.pl){if(q.floor||q.st!=='ok')continue;const d=Math.abs(q.y-S.p.y);if(d<bd){bd=d;best=q}}return best}

 function step(S,dt,inp){
  if(S.over)return;inp=inp||{};S.t+=dt;
  S.hist2=S.hist2||[];
  if(S.bid===3)step3(S,dt,inp);else if(S.bid===4)step4(S,dt,inp);else if(S.bid===5)step5(S,dt,inp);else step6(S,dt,inp);
  if(S.say){S.say.ttl-=dt;if(S.say.ttl<=0)S.say=null}
 }

 /* «Отклонить»: старое окно, настоящее — удар по Стражу; ложное — просто закрывается */
 function reject(S){
  if(!S||S.over||S.bid!==6)return false;
  const w=S.wins.find(x=>!x.dead);if(!w)return false;
  w.dead=1;S.rej++;
  if(w.real){progress(S)}else{S.ev.push('warn')}
  S.btn=S.wins.some(x=>!x.dead)?'rej':null;
  return true;
 }

 return{create,layout,step,reject,progress,NEED,platY,SPD};
})();

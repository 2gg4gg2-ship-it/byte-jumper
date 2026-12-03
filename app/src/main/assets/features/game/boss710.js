/* ===== БОССЫ 7–10 (0.22.0): четыре арены с собственным каркасом =====
   7 «Фоновый процесс» (Тень) — кольцо: мир зацикливается по горизонтали; раз в 11 с гравитация переворачивается на 5 с;
       эхо-копия повторяет путь с задержкой 0,5 с (опасна, если герой двигался); в «Тьме» три тёмных байта по порядку.
       Победа: 10 верных последовательностей (10% за цикл).
   8 «Дамп Ядра» (Летописец) — лента текста: горизонтальный свиток; платформы-слова «пишутся»; вычёркивания;
       дамп воспоминаний: настоящие (зелёные) — в копилку, поддельные (оранжевые) — удар. Победа: 6 настоящих.
   9 «Паника» (Страж Тишины) — замёрзший кадр: мир движется, только когда движется герой; трещины под идущим;
       сигнал «Замри» — удержать 1,5 с. Победа: 3 успешных подряд.
   10 «Нулевая Точка» (Кернел) — пустота с печатями: 1) призраки-имена (приземлиться сверху), 2) окна «Разрешить?»
       и исчезающие платформы, 3) арена по кругу меняет правило (гравитация, лента, наклон, заморозка), 4) мост к Кернелу.
       Победа: 9 единиц прогресса, затем мост. Логика без DOM; рисование — boss710view.js. */
const GameBoss710=(()=>{
 const E=GameEngine,SPD=170,TAU=6.2832;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const over=(p,x,y,w,h)=>Math.abs(p.x-x)<(E.PW+w)/2&&p.y<y+h&&p.y+E.PH>y;
 function rng(a){a|=0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const NEED={7:10,8:6,9:3,10:9};
 const CEIL=70;
 function say(S,txt,ttl){S.say={txt,ttl:ttl||2.5}}

 function layout(S,W,H){
  S.W=W;S.H=H;const gy=H*.84;S.gy=gy;
  if(S.bid===8){S.WW=W*3;S.WH=H}else{S.WW=W;S.WH=H}
  if(S.bid===7){S.pl=[{x:0,y:gy,w:W,floor:1,kind:'f'},{x:W*.12,y:gy-150,w:W*.26,kind:'f'},{x:W*.62,y:gy-150,w:W*.26,kind:'f'},{x:W*.36,y:gy-270,w:W*.28,kind:'f'}]}
  else if(S.bid===8){S.pl=[];for(let i=0;i<14;i++)S.pl.push({x:i*W*.44+20,y:gy-(i%3)*60-40,w:W*.2,kind:'w',st:'ok',t:0,word:i})}
  else if(S.bid===9){S.pl=[{x:0,y:gy,w:S.WW,floor:1,kind:'f'},{x:W*.3,y:gy-140,w:W*.4,kind:'f'}]}
  else {S.pl=[{x:0,y:gy,w:W*.3,floor:1,kind:'f'},{x:W*.35,y:gy-120,w:W*.3,kind:'seal'},{x:W*.7,y:gy-60,w:W*.3,floor:1,kind:'f'}];
    S.bridge={x:W-40,y:gy-40}}
  S.p.x=clamp(S.p.x,E.PW/2,S.WW-E.PW/2);
 }

 function create(o){
  const W=o.W,H=o.H;
  const S={bid:o.id,arena:true,b710:true,mode:'boss',W,H,WW:W,WH:H,cam:0,camX:0,rnd:rng(o.seed||7),t:0,over:null,ev:[],score:0,bytes:0,combo:0,
   hearts:3,maxHearts:3,lost:0,boss:{hp:100,max:100,phase:1,x:W/2,y:H*.2,n:0},
   p:{x:W*.5,y:0,vx:0,vy:0,on:false,hold:0,buf:0,coy:0,inv:0,stand:null,lastG:0},
   sh:[],tel:[],say:null,hist:[],slow:0,wins:[],btn:null,flip:0,fw:0,streak:0,order:[],lit:0,
   tick:{a:0,b:0,c:0,d:0,e:0},sg:1,dark:0,frozen:0,belt:0,tilt:0,stand:0,rej:0,flavor:0,bridge:0,names:[]};
  layout(S,W,H);
  const start=S.pl[0];S.p.y=start.y-E.PH;S.p.on=true;S.p.stand=start;S.p.lastG=S.p.y;
  if(S.bid===7)say(S,'Я не враг тебе. Я твоя часть.',3);
  if(S.bid===8)say(S,'Тогда кто я?',3);
  if(S.bid===9)say(S,'Страх тоже можно нести.',3);
  if(S.bid===10)say(S,'Каждый мой друг стал строкой в логе.',3);
  if(S.bid===7)S.order=[0,1,2];
  return S;
 }

 function progress(S){
  if(S.over)return;
  const B=S.boss;B.n=(B.n||0)+1;B.hp=Math.max(0,100-B.n*100/NEED[S.bid]);
  S.score+=200;S.ev.push('fix');
  if(B.n>=NEED[S.bid]&&S.bid!==10){S.over='win';S.score+=1000;S.ev.push('win');say(S,S.bid===7?'Я с тобой. Я всегда была тобой.':S.bid===8?'Теперь я пишу.':'Мне тоже страшно. Я всё равно бегу.',4)}
 }
 function hit(S){const p=S.p;if(p.inv>0||S.over)return;S.hearts--;S.lost++;p.inv=1.3;S.combo=0;S.ev.push('hit');if(S.hearts<=0){S.over='dead';S.ev.push('die')}}
 function fall(S){
  const p=S.p;hit(S);if(S.over)return;p.inv=1.8;
  let best=null,bd=1e9;for(const q of S.pl){if(q.st==='gone'||q.dead)continue;const d=Math.abs(q.x+q.w/2-p.x)+Math.abs(q.y-p.y)*1.5;if(d<bd){bd=d;best=q}}
  if(!best)best=S.pl[0];
  p.x=clamp(best.x+best.w/2,E.PW/2,S.WW-E.PW/2);p.y=best.y-E.PH;p.vy=0;p.on=true;p.stand=best;p.lastG=p.y;S.ev.push('fall');
 }

 /* движение героя: кольцо (зацикливание мира, перевёрнутая гравитация), лента (скролл), заморозка, весы */
 function movePlayer(S,dt,inp){
  const p=S.p,PW=E.PW,PH=E.PH;
  const sg=S.flip>0?-1:1;
  let belt=0;
  if(S.bid===10&&S.flavor===2&&p.on&&p.stand&&p.stand.kind==='f')belt=40;
  const k=S.frozen&&!inp.ax?0:1;
  const sp=SPD*(S.slow>0?0.7:1)*(S.bid===9&&S.frozen?0.4:1);
  p.vx=(inp.ax||0)*sp*k;
  p.x+=(p.vx+belt)*dt;
  if(S.bid===7){p.x=((p.x%S.WW)+S.WW)%S.WW}else p.x=clamp(p.x,PW/2,S.WW-PW/2);
  if(inp.pressed)p.buf=E.JUMP_BUF;
  p.coy=p.on?E.COYOTE:p.coy-dt;p.buf-=dt;
  if(p.buf>0&&p.coy>0){p.vy=-E.JV*sg;p.on=false;p.stand=null;p.coy=0;p.buf=0;p.hold=E.HMAX;S.ev.push('jump')}
  let g=E.G*sg;
  if(inp.down&&p.vy*sg<0&&p.hold>0){g=E.G*E.gMul(p.hold)*sg;p.hold-=dt}else if(!inp.down)p.hold=0;
  const pb=p.y+PH,air=!p.on;p.vy+=g*dt;p.y+=p.vy*dt;let on=false;
  if(sg>0){if(p.vy>=0)for(const q of S.pl){if(q.st==='gone'||q.dead||q.kind==='seal'&&q.hidden)continue;
    if(pb<=q.y+3&&p.y+PH>=q.y&&p.x+PW/2>q.x&&p.x-PW/2<q.x+q.w){p.y=q.y-PH;p.vy=0;on=true;p.stand=q;break}}}
  else{if(p.vy<=0&&p.y<=CEIL){p.y=CEIL;p.vy=0;on=true}}
  p.on=on;p.inv=Math.max(0,p.inv-dt);if(on)p.lastG=p.y;
  if(!on&&Math.abs(p.y-p.lastG)>160&&sg>0)fall(S);
  if(sg>0&&p.y>S.WH+30)fall(S);
  if(sg<0&&p.y<CEIL-30)fall(S);
 }

 /* ---------- Босс 7: кольцо ---------- */
 function step7(S,dt,inp){
  S.tick.a-=dt;if(S.tick.a<=0){S.tick.a=11;S.fw=1;S.ev.push('warn')}
  if(S.fw){S.tick.f=(S.tick.f||0)+dt;if(S.tick.f>=1){S.fw=0;S.tick.f=0;S.flip=5;S.ev.push('phase')}}
  if(S.flip>0)S.flip-=dt;
  S.hist.push({t:S.t,x:S.p.x,y:S.p.y});while(S.hist.length&&S.t-S.hist[0].t>0.6)S.hist.shift();
  S.tick.b-=dt;if(S.tick.b<=0){S.tick.b=2.2;S.sh.push({k:'ball',x:S.p.x+(S.rnd()<.5?-200:200),y:S.gy-50,vx:0,vy:0,r:13,t:0})}
  /* эхо: копия с задержкой 0,5 с, опасна, если герой двигался */
  const old=S.hist.length?S.hist[0]:null;
  if(old&&S.hist.length>25){const moved=Math.abs(S.p.x-old.x)>10;S.echo={x:old.x,y:old.y,moved};if(moved&&over(S.p,old.x,old.y,E.PW,E.PH))hit(S)}
  for(const b of S.sh){if(b.k!=='ball')continue;b.t+=dt;const dx=S.p.x-b.x;const dd=Math.hypot(dx,(S.gy-40)-b.y)||1;b.x+=dx/dd*150*dt;b.y+=(S.gy-40-b.y)/dd*150*dt;if(over(S.p,b.x-13,b.y-13,26,26)){b.dead=1;hit(S)}}
  S.sh=S.sh.filter(b=>!b.dead&&b.t<6);
  /* «Тьма»: три тёмных байта светятся по очереди, собрать 1-2-3 */
  if(S.bid===7&&S.boss.n>=5&&!S.dark){S.dark=1;S.order=[0,1,2].sort(()=>S.rnd()-.5);S.dbs=[0,1,2].map(i=>({i,x:S.W*(.2+i*.3),y:S.gy-180,dead:0}));S.ord=0}
  if(S.dark){S.lit=((S.t%5.4)<4.2)?S.order[Math.floor((S.t%5.4)/1.4)]:-1;
    for(const d of S.dbs){if(!d.dead&&over(S.p,d.x-9,d.y,18,18)){if(d.i===S.order[S.ord]){d.dead=1;S.ord++;if(S.ord>=3){progress(S);S.dbs=[0,1,2].map(i=>({i,x:S.W*(.2+i*.3),y:S.gy-180,dead:0}));S.order=[0,1,2].sort(()=>S.rnd()-.5);S.ord=0}}else{S.ord=0;S.ev.push('warn')}}}}
  movePlayer(S,dt,inp);
 }

 /* ---------- Босс 8: лента текста ---------- */
 function step8(S,dt,inp){
  const W=S.W,p=S.p;
  S.camX=(S.camX||0)+25*dt;
  if(p.x<S.camX+8){p.x=S.camX+8}
  if(p.x<S.camX-10)hit(S);
  /* слова «пишутся» по одному (1 с на слово) и вычёркиваются */
  S.tick.a-=dt;if(S.tick.a<=0){S.tick.a=5;const c=S.pl.filter(q=>q.st==='ok'&&q.x>S.camX&&q.x<S.camX+W);if(c.length){const q=c[Math.floor(S.rnd()*c.length)];q.st='warn';q.t=0.6}}
  for(const q of S.pl){
    if(q.st==='warn'){q.t-=dt;if(q.t<=0){q.st='gone';q.t=2.4}}
    else if(q.st==='gone'){q.t-=dt;if(q.t<=0)q.st='ok'}
  }
  /* дамп: настоящие (зелёные) — в копилку, поддельные (оранжевые) — удар */
  S.tick.b-=dt;if(S.tick.b<=0){S.tick.b=2.0;S.sh.push({k:'mem',x:S.camX+W*(0.3+S.rnd()*0.6),y:-14,vy:90,real:S.rnd()<.5?1:0,r:9,dead:0})}
  for(const m of S.sh){if(m.k!=='mem')continue;m.y+=m.vy*dt;
    if(!m.dead&&over(p,m.x-9,m.y,18,18)){m.dead=1;if(m.real)progress(S);else hit(S)}
    if(m.y>S.H+20)m.dead=1}
  S.sh=S.sh.filter(m=>!m.dead);
  movePlayer(S,dt,inp);
 }

 /* ---------- Босс 9: замёрзший кадр ---------- */
 function step9(S,dt,inp){
  const p=S.p;
  S.frozen=Math.abs(p.vx)>1?0:1;
  S.tick.a-=dt;if(S.tick.a<=0&&!S.hold){S.tick.a=9;S.hold={t:1.5,held:0,ttl:1.5};S.ev.push('warn')}
  if(S.hold){S.hold.ttl-=dt;if(inp.frz&&!S.hold.failed){S.hold.held+=dt;if(S.hold.held>=1.5){S.hold=null;S.streak=(S.streak||0)+1;progress(S);if(S.streak>=3)S.streak=0}}else if(!inp.frz&&S.hold.held>0&&!S.hold.failed){S.hold.failed=1;S.streak=0;hit(S)}
    if(S.hold&&S.hold.ttl<=0){S.hold=null;S.streak=0;hit(S)}}
  /* трещины под тем, кто двигался по полу: 1 с, потом провал 3 с */
  if(p.on&&p.stand&&p.stand.floor&&Math.abs(p.vx)>1){S.tick.b-=dt;if(S.tick.b<=0){S.tick.b=0.8;S.cracks=S.cracks||[];S.cracks.push({x:p.x,t:1.0,open:0,ttl:3})}}
  if(S.cracks){for(const c of S.cracks){c.t-=dt;if(c.t<=0){c.open=1;c.ttl-=dt}if(c.open&&over(p,c.x-12,S.gy,24,8)&&p.on&&p.stand&&p.stand.floor){fall(S)}}
    S.cracks=S.cracks.filter(c=>c.ttl>0)}
  movePlayer(S,dt,inp);
 }

 /* ---------- Босс 10: пустота с печатями ---------- */
 function step10(S,dt,inp){
  const W=S.W,p=S.p;
  if(S.bid===10&&S.phase10===undefined)S.phase10=1;
  const ph=S.boss.n<3?1:S.boss.n<6?2:S.boss.n<9?3:4;
  S.boss.phase=ph;
  if(ph===1){
    S.tick.a-=dt;if(S.tick.a<=0){S.tick.a=3;S.names.push({x:S.rnd()*(W-40)+20,y:-20,t:0,dead:0})}
    for(const n of S.names){n.y+=50*dt;n.t+=dt;if(!n.dead&&p.vy>0&&over(p,n.x-12,n.y,24,18)&&p.y+E.PH<n.y+18){n.dead=1;progress(S);}if(n.y>S.H+30)n.dead=1}
    S.names=S.names.filter(n=>!n.dead);
  }else if(ph===2){
    S.tick.b-=dt;if(S.tick.b<=0){S.tick.b=3.5;S.wins.push({real:S.rnd()<0.7?1:0,t:1.8,y:70})}
    for(const w of S.wins){w.t-=dt;if(w.t<=0&&!w.dead){w.dead=1;if(w.real){S.tel.push({k:'gone',t:0})}}}
    S.wins=S.wins.filter(w=>!w.dead);S.btn=S.wins.length?'rej':null;
    for(const q of S.pl){if(q.kind==='seal'){q.hidden=Math.floor(S.t)%3===0}}
  }else if(ph===3){
    S.tick.c-=dt;if(S.tick.c<=0){S.tick.c=8;S.flavor=(S.flavor+1)%4;S.ev.push('phase');
      S.flip=S.flavor===0?3:0}
    if(S.flavor===0&&S.flip>0)S.flip-=dt;
    S.tick.d-=dt;if(S.tick.d<=0){S.tick.d=6;const q=S.pl.find(x=>x.kind==='seal'&&!x.taken);if(q){q.taken=1;progress(S);}}
  }else{
    S.flavor=0;S.bridge=S.bridge||0;
    if(p.x>W-80&&p.on){S.over='win';S.score+=1000;S.ev.push('win');say(S,'Я помню всех.',4)}
  }
  if(S.bid===10&&ph!==4&&S.flip>0&&S.flavor===0){}
  if(S.bid===10&&ph===4){S.tel=[]}
  movePlayer(S,dt,inp);
 }

 function step(S,dt,inp){
  if(S.over)return;inp=inp||{};S.t+=dt;
  if(S.bid===7)step7(S,dt,inp);else if(S.bid===8)step8(S,dt,inp);else if(S.bid===9)step9(S,dt,inp);else step10(S,dt,inp);
  if(S.say){S.say.ttl-=dt;if(S.say.ttl<=0)S.say=null}
 }

 /* «Отклонить» — только для окон Кернела в фазе 2 */
 function reject(S){
  if(!S||S.over||S.bid!==10)return false;
  const w=S.wins.find(x=>!x.dead);if(!w)return false;
  w.dead=1;S.rej++;if(w.real)progress(S);
  S.btn=S.wins.some(x=>!x.dead)?'rej':null;return true;
 }

 return{create,layout,step,reject,progress,NEED,CEIL};
})();

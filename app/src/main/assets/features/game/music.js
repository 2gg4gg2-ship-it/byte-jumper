/* ===== music.js: фоновая музыка (слой 3, звук). Синтез в WebAudio, без файлов =====
   Дорожки:
   · menu — меню, уровни, архив, история: тема ТЕКУЩЕЙ главы, спокойный вариант;
   · play — уровень: тема главы, полный вариант (с пульсом и ударными, где они заданы в сюжете);
   · boss1…boss10 — бой: у каждого босса своя дорожка (описание — в story.js). Только босс; меню в бою не звучит (lock).
   Темы глав взяты из строки «Музыка: …» в описании каждой главы (story.js).
   Громкость: ноты умножаются на MUS, итог проходит через компрессор, чтобы не хрипеть.
   Пауза приглушает (duck). Выход из приложения (pagehide, blur, скрытая вкладка) останавливает планировщик и контекст;
   возврат (pageshow, focus, видимость) запускает снова. Контекст создаётся по первому касанию: без жеста звука нет. */
const GameMusic=(()=>{
 const SCALES={min:[0,2,3,5,7,8,10],phry:[0,1,3,5,7,8,10],dor:[0,2,3,5,7,9,10],lyd:[0,2,4,6,7,9,11],mix:[0,2,4,5,7,9,10],hmin:[0,2,3,5,7,8,11],chrom:[0,1,4,5,7,8,11]};
 const MUS=2.2;                                /* множитель громкости каждой ноты */
 const LOUD=1.8;                               /* громкость всей музыки (как было), плюс MUS и компрессор */
 /* темы глав 1–10: по строке «Музыка» из story.js */
 const CH={
  /* 1 Корзина — одинокое пианино: редкие ноты, долгие паузы, мотив с падением */
  1:{bpm:72,scale:'min',chords:[[0,2,4],[5,0,2],[3,5,0],[4,6,1]],pulse:0,vol:.5,lead:'piano',bass:'triangle',motif:[0,null,2,4,null,2,0,null,-1,null,0,2,null,-2,null,null],rain:1},
  /* 2 Стек — ритмичный пульс: восьмые, квадратный лид, дорийский лад, удары по полу */
  2:{bpm:116,scale:'dor',chords:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],pulse:2,vol:.55,lead:'square',bass:'sawtooth',motif:[0,2,3,2,0,null,-1,0,2,4,3,2,0,-2,0,null],hat:1,stomp:1},
  /* 3 Кэш — эхо и стекло: синусовый лид, долгие отражения, колокольчики, лидийский лад */
  3:{bpm:92,scale:'lyd',chords:[[0,2,4],[4,6,1],[3,5,0],[0,2,4]],pulse:0,vol:.5,lead:'sine',bass:'sine',motif:[4,null,6,null,7,null,6,4,null,2,4,null,6,7,8,null],echo:1,bell:1},
  /* 4 Сокет — электронный пульс с паузами: квадрат, провалы в ритме, минор */
  4:{bpm:124,scale:'min',chords:[[0,2,4],[0,2,4],[5,0,2],[4,6,1]],pulse:1,vol:.55,lead:'square',bass:'square',motif:[0,null,null,2,4,null,2,0,null,null,-1,0,2,null,null,null],hat:1,gaps:1},
  /* 5 Облачные Дома — торжественные струнные: длинные ноты, миксолидийский лад, колонна басов */
  5:{bpm:80,scale:'mix',chords:[[0,2,4],[5,0,2],[3,5,0],[1,3,5]],pulse:0,vol:.55,lead:'triangle',bass:'sawtooth',chordWave:'sawtooth',motif:[0,null,null,null,4,null,null,null,5,null,4,null,2,null,null,null],long:1,drone:1},
  /* 6 Реестр — клавесин с хором: короткие щипки, минор, хоровой пэд в конце такта */
  6:{bpm:96,scale:'min',chords:[[0,2,4],[3,5,0],[0,2,4],[4,6,1]],pulse:0,vol:.5,lead:'harpsi',bass:'triangle',motif:[0,null,2,null,4,2,0,null,-1,0,2,null,4,2,0,null],drone:1,choir:1},
  /* 7 Изнанка — приглушённая, фригийский лад, шёпот: мотив почти без ритма, низкие тона */
  7:{bpm:64,scale:'phry',chords:[[0,1,3],[0,1,3],[5,0,2],[0,1,3]],pulse:0,vol:.4,lead:'sine',bass:'sine',motif:[0,null,1,null,0,null,-2,null,1,null,0,null,-1,null,0,null],drone:1,long:1,whisper:1},
  /* 8 Журнал — терминальные клики и тяжёлый бас: пилообразный лид, стаккато, гармонический минор */
  8:{bpm:108,scale:'hmin',chords:[[0,2,4],[0,-2,-4],[0,2,4],[-1,1,3]],pulse:2,vol:.6,lead:'sawtooth',bass:'sawtooth',motif:[0,0,null,-1,0,2,null,0,-1,null,-2,0,null,-1,0,null],tick:1,stomp:1,hat:1,stacc:1},
  /* 9 Синий экран — гул, ломающийся на ходу: хроматика, глиссандо-сбои, дрон */
  9:{bpm:88,scale:'chrom',chords:[[0,2,4],[1,3,5],[0,2,4],[3,5,0]],pulse:0,vol:.5,lead:'sine',bass:'sine',motif:[0,1,null,4,null,1,0,null,5,4,null,1,0,null,null,null],glitch:1,drone:1},
  /* 10 Нулевая точка — все темы прошлых глав сразу: мотив собран из кусков первых глав (см. MEDLEY) */
  10:{bpm:110,scale:'dor',chords:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],pulse:2,vol:.6,lead:'triangle',bass:'sawtooth',motif:[0,null,2,4,0,2,3,2,0,null,-1,0,2,null,5,4],echo:1,hat:1,medley:1}
 };
 /* боссы: описание из story.js — у каждого свой лад, темп, тембр, мотив */
 const BOSS={
  1:{bpm:84,root:45,scale:'min',chords:[[0,2,4],[5,0,2],[3,5,0],[4,6,1]],pulse:0,vol:.6,lead:'triangle',bass:'triangle',motif:[0,null,-1,null,0,null,2,null],bell:1},   /* Потерянный Страж: медленно, растерянно */
  2:{bpm:124,root:40,scale:'phry',chords:[[0,1,3],[0,1,3],[5,0,2],[4,6,1]],pulse:2,vol:.7,lead:'square',bass:'sawtooth',motif:[0,1,0,-2,0,1,-1,0],stomp:1},   /* Колосс Переполнения: жёстко */
  3:{bpm:100,root:50,scale:'dor',chords:[[0,2,4],[3,5,0],[0,2,4],[3,5,0]],pulse:1,vol:.65,lead:'triangle',bass:'sine',motif:[0,2,4,2,0,-2,0,2],echo:1},      /* Хозяин Устаревшего Кэша: эхо-отражения */
  4:{bpm:150,root:53,scale:'lyd',chords:[[0,2,4],[4,6,1],[0,2,4],[5,0,2]],pulse:1,vol:.6,lead:'square',bass:'triangle',motif:[0,2,4,6,4,2,0,2],arp:1},          /* Пакетный Шторм: быстрые арпеджио */
  5:{bpm:108,root:52,scale:'mix',chords:[[0,2,4],[5,0,2],[3,5,0],[4,6,1]],pulse:1,vol:.65,lead:'triangle',bass:'triangle',motif:[0,2,4,2,4,6,4,2],octave:1}, /* Монарх Лимита: торжественно */
  6:{bpm:130,root:47,scale:'min',chords:[[0,2,4],[0,2,4],[5,0,2],[4,6,1]],pulse:2,vol:.65,lead:'square',bass:'square',motif:[0,0,2,0,-1,0,2,0],hat:1,stacc:1}, /* Стиратель Реестра: маршевый ритм */
  7:{bpm:90,root:42,scale:'hmin',chords:[[0,2,4],[0,-2,-4],[0,2,4],[-1,1,3]],pulse:0,vol:.6,lead:'sine',bass:'sine',motif:[4,2,0,-1,0,2,4,null],reverse:1,tick:1}, /* Тень: мотив задом наперёд */
  8:{bpm:140,root:49,scale:'chrom',chords:[[0,2,4],[1,3,5],[0,2,4],[3,5,0]],pulse:2,vol:.6,lead:'sawtooth',bass:'square',motif:[0,3,1,5,2,4,0,6],glitch:1,hat:1}, /* Летописец Забвения: сбои */
  9:{bpm:70,root:36,scale:'phry',chords:[[0,1,3],[0,1,3],[0,1,3],[0,1,3]],pulse:0,vol:.5,lead:'sine',bass:'sine',motif:[0,null,null,null,1,null,null,null],drone:1,long:1}, /* Страж Тишины: дрон */
  10:{bpm:128,root:44,scale:'dor',chords:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],pulse:2,vol:.65,lead:'square',bass:'sawtooth',motif:[0,4,2,4,6,4,2,0],echo:1} /* последний босс */
 };
 const MEDLEY=[CH[1].motif,CH[4].motif,CH[8].motif,CH[3].motif];
 function cfg(name,chap){
  if(name==='menu'){const c=CH[Math.max(1,Math.min(10,chap|0||1))];return Object.assign({},c,{pulse:0,hat:0,stomp:0,tick:0,glitch:0,bpm:Math.round(c.bpm*.9),vol:c.vol*.8,chapShift:1})}
  if(name==='play'){const c=CH[Math.max(1,Math.min(10,chap|0||1))];return Object.assign({},c,{chapShift:1})}
  const m=/^boss(\d+)$/.exec(name);if(m&&BOSS[m[1]])return BOSS[m[1]];
  return null}
 const SHIFT=[0,2,-2,3,-3,5,-5,2,-4,-1];        /* лёгкий сдвиг тональности по главам */
 let ac=null,bus=null,lp=null,comp=null,nb=null,on=false,ducked=false,locked=false,name='menu',chap=1,timer=0,nextT=0,step=0,bgd=false;
 const mid=m=>440*Math.pow(2,(m-69)/12);
 let beatQ=[],beatLast=null;   /* времена запланированных ударов (по часам аудио) — для рисунка */
 function ctx(){
  if(ac)return ac;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{ac=new C()}catch(e){return null}
  lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;lp.Q.value=.5;
  bus=ac.createGain();bus.gain.value=0;
  comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.25;
  lp.connect(bus);bus.connect(comp);comp.connect(ac.destination);
  return ac}
 /* нота: тип звука задаёт форма огибающей (пианино — быстрый спад, колокол — долгий) */
 function note(t,f,dur,type,vol,atk){
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=type||'triangle';o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol*MUS),t+(atk||.02));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(lp);o.start(t);o.stop(t+dur+.05)}
 function piano(t,f,dur,vol){note(t,f,dur*1.2,'triangle',vol,.004);note(t,f*2,dur*.5,'sine',vol*.25,.004)}
 function harpsi(t,f,dur,vol){note(t,f,dur*.5,'triangle',vol*1.2,.002);note(t,f*2,dur*.25,'square',vol*.15,.002)}
 /* шум (тарелка, шелест): буфер один раз */
 function hit(t,vol,dur){
  if(!nb){nb=ac.createBuffer(1,Math.floor(ac.sampleRate*.25),ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const src=ac.createBufferSource(),g=ac.createGain();src.buffer=nb;
  g.gain.setValueAtTime(vol*MUS,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  src.connect(g);g.connect(lp);src.start(t);src.stop(t+dur+.02)}
 /* один удар (четверть): аккорд, бас, пульс, мотив/арпеджио, приёмы темы */
 function beat(t,s){
  const T=cfg(name,chap);if(!T)return;
  const b=60/T.bpm,bar=Math.floor(s/4)%4,bi=s%4,c=T.chords[bar];
  const sc=SCALES[T.scale]||SCALES.min,root=T.root!==undefined?T.root:(57+(T.chapShift?SHIFT[(chap-1)%10]:0));
  const dg=d=>root+sc[((d%7)+7)%7]+12*Math.floor(d/7);
  const cw=T.chordWave||'triangle';
  const gapOn=T.gaps&&(bar===1||bar===3)&&bi===2;
  if(bi===0&&!gapOn){
   c.forEach(d=>note(t,mid(dg(d)+12),b*(T.long?3.8:(T.lead==='piano'?2.4:3.4)),cw,.022,T.long?.6:.3));
   if(T.lead==='piano')c.forEach((d,i)=>piano(t+i*.05,mid(dg(d)+12),b*2,.02));
   note(t,mid(dg(c[0])-12),b*(T.long||T.drone?3.9:3.4),T.bass,.09,.03)}
  if(T.pulse>0&&(bi===1||bi===3)&&!gapOn)note(t,mid(dg(c[1])+12),b*.45,'triangle',.03,.01);
  if(T.pulse>1&&bi===2&&!gapOn)note(t,mid(dg(c[2])+24),b*.3,'square',.012,.005);
  if(T.stomp&&(bi===0||bi===2)&&!gapOn)note(t,mid(root-12),b*.25,'square',.09,.005);
  if(T.hat&&!gapOn)hit(t,bi%2?.05:.03,b*.12);
  if(T.rain&&bi===0)hit(t,.008,b*3);
  if(T.whisper&&bi===0)hit(t,.012,b*3.5);
  if(T.drone&&bi===0)note(t,mid(dg(c[0])-24),b*4,'sine',.09,.3);
  if(T.choir&&bi===0&&bar===3)[0,2,4].forEach(d=>note(t,mid(dg(d)+12),b*4,'sine',.035,.6));
  if(T.bell&&bar===0&&bi===0&&Math.random()<.5)note(t,mid(dg(c[0])+24),b*2.5,'sine',.045,.02);
  if(T.tick&&bi===2)note(t,mid(dg(c[1])+31),b*.12,'sine',.03,.005);
  if(T.arp){
   for(let k=0;k<2;k++){const d=c[(bi+k)%3];note(t+k*b/2,mid(dg(d)+12),b*.45,T.lead,.04,.01)}}
  else if(T.motif&&!gapOn){
   const mo=T.medley?MEDLEY[bar]:T.motif,L=mo.length,idx=T.reverse?L-1-(s%L):s%L,m=mo[idx];
   if(m!==null&&m!==undefined){
    let oct=(T.octave?12:0)+(T.glitch&&Math.random()<.35?(Math.random()<.5?-12:12):0);
    const f=mid(dg(m)+12+oct),d=b*(T.stacc?.35:.9);
    if(T.lead==='piano')piano(t,f,d,.05);
    else if(T.lead==='harpsi')harpsi(t,f,d,.05);
    else note(t,f,d,T.lead,.07,.02);
    if(T.echo)note(t+b*.5,f,b*.6,T.lead,.035,.02)}}
  if(T.melo&&!T.motif&&!T.arp&&Math.random()<.4)note(t,mid(dg(c[Math.floor(Math.random()*3)])+12),b*1.4,'sine',.06,.04)}
 /* планировщик: раз в 120 мс ставит ноты на 0,35 с вперёд по часам контекста */
 /* удар для рисунка: 1 в момент удара, гаснет за 0.18 с. Со звуком — по часам аудио (к биту), без звука — по часам стены */
 function beatKick(){
  if(bgd)return 0;
  const T=cfg(name,chap)||{bpm:100},len=60/T.bpm;let since;
  if(ac&&timer){const ct=ac.currentTime;while(beatQ.length&&beatQ[0]<=ct)beatLast=beatQ.shift();if(beatLast==null)return 0;since=ct-beatLast}
  else since=(performance.now()/1000)%len;
  return Math.max(0,1-since/.18)}
 function sched(){
  if(!ac||!on||bgd)return;
  const horizon=ac.currentTime+.35;
  if(nextT<ac.currentTime)nextT=ac.currentTime+.05;
  while(nextT<horizon){beat(nextT,step);beatQ.push(nextT);if(beatQ.length>64)beatQ.shift();nextT+=60/(cfg(name,chap)||{bpm:80}).bpm;step++}}
 const audible=()=>on&&!bgd&&!!cfg(name,chap);
 function fade(){
  if(!bus)return;
  const T=cfg(name,chap);
  const v=audible()&&T?(ducked?.3:1)*T.vol*.55*LOUD:0;
  bus.gain.setTargetAtTime(v,ac.currentTime,.25)}
 function go(){
  const a=ctx();if(!a)return;
  if(a.state==='suspended'&&!bgd&&!document.hidden)a.resume();
  if(!timer){nextT=a.currentTime+.1;timer=setInterval(sched,120)}
  fade()}
 function halt(){if(timer){clearInterval(timer);timer=0}fade()}
 function sync(){audible()?go():halt()}
 /* перезапуск такта с мировой секунды t (уровни-ритм, 0.19.0): удар музыки совпадает с сеткой препятствий */
 function restartAt(t){
  if(!audible())return;const a=ctx();if(!a)return;
  /* 0.20.4: такт уже идёт (переход к следующему уровню, выход из паузы, смерть) — не сбрасываем: музыка не обрывается и не начинается сначала */
  if(timer)return;
  go();
  const len=60/(cfg(name,chap)||{bpm:80}).bpm,tt=Math.max(0,+t||0),k=Math.ceil(tt/len-1e-9);
  step=k;nextT=a.currentTime+(k*len-tt)+.03;
 }
 /* выход из приложения: остановить планировщик и контекст; возврат — запустить */
 function bgOff(){bgd=true;if(ac){halt();try{if(ac.state==='running')ac.suspend()}catch(e){}}}
 function bgOn(){if(!bgd&&!document.hidden)return;bgd=false;if(ac){try{if(ac.state==='suspended'&&!document.hidden)ac.resume()}catch(e){}}sync()}
 document.addEventListener('visibilitychange',()=>{document.hidden?bgOff():bgOn()});
 window.addEventListener('pagehide',bgOff);
 window.addEventListener('blur',bgOff);
 window.addEventListener('pageshow',bgOn);
 window.addEventListener('focus',bgOn);
 const unlock=()=>{if(!ac)ctx();if(ac&&ac.state==='suspended'&&!bgd&&!document.hidden)ac.resume();if(audible())go()};
 ['pointerdown','keydown'].forEach(e=>document.addEventListener(e,unlock,{passive:true}));
 return{
  ctx,
  /* play(name,chapter): 'menu' | 'play' | 'boss1'…'boss10'; при замке в бою меню не начинается */
  play(n,chapter){if(!cfg(n,chapter))return;if(locked&&n==='menu')return;name=n;chap=Math.max(1,Math.min(10,(chapter|0)||1));sync()},
  /* lock(true) — идёт уровень или бой: меню не звучит, пока не снят замок */
  restart(t){restartAt(t)},
  lock(v){locked=!!v},
  setEnabled(v){on=!!v;sync()},
  duck(v){ducked=!!v;fade()},
  beatKick,
  state(){return{ctx:!!ac,running:!!ac&&ac.state==='running',on,track:name,chap,locked,bgd,playing:!!timer}}}})();

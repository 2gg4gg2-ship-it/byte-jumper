/* ===== music.js: фоновая музыка (слой 3, звук). Синтез в WebAudio, без файлов =====
   Звучат три вида дорожек: 'menu' (меню, уровни, архив, история), 'play' (уровень) и 'boss1'…'boss10' (бой).
   У каждого босса своя дорожка: лад, темп, тембр, аккорды и мотив выбраны по его описанию в story.js
   (ночная свалка — низко и медленно, Колосс переполнения — жёстко и громко, Пакетный шторм — быстро, и т.д.).
   Основа «play» сдвигается по главам (натуральный минор). Громкость — тихий фон: ниже сигналов.
   Переключатель «Звук» (sv.snd) выключает и музыку, и сигналы. Пауза приглушает (duck).
   Сворачивание приложения приостанавливает контекст. Контекст создаётся по первому касанию экрана:
   WebView и Chrome не дают звук без жеста. До касания музыка молчит. */
const GameMusic=(()=>{
 const SCALES={min:[0,2,3,5,7,8,10],phry:[0,1,3,5,7,8,10],dor:[0,2,3,5,7,9,10],lyd:[0,2,4,6,7,9,11],mix:[0,2,4,5,7,9,10],hmin:[0,2,3,5,7,8,11],chrom:[0,1,4,5,7,8,11]};
 const SHIFT=[0,2,-2,3,-3,5,-5,2,-4,-1];       /* сдвиг основы «play» по главам 1–10 (полутона) */
 const TR={
  menu:{bpm:72,root:57,scale:'min',chords:[[0,2,4],[5,0,2],[3,5,0],[4,6,1]],pulse:0,melo:.35,vol:.42,lead:'triangle',bass:'triangle'},
  play:{bpm:96,root:57,scale:'min',chords:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],pulse:1,melo:.5,vol:.5,lead:'triangle',bass:'triangle',shift:1},
  /* 1 · Потерянный Страж (404, ночная свалка, туман): медленно, редкие колокольчики, мотив растерянный */
  boss1:{bpm:84,root:45,scale:'min',chords:[[0,2,4],[5,0,2],[3,5,0],[4,6,1]],pulse:0,melo:0,vol:.5,lead:'sine',bass:'triangle',motif:[0,null,-1,null,0,null,2,null],bell:1},
  /* 2 · Колосс Переполнения (Overflow, башня, фиолетовое небо): жёстко, давящий бас, удары по полу */
  boss2:{bpm:124,root:40,scale:'phry',chords:[[0,1,3],[0,1,3],[5,0,2],[4,6,1]],pulse:2,melo:0,vol:.6,lead:'square',bass:'sawtooth',motif:[0,1,0,-2,0,1,-1,0],stomp:1},
  /* 3 · Хозяин Устаревшего Кэша (Stale, галерея зеркал): эхо-повторы мотива, как отражения */
  boss3:{bpm:100,root:50,scale:'dor',chords:[[0,2,4],[3,5,0],[0,2,4],[3,5,0]],pulse:1,melo:0,vol:.55,lead:'triangle',bass:'sine',motif:[0,2,4,2,0,-2,0,2],echo:1},
  /* 4 · Пакетный Шторм (Таймаут, световые пакеты, оптоволокно): быстрые арпеджио, как поток */
  boss4:{bpm:150,root:53,scale:'lyd',chords:[[0,2,4],[4,6,1],[0,2,4],[5,0,2]],pulse:1,melo:0,vol:.5,lead:'square',bass:'triangle',motif:[0,2,4,6,4,2,0,2],arp:1},
  /* 5 · Монарх Лимита (429, золотые весы, трон): торжественно, мажорный мидийский лад, удвоение октавой */
  boss5:{bpm:108,root:52,scale:'mix',chords:[[0,2,4],[5,0,2],[3,5,0],[4,6,1]],pulse:1,melo:0,vol:.55,lead:'triangle',bass:'triangle',motif:[0,2,4,2,4,6,4,2],octave:1},
  /* 6 · Стиратель Реестра (Красная Команда, стеллажи, красные метки): маршевый ритм, короткие удары */
  boss6:{bpm:130,root:47,scale:'min',chords:[[0,2,4],[0,2,4],[5,0,2],[4,6,1]],pulse:2,melo:0,vol:.55,lead:'square',bass:'square',motif:[0,0,2,0,-1,0,2,0],hat:1,stacc:1},
  /* 7 · Тень (Фоновый процесс, негатив мира): тёмный гармонический минор, мотив идёт назад, редкие щелчки */
  boss7:{bpm:90,root:42,scale:'hmin',chords:[[0,2,4],[0,-2,-4],[0,2,4],[-1,1,3]],pulse:0,melo:0,vol:.5,lead:'sine',bass:'sine',motif:[4,2,0,-1,0,2,4,null],reverse:1,tick:1},
  /* 8 · Летописец Забвения (Дамп Ядра, hex-дождь): хроматика, сбои высоты, шум */
  boss8:{bpm:140,root:49,scale:'chrom',chords:[[0,2,4],[1,3,5],[0,2,4],[3,5,0]],pulse:2,melo:0,vol:.5,lead:'sawtooth',bass:'square',motif:[0,3,1,5,2,4,0,6],glitch:1,hat:1},
  /* 9 · Страж Тишины (Паника, синий экран «:(»): низкий дрон и длинные ноты, почти без ритма */
  boss9:{bpm:70,root:36,scale:'phry',chords:[[0,1,3],[0,1,3],[0,1,3],[0,1,3]],pulse:0,melo:0,vol:.4,lead:'sine',bass:'sine',motif:[0,null,null,null,1,null,null,null],drone:1,long:1},
  /* 10 · последний босс (имя — в story.js): ровный сильный ритм, эхо */
  boss10:{bpm:128,root:44,scale:'dor',chords:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],pulse:2,melo:0,vol:.55,lead:'square',bass:'sawtooth',motif:[0,4,2,4,6,4,2,0],echo:1}
 };
 const LOUD=1.8;                               /* громкость +80% ко всей музыке */
 let ac=null,bus=null,lp=null,nb=null,on=false,ducked=false,track='menu',chap=1,timer=0,nextT=0,step=0;
 const mid=m=>440*Math.pow(2,(m-69)/12);
 function ctx(){
  if(ac)return ac;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{ac=new C()}catch(e){return null}
  lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;lp.Q.value=.5;
  bus=ac.createGain();bus.gain.value=0;lp.connect(bus);bus.connect(ac.destination);
  return ac}
 function note(t,f,dur,type,vol,atk){
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=type||'triangle';o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(atk||.02));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(lp);o.start(t);o.stop(t+dur+.05)}
 /* короткий шум (удар по «тарелке»); буфер создаётся один раз */
 function hit(t,vol,dur){
  if(!nb){nb=ac.createBuffer(1,Math.floor(ac.sampleRate*.2),ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const src=ac.createBufferSource(),g=ac.createGain();src.buffer=nb;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  src.connect(g);g.connect(lp);src.start(t);src.stop(t+dur+.02)}
 /* один удар (четверть) выбранной дорожки: аккорд, бас, пульс, мотив или арпеджио, особые приёмы босса */
 function beat(t,s){
  const T=TR[track],b=60/T.bpm,bar=Math.floor(s/4)%4,bi=s%4,c=T.chords[bar];
  const sc=SCALES[T.scale]||SCALES.min,root=T.root+(T.shift?SHIFT[(chap-1)%10]:0);
  const dg=d=>root+sc[((d%7)+7)%7]+12*Math.floor(d/7);
  const cw=T.chordWave||'triangle';
  if(bi===0){
   c.forEach(d=>note(t,mid(dg(d)+12),b*3.8,cw,.018,.5));
   note(t,mid(dg(c[0])-12),b*(T.long?3.9:3.6),T.bass,.09,.03)}
  if(T.pulse>0&&(bi===1||bi===3))note(t,mid(dg(c[1])+12),b*.45,'triangle',.022,.01);
  if(T.pulse>1&&bi===2)note(t,mid(dg(c[2])+24),b*.3,'square',.01,.005);
  if(T.stomp&&(bi===0||bi===2))note(t,mid(root-12),b*.25,'square',.06,.005);
  if(T.hat)hit(t,bi%2?.05:.03,b*.12);
  if(T.drone&&bi===0)note(t,mid(dg(c[0])-24),b*4,'sine',.07,.3);
  if(T.bell&&bar===0&&bi===0&&Math.random()<.5)note(t,mid(dg(c[0])+24),b*2.5,'sine',.035,.02);
  if(T.tick&&bi===2)note(t,mid(dg(c[1])+31),b*.12,'sine',.02,.005);
  if(T.arp){
   for(let k=0;k<2;k++){const d=c[(bi+k)%3];note(t+k*b/2,mid(dg(d)+12),b*.45,T.lead,.03,.01)}}
  else if(T.motif){
   const L=T.motif.length,idx=T.reverse?L-1-(s%L):s%L,m=T.motif[idx];
   if(m!==null&&m!==undefined){
    let oct=(T.octave?12:0)+(T.glitch&&Math.random()<.35?(Math.random()<.5?-12:12):0);
    note(t,mid(dg(m)+12+oct),b*(T.stacc?.35:.9),T.lead,.05,.02);
    if(T.echo)note(t+b*.5,mid(dg(m)+12+oct),b*.6,T.lead,.025,.02)}}
  if(T.melo>0&&!T.motif&&!T.arp&&Math.random()<T.melo*(bi===0?.4:1)){
   const d=c[Math.floor(Math.random()*3)]+(Math.random()<.3?2:0);
   note(t,mid(dg(d)+12),b*1.4,'sine',.05,.04)}}
 /* планировщик: раз в 120 мс ставит ноты на 0,35 с вперёд по часам контекста (не по таймеру кадров) */
 function sched(){
  if(!ac||!on)return;
  const horizon=ac.currentTime+.35;
  if(nextT<ac.currentTime)nextT=ac.currentTime+.05;
  while(nextT<horizon){beat(nextT,step);nextT+=60/TR[track].bpm;step++}}
 /* звучат меню, уровень и все боссы */
 const audible=()=>on&&!!TR[track];
 function fade(){
  if(!bus)return;
  const v=audible()?(ducked?.3:1)*TR[track].vol*.55*LOUD:0;
  bus.gain.setTargetAtTime(v,ac.currentTime,.35)}
 function go(){
  const a=ctx();if(!a)return;
  if(a.state==='suspended'&&!document.hidden)a.resume();
  if(!timer){nextT=a.currentTime+.1;timer=setInterval(sched,120)}
  fade()}
 function halt(){if(timer){clearInterval(timer);timer=0}fade()}
 function sync(){audible()?go():halt()}
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(on&&ac.state==='suspended')ac.resume()});
 const unlock=()=>{if(!ac)ctx();if(ac&&ac.state==='suspended'&&!document.hidden)ac.resume();if(audible())go()};
 ['pointerdown','keydown'].forEach(e=>document.addEventListener(e,unlock,{passive:true}));
 return{
  ctx,
  play(name,chapter){if(!TR[name])return;track=name;chap=Math.max(1,Math.min(10,(chapter|0)||1));sync()},
  setEnabled(v){on=!!v;sync()},
  duck(v){ducked=!!v;fade()},
  state(){return{ctx:!!ac,running:!!ac&&ac.state==='running',on,track,chap,playing:!!timer}}}})();

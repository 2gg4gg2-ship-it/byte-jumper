/* ===== music.js: фоновая музыка (слой 3, звук). Синтез в WebAudio, без файлов =====
   Три дорожки записаны, звучит только 'menu' (меню, уровни, архив, история). 'play' (уровень) и 'boss' (бой) пока молчат: их свои мелодии — отдельная задача.
   Основа сдвигается по главам: у каждой главы своя окраска, в одной тональной семье (минор, натуральный лад).
   Громкость — тихий фон: ниже сигналов. Переключатель «Звук» (sv.snd) выключает и музыку, и сигналы.
   Пауза приглушает (duck); сворачивание приложения приостанавливает контекст.
   Контекст создаётся по первому касанию экрана: WebView и Chrome не дают звук без жеста. До касания музыка молчит. */
const GameMusic=(()=>{
 const SCALE=[0,2,3,5,7,8,10];                 /* натуральный минор, полутона от основы */
 const SHIFT=[0,2,-2,3,-3,5,-5,2,-4,-1];       /* сдвиг основы по главам 1–10 (полутона) */
 const TR={
  menu:{bpm:72,root:57,chords:[[0,2,4],[5,0,2],[3,5,0],[4,6,1]],pulse:0,melo:.35,vol:.42},
  play:{bpm:96,root:57,chords:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],pulse:1,melo:.5,vol:.5},
  boss:{bpm:124,root:52,chords:[[0,2,4],[0,1,3],[5,0,2],[4,6,1]],pulse:2,melo:.6,vol:.6}};
 const LOUD=1.8;                               /* громкость +80% ко всей музыке */
 let ac=null,bus=null,lp=null,on=false,ducked=false,track='menu',chap=1,timer=0,nextT=0,step=0;
 const mid=m=>440*Math.pow(2,(m-69)/12);
 const deg=(root,d)=>root+SCALE[((d%7)+7)%7]+12*Math.floor(d/7);
 function ctx(){
  if(ac)return ac;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{ac=new C()}catch(e){return null}
  lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;lp.Q.value=.5;
  bus=ac.createGain();bus.gain.value=0;lp.connect(bus);bus.connect(ac.destination);
  return ac}
 function note(t,f,dur,type,vol,atk){
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(atk||.02));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(lp);o.start(t);o.stop(t+dur+.05)}
 /* один удар (четверть): аккорд и бас в начале такта, пульсация, мотив */
 function beat(t,s){
  const T=TR[track],b=60/T.bpm,bar=Math.floor(s/4)%4,bi=s%4,root=T.root+SHIFT[(chap-1)%10],c=T.chords[bar];
  if(bi===0){
   c.forEach(d=>note(t,mid(deg(root,d)+12),b*3.8,'triangle',.018,.5));
   note(t,mid(deg(root,c[0])-12),b*3.6,'sine',.09,.03)}
  if(T.pulse>0&&(bi===1||bi===3))note(t,mid(deg(root,c[1])+12),b*.45,'triangle',.022,.01);
  if(T.pulse>1&&bi===2)note(t,mid(deg(root,c[2])+24),b*.3,'square',.01,.005);
  if(Math.random()<T.melo*(bi===0?.4:1)){
   const d=c[Math.floor(Math.random()*3)]+(Math.random()<.3?2:0);
   note(t,mid(deg(root,d)+12),b*1.4,'sine',.05,.04)}}
 /* планировщик: раз в 120 мс ставит ноты на 0,35 с вперёд по часам контекста (не по таймеру кадров) */
 function sched(){
  if(!ac||!on)return;
  const horizon=ac.currentTime+.35;
  if(nextT<ac.currentTime)nextT=ac.currentTime+.05;
  while(nextT<horizon){beat(nextT,step);nextT+=60/TR[track].bpm;step++}}
 /* звучит только меню: в уровнях и боссах музыка молчит */
 const audible=()=>on&&track==='menu';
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

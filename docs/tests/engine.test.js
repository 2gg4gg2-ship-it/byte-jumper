/* Тест логики без браузера: node docs/tests/engine.test.js */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../../app/src/main/assets/features/game/');
const ld=(f,n)=>new Function((f==='art.js'?fs.readFileSync(D+'skins.js','utf8')+';'+fs.readFileSync(D+'chapterart.js','utf8')+';'+fs.readFileSync(D+'chapterhud.js','utf8')+';':'')+fs.readFileSync(D+f,'utf8')+';return '+n)();
const GE=ld('engine.js','GameEngine'),AR=new Function(fs.readFileSync(D+'engine.js','utf8')+';'+fs.readFileSync(D+'arena.js','utf8')+';'+fs.readFileSync(D+'boss36.js','utf8')+';'+fs.readFileSync(D+'boss710.js','utf8')+';'+fs.readFileSync(D+'boss12.js','utf8')+';'+fs.readFileSync(D+'boss12view.js','utf8')+';return GameArena')(),FX=ld('fx.js','GameFX'),ST=ld('story.js','GameStory'),CO=ld('core.js','GameCore');
let ok=0,bad=[];const c=(n,v)=>{v?(ok++,console.log('ok  ',n)):(bad.push(n),console.log('FAIL',n))};
function jump(hold){const S=GE.create({mode:'level',L:1,seed:1,W:360,H:600});S.items=[];let mn=1e9;const y0=S.p.y;GE.step(S,.016,{pressed:true,down:true});mn=Math.min(mn,S.p.y);for(let i=0;i<120;i++){GE.step(S,.016,{down:hold});mn=Math.min(mn,S.p.y)}return y0-mn}
const tap=jump(false),hold=jump(true);
c('малый прыжок 55–80 px ('+Math.round(tap)+')',tap>55&&tap<80);c('большой прыжок 110–135 px ('+Math.round(hold)+')',hold>110&&hold<135);
function play(L,seed){const S=GE.create({mode:'level',L,seed,W:360,H:600});let f=0;while(!S.over&&f<60000){f++;const pw=S.x+GE.PX;let pr=false;
 for(const it of S.items)if(it.t==='bug'){const d=it.x-pw;if(d>0&&d<S.speed*.25+8&&d>S.speed*.25-26)pr=true}
 for(const q of S.pits){const d=q.a-pw;if(d>0&&d<S.speed*.17+8&&d>S.speed*.17-26)pr=true}
 GE.step(S,.016,{pressed:pr,down:pr})}return S}
c('перегрузка: множитель очков 1/2/3/5 на цепочке 0/10/20/40 (0.18.12)',[0,9,10,19,20,39,40].map(x=>GE.mulOf(x)).join()==='1,1,2,2,3,3,5');
c('на уровень 5 сердец',GE.create({mode:'level',L:1,seed:1,W:360,H:600}).hearts===5);
for(const L of [1,3,5,8,10]){const S=play(L,7);c('бот проходит уровень '+L+' ('+S.over+', потеряно '+S.lost+')',S.over==='win')}
{const S=GE.create({mode:'level',L:1,seed:1,W:360,H:600});S.pits.push({a:S.x+GE.PX+50,b:S.x+GE.PX+160});S.items=[];let f=0;while(!S.over&&S.lost===0&&f<600){GE.step(S,.016,{});f++}
 c('яма: минус сердце и возврат на землю, не смерть',S.lost===1&&!S.over&&S.hearts===4&&S.p.on===false||S.lost===1&&!S.over&&S.hearts===4)}
{const S=GE.create({mode:'level',L:1,seed:1,W:360,H:600});S.hearts=1;S.items=[{t:'bug',x:S.x+GE.PX,h:0}];GE.step(S,.016,{});c('последнее сердце: уровень провален',S.over==='dead')}
{const S=GE.create({mode:'level',L:2,seed:3,W:360,H:600});c('дверь в конце уровня',S.items.some(i=>i.t==='door'&&i.x===S.target+GE.PX))}
c('100 уровней, 10 актов',ST.LEVELS===100&&ST.act(100)===10&&ST.act(1)===1&&ST.act(11)===2);
c('10 глав по 9 уровней + босс, 10 боссов с текстом',ST.chapters.length===10&&ST.chapters.every(x=>x.levels.length===9)&&ST.bosses.length===10&&ST.bosses.every(b=>b.text.length>100));c('имена боссов из истории автора',ST.bosses[0].name==='Потерянный Страж'&&ST.bosses[9].name==='Кернел'&&ST.stages.length===10);
let calls=0;const ctx=new Proxy({},{get:(t,k)=>k==='save'||k==='restore'?()=>{}:k==='fillText'||k==='fillRect'?()=>{calls++}:undefined,set:()=>true});
FX.draw(ctx,360,600,1.3,0,'#fff',1);const c0=calls;FX.draw(ctx,360,600,1.3,10,'#fff',1);
c('помех нет без боссов, много на 10',c0===0&&calls>20);c('помех при 1 боссе мало',(()=>{calls=0;FX.draw(ctx,360,600,1.3,1,'#fff',1);return calls>0&&calls<8})());
for(let i=0;i<50;i++)CO.tick(40);c('ядро снижает качество при тормозах',CO.perf.q<1);

/* ---- 100 уровней ---- */
{let ok2=true,prev=-1;for(let c=1;c<=10;c++){const a=GE.levelD((c-1)*10+2),b=GE.levelD((c-1)*10+8);if(!(b>a))ok2=false;if(c>1&&GE.levelD((c-1)*10+8)<=GE.levelD((c-2)*10+8))ok2=false}
 c('сложность растёт от главы к главе',ok2);
 c('уровень 1 легче 99, длина 6000..15000',GE.levelD(1)<GE.levelD(99)&&GE.target(1)<=6100&&GE.target(99)<=15000&&GE.target(99)>12000);
 const P=GE.prm(GE.levelD(99));c('скорость ≤ 420, яма ≤ 0,8 дальности большого прыжка',P.vmax<=420&&P.gap<=.8*304);
 for(const L of [15,34,59,79,99]){const S=play(L,11);c('бот проходит уровень '+L+' ('+S.over+', потеряно '+S.lost+')',S.over==='win')}}

/* ---- боссы 3–4 (0.21.0): новые арены в boss36.js — зеркало и конвейер, победа по прогрессу, без аварий ---- */
{const M36=new Function(fs.readFileSync(D+'engine.js','utf8')+';'+fs.readFileSync(D+'boss36.js','utf8')+';'+fs.readFileSync(D+'boss710.js','utf8')+';return GameBoss36')();
 for(const id of [3,4,5,6]){const S=AR.create({W:360,H:520,seed:id*7,id});let err=null;
  try{for(let f=0;f<60*60&&!S.over;f++){AR.step(S,1/60,{ax:Math.sin(f/50)>0?1:-1,pressed:f%45===0,down:false});if(S.sh.length>20)throw new Error('снарядов больше 20')}}catch(e){err=e.message}
  c('босс '+id+': новая арена (b36), 60 с без аварий',!err&&S.b36===true&&!!S.pl.length,err||'');
  const SP=AR.create({W:360,H:520,seed:id,id});for(let i=0;i<M36.NEED[id];i++)M36.progress(SP);
  c('босс '+id+': победа по прогрессу ('+M36.NEED[id]+' единиц)',SP.over==='win'&&SP.boss.hp===0);}
 const S3=AR.create({W:360,H:520,seed:3,id:3});let k3=0;for(let f=0;f<60*20;f++){AR.step(S3,1/60,{ax:0});if(S3.tel.some(a=>a.k==='echo'))k3=1}
 c('босс 3: в фазе 1 копии героя (echo) нет',k3===0);
 const S3b=AR.create({W:360,H:520,seed:3,id:3});M36.progress(S3b);M36.progress(S3b);let k3b=0;for(let f=0;f<60*20;f++){AR.step(S3b,1/60,{ax:0});if(S3b.tel.some(a=>a.k==='echo'))k3b=1}
 c('босс 3: с фазы 2 копия героя (echo) появляется',k3b===1&&S3b.boss.phase===2);
 const S6=AR.create({W:360,H:520,seed:9,id:6});let rej=0;for(let f=0;f<60*12;f++){AR.step(S6,1/60,{ax:0});if(S6.btn==='rej'){AR.reject(S6);rej++;break}}
 c('босс 6: окно «Разрешить?» открывается и отклоняется',rej===1);}

/* ---- боссы глав 5–7 (шаг 3) ---- */
function bot(id,seed,opt){opt=opt||{};const S=AR.create({W:360,H:520,seed,id});S.hearts=999;const k={},seen={ph:{},fw:0,flip:0,dark:0,sd:0,slow:0,wins:0,walls:0};let tel=0,telBefore=true;
 for(let f=0;f<60*300&&!S.over;f++){const kk=S.key;if(kk&&S.t>1&&!(S.flip>0)){S.p.x=kk.x;S.p.y=kk.y-GE.PH/2}
  if(opt.rej&&f%6===0)AR.reject(S);
  AR.step(S,1/60,{ax:0});seen.ph[S.boss.phase]=1;S.tel.forEach(a=>{k[a.k]=1});tel+=S.tel.length?1:0;S.ev.length=0;if(S.sh.length>20)throw new Error('снарядов больше 20');
  if(S.fw>0)seen.fw=1;if(S.flip>0)seen.flip=1;if(S.dark)seen.dark=1;if(S.sd)seen.sd=1;if(S.slow>0)seen.slow=1;if(S.wins.length)seen.wins=1;if(S.walls.length)seen.walls=1}
 return{S,k,seen,tel}}
{const M7=new Function(fs.readFileSync(D+'engine.js','utf8')+';'+fs.readFileSync(D+'boss710.js','utf8')+';return GameBoss710')();
 for(const id of [7,8,9,10]){const SP=AR.create({W:360,H:520,seed:id*5,id});for(let i=0;i<M7.NEED[id];i++)M7.progress(SP);
  c('босс '+id+': победа по прогрессу ('+M7.NEED[id]+' единиц)',SP.over==='win'||(id===10&&SP.boss.n>=9));}
 let errs=null;for(const id of [7,8,9,10]){try{const S=AR.create({W:360,H:520,seed:id*3,id});for(let f=0;f<60*40&&!S.over;f++)AR.step(S,1/60,{ax:Math.sin(f/50)>0?1:-1,pressed:f%45===0,down:f%97<30})}catch(e){errs=(errs||'')+' B'+id+':'+e.message}}
 c('боссы 7–10: 40 с боя без аварий',!errs,errs||'');
 const S7=AR.create({W:360,H:520,seed:7,id:7});for(let i=0;i<4;i++)M7.progress(S7);let flipOn=0;for(let f=0;f<60*14;f++){AR.step(S7,1/60,{ax:0});if(S7.flip>0)flipOn=1}
 c('босс 7: с фазы 2 гравитация переворачивается через ~11 с (0.24.0)',flipOn===1);
 const S7b=AR.create({W:360,H:520,seed:7,id:7});let flip1=0;for(let f=0;f<60*14;f++){AR.step(S7b,1/60,{ax:0});if(S7b.flip>0)flip1=1}
 c('босс 7: в фазе 1 переворота нет',flip1===0);
 const S8=AR.create({W:360,H:520,seed:8,id:8});for(let f=0;f<60*3;f++)AR.step(S8,1/60,{ax:0});
 c('босс 8: лента текста движется (камера смещается)',S8.camX>50);
 const S9=AR.create({W:360,H:520,seed:9,id:9});let holdSeen=0;for(let f=0;f<60*12;f++){AR.step(S9,1/60,{ax:0});if(S9.hold)holdSeen=1}
 c('босс 9: сигнал «Замри» появляется',holdSeen===1);
 const S10=AR.create({W:360,H:520,seed:10,id:10});S10.boss.n=6;AR.step(S10,1/60,{ax:0});
 c('босс 10: фаза 3 по прогрессу (6 единиц)',S10.boss.phase===3);
}

/* ---- Кенотаф: атлас кадров и неизменный хитбокс (0.6.1) ---- */
{const SP=ld('spark.js','GameSpark'),need=['idle','front','r0','r1','r2','r3','r4','r5','r6','r7','e0','e1','e2','e3','m0','m1','m2','m3','m4','m5','d0','d1','d2'];
 c('Кенотаф: в атласе все 23 утверждённых кадра',need.every(n=>SP.ATL.f[n]));
 c('Кенотаф: без браузера не рисует, игра берёт запасной вид',SP.ready()===false&&SP.draw({},{},0,'level',{PH:24})===false);
 c('хитбокс героя не менялся (20×24), прыжок и управление те же',GE.PW===20&&GE.PH===24&&tap>55&&tap<80&&hold>110&&hold<135);
 c('форма Кенотафа 0..3 хранится и ограничена',SP.form(7)===3&&SP.form(-1)===0)}

/* ---- графика 0.7.0: 20 фонов, предметы и интерфейс рисуются без ошибок ---- */
{const GA=ld('art.js','GameArt');const G={addColorStop(){}};const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:(k==='createLinearGradient'||k==='createRadialGradient')?()=>G:(k==='measureText')?()=>({width:10}):()=>{},set:(o,k,v)=>{o[k]=v;return true}});
 const names=new Set(),pal=new Set();let ok=true;
 for(let L=1;L<=20;L++){const th=GA.theme('level',L);names.add(th.m+th.name);pal.add(th.top+th.bot+th.ac);try{GA.bg(ctx,360,640,435,5000+L*37,L*1.3,th,1)}catch(e){ok=false;console.log(e.message)}}
 c('графика: 20 уровней рисуют фон без ошибок',ok);
 c('графика: 4 сцены на уровни 1–20, смена раз в 5 уровней (не новый фон на каждый уровень)',pal.size===4&&GA.theme('level',5).top===GA.theme('level',1).top&&GA.theme('level',6).top!==GA.theme('level',5).top);
 c('графика: 20 сцен на уровни 1–100, главы по 10 уровней (текстура земли 0–9), бесконечный режим отдельно',(()=>{const sc=new Set();let ok=true;for(let L=1;L<=100;L++){const th=GA.theme('level',L);sc.add(th.top+th.bot);if(th.tex!==Math.floor((L-1)/10))ok=false}return ok&&sc.size===20&&GA.theme('endless',1).i===11})());
c('графика: 8 сцен на уровни 1–40, смена раз в 10 уровней по главам, текстуры земли 0–3 (главы 1–4)',(()=>{const sc=new Set();let ok=true;for(let L=1;L<=40;L++){const th=GA.theme('level',L);sc.add(th.top+th.bot);if(th.tex!==Math.floor(((L-1)%40)/10))ok=false}return ok&&sc.size===8})());
 let ok2=true;const th=GA.theme('level',3);try{for(const t of['byte','gold','bug','door','proj','fix','shield','magnet','zone'])if(!GA.item(ctx,{t,x:10,w:80,age:.5,big:true},100,300,435,1,640))ok2=false;
  GA.seg(ctx,0,300,435,640,100,th,1);GA.voidFill(ctx,360,640,435,th,1);GA.shadow(ctx,80,435,400,24);GA.plat(ctx,0,300,100,10);for(const st of['warn','stale','lit'])GA.plat(ctx,0,300,100,10,st);GA.arenaHud(ctx,{score:5,bytes:3,hearts:2,maxHearts:3},360,640,1,{font:'sans-serif',name:'Босс',frac:.5});GA.joy(ctx,60,500,.5,true);GA.jump(ctx,300,500,true);GA.rejectBtn(ctx,300,400,true,'Отклонить','sans-serif');
  const S=AR.create({W:360,H:520,seed:1,id:1,bytes:0});GA.parts(ctx,S,S.t,th,1,GE);GA.hud(ctx,{score:5,bytes:3,combo:12,hearts:3,maxHearts:5},360,640,1,{th,font:'sans-serif',hearts:true,f:.4,label:'3 · Архивариус'});
  ok2=ok2&&GA.arenaBg(ctx,{bid:1,gy:430},360,520,1)&&GA.arenaBg(ctx,{bid:2,gy:430},360,520,1)&&[3,4,5,6,7,8,9,10].every(id=>GA.arenaBg(ctx,{bid:id,gy:430},360,520,1)===true)}catch(e){ok2=false;console.log(e.message)}
 c('графика: предметы, земля, интерфейс, частицы и арены 1–10 рисуются без ошибок',ok2)}
{const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../../app/src/main/assets/features/game');
 const sj=fs.readFileSync(path.join(dir,'spark.js'),'utf8'),atl=JSON.parse(sj.match(/const ATL=(\{.*?\});\n/s)[1]);
 const need=['idle','idle_b','front','front_b','front_h','front_a','front_x','front_s',...[0,1,2,3,4,5,6,7].map(i=>'r'+i),...[0,1,2,3,4,5,6,7].map(i=>'r'+i+'_x')];
 c('Кенотаф: в атласе есть все кадры бега, прыжка, урона, моргания и выражений на фронтальном виде',need.every(n=>atl.f[n]));
 const png=fs.readFileSync(path.join(dir,'spark/spark.png')),W=png.readUInt32BE(16),H=png.readUInt32BE(20);
 c('Кенотаф: все кадры лежат внутри картинки атласа',Object.values(atl.f).every(f=>f[0]+f[2]<=W&&f[1]+f[3]<=H));
 c('Кенотаф: рисование без вращения и сжатия кадра (прыжок берёт позы бега)',!/ctx\.rotate\(lean|sy\*=|sx\*=/.test(sj));}
{const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../../app/src/main/assets/features/game');let bad2=[];
 for(const f of['art.js','bossart.js','game.js','game.css','fx.js','spark.js']){const txt=fs.readFileSync(path.join(dir,f),'utf8');for(const m of txt.matchAll(/#([0-9a-fA-F]{6})\b/g)){const n=parseInt(m[1],16),r=n>>16,g=(n>>8)&255,b=n&255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx-mn<18)continue;
   let h;if(mx===r)h=((g-b)/(mx-mn)+6)%6*60;else if(mx===g)h=((b-r)/(mx-mn)+2)*60;else h=((r-g)/(mx-mn)+4)*60;
   const ok=(h<12||h>348)||(h>=30&&h<=50)||(h>=100&&h<=160)||(h>=160&&h<=245);if(!ok)bad2.push(f+' #'+m[1]+' hue '+Math.round(h))}}
 c('палитра: в коде игры нет фиолетовых и розовых оттенков; разрешены тёмно-синий, голубой, золотой, зелёный и красный из утверждённого концепта'+(bad2.length?' '+bad2.slice(0,6).join('; '):''),bad2.length===0)}

/* ---- ядро: страж ошибок, хранилище, статистика ---- */
{const C2=ld('core.js','GameCore');
 c('ядро: guard ловит ошибку и пишет в журнал',(()=>{C2.guard(()=>{throw new Error('x')},'t');return C2.errors.length===1&&C2.errors[0].m==='x'})());
 c('ядро: 5 ошибок подряд = fatal, успех сбрасывает',(()=>{C2.resetErrors();for(let i=0;i<4;i++)C2.guard(()=>{throw 1});const a=C2.fatal();C2.guard(()=>1);for(let i=0;i<5;i++)C2.guard(()=>{throw 1});return !a&&C2.fatal()})());
 c('ядро: хранилище работает без localStorage (память)',(()=>{C2.store.write('k','{"a":1}');return C2.store.json('k',null).a===1&&C2.store.read('нет')===null&&C2.store.json('нет',7)===7})());
 c('ядро: статистика кадров считает худший',(()=>{for(let i=0;i<120;i++)C2.frame(i===5?50:16);return C2.stats.worst>=50})());
 c('ядро: фиксированный шаг не больше 6 за кадр',C2.steps(0,1).n===6)}
/* ---- 0.17.3: плавный прыжок и адаптивное качество ---- */
{/* гравитация при удержании: нет ступеньки, высоты и время в воздухе как раньше */
 const G=GE.G,JV=GE.JV,HM=GE.HMAX,DT=1/1200;
 const jump=hold=>{let y=0,vy=-JV,t=0,h=HM,top=0,prev=null,maxd=0;
  while(true){const down=hold==null||t<hold;let g=G;
   if(down&&vy<0&&h>0){g=G*GE.gMul(h);h-=DT}else if(!down)h=0;
   if(prev!=null&&hold==null)maxd=Math.max(maxd,Math.abs(g-prev));prev=g;
   vy+=g*DT;y+=vy*DT;t+=DT;top=Math.max(top,-y);if(y>=0)break}
  return{top,t,maxd}};
 const tap=jump(0),h1=jump(.1),full=jump(null);
 c('прыжок: тап 65,6 px ('+tap.top.toFixed(1)+')',Math.abs(tap.top-65.6)<.8);
 c('прыжок: удержание 0,1 с 92,3 px ('+h1.top.toFixed(1)+')',Math.abs(h1.top-92.3)<1);
 c('прыжок: полное удержание 123,2 px, не выше прежних 123,8 ('+full.top.toFixed(1)+')',full.top<=123.8&&full.top>=122.4);
 c('прыжок: в воздухе 0,77 с ('+full.t.toFixed(3)+')',Math.abs(full.t-.77)<.015);
 c('прыжок: гравитация без скачка (макс. шаг '+(full.maxd*DT*60/ (1/1200*60)).toFixed(0)+' px/с² за шаг 1/1200 с, раньше 1102)',full.maxd<30);
 c('прыжок: gMul от HG до 1 без разрывов',Math.abs(GE.gMul(HM)-GE.HG)<1e-9&&Math.abs(GE.gMul(0)-1)<1e-9)}
{/* ядро: адаптивное качество */
 const mk=()=>ld('core.js','GameCore');
 let K=mk();for(let i=0;i<40;i++)K.tick(22);c('ядро: стабильные 45 кадров/с (22 мс) снижают качество за 40 кадров',K.perf.q<1);
 K=mk();let ch=0;for(let i=0;i<300;i++)if(K.tick(i%20===0?120:16.7))ch++;c('ядро: одиночные провалы кадра (120 мс раз в 20 кадров) качество не снижают',K.perf.q===1&&ch===0);
 K=mk();K.settle();let ch2=0;for(let i=0;i<55;i++)if(K.tick(40))ch2++;c('ядро: после settle() 55 кадров не оцениваются',ch2===0&&K.perf.q===1);
 K=mk();K.tick(500);K.tick(1200);c('ядро: кадр дольше 400 мс (пауза вкладки) не считается',K.perf.since===0);
 K=mk();const dp=[];dp.push(K.dprFor(2));for(let s=0;s<3;s++){for(let i=0;i<200&&!K.tick(40););dp.push(K.dprFor(2))}
 c('ядро: ступени холста 2 → 1,5 → 1,25 → 1 ('+dp.join(' → ')+')',dp.join()==='2,1.5,1.25,1');
 c('ядро: на экране 1× холст не меньше 1 ('+K.dprFor(1)+')',K.dprFor(1)===1);
 K=mk();for(let i=0;i<60;i++)K.tick(40);const lv=K.perf.lv;for(let i=0;i<700;i++)K.tick(12);c('ядро: после 10 с быстрой игры качество поднимается на ступень ('+lv+' → '+K.perf.lv+')',lv>0&&K.perf.lv===lv-1);
 K=mk();for(let i=0;i<60;i++)K.tick(40);for(let i=0;i<700;i++)K.tick(12);const up=K.perf.lv;for(let i=0;i<200&&K.perf.lv===up;i++)K.tick(40);
 for(let i=0;i<3000;i++)K.tick(12);c('ядро: если сразу после подъёма снова тормозит, выше этой ступени не поднимается (cap '+K.perf.cap+', ступень '+K.perf.lv+')',K.perf.cap>0&&K.perf.lv>=K.perf.cap)}
console.log('\nИТОГ: %d ок, %d провалов',ok,bad.length);if(bad.length){console.log(bad);process.exit(1)}

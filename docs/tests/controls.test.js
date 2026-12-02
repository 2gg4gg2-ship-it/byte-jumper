/* Управление прыжком (0.20.2): источники касаний и клавиш, жесты, окна прыжка в движке. Без браузера: node docs/tests/controls.test.js.
   Логика — controls.js (GameControls); прыжок — engine.js (GameEngine.step с inp {down, pressed}). */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../../app/src/main/assets/features/game/');
const src=['engine.js','levels.js','controls.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n;\n');
const L=new Function(src+';return {GE:GameEngine,C:GameControls}')();
const GE=L.GE,C=L.C;const DT=1/60;
let ok=0,bad=[];const c=(n,v)=>{v?(ok++,console.log('ok  ',n)):(bad.push(n),console.log('FAIL',n))};

/* 1. источники: палец, мышь и клавиша независимы; одно нажатие — один фронт */
{const k=C.create();
 c('источники: пустой ввод не держится и без нажатия', !k.held()&&!k.take().pressed);
 k.down('p:1');const f1=k.take();
 c('источники: касание даёт держание и одно нажатие', f1.down&&f1.pressed);
 const f2=k.take();
 c('источники: нажатие не повторяется на следующем шаге', f2.down&&!f2.pressed);
 k.down('p:1');
 c('источники: тот же палец без отпускания не даёт второго нажатия', !k.take().pressed);
 k.up('p:1');
 c('источники: отпустили — держание кончилось', !k.held()&&!k.take().down);}
/* 2. несколько пальцев: отпускание одного не отменяет удержание другого (раньше отменяло) */
{const k=C.create();k.down('p:1');k.down('p:2');k.take();
 k.up('p:2');
 c('мульти-касание: второй палец ушёл, первый держит', k.held()&&k.take().down);
 k.up('p:1');
 c('мульти-касание: оба ушли — держания нет', !k.held());}
/* 3. клавиша и палец вместе: клавиша отпущена, палец ещё держит */
{const k=C.create();k.down('p:3');k.down('k:Space');k.take();k.up('k:Space');
 c('клавиша и палец: клавиша ушла, палец держит', k.held());}
/* 4. сброс (пауза, оверлей, потеря фокуса): держание и незаметное нажатие уходят */
{const k=C.create();k.down('p:4');k.cancel();
 const f=k.take();
 c('сброс: держание пропало', !f.down);
 c('сброс: старое нажатие не сработает после возврата', !f.pressed);
 k.down('p:4');
 c('сброс: новое касание после сброса работает', k.take().pressed);}
/* 5. жесты: горизонтальный свайп считается, дрейф при прыжке — нет */
{const W=360;
 c('жест: короткое касание — ничего', C.swipe(3,2,120,W)===0);
 c('жест: половина экрана — счётчик выхода (1)', C.swipe(0.4*W,5,300,W)===1);
 c('жест: полный свайп — выход (2)', C.swipe(0.9*W,10,300,W)===2);
 c('жест: вертикальный дрейф прыжка не считается', C.swipe(0.5*W,0.6*W,300,W)===0);
 c('жест: диагональ до 45 градусов считается', C.swipe(0.5*W,0.4*W,300,W)===1);
 c('жест: медленное движение (дольше 0,9 с) не считается', C.swipe(0.9*W,0,1000,W)===0);
 c('жест: без ширины поля — ничего', C.swipe(0.9*100,0,300,0)===0);}

/* уровень без препятствий: прыжок видно сразу */
function flat(){const S=GE.create({mode:'level',L:53,seed:1,W:360,H:640});S.items=[];S.plats=[];S.pits=[];S.genX=Infinity;S.locked=false;S.hearts=99;S.maxHearts=99;return S}
const landed=S=>S.p.on&&S.p.stand==null;
/* 6. нажатие на земле — прыжок на том же шаге физики */
{const S=flat();for(let i=0;i<30;i++)GE.step(S,DT,{});
 c('прыжок: герой стоит на земле', landed(S));
 S.ev.length=0;GE.step(S,DT,{down:true,pressed:true});
 c('прыжок: нажатие на земле даёт прыжок на том же шаге', S.ev.includes('jump')&&S.p.vy<0);}
/* 7. касание в воздухе далеко от посадки не даёт прыжка при приземлении */
{const S=flat();for(let i=0;i<30;i++)GE.step(S,DT,{});
 S.ev.length=0;GE.step(S,DT,{down:true,pressed:true});            /* взлёт */
 for(let i=0;i<20;i++){S.ev.length=0;GE.step(S,DT,{down:true})}
 S.ev.length=0;GE.step(S,DT,{down:false,pressed:true});           /* касание у вершины прыжка */
 let jumps=0;
 for(let i=0;i<400&&!landed(S);i++){S.ev.length=0;GE.step(S,DT,{down:false});if(S.ev.includes('jump'))jumps++}
 c('воздух: касание у вершины не даёт прыжка при приземлении', jumps===0);
 c('воздух: герой приземлился', landed(S));}
/* 8. касание за один-два кадра до посадки срабатывает при посадке (окно буфера) */
{const S=flat();for(let i=0;i<30;i++)GE.step(S,DT,{});
 S.ev.length=0;GE.step(S,DT,{down:true,pressed:true});            /* взлёт */
 let guard=0;
 while(guard++<600&&!(S.p.vy>0&&S.p.y+GE.PH+S.p.vy*DT*1.5>=S.gy)){S.ev.length=0;GE.step(S,DT,{down:false})}
 S.ev.length=0;GE.step(S,DT,{down:false,pressed:true});           /* касание в последний момент */
 let jumped=S.ev.includes('jump');
 for(let i=0;i<10&&!jumped;i++){S.ev.length=0;GE.step(S,DT,{down:false});jumped=S.ev.includes('jump')}
 c('буфер: касание в последний момент перед посадкой даёт прыжок при посадке', jumped);}
/* 9. сценарий владельца: длинный прыжок, короткий в воздухе, спуск, потом новое касание — прыгает только новое */
{const S=flat();for(let i=0;i<30;i++)GE.step(S,DT,{});
 let jumps=0;const tick=(inp)=>{S.ev.length=0;GE.step(S,DT,inp);if(S.ev.includes('jump'))jumps++};
 tick({down:true,pressed:true});                                   /* длинный: 0,4 с */
 for(let i=0;i<24;i++)tick({down:true,pressed:false});
 tick({down:false,pressed:false});                                 /* отпустили */
 for(let i=0;i<12;i++)tick({down:false,pressed:false});
 tick({down:true,pressed:true});                                   /* короткий в воздухе */
 tick({down:false,pressed:false});
 const before=jumps;
 let f=0;while(!landed(S)&&f<600){tick({down:false,pressed:false});f++}
 c('сценарий: в воздухе короткий тап не делает второй прыжок при посадке', jumps===before);
 tick({down:true,pressed:true});                                   /* новое касание на земле */
 c('сценарий: новое касание на земле прыгает сразу', jumps===before+1);}
/* 10. статистика: случайные касания — каждый прыжок связан с касанием, а касание в воздухе не отложено дольше окна */
{let seed=4242;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
 let phantom=0,lateAir=0,jumps=0;
 for(let run=0;run<120;run++){
  const S=flat();for(let i=0;i<20;i++)GE.step(S,DT,{});
  const ctl=C.create();const T=6,touches=[];let t=0.3;
  while(t<T){const hold=rnd()<.4?0.02+rnd()*0.05:0.1+rnd()*0.5;const gap=rnd()<.5?rnd()*0.15:0.2+rnd()*0.9;touches.push({p:t,r:t+hold});t+=hold+gap}
  let lastPress=-1e9,pressAir=false;
  for(let f=0;f<Math.round(T/DT);f++){
   const now=f*DT;
   for(const q of touches){if(Math.abs(q.p-now)<DT/2){const air=!S.p.on&&S.p.coy<=0;if(ctl.down('p:'+q.p))lastPress=now,pressAir=air}}
   for(const q of touches){if(Math.abs(q.r-now)<DT/2)ctl.up('p:'+q.p)}
   const fr=ctl.take();
   S.ev.length=0;GE.step(S,DT,{down:fr.down,pressed:fr.pressed});
   if(S.ev.includes('jump')){jumps++;
    if(now-lastPress>0.2)phantom++;
    if(pressAir&&now-lastPress>GE.JUMP_BUF+2*DT)lateAir++;}
  }
 }
 c('статистика: прыжков без касания за 200 мс нет ('+jumps+' прыжков)', phantom===0);
 c('статистика: касание в воздухе не срабатывает позже окна буфера', lateAir===0);}

console.log('ИТОГ: '+ok+' ок, '+bad.length+' провалов'+(bad.length?': '+bad.join('; '):''));
if(bad.length)process.exitCode=1;

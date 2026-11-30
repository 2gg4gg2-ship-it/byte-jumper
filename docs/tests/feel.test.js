/* Ощущение игры (0.17.22): облики за Потеряшек и звёзды, событие посадки на платформу (для проседания), погоня за спиной на 25 и 27.
   Всё это рисунок или сохранение: физика и боты не меняются. Запуск: node docs/tests/feel.test.js (быстро). */
const fs=require('fs'),path=require('path');
const B=require('./bot.js');const GE=B.GE,GL=B.GL;const PH=24;
const GF=new Function(fs.readFileSync(path.join(__dirname,'../../app/src/main/assets/features/game/flags.js'),'utf8')+';return GameFlags')();
let ok=0,bad=0;const c=(n,v)=>{if(v){ok++;console.log('ok  '+n)}else{bad++;console.log('FAIL '+n)}};
const st3=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,3]));
c('облик: без находок и звёзд только базовый', GF.unlocked({lfs:[],st:{}})===1);
c('облик: 5 Потеряшек открывают второй', GF.unlocked({lfs:[1,2,3,4,5],st:{}})===2);
c('облик: 15 звёзд открывают второй', GF.unlocked({lfs:[],st:st3(5)})===2);
c('облик: 4 Потеряшки и 14 звёзд — ещё базовый', GF.unlocked({lfs:[1,2,3,4],st:{1:3,2:3,3:3,4:3,5:2}})===1);
c('облик: больше 3 звёзд на уровень не считаются', GF.unlocked({lfs:[],st:{1:9}})===1);
c('облик: поле look переживает миграцию сохранения', GF.migrate({look:2}).look===2);
c('облик: выбор не выходит за открытые', GF.look({lfs:[],st:{},look:5})===0);
c('облик: переключение по кругу', GF.nextLook({lfs:[1,2,3,4,5],st:{},look:0})===1&&GF.nextLook({lfs:[1,2,3,4,5],st:{},look:1})===0);
c('облик: базовый без фильтра', GF.lookFilter({lfs:[],st:{}})==='none');
c('облик: всего 19 при 45 Потеряшках и 45 звёздах', GF.unlocked({lfs:Array.from({length:45},(_,i)=>i+1),st:st3(45)})===19);
/* погоня (0.18.1): один преследователь — стена Сбоя (предмет 'chase', токен ch glitch) на 22, 25, 28; уровни 1–10 — эталон, без него. Тени-копии больше нет */
const chaseLevels=[];for(let L=1;L<=29;L++)if(GL.DEF[L]&&GL.DEF[L].seq.includes('ch:'))chaseLevels.push(L);
c('погоня только на 22, 25, 28 (стена Сбоя)', chaseLevels.join()==='22,25,28');
c('тени-копии в коде нет: ни одного ch с kind, кроме glitch', Object.keys(GL.DEF).every(L=>!/ch:(?!glitch)/.test(GL.DEF[L].seq)));
c('погони нет на уровнях 1–9 (эталон)', [1,2,3,4,5,6,7,8,9].every(L=>!GL.DEF[L].seq.includes('ch:')));
c('погоня: на 22 стоит стена Сбоя (kind glitch)', GE.create({mode:'level',L:22,seed:1,W:360,H:640}).items.some(i=>i.t==='chase'&&i.kind==='glitch'));
/* bot.slice очищает S.ev после каждого шага, поэтому считаем событие сразу после GE.step */
let lands=0;const step0=GE.step;GE.step=function(S,dt,a){step0.call(GE,S,dt,a);lands+=S.ev.filter(e=>e==='land').length};
for(const L of [4,5,6,7,8,9]){
 const S=GE.create({mode:'level',L,seed:1,W:360,H:640});let n=0;
 while(!S.over&&n<3000){
  if(S.locked){GE.step(S,1/60,{});n++;continue}
  const b=B.pick(S,11,10);
  for(let i=0;i<3&&!S.over;i++)B.slice(S,b.first[i]||0);
  n++}}
GE.step=step0;
c('посадка на платформу быстрее порога даёт событие land (уровни 4–9)', lands>0);
/* погоня в движке: мир в точке теста, один преследователь, герой на земле */
function mk(){const S=GE.create({mode:'level',L:1,seed:1,W:360,H:640});S.items=[];S.pits=[];S.plats=[];S.genX=Infinity;S.target=1e9;S.door=1e9;S.hearts=5;S.p.inv=0;return S}
const chaser=(S,o)=>{const pw=S.x+S.px;const it=Object.assign({t:'chase',kind:'glitch',a:pw-10,b:pw+9000,x:pw,h:40,rate:.45,body:40,on:0},o||{});S.items.push(it);return it};
{const S=mk(),pw=S.x+S.px,it=chaser(S);GE.step(S,1/60,{});
 c('погоня: стартует, когда герой проходит её отметку a, и встаёт на CHASE_GAP=300 позади', it.on===1&&Math.abs((S.x+S.px-it.x)-300)<6)}
{const S=mk(),it=chaser(S);it.a=S.x+S.px+500;GE.step(S,1/60,{});
 c('погоня: до отметки a её нет в бою', it.on===0&&S.lost===0)}
{const S=mk(),pw=S.x+S.px,it=chaser(S,{on:1,x:S.x+S.px-5});GE.step(S,1/60,{});
 c('погоня: касание спиной на земле — без урона (0.18.5: стена безвредна)', S.lost===0&&S.hearts===5)
 c('погоня: стена проходит сквозь героя и не отскакивает назад на 300 px', it.x>pw-40)}
{const S=mk(),it=chaser(S,{on:1,x:0});S.p.y=S.gy-PH-100;S.p.on=false;S.p.vy=0;S.p.stand=null;
 it.x=S.x+S.px-5;for(let i=0;i<12;i++)GE.step(S,1/60,{});
 c('погоня: прыжок над ней — без удара, она проносится и отстаёт снова', S.lost===0&&it.x<S.x+S.px-200)}
{const S=mk(),it=chaser(S,{on:1,x:0});it.b=S.x+S.px-1;GE.step(S,1/60,{});
 c('погоня: кончился отрезок — пропадает', it.dead===1)}
{const S=mk(),it=chaser(S,{on:1,x:0});GE.step(S,1/60,{});it.x=S.x+S.px+10;const lost=S.lost;GE.step(S,1/60,{});
 c('погоня: когда отстала далеко, не бьёт сзади через экран', S.lost===lost)}
/* рисунок погони на макете холста: предупреждение слева, стена Сбоя — до высоты касания */
const LVS=fs.readFileSync(path.join(__dirname,'../../app/src/main/assets/features/game/levelview.js'),'utf8');
const chasersSrc=LVS.slice(LVS.indexOf('function chasers(ctx,S,W,H,gy,t,th)'),LVS.indexOf('\n function draw(ctx,S,o)'));
const CHSRC=fs.readFileSync(path.join(__dirname,'../../app/src/main/assets/features/game/chapterart.js'),'utf8');
const GameChapter=new Function(CHSRC+';return GameChapter')();
const chasers=new Function('GameArt','GameChapter',chasersSrc+';return chasers')({C:{red:'#ff2a3a'}},GameChapter);
function paint(S,it){const ctx={globalAlpha:1,fillStyle:'',rects:[],fillRect(x,y,w,h){this.rects.push([x,y,w,h])},createLinearGradient(){return{addColorStop(){}}},save(){},restore(){},beginPath(){},rect(){},clip(){},arc(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},strokeRect(){}};
 S.items=[it];chasers(ctx,S,S.W,S.H,S.gy,1.2);return ctx.rects}
{const S=mk();const pw=S.x+S.px;const it=chaser(S,{on:0});
 c('рисунок: до старта погони ничего не рисуется', paint(S,it).length===0)}
{const S=mk(),it=chaser(S,{on:1,x:S.x+S.px-5});const r=paint(S,it);
 c('рисунок: предупреждение у левого края, пока гонится', r.some(q=>q[0]===0&&q[2]===60))}
{const S=mk(),it=chaser(S,{on:1,x:S.x+S.px-5});const r=paint(S,it);
 c('рисунок: стена Сбоя поднята ровно до высоты касания (40 px)', r.some(q=>q[3]===40&&Math.abs(q[1]-(S.gy-40))<1))}
/* зона лага (0.18.1): дымка рисуется только на отрезке зоны, видимом на экране */
const lagzones=new Function('GameArt',chasersSrc+';return lagzones')({C:{red:'#ff2a3a'}});
function paintLag(S,it){const ctx={globalAlpha:1,fillStyle:'',rects:[],fillRect(x,y,w,h){this.rects.push([x,y,w,h])},createLinearGradient(){return{addColorStop(){}}},beginPath(){},fill(){}};
 S.items=[it];lagzones(ctx,S,S.W,S.H,S.gy,1.2);return ctx.rects}
{const S=mk();const pw=S.x+S.px;const r=paintLag(S,{t:'lagz',a:pw+100,b:pw+250});
 const haze=r.filter(q=>q[2]===150);
 c('рисунок: зона лага 150 px рисует дымку ровно на её отрезке', haze.length>=1&&Math.abs(haze[0][0]-(pw+100-S.x))<1)}
{const S=mk();const pw=S.x+S.px;const r=paintLag(S,{t:'lagz',a:pw-500,b:pw-100});
 c('рисунок: зона позади героя не рисуется', r.length===0)}
console.log('ИТОГ: '+ok+' ок, '+bad+' провалов');process.exit(bad?1:0);

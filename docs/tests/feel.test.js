/* Ощущение игры (0.17.22): облики за Потеряшек и звёзды, событие посадки на платформу (для проседания), погоня за спиной на 25 и 27.
   Всё это рисунок или сохранение: физика и боты не меняются. Запуск: node docs/tests/feel.test.js (быстро). */
const fs=require('fs'),path=require('path');
const B=require('./bot.js');const GE=B.GE,GL=B.GL;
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
c('погоня за спиной: флаг chase на 25 и 27', GL.DEF[25].chase===1&&GL.DEF[27].chase===1);
c('погоня не стоит на уровнях 1–9 (эталон)', [1,2,3,4,5,6,7,8,9].every(L=>!GL.DEF[L].chase));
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
/* стена погони: на макете холста сначала за экраном, в конце уровня касается спины героя (x=80) */
const LVS=fs.readFileSync(path.join(__dirname,'../../app/src/main/assets/features/game/levelview.js'),'utf8');
const chaseSrc=LVS.slice(LVS.indexOf('function chase(ctx,S,H,t)'),LVS.indexOf('\n function draw(ctx,S,o)'));
const chase=new Function(chaseSrc+';return chase')();
function wallAt(ap){const ctx={globalAlpha:1,fillStyle:'',rects:[],fillRect(x,y,w,h){this.rects.push([x,y,w,h])},createLinearGradient(){return{addColorStop(){}}}};
 chase(ctx,{x:ap*1000,target:1000,px:80},640,1.234);return ctx.rects}
const maxX=rs=>Math.max(...rs.map(r=>r[0]+r[2]));
c('стена: в начале уровня за левым краем, не видна', maxX(wallAt(0))<=0);
c('стена: в середине уровня видна', maxX(wallAt(0.5))>0);
c('стена: в конце касается спины героя (x=80)', maxX(wallAt(1))>=60);
console.log('ИТОГ: '+ok+' ок, '+bad+' провалов');process.exit(bad?1:0);

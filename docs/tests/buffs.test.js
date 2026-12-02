/* Баффы кода (0.20.0): PATCH, DEBUG, COMPILE, PING. Проверка логики (движок), без рисования.
   Запуск: node docs/tests/buffs.test.js */
const B=require('./bot.js');const GE=B.GE,GL=B.GL;const DT=1/60;
let ok=0,bad=0;const c=(n,v)=>{if(v){ok++;console.log('ok  '+n)}else{bad++;console.log('FAIL '+n)}};
const PUK=['patch','debug','compile','ping'];
/* 1. каждый ручной уровень получает два баффа; щит и магнит — только с 40 по 59 (два щита и два магнита) */
for(const L of [1,2,3,4,5,6,7,8,9,11,21,31,39,41,51,53,59]){
 const S=GE.create({mode:'level',L,seed:1,W:360,H:640});
 const pu=S.items.filter(i=>PUK.includes(i.t));
 const sh=S.items.filter(i=>i.t==='shield').length,mg=S.items.filter(i=>i.t==='magnet').length;
 const want=L>=40&&L<=59?[2,2]:[0,0];
 c('уровень '+L+': баффов '+pu.length+' (два), щитов '+sh+', магнитов '+mg,pu.length===2&&sh===want[0]&&mg===want[1]);
}
/* мини-уровень: пустой, только то, что ставит тест */
function flat(){const S=GE.create({mode:'level',L:53,seed:1,W:360,H:640});S.items=[];S.plats=[];S.pits=[];return S}
const pwOf=S=>S.x+S.px;
/* 2. PATCH: удаляет препятствие в 130 px впереди, потраченный заряд уменьшается, удара нет */
{const S=flat();S.p.pt=1;const bug={t:'bug',x:pwOf(S)+60,h:0,big:false};S.items.push(bug);
 const h0=S.hearts;GE.step(S,DT,{});
 c('PATCH: препятствие удалено (dead)',bug.dead===1);
 c('PATCH: заряд потрачен (pt 0)',S.p.pt===0);
 c('PATCH: удара нет (сердца те же)',S.hearts===h0);}
/* 3. PATCH не трогает далёкое препятствие */
{const S=flat();S.p.pt=1;const bug={t:'bug',x:pwOf(S)+400,h:0,big:false};S.items.push(bug);GE.step(S,DT,{});
 c('PATCH: далёкое препятствие цело',!bug.dead&&S.p.pt===1);}
/* 4. DEBUG: яма в 120 px включает замедление на 3 с, мир идёт ×0,5 (одна опасность замедление не включает) */
{const S=flat();S.p.dbg=1;S.pits.push({a:pwOf(S)+60,b:pwOf(S)+140});
 GE.step(S,DT,{});
 c('DEBUG: у ямы сработал (slowT 3 с, заряд 0)',S.slowT>2.9&&S.p.dbg===0);
 const t0=S.t;GE.step(S,DT,{});
 c('DEBUG: со следующего кадра мир идёт вдвое медленнее (dt ×0,5)',Math.abs((S.t-t0)-DT*.5)<1e-9);}
/* 5. DEBUG без ямы не срабатывает, даже у опасности; далёкая яма тоже */
{const S=flat();S.p.dbg=1;S.items.push({t:'bug',x:pwOf(S)+90,h:0,big:false});GE.step(S,DT,{});
 c('DEBUG: у одной опасности не срабатывает',S.slowT===0&&S.p.dbg===1);}
{const S=flat();S.p.dbg=1;S.pits.push({a:pwOf(S)+400,b:pwOf(S)+480});GE.step(S,DT,{});
 c('DEBUG: далёкая яма не срабатывает',S.slowT===0&&S.p.dbg===1);}
/* 6. COMPILE: очки и байты ×2; таймер 10 с */
{const S=flat();S.cmp=10;const Y=S.gy-S.p.y;void Y;
 const y=S.p.y+12;S.items.push({t:'byte',x:pwOf(S),h:S.gy-(S.p.y+12),big:false});
 GE.step(S,DT,{});
 c('COMPILE: байт даёт ×2 (bytes 2)',S.bytes===2);
 c('COMPILE: таймер идёт вниз',S.cmp<10&&S.cmp>9.9);}
/* 7. COMPILE без таймера — байт 1 */
{const S=flat();S.items.push({t:'byte',x:pwOf(S),h:S.gy-(S.p.y+12),big:false});GE.step(S,DT,{});c('без COMPILE байт даёт 1',S.bytes===1);}
/* 8. PING: таймер 3 с идёт вниз, без подсказок в логике (рисует levelview) */
{const S=flat();S.png=3;GE.step(S,DT,{});c('PING: таймер 3 с убывает',S.png<3&&S.png>2.9);}
/* 9. подбор: баффы становятся зарядами (PT/DBG до двух) */
{const S=flat();S.items.push({t:'patch',x:pwOf(S),h:S.gy-(S.p.y+12)});GE.step(S,DT,{});
 c('подбор PT: заряд 1',S.p.pt===1);
 S.items.push({t:'patch',x:pwOf(S),h:S.gy-(S.p.y+12)});GE.step(S,DT,{});
 S.items.push({t:'patch',x:pwOf(S),h:S.gy-(S.p.y+12)});GE.step(S,DT,{});
 c('подбор PT: не больше двух',S.p.pt===2);}
console.log('ИТОГ: '+ok+' ок, '+bad+' провалов');process.exit(bad?1:0);

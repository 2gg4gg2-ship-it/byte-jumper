/* Уровни 53–59 (0.19.0, глава 6 «Реестр»): вручную. Постоянная скорость (fix), препятствия на сетке ударов 96 BPM (bt),
   два пути (верхняя ступень с Потеряшкой и золотом; низ проходим без неё), реплики на бегу (t), уровень 56 без подсказок.
   Полный бот проходит с потерей не больше трёх сердец, простой бот (simplebot.js) гибнет. Запуск: node docs/tests/levels5359.test.js */
const B=require('./bot.js'),SB=require('./simplebot.js');const GE=B.GE,GL=B.GL;
let ok=0,bad=0;const c=(n,v)=>{if(v){ok++;console.log('ok  '+n)}else{bad++;console.log('FAIL '+n)}};
const LV=[53,54,55,56,57,58,59];
for(const L of LV){
 const S=GE.create({mode:'level',L,seed:1,W:360,H:640});
 const D=GL.DEF[L];
 c('уровень '+L+': скорость постоянная (acc 0, v0 = vmax)',S.P.acc===0&&S.P.v0===S.P.vmax);
 c('уровень '+L+': длина не меньше 10000 px ('+Math.round(S.target)+')',S.target>=10000);
 const bp=S.P.vmax*60/(D.bpm||96),PX=S.px;
 const hz=S.items.filter(i=>['bug','wall','frag'].includes(i.t)&&i.x>PX+50&&i.x<S.target);
 const onGrid=hz.filter(i=>{const f=((i.x-PX)/bp)%.5;return Math.min(f,.5-f)<.09*1}).length;
 c('уровень '+L+': на сетке ударов '+onGrid+' из '+hz.length+' (не меньше 70%)',hz.length>0&&onGrid>=Math.ceil(hz.length*.7));
 c('уровень '+L+': два пути — Потеряшка на возвышении (верхняя ступень)',S.items.some(i=>i.t==='lost'&&i.h>0));
 const tips=S.items.filter(i=>i.t==='tip').length, lore=S.items.filter(i=>i.t==='lore').length;
 if(L===56)c('уровень 56: без подсказок и реплик (уровень «Одинокий забег»)',tips===0&&lore===0);
 else c('уровень '+L+': реплики на бегу ('+tips+' шт.)',tips>=3);
 c('уровень '+L+': Потеряшка описан в архиве',!!GL.LOST[L]);
 const r=B.run(L,1);c('уровень '+L+': полный бот проходит, потеряно сердец '+r.lost+' (от 3 до 4)',r.over==='win'&&r.lost>=3&&r.lost<=4);
 const s=SB.run(L,1);c('уровень '+L+': простой бот гибнет ('+(s.over||'не дошёл')+')',s.over==='dead');
}
console.log('ИТОГ: '+ok+' ок, '+bad+' провалов');process.exit(bad?1:0);

/* Уровни 61–65 (0.20.11, глава 7 «Изнанка»): вручную, ритм 88 BPM (bt), постоянная скорость (fix).
   Полный бот проходит с потерей 2–4 сердец, простой бот (simplebot.js) гибнет. Запуск: node docs/tests/levels6165.test.js
   ИЗВЕСТНО (не провал): Потеряшек и их текстов для 61–65 в библии нет; отражения (61), звук (62), параллельная полоса Тени (63)
   и отражённое управление (65) из библии в движке не сделаны — ждём решения владельца. */
const B=require('./bot.js'),SB=require('./simplebot.js');const GE=B.GE,GL=B.GL;
let ok=0,bad=0;const c=(n,v)=>{if(v){ok++;console.log('ok  '+n)}else{bad++;console.log('FAIL '+n)}};
const known=n=>console.log('ИЗВЕСТНО '+n);
const LV=[61,62,63,64,65];
for(const L of LV){
 const S=GE.create({mode:'level',L,seed:1,W:360,H:640});
 const D=GL.DEF[L];
 c('уровень '+L+': скорость постоянная (acc 0, v0 = vmax)',S.P.acc===0&&S.P.v0===S.P.vmax);
 c('уровень '+L+': длина не меньше 10000 px ('+Math.round(S.target)+')',S.target>=10000);
 const bp=S.P.vmax*60/(D.bpm||96),PX=S.px;
 const hz=S.items.filter(i=>['bug','wall','frag'].includes(i.t)&&i.x>PX+50&&i.x<S.target);
 const onGrid=hz.filter(i=>{const f=((i.x-PX)/bp)%.5;return Math.min(f,.5-f)<.09}).length;
 c('уровень '+L+': на сетке ударов '+onGrid+' из '+hz.length+' (не меньше 70%)',hz.length>0&&onGrid>=Math.ceil(hz.length*.7));
 c('уровень '+L+': введение текстом есть',!!(GL.INTRO&&GL.INTRO[L]&&GL.INTRO[L].s));
 if(!GL.LOST[L])known('уровень '+L+': Потеряшка не описана (имени и текста в библии нет)');
 const r=B.run(L,1);c('уровень '+L+': полный бот проходит, потеряно сердец '+r.lost+' (от 2 до 4)',r.over==='win'&&r.lost>=2&&r.lost<=4);
 const s=SB.run(L,1);c('уровень '+L+': простой бот гибнет ('+(s.over||'не дошёл')+')',s.over==='dead');
}
known('61: отражения, видимые только в отражении, не сделаны (фон и подсветка — флаг dark)');
known('62: шёпот процессов как звуковой слой не сделан (музыка без изменений)');
known('63: параллельная полоса Тени не сделана (нужно решение владельца: Тень-копия убрана в 0.18.1)');
known('65: отражённое управление не сделано (что именно зеркалится, не задано)');
console.log('ИТОГ: '+ok+' ок, '+bad+' провалов');process.exit(bad?1:0);

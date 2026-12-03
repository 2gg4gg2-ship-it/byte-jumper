/* Тест механик боссов 8–10 по сюжету (0.20.8) без браузера: node docs/tests/boss810.test.js */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../../app/src/main/assets/features/game/');
const src=['engine.js','arena.js','boss36.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n;\n');
const AR=new Function('GameStory','GameBoss12',src+';return{GameEngine,GameArena}')({bosses:[]},{create(){return null}});
const F=new Function(fs.readFileSync(D+'flags.js','utf8')+';return GameFlags')();
const A=AR.GameArena;
let ok=0,bad=[];const c=(n,v)=>{v?(ok++,console.log('ok  ',n)):(bad.push(n),console.log('FAIL',n))};
const W=360,H=520;
/* 1. Кернел: порядок паттернов ядра берётся из статистики ударов */
c('Кернел: без истории паттерны идут 1..9',JSON.stringify(A.kitOrder(A.create({id:10,W,H,seed:5})))==='[1,2,3,4,5,6,7,8,9]');
c('Кернел: сохранённая статистика ставит частые удары первыми',(()=>{const S=A.create({id:10,W,H,seed:5,kf:{7:4,2:9}});S.fear={5:1};return A.kitOrder(S).slice(0,3).join()==='2,7,5'})());
c('Кернел: удары текущего боя прибавляются к сохранённой статистике',(()=>{const S=A.create({id:10,W,H,seed:5,kf:{4:3}});S.fear={4:2,1:4};const o=A.kitOrder(S);return o[0]===4&&o[1]===1})());
c('Кернел: равные счётчики — по номеру паттерна',(()=>{const o=A.kitOrder(A.create({id:10,W,H,seed:5,kf:{6:2,3:2}}));return o.slice(0,2).join()==='3,6'})());
/* 2. статистика ударов хранится в сохранении */
c('миграция: в статистике только целые 1..9',JSON.stringify(F.migrate({kf:{3:4,x:1,12:5,'9':-2,5:2.7}}).kf)==='{"3":4,"5":2}');
c('миграция: старый профиль без статистики получает пустую',Object.keys(F.migrate({u:3}).kf).length===0);
c('статистика: бой добавляет счётчики, пустой бой ничего не меняет',(()=>{const sv={kf:{3:4}};F.kfAdd(sv,{3:2,8:1,0:5,11:3});F.kfAdd(sv,{});return JSON.stringify(sv.kf)==='{"3":6,"8":1}'})());
c('статистика: не больше 9999',(()=>{const sv={kf:{2:9998}};F.kfAdd(sv,{2:50});return sv.kf[2]===9999})());
c('миграция идемпотентна со статистикой',(()=>{const x={u:7,kf:{2:3}};return JSON.stringify(F.migrate(F.migrate(x)))===JSON.stringify(F.migrate(x))})());
/* 3. Страж Тишины, фаза 3 «Стоп-код»: цифры-платформы в порядке кода */
const GE=AR.GameEngine;
const stop=(wrong)=>{const S=A.create({id:9,W,H,seed:9});S.hearts=999;S.atk=99;S.fallT=99;S.boss.hp=20;A.step(S,1/60,{ax:0});
 const hp0=S.boss.hp,seq0=!!S.seq&&S.boss.phase===3;
 for(let i=0;i<3;i++){const ord=S.seq.ord,k=wrong&&i===0?(ord[0]+1)%3:ord[i],q=S.seq.n[k];S.p.x=q.x;S.p.y=q.y-GE.PH/2;S.p.vy=0;A.step(S,1/60,{ax:0});if(wrong&&i===0)break}
 return{S,hp0,seq0}};
{const r=stop(false);c('Страж, «Стоп-код»: три верных касания по порядку кода = удар по боссу',r.seq0&&r.S.boss.hp<r.hp0)}
{const r=stop(true);c('Страж, «Стоп-код»: неверная цифра = сброс порядка, без удара',r.seq0&&r.S.boss.hp===r.hp0&&r.S.seq.got===0)}
console.log(`ИТОГ: ${ok} ок, ${bad.length} провалов${bad.length?': '+bad.join('; '):''}`);
if(bad.length)process.exitCode=1;

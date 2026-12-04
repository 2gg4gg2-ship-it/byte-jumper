/* Тест логики боссов 6–8 (0.24.0) без браузера: node docs/tests/boss678.test.js
   Проверяет правила docs/design/BOSSES_6-8_TD.md (раздел 5): фазы, стирание полок, окна, бумажные имена, лазер,
   эхо, подмена, тёмные байты, воспоминания, копилка, стекло, лента, NEED и отсутствие кнопки у босса 8. */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../../app/src/main/assets/features/game/');
const ENG=fs.readFileSync(D+'engine.js','utf8');
const E=new Function(ENG+';return GameEngine')();
const M6=new Function(ENG+';'+fs.readFileSync(D+'boss36.js','utf8')+';return GameBoss36')();
const M7=new Function(ENG+';'+fs.readFileSync(D+'boss710.js','utf8')+';return GameBoss710')();
let ok=0,bad=[];const c=(n,v,d)=>{v?(ok++,console.log('ok  ',n)):(bad.push(n),console.log('FAIL',n,d||''))};
const run=(M,S,sec,inp)=>{for(let f=0;f<Math.round(sec*60)&&!S.over;f++)M.step(S,1/60,inp||{ax:0})};
const mk6=seed=>{const S=M6.create({W:360,H:640,seed,id:6});S.hearts=999;return S};
const mk7=(id,seed)=>{const S=M7.create({W:360,H:640,seed:seed||5,id});S.hearts=999;return S};

/* ---------- босс 6: стеллаж ---------- */
{const S=mk6(3);let good=true;
 for(let k=1;k<=8;k++){M6.progress(S);const exp=k<3?1:k<6?2:3;if(S.boss.phase!==exp)good=false}
 c('босс 6: фазы по n (3 и 6), NEED 9',good&&M6.NEED[6]===9);}
{const S=mk6(4);S.wins.push({real:1,t:0.01,k:0,dead:0});run(M6,S,0.05);
 c('босс 6: настоящее окно, не отклонённое за 1,5 с, стирает полку (фаза 1 — одну)',S.pl.filter(q=>q.st==='gone').length===1,S.pl.filter(q=>q.st==='gone').length);}
{const S=mk6(4);for(let k=0;k<3;k++)M6.progress(S);S.wins.push({real:1,t:0.01,k:0,dead:0});run(M6,S,0.05);
 c('босс 6, фаза 2: настоящее окно стирает две полки сразу',S.pl.filter(q=>q.st==='gone').length===2,S.pl.filter(q=>q.st==='gone').length);}
{const S=mk6(5);S.wins.push({real:1,t:1.5,k:0,dead:0});const r=M6.reject(S);
 c('босс 6: «Отклонить» настоящее окно = прогресс (n+1), окно закрыто',r===true&&S.boss.n===1&&S.wins.length===0,S.boss.n);}
{const S=mk6(6);S.wins.push({real:0,t:1.5,k:0,dead:0});const r=M6.reject(S);
 c('босс 6: ложное окно закрывается без прогресса',r===true&&S.boss.n===0&&S.wins.length===0,S.boss.n);}
{const S=mk6(7);S.wins.push({real:0,t:1.5,k:0,dead:0},{real:1,t:1.5,k:1,dead:0});M6.reject(S);
 c('босс 6: «Отклонить» сначала закрывает настоящее окно, ложное остаётся',S.boss.n===1&&S.wins.length===1&&S.wins[0].real===0);}
{const S=mk6(8);for(let k=0;k<3;k++)M6.progress(S);let seen=0;for(let f=0;f<60*7;f++){M6.step(S,1/60,{ax:0});if(S.pap.length)seen=1}
 c('босс 6, фаза 2: бумажные имена летят (появляются в течение 7 с)',seen===1);}
{const S=mk6(9);for(let k=0;k<6;k++)M6.progress(S);let seen=0;for(let f=0;f<60*5;f++){M6.step(S,1/60,{ax:0});if(S.laser)seen=1}
 c('босс 6, фаза 3: лазер появляется (первый через 3 с)',seen===1);}
{const S=mk6(10);for(let k=0;k<6;k++)M6.progress(S);const r=S.pl.find(q=>!q.floor&&q.st==='ok');
 S.laser={y:r.y-12,tw:0,tl:0.5};S.p.x=r.x+r.w/2;S.p.y=r.y-E.PH;S.p.on=true;S.p.stand=r;S.p.inv=0;const before=S.lost;M6.step(S,1/60,{ax:0});
 c('босс 6: луч бьёт героя на полке (удар)',S.lost===before+1,S.lost-before);}
{const S=mk6(11);for(let k=0;k<6;k++)M6.progress(S);const r=S.pl.find(q=>!q.floor&&q.st==='ok');
 S.laser={y:r.y-12,tw:0.5,tl:0.5};S.p.x=r.x+r.w/2;S.p.y=r.y-E.PH;S.p.on=true;S.p.stand=r;S.p.inv=0;const before=S.lost;M6.step(S,1/60,{ax:0});
 c('босс 6: предупреждение лазера (пунктир) не бьёт',S.lost===before);}

/* ---------- босс 7: кольцо ---------- */
{const S=mk7(7,7);let good=true;
 for(let k=1;k<=7;k++){M7.progress(S);const exp=k<4?1:k<7?2:3;if(S.boss.phase!==exp)good=false}
 c('босс 7: фазы по n (4 и 7), NEED 10',good&&M7.NEED[7]===10);}
{const S=mk7(7,7);S.t=1;S.hist=[{t:0.4,x:S.p.x-15,y:S.p.y}];S.p.stand=S.pl[0];const before=S.lost;M7.step(S,1/60,{ax:0});
 c('босс 7: эхо бьёт, если герой двигался за 0,5 с',S.lost===before+1&&S.echo&&S.echo.moved,S.lost-before);}
{const S=mk7(7,7);S.t=1;S.hist=[{t:0.4,x:S.p.x,y:S.p.y}];const before=S.lost;M7.step(S,1/60,{ax:0});
 c('босс 7: эхо не бьёт, если герой стоял',S.lost===before&&S.echo&&!S.echo.moved);}
{const S=mk7(7,7);for(let k=0;k<4;k++)M7.progress(S);let flip=0;for(let f=0;f<60*14;f++){M7.step(S,1/60,{ax:0});if(S.flip>0)flip=1}
 c('босс 7, фаза 2: гравитация переворачивается',flip===1);}
{const S=mk7(7,7);let flip=0;for(let f=0;f<60*14;f++){M7.step(S,1/60,{ax:0});if(S.flip>0)flip=1}
 c('босс 7, фаза 1: переворота нет',flip===0);}
{const S=mk7(7,8);for(let k=0;k<7;k++)M7.progress(S);
 c('босс 7, фаза 3: тёмные байты созданы (три, по порядку)',S.dbs&&S.dbs.length===3&&S.order.length===3);
 const n0=S.boss.n;
 for(let k=0;k<3;k++){const d=S.dbs.find(x=>x.i===S.order[k]&&!x.dead);S.p.x=d.x;S.p.y=d.y;S.p.inv=0;M7.step(S,1/60,{ax:0})}
 c('босс 7, фаза 3: три тёмных байта по порядку = прогресс',S.boss.n===n0+1,S.boss.n-n0);}

/* ---------- босс 8: лента ---------- */
{const S=mk7(8,9);let good=true;
 for(let k=1;k<=6;k++){M7.progress(S);const exp=k<2?1:k<4?2:k<6?3:4;if(S.boss.phase!==exp)good=false}
 c('босс 8: фазы по n (2, 4, 6), NEED 8',good&&M7.NEED[8]===8);}
{const S=mk7(8,9);const last=S.pl[S.pl.length-1];
 c('босс 8: 14 слов умещаются в ленту 3·W',S.pl.length===14&&last.x+last.w<=S.WW&&S.WW===S.W*3,last.x+last.w);}
{const S=mk7(8,9);run(M7,S,5.2);
 c('босс 8, фаза 1: «404» предупреждает или вычёркивает слово через 5 с',S.pl.some(q=>q.st!=='ok'));}
{const S=mk7(8,9);const x0=S.camX||0;run(M7,S,2);
 c('босс 8: лента тянет героя (он не отстаёт от камеры)',S.camX>x0+40&&S.p.x>=S.camX+8,S.camX);}
{const S=mk7(8,9);S.sh.push({k:'mem',x:S.p.x,y:S.p.y+10,vy:0,real:1,dead:0});M7.step(S,1/60,{ax:0});
 c('босс 8: настоящее воспоминание = прогресс и копилка (+1)',S.boss.n===1&&S.bank===1,S.boss.n+'/'+S.bank);}
{const S=mk7(8,9);S.sh.push({k:'mem',x:S.p.x,y:S.p.y+10,vy:0,real:0,dead:0});const before=S.lost;M7.step(S,1/60,{ax:0});
 c('босс 8: поддельное воспоминание = удар',S.lost===before+1&&S.boss.n===0,S.lost-before);}
{const S=mk7(8,9);c('босс 8: кнопки «Отклонить» нет (reject возвращает false)',M7.reject(S)===false);}
{const S=mk7(8,9);for(let k=0;k<2;k++)M7.progress(S);S.sh.push({k:'pk',x:S.p.x,y:S.p.y+4,t:0,dead:0});const before=S.lost;M7.step(S,1/60,{ax:0});
 c('босс 8, фаза 2: пакет «Таймаут» бьёт',S.lost===before+1,S.lost-before);}
{const S=mk7(8,9);for(let k=0;k<4;k++)M7.progress(S);S.bank=0;S.glass.push({x:S.p.x+30,y:S.p.y-30,w:10,h:60,broken:0});
 run(M7,S,1.5,{ax:1});
 c('босс 8, фаза 3: стекло без байта упирается (герой левее стекла)',S.p.x<S.glass[0].x&&S.glass[0].broken===0,S.p.x+' '+S.glass[0].x);}
{const S=mk7(8,9);for(let k=0;k<4;k++)M7.progress(S);S.bank=1;S.glass.push({x:S.p.x+30,y:S.p.y-30,w:10,h:60,broken:0});
 run(M7,S,1.5,{ax:1});
 c('босс 8, фаза 3: байт тратится, стекло разбивается',S.bank===0&&S.glass[0].broken>0,S.bank+' '+S.glass[0].broken);}

console.log('\nИТОГ: '+ok+' ок, '+bad.length+' провалов');
if(bad.length)process.exit(1);

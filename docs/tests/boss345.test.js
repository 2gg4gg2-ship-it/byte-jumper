/* Тест логики боссов 3–5 (0.23.0) без браузера: node docs/tests/boss345.test.js
   Проверяет правила из docs/design/BOSSES_3-5_TD.md: фазы, зоны, лаг, обрыв, серии, токены, стены, ключи. */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../../app/src/main/assets/features/game/');
const GE=new Function(fs.readFileSync(D+'engine.js','utf8')+';return GameEngine')();
const M=new Function(fs.readFileSync(D+'engine.js','utf8')+';'+fs.readFileSync(D+'boss36.js','utf8')+';return GameBoss36')();
let ok=0,bad=[];const c=(n,v,d)=>{v?(ok++,console.log('ok  ',n)):(bad.push(n),console.log('FAIL',n,d||''))};
const mk=id=>{const S=M.create({W:360,H:640,seed:id*11+3,id});S.hearts=999;return S};
const run=(S,sec,inp)=>{for(let f=0;f<Math.round(sec*60)&&!S.over;f++)M.step(S,1/60,inp||{ax:0})};
const PHX={3:[2,4],4:[3,6],5:[3,6]};
const phExp=(id,n)=>n<PHX[id][0]?1:n<PHX[id][1]?2:3;

/* фазы по n/NEED и вертикаль спрайта (ниже полосы имени HUD, y 124–154) */
for(const id of [3,4,5]){
 const S=mk(id);let good=true;
 for(let n=1;n<M.NEED[id];n++){M.progress(S);if(S.boss.phase!==phExp(id,n))good=false}
 c('босс '+id+': фаза меняется по n/NEED (ТД, раздел 0)',good&&S.boss.phase===3,'фаза='+S.boss.phase);
}
c('боссы 3–5: спрайт начинается ниже полосы имени (y ≥ 160)',[3,4,5].every(id=>mk(id).boss.y>=160));
c('боссы 3–5: старт героя над твёрдой платформой',[3,4,5].every(id=>{const S=mk(id);const q=S.pl[0];return S.p.x>=q.x&&S.p.x<=q.x+q.w}));

/* босс 3 */
{const S=mk(3);run(S,10.1);
 c('босс 3, фаза 1: через 9 с одна зона устаревает (предупреждение 1 с)',S.pl.filter(q=>!q.floor&&q.kind==='s').length===1);}
{const S=mk(3);for(let i=0;i<4;i++)M.progress(S);
 const led=()=>S.pl.filter(q=>!q.floor);
 c('босс 3, фаза 3: ярусы — один свежий, два устаревших (~40% свежих)',S.boss.phase===3&&led().filter(q=>q.kind==='f').length===1);
 run(S,10.1);
 c('босс 3, фаза 3: обмен свежая↔устаревшая сохраняет число свежих ярусов',led().filter(q=>q.kind==='f').length===1);}

/* босс 4 */
{const S=mk(4);for(let i=0;i<3;i++)M.progress(S);let slowSeen=0;
 for(let f=0;f<60*12&&!S.over;f++){
  if(S.lagZ.length&&S.lagZ[0].t<=0){S.p.x=S.lagZ[0].x+45}
  M.step(S,1/60,{ax:0});if(S.slow===0.3)slowSeen=1}
 c('босс 4, фаза 2: в лаг-колонне замедление 30% (колонна на всю высоту, не ниже пола)',slowSeen===1);}
{const S=mk(4);for(let i=0;i<6;i++)M.progress(S);
 let warnSeen=0,goneSeen=0,floorGone=0;
 for(let f=0;f<60*16&&!S.over;f++){M.step(S,1/60,{ax:0});
  for(const q of S.pl){if(q.kind!=='r')continue;if(q.st==='warn')warnSeen=1;if(q.st==='gone'){goneSeen=1;if(q.floor)floorGone=1}}}
 c('босс 4, фаза 3: обрыв — рельс мигает и пропадает, пол-рельс не пропадает',warnSeen===1&&goneSeen===1&&floorGone===0);}
{const S=mk(4);for(let i=0;i<3;i++)M.progress(S);run(S,72);
 c('босс 4, фаза 2+: серии «Повтор» растут до №7 (~60 с)',S.ser.k===7,'k='+S.ser.k);}

/* босс 5 */
{const S=mk(5);const W=S.W,gy=S.gy;S.p.x=W/2;S.p.y=gy-GE.PH;S.p.on=true;S.p.stand=S.pl[2];
 run(S,6);
 c('босс 5: монета на чашу снимает 5 токенов (баланс 100)',S.tok<100&&(100-S.tok)%5===0,'tok='+S.tok);}
{const S=mk(5);S.tok=50;S.p.x=S.pl[0].x+S.pl[0].w/2;S.p.y=S.gy-GE.PH;S.p.on=true;S.p.stand=S.pl[0];
 S.grey.push({q:S.pl[0],fx:0.5,x:0,y:0,t:6,dead:0});run(S,0.02);
 c('босс 5: серый байт с чаши даёт +10 токенов',S.tok===60,'tok='+S.tok);}
{const S=mk(5);S.tok=0;run(S,0.02);
 c('босс 5: токены 0 — «Лимит исчерпан», замедление 20%',S.lim===1&&S.slow===0.2);}
{const S=mk(5);M.progress(S);M.progress(S);M.progress(S);const W=S.W,gy=S.gy;
 S.walls=[{x:W*.3,y:gy-70,wd:10,h:70,life:6,gone:0}];S.bytes=0;S.p.x=W*.1;S.p.y=gy-GE.PH;S.p.on=true;S.p.stand=S.pl[0];
 run(S,1,{ax:1});
 c('босс 5, фаза 2: стена-тариф без байтов останавливает героя',S.p.x<=W*.3-GE.PW/2+0.01&&S.bytes===0&&S.walls[0].gone===0,'x='+S.p.x);
 S.bytes=1;run(S,1.5,{ax:1});
 c('босс 5: с одним байтом стена разбивается (3 с) и героя пропускает',S.walls.length>0&&S.walls[0].gone>0&&S.bytes===0&&S.p.x>W*.3+10,'x='+S.p.x);}
{const S=mk(5);const W=S.W,gy=S.gy;S.p.x=W/2;S.p.y=gy-GE.PH;S.p.on=true;S.p.stand=S.pl[2];S.carry=2;const n0=S.boss.n;
 run(S,0.02);
 c('босс 5: ключи, стоя на центральной полосе под шестерёнкой, тратятся (progress)',S.carry===0&&S.boss.n===n0+2,'carry='+S.carry);}

/* устойчивость: 70 с боя с прыжками и движением по фазам */
for(const id of [3,4,5]){
 const S=mk(id);let err=null;
 try{for(let f=0;f<60*70&&!S.over;f++){if(f%600===0)M.progress(S);
   M.step(S,1/60,{ax:Math.sin(f/40)>0?1:-1,pressed:f%50===0,down:f%97<30})}}catch(e){err=e.message}
 c('босс '+id+': 70 с боя с прыжками без аварий',!err&&Number.isFinite(S.p.x)&&Number.isFinite(S.p.y)&&S.sh.length<40,err||'');
}

console.log('ИТОГ: '+ok+' ок, '+bad.length+' провалов');
if(bad.length){console.log(bad);process.exitCode=1}

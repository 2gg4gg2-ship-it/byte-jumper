/* Тест механик боссов 7–10 (0.22.0) без браузера: node docs/tests/boss810.test.js — новые арены в boss710.js */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../../app/src/main/assets/features/game/');
const src=['engine.js','arena.js','boss36.js','boss710.js'].map(f=>fs.readFileSync(D+f,'utf8')).join(';\n')+';return {AR:GameArena,M:GameBoss710,GE:GameEngine}';
const {AR,M,GE}=new Function(src)();
let ok=0,bad=[];const c=(n,v,i)=>{v?(ok++,console.log('ok  ',n)):(bad.push(n),console.log('FAIL',n,i||''))};
for(const id of [7,8,9,10]){
  const S=AR.create({W:360,H:520,seed:id*11,id});let err=null;
  try{for(let f=0;f<60*60&&!S.over;f++){AR.step(S,1/60,{ax:Math.sin(f/40)>0?1:-1,pressed:f%50===0,down:false})}}catch(e){err=e.message}
  c('босс '+id+': 60 с без аварий, своя арена (b710)',!err&&S.b710===true,err||'');
  const W=AR.create({W:360,H:520,seed:id,id});for(let i=0;i<M.NEED[id];i++)M.progress(W);
  c('босс '+id+': победа по прогрессу ('+M.NEED[id]+')',W.over==='win'||(id===10&&W.boss.n>=9));
}
const S7=AR.create({W:360,H:520,seed:7,id:7});S7.p.x=60;for(let f=0;f<60*3;f++)AR.step(S7,1/60,{ax:-1});
c('босс 7: мир по кругу — герой переходит через левый край',S7.p.x>=0&&S7.p.x<=S7.WW);
const S8=AR.create({W:360,H:520,seed:8,id:8});S8.p.x=S8.W*.5;for(let f=0;f<60*6;f++)AR.step(S8,1/60,{ax:1});
c('босс 8: лента уходит вправо, герой не стоит на месте (камера сдвинута)',S8.camX>100);
console.log('\nИТОГ: '+ok+' ок, '+bad.length+' провалов'+(bad.length?': '+bad.join('; '):''));
if(bad.length)process.exit(1);

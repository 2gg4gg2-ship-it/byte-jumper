/* Лестница уровней 11–29 (0.17.21), правило docs/ai/LEVEL_RAMP.md. Ничего не удешевляется: проверяем рост, а не сжатие.
   Уровни 1–9 не меняются (хеш); препятствия и длина 11–25 растут почти монотонно; 25 не слабее 9;
   dif не убывает; полный бот проходит с потерей ≤3, простой бот гибнет. Запуск: node docs/tests/ramp.test.js (5–8 мин). */
const crypto=require('crypto');
const B=require('./bot.js'),SB=require('./simplebot.js');const GE=B.GE,GL=B.GL;
let ok=0,bad=0;const c=(n,v)=>{if(v){ok++;console.log('ok  '+n)}else{bad++;console.log('FAIL '+n)}};
const HZ=['bug','wall','gate','hop','proj','spike','laser','drop','mov','saw','frag','mg'];
const HASH_1_9='a24af5367d348a78c20dc514aba9ab8e550e4f39';
const h=crypto.createHash('sha1').update(JSON.stringify([1,2,3,4,5,6,7,8,9].map(L=>GL.DEF[L].seq))).digest('hex');
c('уровни 1–9 не менялись (хеш seq)',h===HASH_1_9);
const LV=[11,12,13,14,15,16,17,18,19,21,22,23,24,25,26,27,28,29];
const M={};
for(const L of LV){
 const S0=GE.create({mode:'level',L,seed:1,W:360,H:640}),T=S0.target;
 M[L]={T,ob:S0.items.filter(i=>HZ.includes(i.t)&&i.x<T).length+S0.pits.filter(p=>p.a<T).length,dif:GL.DEF[L].dif};
}
const RAMP=LV.slice(0,LV.indexOf(25)+1);
for(let k=1;k<RAMP.length;k++){const a=RAMP[k-1],b=RAMP[k];
 c(`уровень ${b}: препятствий ${M[b].ob} не меньше ${a} (${M[a].ob}) − 2`,M[b].ob>=M[a].ob-2);
 c(`уровень ${b}: длина ${Math.round(M[b].T)} не короче ${a} (${Math.round(M[a].T)}) больше чем на 3%`,M[b].T>=M[a].T*0.97)}
const S9=GE.create({mode:'level',L:9,seed:1,W:360,H:640});const T9=S9.target,ob9=S9.items.filter(i=>HZ.includes(i.t)&&i.x<T9).length+S9.pits.filter(p=>p.a<T9).length;
c(`уровень 25 не слабее 9: препятствий ${M[25].ob} ≥ ${ob9}`,M[25].ob>=ob9);
c(`уровень 25 не слабее 9: длина ${Math.round(M[25].T)} ≥ ${Math.round(T9)}`,M[25].T>=T9);
for(let k=1;k<LV.length;k++){const a=LV[k-1],b=LV[k];c(`скорость: dif уровня ${b} (${M[b].dif}) не меньше ${a} (${M[a].dif})`,M[b].dif>=M[a].dif)}
for(const L of LV){
 const r=B.run(L,1,{});c(`уровень ${L}: полный бот проходит, потеряно ${r.lost} (не больше 3)`,r.over==='win'&&r.lost<=3);
 const s=SB.run(L,1);c(`уровень ${L}: простой бот не проходит (${s.over||'не дошёл'})`,s.over!=='win')}
console.log('ИТОГ: '+ok+' ок, '+bad+' провалов');process.exit(bad?1:0);

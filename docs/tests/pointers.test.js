/* Байты-указатели и отскок от Потеряшки (0.17.20). Без браузера: node docs/tests/pointers.test.js.
   Дуги считаются в логике (GameEngine.pointers), отскок — константа STOMP и реальный шаг физики GE.step. */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../../app/src/main/assets/features/game/');
const src=['engine.js','levels.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n;\n');
const GE=new Function(src+';return GameEngine')();
const DT=1/60;let ok=0,bad=[];const c=(n,v)=>{v?(ok++,console.log('ok  ',n)):(bad.push(n),console.log('FAIL',n))};

/* мир: скорость заморожена (spd), предметы и ямы задаёт тест, генератор выключен */
function lvl(items,spd,mode){
 const S=GE.create({mode:mode||'level',L:1,seed:1,W:360,H:640});
 S.items=(items||[]).map(o=>Object.assign({},o));S.pits=[];S.plats=[];S.genX=Infinity;S.x=0;S.locked=false;S.hearts=9;S.maxHearts=9;
 if(spd!=null){S.P.v0=spd;S.P.vmax=spd;S.P.acc=0}
 return S}

/* 1. дуги над ямами: полный прыжок (пик 123 px, 0,772 с), старт за 14 px до края */
{const A=lvl([],260);A.pits=[{a:300,b:420}];
 const pa=GE.pointers(A).filter(q=>q.k==='pit');
 c('яма 120 px: одна дуга над ямой',pa.length===1);
 c('дуга над ямой: пик полного прыжка 123,2 px',pa.length===1&&Math.abs(pa[0].H-123.2)<1e-9);
 c('дуга над ямой: старт за 14 px до края',pa.length===1&&pa[0].x0===286);
 const B=lvl([],260);B.pits=[{a:300,b:600}];
 c('яма 300 px шире прыжка (≈200 px): дуги нет',GE.pointers(B).filter(q=>q.k==='pit').length===0);}

/* 2. дуги над багами: короткий тап, вершина ровно над багом */
{const C=lvl([{t:'bug',x:500,h:0,big:false}],260);
 const bg=GE.pointers(C).filter(q=>q.k==='bug');
 c('баг на земле: одна дуга тапа',bg.length===1);
 c('дуга тапа: вершина ровно над багом',bg.length===1&&Math.abs(bg[0].x0+bg[0].R/2-500)<1e-9);
 c('дуга тапа: пик 65,8 px',bg.length===1&&Math.abs(GE.PEAK_TAP-65.8)<.1&&Math.abs(bg[0].H-GE.PEAK_TAP)<1e-9);
 c('баг под потолком (h>0) дуги не получает',GE.pointers(lvl([{t:'bug',x:500,h:120}],260)).length===0);
 c('съеденный баг дуги не получает',GE.pointers(lvl([{t:'bug',x:500,h:0,dead:1}],260)).length===0);
 c('эхо-копия бага дуги не получает',GE.pointers(lvl([{t:'bug',x:500,h:0,echo:1}],260)).length===0);
 c('в бесконечном режиме дуг нет',GE.pointers(lvl([{t:'bug',x:500,h:0}],260,'endless')).length===0);}

/* 3. отскок от головы Потеряшки: выше тапа, но не выше полного прыжка (≈103 px) */
c('отскок: константа STOMP = 625 (1,25·JV)',GE.STOMP===625);
{const peak=GE.STOMP*GE.STOMP/(2*GE.G);
 c('отскок: выше тапа в 1,4 раза и не выше полного прыжка ('+Math.round(peak)+' px)',peak>GE.PEAK_TAP*1.4&&peak<=GE.PEAK_FULL);}

/* 4. реальный шаг физики: Кенотаф падает на Потеряшку и отскакивает на ≈100 px */
{const S=lvl([{t:'lost',x:80,h:0}],1e-6);
 const gy=S.gy,ground=gy-GE.PH;S.p.y=ground-100;S.p.vy=0;const it=S.items[0];
 let found=false,minY=S.p.y;
 for(let i=0;i<240;i++){GE.step(S,DT,{});if(S.found)found=true;if(found)minY=Math.min(minY,S.p.y);S.ev.length=0}
 const rise=ground-minY;
 c('Потеряшка найдена при падении сверху',found&&it.dead===1);
 c('в момент находки записано время (для праздника)',typeof it.ft==='number');
 c('отскок: поднимает на 90–125 px ('+Math.round(rise)+' px)',found&&rise>=90&&rise<=125);}

/* 5. найденный житель остаётся на уровне (радуется), и второе падение на него не даёт вторую находку */
{const S=lvl([{t:'lost',x:80,h:0}],1e-6);
 const ground=S.gy-GE.PH;const it=S.items[0];let finds=0;
 const fall=()=>{S.p.y=ground-100;S.p.vy=0;for(let i=0;i<240;i++){GE.step(S,DT,{});finds+=S.ev.filter(e=>e==='found').length;S.ev.length=0}};
 fall();
 c('после находки житель остаётся в списке уровня',S.items.includes(it)&&it.dead===1);
 fall();
 c('второе падение на жителя не даёт вторую находку (всего '+finds+')',finds===1);}

console.log('\n'+ok+' ok, '+bad.length+' FAIL');
if(bad.length)process.exit(1);

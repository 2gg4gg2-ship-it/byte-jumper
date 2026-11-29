/* ui.test.js: статический аудит оформления (без браузера). Проверяет правила брифа «тёплая мастерская-архив»:
   палитра без запрещённых оттенков (фиолетовый, сиреневый, розовый, бирюзовый), без свечения, блика, стекла и размытия,
   шрифты: первый в стеке — наш; токены из ui.css совпадают с утверждённой палитрой; шрифты лежат в assets. */
const fs=require('fs'),path=require('path');
const D=path.join(__dirname,'..','..','app','src','main','assets','features','game');
const A=path.join(__dirname,'..','..','app','src','main','assets');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8');
let ok=0,bad=[];
const c=(name,cond)=>{if(cond)ok++;else bad.push(name);console.log((cond?'ok   ':'FAIL ')+name)};
/* оттенок (0–360) и насыщенность по HEX */
const hsl=hex=>{const n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;if(mx===mn)return{h:0,s:0,l};
 const d=mx-mn,s=l>.5?d/(2-mx-mn):d/(mx+mn);let h;
 if(mx===r)h=((g-b)/d+(g<b?6:0))*60;else if(mx===g)h=((b-r)/d+2)*60;else h=((r-g)/d+4)*60;return{h,s,l}};
const UI=rd('ui.css'),MENU=rd('menu.css'),MUSIC=rd('music.js'),MENUJS=rd('menu.js');
const cssAll=UI+'\n'+MENU;
/* 1. запрещённые оттенки: фиолетовый/сиреневый/розовый (≈270–340), бирюзовый/циан (≈165–200) при заметной насыщенности */
const hexes=[...new Set((cssAll+MENUJS+MUSIC).match(/#[0-9a-fA-F]{6}\b/g)||[])];
const forbidden=hexes.filter(h=>{const {h:hu,s,l}=hsl(h);return s>.35&&l>.12&&((hu>=265&&hu<=340)||(hu>=165&&hu<=200))});
c('палитра: нет фиолетового, сиреневого, розового и бирюзового ('+(forbidden.join(' ')||'нет')+')',forbidden.length===0);
/* 2. синий допустим только как тон главы «Синий экран» (#2D62D6) и «Сокет» (#3E6A9E); проверяем, что других синих нет */
const isBlue=h=>{const {h:hu,s}=hsl(h);return s>.35&&hu>=195&&hu<265};
const allowedBlue=['#2D62D6','#3E6A9E'];
const blueUI=(UI.match(/#[0-9a-fA-F]{6}\b/g)||[]).filter(isBlue).filter(h=>!allowedBlue.includes(h.toUpperCase()));
c('синий в ui.css только как тон глав ('+blueUI.join(' ')+')',blueUI.length===0);
/* menu.css: направление «Чертёж / Синий экран» — синий только из палитры --bp-* (menu.css, см. её шапку) */
const BP=['#151C2C','#1C2538','#243049','#34425C','#6E7F9C','#9CB0D6','#8393B2','#DDE5F2','#DCEBF8','#2C3550','#E0C878','#7FC48B','#FF5A36'];
const blueMenu=(MENU.match(/#[0-9a-fA-F]{6}\b/g)||[]).filter(isBlue).filter(h=>!BP.includes(h.toUpperCase()));
c('синий в menu.css только из палитры чертежа ('+blueMenu.join(' ')+')',blueMenu.length===0);
/* 3. без свечения, блика, стекла и размытия */
const fx=[/text-shadow/,/backdrop-filter/,/blur\(/,/filter\s*:/,/drop-shadow/,/box-shadow:[^;}]*rgba\(\s*(?!0,\s*0,\s*0)/];
const fxHit=fx.filter(r=>r.test(cssAll)).map(String);
c('эффекты: нет свечения, блика, размытия и стекла ('+(fxHit.join(' ')||'нет')+')',fxHit.length===0);
const gradLines=cssAll.split('\n').filter(l=>/gradient\(/.test(l));
c('эффекты: градиенты только в клетке бумаги (.mn-paper), цветовых полей нет',gradLines.every(l=>l.includes('.mn-paper')));
/* 4. шрифты: первый в каждом стеке — наш, системные только запасными */
const fam=[...new Set([...cssAll.matchAll(/--f-[a-z]+:\s*'([^']+)'/g)].map(m=>m[1]))];
c('шрифты: только Lora, Jura и JetBrains Mono, без Geologica и Onest ('+fam.join(', ')+')',fam.join()==='Lora,Jura,JetBrains Mono');
/* 5. токены совпадают с утверждённой палитрой брифа */
const TOK={'--c-bg':'#14171A','--c-s1':'#1D2226','--c-s2':'#262D32','--c-line':'#3A444A','--c-tx':'#EDE8DC','--c-tx2':'#9AA39F','--c-amber':'#F2A93B','--c-danger':'#E35F50','--c-moss':'#8FB573'};
const tokOk=Object.entries(TOK).every(([k,v])=>new RegExp(k+':\\s*'+v,'i').test(UI));
c('токены ui.css совпадают с палитрой (фон, поверхности, линии, кость, второй текст, янтарь, опасность, мох)',tokOk);
/* 6. контраст текста: кость и второй текст на фоне, тёмный текст на янтаре — не ниже AA (4,5:1) */
const L=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255)};
const CR=(a,b)=>{const x=[L(a),L(b)].sort((p,q)=>q-p);return (x[0]+.05)/(x[1]+.05)};
c('контраст: кость на фоне ≥ 4,5 ('+CR('#EDE8DC','#14171A').toFixed(1)+')',CR('#EDE8DC','#14171A')>=4.5);
c('контраст: второй текст на фоне ≥ 4,5 ('+CR('#9AA39F','#14171A').toFixed(1)+')',CR('#9AA39F','#14171A')>=4.5);
c('контраст: тёмный текст на янтаре ≥ 4,5 ('+CR('#14171A','#F2A93B').toFixed(1)+')',CR('#14171A','#F2A93B')>=4.5);
c('контраст: опасность как текст ≥ 4,5 ('+CR('#E35F50','#14171A').toFixed(1)+')',CR('#E35F50','#14171A')>=4.5);
/* 7. файлы шрифтов на месте и подключены */
const fonts=['Lora-Regular.ttf','Lora-Bold.ttf','Jura-Medium.ttf','JetBrainsMono-Regular.ttf','JetBrainsMono-Bold.ttf'];
c('шрифты: файлы лежат в assets/fonts ('+fonts.filter(f=>!fs.existsSync(path.join(A,'fonts',f))).join(' ')+' нет)',fonts.every(f=>fs.existsSync(path.join(A,'fonts',f))));
c('шрифты: ui.css подключает каждый файл',fonts.every(f=>UI.includes(f)));
/* 8. музыка: без файлов, синтез; сигналы делят контекст с музыкой */
c('музыка: синтез в WebAudio, внешних файлов нет',!/\.(mp3|ogg|wav|m4a)/.test(MUSIC));
c('музыка: контекст общий с сигналами (GameMusic.ctx)',rd('game.js').includes('GameMusic.ctx()'));
console.log('\nИТОГ: %d ок, %d провалов',ok,bad.length);if(bad.length){console.log(bad);process.exit(1)}

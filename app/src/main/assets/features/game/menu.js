/* ===== menu.js: слой 3 (экраны). Главное меню «Байт-прыгуна» по образцу автора (тёмно-синий «терминал») =====
   Плашки байтов и звёзд, шестерёнка, название, Искра, окно DIAGNOSTIC с главой, кнопка «Играть», сетка разделов, лог.
   Сам ничего не решает и не хранит: всё, что делает меню, приходит в ctx из game.js:
   ctx = {sv, T, save, sfx, back, play, levels, endless, history, archive, setForm}. Стили и анимации: menu.css (только transform и opacity,
   без blur и filter; при prefers-reduced-motion выключены). Текст ставится через textContent, SVG-значки это статичные строки. */
const GameMenu=(()=>{
 const NS='http://www.w3.org/2000/svg';
 const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 /* форма Искры → сколько боссов надо победить. Автор правил открытия не задавал, поэтому все формы открыты; меняется одной строкой */
 const SHELL_NEED=[0,0,0,0],SHELL_NAME=['Искра','Форма I','Форма II','Форма III'];
 const TOWERS=[4,5,6,8,10],MAXST=270;/* звёзды только на обычных уровнях: 90 × 3 (на боссах их нет) */
 const teeth=()=>{let s='';for(let i=0;i<8;i++)s+='<rect x="10.4" y="1.6" width="3.2" height="4.2" rx=".9" transform="rotate('+i*45+' 12 12)"/>';return s};
 const IC={
  back:'<path d="M14.5 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  close:'<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  diamond:'<path d="M12 2.5l7.2 6.6L12 21.5 4.8 9.1z" fill="currentColor"/><path d="M4.8 9.1h14.4M9.3 9.1L12 2.5l2.7 6.6M9.3 9.1L12 21.5l2.7-12.4" fill="none" stroke="rgba(10,26,58,.4)" stroke-width="1.1" stroke-linejoin="round"/>',
  star:'<path d="M12 2.8l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L3 9.4l6.2-.9z" fill="currentColor"/>',
  gear:'<g fill="currentColor">'+teeth()+'<path fill-rule="evenodd" d="M12 6.3a5.7 5.7 0 100 11.4 5.7 5.7 0 000-11.4zm0 3.4a2.3 2.3 0 110 4.6 2.3 2.3 0 010-4.6z"/></g>',
  play:'<path d="M7.5 4.6v14.8L19.8 12z" fill="currentColor"/>',
  folder:'<path d="M3 6.6A1.6 1.6 0 014.6 5h4.1l2.1 2.3h8.6A1.6 1.6 0 0121 8.9V18a1.6 1.6 0 01-1.6 1.6H4.6A1.6 1.6 0 013 18z" fill="currentColor"/>',
  infinity:'<path d="M12 12c-1.6-2.4-3.2-3.8-5-3.8a3.8 3.8 0 100 7.6c1.8 0 3.4-1.4 5-3.8zm0 0c1.6 2.4 3.2 3.8 5 3.8a3.8 3.8 0 100-7.6c-1.8 0-3.4 1.4-5 3.8z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  book:'<path d="M5 4.8A1.8 1.8 0 016.8 3H19v15.5H6.8A1.8 1.8 0 005 20.3z" fill="currentColor"/><path d="M5 20.3A1.8 1.8 0 006.8 21H19v-2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 7.6h6.5M9 10.8h6.5" stroke="rgba(10,26,58,.55)" stroke-width="1.5" stroke-linecap="round"/>',
  doc:'<path d="M6 2.8h8.2L19 7.6V21H6z" fill="currentColor"/><path d="M14 2.8v5h5" fill="rgba(10,26,58,.35)"/><path d="M9 12h7M9 15.2h7M9 18.4h4.5" stroke="rgba(10,26,58,.55)" stroke-width="1.5" stroke-linecap="round"/>',
  bot:'<rect x="4.5" y="7.5" width="15" height="12" rx="4.5" fill="currentColor"/><rect x="7.2" y="10.8" width="9.6" height="5" rx="2.5" fill="rgba(10,26,58,.88)"/><circle cx="9.8" cy="13.3" r="1.1" fill="#7fe4ff"/><circle cx="14.2" cy="13.3" r="1.1" fill="#7fe4ff"/><path d="M12 7.5V4.2M10.2 4.2h3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'};
 const svg=(p,cls)=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');if(cls)s.setAttribute('class',cls);s.innerHTML=p;return s};
 const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
 function btn(txt,icon,cls,fn){const b=mk('button','gm-btn mn-b mn-in '+(cls||''));b.type='button';if(icon)b.append(svg(IC[icon]));b.append(mk('span','',txt));b.onclick=fn;return b}
 function ib(icon,label,cls,fn){const b=mk('button','mn-ib '+cls);b.type='button';b.setAttribute('aria-label',label);b.append(svg(IC[icon]));b.onclick=fn;return b}
 /* число «набегает» за 0,9 с; при выключенной анимации показываем сразу */
 function count(el,to){if(reduced()||to<2){el.textContent=fmt(to);return}
  const t0=performance.now();el.textContent='0';
  (function f(t){const k=Math.min(1,(t-t0)/900);el.textContent=fmt(Math.round(to*(1-Math.pow(1-k,3))));if(k<1&&el.isConnected)requestAnimationFrame(f)})(t0)}

 /* ---------- данные из сохранения ---------- */
 function info(sv){
  const nx=Math.max(1,sv.u|0),ch=Math.min(10,Math.ceil(nx/10)),first=(ch-1)*10+1,ct=GameStory.chapters[ch-1]||{};
  let got=0,total=0;for(let i=first;i<first+9;i++)got+=sv.st[i]|0;for(const k in sv.st)total+=sv.st[k]|0;
  return{nx,isB:nx%10===0,ch,first,name:ct.name||'',got,total,boss:(GameStory.bosses[ch-1]||{}).name||'',allDone:(sv.bosses|0)>=10}}

 /* ---------- фон: свет, сетка, башни-стеки, колонки кода, частицы ---------- */
 function tower(n){
  const W=14,h=7,z=11,H=n*z+2*h+2;let p='';
  for(let k=0;k<n;k++){const y=H-1-k*z;
   p+='<path class="tl" d="M0 '+(y-h)+'L'+W+' '+y+'V'+(y-z+1)+'L0 '+(y-h-z+1)+'z"/><path class="tr" d="M'+W+' '+y+'L'+2*W+' '+(y-h)+'V'+(y-h-z+1)+'L'+W+' '+(y-z+1)+'z"/>';
   p+='<path class="tt" d="M0 '+(y-h-z+1)+'L'+W+' '+(y-2*h-z+1)+'L'+2*W+' '+(y-h-z+1)+'L'+W+' '+(y-z+1)+'z"/>'}
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 '+2*W+' '+H);s.setAttribute('class','mn-tw');s.innerHTML=p;return s}
 function towers(){const t=mk('div','mn-towers');TOWERS.forEach((n,i)=>{const w=mk('div','mn-tww');w.style.setProperty('--d',(i*.7)+'s');w.append(tower(n));t.append(w)});return t}
 const CODE=['main()','render()','push()','update()','pop()','call()','run()','load()','stack.push()','return;','0x404','// TODO','while(1)','free(p)','sys.root','init()'];
 function codeCol(side){const c=mk('div','mn-code '+side),l=mk('div','mn-cl');for(let r=0;r<2;r++)CODE.forEach(s=>l.append(mk('div','',s)));c.append(l);return c}
 function dots(n){const d=mk('div','mn-dots');
  for(let i=0;i<n;i++){const s=mk('i');s.style.cssText='left:'+(Math.random()*100).toFixed(1)+'%;top:'+(20+Math.random()*70).toFixed(1)+'%;--s:'+(2+Math.random()*3).toFixed(1)+'px;--t:'+(5+Math.random()*7).toFixed(1)+'s;--w:'+(-Math.random()*9).toFixed(1)+'s';d.append(s)}
  return d}
 const background=()=>[mk('div','mn-glow'),mk('div','mn-lines'),towers(),codeCol('l'),codeCol('r'),dots(16),mk('div','mn-vig')];

 /* ---------- верх: назад, байты, звёзды, настройки ---------- */
 function chip(icon,big,small,cls){const c=mk('div','mn-chip '+cls),t=mk('div','mn-ct'),n=mk('b','',big);c.append(svg(IC[icon]));t.append(n);if(small)t.append(mk('small','',small));c.append(t);return{c,n}}
 function top(c,I){
  const r=mk('div','mn-top mn-in'),by=chip('diamond','0',c.T('Байтов'),'mn-by'),st=chip('star','0','','mn-st');
  st.n.after(mk('span','mn-of','/'+MAXST));by.n.textContent=fmt(c.sv.b|0);st.n.textContent=String(I.total);
  requestAnimationFrame(()=>{count(by.n,c.sv.b|0);count(st.n,I.total)});
  r.append(ib('back',c.T('Назад'),'mn-back',c.back),by.c,st.c,ib('gear',c.T('Настройки'),'mn-gear',()=>settings(r.closest('.mn-root'),c)));return r}

 /* ---------- название, Искра, окно главы ---------- */
 function hero(c){const h=mk('div','mn-hero mn-in');h.append(mk('div','mn-tag','KAIREMA // SYS.ROOT // KEY_00'),mk('h1','mn-title',c.T('Байт-прыгун')),mk('p','mn-tagline',c.T('Один тап — прыжок. Держи — прыгнешь выше.')));return h}
 function stage(c){
  const s=mk('div','mn-stage mn-in');
  if(typeof GameSpark==='undefined')return s;
  const cv=mk('canvas','mn-spark');cv.width=cv.height=256;cv.setAttribute('aria-hidden','true');
  const draw=()=>GameSpark.portrait(cv,c.sv.form|0);c.redraw=draw;GameSpark.whenReady(draw);
  s.append(mk('i','mn-halo'),cv);return s}
 function segs(I,sv){
  const w=mk('div','mn-seg');w.setAttribute('aria-hidden','true');
  for(let i=0;i<10;i++){const boss=i===9,L=I.first+i,e=mk('i',boss?'bs':'');
   if(boss?(sv.bosses|0)>=I.ch:L<I.nx)e.classList.add('dn');else if(L===I.nx)e.classList.add('nw');w.append(e)}
  return w}
 function diag(c,I){
  const d=mk('section','mn-diag mn-in'),h=mk('header','mn-dh'),b=mk('div','mn-db'),wc=mk('i','mn-wc');
  d.setAttribute('aria-label',c.T('Глава'));wc.append(mk('b','','_'),mk('b','','\u25a1'),mk('b','','\u00d7'));
  h.append(mk('span','','DIAGNOSTIC'),wc);
  const t=mk('div','mn-ch',c.T('Глава')+' '+String(I.ch).padStart(2,'0')+' \u00b7 '+I.name);
  const stamp=mk('div','mn-stamp',I.allDone?'[ '+c.T('Статус: завершено')+' ]':'[ '+c.T('Статус: активен')+' ]');
  const nx=mk('div','mn-nx',I.isB?c.T('Босс главы')+': '+I.boss:c.T('Дальше')+': '+c.T('уровень')+' '+I.nx+' \u00b7 \u2605 '+I.got+' / 27');
  const best=mk('div','mn-best',c.T('Рекорд')+': '+fmt(c.sv.best|0));
  b.append(t,stamp,segs(I,c.sv),nx,best);d.append(h,b);return d}

 /* ---------- кнопки ---------- */
 function playBtn(c,I){
  const b=btn(c.T('Играть')+' \u00b7 '+(I.isB?c.T('Босс'):c.T('Уровень')+' '+I.nx),'play','mn-play',c.play);return b}
 function shellBtn(c){
  const b=btn(c.T('Оболочка'),'bot','mn-wide',()=>shell(b.closest('.mn-root'),c));
  const s=mk('small','',c.T(SHELL_NAME[c.sv.form|0]||SHELL_NAME[0]));b.append(s);return b}
 function grid(c){
  const g=mk('div','mn-grid');
  g.append(btn(c.T('Уровни'),'folder','',c.levels),btn(c.T('Бесконечный'),'infinity','',c.endless),
   btn(c.T('История'),'book','',c.history),btn('Архив \u00b7 '+(c.sv.lfs.length),'doc','',c.archive),shellBtn(c));
  return g}
 function log(c,I){
  const l=mk('div','mn-log');l.setAttribute('aria-hidden','true');
  [['INFO','профиль загружен \u00b7 \u2605 '+I.total],['INFO','глава '+String(I.ch).padStart(2,'0')+' \u00b7 статус: '+(I.allDone?'завершено':'активен')],['WARN','помехи: '+GameFlags.modeLabel(c.sv.mode)]]
   .forEach(([k,t],i)=>{const r=mk('div','',''),a=mk('b',k==='WARN'?'w':'','['+k+']');r.style.setProperty('--k',i);r.append(a,mk('span','',' '+t));l.append(r)});
  return l}

 /* ---------- листы: настройки и «Оболочка» ---------- */
 function sheet(root,title){
  const o=mk('div','mn-ov'),p=mk('div','mn-sheet'),h=mk('div','mn-sh');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',title);
  const close=()=>{o.classList.remove('on');setTimeout(()=>o.remove(),220)};
  h.append(mk('b','',title),ib('close','Закрыть','mn-x',close));o.onclick=e=>{if(e.target===o)close()};
  p.append(h);o.append(p);root.append(o);requestAnimationFrame(()=>o.classList.add('on'));return{p,close}}
 function row(label,ctl){const r=mk('div','mn-row');r.append(mk('span','',label),ctl);return r}
 function sw(c){
  const b=mk('button','mn-sw');b.type='button';b.setAttribute('role','switch');
  const set=()=>{b.setAttribute('aria-checked',c.sv.snd?'true':'false');b.classList.toggle('on',!!c.sv.snd)};
  b.onclick=()=>{c.sv.snd=!c.sv.snd;c.save();set();if(c.sv.snd)c.sfx()};set();b.append(mk('i'));return b}
 function seg(c){
  const w=mk('div','mn-segc'),bs=[];w.setAttribute('role','group');
  const upd=()=>bs.forEach(([m,b])=>{const on=c.sv.mode===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
  GameFlags.MODES.forEach(m=>{const b=mk('button','',GameFlags.modeLabel(m));b.type='button';b.onclick=()=>{c.sv.mode=m;c.sv.gl=m!=='off';c.save();upd()};bs.push([m,b]);w.append(b)});
  upd();return w}
 function settings(root,c){
  const s=sheet(root,c.T('Настройки'));
  const hb=btn(c.T('История'),'book','mn-hbtn',()=>{s.close();c.history()});hb.classList.remove('mn-in');
  s.p.append(row(c.T('Звук'),sw(c)),row(c.T('Помехи'),seg(c)),hb)}
 function shell(root,c){
  const s=sheet(root,c.T('Оболочка')),g=mk('div','mn-forms');
  for(let i=0;i<4;i++){
   const b=mk('button','mn-form'),cv=mk('canvas');cv.width=cv.height=160;b.type='button';b.append(cv,mk('span','',c.T(SHELL_NAME[i])));
   const lock=(c.sv.bosses|0)<SHELL_NEED[i];b.disabled=lock;
   const mark=()=>{const on=(c.sv.form|0)===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')};
   b.onclick=()=>{c.setForm(i);if(c.redraw)c.redraw();g.querySelectorAll('.mn-form').forEach(x=>x.__m());root.querySelectorAll('.mn-wide small').forEach(x=>{x.textContent=c.T(SHELL_NAME[i])})};
   b.__m=mark;mark();if(typeof GameSpark!=='undefined')GameSpark.whenReady(()=>GameSpark.portrait(cv,i));g.append(b)}
  s.p.append(g)}

 /* ---------- сборка ---------- */
 function render(b,c){
  b.textContent='';
  const root=mk('div','mn-root'),bg=mk('div','mn-bg'),sc=mk('div','mn-scroll'),w=mk('div','mn-wrap'),I=info(c.sv),L=mk('div','mn-l'),R=mk('div','mn-r');
  bg.setAttribute('aria-hidden','true');bg.append(...background());
  L.append(hero(c),stage(c),diag(c,I));R.append(playBtn(c,I),grid(c),log(c,I));
  w.append(top(c,I),L,R);sc.append(w);root.append(bg,sc);b.append(root);
  root.querySelectorAll('.mn-in').forEach((e,i)=>e.style.setProperty('--i',i));
  return root}
 return{render,info,SHELL_NEED}})();

/* HUD по главам (0.20.1): окна «ЖИЗНИ» и «БАЙТЫ», сердце и значок байта берут цвет главы и свою форму сердца (каждые 10 уровней).
   Только рисунок: x,y — верхний левый угол окна; кнопка «x» — в XBTN (от правого края окна). Логики нет. */
const GameChapterHud=(()=>{
 const XBTN={dx:12,dy:2.5,w:9,h:8};   /* кнопка «x»: x = правый край − dx, y = dy, размер w×h */
 const kitOf=th=>GameChapter.kit(th),chOf=th=>GameChapter.chOf(th);
 /* окно: тёмное тело, заголовок в два тона акцента, кнопка «x» цветом красного главы, тонкие строки */
 function win(c,x,y,w,h,title,side,th){
  const K=kitOf(th),light=chOf(th)===10;
  c.save();c.translate(x,y);
  c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=4;c.shadowOffsetY=2;c.fillStyle=K.deep;c.fillRect(0,0,w,h);
  c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
  const g=c.createLinearGradient(0,0,0,11);g.addColorStop(0,K.light);g.addColorStop(1,K.mid);c.fillStyle=g;c.fillRect(1,1,w-2,10);
  c.fillStyle=K.hi;c.globalAlpha=.6;c.fillRect(1,1,w-2,1);c.globalAlpha=1;
  c.font='700 7px system-ui,sans-serif';c.textBaseline='middle';c.textAlign='left';c.fillStyle=light?K.ink:K.hi;c.fillText(title,5,6.5);
  if(side){c.textAlign='right';c.fillText(side,w-XBTN.dx-4,6.5)}
  c.fillStyle=K.red;c.fillRect(w-XBTN.dx,XBTN.dy,XBTN.w,XBTN.h);
  c.fillStyle=light?K.ink:'#ffffff';c.textAlign='center';c.fillText('x',w-XBTN.dx+XBTN.w/2,6.5);
  c.fillStyle=K.dark;c.globalAlpha=.35;for(let yy=12;yy<h-2;yy+=2)c.fillRect(2,yy,w-4,.5);c.globalAlpha=1;
  c.strokeStyle=K.acc;c.lineWidth=.8;c.strokeRect(-.4,-.4,w+.8,h+.8);
  c.restore()}
 /* форма сердца: 0 — классическое, 1 — гранёное, 2 — пиксельное, 3 — чип с вырезом */
 function heartPath(c,x,y,s,kind){
  c.beginPath();
  if(kind===0){c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.3,y+s*.1,x-s*.6,y-s*1.1,x,y-s*.35);c.bezierCurveTo(x+s*.6,y-s*1.1,x+s*1.3,y+s*.1,x,y+s*.9)}
  else if(kind===1){c.moveTo(x,y+s*.9);c.lineTo(x-s*1.1,y-s*.1);c.lineTo(x-s*.6,y-s*1.0);c.lineTo(x,y-s*.5);c.lineTo(x+s*.6,y-s*1.0);c.lineTo(x+s*1.1,y-s*.1)}
  else if(kind===2){const q=s*.5,rows=['01010','11111','11111','01110','00100'];for(let r=0;r<5;r++)for(let k=0;k<5;k++)if(rows[r][k]==='1')c.rect(x+(k-2.5)*q,y+(r-2.4)*q,q*.92,q*.92)}
  else{c.moveTo(x-s*.9,y-s*.6);c.lineTo(x-s*.3,y-s*1.0);c.lineTo(x+s*.3,y-s*1.0);c.lineTo(x+s*.9,y-s*.6);c.lineTo(x+s*.9,y+s*.8);c.lineTo(x-s*.9,y+s*.8)}
  if(kind!==2)c.closePath()}
 /* сердце одного цвета главы; on — горит (последняя жизнь мигает), иначе тусклое */
 function heart(c,x,y,s,on,low,th,t){
  const K=kitOf(th),kind=chOf(th)%4;
  c.save();heartPath(c,x,y,s,kind);
  if(on){c.globalAlpha=low&&Math.sin(t*8)<=0?.5:1;c.fillStyle=K.red;c.fill();c.globalAlpha=1;c.strokeStyle=K.ink;c.lineWidth=.6;c.stroke()}
  else{c.fillStyle=K.dark;c.fill();c.strokeStyle=K.mid;c.lineWidth=.7;c.stroke()}
  c.restore()}
 /* значок байта — монетка главы (той же формы и цвета, что на уровне) */
 function byte(c,x,y,s,th,t){GameChapter.coin(c,th,x,y,t,s)}
 return{win,heart,byte,XBTN}})();

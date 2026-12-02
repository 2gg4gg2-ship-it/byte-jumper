/* Управление прыжком и жесты (0.20.2). Одно место для касаний, мыши, клавиш и джойстика боя; без DOM, тестируется в Node.
   Источник нажатия — строка: 'p:<pointerId>' (палец или мышь) или 'k:<code>' (клавиша Space или стрелка вверх).
   held(): удерживается хотя бы один источник. Отпущенный палец или клавиша не отменяют удержание других.
   take(): нажатие (pressed) — фронт: одно на каждое новое касание или клавишу, копится до ближайшего шага физики и не теряется между кадрами.
   cancel(): сбрасывает всё (пауза, оверлей, потеря фокуса), чтобы старое нажатие не сработало после возврата в игру.
   swipe(): жест по смещению: 0 — ничего, 1 — половина экрана (счётчик выхода), 2 — полный свайп (выход). Жест, который идёт вертикальнее, чем горизонтально (дрейф пальца при прыжке), не считается. Длиннее 0,9 с — не считается, как и раньше. */
const GameControls=(()=>{
 function create(){
  const held=new Map();let pending=false;
  return{
   down(src){if(held.has(src))return false;held.set(src,1);pending=true;return true},
   up(src){held.delete(src)},
   cancel(){held.clear();pending=false},
   held(){return held.size>0},
   take(){const f={down:held.size>0,pressed:pending};pending=false;return f},
   count(){return held.size}
  }
 }
 function swipe(dx,dy,dt,W){
  if(!W||dt>900)return 0;
  if(Math.abs(dy)>Math.abs(dx))return 0;
  if(Math.abs(dx)>=W*.8)return 2;
  if(Math.abs(dx)>=W*.35)return 1;
  return 0;
 }
 return{create,swipe}
})();

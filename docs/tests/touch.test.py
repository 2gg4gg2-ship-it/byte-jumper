"""Касания и клавиши в живой игре (0.20.2): два пальца, клавиша, пауза и потеря фокуса не ломают уровень.
Логика прыжка проверяется в controls.test.js; здесь — подключение к game.js и отсутствие ошибок страницы.
Запуск: python3 -I docs/tests/touch.test.py (нужен Playwright, как у ui.test.py)."""
import json,os,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
UI='file://'+os.path.join(ROOT,'app','src','main','assets','index.html')
SAVE={'u':41,'st':{str(i):(3 if i%3 else 1) for i in range(1,41) if i%10},'b':500,'best':0,'boss':False,'snd':1,'bosses':4,
      'seen':True,'gl':True,'mode':'full','lfs':[4,9],'form':0}
ok=0;bad=[]
def check(name,cond,extra=''):
    global ok
    if cond: ok+=1; print('ok   '+name)
    else: bad.append(name); print('FAIL '+name+(' '+str(extra) if extra else ''))
PTR="""(([type,id,x,y])=>{const c=document.querySelector('canvas');if(!c)return false;
 c.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch',isPrimary:id===1}));return true})"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':360,'height':780},device_scale_factor=1)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(UI); pg.wait_for_timeout(300)
    pg.evaluate("localStorage.setItem('kairema.game.v1',JSON.stringify(%s))"%json.dumps(SAVE))
    pg.reload(); pg.wait_for_timeout(1400)
    pg.evaluate("document.querySelector('.mn-play').click()"); pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('.gm-intro .gm-btn')&&document.querySelector('.gm-intro .gm-btn').click()"); pg.wait_for_timeout(500)
    check('уровень запущен: есть холст', pg.evaluate("!!document.querySelector('canvas')"))
    # длинный прыжок пальцем 1, короткий пальцем 2 поверх, палец 2 уходит — палец 1 ещё держит
    pg.evaluate(PTR,['pointerdown',1,150,500]); pg.wait_for_timeout(120)
    pg.evaluate(PTR,['pointerdown',2,200,500]); pg.wait_for_timeout(60)
    pg.evaluate(PTR,['pointerup',2,200,500]); pg.wait_for_timeout(200)
    pg.evaluate(PTR,['pointerup',1,150,500]); pg.wait_for_timeout(200)
    # отмена касания (системный жест) и потеря захвата
    pg.evaluate(PTR,['pointerdown',3,150,500]); pg.evaluate(PTR,['pointercancel',3,150,500]); pg.wait_for_timeout(100)
    # клавиша прыжка с повтором и отпусканием
    pg.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true}))")
    pg.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',repeat:true,bubbles:true}))")
    pg.wait_for_timeout(120)
    pg.evaluate("document.dispatchEvent(new KeyboardEvent('keyup',{code:'Space',key:' ',bubbles:true}))"); pg.wait_for_timeout(150)
    # потеря фокуса с зажатым пальцем: держание должно сброситься
    pg.evaluate(PTR,['pointerdown',4,150,500]); pg.evaluate("window.dispatchEvent(new Event('blur'))"); pg.wait_for_timeout(150)
    pg.evaluate(PTR,['pointerup',4,150,500]); pg.wait_for_timeout(100)
    # пауза и возврат
    pg.evaluate("document.querySelector('.gm-pb').click()"); pg.wait_for_timeout(300)
    check('пауза открылась', pg.evaluate("document.querySelectorAll('.gm-ov').length")>0)
    pg.evaluate(PTR,['pointerdown',5,150,500]); pg.wait_for_timeout(100)
    pg.evaluate("[...document.querySelectorAll('.gm-ov .gm-btn')].find(x=>x.textContent.startsWith('Продолж')).click()"); pg.wait_for_timeout(300)
    pg.evaluate(PTR,['pointerup',5,150,500]); pg.wait_for_timeout(300)
    check('после паузы уровень продолжается: холст на месте', pg.evaluate("!!document.querySelector('canvas')"))
    check('игра не в состоянии сбоя', pg.evaluate("!document.body.textContent.includes('Игра остановлена из-за ошибки')"))
    check('нет ошибок страницы', not errs, errs[:3])
    print('\nИТОГ: %d ок, %d провалов'%(ok,len(bad)))
    b.close()
sys.exit(1 if bad else 0)

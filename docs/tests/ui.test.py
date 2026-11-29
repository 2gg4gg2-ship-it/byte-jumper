"""Браузерные проверки оформления 0.17.13: шапка с «назад» не уезжает при прокрутке (уровни, архив, история),
музыка играет и выключается переключателем «Звук», пауза показывает сводку и три кнопки и закрывается.
Запуск: python3 -I docs/tests/ui.test.py (нужен Playwright, как у standalone.test.py)."""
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
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':360,'height':780},device_scale_factor=2)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(UI); pg.wait_for_timeout(300)
    pg.evaluate("localStorage.setItem('kairema.game.v1',JSON.stringify(%s))"%json.dumps(SAVE))
    pg.reload(); pg.wait_for_timeout(1400)
    def open_screen(text):
        pg.evaluate("[...document.querySelectorAll('.mn-grid button')].find(x=>(x.querySelector('.mn-lbl')||x).textContent.startsWith(%s)).click()"%json.dumps(text)); pg.wait_for_timeout(700)
    def sticky_top():
        return pg.evaluate("(()=>{const e=document.querySelector('.gm-b>.gm-lt');if(!e)return null;const b=document.querySelector('.gm-b');b.scrollTop=1200;return Math.round(e.getBoundingClientRect().top)})()")
    # 1. шапка остаётся видна после прокрутки на трёх экранах
    for name,key in [('Уровни','Уровни'),('Архив','Архив'),('История','История')]:
        open_screen(key)
        t=sticky_top()
        check('шапка «назад» прилипает на экране «%s» (top=%s)'%(name,t), t is not None and 0<=t<=100, t)
        pg.evaluate("document.querySelector('.gm-lt button').click()"); pg.wait_for_timeout(500)
    # 2. музыка: играет; переключатель «Звук» выключает её
    st=pg.evaluate("GameMusic.state()")
    check('музыка играет в меню', st['playing'] and st['on'], st)
    pg.evaluate("document.querySelector('.mn-gear').click()"); pg.wait_for_timeout(350)
    pg.evaluate("document.querySelector('.mn-sw').click()"); pg.wait_for_timeout(250)
    st=pg.evaluate("GameMusic.state()")
    check('переключатель «Звук» выключает музыку', (not st['on']) and (not st['playing']), st)
    pg.evaluate("document.querySelector('.mn-ov').remove()"); pg.wait_for_timeout(100)
    pg.evaluate("document.querySelector('.mn-sw')&&null"); pg.evaluate("GameMusic.setEnabled(true)"); pg.wait_for_timeout(200)
    # 3. пауза: сводка и три кнопки; «Продолжить» закрывает
    pg.evaluate("document.querySelector('.mn-play').click()"); pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('.gm-intro .gm-btn')&&document.querySelector('.gm-intro .gm-btn').click()"); pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('.gm-pb').click()"); pg.wait_for_timeout(500)
    txt=pg.evaluate("[...document.querySelectorAll('.gm-ov .gm-btn')].map(x=>x.textContent.trim())")
    check('пауза: три кнопки Продолжить/Заново/В меню',txt==['Продолжить','Заново','В меню'],txt)
    sub=pg.evaluate("(document.querySelector('.gm-ov .gm-sub')||{}).textContent||''")
    check('пауза: показана сводка уровня ('+sub+')',sub.startswith('Глава'),sub)
    pg.evaluate("[...document.querySelectorAll('.gm-ov .gm-btn')].find(x=>x.textContent.startsWith('Продолж')).click()"); pg.wait_for_timeout(300)
    check('«Продолжить» закрывает паузу',pg.evaluate("document.querySelectorAll('.gm-ov').length")==0)
    check('нет ошибок страницы',not errs,errs[:3])
    print('\nИТОГ: %d ок, %d провалов'%(ok,len(bad)))
    b.close()
sys.exit(1 if bad else 0)

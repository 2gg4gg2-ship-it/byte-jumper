"""Доступ владельца (0.24.0): без флага экран «Уровни» закрыт; 5 нажатий на заголовок открывают окно кода;
верный код открывает все уровни и боссы, ещё раз верный код снимает доступ. Код не хранится в тесте:
запуск: OWNER_CODE=<код> python3 -I docs/tests/owner.test.py (нужен Playwright)."""
import json,os,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
UI='file://'+os.path.join(ROOT,'app','src','main','assets','index.html')
CODE=os.environ.get('OWNER_CODE','')
if not CODE:
    print('нужен код владельца в переменной OWNER_CODE'); sys.exit(2)
SAVE={'u':3,'st':{'1':3,'2':2},'b':0,'best':0,'boss':False,'snd':0,'bosses':0,'seen':True,'gl':True,'mode':'full','lfs':[],'form':0}
ok=0;bad=[]
def check(name,cond,extra=''):
    global ok
    if cond: ok+=1; print('ok   '+name)
    else: bad.append(name); print('FAIL '+name+(' '+str(extra) if extra else ''))
LOCKED="document.querySelectorAll('.gm-lv.lock').length"
DISABLED="document.querySelectorAll('.gm-lv:disabled').length"
BOSSES="document.querySelectorAll('.gm-lv.gm-boss').length"
FOOT="document.querySelector('.bp-lv')&&document.querySelector('.bp-lv').textContent.includes('доступ владельца')"
OPEN_LEVELS="""[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Уровни')).click()"""
TAP5="""(()=>{const h=document.querySelector('.bp-lv h3');if(!h)return false;for(let i=0;i<5;i++)h.click();return true})()"""
PROMPT="!!document.querySelector('.gm-ov.own input')"
ERR="(document.querySelector('.gm-ov.own')||{textContent:''}).textContent.includes('Неверный код')"
def enter(pg,code):
    return pg.evaluate("""(code)=>{const i=document.querySelector('.gm-ov.own input');if(!i)return false;i.value=code;
      [...document.querySelectorAll('.gm-ov.own button')].find(x=>x.textContent.includes('ОК')).click();return true}""",code)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':360,'height':780},device_scale_factor=1)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(UI); pg.wait_for_timeout(300)
    pg.evaluate("localStorage.setItem('kairema.game.v1',JSON.stringify(%s))"%json.dumps(SAVE))
    pg.reload(); pg.wait_for_timeout(1400)
    pg.evaluate(OPEN_LEVELS); pg.wait_for_timeout(500)
    check('без флага владельца: уровни закрыты', pg.evaluate(LOCKED)>0, pg.evaluate(LOCKED))
    check('без флага владельца: есть закрытые кнопки', pg.evaluate(DISABLED)>0)
    check('без флага владельца: строки доступа нет', not pg.evaluate(FOOT))
    pg.evaluate(TAP5); pg.wait_for_timeout(400)
    check('5 нажатий: открыто окно кода', pg.evaluate(PROMPT))
    check('5 нажатий: уровни пока закрыты', pg.evaluate(LOCKED)>0)
    enter(pg,'000'); pg.wait_for_timeout(300)
    check('неверный код: сообщение об ошибке', pg.evaluate(ERR))
    check('неверный код: уровни закрыты, флага нет', pg.evaluate(LOCKED)>0 and not pg.evaluate("JSON.parse(localStorage.getItem('kairema.game.v1')).owner===true"))
    pg.evaluate(TAP5); pg.wait_for_timeout(300)
    enter(pg,CODE); pg.wait_for_timeout(500)
    check('верный код: все уровни открыты', pg.evaluate(LOCKED)==0, pg.evaluate(LOCKED))
    check('верный код: ни одна кнопка не отключена', pg.evaluate(DISABLED)==0, pg.evaluate(DISABLED))
    check('верный код: все 10 боссов видны', pg.evaluate(BOSSES)==10, pg.evaluate(BOSSES))
    check('верный код: строка доступа владельца на экране', pg.evaluate(FOOT))
    check('флаг записан в сохранение', pg.evaluate("JSON.parse(localStorage.getItem('kairema.game.v1')).owner===true"))
    pg.reload(); pg.wait_for_timeout(1400)
    pg.evaluate(OPEN_LEVELS); pg.wait_for_timeout(500)
    check('после перезагрузки флаг сохранён: уровни открыты', pg.evaluate(LOCKED)==0, pg.evaluate(LOCKED))
    pg.evaluate(TAP5); pg.wait_for_timeout(300)
    check('выключение: окно кода снова просит код', pg.evaluate(PROMPT))
    enter(pg,CODE); pg.wait_for_timeout(500)
    check('повторный верный код: доступ снят, уровни закрыты', pg.evaluate(LOCKED)>0, pg.evaluate(LOCKED))
    pg.evaluate(TAP5); pg.wait_for_timeout(300)
    enter(pg,CODE); pg.wait_for_timeout(500)
    pg.evaluate("[...document.querySelectorAll('.gm-lv')].find(x=>x.textContent.trim().startsWith('61')).click()"); pg.wait_for_timeout(900)
    check('доступ владельца: уровень 61 запускается (холст есть)', pg.evaluate("!!document.querySelector('canvas')"))
    pg.reload(); pg.wait_for_timeout(1200)
    check('доступ владельца: после перезагрузки в сохранении остался', pg.evaluate("JSON.parse(localStorage.getItem('kairema.game.v1')).owner===true"))
    pg.evaluate(OPEN_LEVELS); pg.wait_for_timeout(400)
    pg.evaluate("[...document.querySelectorAll('.gm-lv.gm-boss')].find(x=>x.textContent.trim().startsWith('60')).click()"); pg.wait_for_timeout(1200)
    check('доступ владельца: босс 60 запускается (холст есть)', pg.evaluate("!!document.querySelector('canvas')"))
    pg.evaluate("document.querySelector('.gm-pb')&&document.querySelector('.gm-pb').click()"); pg.wait_for_timeout(300)
    check('игра не в состоянии сбоя', pg.evaluate("!document.body.textContent.includes('Игра остановлена из-за ошибки')"))
    check('нет ошибок страницы', not errs, errs[:3])
    print('\nИТОГ: %d ок, %d провалов'%(ok,len(bad)))
    b.close()
sys.exit(1 if bad else 0)

"""実際のマウスとキーで、ランクアップ→次の建物まで行けるか"""
from playwright.sync_api import sync_playwright
import sys
st=int(sys.argv[1]);how=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':1000,'height':640}).new_page();pg.set_default_timeout(60000);pg.on('pageerror',lambda e:print('PAGEERR',e))
    pg.add_init_script("try{if(!localStorage.getItem('mh_stage')){localStorage.setItem('mh_stage','%d');localStorage.setItem('mh_rank','1');for(const k of ['mh_quality','inn_quality','hotel_quality','resort_quality'])localStorage.setItem(k,'low')}}catch(e){}"%st)
    pg.goto('http://localhost:3111/');pg.wait_for_function("window.__test&&window.__W.stage===%d&&!document.querySelector('#start').disabled"%st);pg.click('[data-m=solo]');pg.click('#start');pg.wait_for_function("document.body.dataset.mode==='play'")
    pg.evaluate("()=>{const t=__test,S=t.S;t.PLAN.ev.length=0;S.money=9000;for(const k in S.rate)S.rate[k]=4.9;t.shopOpen_()}");pg.wait_for_timeout(1500)
    pg.click('#shop button:has-text("2 建物")');pg.click('#shop button:has-text("支払う")');pg.wait_for_timeout(1200)
    if how=='go':pg.screenshot(path='/home/claude/q/s/cert2.png');pg.click('#certG')
    else:
        pg.click('#certX');pg.wait_for_timeout(1200);print('閉じた後',pg.evaluate("()=>[document.querySelector('#shop').hidden,!!document.pointerLockElement]"));pg.evaluate("()=>__test.shopOpen_()");pg.wait_for_timeout(1000);print('開き直し',pg.evaluate("()=>!!document.pointerLockElement"));pg.click('#shop button:has-text("2 建物")');pg.click('#shop button:has-text("向かう")')
    pg.wait_for_function("window.__W.stage===%d&&!window.__W.busy"%(st+1),timeout=90000);print(st,how,'→',pg.evaluate("()=>[window.__W.stage,document.body.dataset.mode,__test.S.money]"));b.close()

"""建物を移っても、前の建物の状態が残るか(PORT=3111)"""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);h=b.new_context(viewport={'width':400,'height':240}).new_page();h.set_default_timeout(300000);h.on('pageerror',lambda e:print('PAGEERR',e,(e.stack or '')[:300]))
    h.add_init_script("try{if(!localStorage.getItem('mh_stage')){localStorage.setItem('mh_stage','2');localStorage.setItem('mh_rank','1');localStorage.setItem('mh_rank3','1');for(const k of ['mh_quality','inn_quality','hotel_quality'])localStorage.setItem(k,'low')}}catch(e){}")
    W=lambda n:h.wait_for_function("n=>window.__W.stage===n&&window.__test&&!window.__W.busy&&document.body.dataset.mode==='play'",arg=n)
    h.goto('http://localhost:3111');h.wait_for_function("window.__test&&!document.querySelector('#start').disabled");h.evaluate("()=>{document.querySelector('[data-m=bot]').click();document.querySelector('#start').click()}")
    Q="()=>{const S=__test.S;return JSON.stringify([S.day,+S.h.toFixed(1),S.money,Object.values(S.guests).map(g=>[g.id,g.ph,g.room]),S.rooms.map(r=>r.st),Object.keys(S.items).length,__test.actors.length])}"
    h.evaluate("()=>{const t=__test;let k=0;while(t.S.h<20&&k++<9000)t.step(.05)}");print('宿屋 前',h.evaluate(Q));h.evaluate("()=>{const e=[...document.querySelectorAll('button')];__test.openShop?.()}")
    h.evaluate("()=>__test.leaveTo?__test.leaveTo(3):null");
    if h.evaluate("()=>!__test.leaveTo"):print('leaveTo なし')
    W(3);print('ホテル',h.evaluate(Q));h.evaluate("()=>{for(let i=0;i<100;i++)__test.step(.05);__test.leaveTo(2)}");W(2);print('宿屋 後',h.evaluate(Q))
    h.evaluate("()=>{for(let i=0;i<200;i++)__test.step(.05);const e=new Event('x');document.querySelector('#pause').hidden=false}");h.evaluate("()=>__test.openPause()");print(h.evaluate("()=>document.querySelector('#saveT').textContent+' / '+document.querySelector('#saveB').textContent"));h.screenshot(path='/home/claude/bk/s/ps.png')
    h.reload();h.wait_for_function("window.__test&&!document.querySelector('#start').disabled");print(h.evaluate("()=>{const s=document.querySelector('#start');s.click();return document.querySelector('#cont').textContent+' / '+s.textContent}"));b.close()

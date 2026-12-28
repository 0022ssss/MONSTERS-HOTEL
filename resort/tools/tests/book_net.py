"""実際の server.cjs(PORT=3111)で2人プレイを確かめる。友達はモーテルのページから合言葉だけで合流する"""
from playwright.sync_api import sync_playwright
OUT='/home/claude/r4/s/'
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(args=A);P=[]
    for st in ('4','1'):
        c=b.new_context(viewport={'width':420,'height':250});pg=c.new_page();pg.set_default_timeout(300000);pg.on('pageerror',lambda e,s=st:print('PAGEERR',s,e,(e.stack or '')[:400]))
        pg.add_init_script("try{if(!localStorage.getItem('mh_stage')){localStorage.setItem('mh_stage','%s');for(const k of ['mh_quality','inn_quality','hotel_quality','resort_quality'])localStorage.setItem(k,'low')}}catch(e){}"%st);pg.goto('http://localhost:3111/');pg.wait_for_function('window.__test',timeout=300000);P.append(pg)
    h,f=P
    h.evaluate("()=>{document.querySelector('[data-m=friend]').click();document.querySelector('#start').click()}");h.wait_for_function("document.body.dataset.mode==='play'")
    code=h.evaluate("()=>__test.NET.code");print('code',code)
    f.evaluate("c=>{const e=[...document.querySelectorAll('[data-m]')].find(b=>b.dataset.m==='friend');e.click();document.querySelector('#jc').value=c;document.querySelector('#join').click()}",code)
    f.wait_for_function("window.__W.stage===4&&window.__test&&document.body.dataset.mode==='play'&&!window.__W.busy",timeout=400000);print('friend',f.evaluate("()=>[__W.stage,__test.NET.role,__test.actors.length,localStorage.getItem('mh_stage'),localStorage.getItem('mh_rank4')]"))
    H=lambda s:h.evaluate(s);F=lambda s:f.evaluate(s)
    B="()=>{const o=__test.book.st();return [o.open,o.at,o.mis.map(m=>m.id+':'+m.p)]}"
    H("()=>{const S=__test.S;S.rooms[1].st='dirty';S.rooms[1].sheet='dirty';S.fire=.05}")
    F("()=>Object.assign(__test.pl,{x:-7.0,y:.3,z:-1.5})");f.wait_for_timeout(2500);F("()=>__test.perform('book:ops')");f.wait_for_timeout(3000)
    print('友達が開く  F',F(B),' H',H(B));f.set_viewport_size({'width':1000,'height':580});f.wait_for_timeout(500);f.screenshot(path='/home/claude/bk/s/net.png')
    H("()=>{__test.S.power=false}");f.wait_for_timeout(4500);print('開いたまま増える F',F(B))
    H("()=>{Object.assign(__test.pl,{x:-23.3,y:.3,z:-22.9});}");h.wait_for_timeout(600);H("()=>__test.perform('book:cook')");h.wait_for_timeout(800);print('H',H(B),'F',F(B))
    f.keyboard.press('KeyE');f.wait_for_timeout(400);print('F閉',F(B)[0:1],'H',H(B)[0:1]);b.close()

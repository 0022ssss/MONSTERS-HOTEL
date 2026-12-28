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
    H("()=>{const t=__test,S=t.S;t.PLAN.ev.length=0;t.addBot(0);S.h=21;S.stock.veg=5;window.A=t.mkOmen('chef',-1);A.t=.2}");h.wait_for_timeout(5000)
    q="()=>{const S=__test.S;return JSON.stringify([Object.values(S.ghosts).map(g=>[g.k,g.st,g.cs,+g.x.toFixed(1),+g.z.toFixed(1)]),S.chef,Object.values(S.items).filter(i=>/recipe|core|trap|badge/.test(i.t)).map(i=>[i.id,i.d.on||0]),S.role,S.dxn])}"
    print('H',H(q));print('F',F(q))
    # 友達が担当を変える・封印装置を取って置く
    F("()=>{__test.NET.send(['role','b0','ski']);__test.NET.send(['role','no','clean']);const t=__test;Object.assign(t.pl,{x:10.3,y:.3,z:-15.2})}");f.wait_for_timeout(2500)
    F("()=>{__test.perform('item:trap0')}");f.wait_for_timeout(2500);print('take H',H("()=>[__test.S.items.trap0.by,JSON.stringify(__test.S.role)]"),'F',F("()=>[__test.ME.held,JSON.stringify(__test.S.role)]"))
    F("()=>{Object.assign(__test.pl,{x:-21.6,y:.3,z:-13.2})}");f.wait_for_timeout(2500);F("()=>__test.setMouse(true)");f.wait_for_timeout(1500);F("()=>__test.setMouse(false)");f.wait_for_timeout(2000)
    q2="()=>{const i=__test.S.items.trap0;return JSON.stringify([i.by,i.x,i.y,i.z,i.d])}";print('trap H',H(q2),'F',F(q2))
    # 核
    H("()=>{const t=__test,S=t.S;const g=Object.values(S.ghosts).find(g=>g.k==='chef');const i=S.items.trap0;g.x=i.x+.5;g.z=i.z}");h.wait_for_timeout(9000);print('after H',H(q));print('after F',F(q))
    H("()=>{const t=__test;const g=t.spawnGhost('frost',4,{});g.hp=0}");h.wait_for_timeout(4000);print('core H',H(q));print('core F',F(q));f.screenshot(path=OUT+'net.png')
    print('rooms',H("()=>JSON.stringify(__test.S.rooms.map(r=>r.frz||0))"),F("()=>JSON.stringify(__test.S.rooms.map(r=>r.frz||0))"),F("()=>[__test.NET.role,JSON.stringify(__test.S.dex)]"));b.close()

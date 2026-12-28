"""ランク3→4→3の移転。サーバー(PORT=3111)を立ててから実行する"""
import sys,json
from playwright.sync_api import sync_playwright
OUT='/home/claude/r4/s/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':900,'height':520});pg=c.new_page();pg.set_default_timeout(400000)
    pg.on('pageerror',lambda e:print('PAGEERR',e,(e.stack or '')[:500]));pg.on('console',lambda m:print('  [%s]'%m.type,m.text[:300]) if m.type=='error' else None)
    pg.add_init_script("try{if(!localStorage.getItem('mh_stage')){localStorage.setItem('mh_stage','3');localStorage.setItem('mh_rank','1');localStorage.setItem('mh_rank3','1');for(const k of ['mh_quality','inn_quality','hotel_quality','resort_quality'])localStorage.setItem(k,'low');localStorage.setItem('mh_save_v1','{\"day\":9,\"probe\":1}')}}catch(e){}")
    pg.goto('http://localhost:3111/');pg.wait_for_function('window.__test&&window.__arrived!==undefined||window.__test',timeout=300000)
    ev=lambda s,*a:pg.evaluate(s,*a)
    print('hotel',ev("()=>[document.title,__W.stage,document.querySelector('#title p').textContent]"))
    ev("()=>__test.begin({nb:1})");ev("()=>{const S=__test.S;S.money=7300;S.dex.polter=1;S.total.ghosts=5;for(const k in S.rate)S.rate[k]=4.9}")
    ev("()=>{__test.shopOpen_();document.querySelector('[data-s=rank]').click()}");pg.wait_for_timeout(300);pg.screenshot(path=OUT+'t0.png')
    print(ev("()=>[...document.querySelectorAll('#shopL button')].map(b=>b.textContent+(b.disabled?' x':''))"))
    pg.click('#shopL .big');pg.wait_for_timeout(300);print('cert',ev("()=>[document.querySelector('#cert').hidden,__test.S.money,__test.S.rank]"));pg.screenshot(path=OUT+'t1.png')
    ev("()=>{document.querySelector('#cert').hidden=true;__test.shopOpen_();document.querySelector('[data-s=rank]').click()}");print(ev("()=>[...document.querySelectorAll('#shopL button')].map(b=>b.textContent)"))
    pg.click('#shopL .big')
    for i,t in enumerate([1500,2600,2900,2200]): pg.wait_for_timeout(t);pg.screenshot(path=OUT+'t%d.png'%(2+i))
    pg.wait_for_function("window.__W.stage===4&&window.__test&&!window.__W.busy",timeout=400000);pg.wait_for_timeout(1500);pg.screenshot(path=OUT+'t6.png')
    print('resort',ev("()=>[__W.stage,document.body.dataset.mode,__test.S.money,__test.S.day,JSON.stringify(__test.S.dex),__test.S.total.ghosts,__test.actors.length]"),ev("()=>Object.keys(localStorage).map(k=>k+':'+localStorage.getItem(k).length).join(' ')"))
    ev("()=>{__test.shopOpen_();document.querySelector('[data-s=rank]').click()}");pg.wait_for_timeout(300);pg.screenshot(path=OUT+'t7.png');bt=ev("()=>[...document.querySelectorAll('#shopL button')].map(b=>b.textContent)");print(bt)
    ev("()=>{__test.S.money=1234;[...document.querySelectorAll('#shopL button')].find(b=>/HOTEL/.test(b.textContent)).click()}");pg.wait_for_timeout(1500);pg.screenshot(path=OUT+'t8.png')
    pg.wait_for_function("window.__W.stage===3&&window.__test&&!window.__W.busy",timeout=400000);print('back',ev("()=>[__W.stage,__test.S.money,__test.S.rank,localStorage.getItem('mh_save_v1'),localStorage.getItem('mh_stage')]"))
    ev("()=>{__test.shopOpen_();document.querySelector('[data-s=rank]').click()}");print(ev("()=>[...document.querySelectorAll('#shopL button')].map(b=>b.textContent)"))
    # 確認用の入口
    pg2=c.new_page();pg2.on('pageerror',lambda e:print('PAGEERR2',e));pg2.goto('http://localhost:3111/?stage=resort');pg2.wait_for_function("window.__test&&window.__W.stage===4",timeout=400000);print('trial',pg2.evaluate("()=>[window.__trial,__W.stage]"));b.close()

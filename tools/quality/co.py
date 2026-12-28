"""実サーバーで2人プレイ。友達側が吸引・電子レンジ・冷凍庫を使い、両方の画面で状態が合うかを見る"""
import sys
from playwright.sync_api import sync_playwright
st=sys.argv[1];SH='/home/claude/q/s/'
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(args=A);P=[]
    for who in 'HF':
        c=b.new_context(viewport={'width':420,'height':260});pg=c.new_page();pg.set_default_timeout(300000);pg.on('pageerror',lambda e,s=who:print('PAGEERR',s,e,(e.stack or '')[:400]))
        pg.add_init_script("try{if(!localStorage.getItem('mh_stage')){localStorage.setItem('mh_stage','%s');for(const k of ['mh_quality','inn_quality','hotel_quality','resort_quality'])localStorage.setItem(k,'low')}}catch(e){}"%st);pg.goto('http://localhost:3111/');pg.wait_for_function('window.__test',timeout=300000);P.append(pg)
    h,f=P;H=h.evaluate;F=f.evaluate
    H("()=>{document.querySelector('[data-m=friend]').click();document.querySelector('#start').click()}");h.wait_for_function("document.body.dataset.mode==='play'");code=H("()=>__test.NET.code")
    F("c=>{[...document.querySelectorAll('[data-m]')].find(b=>b.dataset.m==='friend').click();document.querySelector('#jc').value=c;document.querySelector('#join').click()}",code);f.wait_for_function("window.__test&&document.body.dataset.mode==='play'&&__test.actors.length>1",timeout=400000);f.wait_for_timeout(1500)
    print(st,'友達の役割',F("()=>[__test.NET.role,__test.actors.length]"))
    H("()=>{const t=__test;t.PLAN.ev.length=0;t.S.h=t.S.h}")
    X={'1':(-9.7,-1.2),'2':(0,-1),'3':(0,-2),'4':(0,-3)}[st]
    F("([x,z])=>{Object.assign(__test.pl,{x,z,y:.35,yaw:0,pitch:0,cy:null})}",X);H("([x,z])=>{Object.assign(__test.pl,{x:x+1.6,z:z+.6,y:.35,yaw:.5,pitch:-.05,cy:null})}",X);f.wait_for_timeout(1200)
    # 友達に装置を持たせ、霊を前に出す
    H("""([x,z])=>{const t=__test,S=t.S,a=t.actors.find(q=>q.kind==='remote');const i=Object.values(S.items).find(q=>q.t==='device');i.by=a.id;i.at=null;a.held=i.id;const g=window.G=t.spawnGhost('obake',0);Object.assign(g,{x,y:1.6,z:z-2.6,room:-1,st:'roam',cs:'stun',ct:30,cd:30,shy:0,hx:x,hz:z-2.6});g.hp=g.mx=9;window.kp=setInterval(()=>{if(G.st!=='bye'){G.cs='stun';G.ct=30;G.cd=30}},30)}""",X);f.wait_for_timeout(1500)
    F("""()=>{const t=__test;t.setMouse(true);window.ai=setInterval(()=>{const g=Object.values(t.S.ghosts)[0];if(!g||g.st==='bye')return;const p=t.pl,c=t.cam.position;p.yaw=Math.atan2(-(g.x-p.x),-(g.z-p.z));p.pitch=Math.atan2(g.y-c.y,Math.hypot(g.x-p.x,g.z-p.z))},40)}""");f.wait_for_timeout(1800)
    q="()=>{const g=Object.values(__test.S.ghosts)[0];const v=g&&__test.XV[g.id];return g?[g.k,+g.hp.toFixed(1),+(g.tg||0).toFixed(2),+(g.td||0).toFixed(1),g.by,v?+(v.sk||0).toFixed(2):null]:null}"
    print(' 吸引中 H',H(q),' F',F(q));h.screenshot(path=SH+f'co{st}_h.png');f.screenshot(path=SH+f'co{st}_f.png')
    for i in range(40):
        f.wait_for_timeout(500)
        if H("()=>!Object.keys(__test.S.ghosts).length"):break
    f.wait_for_timeout(900);d="()=>JSON.stringify(Object.values(__test.S.items).filter(i=>i.t==='device').map(i=>i.d))";print(' 捕獲後 H',H(d),' F',F(d),'残り霊',H("()=>Object.keys(__test.S.ghosts).length"),F("()=>Object.keys(__test.S.ghosts).length"))
    F("()=>{__test.setMouse(false);clearInterval(ai)}")
    # 電子レンジ
    H("""()=>{const t=__test,S=t.S,a=t.actors.find(q=>q.kind==='remote');delete S.items[a.held];const id='nm1';S.items[id]={id,t:t.IT.cmilk?'cmilk':'coffee',x:0,y:0,z:0,r:0,at:null,room:null,d:{q:0},by:a.id};a.held=id}""")
    F("()=>{const t=__test,k=t.IA.find(e=>e.k.startsWith('mwd')).k;window.mk=k.slice(4);const o=t.IA.find(e=>e.k===k).o;const w=(Array.isArray(o)?o[0]:o).getWorldPosition(new t.THREE.Vector3()),q=new t.THREE.Vector3(0,0,1).transformDirection((Array.isArray(o)?o[0]:o).matrixWorld);Object.assign(t.pl,{x:w.x+q.x*.7,z:w.z+q.z*.7,y:Math.max(.35,w.y-1.1),cy:null})}");f.wait_for_timeout(1500)
    for k in ('mwd','mwi','mwd','mws'):
        F("k=>__test.perform(k+':'+mk)",k);f.wait_for_timeout(1300)
    m="()=>JSON.stringify([__test.S.mwv,__test.S.doors.mw0,__test.S.doors.mw1])";print(' 加熱中 H',H(m),' F',F(m));f.wait_for_timeout(6500);print(' 完了 H',H(m),' F',F(m))
    F("()=>{__test.perform('mwd:'+mk)}");f.wait_for_timeout(1200);F("()=>{__test.perform('mwi:'+mk)}");f.wait_for_timeout(1500)
    g="()=>{const t=__test,a=t.NET.role==='host'?t.actors.find(q=>q.kind==='remote'):t.ME,i=t.S.items[a.held];return [i?.t,i?.d]}";print(' 取り出し H',H(g),' F',F(g))
    F("()=>{const t=__test,D=t.IA.find(e=>e.k==='freezer');if(!D)return;const o=[].concat(D.o)[0],w=o.getWorldPosition(new t.THREE.Vector3()),q=new t.THREE.Vector3(0,0,1).transformDirection(o.matrixWorld);Object.assign(t.pl,{x:w.x+q.x*.9,z:w.z+q.z*.9,cy:null})}");f.wait_for_timeout(1300);F("()=>__test.perform('freezer')");f.wait_for_timeout(1500);print(' 冷凍庫 H',H("()=>__test.S.doors.freezer"),' F',F("()=>__test.S.doors.freezer"));b.close()

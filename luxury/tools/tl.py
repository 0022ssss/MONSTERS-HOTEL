"""ランク5の確認版を画面なしで動かす共通部分。run(fn) の fn(pg,shot) で操作する"""
import re,os
from playwright.sync_api import sync_playwright
NM=os.environ.get('THREE_DIR','/home/claude/hotel/node_modules/three/')
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('OUT','/tmp/lux/');os.makedirs(OUT,exist_ok=True)
def run(fn,q='mid',w=1000,h=580,extra='',args=()):
    def route(r):
        u=r.request.url
        if u.startswith('http://x.test'): return r.fulfill(body=open(D+'/dist/index.html').read(),content_type='text/html')
        m=re.search(r'three@[\d.]+/(.*)$',u)
        if m and os.path.exists(NM+m[1]): return r.fulfill(body=open(NM+m[1]).read(),content_type='text/javascript')
        r.abort()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc',*args])
        pg=b.new_context(viewport={'width':w,'height':h}).new_page();pg.set_default_timeout(500000)
        pg.on('console',lambda m:print('  [%s]'%m.type,m.text[:900]) if m.type in('error','warning','log') and 'GPU stall' not in m.text and 'ERR_' not in m.text and '403' not in m.text else None)
        pg.on('pageerror',lambda e:print('PAGEERR',e,(e.stack or '')[:1200]))
        pg.route('**/*',route);pg.add_init_script("window.__stop=true;addEventListener('error',e=>window.__err=1);try{localStorage.setItem('luxury_quality','%s')}catch(e){};%s"%(q,extra))
        pg.goto('http://x.test/')
        pg.wait_for_function('window.__test||window.__err',timeout=300000)
        if not pg.evaluate('!!window.__test'): b.close();return
        pg.evaluate("""()=>{const t=__test;t.begin();t.setTime(19.5);window.adv=(s,dt=.033)=>{for(let i=0;i<s/dt;i++)t.step(dt)};window.put=(x,y,z,yaw,pitch=0)=>{if(t.free)t.setFree(false);Object.assign(t.pl,{x,z,y,yaw,pitch,vx:0,vz:0,vy:0,ground:true});adv(.25)};window.look=(x,y,z,tx,ty,tz)=>{put(x,y,z,Math.atan2(-(tx-x),-(tz-z)),Math.atan2(ty-y-1.62,Math.hypot(tx-x,tz-z)))};window.fly=(x,y,z,tx,ty,tz)=>{t.setFree(true,1);Object.assign(t.fc,{x,y,z,yaw:Math.atan2(-(tx-x),-(tz-z)),pitch:Math.atan2(ty-y,Math.hypot(tx-x,tz-z))});adv(.2)};document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden')}""")
        def shot(k): pg.evaluate("()=>{__test.draw();__test.draw()}");pg.screenshot(path=OUT+k+'.png')
        try: fn(pg,shot)
        except Exception as e: print('FAIL',str(e)[-1200:])
        b.close()
def sheet(o,ns,c=3,s=.6):
    from PIL import Image
    a=[Image.open(OUT+n+'.png').convert('RGB') for n in ns if os.path.exists(OUT+n+'.png')]
    if not a:return
    w,h=a[0].size;w=int(w*s);h=int(h*s);im=Image.new('RGB',(w*c,h*((len(a)+c-1)//c)))
    for i,k in enumerate(a):im.paste(k.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
    im.save(OUT+o,quality=86)

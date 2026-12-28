import sys,re,os
from playwright.sync_api import sync_playwright
NM='/home/claude/hotel/node_modules/three/'
def route(r):
    u=r.request.url
    if u.startswith('http://x.test'): return r.fulfill(body=open('/home/claude/r4/dist/index.html').read(),content_type='text/html')
    m=re.search(r'three@[\d.]+/(.*)$',u)
    if m and os.path.exists(NM+m[1]): return r.fulfill(body=open(NM+m[1]).read(),content_type='text/javascript')
    r.abort()
def run(fn,q='mid',w=1000,h=580,extra=''):
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=b.new_context(viewport={'width':w,'height':h}).new_page();pg.set_default_timeout(500000)
        pg.on('console',lambda m:print('  [%s]'%m.type,m.text[:700]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'ERR_FAILED' not in m.text else None)
        pg.on('pageerror',lambda e:print('PAGEERR',e,(e.stack or '')[:900]))
        pg.route('**/*',route);pg.add_init_script("window.__stop=true;addEventListener('error',e=>window.__err=1);try{localStorage.setItem('resort_quality','%s')}catch(e){};%s"%(q,extra))
        pg.goto('http://x.test/')
        try: pg.wait_for_function('window.__test||window.__err',timeout=240000)
        except Exception as e: print('NO TEST',str(e)[:80]);b.close();return
        if not pg.evaluate('!!window.__test'): b.close();return
        pg.evaluate("()=>{const t=__test;t.begin();window.adv=(s,dt=.05)=>{for(let i=0;i<s/dt;i++)t.step(dt)};window.see=(x,y,z,yaw,pitch)=>{if(t.free)t.setFree(false);Object.assign(t.pl,{x,z,y,yaw,pitch,vx:0,vz:0,vy:0,ground:true});adv(.6)};window.fly=(x,y,z,tx,ty,tz)=>{if(!t.free)t.setFree(true);const dx=tx-x,dy=ty-y,dz=tz-z;Object.assign(t.fc,{x,y,z,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))});adv(.6)}}")
        def shot(n): pg.evaluate("()=>{__test.draw();__test.draw();__test.draw()}");pg.screenshot(path='/home/claude/r4/s/%s.png'%n)
        try: fn(pg,shot)
        except Exception as e: print('FAIL',str(e)[-900:])
        b.close()
def sheet(o,ns,c=2,s=1.0):
    from PIL import Image
    a=[Image.open('/home/claude/r4/s/%s.png'%n).convert('RGB') for n in ns];w,h=a[0].size;w=int(w*s);h=int(h*s);a=[i.resize((w,h),Image.LANCZOS) if s!=1 else i for i in a];im=Image.new('RGB',(w*c,h*((len(a)+c-1)//c)))
    for i,k in enumerate(a):im.paste(k,((i%c)*w,(i//c)*h))
    im.save('/home/claude/r4/s/'+o,quality=86)

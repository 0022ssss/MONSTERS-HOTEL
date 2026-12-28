import sys,re,os
from playwright.sync_api import sync_playwright
NM='/home/claude/hotel/node_modules/three/'
F={'1':'index.html','2':'inn-standalone.html','3':'hotel-standalone.html','4':'resort-standalone.html'}
DIR='/home/claude/monsters-hotel/dist/'
def run(fn,n,q='mid',w=1000,h=580,base=False,nb=0,extra=''):
    page=('/home/claude/q/base/' if base else DIR)+F[n]
    def route(r):
        u=r.request.url
        if u.startswith('http://x.test'): return r.fulfill(body=open(page).read(),content_type='text/html')
        m=re.search(r'three@[\d.]+/(.*)$',u)
        if m and os.path.exists(NM+m[1]): return r.fulfill(body=open(NM+m[1]).read(),content_type='text/javascript')
        r.abort()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc'])
        pg=b.new_context(viewport={'width':w,'height':h}).new_page();pg.set_default_timeout(500000)
        pg.on('console',lambda m:print('  [%s]'%m.type,m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'ERR_' not in m.text and '403' not in m.text else None)
        pg.on('pageerror',lambda e:print('PAGEERR',e,(e.stack or '')[:900]))
        pg.route('**/*',route);pg.add_init_script("window.__stop=true;addEventListener('error',e=>window.__err=1);try{for(const k of ['mh_quality','inn_quality','hotel_quality','resort_quality'])localStorage.setItem(k,'%s')}catch(e){};%s"%(q,extra))
        pg.goto('http://x.test/')
        try: pg.wait_for_function('window.__test||window.__err',timeout=240000)
        except Exception as e: print('NO TEST',str(e)[:80]);b.close();return
        if not pg.evaluate('!!window.__test'): b.close();return
        pg.evaluate("""(nb)=>{const t=__test;t.begin({nb,...(window.__beg||{})});if(!window.__plan)try{t.PLAN.ev.length=0}catch(e){};window.adv=(s,dt=.033)=>{for(let i=0;i<s/dt;i++)t.step(dt)};window.put=(x,y,z,yaw,pitch=0)=>{Object.assign(t.pl,{x,z,y,yaw,pitch,vx:0,vz:0,vy:0,ground:true,cy:null});adv(.2)};window.look=(tx,ty,tz)=>{const p=t.pl,c=t.cam.position;p.yaw=Math.atan2(-(tx-p.x),-(tz-p.z));p.pitch=Math.atan2(ty-c.y,Math.hypot(tx-p.x,tz-p.z));adv(.1)};
          window.give=(ty,d)=>{const S=t.S,M=t.ME;for(const k of['held','held2'])if(M[k]){const i=S.items[M[k]];if(i)delete S.items[i.id];M[k]=null}let i=Object.values(S.items).find(q=>q.t===ty&&!q.by);if(!i){const id='zz'+Math.random().toString(36).slice(2,6);i=S.items[id]={id,t:ty,x:0,y:0,z:0,r:0,at:null,room:null,d:d||{}}}else if(d&&ty!=='key')i.d=d;i.by=M.id;i.at=null;M.held=i.id;adv(1)};document.querySelectorAll('.hud,#says,#tut').forEach(e=>e.style.visibility='hidden')}""",nb)
        def shot(k): pg.evaluate("()=>{__test.draw();__test.draw()}");pg.screenshot(path='/home/claude/q/s/%s.png'%k)
        try: fn(pg,shot)
        except Exception as e: print('FAIL',str(e)[-900:])
        b.close()
def sheet(o,ns,c=4,s=.5):
    from PIL import Image
    a=[Image.open('/home/claude/q/s/%s.png'%n).convert('RGB') for n in ns];w,h=a[0].size;w=int(w*s);h=int(h*s);im=Image.new('RGB',(w*c,h*((len(a)+c-1)//c)))
    for i,k in enumerate(a):im.paste(k.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
    im.save('/home/claude/q/s/'+o,quality=88)

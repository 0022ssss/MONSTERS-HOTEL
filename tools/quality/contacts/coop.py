"""Run python build.py then start PORT=43954 node server.cjs before this Playwright test."""
import os, secrets, string, sys
from playwright.sync_api import sync_playwright

def run(pw,rank):
    code=''.join(secrets.choice(string.ascii_uppercase) for _ in range(4))
    errors=[]
    with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=[
        '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
        '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']) as browser:
        def add():
            p=browser.new_page(viewport={'width':560,'height':345})
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.set_default_timeout(160000)
            p.add_init_script(f"""window.__stop=true;localStorage.setItem('mh_stage','{rank}');
                for(const k of ['mh','inn','hotel','resort'])localStorage.setItem(k+'_quality','low')""")
            p.route('https://**',lambda r:r.abort())
            p.goto('http://127.0.0.1:43954/',wait_until='domcontentloaded')
            p.wait_for_function('!!window.__test && !document.querySelector("#load")')
            assert p.evaluate('__W.stage')==rank
            print('loaded',rank,flush=True)
            return p
        def js(p,script):
            return p.evaluate('async()=>{const t=__test,{S,NET:N,ME:a,pl,actors:A}=t;'+script+'}')
        def join(p,role):
            js(p,f"await N.open('{code}','{role}');"+"""
              if(N.role==='client'){
                for(let i=0;i<180&&!(N.synced&&N.ok);i++){N.t=0;N.tick(.1);await new Promise(r=>setTimeout(r,90))}
                if(!(N.synced&&N.ok))throw Error('Not synced')
              }
              t.begin({role:N.role,nb:0});
              window.loop=setInterval(()=>t.step(.04),40);
            """)
        h=add()
        c=add()
        join(h,'host')
        join(c,'client')
        def both(s):return [js(p,s) for p in (h,c)]
        wait=h.wait_for_timeout
        k=js(h,"return Object.keys(S.items).find(id=>id.startsWith('key'))")
        print('key',k,flush=True)
        both(f"const k=S.items['{k}'];"+"""Object.assign(pl,{x:k.x+Math.sin(k.r)*1.05,y:.15,z:k.z+Math.cos(k.r)*1.05,yaw:k.r,pitch:-.3,vy:0,vx:0,vz:0})""")
        wait(700)
        js(c,f"t.perform('item:{k}');for(let i=0;i<10;i++)N.send(['w'])")
        wait(1600)
        owner=js(c,'return a.id')
        held=both(f"return [S.items['{k}'].by,N.cmd.length]")
        assert held==[[owner,0]]*2, (held,owner,errors)
        js(c,"N.send(['g',a.x,a.y,a.z,0])")
        wait(1000)
        dropped=both(f"const k=S.items['{k}'];return [k.by,k.x,k.y,k.z]")
        assert dropped[0]==dropped[1] and not dropped[0][0], dropped
        guest=js(h,"""const g=t.newGuest();g.co=(function*(){while(true)yield})();
            Object.assign(g,{room:0,ph:'pay',x:a.x+.4,z:a.z,y:a.y,hid:0,key:1,carry:1});S.queue=[g.id];return g.id""")
        wait(900)
        def state():
            return both(f"const g=S.guests['{guest}'];return [S.money,S.today.inc,S.today.guests,S.total.guests,g?.key||null,g?.ph,g?.paid||0]")
        before=state()
        assert before[0]==before[1] and before[0][4:6]==[1,'pay'],before
        for p in [c,h]:js(p,f"for(let j=0;j<8;j++)t.perform('guest:{guest}')")
        wait(1600)
        after=state()
        print('rank',rank,'payment',before,after,flush=True)
        assert after[0]==after[1] and after[0][-1]==1 and after[0][2]==before[0][2]+1
        assert after[0][0]-before[0][0]==after[0][1]-before[0][1]>0
        assert not errors,errors
        for p in [c,h]:js(p,'clearInterval(loop);N.room.leave()')

if __name__=='__main__':
    with sync_playwright() as pw:
        for rank in map(int,sys.argv[1:] or [1,2,3,4]):run(pw,rank)

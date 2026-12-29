"""Run from the repository root after python3 build.py and npm ci.
Requires playwright for Python and its Chromium browser. Optional CHROMIUM_PATH.
python3 tools/quality/contacts/test.py [1 2 3 4]
"""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
PAGES = ('index.html', 'inn-standalone.html', 'hotel-standalone.html', 'resort-standalone.html')


def run(browser, rank):
    html = (ROOT / 'dist' / PAGES[rank-1]).read_text(encoding='utf-8')
    hooks = (HERE / 'hooks.js').read_text(encoding='utf-8')
    end = '</script></body></html>'
    assert end in html
    html = html.replace(end, '\n'+hooks+end)
    errors = []
    page = browser.new_page(viewport={'width': 660, 'height': 398})
    page.on('pageerror', lambda e: errors.append(str(e)))
    def route(r):
        url = r.request.url
        if url == 'http://game.test/':
            return r.fulfill(body=html, content_type='text/html')
        if 'three@0.170.0/' in url:
            file = ROOT / 'node_modules' / 'three' / url.split('three@0.170.0/')[1]
            return r.fulfill(body=file.read_bytes(), content_type='text/javascript')
        r.abort()
    page.route('**/*', route)
    page.add_init_script("""window.__stop=true;
        for(const k of ['mh','inn','hotel','resort'])localStorage.setItem(k+'_quality','low');
        window.adv=(s,dt=.033)=>{for(let i=0;i<s/dt;i++)__test.step(dt)};
        window.put=(x,y,z,yaw,pitch=0)=>{Object.assign(__test.pl,{x,z,y,yaw,pitch,vx:0,vz:0,vy:0,ground:true,cy:null});adv(.2)};
        window.look=(tx,ty,tz)=>{const p=__test.pl,c=__test.cam.position;p.yaw=Math.atan2(-(tx-p.x),-(tz-p.z));p.pitch=Math.atan2(ty-c.y,Math.hypot(tx-p.x,tz-p.z));adv(.1)};
    """)
    page.goto('http://game.test/', timeout=240000)
    page.wait_for_function('!!window.__test', timeout=240000)
    page.evaluate("""()=>{const t=__test;t.begin({nb:0});
        if(t.PLAN?.ev)t.PLAN.ev.length=0;adv(.25);t.scene.updateMatrixWorld(true)}""")
    def check(name):
        js = (HERE / (name+'.js')).read_text(encoding='utf-8')
        return page.evaluate('()=>{const t=__test,{S,ME,cam,move,THREE:T,pl,keys,root,groundAt,colliders,IV}=t;'+js+'}')
    w = check('walktest')
    assert w[0] > .1 and w[1] > .05 and w[2], w
    c = check('ceiling')
    assert c == [.09, 0], c
    pick = check('pickup')
    print('pickup', pick, flush=True)
    assert len(pick)==8 and pick[1]==pick[5] and pick[3]==.002 and pick[7]=='tray3', pick
    sight = check('toolsight')
    print('Check manually if no straight approach from the sampled directions', sight)
    keys = check('aim')
    assert len(keys)==[4,8,8,11][rank-1] and all(k[1]==9 for k in keys), keys
    face = check('face')
    assert face[:2]==[0,0], face
    wall = check('inner')
    assert wall[0] and not wall[1], wall
    floors = check('collision')
    assert floors and all(p[3]>=p[1]-.01 for p in floors), floors
    check('front')
    stack = check('stack')
    assert stack[0]==stack[1] and stack[2]>stack[0], stack
    props = check('audit')
    assert not props['hits'] and props['tex'][0]>0 and not any(props['tex'][1:]), props
    count, hidden = check('frames')
    # The second corridor canvas is intentionally hidden behind the replacement mirror.
    assert not [r for r in hidden if r[0]!='Corridor2_Picture_2_Canvas'], hidden
    cash = check('cashier')
    assert cash==[True,True,0,0,1]+([31] if rank>=3 else []), cash
    tables = check('tableplay')
    print('tables', tables, flush=True)
    assert tables['checked'] == [6,14,14,20][rank-1] and tables['placed']==tables['checked']*3, tables
    assert tables['manualTrays']==tables['checked'] and not tables['left'] and not tables['fail'] and tables['plates']>0, tables
    assert tables['under']==[3,5,5,6][rank-1],tables
    assert not errors, errors
    print('PASS', rank, len(keys), 'keys,', wall[0], 'approaches,', len(floors), 'landings,', count, 'texture planes', flush=True)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        for n in map(int, sys.argv[1:] or ('1','2','3','4')):
            with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=[
                '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'
            ]) as browser:
                run(browser,n)

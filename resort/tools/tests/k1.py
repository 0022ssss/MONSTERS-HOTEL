from tl import *
def f(pg,shot):
    pass
import tl
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':900,'height':520}).new_page();pg.set_default_timeout(300000);pg.on('pageerror',lambda e:print('PAGEERR',e,(e.stack or '')[:600]));pg.on('console',lambda m:print(m.type,m.text[:300]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    pg.route('**/*',route);pg.add_init_script("window.__stop=true;try{localStorage.setItem('resort_quality','high')}catch(e){}");pg.goto('http://x.test/');pg.wait_for_function('window.__test');pg.evaluate("()=>__test.draw()");pg.screenshot(path='s/k0.png')
    pg.click('#start');print(pg.evaluate("()=>document.body.dataset.mode"))
    st=lambda s:pg.evaluate("s=>{for(let i=0;i<s/.05;i++)__test.step(.05)}",s)
    st(1);print(pg.evaluate("()=>[__test.pl.x,__test.pl.z,document.body.dataset.mode]"));pg.keyboard.down('w');st(1.5);pg.keyboard.up('w');print('W',pg.evaluate("()=>[__test.pl.x,__test.pl.z]"))
    def at(k):
        r=pg.evaluate("""k=>{const t=__test,s=t.standOf(k);const e=t.IA.find(e=>e.k===k),o=[].concat(e.o)[0],b=new t.THREE.Box3().setFromObject(o),c=b.getCenter(new t.THREE.Vector3());const x=s[0],z=s[1],y=s[2];const dx=c.x-x,dy=c.y-(y+1.62),dz=c.z-z;Object.assign(t.pl,{x,y,z,vx:0,vz:0,vy:0,ground:true,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))});for(let i=0;i<8;i++)t.step(.05);return t.tgt}""",k);print(k,'→',r)
    H=lambda:pg.evaluate("()=>{const S=__test.S,m=__test.ME;return [m.held&&S.items[m.held].t,m.held2&&S.items[m.held2].t,JSON.stringify(S.pz)]}")
    def E(h=0): pg.keyboard.down('e');st(h or .15);pg.keyboard.up('e');st(.4);print('  E',H())
    pg.evaluate("()=>{__test.PLAN.ev.length=0}")
    at('freezer');E();print(pg.evaluate('()=>[__test.S.doors.freezer,__test.promptOf(__test.ME,"stock:dough"),__test.pl.x,__test.pl.z]'));at('stock:dough');pg.evaluate('()=>__test.draw()');pg.screenshot(path='s/k2.png');E();at('pz');E(3);E(3);E(3);E(3);pg.keyboard.press('g');st(.3);print('G',H())
    pg.evaluate("()=>__test.draw()");pg.screenshot(path='s/k1.png')
    at('item:tray0');E();pg.keyboard.press('g');st(.3);print('drop',H());pg.keyboard.press('f');pg.keyboard.press('q');st(.3);pg.keyboard.press('Tab')
    # 食材の箱を食品リフトで: 従業員用リフトを自分で乗る + カート
    print(pg.evaluate('''()=>{const t=__test,S=t.S,L=t.LIFTS[1],m=t.ME,o=[],P=(x,z)=>{Object.assign(t.pl,{x,z,vx:0,vz:0,ground:true})},w=s=>{for(let i=0;i<s/.05;i++)t.step(.05)};
      S.carts[0].x=L.x;S.carts[0].z=-10.0;S.carts[0].y=.3;Object.assign(t.pl,{x:L.x,y:.3,z:-10.9,yaw:Math.PI,pitch:0,ground:true});w(.1);t.doAct(m,'cart:0');o.push('cart '+m.cart);L.call(1);w(12);o.push([L.s.y.toFixed(2),L.s.d,L.s.st]);
      for(let z=-10.9;z<-7.2;z+=.1){P(L.x,z);w(.05)}o.push([t.pl.z.toFixed(1),m.cart,S.carts[0].x.toFixed(1),S.carts[0].z.toFixed(1),S.carts[0].y.toFixed(2)]);L.call(3);w(25);o.push([L.s.y.toFixed(2),t.pl.y.toFixed(2),m.cart,S.carts[0].y.toFixed(2),L.s.d]);
      t.pl.yaw=0;for(let z=-7.2;z>-10.9;z-=.1){P(L.x,z);w(.05)}w(8);o.push(['out',t.pl.y.toFixed(2),m.cart,S.carts[0].y.toFixed(2),L.s.st]);return o}'''))
    b.close()

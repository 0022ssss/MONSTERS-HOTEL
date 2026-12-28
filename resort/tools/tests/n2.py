import json,time,sys
from playwright.sync_api import sync_playwright
from tl import route
BR="""window.__stop=true;try{localStorage.setItem('resort_quality','low')}catch(e){}
window.__max=0;const id=Math.random().toString(36).slice(2,8);window.claude={use:async n=>n!=='room'?null:{join:async code=>{const ch=new BroadcastChannel(code),P=new Map();let cb=null,mine={};P.set(id,{peer:id,kind:'viewer',sameTab:true,presence:null});
ch.onmessage=e=>{const [p,v]=e.data;const nw=!P.has(p);P.set(p,{peer:p,kind:'viewer',sameTab:false,presence:v});if(nw)ch.postMessage([id,mine]);cb&&cb({peers:[...P.values()],left:[]})};
ch.postMessage([id,mine]);return{peers:()=>[...P.values()],onPeers(f){cb=f;f({peers:[...P.values()],left:[]})},presence:async v=>{const j=JSON.stringify(v);window.__max=Math.max(window.__max,new Blob([j]).size);mine=JSON.parse(j);ch.postMessage([id,mine])}}}}};"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    cx=b.new_context(viewport={'width':320,'height':200});cx.route('**/*',route);cx.add_init_script(BR)
    def mk(n):
        g=cx.new_page();g.set_default_timeout(240000);g.on('pageerror',lambda e:print('PAGEERR',n,str(e)[:400],(e.stack or '')[:500]));g.goto('http://x.test/');g.wait_for_function('window.__test');g.evaluate("()=>{let l=performance.now();setInterval(()=>{const n=performance.now(),d=Math.min(.1,(n-l)/1000);l=n;__test.step(d)},45)}");return g
    h=mk('H');c=mk('C')
    h.evaluate("()=>{document.querySelector('[data-m=friend]').click();document.getElementById('start').click()}");h.wait_for_function("document.getElementById('code').textContent.length>4");code=h.evaluate("()=>document.getElementById('code').textContent.slice(-4)")
    c.evaluate("k=>{document.querySelector('[data-m=friend]').click();document.getElementById('jc').value=k;document.getElementById('join').click()}",code)
    c.wait_for_function("__test.NET.role==='client'&&__test.actors.length>1");print('joined')
    CMP="()=>{const S=__test.S;return JSON.stringify({cs:Object.fromEntries(Object.entries(S.cook.cs).map(([k,v])=>[k,v&&[v.k,v.st??'',v.d??'']])),pz:S.pz||0,pass:S.pass,tks:S.tks,it:Object.values(S.items).filter(i=>i.t==='tray').map(i=>[i.id,i.at,JSON.stringify(i.d)]).sort(),stock:S.stock,fac:S.fac,ski:S.ski.n,ret:S.ski.ret,snw:S.snw,berr:S.boil.err,kind:S.spa.kind,on:S.spa.on,dirt:S.spa.dirt.map(d=>d.i+d.k),set:Object.values(S.spa.b).map(b=>b.s),gr:Object.values(S.guests).map(g=>[g.id,g.gr||0,g.rent||0,g.sw||0])})}"
    def cmp(n):
        time.sleep(1.5);a=json.loads(h.evaluate(CMP));d=json.loads(c.evaluate(CMP));print(n,'一致' if a==d else 'ちがう '+str({k:(a.get(k),d.get(k)) for k in a if a.get(k)!=d.get(k)})[:700],flush=True)
    cmp('開始')
    A="([k,x,y,z])=>{const t=__test;Object.assign(t.pl,{x,y,z,vx:0,vy:0,vz:0,ground:true});return new Promise(r=>setTimeout(()=>{const pr=t.promptOf(t.ME,k);t.perform?t.perform(k):t.doAct(t.ME,k);setTimeout(()=>r([pr&&pr[0]||pr,t.ME.held&&t.S.items[t.ME.held]&&[t.S.items[t.ME.held].t,JSON.stringify(t.S.items[t.ME.held].d)]]),2500)},1500))}"
    print('fps',h.evaluate("()=>new Promise(r=>{const a=__test.T();setTimeout(()=>r(__test.T()-a),3000)})"))
    h.evaluate("()=>{const t=__test,S=t.S;S.money=900;S.h=15.5;S.fac.ski=S.fac.spa=1;t.snowAdd(.8,2);t.boilErr('press');S.spa.dirt.push({i:900,k:'foam',x:53.2,y:.3,z:-10,p:1});S.spa.b.out.s=36}");cmp('雪・故障・汚れ')
    c.evaluate("()=>{__test.NET.send(['fac','lounge']);__test.NET.send(['bath','rose'])}");cmp('友達が施設と湯を選ぶ')
    for k in ['bvalve','bvalve','bvalve','vh:out','vh:out','vh:out','skr:ski1','skb:1','skr:ski1','item:shovel1']:
        s=h.evaluate("k=>{const s=__test.standOf(k);return s&&[k,s[0],s[2],s[1]]}",k);print(k,c.evaluate(A,s))
    cmp('友達の操作')
    r=c.evaluate("()=>{const t=__test,a=t.SNA[0];Object.assign(t.pl,{x:0,y:.14,z:7.4,yaw:Math.PI,pitch:-.8,vx:0,vz:0,ground:true});const iv=setInterval(()=>t.setMouse(true),100);return new Promise(r=>setTimeout(()=>{clearInterval(iv);const u=[t.ME.use,t.ME.held,t.pl.y,t.pl.z];t.setMouse(false);window.U_=u;r([t.S.snw.front.replace(/0/g,'').length])},5000))}");print('友達の雪かき',r,c.evaluate('()=>U_'),h.evaluate("()=>{const a=__test.actors.find(a=>a.kind==='remote');return [a.use,a.held,a.x,a.y,a.z,a.yaw,a.pitch]}"),h.evaluate("()=>__test.S.snw.front.replace(/0/g,'').length"));cmp('雪かき後')
    h.evaluate("()=>{__test.addBot(0);__test.addBot(1)}")
    for i in range(1): time.sleep(5);cmp('BOT作業中%d'%i)
    # B1 / 4F の位置
    for y in(-3.44,11.52):
        c.evaluate("y=>Object.assign(__test.pl,{x:-6,y,z:-9.2,vy:0})",y);time.sleep(1);print('階',y,h.evaluate("()=>__test.actors.find(a=>a.kind==='remote').y"))
    print('最大送信量',h.evaluate("__max"),c.evaluate("__max"));b.close()

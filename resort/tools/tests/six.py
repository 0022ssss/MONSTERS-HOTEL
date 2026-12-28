"""実際の server.cjs(PORT=3111)で、偽の友達5人+本物のホスト1人。7人目は断られること、通信量と描画の重さを見る"""
import json,sys,threading,time,secrets
from playwright.sync_api import sync_playwright
st=sys.argv[1]
JS="""async([code,stage,n])=>{window.F=window.F||[];for(let i=0;i<n;i++){const ws=new WebSocket('ws://localhost:3111/room'),o={rx:0,n:0,shut:null,a:0};F.push(o);const sid=[...crypto.getRandomValues(new Uint8Array(16))].map(v=>v.toString(16).padStart(2,'0')).join('');ws.onopen=()=>ws.send(JSON.stringify({code,role:'client',stage,sid}));ws.onclose=e=>o.shut=[e.code,e.reason];const id=F.length;ws.onmessage=e=>{o.rx+=e.data.length;o.n++;const d=JSON.parse(e.data);if(d.presence?.f){o.a=d.presence.f.a.length;o.ack=d.presence.z?.[0]||0}};let t=0;setInterval(()=>{t+=.1;if(ws.readyState===1)ws.send(JSON.stringify({n:'友達'+id,p:[%s+Math.cos(t+id)*1.2,.3,%s+Math.sin(t+id)*1.2,t,0,0,1],q:[],k:o.ack||0}))},100);await new Promise(r=>setTimeout(r,250))}}"""
pos={'motel':(-8,-1.2),'inn':(-1,-4),'hotel':(-1,-4),'resort':(-1,-5)}[st]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':640,'height':360});h=c.new_page();h.set_default_timeout(200000);h.on('pageerror',lambda e:print('PAGEERR',e,(e.stack or '')[:300]))
    n={'motel':1,'inn':2,'hotel':3,'resort':4}[st];h.add_init_script("try{localStorage.setItem('mh_stage','%d');for(const k of ['mh_quality','inn_quality','hotel_quality','resort_quality'])localStorage.setItem(k,'mid')}catch(e){}"%n)
    h.goto('http://localhost:3111');h.wait_for_function("window.__test&&!document.querySelector('#start').disabled")
    h.evaluate("()=>{document.querySelector('[data-m=fbot]').click();document.querySelector('[data-b=\"3\"]')?.click();document.querySelector('#start').click()}");h.wait_for_function("document.body.dataset.mode==='play'")
    code=h.evaluate("()=>__test.NET.code");R="""()=>{const t=__test,r=t.renderer;Object.assign(t.pl,{x:%s,y:.3,z:%s,yaw:0,pitch:-.05});r.info.autoReset=false;t.step(.03);t.draw();r.info.reset();t.draw();const d=r.info.render.calls;let a=performance.now();for(let i=0;i<60;i++)t.step(.016);return {人:t.actors.length,描画:d,三角形k:r.info.render.triangles/1000|0,処理ms:+((performance.now()-a)/60).toFixed(2)}}"""%(pos[0],pos[1]+3.4)
    print(st,'友達なし(BOT3)',h.evaluate(R));f=c.new_page();f.goto('http://localhost:3111/health');f.evaluate(JS%pos,[code,st,3]);h.wait_for_timeout(2500);print(' 4人',h.evaluate(R));f.evaluate(JS%pos,[code,st,3]);h.wait_for_timeout(4000)
    a=json.loads(f.evaluate("()=>JSON.stringify(F.map(o=>[o.rx,o.n]))"));h.wait_for_timeout(5000);z=f.evaluate("()=>F.map(o=>[o.rx,o.n,o.shut,o.a])")
    print(' 6人',h.evaluate(R),h.evaluate("()=>__test.actors.map(a=>a.name+':'+a.kind+':'+a.look)"));print(' 1人あたり受信KB/秒',[round((q[0]-w[0])/5120,1) for q,w in zip(z,a)][:5],'7人目',z[5][2]);h.screenshot(path=f'/home/claude/bk/s/six_{st}.png');b.close()

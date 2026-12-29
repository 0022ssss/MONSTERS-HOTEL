"""Local Rank 1 host with two WebSocket checkout clients. Start server.cjs on port 43157 first."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),
                            args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']) as browser:
        page=browser.new_page(viewport={'width':620,'height':360})
        page.route('https://**',lambda route:route.abort())
        page.add_init_script("window.__stop=true;localStorage.setItem('mh_quality','low')")
        page.on('pageerror',lambda e:print('ERROR',e))
        page.goto('http://127.0.0.1:43157/', timeout=240000)
        page.wait_for_function('!!window.__test',timeout=200000)
        page.evaluate("""async()=>{
          const t=__test;await t.NET.open('ROOM','host');t.begin({role:'host',nb:0});
          const {S,ME}=t,g=t.newGuest();Object.assign(g,{room:0,ph:'pay',x:ME.x+.5,z:ME.z,y:ME.y,hid:0});S.queue=[g.id];
          const client=sid=>new Promise((resolve,reject)=>{
           const ws=new WebSocket('ws://'+location.host+'/room');
           ws.onerror=()=>reject(Error('connect'));
           ws.onopen=()=>ws.send(JSON.stringify({code:'ROOM',role:'client',stage:'motel',sid:sid.repeat(32)}));
           ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.welcome)resolve(ws)};
          });
          window.clients=await Promise.all([client('1'),client('2')]);
          window.target=g;window.startCount=S.total.guests;window.startCash=S.money;
          // Initial presence establishes the command cursor for a newly connected peer.
          for(const ws of clients)ws.send(JSON.stringify({n:'Guest',p:[ME.x,ME.y,ME.z,0,0,0,0],q:[],k:0}));
        }""")
        page.wait_for_function('Object.keys(__test.NET.seen).length===2',timeout=10000)
        page.evaluate("""()=>{
          const {ME}=__test,g=target;
          const cmd=JSON.stringify({n:'Guest',p:[ME.x,ME.y,ME.z,0,0,0,0],q:Array.from({length:8},(_,i)=>[i+1,'e','guest:'+g.id]),k:0});
          for(const ws of clients)ws.send(cmd);
        }""")
        page.wait_for_function('Object.values(__test.NET.seen).filter(n=>n===8).length===2',timeout=10000)
        r=page.evaluate("""()=>{
          const {ME,S,doAct,NET}=__test;
          const prev=S.money;for(let j=0;j<8;j++)doAct(ME,'guest:'+target.id);
          const result=[S.total.guests-startCount,prev-startCash,S.money-prev,NET.slow().G2[target.id].paid];
          NET.room.leave();for(const ws of clients)ws.close();
          return result
        }""")
        print(r)
        assert r[0]==r[3]==1 and r[1]>0 and r[2]==0

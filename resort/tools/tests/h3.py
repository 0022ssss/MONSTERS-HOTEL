import tl,sys
from tl import *
src=open('/home/claude/monsters-hotel/dist/hotel-standalone.html').read()
def r2(r):
    if r.request.url.startswith('http://x.test'): return r.fulfill(body=src,content_type='text/html')
    return ROUTE(r)
ROUTE=tl.route;tl.route=r2
def f(pg,shot):
    print(pg.evaluate("()=>[document.title,Object.keys(__test.GH).length]"))
    pg.evaluate("()=>{const t=__test;t.addBot(0);t.addBot(1);window.SEEN={}}")
    for i in range(int(sys.argv[1])*20):
        print(*pg.evaluate("""()=>{const t=__test,S=t.S;for(let k=0;k<39;k++){t.ff(1);for(const g of Object.values(S.ghosts)){const q=SEEN[g.id]||(SEEN[g.id]={k:g.k,d:S.day,t:0});q.t++;if(g.st==='bye')q.ok=1}}return ['D'+S.day,S.h.toFixed(1),'$'+S.money,Object.values(S.guests).length,t.actors.filter(a=>a.kind==='bot').map(b=>(b.task||'-')+'@'+[b.x,b.y,b.z].map(v=>v.toFixed(1))).join(' | '),t.taskList().length]}"""),flush=True)
    print(pg.evaluate("()=>[Object.values(SEEN).map(q=>q.k+' D'+q.d+' '+q.t+'s '+(q.ok?'ok':'--')).join(', '),JSON.stringify(__test.S.rate)].join('\\n')"))
    for k in ['polter','lift','polter','shadow','polter']:
        print(pg.evaluate("""k=>{const t=__test,S=t.S;for(const id in S.ghosts)delete S.ghosts[id];S.omens.length=0;S.h=22;t.PLAN.ev.length=0;const o=t.omen(k,k==='polter'?(Math.random()*8|0):-1);o.t=.1;t.ff(.3);let n=0;for(let i=0;i<20*220;i++){t.ff(.05);const g=Object.values(S.ghosts).find(q=>q.k===k);if(!g||g.st==='bye'){n=i/20;break}}t.ff(20);return k+' '+(n||'NOT')}""",k),flush=True)
tl.run(f,q='low',w=320,h=200)

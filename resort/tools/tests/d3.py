import sys
from tl import *
NB=int(sys.argv[1]);D0=int(sys.argv[2]);DAYS=int(sys.argv[3])
def f(pg,shot):
    pg.evaluate("""([n,d])=>{const t=__test,S=t.S;for(const k in S.fac)S.fac[k]=1;for(let i=0;i<n;i++)t.addBot(i);S.day=d;t.planDay();Object.assign(t.pl,{x:14,y:7.78,z:-7});window.SEEN={};window.N=[]}""",[NB,D0])
    for i in range(DAYS*78):
        r=pg.evaluate("""()=>{const t=__test,S=t.S;const o=[];for(let k=0;k<10;k++){t.ff(1);for(const g of Object.values(S.ghosts)){const q=SEEN[g.id]||(SEEN[g.id]={k:g.k,d:S.day,h:S.h.toFixed(1),t:0});q.t++;q.st=g.st;if(g.st==='bye')q.ok=1}}
          const B=t.actors.filter(a=>a.kind==='bot').map(b=>(b.task||'-')+'/'+(b.held?S.items[b.held]?.t:'')+'@'+[b.x,b.y,b.z].map(v=>v.toFixed(1)).join());
          return ['D'+S.day,S.h.toFixed(1),'$'+S.money,Object.values(S.ghosts).map(g=>g.k+':'+g.st+g.cs+(g.hp/g.mx).toFixed(1)+'@'+[g.x,g.y,g.z].map(v=>v.toFixed(0))).join(' '),'om '+S.omens.map(o=>o.k),B.join(' | '),t.taskList().map(q=>q.k).join(',')]}""")
        print(*r,flush=True)
    print(pg.evaluate("()=>[Object.values(SEEN).map(q=>q.k+' D'+q.d+' '+q.h+' '+q.t+'s '+(q.ok?'ok':'--'+q.st)).join('\\n'),JSON.stringify(__test.S.dxn),JSON.stringify(__test.S.reviews.slice(0,8)),Object.values(__test.S.items).filter(i=>/trap|radio|heater|core|badge|recipe/.test(i.t)).map(i=>i.id+':'+i.at).join(' '),JSON.stringify(__test.S.rate)].join('\\n')"))
run(f,q='low',w=320,h=200)

import sys
from tl import *
NB=int(sys.argv[1]);DAYS=int(sys.argv[2]);FAC=sys.argv[3].split(',') if len(sys.argv)>3 else ['ski','spa','lounge','lunch','dinner']
EV=sys.argv[4].split(',') if len(sys.argv)>4 else []
def f(pg,shot):
    pg.evaluate("([n,F,E])=>{const t=__test,S=t.S;for(const k in S.fac)S.fac[k]=F.includes(k)?1:0;for(let i=0;i<n;i++)t.addBot(i);window.E_=E;if(E.length){S.evN={d:2,e:E};}window.LOG={};window.seen=new Set()}",[NB,FAC,EV])
    d=0
    for i in range(DAYS*39):
        r=pg.evaluate("""()=>{const t=__test,S=t.S;for(let k=0;k<20;k++){t.ff(1);for(const g of Object.values(S.guests)){if(g.say&&g.sn!==g._l){g._l=g.sn;const q=g.say.slice(0,40);LOG[q]=(LOG[q]||0)+1}}}
         const G=Object.values(S.guests).map(g=>g.name.slice(0,3)+':'+g.ph+(g.rent?'/rent'+g.rent.st:'')+(g.spk?'/'+g.spk:'')+(g.gr?'/gr'+g.gr.m:'')+(g.sw||'')+'@'+[g.x,g.y,g.z].map(v=>Math.round(v)).join());
         const B=t.actors.filter(a=>a.kind==='bot').map(b=>(b.task||'-')+'/'+(b.held?S.items[b.held]?.t:'')+'@'+[b.x,b.y,b.z].map(v=>v.toFixed(1)).join());
         return ['D'+S.day,S.h.toFixed(1),'$'+S.money,G,B,t.taskList().map(q=>q.k),'fire'+S.fire.toFixed(2)+' f'+S.boil.f.toFixed(2)+S.boil.err+' heat'+S.heat.toFixed(2)+' tow'+S.spa.tow+'/'+S.spa.used+' dirt'+S.spa.dirt.length+' ret'+S.ski.ret.length,Object.entries(S.spa.b).map(([k,b])=>Math.round(b.t)+'/'+b.s).join(' ')]}""")
        print(*r,flush=True)
    print(pg.evaluate("()=>[JSON.stringify(LOG),JSON.stringify(__test.S.sum),JSON.stringify(__test.S.reviews.slice(0,10)),JSON.stringify(__test.S.rate),JSON.stringify(__test.S.ski.n)]"))
run(f,q='low',w=320,h=200)

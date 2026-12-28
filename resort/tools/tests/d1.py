from tl import *
import sys
NB=int(sys.argv[1]) if len(sys.argv)>1 else 2
DAYS=float(sys.argv[2]) if len(sys.argv)>2 else 1
def f(pg,shot):
    pg.evaluate("n=>{for(let i=0;i<n;i++)__test.addBot(i);window.LOG=[];const S=__test.S;const N=window.NLOG=[];}",NB)
    last=''
    for k in range(int(90*DAYS)):
        r=pg.evaluate("""()=>{const t=__test,S=t.S;t.ff(10);return {d:S.day,h:+S.h.toFixed(1),m:S.money,g:Object.values(S.guests).map(g=>g.name+':'+g.ph+':'+(g.room<0?'-':t.RNO(g.room))+(g.order?'['+g.order.join()+']':'')+(g.fail?'!'+g.fail:'')+'@'+[g.x,g.y,g.z].map(v=>v.toFixed(0))),b:t.actors.filter(a=>a.kind=='bot').map(a=>(a.task||'-')+'/'+(a.held?S.items[a.held]?.t:'')+'@'+[a.x,a.y,a.z].map(v=>v.toFixed(1))),t:t.taskList().map(t=>t.k),gh:Object.values(S.ghosts).map(g=>g.k),rv:S.reviews.length}}""")
        s=f"D{r['d']} {r['h']} ${r['m']} G{r['g']} B{r['b']} T{r['t']} {r['gh']} rv{r['rv']}"
        print(s[:900])
    print(pg.evaluate("()=>JSON.stringify([__test.S.reviews,__test.S.rate,__test.S.sum])"))
run(f)

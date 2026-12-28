from tl import *
def f(pg,shot):
    pg.evaluate("()=>{const t=__test;t.PLAN.ev.length=0;t.tutSeen.start=1;t.S.money=999999;t.S.rooms.forEach(r=>r.lit=1);for(const q of t.SHOP)for(let i=0;i<3;i++)t.buy(t.ME,q.k);t.ff(3);adv(3)}")
    for i,c in enumerate([(-11.2,4.04,-15,-1.57,0),(-17,4.04,-15,1.57,0),(10.9,7.78,-15,1.57,-.05),(17,7.78,-15,-1.57,0),(-13,-3.44,-14.2,1.2,-.2),(-13,-3.44,-14.2,-.6,-.2)]):
        pg.evaluate("c=>see(...c)",list(c));shot('q%d'%i)
    sheet('q.jpg',['q%d'%i for i in range(6)],2,.75)
    # unmade / lying bed
    pg.evaluate("()=>{const t=__test,S=t.S;t.makeDirty&&t.makeDirty(1);see(-9.2,4.04,-13.3,.6,-.35)}");shot('q6')
    print(pg.evaluate("()=>JSON.stringify(__test.S.rooms[1]).slice(0,500)"))
run(f)

from tl import *
def f(pg,shot):
    pg.evaluate("()=>{const t=__test,S=t.S;t.PLAN.ev.length=0;S.day=3;S.h=19;t.addBot(0);t.spawnGhost('lift',-1,{});}")
    for i in range(60):
        r=pg.evaluate("()=>{const t=__test,S=t.S;t.ff(2.5);const b=t.actors[1],L=t.LF,g=Object.values(S.ghosts)[0];return [S.h.toFixed(1),b.task,b.held&&S.items[b.held].t,[b.x,b.y,b.z].map(v=>+v.toFixed(2)),b.w.lv||0,'LF',L.y.toFixed(2),L.st,L.f,L.d.toFixed(2),L.lock,L.err,L.calls.join(''),g&&[g.st,g.cs,g.hp.toFixed(1),g.x.toFixed(1),g.y.toFixed(1),g.z.toFixed(1)].join()]}")
        print(r)
run(f)

from tl import *
import sys
KS=sys.argv[1].split(',')
def f(pg,shot):
    pg.evaluate("()=>{const t=__test;Object.assign(t.pl,{x:14,y:7.78,z:-7});t.addBot(0);t.ff(330);t.PLAN.ev.length=0}")
    for k in KS:
        print(pg.evaluate("""k=>{const t=__test,S=t.S,o=[];for(const id in S.ghosts)delete S.ghosts[id];S.omens.length=0;S.h=21;S.day=6;if(k==='howl')S.evts=['storm'];const oc=Object.values(S.guests).filter(g=>g.ph==='stay').map(g=>g.room);const rm=/polter|obake|slime|frost|mirr/.test(k)?(oc[Math.random()*oc.length|0]||0):-1;const om=t.mkOmen(k,rm);om.t=.1;t.ff(.2);const b=t.actors.find(a=>a.kind==='bot');let py=b.y,n=0,g,last='';for(let i=0;i<20*230;i++){t.ff(.05);g=Object.values(S.ghosts).find(q=>q.k===k);if(Math.abs(b.y-py)>.4)o.push('JUMP '+[i/20,b.task,b.held&&S.items[b.held]?.t,b.x,py,b.z,'->',b.y].join(' '));py=b.y;if(i%200===0&&g)o.push([(i/20|0),b.task,b.held&&S.items[b.held]?.t,b.x.toFixed(1),b.y.toFixed(1),b.z.toFixed(1),'|',g.st,g.cs,(g.hp/g.mx).toFixed(2),g.x.toFixed(1),g.y.toFixed(1),g.z.toFixed(1),b.use?'use':''].join(' '));if(!g||g.st==='bye'){n=i/20;break}}t.ff(26);return k+' room'+rm+' '+(n?'done '+n:'NOT DONE')+(n&&n<75&&!o.some(x=>/JUMP/.test(x))?'':'\\n   '+o.join('\\n   '))}""",k),flush=True)
run(f,q='low')

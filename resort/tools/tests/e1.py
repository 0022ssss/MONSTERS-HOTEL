from tl import *
import sys,json
nb=int(sys.argv[1]);KS=sys.argv[2].split(',')
def f(pg,shot):
    pg.evaluate("""nb=>{const t=__test,S=t.S;t.pl.x=30;t.pl.z=20;for(let i=0;i<nb;i++)t.addBot(i);t.PLAN.ev=t.PLAN.ev.filter(e=>e.arr);window.LOG=[];}""",nb)
    pg.evaluate("()=>{const t=__test;Object.assign(t.pl,{x:14,y:7.78,z:-7});t.ff(330);t.PLAN.ev.length=0}")
    print(pg.evaluate("()=>[__test.S.h,Object.values(__test.S.guests).map(g=>g.ph+g.room).join()]"))
    for k in KS:
        r=pg.evaluate("""k=>{const t=__test,S=t.S,o=[];S.h=21;S.day=6;S.power=true;const oc=Object.values(S.guests).filter(g=>g.ph==='stay').map(g=>g.room);t.dayMode=1;if(k==='howl')S.evts=['storm'];
          const om=t.mkOmen(k,/frost|mirr/.test(k)?oc[0]??0:-1);o.push(k+' omen '+[om.x,om.y,om.z].map(v=>v.toFixed(1))+' '+om.room);om.t=.1;t.ff(.4);let last='',t0=t.T(),g;
          for(let i=0;i<260*2;i++){t.ff(.5);g=Object.values(S.ghosts).find(q=>q.k===k);const b=t.actors.filter(a=>a.kind==='bot').map(a=>(a.task||'-')+'/'+(a.held?S.items[a.held]?.t:'')+'@'+[a.x,a.y,a.z].map(v=>v.toFixed(0)));
           const s=g?[g.st,g.cs,(g.hp/g.mx).toFixed(1),'@',g.x.toFixed(0),g.y.toFixed(0),g.z.toFixed(0),b.join(' ')].join(' '):'GONE';const key=g?g.st+g.cs+b.map(q=>q.split('@')[0]):'GONE';if(key!==last){last=key;o.push((t.T()-t0).toFixed(1)+' '+s)}if(!g||g.st==='bye')break}
          t.ff(3);o.push('hp '+t.actors.map(a=>Math.round(a.hp??100))+' dxn '+JSON.stringify(S.dxn)+' items '+Object.values(S.items).filter(i=>/core|badge|recipe|trap|radio|heater/.test(i.t)).map(i=>i.id+':'+(i.at||'')+(i.d.on||'')).join(' ')+' frz '+S.rooms.map(r=>r.frz||0)+' chef '+JSON.stringify(S.chef)+' sc '+Object.values(S.items).filter(i=>i.d.st0).length);
          for(const id in S.ghosts)S.ghosts[id].hp=S.ghosts[id].hp;t.ff(25);return o}""",k)
        L=r if len(r)<46 else r[:30]+['...']+r[-14:]
        print('\n'.join(L));print()
run(f,q='low')

from tl import *
def f(pg,shot):
    pg.evaluate("()=>{const t=__test;t.PLAN.ev.length=0;t.tutSeen.start=1;adv(14)}")
    print(pg.evaluate("""()=>{const t=__test,L=[];for(let z=.2;z>-13;z-=.32){let r=z.toFixed(1).padStart(6)+' ';for(let x=-9.2;x<9.3;x+=.2){const f=t.nFree(x,z,.3),y=t.groundAt(x,z,1.2);r+=f?(y>.45?'s':'.'):'#'}L.push(r)}return L.join('\\n')}"""))
    print(pg.evaluate("()=>__test.near(-6,-5).concat(__test.near(-6,-9)).filter(c=>c.y0<1.6&&c.y1>.45&&c.x1>-9&&c.x0<0&&c.z1<0&&c.z0>-13).map(c=>[c.tag,c.x0,c.x1,c.y0,c.y1,c.z0,c.z1].map(v=>v&&v.toFixed?+v.toFixed(2):v).join(' ')).filter((v,i,a)=>a.indexOf(v)===i).join('\\n')"))
    V=[(0,.3,-1,1.0,-.1),(-.6,.3,-6.6,1.57,-.05),(-1,.3,-9,1.0,0),(-3.4,.3,-.8,1.3,-.2),(-7,.3,-2.3,3.1,-.2),(-7.4,.3,-4.4,0,0)]
    for i,c in enumerate(V): pg.evaluate("c=>see(...c)",list(c));shot('h%d'%i)
    pg.evaluate("()=>{fly(0,3.6,-1.2,0,.6,-9)}");shot('h6');pg.evaluate("()=>{__test.setCut(1);fly(-.01,17,-6,0,0,-6.2)}");shot('h7')
    sheet('h.jpg',['h%d'%i for i in range(8)],2,.8)
run(f)

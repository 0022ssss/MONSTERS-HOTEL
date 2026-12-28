from tl import *
def f(pg,shot):
    pg.evaluate("()=>{const t=__test;t.PLAN.ev.length=0;t.tutSeen.start=t.tutSeen.shop=1;adv(3);t.setHour(21);t.S.h=21;adv(2)}")
    n=[]
    for k,y,d in [('frost',1.3,2.0),('snowm',0,2.6),('mirr',1.3,2.0),('bellb',0,2.2),('howl',0,2.9),('chef',0,2.4)]:
        pg.evaluate("""([k,y,d])=>{const t=__test;if(window.__m)t.scene.remove(__m);const m=window.__m=t.ghostModel(k,0);m.position.set(0,.3+y,-7.4);m.rotation.y=.35;t.scene.add(m);see(0,.3,-7.4+d,0,-.12);for(let i=0;i<50;i++){t.animGhost(m,k,{t:2+i*.05,cs:'roam',sp:0,look:t.cam.position,rg:0},.05);m.position.y=.3+y}}""",[k,y,d]);shot('m_'+k);n.append('m_'+k)
    sheet('m.jpg',n,3,.62)
run(f)

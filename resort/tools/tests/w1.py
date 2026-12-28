from tl import *
def f(pg,shot):
    pg.evaluate("()=>{const t=__test,S=t.S;t.PLAN.ev.length=0;t.tutSeen.start=1;adv(1);t.snowAdd(1,3);const it=S.items.shovel0;it.by=t.ME.id;it.at=null;t.ME.held=it.id;Object.assign(t.pl,{x:0,y:.14,z:6.9,yaw:Math.PI,pitch:-.75,vx:0,vz:0,ground:true});adv(1)}");shot('w0')
    print(pg.evaluate("()=>{const t=__test;t.setMouse(true);adv(2);return [t.S.snw.front.replace(/0/g,'').length,t.ME.use,t.ME.held,t.pl.z]}"));shot('w1')
    pg.evaluate("()=>{const t=__test;for(let k=0;k<5;k++){t.pl.yaw=Math.PI+.5*Math.sin(k*1.6);t.pl.z+=.55;adv(.8)}t.setMouse(false);adv(1)}");shot('w2')
    pg.evaluate("()=>{const t=__test,S=t.S;delete S.items.shovel0;t.ME.held=null;S.upg.blow=1;adv(1);const it=S.items.blower0;it.by=t.ME.id;it.at=null;t.ME.held=it.id;Object.assign(t.pl,{x:-2.5,z:7.6,yaw:Math.PI-.3,pitch:-.6});t.setMouse(true);adv(.5)}");shot('w3')
    pg.evaluate("()=>{const t=__test,S=t.S;t.setMouse(false);delete S.items.blower0;S.upg.blow=0;const g=t.spawnItem('gear',0,0,0,{k:'ski',s:1,b:1,h:1,g:1});g.by=t.ME.id;t.ME.held=g.id;see(13.5,.3,-40.4,3.1,-.1)}");shot('w4')
    pg.evaluate("()=>{const t=__test,S=t.S;const g=t.spawnItem('logs',0,0,0,{});g.by=t.ME.id;t.ME.held=g.id;S.fire=.2;see(0,.3,-15.2,0,-.15);adv(1)}");shot('w5')
    pg.evaluate("()=>{const t=__test,S=t.S;const g=t.spawnItem('coal',0,0,0,{});g.by=t.ME.id;t.ME.held=g.id;see(-3.2,-5.42,-15.5,-1.57,0);adv(1)}");shot('w6')
    pg.evaluate("()=>{const t=__test,S=t.S;t.ME.held=null;t.boilErr('press');see(-2.3,-5.42,-13.7,3.14,-.05);adv(1)}");shot('w7')
    pg.evaluate("()=>{const t=__test,S=t.S;for(const k in t.UP&&{boiler:1,hearth:1,skiq:1,skid:1,spat:1,sauna:1,spaw:1,skin:1})S.upg[k]=3;S.fac.spa=1;S.spa.b.out.s=36;S.spa.b.out.t=37;see(52,.3,-23.6,1.57,-.15);adv(2)}");shot('w8')
    sheet('w.jpg',['w%d'%i for i in range(9)],3,.62)
run(f)

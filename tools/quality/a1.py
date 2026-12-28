import sys;sys.path.insert(0,'/home/claude/q');import tl
for n in sys.argv[1]:
    names=[]
    def f(pg,shot):
        pg.evaluate("""()=>{const t=__test;window.front=(nm,dist,ty,back)=>{const o=typeof nm==='string'?t.scene.getObjectByName(nm):nm,V=t.THREE.Vector3;t.scene.updateMatrixWorld(true);const p=o.getWorldPosition(new V()),q=new V(0,0,1).transformDirection(o.matrixWorld);let y=t.pl.y;Object.assign(t.pl,{x:p.x+q.x*dist,z:p.z+q.z*dist,y:back??y,vx:0,vz:0,cy:null});adv(.3);look(p.x,p.y+ty,p.z);adv(.4)}}""")
        def s(k): shot(f'a{n}{k}');names.append(f'a{n}{k}')
        W={'1':'Storage_WashingMachine','2':'Laundry_Washer_1','3':'Laundry_Washer_1','4':'LaundryB_Washer_1'}[n]
        Y={'4':-3.5}.get(n)
        pg.evaluate("([w,y,n])=>{const t=__test,S=t.S;if(n==='1')S.washing={t:12,s:2,w:3};else S.wsh[0]={t:16,s:2,w:3};if(y!=null){const o=t.scene.getObjectByName(w).getWorldPosition(new t.THREE.Vector3());front(w,1.35,.45,o.y+.02)}else front(w,1.3,.45)}",[W,Y,n]);s('w0')
        pg.evaluate("()=>adv(3)");s('w1');pg.evaluate("n=>adv(n==='1'?6:9)",n);s('w2');pg.evaluate("()=>adv(5)");s('w3')
        C={'1':'Dining_CoffeeMachine'}.get(n,'Kitchen_CoffeeMachine')
        pg.evaluate("([c,n])=>{const t=__test,S=t.S;if(n==='1')S.cook.coffee={t:0};else S.cook.coffee[0]={t:0};front(c,.75,.2,n==='4'?.02:undefined);adv(1)}",[C,n]);s('c1');pg.evaluate("()=>adv(2.4)");s('c2')
        Tt={'1':'Dining_Toaster'}.get(n,'Kitchen_Toaster')
        pg.evaluate("([c])=>{const t=__test,S=t.S;S.cook.toast=[{t:0},{t:0}];front(c,.7,.1);adv(1.4)}",[Tt]);s('t1');pg.evaluate("()=>adv(5)");s('t2')
        pg.evaluate("""n=>{const t=__test,S=t.S;S.cook.pan[0]={t:0,k:'bacon',f:n==='1'?0:null};S.cook.pan[1]={t:0,k:'egg',f:n==='1'?0:null};const o=t.scene.getObjectByName(n==='1'?'Kitchen_FryingPan':t.scene.getObjectByName('Kitchen_FryingPan_2')?'Kitchen_FryingPan_2':'Kitchen_Pan_1');const st=t.IA.find(e=>e.k==='pan:0').o;const V=t.THREE.Vector3,p=(Array.isArray(st)?st[0]:st).getWorldPosition(new V());const c=t.standOf('pan:0')||[p.x,p.z+.8];Object.assign(t.pl,{x:c[0],z:c[1],cy:null});adv(.3);look(p.x,p.y,p.z);adv(1)}""",n);s('p1');pg.evaluate("()=>adv(4.5)");s('p2');pg.evaluate("()=>adv(6)");s('p3')
        P={'1':(-9.7,-1),'2':(0,-1),'3':(0,-2),'4':(0,-3)}[n]
        pg.evaluate("([x,z])=>{put(x,.35,z,0,-.5);give('vacuum');__test.pl.pitch=-.5;__test.setMouse(true);adv(1.6)}",P);s('v')
        pg.evaluate("()=>{__test.setMouse(false);give('mop');__test.pl.pitch=-.5;__test.setMouse(true);for(let i=0;i<60;i++){__test.pl.yaw+=.008;__test.step(.033)}}");s('m')
    tl.run(f,n,w=640,h=430)
    if names: tl.sheet(f'A{n}.png',names,6,.5)

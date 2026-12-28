import sys;sys.path.insert(0,'/home/claude/q');import tl
for n in sys.argv[1]:
    names=[]
    def f(pg,shot):
        pg.evaluate("""()=>{const t=__test;t.S.h=t.S.h;window.front=(nm,dist,dy,ty)=>{const o=t.scene.getObjectByName(nm),V=t.THREE.Vector3;t.scene.updateMatrixWorld(true);const p=o.getWorldPosition(new V()),q=new V(0,0,1).transformDirection(o.matrixWorld);Object.assign(t.pl,{x:p.x+q.x*dist,z:p.z+q.z*dist,vx:0,vz:0,cy:null});adv(.3);look(p.x,p.y+ty,p.z);adv(.4)}}""")
        def s(k): shot(f'k{n}{k}');names.append(f'k{n}{k}')
        pg.evaluate("()=>front('Kitchen_Fridge',1.55,0,1.0)");s('a')
        pg.evaluate("()=>{__test.S.doors.fridge=1;adv(.22)}");s('b')
        pg.evaluate("()=>{adv(1.2);look(__test.pl.x+0,0,0)}") if 0 else pg.evaluate("()=>adv(1.4)");s('c')
        pg.evaluate("()=>{front('Kitchen_Fridge',.95,0,1.05)}");s('d')
        if pg.evaluate("()=>!!__test.scene.getObjectByName('Kitchen_Freezer')"):
            pg.evaluate("()=>{__test.S.doors.freezer=1;front('Kitchen_Freezer',1.3,0,1.0);adv(1)}");s('e')
        else:
            pg.evaluate("()=>{__test.S.doors.freezer=1;adv(1);front('Kitchen_Fridge',.9,0,1.5)}");s('e')
        mw=pg.evaluate("()=>__test.scene.getObjectByName('Kitchen_Microwave')?'Kitchen_Microwave':'Staff_Microwave'")
        pg.evaluate("m=>{const t=__test;t.S.doors.fridge=0;t.S.doors.freezer=0;give(t.IT.cmilk?'cmilk':'coffee',{q:0});front(m,.72,0,.12)}",mw);s('f')
        r=pg.evaluate("""()=>{const t=__test,n=+t.IA.find(e=>e.k.startsWith('mwd')).k.slice(4),L=[];const go=k=>{const p=t.promptOf(t.ME,k);L.push(k+':'+(p?.e||p?.why||'-'));t.perform(k)};go('mwd:'+n);adv(.6);go('mwd:'+n);adv(.6);return L}""");print(n,r);s('g')
        r=pg.evaluate("""()=>{const t=__test,n=+t.IA.find(e=>e.k.startsWith('mwd')).k.slice(4),L=[];const go=k=>{const p=t.promptOf(t.ME,k);L.push(k+':'+(p?.e||p?.why||'-'));t.perform(k)};go('mws:'+n);go('mwd:'+n);adv(.8);go('mws:'+n);adv(2);go('mws:'+n);return L}""");print(n,r);s('h')
        r=pg.evaluate("""()=>{const t=__test,n=+t.IA.find(e=>e.k.startsWith('mwd')).k.slice(4),L=[];const go=k=>{const p=t.promptOf(t.ME,k);L.push(k+':'+(p?.e||p?.why||'-'));t.perform(k)};adv(4.5);go('mwd:'+n);adv(.7);window.go2=go;window.LL=L;return JSON.stringify(t.S.mwv)}""");print(n,r);s('i')
        r=pg.evaluate("""()=>{const t=__test,n=+t.IA.find(e=>e.k.startsWith('mwd')).k.slice(4);go2('mwi:'+n);adv(.8);const h=t.S.items[t.ME.held];return [LL,h?.t,h?.d,t.S.mwv[n]]}""");print(n,r);s('j')
        print(pg.evaluate("()=>{const t=__test,i=t.renderer.info;i.autoReset=false;t.draw();i.reset();t.draw();const c=i.render.calls;i.autoReset=true;return c}"))
        if n!='1':
            pg.evaluate("()=>{const t=__test;const Y=t.RY(0);Object.assign(t.pl,{y:Y+.02});front(t.RID(0)+'_MiniFridge',1.0,0,.5);Object.assign(t.pl,{y:Y+.02,cy:null});adv(.2);front(t.RID(0)+'_MiniFridge',1.0,0,.5);t.scene.getObjectByName(t.RID(0)+'_MiniFridge_Door').userData.toggle(true);adv(1)}");s('k')
    tl.run(f,n,w=720,h=470)
    if names: tl.sheet(f'K{n}.png',names,4,.6)

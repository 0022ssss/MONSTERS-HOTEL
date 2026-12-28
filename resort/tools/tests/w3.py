from tl import *
def f(pg,shot):
    E=lambda s:pg.evaluate(s)
    E("()=>{const t=__test;t.PLAN.ev.length=0;for(const k of['start','shop'])t.tutSeen[k]=1;adv(2)}")
    n=[]
    for i,c in enumerate([(-16.6,.3,-15.5,1.57,.25),(-16,.3,-13.2,1.3,.3),(-21.6,.3,-15.5,-1.57,.25),(-21.4,.3,-17.6,-2.2,.3)]):
        pg.evaluate("c=>see(...c)",list(c));shot('w%d'%i);n.append('w%d'%i)
    E("()=>{__test.S.doors.Clock_Door=1;adv(3)}")
    for i,c in enumerate([(-1.5,11.52,-8.4,3.14,0),(-1.5,11.52,-7.3,3.14,0),(-1.5,11.52,-6.0,3.14,0),(-1.5,11.52,-5,0,0),(-.8,11.52,-5.2,2.9,0)]):
        pg.evaluate("c=>see(...c)",list(c));shot('w%d'%(i+4));n.append('w%d'%(i+4))
    sheet('w.jpg',n,3,.62)
    for i,c in enumerate([(-1.2,.14,11,-.12,.12),(-.45,.3,-1.0,3.14,0)]):
        pg.evaluate("c=>see(...c)",list(c));shot('w%d'%(i+9));n.append('w%d'%(i+9))
    sheet('w.jpg',n,3,.62)
    print(E('''()=>{const t=__test,K=t.keys,o=[];let W;t.scene.traverse(q=>{if(q.name==='Entrance_Revolving_Wings')W=q});for(const [x,z,yaw] of [[0,-3,3.14],[.5,-3,3.14],[-.6,3.2,0],[0,3.2,0]]){Object.assign(t.pl,{x:8,z:-8,y:.3});for(let i=0;i<200;i++)t.step(.05);const a0=W.rotation.y;Object.assign(t.pl,{x,z,y:.3,yaw,vx:0,vz:0});let gap=9,pole=9,first=null;K.KeyW=true;for(let i=0;i<60;i++){t.step(.05);const X=t.pl.x,Z=t.pl.z+.1,q=Math.hypot(X,Z);if(first===null&&Math.abs(W.rotation.y-a0)>.01)first=q.toFixed(2);if(q<1.3){pole=Math.min(pole,q);let d=W.rotation.y-Math.atan2(-Z,X);d-=Math.round(d/(Math.PI/2))*Math.PI/2;gap=Math.min(gap,Math.abs(Math.sin(d))*q)}}K.KeyW=false;o.push(['start',x,z,'end',t.pl.x.toFixed(2),t.pl.z.toFixed(2),'回った角度',((W.rotation.y-a0)*57.3).toFixed(0),'羽根まで最短',gap.toFixed(2),'柱',pole.toFixed(2),'動き始めた距離',first].join(' '))}const a=W.rotation.y;Object.assign(t.pl,{x:0,z:-2.1,vx:0,vz:0});for(let i=0;i<160;i++)t.step(.05);const b=W.rotation.y;for(let i=0;i<40;i++)t.step(.05);o.push('触れずに立つ '+(W.rotation.y-b).toFixed(3));return o.join('\\n')}'''))
    # 実際に歩く
    print(E("""()=>{const t=__test,K=t.keys,o=[];const go=(x,z,y,yaw,s)=>{Object.assign(t.pl,{x,z,y,yaw,vx:0,vz:0});K.KeyW=true;for(let i=0;i<s/.05;i++){t.step(.05);if(i%10==9)o.push([t.pl.x.toFixed(2),t.pl.y.toFixed(1),t.pl.z.toFixed(2)].join())}K.KeyW=false;t.step(.05);o.push('|')};go(0,-3,.3,3.14,4);go(0,3.5,.14,0,4);go(-1.5,-8,11.52,3.14,3);go(-1.5,-5,11.52,0,2);return o.join(' ')}"""))
run(f)

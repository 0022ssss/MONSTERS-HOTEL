from tl import *
def f(pg,shot):
    print(pg.evaluate("()=>[__test.NAV.cells]"))
    print(pg.evaluate("""()=>{const t=__test,o=[];t.PLAN.ev.length=0;const S=t.S;for(const k in S.fac)S.fac[k]=1;const a=[0,-3.6,.3];
     for(const k of ['hearth','stock:logs','stock:logs2','stock:coal','bfuel','bvalve','bpipe','vh:out','vh:pool','vh:jac','vh:cold','sauna','stow','sbin','lbar','tub:0','tub:1','skr:ski0','skr:ski1','skr:ski2','skr:board0','skr:board1','skr:board2','skb:0','skb:1','skb:2','skh','skg','skret','skd','skw','item:shovel0','item:shovel1','item:heater0','item:brush0','item:mop4','item:net0']){const p=t.standOf(k);if(!p){o.push(k+' none');continue}const free=t.nFree(p[0],p[1],p[2]);const w=t.findPath(a[0],a[1],a[2],p[0],p[1],p[2],true);
       Object.assign(t.pl,{x:p[0],z:p[1],y:p[2],vx:0,vz:0,vy:0,ground:true});const e=t.IA.find(q=>q.k===k);let c;if(e){const q=[].concat(e.o)[0];c=new t.THREE.Box3().setFromObject(q).getCenter(new t.THREE.Vector3())}else{const it=S.items[k.slice(5)];c=new t.THREE.Vector3(it.x,it.y+.6,it.z)}let got=null;for(const dy of [0,.2,-.2,.4,-.4]){const dx=c.x-p[0],dyy=c.y+dy-(p[2]+1.62),dz=c.z-p[1];t.pl.yaw=Math.atan2(-dx,-dz);t.pl.pitch=Math.atan2(dyy,Math.hypot(dx,dz));t.step(.02);t.step(.02);got=t.findTarget();if(got===k)break}
       if(!free||!w||got!==k)o.push([k,free,w?w.length:null,got].join(' '))}
     return o}"""))
    pg.evaluate("()=>{const t=__test,S=t.S;S.h=17;S.fac.ski=S.fac.spa=1;t.tutSeen.start=1;S.snw.front=S.snw.front.replace(/0/g,()=>'2323'[Math.random()*4|0]);S.snw.lodge=S.snw.lodge.replace(/0/g,'2');S.boil.err='freeze';S.spa.used=4;S.ski.ret=[{k:'ski',s:0,b:1,w:1},{k:'board',s:2,b:1,w:0},{k:'ski',s:2,b:0,w:0}];S.spa.on='yuzu';for(const [i,k,x,z] of [[91,'foam',53.2,-10],[92,'puddle',50.6,-10.4],[93,'scum',49.2,-14.6]])S.spa.dirt.push({i,k,x,y:.3,z,p:1});adv(2)}")
    V=[(4.2,.14,3.0,-.55,-.2),(0,.14,6.2,3.14,-.25),(13,.3,-37.5,0,-.05),(9.5,.3,-38,1.5,0),(17,.3,-37.2,-2.3,-.1),(47.6,.3,-15,3.0,-.1),(51.6,.3,-9.4,.1,-.2),(52.6,.3,-22.6,1.0,-.15),(52.6,.3,-22.6,-2.6,-.3),(40.4,.3,-9,0,-.1),(-3.4,-5.3,-14.6,2.6,-.1),(-4.6,-5.3,-14.2,.7,-.05)]
    for i,c in enumerate(V): pg.evaluate("c=>see(...c)",list(c));shot('g%d'%i)
    sheet('g.jpg',['g%d'%i for i in range(len(V))],3,.62)
run(f)

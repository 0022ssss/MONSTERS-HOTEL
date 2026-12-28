from tl import *
JS=r"""()=>{const t=__test,T=t.THREE,V=T.Vector3;t.root.updateMatrixWorld(true);const box=o=>new T.Box3().setFromObject(o,true);const out={ov:[],fl:[],wall:[],ind:[],lift:[]};
 const sol=[];t.root.traverse(o=>{if(o.userData.col&&!/_Leaf$/.test(o.name))sol.push([o,box(o)])});
 for(let i=0;i<sol.length;i++)for(let j=i+1;j<sol.length;j++){const [a,A]=sol[i],[b,B]=sol[j];if(Math.abs(A.min.x-B.min.x)>6)continue;const d=[0,1,2].map(k=>{const c='xyz'[k];return Math.min(A.max[c],B.max[c])-Math.max(A.min[c],B.min[c])});if(d[0]>.05&&d[1]>.05&&d[2]>.05)out.ov.push([a.name,b.name,d.map(v=>+v.toFixed(2))])}
 for(const [o,A] of sol)for(const c of t.colliders){if(!/^(wall|hearth|glass|party)$/.test(c.tag||''))continue;const d=[Math.min(A.max.x,c.x1)-Math.max(A.min.x,c.x0),Math.min(A.max.y,c.y1)-Math.max(A.min.y,c.y0),Math.min(A.max.z,c.z1)-Math.max(A.min.z,c.z0)];if(d[0]>.06&&d[1]>.1&&d[2]>.06)out.wall.push([o.name,c.tag,d.map(v=>+v.toFixed(2))])}
 /* 浮き:下向きに光線を飛ばす */const ms=[];t.root.traverse(o=>{if(o.isMesh&&o.visible&&!o.userData.fx&&!o.isInstancedMesh)ms.push(o)});
 const cells=new Map();for(const m of ms){const b=box(m);m._b=b}
 const ray=new T.Raycaster();ray.layers.enableAll();let tested=0;const objs=[];for(const k in t.zones){const z=t.zones[k];if(z.bath)continue;for(const o of [...z.f.children,...z.i.children])if(!objs.includes(o))objs.push(o)}
 for(const o of objs){const b=box(o);if(!isFinite(b.min.x))continue;if(/^(Batch|Caster|Pantry_Shelf)|_Cloth$|KeyCabinet|Front_[WE]$|Exit$|Throw|CoatRack|Boiler_Sign|Glass|Lamp|Lantern|Light|Pendant|Chandelier|Sconce|Picture|Painting|Photo|Sign|Switch|Outlet|Curtain|Towel_|Rail|Robe|Clock|Mirror|Rug|Mat|Pipes|Hood|Fan|Board|Rack|Hooks|Coats|AC|VentFan|Dryer|Plate|Label|Map|Hazard|Drain|Notice|HouseRules|WC_|Weather|Trophy$|Skis|Darts|Tools|Face|FloorPlan|Screen|ToiletPaper|Shower|Tap|Water/.test(o.name))continue;const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;let best=9;for(const [x,z] of[[cx,cz],[lerp_(b.min.x,b.max.x,.12),lerp_(b.min.z,b.max.z,.12)],[lerp_(b.min.x,b.max.x,.88),lerp_(b.min.z,b.max.z,.88)]]){const P=new V(x,b.min.y+.03,z);const cand=ms.filter(m=>{if(m._b.min.x>x||m._b.max.x<x||m._b.min.z>z||m._b.max.z<z||m._b.min.y>P.y)return false;for(let p=m;p;p=p.parent)if(p===o)return false;return true});ray.set(P,new V(0,-1,0));ray.far=1.5;const h=ray.intersectObjects(cand,false)[0];if(h)best=Math.min(best,h.distance-.03)}tested++;if(best>.045)out.fl.push([o.name,+best.toFixed(3)])}
 function lerp_(a,b,k){return a+(b-a)*k}
 for(const k in t.zones){const b=t.zones[k].box,F=t.zones[k].F;if(/Clock|^Lift/.test(k))continue;for(const u of[.08,.5,.92])for(const v of[.08,.5,.92]){const p=[b[0][0]+(b[1][0]-b[0][0])*u,F.fy+1.6,b[0][2]+(b[1][2]-b[0][2])*v];if(!t.SHELTER.some(q=>[0,1,2].every(i=>p[i]>=q[0][i]&&p[i]<=q[1][i])))out.ind.push([k,p.map(v=>+v.toFixed(1))])}}
 out.n=tested;return out}"""
LJ=r"""()=>{const t=__test,r=[];for(const L of t.LIFTS){const F=t.FLOORS;for(const n of L.floors){see(L.x,F[n].fy,-9.8,Math.PI,0);L.call(n);adv(16);const d=L.s.d;see(L.x,F[n].fy,-7.2,0,0);const go=n===L.floors.at(-1)?L.floors[0]:L.floors.at(-1);L.call(go);let mx=0;for(let i=0;i<400;i++){t.step(.05);mx=Math.max(mx,Math.abs(t.pl.y-L.s.y))}r.push([L.k,n,go,+d.toFixed(2),+t.pl.y.toFixed(2),+F[go].fy.toFixed(2),+mx.toFixed(2),t.zone])}}return r}"""
def f(pg,shot):
    r=pg.evaluate(JS)
    for k in('ov','wall','fl','ind'):print(k,len(r[k]));[print('  ',x) for x in r[k][:70]]
    print(r['n']);[print(x) for x in pg.evaluate(LJ)]
run(f)

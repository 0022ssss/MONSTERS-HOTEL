"""実際に動かす検査:昇降機・台車・品物の取り置き・移動時間。操作は本物のキー入力と同じ道を通す"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from tl import *
JS=r"""()=>{const T=__test,out={},pl=T.pl,F=T.FALL;
/* ---- 昇降機:全階へ行き、扉が開くか ---- */
out.lift=[];for(const L of T.LIFTS){for(const n of[...L.floors,...L.floors.slice().reverse()]){L.call(n);let t=0;while(!(L.s.f===n&&L.s.st==='wait'&&Math.abs(L.s.y-F[n].fy)<.01)&&t<90){L.step(.033,{powered:true});L.view();t+=.033}if(t>=90)out.lift.push(L.k+'→'+F[n].id)}}
/* 乗って運ばれるか */{const L=T.LIFTS.find(l=>l.k==='S');L.call(2);for(let i=0;i<600;i++){L.step(.033,{powered:true})}L.door(1);put(L.x,F[2].fy,L.dz+1.4,0);L.call(6);const y0=pl.y;let t=0;while(!(L.s.f===6&&L.s.st==='wait')&&t<40){T.step(.033);t+=.033}out.ride={from:y0,to:+pl.y.toFixed(2),want:F[6].fy,sec:+t.toFixed(1)}}
/* ---- 歩く時間(3.0m/s で実際に歩かせる) ---- */
const S=.2,path=(x0,z0,x1,z1,y)=>{const W=300,O=-30,id=(x,z)=>Math.round((z-O)/S)*W+Math.round((x-O)/S),q=[id(x0,z0)],pr=new Map([[q[0],-1]]),goal=id(x1,z1);const bl=(x,z)=>{for(const c of T.near(x,z)){if(!c.on&&!0)continue;if(/_Leaf$|_Panel$/.test(c.tag||'')||c.y1<=y+.34||c.y0>=y+1.72)continue;if(!c.on)continue;const cx=Math.min(Math.max(x,c.x0),c.x1),cz=Math.min(Math.max(z,c.z0),c.z1);if((x-cx)**2+(z-cz)**2<.07)return 1}return 0};let hit=-1;for(let i=0;i<q.length;i++){const k=q[i];if(k===goal){hit=k;break}const X=k%W,Z=(k-X)/W;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=(Z+b)*W+X+a;if(pr.has(n))continue;if(bl(O+(X+a)*S,O+(Z+b)*S))continue;pr.set(n,k);q.push(n)}}if(hit<0)return null;let d=0,k=hit;while(pr.get(k)>=0){const p=pr.get(k);d+=Math.hypot(k%W-p%W,(k-k%W)/W-(p-p%W)/W)*S;k=p}return d};
out.time={};const tm=(n,a,b,y)=>{const d=path(...a,...b,y);out.time[n]=d===null?'×':+(d/3).toFixed(1)};
for(const r of T.ROOMS_){const d=T.roomDoor(r),p=r.no===502?[d.a,d.c-.6]:[d.c-r.s*.6,d.a];tm(r.no+'→リネン',p,[2.6,7.8],r.F.fy)}
tm('リネン→従業員EV',[.9,2.4],[-2.6,1.4],F[4].fy);tm('フロント→従業員EV',[-7.2,9.7],[-2.6,1.4],F[2].fy);tm('厨房口→従業員EV',[-12.6,2.2],[-2.6,1.4],F[3].fy);tm('こんろ→配膳台',[-19,-.8],[-16,4.2],F[3].fy);tm('盛り付け→配膳台',[-15.2,2.3],[-15.9,4.2],F[3].fy);tm('B1管理→従業員EV',[-6.4,2.6],[-2.6,1.4],F[1].fy);tm('B1除霊→従業員EV',[2.6,2.6],[-2.6,1.4],F[1].fy);
return out}"""
ITEM=r"""()=>{const T=__test,pl=T.pl,F=T.FALL,out={n:0,ok:0,bad:[]};const V=new T.THREE.Vector3();
/* 戸棚・冷蔵庫などは先に開けておく */for(const o of T.acts){const u=o.userData;if(u.hinge&&!u.hinge.open&&/Fridge|Freezer|Cold|Case_|Wine|_CabA|_Emergency|Cab|Vip_Fridge|Closet|MiniBar/.test(o.name)&&!/Room\d+_Door/.test(o.name))u.toggle(true,true)}adv(1);T.draw();T.root.updateMatrixWorld(true);
const items=T.acts.filter(o=>o.userData.act.grab==='hold'&&!o.userData.act.use&&o.userData.item);const bl=(x,z,y)=>{for(const c of T.near(x,z)){if(!c.on||c.y1<=y+.34||c.y0>=y+1.72)continue;const cx=Math.min(Math.max(x,c.x0),c.x1),cz=Math.min(Math.max(z,c.z0),c.z1);if((x-cx)**2+(z-cz)**2<.04)return 1}return 0};
for(const o of items){if(/_I\d$/.test(o.name)&&/Stocker|IceCream/.test(o.name))continue;out.n++;const B=new T.THREE.Box3().setFromObject(o),c=B.getCenter(new T.THREE.Vector3());let hit=0;const Fy=F.reduce((a,f)=>c.y>f.fy-.1?f.fy:a,-9);const y=c.y>-.05&&c.y<.3?0:Fy;
 for(const d of[1.0,.75,1.35]){for(let i=0;i<16&&!hit;i++){const a=i/16*6.283,x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;const g=T.groundAt(x,z,y+.6);if(g<y-.3||g>y+.65||bl(x,z,g))continue;for(const e of[0,.35,-.35]){const ty=c.y+(B.max.y-B.min.y)*e;Object.assign(pl,{x,z,y:g,yaw:Math.atan2(-(c.x-x),-(c.z-z)),pitch:Math.atan2(ty-g-1.62,d)});T.cam.position.set(x,g+1.62,z);T.cam.rotation.set(pl.pitch,pl.yaw,0);const zk=T.zoneOf(T.cam.position);if(zk!==window.__lz){window.__lz=zk;for(let q=0;q<2;q++){T.step(.0001)}for(let q=0;q<7;q++)T.step(.0001);T.cam.position.set(x,g+1.62,z);T.cam.rotation.set(pl.pitch,pl.yaw,0)}let t=T.findTarget();if(t===o){hit=1;break}}}if(hit)break}
 if(hit)out.ok++;else out.bad.push(o.name)}return out}"""
def f(pg,shot):
    print(json.dumps(pg.evaluate(JS),ensure_ascii=False))
def g(pg,shot):
    r=pg.evaluate(ITEM);print(r['ok'],'/',r['n'],r['bad'][:150])
if __name__=='__main__':
    run(f);run(g)

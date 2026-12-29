"""実際に動かす検査:昇降機・料理用EV・管理用昇降機・台車・品物の取り出し・移動時間"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from tl import *
JS=r"""()=>{const T=__test,out={},pl=T.pl,F=T.FALL;
out.lift=[];for(const L of T.LIFTS){for(const n of[...L.floors,...L.floors.slice().reverse()]){L.call(n);let t=0;while(!(L.s.f===n&&L.s.st==='wait'&&Math.abs(L.s.y-F[n].fy)<.01)&&t<90){L.step(.033,{powered:true});L.view();t+=.033}if(t>=90)out.lift.push(L.k+'→'+F[n].id)}}
/* 乗って運ばれるか */out.ride=[];for(const L of T.LIFTS){L.call(2);for(let i=0;i<700;i++)L.step(.033,{powered:true});L.door(1);put(L.x,F[2].fy,L.dz-1.3,0);L.call(6);let t=0;while(!(L.s.f===6&&L.s.st==='wait')&&t<40){T.step(.033);t+=.033}out.ride.push([L.k,+pl.y.toFixed(2),F[6].fy,+t.toFixed(1)+'s'])}
/* 管理用昇降機 */{put(1.6,T.RL.y,12.66,0);T.RL.to=-9.58;let t=0;while(Math.abs(T.RL.y-T.RL.to)>.01&&t<20){T.step(.033);t+=.033}out.ruin=[+pl.y.toFixed(2),+t.toFixed(1)+'s']}
/* 料理用EV:2階から5階へ品物を送る */{const D=T.NEXT.dumbwaiter;D.call(F[3]);adv(8);const o=T.HOLD.find(h=>h.id==='Dumbwaiter_Tray');D.call(F[6]);adv(9);out.dw=[D.y,F[6].fy,+D.g.position.y.toFixed(2)]}
/* 歩く時間(3.0m/s) */const S=.2,path=(x0,z0,x1,z1,y)=>{const W=300,O=-30,id=(x,z)=>Math.round((z-O)/S)*W+Math.round((x-O)/S),q=[id(x0,z0)],pr=new Map([[q[0],-1]]),goal=id(x1,z1);const bl=(x,z)=>{for(const c of T.near(x,z)){if(!c.on||/_Leaf$|_Panel$|_Door/.test(c.tag||'')||c.y1<=y+.34||c.y0>=y+1.72)continue;const cx=Math.min(Math.max(x,c.x0),c.x1),cz=Math.min(Math.max(z,c.z0),c.z1);if((x-cx)**2+(z-cz)**2<.07)return 1}return 0};let hit=-1;for(let i=0;i<q.length;i++){const k=q[i];if(k===goal){hit=k;break}const X=k%W,Z=(k-X)/W;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=(Z+b)*W+X+a;if(pr.has(n))continue;if(bl(O+(X+a)*S,O+(Z+b)*S))continue;pr.set(n,k);q.push(n)}}if(hit<0)return null;let d=0,k=hit;while(pr.get(k)>=0){const p=pr.get(k);d+=Math.hypot(k%W-p%W,(k-k%W)/W-(p-p%W)/W)*S;k=p}return d};
out.time={};const op=n=>{const p=T.PLACES[n];return p?[p.op.x,p.op.z]:null},tm=(n,a,b,y)=>{const d=a&&b?path(...a,...b,y):null;out.time[n]=d===null?'×':+(d/3).toFixed(1)};
for(const r of T.ROOMS_){const j=T.roomJump(r),l=T.PLACES['Linen'+r.F.id+'_Sheets'].op;tm(r.no+'→リネン',[j[1],j[2]],[l.x,l.z],r.F.fy)}
const EV=[0,-.1];tm('リネン→従業員EV',op('Linen4F_Sheets'),EV,F[5].fy);tm('フロント→従業員EV',op('Front_Station_2'),EV,F[2].fy);tm('こんろ→配膳台',op('Range_A'),op('Tray_Slot_3'),F[3].fy);tm('盛り付け→配膳台',op('Plating_1'),op('Tray_Slot_3'),F[3].fy);tm('配膳台→レストラン側',op('Tray_Pick_3'),[-9.1,.6],F[3].fy);tm('厨房→料理用EV',op('Plating_1'),op('Dumbwaiter_2F'),F[3].fy);tm('除霊装備室→従業員EV',op('Exorcism'),EV,F[1].fy);
return out}"""
ITEM=r"""(R)=>{const T=__test,pl=T.pl,F=T.FALL,out={n:0,ok:0,bad:[]};
if(!window.__op){window.__op=1;for(const o of T.acts){const u=o.userData;if(u.hinge&&!u.hinge.open&&!/_Leaf|_Door$/.test(o.name)||u.hinge&&!u.hinge.open&&/Cold|Fridge|Freezer|Cab|Closet|MiniBar|Case/.test(o.name)&&!/Room\d+_Door/.test(o.name))u.toggle(true,true);if(u.slide&&!u.slide.open&&u.toggle)u.toggle(true,true);if(/_Lid$/.test(o.name)&&u.act.use)u.act.use()}adv(1);T.draw();T.root.updateMatrixWorld(true)}
const items=T.acts.filter(o=>o.userData.act.grab==='hold'&&!o.userData.act.use&&o.userData.item).slice(...R);const bl=(x,z,y)=>{for(const c of T.near(x,z)){if(!c.on||c.y1<=y+.34||c.y0>=y+1.72)continue;const cx=Math.min(Math.max(x,c.x0),c.x1),cz=Math.min(Math.max(z,c.z0),c.z1);if((x-cx)**2+(z-cz)**2<.04)return 1}return 0};
for(const o of items){out.n++;const B=new T.THREE.Box3().setFromObject(o),c=B.getCenter(new T.THREE.Vector3());let hit=0;const g0=T.gnd(c.x,c.z,c.y),Fy=g0>-50&&c.y>g0-.2&&c.y<g0+4.6?g0:F.reduce((a,f)=>c.y>f.fy-.1?f.fy:a,-9.6);
 for(const d of[1.0,.75,1.35,1.6]){for(let i=0;i<16&&!hit;i++){const a=i/16*6.283,x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;const g=Math.max(T.groundAt(x,z,Fy+.6),T.gnd(x,z,Fy));if(g<Fy-.5||g>Fy+.65||bl(x,z,g))continue;for(const e of[0,.35,-.35]){const ty=c.y+(B.max.y-B.min.y)*e;Object.assign(pl,{x,z,y:g,yaw:Math.atan2(-(c.x-x),-(c.z-z)),pitch:Math.atan2(ty-g-1.62,d)});const cam=()=>{T.cam.position.set(x,g+1.62,z);T.cam.rotation.set(pl.pitch,pl.yaw,0)};cam();const zk=T.zoneOf(T.cam.position);if(zk!==window.__lz){window.__lz=zk;for(let q=0;q<9;q++)T.step(.0001);cam()}if(T.findTarget()===o){hit=1;break}}}if(hit)break}
 if(hit)out.ok++;else out.bad.push(o.name)}return out}"""
def f(pg,shot): print(json.dumps(pg.evaluate(JS),ensure_ascii=False))
def g(pg,shot):
    ok=n=0;bad=[];i=0
    while True:
        r=pg.evaluate(ITEM,[i,i+150])
        if not r['n']:break
        ok+=r['ok'];n+=r['n'];bad+=r['bad'];i+=150
    print(ok,'/',n,bad[:200])
if __name__=='__main__':
    a=sys.argv[1:] or ['run','item']
    if 'run' in a:run(f)
    if 'item' in a:run(g)

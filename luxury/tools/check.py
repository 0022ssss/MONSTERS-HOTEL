"""ランク5の自動検査:到達・通路幅・重なり・壁へのめり込み・品物の取り出し"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from tl import *
PRE=r"""window.__chk=()=>{const T3=[];const t=window;t.__objs=[];};"""
HOOK=r"""window.__chk=function(){window.__want=1}"""
JS=r"""()=>{const T=__test,THREE_=T.THREE,cols=T.colliders,F=T.FALL;const out={};
/* 扉はすべて開けた状態で調べる */const off=[];for(const c of cols)if(c.on&&/_Leaf$|_Panel$|_Door$|DoorGlass|balcony|gate/.test(c.tag||'')){c.on=false;off.push(c)}
const S=.15,X0=-30,X1=34,Z0=-13,Z1=42,W=Math.round((X1-X0)/S),H=Math.round((Z1-Z0)/S);
const near=T.near;const blocked=(x,z,y,r)=>{for(const c of near(x,z)){if(!c.on||c.y1<=y+.34||c.y0>=y+1.72)continue;const cx=Math.min(Math.max(x,c.x0),c.x1),cz=Math.min(Math.max(z,c.z0),c.z1),dx=x-cx,dz=z-cz;if(dx*dx+dz*dz<r*r-1e-4)return c}return null};
const ground=(x,z,y)=>{let g=T.groundAt(x,z,y);if(!T.inHole(x,z)||g<-8)g=Math.max(g,0);return g};
const flood=(sx,sz,sy,r,flat)=>{const seen=new Map(),q=[[Math.round((sx-X0)/S),Math.round((sz-Z0)/S),sy]];const key=(i,j,y)=>(j*W+i)*400+Math.round((y+9)*10);seen.set(key(...q[0]),1);const lv={};let n=0;while(q.length){const [i,j,y]=q.pop();n++;(lv[Math.round(y*10)]??=new Set()).add(j*W+i);for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I<0||J<0||I>=W||J>=H)continue;const x=X0+I*S,z=Z0+J*S,g=ground(x,z,y+.001);if(g<y-(flat?.2:.55)||flat&&g>y+.2)continue;const k=key(I,J,g);if(seen.has(k))continue;if(blocked(x,z,g,r))continue;seen.set(k,1);q.push([I,J,g])}}return{lv,n,near:(x,z,y,d=.45)=>{for(let e=-1;e<=1;e++){const s=lv[Math.round(y*10)+e];if(!s)continue;const m=Math.ceil(d/S),ci=Math.round((x-X0)/S),cj=Math.round((z-Z0)/S);for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++)if(Math.hypot(i,j)*S<=d&&s.has((cj+j)*W+ci+i))return[X0+(ci+i)*S,Z0+(cj+j)*S]}return null}}};
const A=flood(0,30,0,.2);out.cells=A.n;out.miss=[];const chk=(n,x,z,y,d)=>{if(!A.near(x,z,y,d))out.miss.push(n)};
for(const k in T.PLACES){const p=T.PLACES[k];chk(k,p.op.x,p.op.z,p.op.y,.4)}
for(const F_ of F)chk('hall'+F_.id,0,0,F_.fy);
out.bed=[];for(const r of T.ROOMS_){const f=r.fr,y=r.F.fy,c=r.cls;let bu,bw,v0,v1,dv;if(r.no===502){bu=2.4;bw=1.8;v0=.8;v1=2.0}else if(c==='suite'){const vp=r.no===503?8.1:6.9;bu=5.35;bw=2;v0=vp+.8;v1=vp+2}else{bu=c==='exe'?5.6:4.25;bw=c==='exe'?1.9:1.65;v0=6.1;v1=7.1}for(const s of[-1,1])for(const v of[v0,v1]){const u=bu+s*(bw/2+.42);if(!A.near(f.X(u),f.Z(v),y,.25))out.bed.push(r.no+(s<0?'L':'R')+v)}
 const b=r.no===502?[6.2,2.2]:c==='suite'?[1.8,(r.no===503?16:15)-2.6]:c==='exe'?[1.7,4]:[1.3,4.2];if(!A.near(f.X(b[0]),f.Z(b[1]),y,.35))out.bed.push(r.no+'bath')}
/* 台車(半径 .36)で従業員用EVから各部屋の前・厨房まで */out.cart=[];for(const F_ of F){const C=flood(-2.6,1.2,F_.fy,.37,1);const ok=(n,x,z)=>{if(!C.near(x,z,F_.fy,.5))out.cart.push(F_.id+' '+n)};for(const r of T.ROOMS_)if(r.F===F_){const d=T.roomDoor(r),q=r.no===502?[d.a,d.c-.75]:[d.c-(r.s<0?-1:1)*.75,d.a];ok(r.no+'前',...q);const i=r.no===502?[d.a,d.c+.8]:[d.c+(r.s<0?-1:1)*.8,d.a];ok(r.no+'の中',...i)}if(/^[345]F/.test(F_.id))ok('linen',2.5,5);if(F_.id==='2F'){ok('kitchen',-13,2.2);ok('banquet',16.4,12.4);ok('rest',-13.6,7.4)}if(F_.id==='6F'){ok('bar',-13,3);ok('pool',11,4)}if(F_.id==='B1')ok('laundry',-10,11)}
/* 通路幅:廊下の中心線の左右のすき間 */out.w={};const width=(x,z,y,ax)=>{let t=0;for(const s of[-1,1]){let d=0;while(d<6&&!blocked(ax?x+s*d:x,ax?z:z+s*d,y,.02))d+=.05;t+=d}return+t.toFixed(2)};
for(const F_ of F){if(F_.n===0||F_.n===8)continue;const xi={4:13.4}[F_.n]||12,mx=(xi+8.6)/2;const m=(L)=>Math.min(...L);const zs=[];for(let z=-10.5;z<(F_.n===4||F_.n===5?11:1);z+=.3)zs.push(z);out.w[F_.id]={W:m(zs.map(z=>width(-mx-.2,z,F_.fy,1))),E:m(zs.map(z=>width(mx+.2,z,F_.fy,1))),hall:m([-6,-4,-2,0,2,4,6].map(x=>width(x,0,F_.fy,0)))}}
for(const c of off)c.on=true;window.__A=A;window.__near=blocked;return out}"""
OV=r"""window.__chk=()=>{window.__chkRun=1}"""
def main():
    def f(pg,shot):
        r=pg.evaluate(JS);print(json.dumps(r,ensure_ascii=False,indent=0)[:6000])
    run(f)
if __name__=='__main__': main()

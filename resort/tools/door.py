from tl import *
# 扉の前後45cm・通り道の幅の中に、扉以外の物がないか(当たり判定のない小物も含む)
def f(pg,shot):
    for x in pg.evaluate(r"""()=>{const t=__test,o=[];adv(1);t.root.updateMatrixWorld(true);const Q=[];t.root.traverse(m=>{if(/_BathDoor_Leaf$/.test(m.name)||t.DOORS.some(d=>d.leaf===m))Q.push(m)});const bx=m=>{const b={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};m.traverse(k=>{if(!k.isMesh||!k.geometry||!k.visible)return;if(!k.geometry.boundingBox)k.geometry.computeBoundingBox();const g=k.geometry.boundingBox,e=k.matrixWorld.elements;for(const X of[g.min.x,g.max.x])for(const Y of[g.min.y,g.max.y])for(const Z of[g.min.z,g.max.z]){const a=e[0]*X+e[4]*Y+e[8]*Z+e[12],b_=e[1]*X+e[5]*Y+e[9]*Z+e[13],c=e[2]*X+e[6]*Y+e[10]*Z+e[14];b.x0=Math.min(b.x0,a);b.x1=Math.max(b.x1,a);b.y0=Math.min(b.y0,b_);b.y1=Math.max(b.y1,b_);b.z0=Math.min(b.z0,c);b.z1=Math.max(b.z1,c)}});return b};
const all=[];t.root.traverse(m=>{if(!m.name||m.isMesh&&!m.geometry)return;let p=m.parent,named=false;if(/Shell|Rug|rug|Mat$|Door|Leaf|Sign|Switch|Shadow|Beam|Roof|Lamp$|Lift|Snow|Walls|Trail|Floor$/.test(m.name))return;const b=bx(m);if(b.x1-b.x0>4||b.z1-b.z0>4||b.x1<b.x0)return;all.push([m.name,b])});
for(const d of Q){const b=bx(d),ax=(b.x1-b.x0)>(b.z1-b.z0)?'x':'z';const r=ax==='x'?{x0:b.x0+.12,x1:b.x1-.12,z0:b.z0-.4,z1:b.z1+.4}:{x0:b.x0-.4,x1:b.x1+.4,z0:b.z0+.12,z1:b.z1-.12};for(const [n,c] of all)if(c.x1>r.x0&&c.x0<r.x1&&c.z1>r.z0&&c.z0<r.z1&&c.y1>b.y0+.06&&c.y0<b.y0+1.8&&!n.startsWith(d.name.replace(/_Leaf$/,'')))o.push(d.name+' <- '+n)}
return[Q.length+' doors',...new Set(o)]}"""):print(x)
run(f)

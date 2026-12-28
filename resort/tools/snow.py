from tl import *
# 雪の面を全部調べる: 1) 部屋の中 2) 家具・車・柱などの中(深さ10cm以上) 3) 歩く床や階段の上
JS=r"""()=>{const t=__test,T=t.THREE,A={},B={},C={};t.root.updateMatrixWorld(true);const L=[];t.root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.batch||/^Batch|Caster/.test(o.name))return;const ms=[].concat(o.material);if(!ms.some(m=>m.name==='M_snow'))return;L.push(o)});const v=[0,1,2].map(()=>new T.Vector3());
const cs=t.colliders.filter(c=>!/^(snowbank|floor|wall|rail|glass|under|balcony)$/.test(c.tag||'')&&c.y1-c.y0>.2);const fl=t.colliders.filter(c=>c.tag==='floor');
for(const o of L){const g=o.geometry,p=g.attributes.position,ix=g.index,ms=[].concat(o.material),gr=ms.length>1?g.groups.filter(q=>ms[q.materialIndex].name==='M_snow'):[{start:0,count:(ix||p).count}];let nm=o.name;for(let q=o.parent;q&&!nm;q=q.parent)nm=q.name;for(const r of gr)for(let i=r.start;i<r.start+r.count;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(o.matrixWorld);const Y1=Math.max(v[0].y,v[1].y,v[2].y);const l=Math.max(v[0].distanceTo(v[1]),v[1].distanceTo(v[2]),v[0].distanceTo(v[2])),m=Math.min(60,Math.ceil(l/.25));for(let a=0;a<=m;a++)for(let b=0;b<=m-a;b++){const u=a/m,w=b/m,x=v[0].x*(1-u-w)+v[1].x*u+v[2].x*w,y=v[0].y*(1-u-w)+v[1].y*u+v[2].y*w,z=v[0].z*(1-u-w)+v[1].z*u+v[2].z*w;
if(x>-27&&x<65&&z>-45&&z<9)for(const k in t.zones){const Z=t.zones[k];if(Z.bath)continue;const q=Z.box,ce=k==='Lobby'?11.1:k==='Restaurant'?3.5:/^Stair|^Lift/.test(k)?14.9:k==='Clock'?13.5:Z.F.ce;if(x>q[0][0]+.22&&x<q[1][0]-.22&&z>q[0][2]+.22&&z<q[1][2]-.22&&y>(/^StairS|^LiftS/.test(k)?-3.4:/^Stair|^Lift/.test(k)?.3:Z.F.fy)+.004&&y<ce-.02){const e=A[k+'|'+nm]??={n:0,p:[x,y,z].map(c=>+c.toFixed(2))};e.n++}}
if(!/Terrain/.test(nm)&&Math.abs(x)<70&&z>-60)for(const c of cs)if(x>c.x0+.1&&x<c.x1-.1&&z>c.z0+.1&&z<c.z1-.1&&y>c.y0+.1&&y<c.y1-.1){const e=B[nm+' in '+(c.tag||'?')+' '+c.x0.toFixed(0)+','+c.z0.toFixed(0)]??={n:0,p:[x,y,z].map(c=>+c.toFixed(2))};e.n++}
for(const c of fl)if(x>c.x0+.25&&x<c.x1-.25&&z>c.z0+.25&&z<c.z1-.25&&y>c.y1+.02&&y<c.y1+1.6&&!/Terrain/.test(nm)){const e=C[nm+' on '+c.x0.toFixed(1)+','+c.z0.toFixed(1)+' y'+c.y1.toFixed(2)]??={n:0,p:[x,y,z].map(c=>+c.toFixed(2))};e.n++}}}}
return[L.length,A,B,C]}"""
def f(pg,shot):
    r=pg.evaluate(JS);print('雪のメッシュ',r[0])
    for n,d in zip(('部屋の中','物の中','床の上'),r[1:]):
        print('==',n,len(d))
        for k,v in d.items():print('  ',k,v['n'],v['p'])
run(f)

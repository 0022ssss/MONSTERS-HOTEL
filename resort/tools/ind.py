from tl import *
# 部屋の中に、屋根・雪・外装の三角形が入り込んでいないか
JS=r"""()=>{const t=__test,T=t.THREE,out={};const M=['Roof_Main','Exterior_Trim','Snow_Banks','Snow_Drifts','Porch','Terrain_Snow'];const v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 for(const n of M){const o=t.root.getObjectByName(n);if(!o)continue;o.updateWorldMatrix(true,false);const p=o.geometry.attributes.position,ix=o.geometry.index,N=ix?ix.count:p.count;for(let i=0;i<N;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(o.matrixWorld);const L=Math.max(v[0].distanceTo(v[1]),v[1].distanceTo(v[2]),v[0].distanceTo(v[2])),m=Math.min(40,Math.ceil(L/.25));for(let a=0;a<=m;a++)for(let b=0;b<=m-a;b++){const u=a/m,w=b/m,x=v[0].x*(1-u-w)+v[1].x*u+v[2].x*w,y=v[0].y*(1-u-w)+v[1].y*u+v[2].y*w,z=v[0].z*(1-u-w)+v[1].z*u+v[2].z*w;for(const k in t.zones){const Z=t.zones[k];if(Z.bath)continue;const q=Z.inn||[Z.box[0][0]+.1,Z.box[1][0]-.1,Z.box[0][2]+.1,Z.box[1][2]-.1];const ce=k==='Lobby'?11.1:/^Stair|^Lift/.test(k)?14.9:k==='Clock'?13.5:Z.F.ce;if(k==='Passage')continue;if(x>q[0]+.12&&x<q[1]-.12&&z>q[2]+.12&&z<q[3]-.12&&y>(/^StairS|^LiftS/.test(k)?-3.4:/^Stair|^Lift/.test(k)?.3:Z.F.fy)+.02&&y<ce-.02){const e=out[k+'|'+n]=out[k+'|'+n]||{n:0,p:[x,y,z].map(c=>+c.toFixed(2))};e.n++}}}}}return out}"""
def f(pg,shot):
    for k,v in pg.evaluate(JS).items():print(k,v)
run(f)

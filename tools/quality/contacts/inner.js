const pts=[];const a=colliders.filter(c=>c.on&&['wall','party'].includes(c.tag));let total=0,hit=0,skip=0;
for(const c of a){let X=c.x1-c.x0>c.z1-c.z0;for(let sign of [-1,1]){
 let x=X?(c.x1+c.x0)/2:(sign>0?c.x1+.48:c.x0-.48),z=X?(sign>0?c.z1+.48:c.z0-.48):(c.z1+c.z0)/2;
 let y=groundAt(x,z,c.y0+.08);if(y<c.y0-.45||y>c.y1-1.73)continue;Object.assign(pl,{x,z,y,ground:true,vy:0,vx:0,vz:0,yaw:(sign>0?0:Math.PI)+(X?0:Math.PI/2)});t.resolve();if(Math.abs(x-pl.x)+Math.abs(z-pl.z)>.001){skip++;continue}
 keys.KeyW=keys.ShiftLeft=1;total++;for(let i=0;i<8;i++){move(.05);if(c.on&&c.y1>pl.y+t.STEP&&c.y0<pl.y+1.72&&Math.hypot(Math.max(0,c.x0-pl.x,pl.x-c.x1),Math.max(0,c.z0-pl.z,pl.z-c.z1))<t.R-.0001){hit++;if(pts.length<2)pts.push([c,x,y,z,pl.x,pl.y,pl.z]);break}}keys.KeyW=keys.ShiftLeft=0;
}}
return [total,hit,skip,pts]

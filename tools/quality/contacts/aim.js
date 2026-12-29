const o=[], V=T.Vector3;
for(const i of Object.values(S.items).filter(i=>i.t==='key')){const side=Math.sin(i.r),front=Math.cos(i.r),x=i.x+side*1.12,z=i.z+front*1.12;
put(x,groundAt(x,z,.31),z,0);let w=new T.Box3().setFromObject(IV[i.id].o,true),c=w.getCenter(new V()),a=[];
for(const dx of [-.075,0,.075])for(const dy of [-.08,0,.08]){cam.lookAt(c.x+front*dx,c.y+dy,c.z-side*dx);a.push(t.findTarget())}
o.push([i.id,a.filter(k=>k==='item:'+i.id).length,...new Set(a.filter(k=>k!=='item:'+i.id))]);}
return o

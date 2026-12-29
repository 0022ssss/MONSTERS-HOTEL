const l=Object.values(S.items).filter(i=>!i.by&&i.at==='home'),items=[],hits=[],V=T.Vector3, box=new T.Box3(), meshes=[];
root.traverse(m=>{if(m.isMesh&&!m.userData.batch&&!m.userData.fx&&!m.isInstancedMesh&&!m.userData.hide&&m.name!=='HitBox')meshes.push(m)})
const cache=new Map(),bounds=o=>{if(cache.has(o))return cache.get(o).clone();let b=new T.Box3();const vis=o.visible;o.visible=true;o.traverseVisible(m=>{if(m.isMesh&&m.name!=='HitBox'&&!m.userData.fx){const a=m.geometry.attributes.position,p=new V();for(let i=0;i<a.count;i++)b.expandByPoint(p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld))}});o.visible=vis;cache.set(o,b);return b.clone()};
const ray=new T.Raycaster();ray.layers.enable(8);ray.far=2;
for(let i of l){
 const o=IV[i.id]?.o;if(!o)continue;box.copy(bounds(o));const c=box.getCenter(new V()),s=box.getSize(new V());
 const from=new V(c.x,box.min.y+.035,c.z);ray.set(from,new V(0,-1,0));const h=ray.intersectObjects(meshes,false).find(q=>q.face?.normal.clone().transformDirection(q.object.matrixWorld).y>.7);
 items.push([i.id,...[i.x,i.y,i.z,s.x,s.y,s.z,box.min.y-i.y,h?h.distance-.035:-4].map(a=>+a.toFixed(3)),h?.object.name]);
 for(const j of l.slice(l.indexOf(i)+1)){const b=bounds(IV[j.id].o),d=b.intersect(box).getSize(new V());if(Math.min(d.x,d.y,d.z)>.01)hits.push([i.id,j.id,...d.toArray().map(q=>+q.toFixed(3))])}
}
const mat=[],bad=[];let count=0;t.scene.traverse(m=>{if(!m.isMesh||m.userData.fx)return;for(const q of [].concat(m.material)){if(q?.map){count++;if(!q.map.image?.width||!q.map.image?.height)bad.push([m.name,q.name]);if(!m.geometry.attributes.uv)mat.push([m.name,q.name])}}});
return {items,hits,tex:[count,bad.slice(0,4),mat.slice(0,4)],floors:colliders.filter(c=>c.tag==='floor').slice(0,2)}

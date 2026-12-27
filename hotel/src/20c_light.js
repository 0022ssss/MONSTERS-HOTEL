/* ============================================================
   20c LIGHT — 見えない物だけを描かない(見た目は変えない)
   ============================================================ */
/* 広い範囲に散らばる木・ヤシ・草・岩は、区画ごとに分けて後ろ側を描かない */
{const L=[];root.traverse(o=>{if(o.isInstancedMesh&&!o.frustumCulled&&o.count>8&&/^(HillTrees|Palms|Grass|Rocks|Bush|Shrub|Flower|Dune|Reed)/.test(o.name)&&!o.userData.fx)L.push(o)});const M4=new THREE.Matrix4(),v=new THREE.Vector3(),c=new THREE.Color();
 for(const o of L){const S_=/Hill/.test(o.name)?80:44,cell=new Map();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);v.setFromMatrixPosition(M4);const k=Math.floor(v.x/S_)+'/'+Math.floor(v.z/S_);(cell.get(k)||cell.set(k,[]).get(k)).push(i)}if(cell.size<2)continue;
  for(const a of cell.values()){const m=new THREE.InstancedMesh(o.geometry,o.material,a.length);a.forEach((i,j)=>{o.getMatrixAt(i,M4);m.setMatrixAt(j,M4);if(o.instanceColor){o.getColorAt(i,c);m.setColorAt(j,c)}});m.name=o.name;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.userData={...o.userData};m.layers.mask=o.layers.mask;m.computeBoundingSphere();m.boundingSphere.radius+=1.5;o.parent.add(m)}o.parent.remove(o)}}
/* 見えない客室の内側と、見えない部屋に置いてある道具を休ませる */
const CLOSED=Object.keys(zones).filter(k=>/_Bath$/.test(k)&&zones[k].shell?.isObject3D);
{const f=cull;cull=function(p,all){f(p,all);const cur=zone?(zones[zone].bath||zone):null;for(const k of CLOSED){const b=zones[k].bath||(k.endsWith('_Bath')?k.slice(0,-5):k);zones[k].shell.visible=!!(all||VIS.has(b)||!cur&&p.z<-8)}
 for(const id in S.items){const it=S.items[id],o=IV[id]?.o;if(!o||it.by)continue;const z=all?null:zoneOf(v_3.set(it.x,it.y+.12,it.z)),q=z&&(zones[z].bath||z);o.userData.far=!!(q&&!VIS.has(q));}}}
var v_3=new THREE.Vector3();
{const f=itemsView;itemsView=function(dt,a){f(dt,a);for(const id in S.items){const o=IV[id]?.o;if(o&&!S.items[id].by)o.visible=o.visible&&!o.userData.far}}}

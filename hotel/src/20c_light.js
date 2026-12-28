/* ============================================================
   20c LIGHT — 見えない物だけを描かない(見た目は変えない)
   ============================================================ */
/* 広い範囲に散らばる木・ヤシ・草・岩は、区画ごとに分けて後ろ側を描かない */
{const L=[];root.traverse(o=>{if(o.isInstancedMesh&&!o.frustumCulled&&o.count>8&&/^(HillTrees|Palms|Grass|Rocks|Bush|Shrub|Flower|Dune|Reed)/.test(o.name)&&!o.userData.fx)L.push(o)});const M4=new THREE.Matrix4(),v=new THREE.Vector3(),c=new THREE.Color();
 for(const o of L){const S_=/Hill/.test(o.name)?80:44,cell=new Map();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);v.setFromMatrixPosition(M4);const k=Math.floor(v.x/S_)+'/'+Math.floor(v.z/S_);(cell.get(k)||cell.set(k,[]).get(k)).push(i)}if(cell.size<2)continue;
  for(const a of cell.values()){const m=new THREE.InstancedMesh(o.geometry,o.material,a.length);a.forEach((i,j)=>{o.getMatrixAt(i,M4);m.setMatrixAt(j,M4);if(o.instanceColor){o.getColorAt(i,c);m.setColorAt(j,c)}});m.name=o.name;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.userData={...o.userData};m.layers.mask=o.layers.mask;m.computeBoundingSphere();m.boundingSphere.radius+=1.5;o.parent.add(m)}o.parent.remove(o)}}
/* 客室の内装(壁紙・床・天井・浴室・カーテン・窓)は、その部屋の入口の扉が完全に閉まっていて、
   見る側が別の部屋・廊下・正面の庭にいるときだけ休ませる。入口の扉と枠は廊下から見えるので、いつも描く */
var SUBOF=(m,c)=>{if(!/^Room\d+$/.test(c.name)||zones[c.name]?.shell!==c)return'';let o=m;while(o.parent!==c)o=o.parent;return o.name===c.name+'_Door'?'':c.name};
let INNER=null;
{const f=cull;cull=function(p,all){f(p,all);/* 展望ラウンジの窓からは、両隣の部屋のバルコニーの椅子が見える */if(zone==='Lounge3')for(const k of['Room302','Room303'])zones[k].f.visible=true;INNER??=BATCH.filter(b=>b.userData.sub);const cur=zone?(zones[zone].bath||zone):null,front=!cur&&p.z>-8.5&&Math.abs(p.x)<21.8;for(const r of ROOMS_){const k=r.k;r._in=!!(all||cur===k||!cur&&!front||openD(k));if(front&&!all&&!r._in){zones[k].f.visible=zones[k].i.visible=false;VIS.delete(k);}}for(const b of INNER)b.visible=ROOMS_IN[b.userData.sub]._in}}
const ROOMS_IN=Object.fromEntries(ROOMS_.map(r=>[r.k,r]));
/* 見えない部屋に置いてある道具を休ませる。壁・床・天井・扉は、どこから見えるか分からないので決して消さない */
{const f=cull;cull=function(p,all){f(p,all);
 for(const id in S.items){const it=S.items[id],o=IV[id]?.o;if(!o||it.by)continue;const z=all?null:zoneOf(v_3.set(it.x,it.y+.12,it.z)),q=z&&(zones[z].bath||z);o.userData.far=!!(q&&!VIS.has(q));}}}
var v_3=new THREE.Vector3();
{const f=itemsView;itemsView=function(dt,a){f(dt,a);for(const id in S.items){const o=IV[id]?.o;if(o&&!S.items[id].by)o.visible=o.visible&&!o.userData.far}}}

/* 「軽い」では、空の海鳥は4羽だけ */if(Q==='low'){const L=[];root.traverse(o=>{const n=+/^Seabird_(\d+)$/.exec(o.name)?.[1];if(n>4)L.push(o)});for(const o of L)o.removeFromParent()}

/* 床・天井とプレイヤーの接触。移動中は新しい配列やベクトルを作らない */
function bodyOverlaps(c){
 const x=pl.x-clamp(pl.x,c.x0,c.x1),z=pl.z-clamp(pl.z,c.z0,c.z1);
 return x*x+z*z<(R-.0001)*(R-.0001);
}
function stopAtCeiling(feet){
 for(const c of BOOK_STAGE===1?colliders:near_(pl.x,pl.z)){
  if(!c.on||c.y0<feet+1.72-.0001||c.y0>pl.y+1.72||!bodyOverlaps(c))continue;
  pl.y=c.y0-1.72;pl.vy=0;
 }
}
function stepAndSlide(dx,dz){
 const x=pl.x,z=pl.z;
 pl.x+=dx;pl.z+=dz;resolve();
 // 角で押し戻し先がもう一方の壁の中なら、直前の位置を維持する。
 if(Math.abs(pl.x-x-dx)+Math.abs(pl.z-z-dz)<.0001)return;
 for(const c of BOOK_STAGE===1?colliders:near_(pl.x,pl.z)){
  if(!c.on||c.y1<=pl.y+STEP||c.y0>=pl.y+1.72||!bodyOverlaps(c))continue;
  pl.x=x;pl.z=z;return;
 }
}

// 棚や手の基準点は床面とは異なる。回転後の底面を、モデル作成時に一度だけ測る。
function seatLooseItem(it,o,v){
 if(it.t==='key')o.rotation.set(-PI/2,it.r,0,'YXZ');
 const wide=it.t==='glight'&&UP('glight')>1;
 if(v.measured!==o||v.wide!==wide){
  // 手にある間はモデル全体が非表示。子の表示状態だけを使って測る。
  o.visible=true;o.updateMatrixWorld(true);
  const box=new THREE.Box3(),p=new THREE.Vector3();
  o.traverseVisible(m=>{
   if(!m.isMesh||m.name==='HitBox'||m.material?.visible===false)return;
   const attr=m.geometry.attributes.position;
   for(let i=0;i<attr.count;i++)box.expandByPoint(p.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld));
  });
  v.restY=box.isEmpty()?0:o.position.y-box.min.y+.002;
  v.keyShift=it.t==='key'&& !box.isEmpty()?(Math.sin(it.r)*((box.min.x+box.max.x)/2-o.position.x)+Math.cos(it.r)*((box.min.z+box.max.z)/2-o.position.z)):0;
  v.measured=o;v.wide=wide;
 }
 o.position.y+=v.restY;
 if(it.t==='key'){
  o.position.x-=Math.sin(it.r)*v.keyShift;
  o.position.z-=Math.cos(it.r)*v.keyShift;
 }
}
function returnDeskKey(it){
 const [x,y,z]=[[-10.65,1.227,-2.86],[-6.02,1.4,-2.86],[-7.02,1.4,-2.86],[-5.42,1.398,-1.92]][BOOK_STAGE-1];
 const spot=freeSpot(it,x,y,z,{x,y,z});
 // 返却スペースが埋まっていれば、その部屋のフックへ戻す。
 if(!spot){goHome(it);return}
 Object.assign(it,{x:spot[0],y:spot[2],z:spot[1],r:BOOK_STAGE===1?0:PI/2,by:null,at:null,room:null});
}
// 皿やトレーを横から狙っても一番上のものを取る。段の違う棚は別々に扱う。
function stackTop(it){
 if(!it||it.at!=='home'||it.by||(it.t!=='tray'&&it.t!=='platter'))return it;
 let top=it;
 for(const id in S.items){
  const q=S.items[id];
  if(!q.by&&q.at==='home'&&q.t===it.t&&q.x===it.x&&q.z===it.z&&q.y>top.y&&q.y-it.y<.155)top=q;
 }
 return top;
}
function cannotPlace(a){if(a===ME)note('ここには置けません。広い平面を狙ってください');return false}

// 鍵の輪の穴に照準が入っても、その奥のトレーを取らないようにする。
const keyPickGeometry=new THREE.BoxGeometry(.168,.216,.052).translate(0,-.066,0);
function attachKeyTarget(o){
 const hit=new THREE.Mesh(keyPickGeometry,HITM);
 hit.name='HitBox';o.add(hit);
}

// BOTが下のトレーを持ち出した時や、洗った順番が違う時にも隙間を残さない。
function settleStack(it){
 const home=HOME[it.id];if(!home)return;
 const slots=[],items=[];
 for(const id in HOME){
  const p=HOME[id];
  if(!id.startsWith(it.t)||p[0]!==home[0]||p[2]!==home[2]||Math.abs(p[1]-home[1])>=.155)continue;
  slots.push(p[1]);const q=S.items[id];
  if(q&&!q.by&&q.at==='home')items.push(q);
 }
 slots.sort((a,b)=>a-b);
 items.sort((a,b)=>HOME[a.id][1]-HOME[b.id][1]);
 items.forEach((q,i)=>q.y=slots[i]);
}

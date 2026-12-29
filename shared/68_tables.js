/* テーブルは木の天板とクロスを別々に描画する。配膳領域は起動時に一度だけ収集する。 */
const servingSurfaces=[];
{
 const dining=/^(?:(?:Dining|Restaurant)_Table_\d+|Dining_(?:4_\d+|Window_\d+|Long))(_.*)?$/;
 const settings=/^_(?:Plate|Fork|Knife|Spoon|Napkin|Glass)_\d+$/;
 const removed=new Set();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  const suffix=dining.exec(o.name)?.[1]||'';
  if(settings.test(suffix)){removed.add(o);return}
  if(!o.isMesh||o.userData.fx||o.userData.hide)return;
  const isDining=dining.test(o.name)&&/^(?:|_Table|_Cloth|_PlaceMat_\d+|_Runner)$/.test(suffix);
  const isRoom=/^Room\d+_(Table|Desk|Dining)(?:_Body)?$/.test(o.name);
  if(!isDining&&!isRoom)return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
  const m=o.matrixWorld.elements;
  servingSurfaces.push({box:b,across:Math.abs(m[8])>Math.abs(m[10]),layer:/^_(Cloth|Runner|PlaceMat_\d+)$/.test(suffix),isRoom});
 });
 // 以前のセーブは食器の通し番号を持つ。削除した客席の番号は空けたままにする。
 for(let n=0;n<PK.length;n++)if(removed.has(PK[n]?.o))PK[n]=null;
 for(let n=IA.length-1;n>=0;n--)if(removed.has(IA[n].o))IA.splice(n,1);
 for(const o of removed){hideO(o);o.removeFromParent()}
}

// 皿を載せる前のトレーにも、食べ終えた後のトレーにも同じ支持面を使う。
function surfaceAt(x,y,z,r=0,serving=false){
 let top=-Infinity;
 for(const {box:b,layer,isRoom} of servingSurfaces){
  if(Math.abs(y-b.max.y)>(serving?(isRoom?.095:.17):.03))continue;
  const margin=layer?r:0;
  if(x<b.min.x-margin||x>b.max.x+margin||z<b.min.z-margin||z>b.max.z+margin)continue;
  top=Math.max(top,b.max.y);
 }
 if(top===-Infinity)return y;
 return serving?top:Math.max(y,top);
}
function servedAt(tb){
 const [x,y,z,r=0]=tb;
 return [x,surfaceAt(x,y,z,.28,true),z,r];
}

// 天板を斜めから狙って脚の間に落ちたり、長い道具が下から突き出たりするのを防ぐ。
function underTables(x,y,z,range){
 const obstacles=[];
 for(const {box:b,layer} of servingSurfaces){
  if(layer||y<b.min.y-.08||y>b.max.y-.03)continue;
  if(x+range<b.min.x||x-range>b.max.x||z+range<b.min.z||z-range>b.max.z)continue;
  obstacles.push([b.min.x,b.max.x,b.min.z,b.max.z]);
 }
 return obstacles;
}

// 探索で選ばれた点の面の高さを再測定。入力値の丸め誤差や布の厚みを含める。
function supportedSpot(faces,x,y,z,r){
 let high=y;
 for(const face of faces){
  if(face[6]<=high)continue;
  if(inTri(face,x,z)||inTri(face,x+r,z)||inTri(face,x-r,z)||inTri(face,x,z+r)||inTri(face,x,z-r))high=face[6];
 }
 return [x,z,surfaceAt(x,high,z,r)];
}

// 移動中の補間値を床や棚から天板まで引きずらない。旧セーブの配膳位置も補正する。
function onSurface(it,v,y){
 const served=it.at==='table'||it.at?.startsWith?.('table:');
 if(!served&&it.at&&!it.at.startsWith?.('pass:')){v.onTop=false;return y}
 if(!v.onTop||v.px!==it.x||v.pz!==it.z||v.py!==y||v.place!==it.at){
  v.onTop=true;v.px=it.x;v.py=y;v.pz=it.z;v.place=it.at;
  v.surface=surfaceAt(it.x,y,it.z,it.t==='tray'?.28:it.t==='key'?.105:iRad(it.t),served);
  v.y=v.surface;
  if(v.x!==undefined&&Math.hypot(v.x-it.x,v.z-it.z)>.06){v.x=it.x;v.z=it.z}
 }
 return v.surface;
}

// 食卓ではトレーの長辺を卓に合わせる。番号札を避けても向かいの席には移さない。
// undefined は通常の置き方、null は食卓の近くに空きがないことを表す。
function traySpot(x,y,z,a,items,obstacles){
 const table=servingSurfaces.find(({layer,isRoom,box:b})=>!layer&&!isRoom&&Math.abs(y-b.max.y)<.03&&
  x>=b.min.x-.02&&x<=b.max.x+.02&&z>=b.min.z-.02&&z<=b.max.z+.02);
 if(!table)return;
 const {box:b,across}=table,rx=across?.164:.234,rz=across?.234:.164;
 const yaw=across?(a.x>x?PI/2:-PI/2):(a.z>z?0:PI);
 const x0=b.min.x+rx,x1=b.max.x-rx,z0=b.min.z+rz,z1=b.max.z-rz;
 if(x1<x0||z1<z0)return null;
 function tryAt(u,v){
  if(u<x0||u>x1||v<z0||v>z1||Math.hypot(u-x,v-z)>.235||Math.hypot(u-a.x,v-a.z)>2.6)return;
  if(obstacles.some(q=>u+rx>q[0]&&u-rx<q[1]&&v+rz>q[2]&&v-rz<q[3]))return;
  for(const item of items){
   if(item.t==='tray'){
    const c=Math.abs(Math.cos(item.r)),s=Math.abs(Math.sin(item.r));
    if(Math.abs(item.x-u)<rx+.232*c+.162*s&&Math.abs(item.z-v)<rz+.162*c+.232*s)return;
   }else{
    const d=item.t==='key'?.105:iRad(item.t);
    if(Math.hypot(Math.max(0,Math.abs(u-item.x)-rx),Math.max(0,Math.abs(v-item.z)-rz))<d+.005)return;
   }
  }
  if(blocked(a.x,a.y+1.2,a.z,u,y+.12,v,.02))return;
  return [u,v,surfaceAt(u,y,v,.28,true),yaw];
 }
 const cx=clamp(x,x0,x1),cz=clamp(z,z0,z1),direct=tryAt(cx,cz);
 if(direct)return direct;
 for(let j=1;j<=9;j++)for(let n=0;n<16;n++){
  const ang=n*PI/8,spot=tryAt(cx+.025*j*Math.cos(ang),cz+.025*j*Math.sin(ang));
  if(spot)return spot;
 }
 return null;
}

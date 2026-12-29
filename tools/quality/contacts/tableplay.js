const rx=/^(?:Dining_Table_\d+|Restaurant_Table_\d+|Dining_(?:4_\d+|Long|Window_\d+))_(?:Plate|Fork|Spoon|Glass|Knife|Napkin)_\d+$/;
const left=[];
root.traverse(o=>{if(rx.test(o.name)&&!o.userData.hide)left.push(o.name)});
for(const entry of [...t.PK,...t.IA])if(rx.test(entry?.o?.name))left.push(entry.o.name);
const seats=t.FSEAT_?.map(p=>[p.id,t.TB_?t.TB_(p):[p.x+Math.sin(p.yaw)*.46,t.FA_+.757,p.z+Math.cos(p.yaw)*.46,p.yaw]])||
 [-5.75,-3.45,-1.15].flatMap((x,i)=>[-1,1].map((s,k)=>[2*i+k,[x,.9,-1.75+s*.21,0]]));
const tops=[];
root.traverse(o=>{
 if(o.isMesh&&/^(?:(?:Dining|Restaurant)_Table_\d+|Dining_(?:4_\d+|Window_\d+|Long))(?:_Table|_Cloth|_PlaceMat_\d+|_Runner)?$/.test(o.name))
  tops.push(new T.Box3().setFromObject(o,true));
});
const support=(x,z,dx,dz)=>Math.max(...tops.filter(b=>x+dx>=b.min.x&&x-dx<=b.max.x&&z+dz>=b.min.z&&z-dz<=b.max.z).map(b=>b.max.y));
const tray=S.items.tray3,g=t.newGuest(),fail=[],boxes=[];
const render=it=>{
 t.itemsView(.2,ME);const obj=IV[it.id].o;obj.updateMatrixWorld(true);
 const b=new T.Box3(),p=new T.Vector3();
 obj.traverseVisible(o=>{if(!o.isMesh||o.name==='HitBox'||o.material?.visible===false)return;
  const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)b.expandByPoint(p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld));
 });return b;
};
const testBottom=(id,it,y)=>{
 const b=render(it),gap=b.min.y-y;
 if(!(gap>=-.0001&&gap<.005))fail.push([id,it.t,it.at,gap,y,it.y,it.x,it.z]);
 return b;
};
if(ME.held)t.release(ME);
let checked=0,placed=0,manualTrays=0;const protectedTables=new Set();
for(const [id,tb] of seats){
 const [x,y,z,r]=tb,base=t.servingSurfaces.filter(({box:b,isRoom})=>!isRoom&&b.min.x<=x&&x<=b.max.x&&b.min.z<=z&&z<=b.max.z);
 const side=Math.abs(Math.sin(r))>.5;
 const top=support(x,z,side?.161:.23,side?.23:.161);
 const body=base.find(q=>!q.layer)?.box;
 if(!body||!Number.isFinite(top))throw new Error('Missing table '+id);
 if(!protectedTables.has(body)){
  const mop=Object.values(S.items).find(q=>q.t==='mop')||{t:'mop'};
  const floor=body.min.y,below=t.freeSpot(mop,x,floor,z,{x:x+.7,y:floor,z});
  if(below&&body.min.x<=below[0]&&below[0]<=body.max.x&&body.min.z<=below[1]&&below[1]<=body.max.z)fail.push(['under',id,below]);
  protectedTables.add(body);
 }
 Object.assign(g,{ph:'meal',order:['toast'],got:null,inr:0,room:0,seat:id,tb,x:x+.18,y:y-.75,z,hid:0});
 Object.assign(ME,{x:x+.7,y:y-.75,z});
 cam.position.set(x+.7,y+.9,z);
 tray.d={food:{toast:3}};t.take(ME,tray);t.guestExec(g,ME);
 if(ME.held||tray.at?.slice(0,5)!=='table')throw new Error('guest service failed '+id+' '+ME.held+' '+tray.at);
 const bb=testBottom(id,tray,top);
 for(const [other,b] of boxes)if(b.intersectsBox(bb))fail.push(['tray overlap',id,other]);
 boxes.push([id,bb]);tray.d={dirty:1};testBottom(id,tray,top);checked++;
 t.goHome(tray);
 t.take(ME,tray);t.putDown(ME,x,top,z,r+1.5,true);
 if(ME.held){fail.push(['tray refused',id]);t.release(ME)}
 else{
  if(Math.hypot(tray.x-x,tray.z-z)>.09)fail.push(['tray moved',id,tray.x-x,tray.z-z]);
  const b=testBottom(id,tray,support(tray.x,tray.z,side?.161:.23,side?.23:.161));
  if(b.min.x<body.min.x||b.min.z<body.min.z||b.max.x>body.max.x||b.max.z>body.max.z)fail.push(['edge',id]);
  manualTrays++;
 }
 t.goHome(tray);
 const key=Object.values(S.items).find(q=>q.t==='key');
 t.take(ME,key);
 t.putDown(ME,x,top-.01,z,0,true);
 if(ME.held){fail.push(['refused',id]);t.release(ME)}else{testBottom(id,key,support(key.x,key.z,.105,.105));placed++}
 t.goHome(key);
 for(const type of ['plate','mugE']){
  const item=t.spawn(type,x,y,z);t.take(ME,item);
  t.putDown(ME,x,top-.01,z,.12,true);
  if(ME.held){fail.push(['refused',id,type]);t.release(ME)}
  else{const radius=t.iRad(type);testBottom(id,item,support(item.x,item.z,radius,radius));placed++}
  t.goHome(item);
 }
}
return {checked,manualTrays,placed,under:protectedTables.size,left,plates:t.PK.filter(q=>q?.t==='plate').length,surfaces:t.servingSurfaces.length,fail:fail.slice(0,8)}

const out=[];
const key=Object.values(S.items).find(i=>i.t==='key'),side=Math.sin(key.r),front=Math.cos(key.r),x=key.x+side*1.05,z=key.z+front*1.05;
put(x,groundAt(x,z,.3),z,0);look(key.x,key.y-.06,key.z);adv(.15);
const press=code=>{for(let k of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(k,{code,bubbles:true}));adv(.32)};
out.push(t.findTarget());press('KeyE');out.push(ME.held);if(!ME.held)return out;
let i=S.items.tray0,dx=i.x<-19?1:0,dz=dx?0:1.12;
const stand=()=>{put(i.x+dx,i.y>.9?i.y-.905:.3,i.z+dz,0);look(i.x,i.y,i.z);adv(.18)};
stand();
if(t.RNO(0)===201&&S.rooms.length===8){put(-19.1,.30,-12.48,0);look(-19.1,1.2,-13.6);adv(.18)}
press('KeyG');out.push([ME.held,key.x,key.y,key.z]);if(ME.held)return out;
const b=new T.Box3();IV[key.id].o.traverseVisible(o=>{if(!o.isMesh||o.name==='HitBox')return;const pos=o.geometry.attributes.position;for(let j=0;j<pos.count;j++)b.expandByPoint(new T.Vector3().fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld))});
out.push(+(b.min.y-key.y).toFixed(3));look(key.x,key.y+.018,key.z);adv(.2);out.push(t.findTarget());press('KeyE');out.push(ME.held);if(ME.held===key.id)t.goHome(t.release(ME));adv(.2);if(dx)dx=-1.02;stand();look(i.x,i.y+.015,i.z);out.push(t.findTarget());press('KeyE');out.push(ME.held);return out

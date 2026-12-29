while(ME.held){let h=t.release(ME);if(t.HOME[h.id])t.goHome(h);if(!ME.held&&ME.held2){ME.held=ME.held2;ME.held2=null}}adv(.36);t.scene.updateMatrixWorld(true);
const out=[];for(let i of Object.values(S.items)){
if(!/^(mop|detector|device|glight|platter|net|radio|seal|heater|salt|vacuum|toolbox|tray0)/.test(i.id))continue;
let B=new T.Box3().setFromObject(IV[i.id].o,true),c=B.getCenter(new T.Vector3()),n=0,other=[],last='';
for(let yaw of [0,Math.PI/2,Math.PI,-Math.PI/2,.785,-.785,2.356,-2.356]){
let x=c.x+Math.sin(yaw)*1.05,z=c.z+Math.cos(yaw)*1.05,y=groundAt(x,z,B.min.y+.01);
if(y>B.min.y+.061||y<B.min.y-2.34)continue;
Object.assign(pl,{x,y,z,vy:0,vx:0,vz:0,ground:true,cy:null});t.resolve();if(Math.hypot(pl.x-x,pl.z-z)>.21)continue;
put(pl.x,y,pl.z,yaw);look(c.x,c.y,c.z);last=t.findTarget();
if(last==='item:'+i.id||(i.id.startsWith('tray')&&last?.startsWith('item:tray'))||(i.id.startsWith('platter')&&last?.startsWith('item:platter'))){n=1;break}
other.push(last);
}
if(!n)out.push([i.id,[...new Set(other)]])
}return out

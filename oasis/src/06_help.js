/* 06 HELP — 灯り・敷物・案内板の置き方 */
/* 将来の実装用の地点。席・受け渡し・取得位置・駐車枠など */
const POINTS={seats:[],pickup:[],work:[],parking:[],path:[],cart:[],spawn:[],upgrade:[]};
const pt_=(kind,id,x,y,z,yaw=0,ex={})=>{if(XF){[x,z]=xf(x,z);yaw+=XF.ry}POINTS[kind].push({id,x,y,z,yaw,...ex});const o=new THREE.Object3D();o.name='Nav_'+id;o.position.set(x,y,z);o.rotation.y=yaw;g_nav.add(o)};
const LBX={};const boxOfZone=(k)=>LBX[k]||(()=>{const z=zones[k];return[[z.box[0][0]+.0,z.F.fy-.2,z.box[0][2]],[z.box[1][0],z.F.ce+.1,z.box[1][2]]]})();
const lampC=(id,k,x,z,o={})=>{const y=o.y||CEIL,c=o.pend?pendant(id+'_Lamp',o.pc,o.drop||.75):ceilLamp(id+'_Lamp',o.r||.2);P(c,x,y,z);return light(id,{circuit:o.cir,color:0xffdab0,intensity:6,radius:7,bounce:.07,box:boxOfZone(k),pos:v3([x,y-(o.pend?(o.drop||.75)+.05:.26),z]),glow:c.userData.glow,halo:.28,auto:()=>true,obj:c,...o})};
const sconceAt=(id,k,x,y,z,ry,cir,o={})=>{const s=sconce(id);P(s,x,y,z,ry);const n=new THREE.Vector3(Math.sin(ry),0,Math.cos(ry));light(id+'_L',{circuit:cir,color:0xffbe80,intensity:1.7,radius:3.8,bounce:.04,box:boxOfZone(k),auto:()=>true,pos:v3([x+n.x*.2,y+.16,z+n.z*.2]),glow:s.userData.glow,halo:.35,...o})};
const dayAt=(id,k,x,y,z,i,r=9,o={})=>light(id+'_Day',{color:0xffffff,sky:true,intensity:i,radius:r,bounce:.06,box:boxOfZone(k),virtual:true,pos:v3([x,y,z]),gain:()=>E.day,...o});
const spillAt=(id,src,x,y,z,o={})=>light(id+'_Spill',{color:0xffbe84,intensity:.8,radius:6,bounce:.012,virtual:true,pos:v3([x,y,z]),gain:()=>lightById[src].level*.95,...o});
const fluo=(id,k,x,z,cir,o={})=>{const c=G(id+'_Lamp'),q=new B();q.box('satin',0xe0d8c2,[1.25,.05,.16],[0,-.025,0],{ch:.008});c.add(q.build(id+'_Case',{cast:false}));const m=emi(id,0xfff0d0);m.userData.dark=.13;for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1.16,8),m);t.rotation.z=PI/2;t.position.set(0,-.065,s*.045);t.castShadow=false;c.add(t)}P(c,x,CEIL,z,o.ry||0);return light(id,{circuit:cir,color:0xffeccc,intensity:6.4,radius:7.5,bounce:.09,box:boxOfZone(k),auto:()=>true,pos:v3([x,CEIL-.24,z]),glow:[m],halo:.25,obj:c,...o})};
const rug=(id,x,z,w,d,c,c2,ry=0)=>{const q=new B();q.box('runner',c,[w,.014,d],[0,.007,0],{ch:.004,j:0});for(const [i,cc_] of[[.1,c2],[.2,0x3a1a14]])for(const s of[-1,1])q.box('fabric',cc_,[w-i*2,.0155,.035],[0,.008,s*(d/2-i)],{ch:0}).box('fabric',cc_,[.035,.0155,d-i*2],[s*(w/2-i),.008,0],{ch:0});P(q.build(id,{cast:false}),x,FY,z,ry)};


const P_at=(o,x,y,z,ry=0)=>{if(XF){[x,z]=xf(x,z);ry+=XF.ry}return at(o,x,y,z,ry)};
/* ---------- 山荘(ランク2)から引き継ぐ部屋の組み立て。withT で場所と向きを変えて置く ---------- */

const seatAt=(o,x,z,tx,tz,y=FY)=>P(o,x,y,z,Math.atan2(tx-x,tz-z));/* 相手(tx,tz)の方を向けて置く */
const swt=(id,ids,x,z,ry,lab)=>P(wallSwitch(id,ids,lab),x,FY+1.15,z,ry);
const exitS=id=>plateSign(id,'非常口  EXIT',.5,.15,'#1f6a42','#e9ffe9');
const WFX=[];
/* 固定の番号を持つ設備。floor=階 op=操作する位置 usable=使える状態 slots=従業員が立てる位置 */
const PLACES={};
const place=(id,label,k,x,z,yaw,o={})=>{if(XF){[x,z]=xf(x,z);yaw+=XF.ry}const F=zones[k].F;PLACES[id]={id,label,zone:k,floor:F.id,op:{x,y:F.fy,z,yaw},usable:true,occupied:null,...o};pt_0('work',id,x,F.fy,z,yaw);return PLACES[id]};
const pt_0=(kind,id,x,y,z,yaw)=>{POINTS[kind].push({id,x,y,z,yaw});const o=new THREE.Object3D();o.name='Nav_'+id;o.position.set(x,y,z);o.rotation.y=yaw;g_nav.add(o)};
/* 物を1つだけ置ける枠(棚・トレー・フック)。同じ枠に2つは置けない */
const HOLD=[];
const hold=(id,parent,x,y,z,o={})=>{const h={id,parent,p:new THREE.Vector3(x,y,z),ry:o.ry||0,kind:o.kind||null,by:null,label:o.label||''};HOLD.push(h);return h};
/* 将来の仕組みのための入り口(いまは中身を持たない) */
const NEXT={monsterSpots:[],seventhFloor:{exists:false,offset:[400,0,0],enter:null},routes:{},dumbwaiter:null,chutes:[]};
const spot=(kind,k,x,z,y)=>NEXT.monsterSpots.push({kind,zone:k,x,y:y??zones[k].F.fy,z});
/* 天井の明かり(部屋の幅に合わせて並べる) */
const lampsIn=(k,cir,L,o={})=>L.forEach(([x,z],i)=>{lampC(k+'_L'+(i+1),k,x,z,{cir,...o});if(!i&&!zones[k].hero)zones[k].hero=k+'_L1'});
const fluosIn=(k,cir,L,o={})=>L.forEach(([x,z],i)=>{fluo(k+'_L'+(i+1),k,x,z,cir,o);if(!i&&!zones[k].hero)zones[k].hero=k+'_L1'});
/* 大きな階の表示と案内 */
const hexs=c=>'#'+c.toString(16).padStart(6,'0');
const wallSign=(id,lines,w,h,bg='#24201c',fg='#f0dca8',px=512)=>textPlane(id,w,h,(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);q.strokeStyle='#c9a24e';q.lineWidth=W*.008;q.strokeRect(W*.015,W*.015,W*.97,H-W*.03);q.fillStyle=fg;q.textBaseline='middle';const n=lines.length;lines.forEach((l,i)=>{const y=H*(i+.5)/n*.92+H*.04;q.font=`700 ${H/n*.52}px 'Zen Kaku Gothic New',sans-serif`;q.textAlign=Array.isArray(l)?'left':'center';if(Array.isArray(l)){q.fillText(l[0],W*.06,y,W*.2);q.fillText(l[1],W*.27,y,W*.68)}else q.fillText(l,W/2,y,W*.9)})},px);
/* 押して動かせる台車 */
const CARTS=[],g_cart=G('Carts');root.add(g_cart);
const cartAt=(g,label,x,y,z,ry,w,d,h)=>{g.traverse(o=>o.userData.dyn=true);at(g,x,y,z,ry);g_cart.add(g);const c={g,label,w,d,h};CARTS.push(c);act(g,()=>label+'を押す',()=>CART.grab(c));return c};
const HELI={x:10.35,z:-4.2,r:4.25};

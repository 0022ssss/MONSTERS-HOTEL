/* ============================================================
   04 BUILDING — 建物モジュール(壁・扉・窓・屋根・各部屋)
   ============================================================ */
const PAL={cream:0xe9dbb8,creamDk:0xb9a77f,trim:0x6b4a32,roof:0x36513f,wood:0x8a6a4a,slab:0xb7b1a4,ceil:0xf1ead8,base:0x7a5638,iron:0x8b8378};
/* 壁。ax:'x'|'z' 方向に a0→a1、厚み c0→c1。ops=[{a0,a1,y0,y1}] が開口。
   P=+側の仕上げ N=-側の仕上げ {m,c,low:{m,c,h},weather} / null で面を省略 */
function wall(b,ax,a0,a1,c0,c1,y0,y1,ops,P,N,{ox=0,rev={m:'wood',c:PAL.trim},col:hit=true}={}){
 ops=(ops||[]).slice().sort((p,q)=>p.a0-q.a0);
 const pt=(a,y,c)=>ax==='x'?[a,y,c]:[c,y,a];
 const q=(mat,c,A,Bq,C,D,n,o)=>{const u=[Bq[0]-A[0],Bq[1]-A[1],Bq[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];const cr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const d=cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2];d>0?b.quad(mat,c,A,Bq,C,D,o):b.quad(mat,c,D,C,Bq,A,o)};
 const nP=ax==='x'?[0,0,1]:[1,0,0],nN=nP.map(x=>-x);
 const cols=[];let cur=a0;for(const o of ops){if(o.a0>cur)cols.push([cur,o.a0,null]);cols.push([o.a0,o.a1,o]);cur=o.a1}if(cur<a1)cols.push([cur,a1,null]);
 const side=(S,c,n,p,r,ya,yb)=>{if(!S)return;const cuts=[ya];const h=[];if(S.low)h.push(S.low.h);if(S.weather)h.push(y0+.7);for(const k of h)if(k>ya&&k<yb)cuts.push(k);cuts.push(yb);cuts.sort((x,y)=>x-y);
  for(let i=0;i<cuts.length-1;i++){const lo=cuts[i],hi=cuts[i+1],L=S.low&&hi<=S.low.h+1e-4?S.low:S;const base=col(L.c);const o={grain:L.m==='wood'?1:0};if(S.weather){const C=base;o.smoothCol=(x,y)=>C.clone().multiplyScalar(lerp(.66,1,sstep(0,.7,y-y0)))}
   q(L.m,base,pt(p,lo,c),pt(r,lo,c),pt(r,hi,c),pt(p,hi,c),n,o)}};
 for(const [p,r,o] of cols){const rs=o?[[y0,o.y0],[o.y1,y1]].filter(z=>z[1]-z[0]>.001):[[y0,y1]];
  for(const [ya,yb] of rs){side(P,c1,nP,p,r,ya,yb);side(N,c0,nN,p,r,ya,yb);
   if(hit){const A=pt(p,0,c0),Bq=pt(r,0,c1);addCol(A[0]+ox,Bq[0]+ox,ya,yb,A[2],Bq[2],'wall')}}
  if(o&&rev){const R=(A,Bq,C,D,n)=>q(rev.m,rev.c,A,Bq,C,D,n);const da=ax==='x'?[1,0,0]:[0,0,1];
   R(pt(p,o.y0,c0),pt(p,o.y0,c1),pt(p,o.y1,c1),pt(p,o.y1,c0),da);R(pt(r,o.y0,c0),pt(r,o.y0,c1),pt(r,o.y1,c1),pt(r,o.y1,c0),da.map(x=>-x));
   R(pt(p,o.y1,c0),pt(r,o.y1,c0),pt(r,o.y1,c1),pt(p,o.y1,c1),[0,-1,0]);if(o.y0>y0+.01)R(pt(p,o.y0,c0),pt(r,o.y0,c0),pt(r,o.y0,c1),pt(p,o.y0,c1),[0,1,0])}}
 /* 巾木と廻り縁。側ごとに trim:{base,h,crown,rail} */
 for(const [S,c,s] of[[P,c1,1],[N,c0,-1]])if(S&&S.trim){const T=S.trim,put=(p,r,y,h,d,cl,m='wood')=>{const L=r-p;if(L<.02)return;ax==='x'?b.box(m,cl,[L,h,d],[(p+r)/2,y,c+s*d/2],{ch:.004}):b.box(m,cl,[d,h,L],[c+s*d/2,y,(p+r)/2],{ch:.004})};
  const run=(ylo,yhi,fn)=>{let s0=a0;for(const o of ops)if(o.y0<yhi&&o.y1>ylo){fn(s0,o.a0-(o.pad??.07));s0=o.a1+(o.pad??.07)}fn(s0,a1)};
  if(T.base!==undefined)run(FY,FY+.1,(p,r)=>put(p,r,FY+.05,.1,.016,T.base));
  if(T.rail)run(S.low.h-.02,S.low.h+.02,(p,r)=>put(p,r,S.low.h,.05,.02,T.base));
  if(T.crown!==undefined)put(a0,a1,CEIL-.025,.05,.03,T.crown)}
}
/* 床・天井 */
const floorQ=(b,m,c,x0,x1,z0,z1,y=FY)=>b.quad(m,c,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]);
const ceilQ=(b,c,x0,x1,z0,z1)=>b.quad('plaster',c,[x0,CEIL,z0],[x1,CEIL,z0],[x1,CEIL,z1],[x0,CEIL,z1]);
/* 隅の陰り(軽量AO) */
const aoMat=(()=>{const c=document.createElement('canvas');c.width=64;c.height=4;const g=c.getContext('2d');const q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'rgba(40,22,10,.34)');q.addColorStop(.25,'rgba(40,22,10,.2)');q.addColorStop(.6,'rgba(40,22,10,.07)');q.addColorStop(1,'rgba(40,22,10,0)');g.fillStyle=q;g.fillRect(0,0,64,4);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({name:'FX_AO',map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide,fog:false})})();
class AO{constructor(){this.p=[];this.u=[]}
 q(a,b,c,d){this.p.push(...a,...b,...c,...a,...c,...d);this.u.push(0,0,1,0,1,1,0,0,1,1,0,1)}
 room(x0,x1,z0,z1,w=.42){const f=FY+.005,t=CEIL-.004,e=.004;for(const y of[f,t]){this.q([x0,y,z0],[x0+w,y,z0],[x0+w,y,z1],[x0,y,z1]);this.q([x1,y,z0],[x1-w,y,z0],[x1-w,y,z1],[x1,y,z1]);this.q([x0,y,z0],[x0,y,z0+w],[x1,y,z0+w],[x1,y,z0]);this.q([x0,y,z1],[x0,y,z1-w],[x1,y,z1-w],[x1,y,z1])}
  for(const [x,s] of[[x0,1],[x1,-1]])for(const [z,r] of[[z0,1],[z1,-1]]){this.q([x+s*e,FY,z+r*e*.8],[x+s*e,FY,z+r*.24],[x+s*e,CEIL,z+r*.24],[x+s*e,CEIL,z+r*e*.8]);this.q([x+s*e,FY,z+r*e],[x+s*.24,FY,z+r*e],[x+s*.24,CEIL,z+r*e],[x+s*e,CEIL,z+r*e])}return this}
 build(n){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));const m=new THREE.Mesh(g,aoMat);m.name=n;m.userData.fx=true;m.renderOrder=1;return m}}

/* ---------- 扉ユニット ---------- */
function doorUnit(id,{w=.95,h=2.1,t=.2,c=0x7a2f2a,style='panel',num,left=true,inward=true,frame=PAL.trim,label='扉',glassH=0,sign,pair=0}={}){
 const g=G(id),b=new B();
 for(const s of[-1,1])if(s!==pair)b.box('wood',frame,[.035,h,t+.01],[s*(w/2-.0175),h/2,0],{ch:.004});b.box('wood',frame,[w,.035,t+.01],[0,h-.0175,0],{ch:.004});
 for(const z of[-1,1]){for(const s of[-1,1])if(s!==pair)b.box('wood',frame,[.085,h+.07,.022],[s*(w/2+.03),h/2+.02,z*(t/2+.008)],{ch:.006,wear:.3});b.box('wood',frame,[w+(pair?.08:.16),.095,.026],[-pair*.04,h+.045,z*(t/2+.009)],{ch:.006,wear:.3})}
 b.box('metal',0x8d877a,[w-.07,.012,t+.04],[0,.006,0],{ch:.004});/* 戸当たり:扉と枠のすき間をふさぐ */{const z0=(inward?-t/2+.03:t/2-.03)+(inward?1:-1)*.03;for(const s of[-1,1])if(s!==pair)b.box('wood',frame,[.036,h-.03,.014],[s*(w/2-.05),h/2,z0],{ch:.003});b.box('wood',frame,[w-.07,.036,.014],[0,h-.05,z0],{ch:.003}).box('metal',0x8d877a,[w-.07,.026,.014],[0,.013,z0],{ch:.002});if(pair)b.box('wood',frame,[.001,.001,.001],[0,.01,0],{ch:0})}
 g.add(b.build(id+'_Frame'));
 const k=new B(),lw=w-(pair?.044:.078),lh=h-.055,s=left?1:-1,cx=s*lw/2;k.push(cx,lh/2+.014,0);
 if(glassH){const by=lh/2-.1-glassH/2;for(const e of[-1,1])k.box('wood',c,[.1,lh,.042],[e*(lw/2-.05),0,0],{ch:.006,wear:.3});k.box('wood',c,[lw-.2,.1,.042],[0,lh/2-.05,0],{ch:.004});const bot=lh-.1-glassH;k.box('wood',c,[lw-.2,bot,.042],[0,-lh/2+bot/2,0],{ch:.004});for(const z of[-1,1])k.box('wood',c,[lw-.3,bot-.2,.012],[0,-lh/2+bot/2,z*.024],{ch:.01,wear:.35});k.box('wood',c,[.02,glassH,.03],[0,by,0]);k.box('wood',c,[lw-.2,.02,.03],[0,by,0])}
 else{k.box(style==='steel'?'satin':'wood',c,[lw,lh,.042],[0,0,0],{ch:.006,wear:.35});if(style==='panel'){for(const z of[-1,1])for(const [y,hh] of[[lh*.27,lh*.36],[-lh*.24,lh*.4]])for(const e of[-1,1]){k.box('wood',c,[lw/2-.13,hh,.012],[e*(lw/4-.01),y,z*.023],{ch:.012,wear:.45,j:.06})}}else{for(const z of[-1,1]){for(let i=0;i<5;i++)k.box('matte',0x2a2622,[lw*.5,.012,.004],[0,-lh*.3+i*.035,z*.0225],{ch:0})}}}
 if(pair>0)k.box('wood',c,[.05,lh,.012],[s*lw/2,0,.027],{ch:.004,wear:.3});
 k.box('metal',0x9c8c62,[lw-.06,.09,.003],[0,-lh/2+.065,.0225],{ch:.001});
 const kx=s*(lw/2-.065);for(const z of[-1,1]){k.cyl('metal',0xb08d4c,.028,.028,.008,[kx,-.06,z*.025],{seg:14,r:[PI/2]}).cyl('metal',0xb08d4c,.01,.01,.04,[kx,-.06,z*.045],{seg:8,r:[PI/2]}).sph('metal',0xc49f58,.03,[kx,-.06,z*.075],[1,1,.72],12,8);k.cyl('metal',0xb08d4c,.018,.018,.012,[kx,.09,z*.026],{seg:12,r:[PI/2]})}
 for(const y of[-lh*.38,0,lh*.38])k.cyl('metal',0x8d7a4c,.009,.009,.1,[-s*(lw/2+.004),y,(inward?-1:1)*.02],{seg:8});
 if(num){k.cyl('metal',0xb08d4c,.009,.009,.05,[0,lh*.21,0],{seg:8,r:[PI/2]})}
 /* 札の裏板:扉の彫りや桟の上で浮かないように */const pl2=(y,w_,h_)=>k.box('metal',0xa8863c,[w_,h_,.014],[0,y-(lh/2+.014),.0235],{ch:.003});if(num)pl2(lh*.86,.236,.136);if(sign)pl2(lh*.8,.356,.116);
 k.pop();const leaf=k.build(id+'_Leaf');
 if(num){const p=textPlane(id+'_Number',.22,.12,(q,W,H)=>{q.fillStyle='#d8b667';q.fillRect(0,0,W,H);q.strokeStyle='#5a3b1c';q.lineWidth=5;q.strokeRect(6,6,W-12,H-12);q.fillStyle='#2f1a10';q.font=`700 ${H*.72}px Georgia,serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(num,W/2,H*.54)});p.position.set(cx,lh*.86,.0315);leaf.add(p)}
 if(sign){const p=textPlane(id+'_Sign',.34,.1,(q,W,H)=>{q.fillStyle=sign[1]||'#e9dfc4';q.fillRect(0,0,W,H);q.fillStyle=sign[2]||'#3a2a1c';q.font=`700 ${H*.55}px Arial,sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(sign[0],W/2,H*.54,W*.9)});p.position.set(cx,lh*.8,.0315);leaf.add(p)}
 if(glassH){const gm=new THREE.Mesh(new THREE.BoxGeometry(lw-.2,glassH,.008),M.glass);gm.name=id+'_Glass';gm.position.set(cx,lh-.1-glassH/2+.014,0);gm.userData.nocast=true;leaf.add(gm)}
 leaf.position.set(-s*(w/2-.039),0,inward?-t/2+.03:t/2-.03);
 hinge(leaf,label,s*(inward?1:-1)*PI/2*.985,{col:true});leaf.userData.item={kind:'door',label,hp:150,maxHp:150,state:'ok',locked:false};g.add(leaf);g.userData.leaf=leaf;return g}

/* ---------- 引き違い窓 ---------- */
function windowUnit(id,{w=1.8,h=1.25,t=.2,frame=PAL.trim,sash=0xe8dfc8,inside=true,frost=false,slideable=true}={}){
 const g=G(id),b=new B();for(const s of[-1,1])b.box('wood',frame,[.03,h,t+.01],[s*(w/2-.015),h/2,0]);b.box('wood',frame,[w,.03,t+.01],[0,h-.015,0]).box('wood',frame,[w,.03,t+.01],[0,.015,0]);
 for(const z of inside?[-1,1]:[1]){for(const s of[-1,1])b.box('wood',frame,[.09,h+.1,.024],[s*(w/2+.035),h/2,z*(t/2+.01)],{ch:.007,wear:.35});b.box('wood',frame,[w+.18,.1,.03],[0,h+.045,z*(t/2+.012)],{ch:.007,wear:.35});b.box('wood',frame,[w+.24,.04,z>0?.1:.13],[0,-.012,z*(t/2+(z>0?.045:.06))],{ch:.01,wear:.45});b.box('wood',frame,[w+.12,.07,.02],[0,-.062,z*(t/2+.01)],{ch:.005})}
 g.add(b.build(id+'_Frame'));const sw=w/2+.01,sh=h-.06;
 for(const s of[-1,1]){const k=new B();for(const e of[-1,1])k.box('wood',sash,[.042,sh,.028],[e*(sw/2-.021),sh/2,0],{ch:.005,wear:.25}).box('wood',sash,[sw-.002,.0444,.0262],[0,sh/2+e*(sh/2-.0225),0],{ch:.005,wear:.25});if(!frost)k.box('wood',sash,[sw-.08,.018,.018],[0,sh*.62,0],{ch:.003});k.box('metal',0x9a917c,[.012,.08,.012],[-s*(sw/2-.02),sh*.5,-.018],{ch:.003});const o=k.build(id+'_Sash_'+(s<0?'L':'R'));
  const gm=new THREE.Mesh(new THREE.BoxGeometry(sw-.08,sh-.08,.005),frost?M.frost:M.glass);gm.name=o.name+'_Glass';gm.position.y=sh/2;gm.userData.nocast=true;o.add(gm);o.position.set(s*(w/4-.012),.03,s*.018);if(slideable&&s>0)slide(o,'窓','x',-(w/2-.06),'window');o.userData.item={kind:'window',label:'窓',hp:40,maxHp:40,state:'ok'};g.add(o)}
 return g}
M.frost=patch(new THREE.MeshStandardMaterial({name:'M_frost',color:0xd9e2dc,roughness:.6,transparent:true,opacity:.78}));
/* カーテン(左右独立・開閉可) */
function curtains(id,w,h,c,open=.32){const g=G(id),b=new B();b.rod('metal',0xb08d4c,[-w/2-.12,0,0],[w/2+.12,0,0],.012).sph('metal',0xb08d4c,.024,[-w/2-.13,0,0],[1,1,1],8,6).sph('metal',0xb08d4c,.024,[w/2+.13,0,0],[1,1,1],8,6);for(const x of[-w/2-.05,w/2+.05])b.box('metal',0xb08d4c,[.015,.015,.09],[x,0,.045],{ch:.003});g.add(b.build(id+'_Rod',{cast:false}));g.userData.open=open>.9?0:1;
 const P=[];for(const s of[-1,1]){const m=cloth(id+(s<0?'_L':'_R'),c,w/2+.1,h,7,.03);if(s>0){m.geometry.scale(-1,1,1);const ix=m.geometry.attributes.position.array;for(const nme of['position','normal','uv','color']){const a=m.geometry.attributes[nme],n=a.itemSize;for(let i=0;i<a.count;i+=3)for(let k=0;k<n;k++){const q=a.array[(i+1)*n+k];a.array[(i+1)*n+k]=a.array[(i+2)*n+k];a.array[(i+2)*n+k]=q}}}
  m.position.set(s*(w/2+.1),-.01,0);m.scale.x=open;P.push(m);g.add(m);act(m,()=>g.userData.open?'カーテンを閉める':'カーテンを開ける',()=>{const o=g.userData.open=g.userData.open?0:1;const a=P[0].scale.x,bb=o?.32:1;sfx('cloth',m);tween(.6,k=>{P.forEach(q=>q.scale.x=lerp(a,bb,sstep(0,1,k)));shadowDirty=true})})}
 g.userData.k=()=>1-(P[0].scale.x-.32)/.68;return g}

/* 外灯(ランタン型) */
function wallLantern(id){const g=G(id),b=new B(),c=0x2c2a26;b.box('metal',c,[.1,.2,.02],[0,0,.01],{ch:.006}).pipe('metal',c,[[0,.05,.02],[0,.11,.09],[0,.09,.15]],.01,6).cyl('metal',c,.03,.095,.07,[0,.05,.15],{seg:6}).cyl('metal',c,.05,.045,.02,[0,-.17,.15],{seg:6});for(let i=0;i<6;i++){const a=i*PI/3;b.rod('metal',c,[Math.sin(a)*.07,.02,.15+Math.cos(a)*.07],[Math.sin(a)*.045,-.17,.15+Math.cos(a)*.045],.005,5)}g.add(b.build(id+'_Body',{cast:false}));const m=emi(id,0xffd08a);m.userData.dark=.13;const o=new THREE.Mesh(new THREE.CylinderGeometry(.062,.04,.17,6),m);o.name=id+'_Bulb';o.position.set(0,-.075,.15);o.castShadow=false;g.add(o);g.userData.glow=[m];return g}
/* 天井灯 */
function ceilLamp(id,r=.19){const g=G(id),b=new B();b.cyl('metal',0xa98a4a,r+.015,r+.015,.03,[0,-.015,0],{seg:20}).cyl('metal',0xa98a4a,.018,.018,.03,[0,-.135,0],{seg:8});g.add(b.build(id+'_Base',{cast:false}));const m=emi(id,0xffdca6);m.userData.dark=.13;const s=new THREE.SphereGeometry(r,18,8,0,2*PI,PI/2,PI/2);s.scale(1,.55,1);const o=new THREE.Mesh(s,m);o.name=id+'_Globe';o.position.y=-.03;o.castShadow=false;g.add(o);g.userData.glow=[m];return g}
function pendant(id,c=0x2f5a4c,drop=.75){const g=G(id),b=new B();b.cyl('metal',0x3a332a,.05,.05,.025,[0,-.0125,0],{seg:12}).rod('matte',0x2a2420,[0,0,0],[0,-drop+.13,0],.005,5).lathe('satin',c,[[.02,.15],[.035,.13],[.05,.1],[.17,.015],[.175,0],[.168,0],[.05,.085]],[0,-drop,0],18);g.add(b.build(id+'_Shade',{cast:false}));const m=emi(id,0xffd28e);const o=new THREE.Mesh(new THREE.SphereGeometry(.042,10,8),m);o.name=id+'_Bulb';o.position.y=-drop+.035;g.add(o);g.userData.glow=[m];return g}


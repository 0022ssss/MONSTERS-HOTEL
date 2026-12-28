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
  for(const [x,s] of[[x0,1],[x1,-1]])for(const [z,r] of[[z0,1],[z1,-1]]){this.q([x+s*e,FY,z],[x+s*e,FY,z+r*.24],[x+s*e,CEIL,z+r*.24],[x+s*e,CEIL,z]);this.q([x,FY,z+r*e],[x+s*.24,FY,z+r*e],[x+s*.24,CEIL,z+r*e],[x,CEIL,z+r*e])}return this}
 build(n){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));const m=new THREE.Mesh(g,aoMat);m.name=n;m.userData.fx=true;m.renderOrder=1;return m}}

/* ---------- 扉ユニット ---------- */
function doorUnit(id,{w=.95,h=2.1,t=.2,c=0x7a2f2a,style='panel',num,left=true,inward=true,frame=PAL.trim,label='扉',glassH=0,sign,pair=0}={}){
 const g=G(id),b=new B();
 for(const s of[-1,1])if(s!==pair)b.box('wood',frame,[.035,h,t+.01],[s*(w/2-.0175),h/2,0],{ch:.004});b.box('wood',frame,[w,.035,t+.01],[0,h-.0175,0],{ch:.004});
 for(const z of[-1,1]){for(const s of[-1,1])if(s!==pair)b.box('wood',frame,[.085,h+.07,.022],[s*(w/2+.03),h/2+.02,z*(t/2+.008)],{ch:.006,wear:.3});b.box('wood',frame,[w+(pair?.08:.16),.095,.026],[-pair*.04,h+.045,z*(t/2+.009)],{ch:.006,wear:.3})}
 b.box('metal',0x8d877a,[w-.07,.012,t+.04],[0,.006,0],{ch:.004});/* 戸当たり:扉と枠のすき間をふさぐ */{const z0=(inward?-t/2+.03:t/2-.03)+(inward?1:-1)*.03;for(const s of[-1,1])if(s!==pair)b.box('wood',frame,[.036,h-.03,.014],[s*(w/2-.05),h/2,z0],{ch:.003});b.box('wood',frame,[w-.07,.036,.014],[0,h-.05,z0],{ch:.003}).box('metal',0x8d877a,[w-.07,.026,.014],[0,.013,z0],{ch:.002})}
 g.add(b.build(id+'_Frame'));
 const k=new B(),lw=w-(pair?.044:.078),lh=h-.055,s=left?1:-1,cx=s*lw/2;k.push(cx,lh/2+.014,0);
 if(glassH){const by=lh/2-.1-glassH/2;for(const e of[-1,1])k.box('wood',c,[.1,lh,.042],[e*(lw/2-.05),0,0],{ch:.006,wear:.3});k.box('wood',c,[lw-.2,.1,.042],[0,lh/2-.05,0],{ch:.004});const bot=lh-.1-glassH;k.box('wood',c,[lw-.2,bot,.042],[0,-lh/2+bot/2,0],{ch:.004});for(const z of[-1,1])k.box('wood',c,[lw-.3,bot-.2,.012],[0,-lh/2+bot/2,z*.024],{ch:.01,wear:.35});k.box('wood',c,[.02,glassH,.03],[0,by,0]);k.box('wood',c,[lw-.2,.02,.03],[0,by,0])}
 else{k.box(style==='steel'?'satin':'wood',c,[lw,lh,.042],[0,0,0],{ch:.006,wear:.35});if(style==='panel'){for(const z of[-1,1])for(const [y,hh] of[[lh*.27,lh*.36],[-lh*.24,lh*.4]])for(const e of[-1,1]){k.box('wood',c,[lw/2-.13,hh,.012],[e*(lw/4-.01),y,z*.023],{ch:.012,wear:.45,j:.06})}}else{for(const z of[-1,1]){for(let i=0;i<5;i++)k.box('matte',0x2a2622,[lw*.5,.012,.004],[0,-lh*.3+i*.035,z*.0225],{ch:0})}}}
 if(pair>0)k.box('wood',c,[.05,lh,.012],[s*lw/2,0,.027],{ch:.004,wear:.3});
 k.box('metal',0x9c8c62,[lw-.06,.09,.003],[0,-lh/2+.065,.0225],{ch:.001});
 const kx=s*(lw/2-.065);for(const z of[-1,1]){k.cyl('metal',0xb08d4c,.028,.028,.008,[kx,-.06,z*.025],{seg:14,r:[PI/2]}).cyl('metal',0xb08d4c,.01,.01,.04,[kx,-.06,z*.045],{seg:8,r:[PI/2]}).sph('metal',0xc49f58,.03,[kx,-.06,z*.075],[1,1,.72],12,8);k.cyl('metal',0xb08d4c,.018,.018,.012,[kx,.09,z*.026],{seg:12,r:[PI/2]})}
 for(const y of[-lh*.38,0,lh*.38])k.cyl('metal',0x8d7a4c,.009,.009,.1,[-s*(lw/2+.004),y,(inward?-1:1)*.02],{seg:8});
 if(num){k.cyl('metal',0xb08d4c,.009,.009,.05,[0,lh*.21,0],{seg:8,r:[PI/2]})}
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

/* ---------- 屋根モジュール ---------- */
const RA=Math.atan(.28);
function roofSeg(id,x0,x1,{gutter=true}={}){const b=new B(),L=x1-x0,cx=(x0+x1)/2,c=PAL.roof;
 const slab=(z0,z1,s)=>{const zc=(z0+z1)/2,len=(z1-z0)/Math.cos(RA);b.box('shingle',c,[L,.09,len],[cx,roofY(zc)+.105,zc],{r:[s*RA],ch:0,j:0});b.box('woodraw',0x9a7a55,[L,.045,len-.02],[cx,roofY(zc)+.035,zc],{r:[s*RA],ch:0,grain:0,j:0})};
 slab(-4.2,2.65,1);slab(-9.05,-4.2,-1);
 b.box('shingle',c,[L,.035,.34],[cx,4.545,-4.06],{r:[RA],ch:0,j:.0}).box('shingle',c,[L,.035,.34],[cx,4.545,-4.34],{r:[-RA],ch:0,j:0});
 b.box('wood',PAL.trim,[L,.19,.035],[cx,roofY(2.65)+.05,2.665],{ch:.005,wear:.3}).box('wood',PAL.trim,[L,.19,.035],[cx,roofY(-9.05)+.05,-9.065],{ch:.005,wear:.3});
 const n=Math.round(L/.9);for(let i=0;i<n;i++){const x=x0+(i+.5)*L/n;b.box('woodraw',0x86674a,[.055,.1,2.66/Math.cos(RA)],[x,roofY(1.32)-.035,1.32],{r:[RA],ch:.006});b.box('woodraw',0x86674a,[.055,.1,.66],[x,roofY(-8.72)-.035,-8.72],{r:[-RA],ch:.006})}
 if(gutter){const gy=roofY(2.65)+.04;b.box('rust',PAL.iron,[L,.012,.11],[cx,gy-.07,2.74],{ch:0}).box('rust',PAL.iron,[L,.1,.01],[cx,gy-.025,2.79],{ch:0}).box('rust',PAL.iron,[L,.1,.01],[cx,gy-.025,2.69],{ch:0})}
 const ry=roofY(-9.05)+.04;b.box('rust',PAL.iron,[L,.012,.11],[cx,ry-.07,-9.14],{ch:0}).box('rust',PAL.iron,[L,.1,.01],[cx,ry-.025,-9.19],{ch:0}).box('rust',PAL.iron,[L,.1,.01],[cx,ry-.025,-9.09],{ch:0});
 return b.build(id)}
const downspout=(b,x,z,gy,wallZ)=>{const s=Math.sign(z-wallZ)||1;b.pipe('rust',PAL.iron,[[x,gy-.06,z],[x,gy-.16,z],[x,gy-.32,wallZ+s*.06],[x,.18,wallZ+s*.06],[x,.09,wallZ+s*.22]],.032,8);for(const y of[.6,1.5])b.torus('rust',PAL.iron,.038,.008,[x,y,wallZ+s*.06],[PI/2],2*PI,8)};
const post=(b,x,z,h,y0=FY)=>{b.box('wood',PAL.wood,[.115,h-y0,.115],[x,(h+y0)/2,z],{ch:.012,wear:.45,grain:1});b.box('concrete',PAL.slab,[.2,.12,.2],[x,y0+.06,z],{ch:.015});b.box('wood',PAL.wood,[.17,.05,.17],[x,h-.025,z],{ch:.01,wear:.4});for(const s of[-1,1])b.box('wood',PAL.wood,[.05,.42,.05],[x+s*.17,h-.17,z],{r:[0,0,s*-.78],ch:.006,wear:.4})};
function railing(b,x0,x1,z,ox){const L=x1-x0,c=0x6f6a5e,y=FY;b.box('rust',c,[L,.04,.05],[(x0+x1)/2,y+.92,z],{ch:.01,wear:.4}).box('rust',c,[L,.025,.025],[(x0+x1)/2,y+.12,z],{ch:.004});for(const x of[x0+.02,x1-.02])b.box('rust',c,[.04,.94,.04],[x,y+.47,z],{ch:.006}).box('rust',c,[.11,.012,.11],[x,y+.006,z],{ch:.003});const n=Math.round(L/.14);for(let i=1;i<n;i++)b.box('rust',c,[.014,.8,.014],[x0+i*L/n,y+.52,z],{ch:0});addCol(x0+ox,x1+ox,y,y+.95,z-.04,z+.04,'rail')}
const beamY=2.35;
/* 外灯(ランタン型) */
function wallLantern(id){const g=G(id),b=new B(),c=0x2c2a26;b.box('metal',c,[.1,.2,.02],[0,0,.01],{ch:.006}).pipe('metal',c,[[0,.05,.02],[0,.11,.09],[0,.09,.15]],.01,6).cyl('metal',c,.03,.095,.07,[0,.05,.15],{seg:6}).cyl('metal',c,.05,.045,.02,[0,-.17,.15],{seg:6});for(let i=0;i<6;i++){const a=i*PI/3;b.rod('metal',c,[Math.sin(a)*.07,.02,.15+Math.cos(a)*.07],[Math.sin(a)*.045,-.17,.15+Math.cos(a)*.045],.005,5)}g.add(b.build(id+'_Body',{cast:false}));const m=emi(id,0xffd08a);m.userData.dark=.13;const o=new THREE.Mesh(new THREE.CylinderGeometry(.062,.04,.17,6),m);o.name=id+'_Bulb';o.position.set(0,-.075,.15);o.castShadow=false;g.add(o);g.userData.glow=[m];return g}
/* 天井灯 */
function ceilLamp(id,r=.19){const g=G(id),b=new B();b.cyl('metal',0xa98a4a,r+.015,r+.015,.03,[0,-.015,0],{seg:20}).cyl('metal',0xa98a4a,.018,.018,.03,[0,-.135,0],{seg:8});g.add(b.build(id+'_Base',{cast:false}));const m=emi(id,0xffdca6);m.userData.dark=.13;const s=new THREE.SphereGeometry(r,18,8,0,2*PI,PI/2,PI/2);s.scale(1,.55,1);const o=new THREE.Mesh(s,m);o.name=id+'_Globe';o.position.y=-.03;o.castShadow=false;g.add(o);g.userData.glow=[m];return g}
function pendant(id,c=0x2f5a4c,drop=.75){const g=G(id),b=new B();b.cyl('metal',0x3a332a,.05,.05,.025,[0,-.0125,0],{seg:12}).rod('matte',0x2a2420,[0,0,0],[0,-drop+.13,0],.005,5).lathe('satin',c,[[.02,.15],[.035,.13],[.05,.1],[.17,.015],[.175,0],[.168,0],[.05,.085]],[0,-drop,0],18);g.add(b.build(id+'_Shade',{cast:false}));const m=emi(id,0xffd28e);const o=new THREE.Mesh(new THREE.SphereGeometry(.042,10,8),m);o.name=id+'_Bulb';o.position.y=-drop+.035;g.add(o);g.userData.glow=[m];return g}

/* ============================================================
   客室モジュール(1棟=幅4.5m。i を増やせばそのまま増築できる)
   ============================================================ */
const zones={}; const motelRooms=[];
const STY=[
 {name:'101',wall:0xdfcfa6,low:0x7d8b6b,carpet:0x7c4a3a,cover:0x8c3b30,cover2:0xe0c98f,curtain:0xa8523c,wood:WOOD.mid,lamp:0x3f6b5e,chair:0x8c3b30,twin:false,towel:0xf0e6d0},
 {name:'102',wall:0xcfd2bf,low:0x5d7478,carpet:0x55656a,cover:0x3f6470,cover2:0xd9d2b8,curtain:0x4f7680,wood:WOOD.light,lamp:0xb5653a,chair:0x3f6470,twin:true,towel:0xc7dadb},
 {name:'103',wall:0xe3c9a0,low:0x9a6a3e,carpet:0x6b5a3a,cover:0xb7853a,cover2:0x5d3a24,curtain:0xb98a45,wood:WOOD.dark,lamp:0xc9b27a,chair:0x6b7a4a,twin:false,towel:0xe9d3a0},
 {name:'104',wall:0xd9c7b4,low:0x6f4a4a,carpet:0x5e3b3f,cover:0x5c6b48,cover2:0xe6d9bd,curtain:0x6b7a52,wood:WOOD.red,lamp:0x7a3a44,chair:0x5c6b48,twin:false,towel:0xd8e0c4}];
function roomModule(i){
 const S=STY[i%STY.length],num=String(101+i),id='Room'+num,ox=FHX+14+i*ROOMW,W=ROOMW,mir=i%2===1;
 const X=x=>mir?W-x:x,R=(a,b)=>mir?[W-b,W-a]:[a,b],s=mir?-1:1;
 const g=G(id),shell=G(id+'_Shell'),inn=G(id+'_Interior');g.add(shell,inn);g.position.x=ox;root.add(g);
 const P=(o,x,y,z,ry=0,par=inn)=>{par.add(at(o,X(x),y,z,mir?-ry:ry));return o};
 const b=new B(),cream={m:'siding',c:PAL.cream,weather:true};
 const inW={m:'plaster',c:S.wall,low:{m:'wood',c:S.low,h:FY+.95},trim:{base:S.wood,crown:0xefe6d0,rail:true}};
 const bathW={m:'plaster',c:0xe6e0cd,low:{m:'tile',c:i%2?0xbfd2cc:0xe9dcc0,h:FY+1.35},trim:{crown:0xefe6d0}};
 const D=R(.27,1.23),Wn=R(1.95,3.75);
 wall(b,'x',0,W,-.2,0,0,WALLTOP,[{a0:D[0],a1:D[1],y0:FY,y1:FY+2.1},{a0:Wn[0],a1:Wn[1],y0:FY+.85,y1:FY+2.1}],cream,inW,{ox});
 const BR=R(0,2.85),AR=R(2.97,W),bw=R(1.25,1.95);
 const bwop=[{a0:bw[0],a1:bw[1],y0:FY+1.65,y1:FY+2.2}];
 wall(b,'x',0,W,-8.4,-8.2,0,WALLTOP,bwop,null,cream,{ox});
 wall(b,'x',BR[0],BR[1],-8.4,-8.2,FY,CEIL,bwop,bathW,null,{col:false,rev:null});
 wall(b,'x',AR[0],AR[1],-8.4,-8.2,FY,CEIL,[],inW,null,{col:false});
 // 隣室境の壁(両面を自室側から貼る)
 const wetW=!mir; // 浴室が西側か
 for(const e of[0,1]){const c=e?W-.075:.075,isBath=(e===0)===wetW,f=(z0,z1,F)=>wall(b,'z',z0,z1,c,c,FY,CEIL,[],e?null:F,e?F:null,{col:false});
  f(-6,-.2,inW);f(-8.2,-6,isBath?bathW:inW)}
 addCol(ox+W-.075,ox+W+.075,0,WALLTOP,-8.4,0,'party');
 // 浴室の間仕切り
 wall(b,'x',BR[0],mir?W:BR[1]+.12,-6.06,-5.94,FY,CEIL,[],inW,null,{ox});if(mir)wall(b,'x',BR[0]-.12,BR[0],-6.06,-5.94,FY,CEIL,[],inW,null,{ox});
 wall(b,'x',BR[0],BR[1],-6.06,-5.94,FY,CEIL,[],null,bathW,{col:false});
 const c0=mir?W-2.97:2.85,c1=mir?W-2.85:2.97,bd=[{a0:-7.68,a1:-6.84,y0:FY,y1:FY+2.05}];
 wall(b,'z',-8.2,-6.06,c0,c1,FY,CEIL,bd,mir?bathW:inW,mir?inW:bathW,{ox,rev:{m:'wood',c:S.wood}});
 // 浴室の間仕切りの角:壁の小口を柱でふさぐ
 b.box('wood',S.wood,[.05,CEIL-FY,.17],[X(2.965),(CEIL+FY)/2,-6],{ch:.008,wear:.25});
 // クローゼット前の垂れ壁(エアコン取付面)
 b.box('plaster',S.wall,[W-2.97-.075,.44,.1],[X((2.97+W-.075)/2),CEIL-.22,-5.99],{ch:0,j:0});b.box('wood',S.wood,[W-2.97-.075,.04,.13],[X((2.97+W-.075)/2),CEIL-.44,-5.99],{ch:.005});
 b.box('satin',0xddd4bd,[.07,.07,2.2],[X(3.2),CEIL-.05,-7.1],{ch:.008});
 floorQ(b,'carpet',S.carpet,.0,W,-6,-.0);{const a=R(2.9,W);floorQ(b,'carpet',S.carpet,a[0],a[1],-8.3,-6)}{const a=R(0,2.9);floorQ(b,'check',0xe4ddcb,a[0],a[1],-8.3,-6)}
 ceilQ(b,PAL.ceil,0,W,-8.3,0);
 for(let k=1;k<4;k++)b.box('wood',S.wood,[W-.15,.09,.1],[W/2,CEIL-.045,-k*1.5],{ch:.008});
 shell.add(b.build(id+'_Walls'));
 shell.add(new AO().room(.075,W-.075,-5.94,-.2).room(...R(.075,2.85),-8.2,-6.06,.34).build(id+'_CornerShade'));
 // 屋根・通路
 const rf=roofSeg(id+'_Roof',0,W);rf.userData.roof=true;shell.add(rf);
 const p=new B();p.box('concrete',PAL.slab,[W,.15,WALK],[W/2,.075,WALK/2],{ch:.02,wear:.3,j:0});for(const x of[0,W/2])p.box('matte',0x5b564c,[.012,.004,WALK],[x+.006,FY,WALK/2],{ch:0});
 post(p,0,2.1,beamY);if(i===ROOMS-1)post(p,W,2.1,beamY);p.box('wood',PAL.wood,[W,.18,.12],[W/2,beamY+.09,2.1],{ch:.01,wear:.35});
 const rl=R(1.65,4.4);railing(p,rl[0],rl[1],2.1,ox);
 if(!mir)downspout(p,.16,2.74,roofY(2.65)+.03,2.13);
 p.box('concrete',0x8f897c,[W,.16,.03],[W/2,.08,-8.41],{ch:.004});
 shell.add(p.build(id+'_Walkway'));addCol(ox,ox+.001+W,-1,FY,-8.4,WALK,'floor');addCol(ox-.06,ox+.06,FY,2.4,2.04,2.16,'post');if(i===ROOMS-1)addCol(ox+W-.06,ox+W+.06,FY,2.4,2.04,2.16,'post');
 // 扉と窓
 const door=doorUnit(id+'_Door',{w:.96,h:2.1,c:[0x7a2f2a,0x2f5a5a,0x7a2f2a,0x2f5a5a][i%4],num,left:!mir,label:num+'号室の扉',frame:PAL.trim});P(door,.75,FY,-.1,0,shell);door.scale.x=1;
 const win=windowUnit(id+'_Window',{w:1.8,h:1.25});P(win,2.85,FY+.85,-.1,0,shell);
 const cur=curtains(id+'_Curtain',1.95,1.5,S.curtain,i===3?.999:.32);P(cur,2.85,FY+2.24,-.3,0,shell);
 P(windowUnit(id+'_BathWindow',{w:.7,h:.55,frost:true,slideable:false,inside:false}),1.6,FY+1.65,-8.3,PI,shell);
 const lan=wallLantern(id+'_DoorLamp');P(lan,1.56,FY+1.85,0,0,shell);
 {const m=new B();m.box('fabric',0x6b5a42,[.74,.018,.45],[0,.009,0],{ch:.004});m.box('fabric',0x4a3a2a,[.64,.004,.35],[0,.019,0],{ch:0});P(item(m.build(id+'_Doormat'),'玄関マット'),.75,FY,.36,0,shell)}
 // 室外機
 {const m=new B();m.box('concrete',0xa39d90,[1.0,.1,.5],[0,.05,0],{ch:.01});m.box('rust',0xcfc7b2,[.8,.56,.3],[0,.42,0],{ch:.015,wear:.2});m.cyl('matte',0x2a2824,.21,.21,.01,[-.12,.42,.151],{seg:20,r:[PI/2]});for(let k=1;k<5;k++)m.torus('metal',0x8f897a,.05*k,.004,[-.12,.42,.165],[0,0,0],2*PI,18);for(let k=0;k<4;k++)m.box('metal',0x8f897a,[.42,.006,.006],[-.12,.42,.166],{r:[0,0,k*PI/4],ch:0});for(let k=0;k<7;k++)m.box('matte',0x8b8371,[.16,.01,.004],[.27,.3+k*.04,.151],{ch:0});m.box('satin',0xb5ad98,[.09,.2,.1],[.44,.35,0],{ch:.008});m.pipe('fabric',0xd9d2bf,[[.42,.42,-.05],[.5,.42,-.05],[.5,.5,-.25],[.5,2.25,-.25],[.5,2.25,-.4]],.028,8);
  const o=m.build(id+'_AC_Outdoor');o.userData.item={kind:'equipment',label:'室外機',hp:100,maxHp:100,state:'ok'};P(o,3.55,0,-8.86,PI,shell);solid(o)}
 {const m=new B();m.pipe('rust',PAL.iron,[[0,.1,0],[0,3.05,0]],.05,10);m.pipe('rust',PAL.iron,[[-.5,.55,-.05],[-.5,.35,0],[0,.25,0]],.035,8);m.box('satin',0xcfc7b2,[.22,.22,.05],[.5,2.32,.0],{ch:.01});for(let k=0;k<4;k++)m.box('satin',0xa8a08c,[.18,.03,.03],[.5,2.25+k*.045,-.03],{r:[.5],ch:0});if(!mir)downspout(m,X(4.35)-X(2.15),-9.14+8.44,3.0,0);P(m.build(id+'_RearPipes'),2.15,0,-8.46,0,shell)}

 // ---- 照明 ----
 const wx=x=>ox+X(x),cir='room'+num,bx=[[ox+.0,.1,-8.3],[ox+W,CEIL+.1,-.1]],ex=[[Math.min(wx(0),wx(2.91))-.2,0,-8.5],[Math.max(wx(0),wx(2.91))+(mir?.2:0),3,-6.0]];if(!mir)ex[1][0]=wx(2.91);else ex[0][0]=wx(2.91);
 const litAtNight=i!==1;
 zones[id]={box:[[ox,0,-8.4],[ox+W,3,-.1]],hero:id+'_Ceiling',g:inn};zones[id+'_Bath']={box:[[Math.min(wx(.0),wx(2.9)),0,-8.3],[Math.max(wx(.0),wx(2.9)),3,-6]],hero:id+'_Bath',g:inn,bath:id};
 const cl=ceilLamp(id+'_CeilingLamp');P(cl,W/2,CEIL,-3.75);
 const Lc=light(id+'_Ceiling',{circuit:cir,color:0xffd2a0,intensity:6.6,radius:7.5,bounce:.075,box:bx,ex,hero:true,auto:()=>litAtNight&&isDusk(),pos:v3([wx(W/2),CEIL-.22,-3.75]),glow:cl.userData.glow,halo:.25,obj:cl});
 const sw=wallSwitch(id+'_Switch',[id+'_Ceiling'],'客室');P(sw,.078,FY+1.15,-.42,PI/2);
 if(S.twin){ // 102: ツイン
  P(bed(id+'_A',1.0,{frame:S.wood,cover:S.cover,cover2:S.cover2,pillows:1}),W-.075-1.08,FY,-1.95-.0,-PI/2);P(bed(id+'_B',1.0,{frame:S.wood,cover:S.cover,cover2:S.cover2,pillows:1,messy:true}),W-.075-1.08,FY,-4.1,-PI/2);
 }else P(bed(id,1.5,{frame:S.wood,cover:S.cover,cover2:S.cover2}),W-.075-1.08,FY,-3.3,-PI/2);
 const ns=S.twin?[-3.03]:[-2.27,-4.33];
 ns.forEach((z,k)=>{const L=id+'_Lamp_'+(k+1);P(nightstand(id+'_Nightstand_'+(k+1),S.wood),W-.075-.21,FY,z,-PI/2);const t=tableLamp(id+'_StandLight_'+(k+1),S.lamp,L);P(t,W-.075-.2,FY+.555,z);
  light(L,{circuit:cir,color:0xffbe80,intensity:2.6,radius:4.2,bounce:.05,box:bx,ex,auto:()=>isDusk()&&(i===0||i===3?true:k===0&&i===2),pos:v3([wx(W-.33),FY+.98,z]),glow:t.userData.glow,halo:.5,obj:t})});
 // 枕元小物
 {const c=book(id+'_Book',.13,.03,.19,[0x40584a,0x7a3a2c,0x3a4660,0x6a5a2c][i%4]);P(item(c,'本'),W-.075-.32,FY+.555,ns[0]+.12,.4);
  const a=new B();a.box('satin',0x2e2824,[.13,.07,.06],[0,.035,0],{ch:.012});const al=a.build(id+'_AlarmClock');const f=new THREE.Mesh(new THREE.PlaneGeometry(.1,.04),emi(id+'_Alarm',0xd84a30));f.name=id+'_AlarmClock_Face';f.position.set(0,.036,.0305);al.add(f);P(item(al,'目覚まし時計'),W-.075-.3,FY+.555,ns.at(-1)-.11,-PI/2+.2)}
 // 西側:ドレッサーとテレビ
 const tz=S.twin?-3.05:-3.3;P(dresser(id+'_Dresser',S.wood,i===2?1.3:1.1),.075+.24,FY,tz,PI/2);const tv=tvSet(id+'_TV',id+'_TVLight');P(furn(tv,'小型テレビ',{move:false}),.075+.25,FY+.735,tz+.1,PI/2+.06);
 light(id+'_TVLight',{circuit:cir,color:0x9fb6e8,intensity:1.7,radius:4,bounce:.05,box:bx,ex,on:i===2,pos:v3([wx(.75),FY+1.0,tz+.1]),glow:tv.userData.glow,gain:()=>.8+.2*Math.sin(performance.now()*.004+Math.sin(performance.now()*.0011)*5)});
 // 窓側テーブル
 if(i===3){P(armchair(id+'_Armchair',S.chair),3.75,FY,-.95,-PI/2-.35);P(chair(id+'_Chair_1',S.wood,S.chair),2.2,FY,-1.0,PI/2);P(roundTable(id+'_Table',.34,S.wood),2.95,FY,-.98)}
 else{P(roundTable(id+'_Table',.36,S.wood),S.twin?2.75:3.1,FY,S.twin?-.78:-.95);const tx=S.twin?2.75:3.1,tz2=S.twin?-.78:-.95;P(chair(id+'_Chair_1',S.wood,S.chair),tx-.62,FY,tz2-.02,PI/2+.15);P(chair(id+'_Chair_2',S.wood,S.chair),tx+(S.twin?.62:.66),FY,tz2,-PI/2-.1)}
 const T=S.twin?2.75:i===3?2.95:3.1,TZ=S.twin?-.78:i===3?-.98:-.95;P(glassCup(id+'_Glass'),T+.12,FY+.737,TZ+.08);
 {const a=new B();a.lathe('gloss',0x8c5a3a,[[0,0],[.05,0],[.06,.008],[.055,.02],[.045,.012],[0,.01]],[0,0,0],14);P(item(a.build(id+'_Ashtray'),'灰皿'),T-.14,FY+.735,TZ+.04)}
 P(trashCan(id+'_TrashCan',[0x6d6a5c,0x4f6a6a,0x7a5a3a,0x5a4a4a][i%4]),.27,FY,S.twin?-2.2:-2.35);
 P(wardrobe(id+'_Closet',S.wood,1.38),(2.97+W-.075)/2,FY,-7.9);
 P(acIndoor(id+'_AC'),(2.97+W-.075)/2,CEIL-.215,-5.94);
 P(outlet(id+'_Outlet_1'),.077,FY+.32,tz+.75,PI/2);P(outlet(id+'_Outlet_2'),W-.077,FY+.32,-5.3,-PI/2);P(outlet(id+'_Outlet_3'),1.6,FY+.32,-.202,PI);
 P(picture(id+'_Picture',.62,.44,i,S.wood),W-.077,FY+1.62,S.twin?-3.03:-3.3,-PI/2);P(picture(id+'_Picture_2',.34,.26,i+2,S.wood),1.5,FY+1.55,-5.938);
 {const r=new B();const rc=[0xb99a6a,0x8fa0a0,0xa3683a,0x9a8a70][i%4];r.box('fabric',rc,[1.5,.012,.95],[0,.006,0],{ch:.003});r.box('fabric',S.cover,[1.34,.004,.79],[0,.0135,0],{ch:0});r.box('fabric',rc,[1.2,.004,.65],[0,.016,0],{ch:0});for(const e of[-1,1])for(let k=0;k<18;k++)r.box('fabric',0xe6dcc0,[.05,.004,.012],[e*.775,.003,-.45+k*.053],{ch:0});P(r.build(id+'_Rug',{cast:false}),1.35,FY,S.twin?-3.1:-3.3,PI/2)}
 // 荷物掛け・個別小物
 {const h=new B();h.box('wood',S.wood,[.7,.09,.025],[0,0,.0125],{ch:.008});const o=h.build(id+'_CoatRack',{cast:false});P(o,.078,FY+1.68,-1.55,PI/2);for(let k=0;k<4;k++){const q=new B();q.pipe('metal',0xb08d4c,[[0,0,0],[0,-.02,.05],[0,.03,.07]],.006,6);const m=q.build(id+'_CoatHook_'+(k+1),{cast:false});m.position.set(-.24+k*.16,0,.025);o.add(m)}
  const t=textPlane(id+'_HouseRules',.2,.27,(q,w,h)=>{q.fillStyle='#f3ead2';q.fillRect(0,0,w,h);q.fillStyle='#5a3322';q.font=`700 ${w*.12}px Georgia,serif`;q.textAlign='center';q.fillText('ROOM '+num,w/2,h*.13);q.fillRect(w*.12,h*.17,w*.76,2);q.font=`${w*.072}px sans-serif`;q.textAlign='left';['チェックアウト 10:00','朝食 7:00 – 9:30','外線は「0」','夜間は施錠を','お願いします','','23時以降 裏庭へは','出ないでください'].forEach((l,k)=>q.fillText(l,w*.12,h*(.26+k*.085)))});P(t,.0,FY+1.5,0);t.position.set(X(1.6),FY+1.5,-.203);t.rotation.y=PI;act(t,'宿泊案内を読む',()=>window.__read&&window.__read('ROOM '+num,'チェックアウトは10時、朝食は7時から9時30分まで。\n外線電話は「0」を押してからおかけください。\n\n23時以降は、裏庭へ出ないでください。'));t.userData.small=true}
 if(i===0){P(suitcase(id+'_Suitcase'),.32,FY,-5.0,PI/2+.1)}
 if(i===1){P(boxItem(id+'_MapFolded',0xc9b98a,[.16,.012,.1],'道路地図'),2.65,FY+.735,-.62)}
 if(i===2){P(potPlant(id+'_Plant',0x7a4a38,.9),.36,FY,-5.45);P(mug(id+'_Mug',0x3f6470),2.92,FY+.735,-.86)}
 if(i===3){P(suitcase(id+'_Suitcase',0x3a4a4a),.32,FY,-4.9,PI/2-.12);const h=new B();h.lathe('fabric',0x4a3a2c,[[.19,0],[.185,.006],[.1,.012],[.095,.09],[.07,.105],[0,.095]],[0,0,0],18).cyl('fabric',0x2a1c14,.101,.103,.022,[0,.025,0],{seg:18,open:true});P(item(h.build(id+'_Hat'),'忘れ物の帽子'),.3,FY+.737,-3.72)}
 // ---- 浴室 ----
 const bdg=doorUnit(id+'_BathDoor',{w:.84,h:2.05,t:.12,c:0xd8ccb0,left:mir,inward:true,frame:S.wood,label:'浴室の扉'});P(bdg,2.91,FY,-7.26,PI/2);
 const vb=[[Math.min(wx(0),wx(2.91)),.1,-8.3],[Math.max(wx(0),wx(2.91)),CEIL+.1,-6.0]];
 P(bathtub(id+'_Bath'),.075+.39,FY,-7.13);
 {const q=new B();q.pipe('metal',0xc2bdb0,[[0,.62,0],[0,1.95,0],[0,2.02,.06],[0,1.98,.18]],.011,8).cyl('metal',0xc2bdb0,.05,.022,.05,[0,1.95,.2],{seg:14,r:[.5]}).box('metal',0xc2bdb0,[.22,.05,.05],[0,.72,.03],{ch:.012}).pipe('metal',0xc2bdb0,[[0,.68,.02],[0,.66,.12],[0,.6,.14]],.016,8);for(const e of[-1,1])q.cyl('metal',0xd4cfc2,.022,.026,.04,[e*.13,.72,.045],{seg:8,r:[0,0,PI/2]});const o=q.build(id+'_Shower',{cast:false});P(o,.075+.39,FY,-8.19);
  const wm=new THREE.Mesh(new THREE.CylinderGeometry(.05,.16,1.75,10,1,true),patch(new THREE.MeshStandardMaterial({name:'M_ShowerWater',color:0xcfe6ea,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false})));wm.position.set(0,1.05,.24);wm.visible=false;wm.name=id+'_ShowerWater';wm.castShadow=false;o.add(wm);act(o,()=>wm.visible?'シャワーを止める':'シャワーを出す',()=>{wm.visible=!wm.visible;sfx(wm.visible?'water':'switch',o)})}
 {const r=new B();r.rod('metal',0xc2bdb0,[0,0,-1.07],[0,0,1.07],.011);P(r.build(id+'_ShowerRod',{cast:false}),.89,FY+1.98,-7.13);const cv=cloth(id+'_ShowerCurtain',[0xe9e2cf,0xc5d6d4,0xe6d3a8,0xd5dcc4][i%4],2.05,1.72,11,.035);cv.scale.x=.34;P(cv,.89,FY+1.96,-6.1,PI/2);if(mir)cv.rotation.y=PI/2;let op=true;act(cv,()=>op?'シャワーカーテンを閉める':'シャワーカーテンを開ける',()=>{op=!op;const a=cv.scale.x;sfx('cloth',cv);tween(.6,k=>{cv.scale.x=lerp(a,op?.34:1,sstep(0,1,k));shadowDirty=true})})}
 P(toilet(id+'_Toilet'),1.36,FY,-7.87);
 P(vanity(id+'_Vanity',S.wood),1.62,FY,-6.31,PI);P(mirror(id+'_Mirror',.62,.66),1.62,FY+1.45,-6.065,PI);
 {const q=new B();q.box('metal',0xa98a4a,[.5,.06,.05],[0,0,.025],{ch:.01});for(const e of[-1,0,1])q.cyl('metal',0xa98a4a,.03,.02,.03,[e*.17,-.03,.06],{seg:10});const o=q.build(id+'_VanityLight',{cast:false});P(o,1.62,FY+1.93,-6.065,PI);const mm=emi(id+'_Vanity',0xffe2b8);mm.userData.dark=.13;for(const e of[-1,0,1]){const u=new THREE.Mesh(new THREE.SphereGeometry(.042,10,8),mm);u.position.set(e*.17,-.075,.06);u.name=id+'_VanityBulb_'+(e+2);o.add(u)}
  light(id+'_Bath',{circuit:cir,color:0xffe0bc,intensity:4.4,radius:4.5,bounce:.09,box:vb,hero:true,auto:()=>false,pos:v3([wx(1.62),FY+1.9,-6.42]),glow:[mm],halo:.3,obj:o});P(wallSwitch(id+'_BathSwitch',[id+'_Bath'],'浴室'),2.973,FY+1.15,-6.62,PI/2)}
 P(towelRail(id+'_TowelRail',.62),1.98,FY+1.25,-8.198);P(towel(id+'_Towel_1',S.towel,.3),1.83,FY+1.25,-8.12);P(towel(id+'_Towel_2',S.towel,.24,.4),2.15,FY+1.25,-8.12);
 {const q=new B();q.cyl('metal',0x8e897d,.06,.06,.006,[0,.003,0],{seg:14});for(let k=-2;k<3;k++)q.box('matte',0x24211d,[.08,.002,.007],[0,.0068,k*.018],{ch:0});P(q.build(id+'_FloorDrain',{cast:false}),1.05,FY,-7.0)}
 {const q=new B();q.rod('metal',0xc2bdb0,[-.075,0,.05],[.075,0,.05],.006).rod('metal',0xc2bdb0,[-.075,0,0],[-.075,0,.05],.006).rod('metal',0xc2bdb0,[.075,0,0],[.075,0,.05],.006);P(q.build(id+'_PaperHolder',{cast:false}),1.02,FY+.72,-8.198);const r=new B();r.cyl('fabric',0xf7f3ea,.05,.05,.1,[0,0,0],{seg:14,r:[0,0,PI/2]}).box('fabric',0xf7f3ea,[.1,.09,.002],[0,-.05,.05],{ch:0});P(item(r.build(id+'_ToiletPaper'),'トイレットペーパー'),1.02,FY+.72,-8.145)}
 {const q=new B();q.box('fabric',S.cover2,[.62,.018,.42],[0,.009,0],{ch:.006});P(item(q.build(id+'_BathMat'),'バスマット'),1.25,FY,-6.72,PI/2);P(bottle(id+'_Shampoo',0x7a9a8a,.17,.026,'シャンプー'),.2,FY+.5,-6.12);P(bottle(id+'_Soap',0xd9b98a,.13,.03,'ハンドソープ'),1.35,FY+.82,-6.2);const cu=glassCup(id+'_ToothGlass');P(cu,1.9,FY+.82,-6.18)}
 {const q=new B();q.box('satin',0xd8d0ba,[.22,.02,.22],[0,-.01,0],{ch:.005});for(let k=0;k<6;k++)q.box('matte',0x4a453a,[.17,.004,.012],[0,-.021,-.07+k*.028],{ch:0});P(q.build(id+'_VentFan',{cast:false}),1.5,CEIL,-7.3)}
 // ---- 外まわりの光 ----
 light(id+'_DoorLight',{circuit:'walk',color:0xffbe78,intensity:1.8,radius:5.6,bounce:.02,auto:isDusk,pos:v3([wx(1.56),FY+1.72,.3]),glow:lan.userData.glow,halo:.75,mode:i===2?'dying':'steady',obj:lan});
 light(id+'_WindowSpill',{color:0xffbe84,intensity:3,radius:5.5,bounce:.03,virtual:true,pos:v3([wx(2.85),FY+1.3,.12]),gain:()=>clamp(Lc.level*.8+(lightById[id+'_Lamp_1'].level)*.35)*(.35+.65*cur.userData.k())});
 light(id+'_WindowDay',{color:0xffffff,sky:true,intensity:5.5,radius:9,bounce:.07,box:bx,ex,virtual:true,pos:v3([wx(2.85),FY+1.6,-.28]),gain:()=>(window.__env?window.__env.day:0)*(.34+.66*cur.userData.k())});
 light(id+'_BathDay',{color:0xffffff,sky:true,intensity:2.6,radius:5,bounce:.07,box:vb,virtual:true,pos:v3([wx(1.6),FY+1.9,-8.1]),gain:()=>window.__env?window.__env.day:0});
 motelRooms.push({id,num,g,door:door.userData.leaf,ox,X:wx});
}

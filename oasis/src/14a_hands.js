/* 14a HANDS — 自分の手と腕(ランク1〜4と同じ骨入りの手)。取る・持つ・置く・操作する動き */
const VM=G("ViewModel");cam.add(VM);
const QFEEL={shake:1,sway:1};try{const q=JSON.parse(localStorage.getItem('mh_feel')||'{}');for(const k in QFEEL)if(isFinite(q[k]))QFEEL[k]=clamp(+q[k],0,1)}catch(e){}
const qV=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),qSm=k=>k*k*(3-2*k),qOut=k=>1-(1-k)*(1-k);
const QC={sk:0x9a5630,kn:0x8a4a28,nail:0xc08564,slv:0x1f5a6a,cuff:0xd8c490,st:0x8a7a58,btn:0xb99a5a};
/* 部品ごとの形を1枚にまとめ、骨の番号を付ける */
function qHand(s){const parts=[],bones=[],bn=(par,x,y,z)=>{const o=new THREE.Bone();o.position.set(x,y,z);par?.add(o);bones.push(o);return bones.length-1};
 const root_=new THREE.Group();root_.name=s>0?'Hand_R':'Hand_L';const pal=bn(root_,0,0,0),arm=bn(null,0,0,0);
 const put=(i,fn)=>{const b=new B();fn(b);parts.push([i,b])};
 put(pal,k=>{const q=new THREE.SphereGeometry(1,14,10),p=q.attributes.position,sq=v=>Math.sign(v)*Math.pow(Math.abs(v),.5);for(let i=0;i<p.count;i++){let x=sq(p.getX(i)),y=p.getY(i),z=sq(p.getZ(i));const w=lerp(.0415,.030,clamp((z+1)/2));p.setXYZ(i,x*w,y*.0185*(1+.14*clamp(-z)),z*.047+.022)}q.computeVertexNormals();
  k.geo('matte',QC.sk,q).sph('matte',QC.sk,.0225,[-s*.026,-.008,.028],[.95,.8,1.4],10,7).sph('matte',QC.sk,.0185,[s*.023,-.008,.034],[.8,.7,1.45],9,7);for(let i=0;i<4;i++)k.sph('matte',QC.kn,.0125,[-s*(.0295-i*.0197),.0045-(i===0||i===3?.002:0),-.019],[1,.95,1.05],8,6);
  k.cyl('matte',QC.sk,.0245,.028,.064,[0,0,.092],{seg:12,r:[PI/2]}).sph('matte',QC.kn,.0075,[s*.02,.016,.082],[1,.8,1],7,5)});
 const f=[],L_=[[.040,.026,.022],[.044,.029,.023],[.041,.027,.022],[.033,.021,.019]],seg=(i,l,r0,r1,nail)=>put(i,q=>{q.sph('matte',QC.sk,r0*1.05,[0,0,0],[1,1,1],8,6).cyl('matte',QC.sk,r1,r0,l,[0,0,-l/2],{seg:8,r:[-PI/2]});if(nail)q.sph('matte',QC.sk,r1*1.02,[0,0,-l],[1,.92,1.1],8,6).box('matte',QC.nail,[r1*1.25,r1*.35,r1*1.7],[0,r1*.8,-l+.0005],{ch:r1*.16});else q.sph('matte',QC.kn,r1*.62,[0,r1*.52,-l],[1.1,.8,1.2],6,4)});
 for(let i=0;i<4;i++){const F=bn(bones[pal],-s*(.0295-i*.0197),.002,-.02);bones[F].rotation.y=-s*(1.5-i)*-.045;const r=[.0108,.0112,.0106,.0092][i],a=bn(bones[F],0,0,0),b=bn(bones[a],0,0,-L_[i][0]),c=bn(bones[b],0,0,-L_[i][1]);seg(a,L_[i][0],r,r*.93);seg(b,L_[i][1],r*.93,r*.85);seg(c,L_[i][2],r*.85,r*.74,1);f.push([bones[a],bones[b],bones[c]])}
 const t0=bn(bones[pal],-s*.031,-.006,.034),t1=bn(bones[t0],0,0,0),t2=bn(bones[t1],0,0,-.038);seg(t1,.038,.0142,.0122);seg(t2,.027,.0122,.0102,1);bones[t0].rotation.order='YXZ';
 /* 前腕・袖・袖口の縫い目・ボタン */
 put(arm,k=>{k.cyl('matte',QC.sk,.0265,.029,.06,[0,0,.012],{seg:12,r:[PI/2]}).cyl('matte',QC.cuff,.0415,.0425,.034,[0,0,.036],{seg:14,r:[PI/2]}).cyl('matte',QC.slv,.039,.066,.48,[0,0,.285],{seg:14,r:[PI/2]});for(let i=0;i<14;i++){const a=i/14*2*PI;k.box('matte',QC.st,[.0014,.0075,.0022],[Math.cos(a)*.0422,Math.sin(a)*.0422,.046],{ch:0,r:[0,0,a]})}k.sph('matte',QC.btn,.0068,[-s*.016,.0395,.033],[1,.5,1],8,5);for(const z of[.1,.18])k.torus('matte',QC.slv,.0445+(z-.1)*.06,.0035,[0,0,z],[0,0,0],2*PI,14)});
 /* 結合 */
 const P=[],N_2=[],C=[],I=[],W=[];for(const [i,b] of parts)for(const a of b.p.values()){for(let j=0;j<a.pos.length;j++){P.push(a.pos[j]);N_2.push(a.nor[j]);C.push(a.col[j])}for(let j=0;j<a.pos.length/3;j++){I.push(i,0,0,0);W.push(1,0,0,0)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_2,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4));
 const m=new THREE.SkinnedMesh(g,qHM);m.name=root_.name+'_Skin';m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.layers.set(6);
 const hold=new THREE.Group();VM.add(hold);hold.add(root_,bones[arm],m);m.bind(new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())),new THREE.Matrix4());
 return{s,g:root_,arm:bones[arm],m,f,t:[bones[t0],bones[t1],bones[t2]],hold}}
var qHM=patch(new THREE.MeshStandardMaterial({name:'M_Hands',vertexColors:true,roughness:.78}));
const QH={R:qHand(1),L:qHand(-1)};
/* 握り方:各指の曲げ[付け根,中,先] と 親指[横,下,曲げ] */
const QG={rest:{f:[[-.22,-.3,-.18],[-.28,-.36,-.2],[-.34,-.42,-.25],[-.42,-.46,-.3]],t:[.5,-.25,-.15]},open:{f:[[-.02,-.1,-.08],[0,-.1,-.08],[-.04,-.12,-.1],[-.1,-.16,-.1]],t:[.8,-.1,-.05]},
 fist:{f:[[-1.12,-1.45,-.75],[-1.18,-1.5,-.75],[-1.22,-1.5,-.75],[-1.28,-1.5,-.7]],t:[.12,-.95,-.5]},bar:{f:[[-.86,-1.3,-.65],[-.92,-1.34,-.68],[-.96,-1.36,-.68],[-1.02,-1.36,-.64]],t:[.2,-.82,-.45]},
 cup:{f:[[-.5,-.95,-.55],[-.54,-1.0,-.58],[-.6,-1.02,-.58],[-.68,-1.0,-.55]],t:[.42,-.72,-.4]},wide:{f:[[-.28,-.72,-.42],[-.3,-.74,-.44],[-.34,-.76,-.44],[-.42,-.74,-.42]],t:[.62,-.6,-.3]},
 pinch:{f:[[-.72,-.92,-.32],[-1.0,-1.2,-.6],[-1.15,-1.3,-.6],[-1.25,-1.3,-.6]],t:[-.08,-.62,-.12]},flat:{f:[[.02,-.14,-.1],[.03,-.1,-.08],[.02,-.12,-.08],[0,-.16,-.1]],t:[.86,.42,-.22]},edge:{f:[[-.05,-.18,-.12],[-.05,-.18,-.12],[-.06,-.2,-.12],[-.1,-.22,-.14]],t:[.42,.62,-.42]},
 trig:{f:[[-.35,-.55,-.3],[-1.0,-1.35,-.65],[-1.05,-1.38,-.66],[-1.1,-1.36,-.62]],t:[.22,-.8,-.4]},trigP:{f:[[-.62,-1.02,-.5],[-1.02,-1.38,-.66],[-1.08,-1.4,-.68],[-1.12,-1.38,-.64]],t:[.2,-.88,-.46]},
 side:{f:[[-.12,-.34,-.26],[-.14,-.36,-.26],[-.18,-.4,-.26],[-.26,-.42,-.26]],t:[.34,-.62,-.3]},rim:{f:[[-.95,-1.0,-.5],[-1.0,-1.05,-.5],[-1.05,-1.05,-.5],[-1.1,-1.05,-.5]],t:[.25,-.5,-.35]},
 point:{f:[[-.04,-.1,-.06],[-1.05,-1.4,-.7],[-1.15,-1.45,-.7],[-1.22,-1.45,-.66]],t:[.12,-.9,-.5]},knob:{f:[[-.62,-.7,-.4],[-.6,-.8,-.4],[-.7,-.95,-.5],[-.85,-1.05,-.5]],t:[.05,-.5,-.25]}};
function qGrip(H,n,k){const G_=QG[n]||QG.rest,s=H.s;for(let i=0;i<4;i++)for(let j=0;j<3;j++){const o=H.f[i][j];o.rotation.x+=(G_.f[i][j]-o.rotation.x)*k}const [a,b,c]=G_.t,t=H.t;t[0].rotation.y+=(s*a-t[0].rotation.y)*k;t[0].rotation.x+=(b*.6-t[0].rotation.x)*k;t[1].rotation.x+=(b*.4-t[1].rotation.x)*k;t[2].rotation.x+=(c-t[2].rotation.x)*k}
const _q1=qV(),_q2=qV(),_q3=qV(),_q4=qV(),_q5=qV(),_q6=qV(),_qm=new THREE.Matrix4(),_qq=new THREE.Quaternion(),_qr=new THREE.Quaternion(),_qe=new THREE.Euler(),QYA=qV(0,1,0),QELB=[.46,-.52,.06];
function qPose(h,spec,o){const s=h==='R'?1:-1,[ty,pt,ax,rad=.015,grip,palm]=spec,H=_q1.set(...pt),X=_q2,Y=_q3,Z=_q4;if(o)H.applyMatrix4(o.matrix);
 if(ty==='bar'){X.set(...ax);if(o)X.transformDirection(o.matrix);else X.normalize();const tw=(-.3*s)*X.x+X.y-.9*X.z;if((s>0?-tw:tw)<0)X.negate();const P=palm||[-1,-.05,-.3];Y.set(-P[0]*s,-P[1],-P[2]);Y.addScaledVector(X,-Y.dot(X)).normalize();Z.crossVectors(X,Y);
  _q5.set(s*QELB[0],QELB[1],QELB[2]).sub(H).normalize();const al=_q5.dot(X);_q6.copy(_q5).addScaledVector(X,-al);const m=_q6.length();Z.lerp(_q6.divideScalar(m||1),clamp(m*1.5-.15,0,.9)).addScaledVector(X,-Z.dot(X)).normalize();Y.crossVectors(Z,X);
  const an=clamp(Math.atan2(_q5.dot(X),Math.max(.05,_q5.dot(Z))),-.72,.72);_q6.copy(X);X.multiplyScalar(Math.cos(an)).addScaledVector(Z,-Math.sin(an));Z.multiplyScalar(Math.cos(an)).addScaledVector(_q6,Math.sin(an));
  const q=new THREE.Quaternion().setFromRotationMatrix(_qm.makeBasis(X,Y,Z));return{p:H.clone().sub(_q5.set(0,-(.014+rad),-.034).applyQuaternion(q)),q,g:grip||'fist'}}
 if(ty==='side'){Y.set(s,.12,.1).normalize();Z.set(s*.12,-.42,.9);Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);const q=new THREE.Quaternion().setFromRotationMatrix(_qm.makeBasis(X,Y,Z));return{p:H.clone().sub(_q5.set(0,-.021,-.03).applyQuaternion(q)),q,g:rad===1?'rim':'side'}}
 if(ty==='flat'||ty==='edge'){const e=ty==='edge';if(e){Y.set(s*.25,-1,0).normalize();Z.set(s*.75,0,.66).normalize()}else{Y.set(0,-1,0);Z.set(s*.42,0,.9).normalize()}X.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y);const q=new THREE.Quaternion().setFromRotationMatrix(_qm.makeBasis(X,Y,Z));return{p:H.clone().sub(_q5.set(0,-.02,e?-.05:-.012).applyQuaternion(q)),q,g:ty}}
 const q=new THREE.Quaternion().setFromEuler(_qe.set(.55,s*.5,-s*.75,'YXZ'));return{p:H.clone().sub(_q5.set(-s*.024,-.047,-.044).applyQuaternion(q)),q,g:'pinch'}}
const qFree=(h,x,y,z,g,rx=.35,ry=.1,rz=-.25)=>{const s=h==='R'?1:-1;return{p:qV(s*x,y,z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,s*ry,s*rz,'YXZ')),g}};
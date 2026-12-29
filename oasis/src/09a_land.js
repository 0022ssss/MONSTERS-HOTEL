/* ============================================================
   09a LAND — 地形・オアシスの水・置き方の道具
   ホテルのまわりは平ら。離れるほど砂丘が高くなる。水辺は円の重なりでできた自然な曲線
   ============================================================ */
const BOUND={x0:-104,x1:104,z0:-94,z1:108};
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
/* 水の形:円を溶け合わせる。値>0 が水の中 */
const PONDC=[[-55,6,11.5],[-47,-11,6.2],[-62,-6,6],[-60,24,8.2],[-51,36,5.4],[-67,34,4.6],[-46,14,5]];
const pondF=(x,z)=>{let s=0;for(const [a,b,r] of PONDC)s+=r*r/((x-a)**2+(z-b)**2+.01);return s-1.25};
const WY=-.28;/* 水面 */
const pondD=(x,z)=>{const f=pondF(x,z);return f<=-.35?0:f<0?(.35+f)/.35*.28:.28+1.75*(1-Math.exp(-f*.75))};
const FLAT=[[-90,72,-58,60,24],[78,98,-4,18,12],[-86,-54,62,92,12]];/* x0 x1 z0 z1 なだらかになる幅 */
const SBH={x:80,z:-52,r:27,h:13};/* サンドボードの砂丘 */
const flatM=(x,z)=>{let m=1;for(const [a,b,c,d,w] of FLAT){const e=Math.hypot(Math.max(a-x,0,x-b),Math.max(c-z,0,z-d));m=Math.min(m,smooth(0,w,e))}if(Math.abs(x)<14&&z>40)m=Math.min(m,smooth(5,16,Math.abs(x)));return m};
const duneF=(x,z)=>{const p=(x*.82+z*.36)*.044+.7*Math.sin(z*.027),q=(x*.24-z)*.053+.8*Math.sin(x*.021),A=1-Math.abs(Math.sin(p)),D=1-Math.abs(Math.sin(q));return 6.2*Math.pow(A,1.7)+3.6*Math.pow(D,1.7)+.7*Math.sin(x*.11)*Math.sin(z*.093)+.5};
function hgt(x,z){const m=flatM(x,z);let y=m>0?duneF(x,z)*m:0;{const dx=(x-SBH.x),dz=(z-SBH.z),d=Math.hypot(dx*(dx<0?.8:1.15),dz)/SBH.r;if(d<1){const k=Math.pow(1-d*d,1.35)*SBH.h;y=Math.max(y,k+y*.25)}}if(m<1){y+=.05*(1-m)*Math.sin(x*.37)*Math.sin(z*.31);const p=pondD(x,z);if(p)y-=p}return y}
/* 舗装した所。地面の網目は少し下げておき、ちらつきを防ぐ */
const PAVES=[];const paveAt=(id,m,c,x0,x1,z0,z1,y=.04)=>{PAVES.push([x0,x1,z0,z1]);const L=26,nx=Math.max(1,Math.round((x1-x0)/L)),nz_=Math.max(1,Math.round((z1-z0)/L));for(let i=0;i<nx;i++)for(let j=0;j<nz_;j++){const a=lerp(x0,x1,i/nx),b=lerp(x0,x1,(i+1)/nx),c0=lerp(z0,z1,j/nz_),d=lerp(z0,z1,(j+1)/nz_),X=(a+b)/2,Z_=(c0+d)/2,q=new B();q.push(-X,0,-Z_);fq(q,m,c,a,b,c0,d,y);q.pop();const o=q.build(id+'_'+i+j,{cast:false});at(o,X,0,Z_);g_env.add(o)}};
const TC=2.5;
function terrain(){const col_=[new THREE.Color(0xe4c890),new THREE.Color(0xd2ae72),new THREE.Color(0xb8945c),new THREE.Color(0x8aa06a)],mk=(id,x0,z0,n,m,s,dy,skip)=>{const P=[],N_=[],Uv=[],C=[],I=[],cc=new THREE.Color();for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=x0+i*s,z=z0+j*s,e=s*.5,y=hgt(x,z);let d=dy;for(const [a,b,c,q] of PAVES)if(x>=a+s&&x<=b-s&&z>=c+s&&z<=q-s){d=-.35;break}P.push(x,y+d,z);const v=new THREE.Vector3(hgt(x-e,z)-hgt(x+e,z),2*e,hgt(x,z-e)-hgt(x,z+e)).normalize();N_.push(v.x,v.y,v.z);Uv.push(x/5.5,z/5.5);cc.copy(col_[0]).lerp(col_[1],clamp((1-v.y)*4+.25*Math.sin(x*.05+z*.03)));const f=pondF(x,z);if(f>-.62&&s<4)cc.lerp(col_[f>-.02?2:3],smooth(-.62,-.3,f)*(f>-.02?.8:.62));C.push(cc.r,cc.g,cc.b)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=x0+(i+.5)*s,z=z0+(j+.5)*s;if(skip(x,z))continue;const a=j*(n+1)+i;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const o=new THREE.Mesh(g,M.dune);o.name=id;o.receiveShadow=true;o.userData.dyn=true;o.renderOrder=0;g_env.add(o);return o};
 /* 近く:4つに分けて、見えない側は描かない。スロープの口は抜く */for(const [i,x,z] of[[0,-120,-110],[1,0,-110],[2,-120,10],[3,0,10]])mk('Ground_'+i,x,z,48,48,TC,0,(X,Z_)=>X>19&&X<40&&Z_>-11.3&&Z_<-4.8);
 /* 遠く:粗い砂丘の海 */mk('Ground_Far',-420,-410,60,60,14,-.9,(X,Z_)=>X>-114&&X<114&&Z_>-104&&Z_<124)}
/* 水面:浅い所は明るく透け、深い所はエメラルド */
const PWM=patch(new THREE.MeshStandardMaterial({name:'M_oasiswater',vertexColors:true,roughness:.07,metalness:.12,transparent:true,depthWrite:false}));
function pondWater(){const s=1.5,x0=-86,z0=-28,n=38,m=54,P=[],C=[],I=[],id={},c1=new THREE.Color(0x8fe6cf),c2=new THREE.Color(0x0f7f78),cc=new THREE.Color(),key=(i,j)=>{const k=i+j*100;if(id[k]!==undefined)return id[k];const x=x0+i*s,z=z0+j*s,d=pondD(x,z)+WY;P.push(x,WY,z);cc.copy(c1).lerp(c2,smooth(.05,1.25,d));C.push(cc.r,cc.g,cc.b,clamp(.2+d*1.4,0,.84));return id[k]=P.length/3-1};for(let j=0;j<m;j++)for(let i=0;i<n;i++){let w=0;for(const [a,b] of[[0,0],[1,0],[0,1],[1,1]])if(pondD(x0+(i+a)*s,z0+(j+b)*s)>-WY-.12)w++;if(!w)continue;const a=key(i,j),b=key(i+1,j),c=key(i,j+1),d=key(i+1,j+1);I.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,PWM);o.name='Oasis_Water';o.userData.fx=true;g_env.add(o);const p=g.attributes.position,nn=g.attributes.normal,b=p.array.slice();
 WFX.push((dt,t,q)=>{if(!g_env.visible||frame%3||q.x>40)return;const w=1+WS.wind*.35;for(let i=0;i<p.count;i++){const x=b[i*3],z=b[i*3+2],a=x*.9+t*1.1,c=z*1.15-t*.9,e=(x+z)*.55+t*1.7;p.setY(i,WY+.022*w*(Math.sin(a)+Math.sin(c)*.8+Math.sin(e)*.6));const nx=-.05*w*(Math.cos(a)+.5*Math.cos(e)),nz=-.05*w*(Math.cos(c)+.5*Math.cos(e));nn.setXYZ(i,nx,1,nz)}p.needsUpdate=true;nn.needsUpdate=true})}
/* 岸の x を、z を決めて外側から探す(dir=-1:東から西へ) */
const shoreX=(z,x,dir,d=.02)=>{for(let i=0;i<400;i++,x+=dir*.1)if(pondD(x,z)>-WY+d)return x;return x};
/* 屋外に置く。高さは地面に合わせる */
const OUT_=(o,x,z,ry=0,y)=>{at(o,x,y??hgt(x,z),z,ry);g_env.add(o);return o};
/* 世界座標のまま書いて、置き場所を中心にした1つの物にする(見えない方向を描かないため) */
const chunk=(id,cx,cz,f,y=0,o)=>{const b=new B();b.push(-cx,0,-cz);f(b);b.pop();const m=b.build(id,o);at(m,cx,y,cz);g_env.add(m);return m};
const ob=(x0,x1,z0,z1,h,tag='prop',y=0)=>addCol(x0,x1,y,y+h,z0,z1,tag);
/* 同じ形をたくさん置く。区画ごとに分ける */
const inst=(id,geoM,L,col_)=>{const by=new Map();for(const p of L){const k=Math.floor(p[0]/40)+'/'+Math.floor(p[2]/40);(by.get(k)||by.set(k,[]).get(k)).push(p)}let n=0;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();for(const [k,A] of by){const o=new THREE.InstancedMesh(geoM.geometry,geoM.material,A.length);o.name=id+'_'+n++;o.castShadow=Q!=='low';o.receiveShadow=true;A.forEach(([x,y,z,ry=0,s=1,tl=0],i)=>{o.setMatrixAt(i,m4.compose(new THREE.Vector3(x,y,z),q.setFromEuler(e.set(tl,ry,0)),new THREE.Vector3(s,s,s)))});o.computeBoundingSphere();g_env.add(o)}if(col_)for(const [x,y,z,,s=1] of L)addCol(x-col_*s,x+col_*s,y-.3,y+3,z-col_*s,z+col_*s,'tree')};
/* 屋外のランタン柱 */
let gln=0;const gardenLan=(x,z,o={})=>{const h=o.h||2.5,id='Garden_'+(gln++),b=new B(),y=o.y??hgt(x,z);b.box('sandb',0xe8d4a4,[.42,.36,.42],[0,.18,0],{ch:.03,j:0}).lathe('metal',0x4a3a22,[[.09,.36],[.05,.5],[.035,.7],[.03,h-.1],[.05,h]],[0,0,0],8).pipe('metal',0x4a3a22,[[0,h-.05,0],[0,h+.28,.02],[0,h+.36,.2],[0,h+.3,.36]],.02,6);const p=memo('gpost'+h,()=>b.build('GP'),id+'_Post');OUT_(p,x,z,o.ry||0,y);const l=moroc(id+'_L',1,o.c||0xffca80,.04),a=o.ry||0;OUT_(l,x+Math.sin(a)*.36,z+Math.cos(a)*.36,0,y+h+.3);ob(x-.14,x+.14,z-.14,z+.14,h,'post',y);light(id+'_Lamp',{circuit:'walk',color:0xffc27a,intensity:o.i||6,radius:o.r||9,bounce:.03,auto:isDusk,pos:v3([x+Math.sin(a)*.36,y+h-.1,z+Math.cos(a)*.36]),glow:l.userData.glow,halo:.45})};
/* 案内柱:複数の矢印 */
const guidePost=(id,x,z,L,ry=0)=>{const g=G(id),b=new B();b.cyl('wood',0x6a4024,.06,.075,2.7,[0,1.35,0],{seg:9}).sph('metal',GOLD,.09,[0,2.76,0],[1,1.2,1],9,7);g.add(b.build(id+'_Pole'));L.forEach(([t,c,dir],i)=>{const y=2.45-i*.3,w=1.25,q=new B(),s=dir==='→'?1:-1;q.prism('wood',0x7a4a2a,[[-w/2,-.12],[w/2,-.12],[w/2+.14,0],[w/2,.12],[-w/2,.12]].map(p=>[p[0]*s,p[1]]),.04,[s*.35,y,.06],{bevel:.006});g.add(q.build(id+'_B'+i));for(const f of[0,1]){const e=wallSign(id+'_T'+i+f,[(dir==='→')===!f?t+' →':'← '+t],w-.06,.2,c,'#fff2cc',256);e.position.set(s*.35,y,f?.034:.086);e.rotation.y=f?PI:0;g.add(e)}});OUT_(g,x,z,ry);ob(x-.09,x+.09,z-.09,z+.09,2.7,'post')};
/* 枯れ木・低木・岩 */
const deadTree=(b,x,y,z,s=1)=>{b.push(x,y,z,x);b.cyl('woodraw',0x8a7250,.08*s,.2*s,1.7*s,[0,.8*s,0],{seg:6,flat:true,r:[.1,0,.08]});for(const [a,h,l,u] of[[0,1.2,1.1,.8],[2.2,1.5,.9,.9],[4.1,1.0,.8,.5],[5.2,1.6,.7,1.0]]){const q=[Math.sin(a)*l*s,(h+u)*s,Math.cos(a)*l*s];b.rod('woodraw',0x8a7250,[0,h*s,0],q,.05*s,5).rod('woodraw',0x9a8260,q,[q[0]*1.4,q[1]+.35*s,q[2]*1.2],.025*s,4).rod('woodraw',0x9a8260,q,[q[0]*1.1+.2,q[1]+.4*s,q[2]*1.5],.02*s,4)}b.pop()};
const rockGeo=(b,x,y,z,s,c=0xb88e5c,sq=.7)=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z_=p.getZ(i),k=.82+.2*Math.sin(X*3.1+x)*Math.cos(Z_*2.7+z)+.12*Math.sin(Y*5+x*2);p.setXYZ(i,X*k*s,Math.max(-.4,Y*k)*s*sq,Z_*k*s)}g.computeVertexNormals();g.translate(x,y,z);b.geo('stone',jit(c,.05),g)};

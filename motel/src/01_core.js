/* ============================================================
   01 CORE — 乱数 / 共有テクスチャ / 共有マテリアル / ジオメトリビルダー
   単位は 1 = 1m。+X=東, +Z=南(道路側), Y=上。
   ============================================================ */
const PI=Math.PI, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let _seed=20261227;
const rnd=()=>{_seed|=0;_seed=_seed+0x6D2B79F5|0;let t=Math.imul(_seed^_seed>>>15,1|_seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)];

/* ---------- レイアウト定数(増築時はここを変える) ---------- */
const FY=.15;            // 室内床の高さ
const CEIL=2.75;         // 天井の高さ(床から2.6m)
const WALLTOP=3.2;       // 外壁上端(屋根下端)
const DEPTH=8.4;         // 建物の奥行き
const ZDIV=-5;           // 管理棟の前後を分ける壁
const ROOMW=4.5;         // 客室モジュール幅
const ROOMS=4;           // 客室数(増やすと東へ延びる)
const FHX=-14;           // 管理棟の西端
const EAST=ROOMW*ROOMS;
const WALK=2.3;          // 共用通路の奥行き
const roofY=z=>4.4-Math.abs(z+4.2)*.28;

/* ---------- 共有ライト用ユニフォーム ---------- */
const NL=window.__NL||24;
const vec3s=()=>Array.from({length:NL},()=>new THREE.Vector3()), vec4s=()=>Array.from({length:NL},()=>new THREE.Vector4());
const U={uLP:{value:vec4s()},uLC:{value:vec4s()},uLA:{value:vec3s()},uLB:{value:vec3s()},uEA:{value:vec3s()},uEB:{value:vec3s()},uLN:{value:0},
 uBA:{value:new THREE.Vector3(FHX+.1,.12,-DEPTH+.1)},uBB:{value:new THREE.Vector3(EAST-.1,CEIL+.1,-.1)},uIn:{value:.3},
 uHA:{value:new THREE.Vector3()},uHB:{value:new THREE.Vector3()},uHP:{value:new THREE.Vector4(0,0,0,1)},uHEA:{value:new THREE.Vector3()},uHEB:{value:new THREE.Vector3()}};
const LIGHT_PARS=`
varying vec3 vWPos;
uniform vec4 uLP[${NL}];uniform vec4 uLC[${NL}];uniform vec3 uLA[${NL}];uniform vec3 uLB[${NL}];uniform vec3 uEA[${NL}];uniform vec3 uEB[${NL}];
uniform int uLN;uniform vec3 uBA;uniform vec3 uBB;uniform float uIn;uniform vec3 uHA;uniform vec3 uHB;uniform vec4 uHP;uniform vec3 uHEA;uniform vec3 uHEB;
bool inBox(vec3 p,vec3 a,vec3 b){return all(greaterThan(p,a))&&all(lessThan(p,b));}
float fallOff(float l,float r){float f=l/r;f=clamp(1.-f*f*f*f,0.,1.);return f*f/(1.+l*l*.55);}
`;
let _lfb=THREE.ShaderChunk.lights_fragment_begin.replace('RE_Direct( directLight, geometryPosition',
`vec3 hp_=vWPos+inverseTransformDirection(geometryNormal,viewMatrix)*.05;
 directLight.color*=(inBox(hp_,uHA,uHB)&&!inBox(hp_,uHEA,uHEB))?fallOff(distance(uHP.xyz,vWPos),uHP.w):0.;
 RE_Direct( directLight, geometryPosition`);
_lfb+=`
{ vec3 wn=inverseTransformDirection(geometryNormal,viewMatrix); vec3 p=vWPos+wn*.05; vec3 bounce=vec3(0.);
  #if defined(RE_IndirectDiffuse)
  if(inBox(p,uBA,uBB)) irradiance*=uIn;
  #endif
  IncidentLight dl; dl.visible=true;
  for(int i=0;i<${NL};i++){ if(i>=uLN)break;
    vec3 d=uLP[i].xyz-vWPos; float l=dot(d,d); if(l>uLP[i].w*uLP[i].w)continue; l=sqrt(l);
    if(!inBox(p,uLA[i],uLB[i]))continue; if(inBox(p,uEA[i],uEB[i]))continue;
    float a=fallOff(l,uLP[i].w); vec3 c=uLC[i].rgb;
    dl.color=c*a; dl.direction=normalize((viewMatrix*vec4(d,0.)).xyz);
    RE_Direct( dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
    float k=l/uLP[i].w; bounce+=c*uLC[i].w*(1.-k*k)*(.75+.25*wn.y*sign(d.y));
  }
  // 影付き主照明の照り返し
  if(inBox(p,uHA,uHB)&&!inBox(p,uHEA,uHEB)){
  #if NUM_POINT_LIGHTS > 0
    bounce+=pointLights[0].color*.13;
  #endif
  }
  #if defined(RE_IndirectDiffuse)
  irradiance+=bounce;
  #endif
}`;
function patch(m){ m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;')
   .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wp_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp_=instanceMatrix*wp_;\n#endif\nvWPos=(modelMatrix*wp_).xyz;}');
  s.fragmentShader=s.fragmentShader.replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n'+LIGHT_PARS).replace('#include <lights_fragment_begin>',_lfb);};
  m.customProgramCacheKey=()=>'motel'; return m; }

/* ---------- 共有テクスチャ(白ベース。色は頂点カラーで付ける) ---------- */
function ctex(size,draw,srgb=true){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
function noise(g,s,n,a,b,al){for(let i=0;i<n;i++){const v=rr(a,b)|0;g.fillStyle=`rgba(${v},${v},${v},${al})`;const r=rr(1,s*.012);g.fillRect(rnd()*s,rnd()*s,r,r)}}
function blotch(g,s,n,dark,al){for(let i=0;i<n;i++){const x=rnd()*s,y=rnd()*s,r=rr(s*.05,s*.22);for(const ox of[-s,0,s])for(const oy of[-s,0,s]){const G=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);G.addColorStop(0,`rgba(${dark},${al})`);G.addColorStop(1,`rgba(${dark},0)`);g.fillStyle=G;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}}
const fill=(g,s,c)=>{g.fillStyle=c;g.fillRect(0,0,s,s)};
const TX={
 siding:ctex(512,(g,s)=>{fill(g,s,'#f4f4f2');const n=8,h=s/n;for(let i=0;i<n;i++){const y=i*h;const G=g.createLinearGradient(0,y,0,y+h);G.addColorStop(0,'#cfcdc8');G.addColorStop(.1,'#efeeea');G.addColorStop(.86,'#fbfbf9');G.addColorStop(.9,'#8d8a84');G.addColorStop(1,'#77746e');g.fillStyle=G;g.fillRect(0,y,s,h);
   g.fillStyle='rgba(90,85,75,.4)';g.fillRect((i*197)%s,y,2,h*.9);
   for(let k=0;k<16;k++){g.fillStyle=`rgba(120,110,90,${rr(.03,.12)})`;g.fillRect(rnd()*s,y+rnd()*h*.8,rr(20,120),1)}
   if(i%3===1){g.fillStyle='rgba(150,130,104,.2)';g.beginPath();const x=rnd()*s,yy=y+h*.8;g.moveTo(x,yy);g.lineTo(x+rr(4,14),yy-rr(2,7));g.lineTo(x+rr(14,26),yy);g.fill()}}
   blotch(g,s,8,'120,105,80',.1)}),
 plaster:ctex(256,(g,s)=>{fill(g,s,'#f6f6f4');noise(g,s,1600,215,255,.3);blotch(g,s,6,'130,115,90',.07)}),
 wood:ctex(512,(g,s)=>{fill(g,s,'#e9e5df');for(let i=0;i<150;i++){const y=rnd()*s,a=rr(.05,.24);g.strokeStyle=`rgba(${70+rnd()*40|0},50,30,${a})`;g.lineWidth=rr(.6,3);g.beginPath();const k=rr(1,7),p=rnd()*6;for(let x=0;x<=s;x+=16)g.lineTo(x,y+Math.sin(x/s*2*PI+p)*k);g.stroke()}
   for(let i=0;i<4;i++){const x=rnd()*s,y=rnd()*s;for(let r=1;r<5;r++){g.strokeStyle='rgba(70,45,25,.28)';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,r*5,r*2,0,0,7);g.stroke()}}}),
 plank:ctex(512,(g,s)=>{const n=6,h=s/n;for(let i=0;i<n;i++){const v=rr(205,248)|0;g.fillStyle=`rgb(${v},${v-5},${v-12})`;g.fillRect(0,i*h,s,h);for(let k=0;k<18;k++){g.strokeStyle=`rgba(80,55,30,${rr(.05,.2)})`;g.lineWidth=rr(.5,2);const y=i*h+rnd()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(s*.3,y+rr(-4,4),s*.6,y+rr(-4,4),s,y);g.stroke()}g.fillStyle='rgba(35,22,12,.75)';g.fillRect(0,i*h,s,2.5);g.fillRect((i*211+60)%s,i*h,2.5,h)}blotch(g,s,6,'60,40,20',.1)}),
 shingle:ctex(512,(g,s)=>{fill(g,s,'#777');const n=8,h=s/n,w=s/6;for(let j=0;j<n;j++)for(let i=-1;i<7;i++){const v=rr(170,250)|0;g.fillStyle=`rgb(${v},${v},${v-4})`;const x=i*w+(j%2)*w/2;g.fillRect(x+1.5,j*h,w-3,h-5);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x,j*h+h-7,w,7)}noise(g,s,5000,90,230,.28);blotch(g,s,7,'50,60,30',.16)}),
 carpet:ctex(256,(g,s)=>{fill(g,s,'#e6e6e6');noise(g,s,9000,150,255,.4);g.strokeStyle='rgba(40,30,20,.17)';g.lineWidth=5;for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.save();g.translate((i+.5)*s/4,(j+.5)*s/4);g.rotate(PI/4);g.strokeRect(-s/14,-s/14,s/7,s/7);g.restore()}blotch(g,s,3,'60,40,20',.13)}),
 tile:ctex(256,(g,s)=>{fill(g,s,'#a8a49b');const n=4,h=s/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=rr(232,252)|0;g.fillStyle=`rgb(${v},${v},${v-2})`;g.fillRect(i*h+2,j*h+2,h-4,h-4);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(i*h+4,j*h+4,h-8,3)}}),
 check:ctex(256,(g,s)=>{const h=s/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(i+j)%2?rr(238,252):rr(120,136);g.fillStyle=`rgb(${v|0},${v|0},${v-6|0})`;g.fillRect(i*h,j*h,h,h);g.strokeStyle='rgba(60,50,40,.4)';g.strokeRect(i*h,j*h,h,h)}noise(g,s,900,90,220,.1);blotch(g,s,5,'70,55,30',.14)}),
 concrete:ctex(512,(g,s)=>{fill(g,s,'#dcdad5');noise(g,s,7000,150,250,.12);blotch(g,s,10,'80,75,60',.15);g.strokeStyle='rgba(50,45,40,.45)';g.lineWidth=1.3;for(let i=0;i<3;i++){let x=rnd()*s,y=rnd()*s;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){x+=rr(-22,30);y+=rr(-10,26);g.lineTo(x,y)}g.stroke()}}),
 asphalt:ctex(512,(g,s)=>{fill(g,s,'#cfcfcf');noise(g,s,16000,90,255,.35);blotch(g,s,8,'40,40,45',.07)}),
 grass:ctex(512,(g,s)=>{fill(g,s,'#c9c9bd');for(let i=0;i<9000;i++){const v=rr(130,250)|0;g.strokeStyle=`rgba(${v},${v},${v*.8|0},.5)`;g.lineWidth=1;const x=rnd()*s,y=rnd()*s;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-4,4),y-rr(3,9));g.stroke()}blotch(g,s,14,'90,80,40',.2)}),
 fabric:ctex(128,(g,s)=>{fill(g,s,'#efefef');for(let i=0;i<s;i+=4){g.fillStyle=`rgba(80,80,80,${rr(.05,.13)})`;g.fillRect(i,0,2,s);g.fillRect(0,i,s,2)}}),
 rust:ctex(256,(g,s)=>{fill(g,s,'#e4e0da');blotch(g,s,14,'135,72,36',.2);noise(g,s,1200,120,210,.14);blotch(g,s,7,'95,48,22',.3)}),
};
/* ---------- 共有マテリアル(全オブジェクトでこの種類だけを使う) ---------- */
const MATDEF={
 siding:{t:'siding',s:1.5,r:.85,b:1.4,w:1}, plaster:{t:'plaster',s:2,r:.94}, wood:{t:'wood',s:1.1,r:.62}, woodraw:{t:'wood',s:1.1,r:.92}, plank:{t:'plank',s:1.2,r:.6,b:.6,w:1},
 shingle:{t:'shingle',s:1.5,r:.95,b:2.5,w:1}, carpet:{t:'carpet',s:1.5,r:1,w:1}, tile:{t:'tile',s:.6,r:.28,b:.5,w:1}, check:{t:'check',s:1.4,r:.45,w:1}, concrete:{t:'concrete',s:2.25,r:.95,b:.7,w:1},
 asphalt:{t:'asphalt',s:3.5,r:.96,b:1,w:1}, grass:{t:'grass',s:3.2,r:1,w:1}, fabric:{t:'fabric',s:.25,r:1}, rust:{t:'rust',s:.8,r:.7,m:.25},
 matte:{r:.88}, satin:{r:.42}, gloss:{r:.16}, metal:{r:.36,m:.45}, foliage:{r:1}};
const M={}, MSCALE={};
for(const k in MATDEF){const d=MATDEF[k];const o={name:'M_'+k,vertexColors:true,roughness:d.r,metalness:d.m||0};
  if(d.t){o.map=TX[d.t];if(d.b){o.bumpMap=TX[d.t];o.bumpScale=d.b}}
  if(k==='fabric'||k==='foliage')o.side=THREE.DoubleSide;
  M[k]=patch(new THREE.MeshStandardMaterial(o));MSCALE[k]=d.s||1}
M.glass=patch(new THREE.MeshStandardMaterial({name:'M_glass',color:0x6f8488,roughness:.05,metalness:.1,transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide}));
MSCALE.glass=1;
const emi=(name,c)=>{const m=new THREE.MeshBasicMaterial({name:'E_'+name,color:c});m.userData.base=new THREE.Color(c);return m};

/* ---------- ジオメトリビルダー:複数の部品を1オブジェクトに結合 ---------- */
const _c=new THREE.Color(), cc={};
const col=h=>cc[h]||(cc[h]=new THREE.Color(h));
const jit=(h,a=.04)=>{const c=col(h).clone();const k=1+rr(-a,a);return c.multiplyScalar(k)};
class B{
 constructor(){this.p=new Map();this.m=[new THREE.Matrix4()]}
 slot(mat){let a=this.p.get(mat);if(!a)this.p.set(mat,a={pos:[],nor:[],uv:[],col:[]});return a}
 push(x=0,y=0,z=0,ry=0,rx=0,rz=0){const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1));this.m.push(this.m.at(-1).clone().multiply(m));return this}
 pop(){this.m.pop();return this}
 /* 三角形列を追加。grain: 木目方向の軸 0/1/2 */
 tri(mat,pos,nor,colr,{uv,grain=0,smoothCol}={}){const a=this.slot(mat),m=this.m.at(-1),nm=new THREE.Matrix3().getNormalMatrix(m),v=new THREE.Vector3(),n=new THREE.Vector3();
  const s=MSCALE[mat]||1,world=MATDEF[mat]?.w,ou=world?0:rnd()*5,ov=world?0:rnd()*5;
  for(let i=0;i<pos.length;i+=3){v.set(pos[i],pos[i+1],pos[i+2]);n.set(nor[i],nor[i+1],nor[i+2]);
   const lx=v.x,ly=v.y,lz=v.z,ln=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)];
   v.applyMatrix4(m);n.applyMatrix3(nm).normalize();a.pos.push(v.x,v.y,v.z);a.nor.push(n.x,n.y,n.z);
   if(uv)a.uv.push(uv[i/3*2],uv[i/3*2+1]);
   else if(world){const j=i-i%9;let fx=(nor[j]+nor[j+3]+nor[j+6]),fy=(nor[j+1]+nor[j+4]+nor[j+7]),fz=(nor[j+2]+nor[j+5]+nor[j+8]);const w=new THREE.Vector3(fx,fy,fz).applyMatrix3(nm);const X=Math.abs(w.x),Y=Math.abs(w.y),Z=Math.abs(w.z);
     if(Y>=X&&Y>=Z)a.uv.push(v.x/s,-v.z/s);else if(X>Z)a.uv.push(v.z/s,v.y/s);else a.uv.push(v.x/s,v.y/s)}
   else{const L=[lx,ly,lz],d=ln[0]>.6?0:ln[1]>.6?1:2;let u=grain===d?(d+1)%3:grain,w=3-d-u;a.uv.push(L[u]/s+ou,L[w]/s*(MATDEF[mat]?.t==='wood'?2:1)+ov)}
   const C=smoothCol?smoothCol(lx,ly,lz,n):colr;a.col.push(C.r,C.g,C.b)}
  return this}
 geo(mat,colr,g,o){g=g.index?g.toNonIndexed():g;return this.tri(mat,g.attributes.position.array,g.attributes.normal.array,typeof colr==='object'?colr:jit(colr,.025),o)}
 /* 面取り箱。中心基準。wear: 角の擦れ(明るくなる量) */
 box(mat,c,[w,h,d],[x,y,z]=[0,0,0],{r,ch=.006,wear=.12,grain,j=.035}={}){
  if(r)this.push(x,y,z,r[1]||0,r[0]||0,r[2]||0),x=y=z=0;
  const C=typeof c==='object'?c:jit(c,j),E=C.clone().multiplyScalar(1+wear*.7).lerp(col(0xd8c4a0),wear*.13);
  const H=[w/2,h/2,d/2],k=Math.min(ch,H[0]*.5,H[1]*.5,H[2]*.5);if(grain===undefined)grain=w>=h&&w>=d?0:h>=d?1:2;
  const pos=[],nor=[],ep=[],en=[];
  const quad=(P,N,a,b,c,d,n)=>{for(const q of[a,b,c,a,c,d])P.push(q[0]+x,q[1]+y,q[2]+z);for(let i=0;i<6;i++)N.push(...n)};
  const pt=(ax,s,u,su,v,sv,iu,iv,ia)=>{const q=[0,0,0];q[ax]=s*(H[ax]-ia);q[u]=su*(H[u]-iu);q[v]=sv*(H[v]-iv);return q};
  for(let ax=0;ax<3;ax++)for(const s of[1,-1]){const u=(ax+1)%3,v=(ax+2)%3,n=[0,0,0];n[ax]=s;let q=[pt(ax,s,u,-1,v,-1,k,k,0),pt(ax,s,u,1,v,-1,k,k,0),pt(ax,s,u,1,v,1,k,k,0),pt(ax,s,u,-1,v,1,k,k,0)];if(s<0)q.reverse();quad(pos,nor,...q,n)}
  if(k>.0015){const q2=Math.SQRT1_2,q3=1/Math.sqrt(3);
   for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3;for(const su of[1,-1])for(const sv of[1,-1]){const n=[0,0,0];n[u]=su*q2;n[v]=sv*q2;
     const mk=(a,onU)=>{const q=[0,0,0];q[ax]=a*(H[ax]-k);q[u]=su*(H[u]-(onU?0:k));q[v]=sv*(H[v]-(onU?k:0));return q};
     let q=[mk(-1,true),mk(1,true),mk(1,false),mk(-1,false)];if(su*sv>0)q.reverse();quad(ep,en,...q,n)}}
   if(k>.012)for(const a of[1,-1])for(const b of[1,-1])for(const e of[1,-1]){let t=[[a*H[0],b*(H[1]-k),e*(H[2]-k)],[a*(H[0]-k),b*H[1],e*(H[2]-k)],[a*(H[0]-k),b*(H[1]-k),e*H[2]]];if(a*b*e<0)t.reverse();for(const q of t){ep.push(q[0]+x,q[1]+y,q[2]+z);en.push(a*q3,b*q3,e*q3)}}
  }
  /* world系の面UVは三角形ごとに計算するので順序維持でOK */
  this.tri(mat,pos,nor,C,{grain});if(ep.length)this.tri(mat,ep,en,E,{grain});
  if(r)this.pop();return this}
 cyl(mat,c,rt,rb,h,[x,y,z]=[0,0,0],{seg=12,r,open=false,flat=false}={}){this.push(x,y,z,r?.[1]||0,r?.[0]||0,r?.[2]||0);const g=new THREE.CylinderGeometry(rt,rb,h,seg,1,open);let q=g.toNonIndexed();if(flat){q.computeVertexNormals()}this.geo(mat,c,q,{grain:1});return this.pop()}
 sph(mat,c,r,[x,y,z]=[0,0,0],[sx,sy,sz]=[1,1,1],ws=12,hs=8){const g=new THREE.SphereGeometry(r,ws,hs);g.scale(sx,sy,sz);g.translate(x,y,z);return this.geo(mat,c,g)}
 lathe(mat,c,pts,[x,y,z]=[0,0,0],seg=14){const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.translate(x,y,z);return this.geo(mat,c,g)}
 torus(mat,c,R,r,[x,y,z]=[0,0,0],rot=[0,0,0],arc=2*PI,ts=16){const g=new THREE.TorusGeometry(R,r,6,ts,arc);this.push(x,y,z,rot[1],rot[0],rot[2]);this.geo(mat,c,g);return this.pop()}
 /* 2点間の棒 */
 rod(mat,c,a,b,r=.02,seg=8){const A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b),d=Bv.clone().sub(A),L=d.length();const g=new THREE.CylinderGeometry(r,r,L,seg);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate((A.x+Bv.x)/2,(A.y+Bv.y)/2,(A.z+Bv.z)/2);return this.geo(mat,c,g,{grain:1})}
 pipe(mat,c,pts,r=.02,seg=8){for(let i=0;i<pts.length-1;i++){this.rod(mat,c,pts[i],pts[i+1],r,seg);if(i)this.sph(mat,c,r*1.12,pts[i],[1,1,1],8,6)}return this}
 /* 断面ポリゴンを押し出し(xy断面→z方向) */
 prism(mat,c,pts,d,[x,y,z]=[0,0,0],{bevel=0,r}={}){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ExtrudeGeometry(s,{depth:d-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:1});g.translate(0,0,-d/2+bevel);this.push(x,y,z,r?.[1]||0,r?.[0]||0,r?.[2]||0);this.geo(mat,c,g);return this.pop()}
 quad(mat,c,a,b,cc_,d,o){const A=new THREE.Vector3(...a),n=new THREE.Vector3(...b).sub(A).cross(new THREE.Vector3(...cc_).sub(A)).normalize();const pos=[...a,...b,...cc_,...a,...cc_,...d],nor=[];for(let i=0;i<6;i++)nor.push(n.x,n.y,n.z);return this.tri(mat,pos,nor,typeof c==='object'?c:jit(c,.01),o)}
 build(name,{cast=true,recv=true}={}){const mats=[],g=new THREE.BufferGeometry();let n=0;const P=[],N=[],V=[],C=[];
  for(const [k,a] of this.p){const cnt=a.pos.length/3;if(!cnt)continue;g.addGroup(n,cnt,mats.length);mats.push(typeof k==='string'?M[k]:k);n+=cnt;P.push(a.pos);N.push(a.nor);V.push(a.uv);C.push(a.col)}
  const f=(A,s)=>{const o=new Float32Array(n*s);let i=0;for(const a of A){o.set(a,i);i+=a.length}return new THREE.BufferAttribute(o,s)};
  g.setAttribute('position',f(P,3));g.setAttribute('normal',f(N,3));g.setAttribute('uv',f(V,2));g.setAttribute('color',f(C,3));
  if(mats.length===1)g.clearGroups();
  const m=new THREE.Mesh(g,mats.length===1?mats[0]:mats);m.name=name;m.castShadow=cast;m.receiveShadow=recv;return m}
}
const G=(name,...ch)=>{const g=new THREE.Group();g.name=name;if(ch.length)g.add(...ch);return g};
const at=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;return o};

/* ---------- 布(ベッド・カーテン) ---------- */
function clothGeo(nx,nz,f){const g=new THREE.PlaneGeometry(1,1,nx,nz);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getZ(i)+.5,q=f(u,v);p.setXYZ(i,q[0],q[1],q[2])}g.computeVertexNormals();return g}

/* ---------- 接地影(1つのInstancedMeshに集約) ---------- */
const blobs=[];
const addBlob=(o,w,d,a=.55)=>{if(window.__noreg)return o;blobs.push({o,w,d,a});return o};

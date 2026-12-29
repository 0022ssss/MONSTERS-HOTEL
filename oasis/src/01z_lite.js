/* ============================================================
   LITE — 画質「軽い」専用。形・質感・影を減らして、古い機種でも動くようにする。
   ほかの画質では何もしない。物の配置を決める乱数は、ほかの画質と同じ数だけ使う
   (協力プレーで、画質の違う人どうしの物の位置がずれないように)
   ============================================================ */
if(window.__Q==='low'){const P=B.prototype,O={box:P.box,cyl:P.cyl,sph:P.sph,lathe:P.lathe,prism:P.prism,build:P.build};
 const eat=mat=>{if(!MATDEF[mat]?.w){rnd();rnd()}},sg=(n,k,lo)=>Math.min(n,Math.max(lo,Math.round(n*k)));
 /* 角の丸めは省く。大きな丸めはその形の特徴なので残す */
 P.box=function(mat,c,s,p,o={}){const k=Math.min(o.ch??.006,s[0]*.25,s[1]*.25,s[2]*.25);if(k>.034||k<=.0015)return O.box.call(this,mat,c,s,p,o);O.box.call(this,mat,c,s,p,{...o,ch:0});eat(mat);return this};
 P.cyl=function(mat,c,rt,rb,h,p,o={}){return O.cyl.call(this,mat,c,rt,rb,h,p,{...o,seg:sg(o.seg??12,Math.max(rt,rb)>.6?.75:.55,5)})};
 P.sph=function(mat,c,r,p,s,ws=12,hs=8){return O.sph.call(this,mat,c,r,p,s,sg(ws,r>.09?.75:.55,5),sg(hs,r>.09?.75:.55,4))};
 P.lathe=function(mat,c,pts,p,seg=14){return O.lathe.call(this,mat,c,pts,p,sg(seg,.6,6))};
 P.torus=function(mat,c,R,r,[x,y,z]=[0,0,0],rot=[0,0,0],arc=2*PI,ts=16){const g=new THREE.TorusGeometry(R,r,4,sg(ts,.65,6),arc);this.push(x,y,z,rot[1],rot[0],rot[2]);this.geo(mat,c,g);return this.pop()};
 P.rod=function(mat,c,a,b,r=.02,seg=8){const A=new THREE.Vector3(...a),E_=new THREE.Vector3(...b),d=E_.clone().sub(A),L=d.length(),g=new THREE.CylinderGeometry(r,r,L,sg(seg,.55,r<.03?3:5),1,r<.03);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate((A.x+E_.x)/2,(A.y+E_.y)/2,(A.z+E_.z)/2);return this.geo(mat,c,g,{grain:1})};
 P.pipe=function(mat,c,pts,r=.02,seg=8){for(let i=0;i<pts.length-1;i++){this.rod(mat,c,pts[i],pts[i+1],r,seg);if(i){if(r>.04)this.sph(mat,c,r*1.12,pts[i],[1,1,1],8,6);else{if(typeof c!=='object')rnd();eat(mat)}}}return this};
 P.prism=function(mat,c,pts,d,p,o={}){return O.prism.call(this,mat,c,pts,d,p,(o.bevel||0)<.03?{...o,bevel:0}:o)};
 /* 向きと色は半分の大きさで持つ */
 P.build=function(...a){const m=O.build.apply(this,a),g=m.geometry.attributes;for(const [k,T_,s] of[['normal',Int16Array,32767],['color',Uint16Array,65535]]){const f=g[k]?.array;if(!(f instanceof Float32Array))continue;const q=new T_(f.length);for(let i=0;i<f.length;i++)q[i]=Math.max(-s,Math.min(s,Math.round(f[i]*s)));m.geometry.setAttribute(k,new THREE.BufferAttribute(q,3,true))}return m};
 /* 模様は半分の大きさ、斜めのぼけ止めは切る */
 for(const k in TX){const t=TX[k],c=t.image;t.anisotropy=1;if(!c?.getContext||c.width<256)continue;const n=document.createElement('canvas');n.width=c.width/2;n.height=c.height/2;const g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,n.width,n.height);t.image=n;t.needsUpdate=true;c.width=c.height=0}
 for(const k in M)if(M[k].bumpMap)M[k].bumpMap=null;
 /* 光の計算は「当たった量」だけ。つや・映り込み・凹凸は計算しない */
 const C=THREE.ShaderChunk;C.bumpmap_pars_fragment='';C.normal_fragment_maps='';C.clearcoat_normal_fragment_begin='';C.clearcoat_normal_fragment_maps='';
 C.lights_physical_pars_fragment=`struct PhysicalMaterial{vec3 diffuseColor;vec3 specularColor;float roughness;float specularF90;};
void RE_Direct_Lite(const in IncidentLight l,const in vec3 gp,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial m,inout ReflectedLight r){r.directDiffuse+=saturate(dot(n,l.direction))*l.color*RECIPROCAL_PI*m.diffuseColor;}
void RE_IndirectDiffuse_Lite(const in vec3 irr,const in vec3 gp,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial m,inout ReflectedLight r){r.indirectDiffuse+=irr*RECIPROCAL_PI*m.diffuseColor;}
#define RE_Direct RE_Direct_Lite
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lite
float computeSpecularOcclusion(const in float a,const in float b,const in float c){return 1.;}`;
 C.lights_physical_fragment='PhysicalMaterial material;material.diffuseColor=diffuseColor.rgb*(1.-metalnessFactor*.45);material.specularColor=vec3(.04);material.roughness=1.;material.specularF90=1.;';
 /* 影を描かないかわりに、日差しは建物の中へ入れない */
 _lfb=_lfb.replace('getDirectionalLightInfo( directionalLight, directLight );',m=>m+`\n{vec3 q_=vWPos+inverseTransformDirection(geometryNormal,viewMatrix)*.05;if(${/bool indoor\(/.test(LIGHT_PARS)?'indoor(q_)':'inBox(q_,uBA,uBB)'})directLight.color*=.12;}`)}

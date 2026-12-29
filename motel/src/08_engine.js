/* ============================================================
   08 MAIN — 描画 / 一人称操作 / UI / 演出API
   ============================================================ */
const $=id=>document.getElementById(id);
const touch=matchMedia('(pointer:coarse)').matches;
let Q=window.__Q; // 'low' | 'mid' | 'high'
const canvas=$('view');
const renderer=new THREE.WebGLRenderer({canvas,antialias:Q!=='low',powerPreference:'high-performance'});
renderer.shadowMap.enabled=Q!=='low';renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;
let pr=Math.min(devicePixelRatio||1,Q==='high'?1.75:Q==='mid'?1.25:1);renderer.setPixelRatio(pr);
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x0c141d,.015);
const cam=new THREE.PerspectiveCamera(68,1,.05,480);cam.rotation.order='YXZ';scene.add(cam);
const hemi=new THREE.HemisphereLight(0xffffff,0x4a4030,1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=Q!=='low';const sm=Q==='high'?4096:Q==='mid'?3072:2048;sun.shadow.mapSize.set(sm,sm);Object.assign(sun.shadow.camera,{left:-30,right:30,top:26,bottom:-26,near:5,far:140});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.autoUpdate=false;scene.add(sun,sun.target);sun.target.position.set(1,0,0);
const hero=new THREE.PointLight(0xffffff,1,0,0);hero.castShadow=Q!=='low';hero.shadow.mapSize.set(Q==='high'?1024:512,Q==='high'?1024:512);hero.shadow.camera.near=.06;hero.shadow.camera.far=17;hero.shadow.bias=-.004;hero.shadow.normalBias=.02;hero.shadow.radius=3;hero.shadow.autoUpdate=false;scene.add(hero);
const torch=new THREE.SpotLight(0xfff0d8,0,24,.46,.55,1.1);torch.castShadow=Q!=='low';torch.shadow.mapSize.set(1024,1024);torch.shadow.camera.near=.2;torch.shadow.bias=-.002;torch.shadow.normalBias=.02;torch.shadow.autoUpdate=false;cam.add(torch,torch.target);torch.position.set(.18,-.2,.05);torch.target.position.set(0,-.04,-4);let torchOn=false;

/* ---------- 組み立て ---------- */
frontHouse();for(let i=0;i<ROOMS;i++)roomModule(i);buildWorld();
scene.add(sky,root);root.updateMatrixWorld(true);late.forEach(f=>f());root.updateMatrixWorld(true);
root.traverse(o=>{if(o.userData.nocast)o.castShadow=false});
/* 壁の芯:内外の壁紙のあいだを実体で埋め、角の隙間から外が見えないようにする */
{const W=[];root.traverse(o=>{if(/_Window(_Side|_\d+)?$|^(.*)_Window|Gable_Window|Pass_Counter/.test(o.name)&&o.children.length&&!W.some(q=>q.o===o||(function(p){for(;p;p=p.parent)if(p===q.o)return true;return false})(o)))W.push({o,b:new THREE.Box3().setFromObject(o)})});const C=[new B()];let n=0;const I=.03;
 for(const c of colliders){if(!/^(wall|party)$/.test(c.tag||''))continue;const dx=c.x1-c.x0,dz=c.z1-c.z0;if(Math.min(dx,dz)<I*2+.02||Math.min(dx,dz)>.45)continue;const X=dx>dz,a0=(X?c.x0:c.z0)+I,a1=(X?c.x1:c.z1)-I,cut=[];for(const w of W){const b=w.b;if(b.max.x<c.x0-.02||b.min.x>c.x1+.02||b.max.z<c.z0-.02||b.min.z>c.z1+.02||b.max.y<c.y0||b.min.y>c.y1)continue;const u0=X?b.min.x:b.min.z,u1=X?b.max.x:b.max.z;if(u1-u0<.25)continue;cut.push([Math.max(a0,u0-.02),Math.min(a1,u1+.02),b.min.y,b.max.y])}cut.sort((p,q)=>p[0]-q[0]);
  const put=(u0,u1,y0,y1)=>{if(u1-u0<.012||y1-y0<.02)return;n++;y0+=y0>.2?.015:0;y1-=.015;const L=u1-u0,q=C[0];q.box('wood',0x6b4a30,X?[L,y1-y0,dz-I*2]:[dx-I*2,y1-y0,L],X?[(u0+u1)/2,(y0+y1)/2,(c.z0+c.z1)/2]:[(c.x0+c.x1)/2,(y0+y1)/2,(u0+u1)/2],{ch:0})};
  let u=a0;for(const [p,q,y0,y1] of cut){put(u,p,c.y0,c.y1);put(Math.max(u,p),q,c.y0,y0);put(Math.max(u,p),q,y1,c.y1);u=Math.max(u,q)}put(u,a1,c.y0,c.y1)}
 C.forEach((q,i)=>{const m=q.build('Wall_Core_'+(i+1),{cast:false});root.add(m);m.updateMatrixWorld(true)});window.__core=n}
/* 接地影 */
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),im=g.createImageData(64,64);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const dx=Math.max(0,Math.abs(x-31.5)/32-.52)/.48,dy=Math.max(0,Math.abs(y-31.5)/32-.52)/.48,d=clamp(1-Math.hypot(dx,dy));im.data[(y*64+x)*4+3]=255*d*d*(3-2*d)}g.putImageData(im,0,0);return new THREE.CanvasTexture(c)})();
const blobM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({name:'FX_Contact',map:blobTex,color:0x0a0705,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),blobs.length);blobM.name='FX_ContactShadows';blobM.frustumCulled=false;blobM.renderOrder=1;
function setBlobs(){const m=new THREE.Matrix4(),s=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();blobs.forEach((b,i)=>{b.o.updateWorldMatrix(true,false);p.setFromMatrixPosition(b.o.matrixWorld);b.o.getWorldQuaternion(q);e.setFromQuaternion(q,'YXZ');q.setFromEuler(e.set(0,e.y,0));const held=!b.o.parent||b.o.visible===false;const fl=p.y>.1&&p.y<1?FY:p.y;p.y=(p.y>1.0?-9:fl)+.008;m.compose(p,q,s.set(held?0:b.w,1,held?0:b.d));blobM.setMatrixAt(i,m)});blobM.instanceMatrix.needsUpdate=true}
setBlobs();scene.add(blobM);
/* 光のにじみ */
const haloTex=ctex(64,(g,s)=>{const q=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.18,'rgba(255,255,255,.34)');q.addColorStop(.5,'rgba(255,255,255,.08)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,s,s)});
for(const L of lights)if(L.halo){const s=new THREE.Sprite(new THREE.SpriteMaterial({name:'FX_Halo',map:haloTex,color:L.c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.position.copy(L.pos);s.scale.setScalar(.55+L.halo*1.3);L.halo=Math.min(.55,L.halo*.7);L.sprite=s;s.name='FX_Halo_'+L.id;scene.add(s)}
/* 地霧 */
const mistTex=ctex(128,(g,s)=>{for(let i=0;i<40;i++){const x=rr(.25,.75)*s,y=rr(.35,.65)*s,r=rr(.1,.24)*s,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,s,s)}});
const mist=[];for(let i=0;i<(Q==='low'?12:30);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({name:'FX_Mist',map:mistTex,transparent:true,depthWrite:false,opacity:0,color:0x8fa0b4}));let x,z;do{x=rr(-45,55);z=rr(-38,34)}while(x>-22&&x<26&&z>-16&&z<9);s.position.set(x,rr(.5,1.5),z);s.scale.set(rr(14,24),rr(4,7),1);s.userData.v=rr(.08,.3);mist.push(s);scene.add(s)}

/* ---------- 時刻 ---------- */
let lastSun=-99;
function setHour(h){h=(h%24+24)%24;E.hour=h;let i=0;while(i<KEYS.length-2&&h>=KEYS[i+1][0])i++;const A=KEYS[i],Z=KEYS[i+1],t=clamp((h-A[0])/(Z[0]-A[0])),n=k=>lerp(A[k],Z[k],t);
 mixHex(skyU.top.value,A[1],Z[1],t);mixHex(skyU.hor.value,A[2],Z[2],t);mixHex(sun.color,A[3],Z[3],t);mixHex(hemi.color,A[5],Z[5],t);mixHex(scene.fog.color,A[7],Z[7],t);skyU.gnd.value.copy(scene.fog.color).multiplyScalar(.7);
 E.night=n(9);E.day=n(10);sun.intensity=n(4)*1.15;hemi.intensity=n(6)*1.25;hemi.groundColor.copy(hemi.color).multiplyScalar(.55).lerp(_ca.set(0x8a7452),.55);scene.fog.density=n(8);U.uIn.value=lerp(.62,.22,E.day);
 const isDay=h>5.4&&h<18.9,a=(h-6)/12.6*PI;const sd=new THREE.Vector3(Math.cos(a),Math.max(.05,Math.sin(a)*.95),.62).normalize();skyU.sd.value.copy(sd);skyU.sunC.value.copy(sun.color).multiplyScalar(isDay?clamp(sun.intensity*.32):0);skyU.night.value=clamp(E.night*1.15-.15);
 const dir=isDay?sd:skyU.md.value.set(-.42,.62,.5).normalize();sun.position.copy(sun.target.position).addScaledVector(dir,70);{const k_=isDay?h:-50;if(Math.abs(lastSun-k_)>.08){lastSun=k_;shadowSun=true}}
 for(const L of lights)if(L.sky)L.c.copy(hemi.color).lerp(sun.color,.45);
 renderer.toneMappingExposure=lerp(1.02,1.28,E.night);for(const m of mist)m.material.color.copy(scene.fog.color).lerp(_ca.set(0xb8c4d4),.35);
 
 for(const c of clocks){c.h.rotation.z=-(h%12)/12*2*PI;c.m.rotation.z=-(h%1)*2*PI}}

/* ---------- プレイヤー ---------- */
const pl={x:-9.7,y:0,z:11.5,vy:0,yaw:0,pitch:.02,bob:0,step:0,ground:true};
const R=.24,STEP=.34;
function groundAt(x,z,y){let g=-3;for(const c of colliders)if(c.on&&c.tag!=='tree'&&x>c.x0-.08&&x<c.x1+.08&&z>c.z0-.08&&z<c.z1+.08&&c.y1<=y+STEP&&c.y1>g)g=c.y1;return g}
function resolve(){for(let it=0;it<3;it++)for(const c of colliders){if(!c.on||c.y1<=pl.y+STEP||c.y0>=pl.y+1.72)continue;const cx=clamp(pl.x,c.x0,c.x1),cz=clamp(pl.z,c.z0,c.z1);let dx=pl.x-cx,dz=pl.z-cz;const d2=dx*dx+dz*dz;if(d2>=R*R)continue;if(d2>1e-8){const d=Math.sqrt(d2);pl.x=cx+dx/d*R;pl.z=cz+dz/d*R}else{const a=pl.x-c.x0,b=c.x1-pl.x,e=pl.z-c.z0,f=c.z1-pl.z,m=Math.min(a,b,e,f);if(m===a)pl.x=c.x0-R;else if(m===b)pl.x=c.x1+R;else if(m===e)pl.z=c.z0-R;else pl.z=c.z1+R}}}
const keys={};let mode='title';let joy={x:0,y:0};
function move(dt){let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}const run=keys.ShiftLeft||keys.ShiftRight||(l>.95&&touch);const v=(run?5.4:3.1)*(window.__slow||1);pl.run=run&&l>.1;const sn=Math.sin(pl.yaw),cs=Math.cos(pl.yaw);
 pl.vx=lerp(pl.vx||0,(-sn*f+cs*s)*v,Math.min(1,dt*11));pl.vz=lerp(pl.vz||0,(-cs*f-sn*s)*v,Math.min(1,dt*11));const n=Math.ceil(Math.hypot(pl.vx,pl.vz)*dt/.12)||1;for(let i=0;i<n;i++){stepAndSlide(pl.vx*dt/n,pl.vz*dt/n)}
 pl.x=clamp(pl.x,-60,64);pl.z=clamp(pl.z,-46,46);const feet=pl.y;pl.vy-=14*dt;pl.y+=pl.vy*dt;if(pl.vy>0)stopAtCeiling(feet);const g=groundAt(pl.x,pl.z,Math.max(feet,pl.y));if(pl.y<=g||(pl.ground&&pl.vy<0&&pl.y-g<.3)){pl.y=feet>=g&&pl.y<=g?g:pl.y<g?Math.min(g,pl.y+Math.max(dt*2.4,(g-pl.y)*.35)):Math.max(g,pl.y-dt*1.6);if(Math.abs(pl.y-g)<.01)pl.y=g;pl.vy=0;pl.ground=true}else pl.ground=false;if(keys.Space&&pl.ground){pl.vy=4.1;pl.ground=false}
 const sp=Math.hypot(pl.vx,pl.vz);pl.bob+=sp*dt*2.35;if(sp>.4&&pl.ground){pl.step+=sp*dt;if(pl.step>(run?1.5:.82)){pl.step=0;sfx('step')}}}
function camFromPlayer(){cam.position.set(pl.x,pl.y+1.62+Math.sin(pl.bob*2)*.013,pl.z);cam.rotation.set(pl.pitch,pl.yaw,0)}
const inB=(p,b)=>p.x>b[0][0]&&p.x<b[1][0]&&p.y>b[0][1]-1&&p.y<b[1][1]&&p.z>b[0][2]&&p.z<b[1][2];
let zone=null;const zoneOf=p=>{let r=null;for(const k in zones)if(inB(p,zones[k].box)){r=k;if(zones[k].bath)return k}return r};
const ZN={Lobby:'受付・ロビー',Dining:'朝食スペース',Kitchen:'厨房',Storage:'清掃用具の倉庫',Electrical:'電気設備室'};
const zoneName=z=>!z?(pl.z>0&&pl.z<2.4&&pl.x>FHX&&pl.x<EAST?'共用通路':pl.z<-8.4&&pl.z>-17?'裏庭':pl.z>=2.4&&pl.z<15?'駐車場':pl.z>=15&&pl.z<30?'県道沿い':'森'):ZN[z]||(zones[z].bath?zones[z].bath.slice(4)+'号室 浴室':z.slice(4)+'号室');

/* ---------- 毎フレームのライト割り当て ---------- */
let heroL=null;const order=[];
function assignLights(p,all){
 let h=zone?lightById[zones[zone].hero]:null;if(!h||h.level<.02)h=zone?h:lightById[p.z<-6?'StreetLamp_Rear_Light':p.x>9?'StreetLamp_Lot_East_Light':'StreetLamp_Lot_West_Light'];
 if(Q==='low')h=null;
 if(h!==heroL){heroL=h;if(h){hero.position.copy(h.pos);hero.shadow.needsUpdate=true;U.uHA.value.copy(h.A);U.uHB.value.copy(h.Bx);U.uHEA.value.copy(h.EA);U.uHEB.value.copy(h.EB);U.uHP.value.set(h.pos.x,h.pos.y,h.pos.z,h.radius)}}
 if(h)hero.color.copy(h.c);hero.intensity=h?h.intensity*h.level:0;
 order.length=0;for(const L of lights){if(L===h||L.level<=.004)continue;let d=L.pos.distanceTo(p)-Math.min(8,L.radius*.6);if(!all){if(zone){if(!L.box)d+=5;else if((L.pos.x<0)!==(p.x<0))d+=30}else if(L.circuit==='back')d+=30;else if(L.box&&/Ceiling|Pendant/.test(L.id))d-=6;else if(L.virtual)d+=2}if(all)d=L.box?0:L.virtual?30:6;L._s=d;order.push(L)}
 order.sort((a,b)=>a._s-b._s);const n=Math.min(NL,order.length);for(let i=0;i<n;i++){const L=order[i],k=L.intensity*L.level*(!zone&&!all&&L.box&&!L.sky?1+E.night*1.1:1);U.uLP.value[i].set(L.pos.x,L.pos.y,L.pos.z,L.radius);U.uLC.value[i].set(L.c.r*k,L.c.g*k,L.c.b*k,L.bounce);U.uLA.value[i].copy(L.A);U.uLB.value[i].copy(L.Bx);U.uEA.value[i].copy(L.EA);U.uEB.value[i].copy(L.EB)}U.uLN.value=n}
/* 見えない部屋の内装を描かない */
const interiors=[...new Set(Object.values(zones).map(z=>z.g))];const smalls=[];root.traverse(o=>{if(o.userData.small)smalls.push(o)});
const BSM=[];/* 名前で物を取り出す。まとめて描いている物なら、その分だけ元に戻してから渡す */
const byN=n=>{const o=root.getObjectByName(n);return window.__batch?unbatch(o):o};
function cull(p,all){const cur=zone?zones[zone].g:null;for(const g of interiors){if(all){g.visible=true;continue}if(cur)g.visible=g===cur;else{const x=g===zones.Lobby.g?clamp(p.x,FHX,0):clamp(p.x,g.parent.position.x,g.parent.position.x+ROOMW);g.visible=Math.hypot(p.x-x,p.z-clamp(p.z,-8,0))<26}}
 const v=new THREE.Vector3();for(const o of smalls){o.getWorldPosition(v);o.visible=!o.userData.hide&&(all||v.distanceTo(p)<(Q==='low'?7:15))}for(const b of BSM)b.visible=!!all||b.userData.c.distanceTo(p)<(Q==='low'?7:15)+b.userData.r}

/* ---------- 監視カメラ ---------- */
const cctv={rt:new THREE.WebGLRenderTarget(320,236),i:0,t:0,cams:[[[-13.55,2.24,2.05],[-5,.2,8]],[[17.6,2.25,1.7],[4,.9,1.0]],[[.5,2.72,-8.72],[-9,0,-10.4]],[[-7.3,2.5,-.5],[-11.5,.8,-3.4]]].map(([p,t])=>{const c=new THREE.PerspectiveCamera(70,320/236,.1,120);c.position.set(...p);c.lookAt(...t);return c})};window.__cctv.mat.map=cctv.rt.texture;window.__cctv.mat.color.setRGB(1.7,2.1,1.85);window.__cctvNext=()=>{cctv.i=(cctv.i+1)%cctv.cams.length;cctv.t=0};
/* 監視カメラ本体 */
for(const c of cctv.cams.slice(0,3)){const b=new B();b.box('satin',0xd8d0ba,[.09,.09,.2],[0,0,0],{ch:.012}).cyl('gloss',0x14120f,.032,.032,.02,[0,0,-.105],{seg:12,r:[PI/2]}).box('satin',0xb5ad98,[.03,.12,.03],[0,.09,.05]);const m=b.build('SecurityCamera_'+(cctv.cams.indexOf(c)+1),{cast:false});m.position.copy(c.position).addScaledVector(c.getWorldDirection(new THREE.Vector3()),-.18);m.quaternion.copy(c.quaternion);root.add(m)}
/* 鏡 */
let refl=null,reflOn=null;if(Q!=='low'&&window.Reflector){const M0=mirrors[0];refl=new Reflector(new THREE.PlaneGeometry(M0.w,M0.h),{textureWidth:512,textureHeight:544,clipBias:.003,color:0xb8c4c0,multisample:2});refl.name='FX_MirrorReflection';refl.visible=false;scene.add(refl)}
function updMirror(){if(!refl)return;const b=zone&&zones[zone].bath;const m=b?mirrors.find(q=>q.g.name.startsWith(b)):null;if(m!==reflOn){if(reflOn)reflOn.m.visible=true;reflOn=m;refl.visible=!!m;if(m){m.g.add(refl);refl.position.set(0,0,.0125);m.m.visible=false}}}

/* ---------- 描画ループ ---------- */
let composer=null;function size(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();composer&&(composer.setPixelRatio(pr),composer.setSize(w,h))}
if(Q==='high'&&window.PP){const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4});composer=new PP.EffectComposer(renderer,rt);composer.addPass(new PP.RenderPass(scene,cam));composer.addPass(composer.bloom=new PP.UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.32,.55,.88));composer.addPass(new PP.OutputPass())}
addEventListener('resize',size);size();
const nz=(()=>{const g=tvTex.userData.g;let k=0;return()=>{k++;g.fillStyle='#26364a';g.fillRect(0,0,128,96);g.fillStyle='#e8c890';g.beginPath();g.arc(64+Math.sin(k*.07)*30,40,15,0,7);g.fill();g.fillStyle='#3a5a4a';g.fillRect(0,64,128,32);g.fillStyle='#1a2a24';for(let i=0;i<7;i++){const x=((i*24-k*1.2)%168+168)%168-20;g.beginPath();g.moveTo(x,72);g.lineTo(x+8,42);g.lineTo(x+16,72);g.fill()}for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.25})`;g.fillRect(Math.random()*128,Math.random()*96,2,1)}g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<96;y+=3)g.fillRect(0,y,128,1);tvTex.needsUpdate=true}})();

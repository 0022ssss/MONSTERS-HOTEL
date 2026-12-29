/* ============================================================
   11 ENGINE — 描画 / 時刻 / 移動 / 表示の間引き / 照明の割り当て
   ============================================================ */
let T=0,frame=0;
const $=id=>document.getElementById(id);
const touch=matchMedia('(pointer:coarse)').matches;
let Q=window.__Q; // 'low' | 'mid' | 'high'
const canvas=$('view');
const renderer=new THREE.WebGLRenderer({canvas,antialias:Q!=='low',powerPreference:'high-performance'});
renderer.shadowMap.enabled=Q!=='low';renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;
let pr=Math.min(devicePixelRatio||1,Q==='high'?1.75:Q==='mid'?1.25:1);renderer.setPixelRatio(pr);
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x0c141d,.015);
const cam=new THREE.PerspectiveCamera(68,1,.05,620);cam.rotation.order='YXZ';scene.add(cam);
const hemi=new THREE.HemisphereLight(0xffffff,0x4a4030,1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=Q!=='low';const sm=Q==='high'?4096:Q==='mid'?3072:2048;sun.shadow.mapSize.set(sm,sm);Object.assign(sun.shadow.camera,{left:-44,right:44,top:42,bottom:-44,near:5,far:220});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.autoUpdate=false;scene.add(sun,sun.target);sun.target.position.set(1,0,-3);
const hero=new THREE.PointLight(0xffffff,1,0,0);hero.castShadow=Q!=='low';hero.shadow.mapSize.set(Q==='high'?1024:512,Q==='high'?1024:512);hero.shadow.camera.near=.06;hero.shadow.camera.far=20;hero.shadow.bias=-.004;hero.shadow.normalBias=.02;hero.shadow.radius=3;hero.shadow.autoUpdate=false;scene.add(hero);
const torch=new THREE.SpotLight(0xfff0d8,0,24,.46,.55,1.1);torch.castShadow=Q!=='low';torch.shadow.mapSize.set(1024,1024);torch.shadow.camera.near=.2;torch.shadow.bias=-.002;torch.shadow.normalBias=.02;torch.shadow.autoUpdate=false;cam.add(torch,torch.target);torch.position.set(.18,-.2,.05);torch.target.position.set(0,-.04,-4);let torchOn=false;


/* ---------- 組み立て ---------- */
buildShell();buildLift();ROOMS_.forEach(guestRoom);interiors();buildWorld();
scene.add(sky,root);root.updateMatrixWorld(true);late.forEach(f=>f());root.updateMatrixWorld(true);root.traverse(o=>{if(o.userData.nocast)o.castShadow=false});
for(const c of colliders)if(c.y1-c.y0<0){const q=c.y0;c.y0=c.y1;c.y1=q}
/* 壁の芯:内外の面のあいだを実体で埋める(開口は当たり判定の側で抜けている) */
{const C=new Map(FALL.map(F=>[F,new B()]));let n=0;const I=.03;for(const w of WL){const ops=opsOn(w.F,w.ax,w.c,w.a0,w.a1).sort((a,b)=>a.a0-b.a0),b=C.get(w.F),t=w.t-I*2;if(t<.02)continue;const y0=w.F.y0,y1=w.F.y1;const put=(a0,a1,p,q)=>{if(a1-a0<.012||q-p<.02)return;n++;const L=a1-a0;b.box('wood',0x5a3f2a,w.ax==='x'?[L,q-p,t]:[t,q-p,L],w.ax==='x'?[(a0+a1)/2,(p+q)/2,w.c]:[w.c,(p+q)/2,(a0+a1)/2],{ch:0})};let u=w.a0;for(const o of ops){put(u,o.a0-.02,y0,y1);const tall=o.k==='tall',O0=tall&&w.F!==F1?y0:o.y0,O1=tall&&w.F!==F3?y1:o.y1;put(Math.max(u,o.a0-.02),o.a1+.02,y0,O0-.02);put(Math.max(u,o.a0-.02),o.a1+.02,O1+.02,y1);u=Math.max(u,o.a1+.02)}put(u,w.a1,y0,y1)}
 for(const [F,b] of C)F.g.add(b.build('Wall_Core_'+F.id,{cast:false}));window.__core=n}
/* 接地影:置いてある床の高さに合わせる */
for(let i=blobs.length-1;i>=0;i--){let o=blobs[i].o,v=true;for(;o&&o!==root;o=o.parent)if(!o.visible&&!/^[FI]_/.test(o.name))v=false;if(!o||!v)blobs.splice(i,1)}
const levelOf=y=>y>11.4?F4.fy:y>7.7?F3.fy:y>3.9?F2.fy:y>.2?F1.fy:y>.09?.135:y>-.6?0:y>-3.6?F0.fy:FBB.fy;
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),im=g.createImageData(64,64);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const dx=Math.max(0,Math.abs(x-31.5)/32-.52)/.48,dy=Math.max(0,Math.abs(y-31.5)/32-.52)/.48,d=clamp(1-Math.hypot(dx,dy));im.data[(y*64+x)*4+3]=255*d*d*(3-2*d)}g.putImageData(im,0,0);return new THREE.CanvasTexture(c)})();
{const BM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({name:'FX_Contact',map:blobTex,color:0x0a0705,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),blobs.length);BM.name='FX_ContactShadows';BM.frustumCulled=false;BM.renderOrder=1;const m=new THREE.Matrix4(),s=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();blobs.forEach((b,i)=>{p.setFromMatrixPosition(b.o.matrixWorld);b.o.getWorldQuaternion(q);e.setFromQuaternion(q,'YXZ');q.setFromEuler(e.set(0,e.y,0));const fl=p.y>-.5&&p.y<3&&!INDOOR.some(q=>p.x>q[0][0]&&p.x<q[1][0]&&p.z>q[0][2]&&p.z<q[1][2])?(Math.abs(p.y-.3)<.02||Math.abs(p.y-.135)<.02?p.y:Math.min(p.y,hgt(p.x,p.z)+.01)):levelOf(p.y),off=p.y-fl>.25;m.compose(p.setY(fl+.016),q,s.set(off?0:b.w,1,off?0:b.d));BM.setMatrixAt(i,m)});scene.add(BM);window.__BM=BM}
/* 光のにじみ */
const haloTex=ctex(64,(g,s)=>{const q=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.18,'rgba(255,255,255,.34)');q.addColorStop(.5,'rgba(255,255,255,.08)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,s,s)});
for(const L of lights)if(L.halo){const s=new THREE.Sprite(new THREE.SpriteMaterial({name:'FX_Halo',map:haloTex,color:L.c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.position.copy(L.pos);s.scale.setScalar(.55+L.halo*1.3);L.halo=Math.min(.55,L.halo*.7);L.sprite=s;s.name='FX_Halo_'+L.id;scene.add(s)}
/* 地霧 */
const mistTex=ctex(128,(g,s)=>{for(let i=0;i<40;i++){const x=rr(.25,.75)*s,y=rr(.35,.65)*s,r=rr(.1,.24)*s,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,s,s)}});
const mist=[];for(let i=0;i<(Q==='low'?8:22);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({name:'FX_Mist',map:mistTex,transparent:true,depthWrite:false,opacity:0,color:0x8fa0b4}));let x,z;do{x=rr(-60,80);z=rr(-90,54)}while(x>-29&&x<66&&z>-45&&z<10);s.position.set(x,hgt(x,z)+rr(.6,1.8),z);s.scale.set(rr(14,26),rr(4,7),1);s.userData.v=rr(.08,.3);mist.push(s);scene.add(s)}
/* ---------- 時刻 ---------- */
let lastSun=-99;
function setHour(h){h=(h%24+24)%24;E.hour=h;let i=0;while(i<KEYS.length-2&&h>=KEYS[i+1][0])i++;const A=KEYS[i],Z=KEYS[i+1],t=clamp((h-A[0])/(Z[0]-A[0])),n=k=>lerp(A[k],Z[k],t);
 mixHex(skyU.top.value,A[1],Z[1],t);mixHex(skyU.hor.value,A[2],Z[2],t);mixHex(sun.color,A[3],Z[3],t);mixHex(hemi.color,A[5],Z[5],t);mixHex(scene.fog.color,A[7],Z[7],t);skyU.gnd.value.copy(scene.fog.color).multiplyScalar(.7);
 E.night=n(9);E.day=n(10);sun.intensity=n(4)*1.1*WXS.sun;hemi.intensity=n(6)*1.2*(1-.12*WXS.cloud*E.day);hemi.groundColor.copy(hemi.color).multiplyScalar(.62).lerp(_ca.set(0x9aa4b4),.35);scene.fog.density=n(8)*WXS.fog;
 {const g=(scene.fog.color.r+scene.fog.color.g+scene.fog.color.b)/3,k=WXS.cloud*.6;_ca.setRGB(g*.96,g,g*1.06);scene.fog.color.lerp(_ca,k);const h_=(hemi.color.r+hemi.color.g+hemi.color.b)/3;_ca.setRGB(h_*.95,h_,h_*1.06);hemi.color.lerp(_ca,k)}skyU.cloud.value=WXS.cloud;skyU.aur.value=WXS.aur;if(WXS.aur>.01&&E.night>.5){hemi.color.lerp(_ca.setRGB(.12,.5,.38),.22*WXS.aur)}U.uIn.value=lerp(1.0,.3,E.day);
 const isDay=h>5.9&&h<17.6,a=(h-6.1)/11.3*PI;const sd=new THREE.Vector3(Math.cos(a)*.95,Math.max(.06,Math.sin(a)*.62),.12+.62*Math.sin(a)).normalize();skyU.sd.value.copy(sd);skyU.sunC.value.copy(sun.color).multiplyScalar(isDay?clamp(sun.intensity*.32):0);skyU.night.value=clamp(E.night*1.15-.15);
 const dir=isDay?sd:skyU.md.value.set(-.42,.5,-.74).normalize();sun.position.copy(sun.target.position).addScaledVector(dir,85);{const k_=isDay?h:-50;if(Math.abs(lastSun-k_)>.08){lastSun=k_;shadowSun=true}}
 for(const L of lights)if(L.sky)L.c.copy(hemi.color).lerp(sun.color,.45);
 E.exp=lerp(.86,1.22,E.night);for(const m of mist)m.material.color.copy(scene.fog.color).lerp(_ca.set(0xb8c4d4),.35);
 
 if(over){scene.fog.density*=.08;hemi.intensity=Math.max(hemi.intensity,1.5);sun.intensity=Math.max(sun.intensity,1.2);U.uIn.value=1.3}
 for(const c of clocks){c.h.rotation.z=-(h%12)/12*2*PI;c.m.rotation.z=-(h%1)*2*PI}}


/* ---------- プレイヤー ---------- */
const START={x:0,z:12.6,yaw:0,pitch:.16};
const pl={x:START.x,y:.13,z:START.z,vy:0,yaw:0,pitch:.1,bob:0,step:0,ground:true};
const R=.2,STEP=.34,CELL=4,GRID=new Map();
/* 当たり判定を 4m マスに振り分けておく(扉は開閉で動くので 1.4m 広めに登録) */
for(const c of colliders)for(let i=Math.floor((Math.max(c.x0,-110)-1.4)/CELL);i<=Math.floor((Math.min(c.x1,110)+1.4)/CELL);i++)for(let j=Math.floor((Math.max(c.z0,-190)-1.4)/CELL);j<=Math.floor((Math.min(c.z1,90)+1.4)/CELL);j++){const k=i*1000+j;let a=GRID.get(k);if(!a)GRID.set(k,a=[]);a.push(c)}
const NONE=[];const near_=(x,z)=>GRID.get(Math.floor(x/CELL)*1000+Math.floor(z/CELL))||NONE;
const HOLE=[[-25.8,25.8,-17.9,-2.7],[25.7,34.4,-17.9,-10.8],[ONS.x0+.0,ONS.x1,ONS.z0,ONS.z1],[37.2,49.8,-21.3,-12]];/* この内側では雪面より下に降りられる */
const inHole=(x,z)=>HOLE.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]);
function groundAt(x,z,y){let g=-9;for(const c of near_(x,z))if(c.on&&c.tag!=='tree'&&x>c.x0-.08&&x<c.x1+.08&&z>c.z0-.08&&z<c.z1+.08&&c.y1<=y+STEP&&c.y1>g)g=c.y1;return g}
function resolve(){const L=near_(pl.x,pl.z);for(let it=0;it<3;it++)for(const c of L){if(!c.on||c.y1<=pl.y+STEP||c.y0>=pl.y+1.72)continue;const cx=clamp(pl.x,c.x0,c.x1),cz=clamp(pl.z,c.z0,c.z1);let dx=pl.x-cx,dz=pl.z-cz;const d2=dx*dx+dz*dz;if(d2>=R*R)continue;if(d2>1e-8){const d=Math.sqrt(d2);pl.x=cx+dx/d*R;pl.z=cz+dz/d*R}else{const a=pl.x-c.x0,b=c.x1-pl.x,e=pl.z-c.z0,f=c.z1-pl.z,m=Math.min(a,b,e,f);if(m===a)pl.x=c.x0-R;else if(m===b)pl.x=c.x1+R;else if(m===e)pl.z=c.z0-R;else pl.z=c.z1+R}}}
const keys={};let mode='title',joy={x:0,y:0},free=false;const fc={x:0,y:9,z:26,yaw:0,pitch:-.2};
const axes=()=>{let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}return[f,s,l]};
function move(dt){const [f,s,l]=axes(),run=keys.ShiftLeft||keys.ShiftRight||(l>.95&&touch),v=(run?5.4:3.0)*(window.__slow||1);pl.run=run&&l>.1;const sn=Math.sin(pl.yaw),cs=Math.cos(pl.yaw);
 pl.vx=lerp(pl.vx||0,(-sn*f+cs*s)*v,Math.min(1,dt*11));pl.vz=lerp(pl.vz||0,(-cs*f-sn*s)*v,Math.min(1,dt*11));const n=Math.ceil(Math.hypot(pl.vx,pl.vz)*dt/.12)||1;for(let i=0;i<n;i++){stepAndSlide(pl.vx*dt/n,pl.vz*dt/n)}
 pl.x=clamp(pl.x,-74,86);pl.z=clamp(pl.z,-170,55);const feet=pl.y;pl.vy-=14*dt;pl.y+=pl.vy*dt;if(pl.vy>0)stopAtCeiling(feet);let g=groundAt(pl.x,pl.z,Math.max(feet,pl.y));if(!inHole(pl.x,pl.z)||g<-8)g=Math.max(g,hgt(pl.x,pl.z));if(pl.y<=g||(pl.ground&&pl.vy<0&&pl.y-g<.3)){pl.y=feet>=g&&pl.y<=g?g:pl.y<g?Math.min(g,pl.y+Math.max(dt*2.4,(g-pl.y)*.35)):Math.max(g,pl.y-dt*1.8);if(Math.abs(pl.y-g)<.01)pl.y=g;pl.vy=0;pl.ground=true}else pl.ground=false;if(keys.Space&&pl.ground){pl.vy=4.1;pl.ground=false}
 const sp=Math.hypot(pl.vx,pl.vz);pl.bob+=sp*dt*2.35;if(sp>.4&&pl.ground){pl.step+=sp*dt;if(pl.step>(run?1.5:.82)){pl.step=0;sfx('step');if(!zone&&Math.abs(pl.y-hgt(pl.x,pl.z))<.05&&!onPave(pl.x,pl.z))stepFoot(pl.x,pl.z,pl.yaw)}}}
function fly(dt){const [f,s]=axes(),v=(keys.ShiftLeft||keys.ShiftRight?22:8)*dt,cp=Math.cos(fc.pitch),sn=Math.sin(fc.yaw),cs=Math.cos(fc.yaw);fc.x+=(-sn*cp*f+cs*s)*v;fc.z+=(-cs*cp*f-sn*s)*v;fc.y+=(Math.sin(fc.pitch)*f+(keys.Space?1:0)-(keys.KeyC||keys.ControlLeft?1:0))*v;fc.x=clamp(fc.x,-130,150);fc.z=clamp(fc.z,-190,110);fc.y=clamp(fc.y,fc.x>-26&&fc.x<XE&&fc.z<0&&fc.z>-18?-5:hgt(fc.x,fc.z)+.3,130)}

/* ---------- いまいる区画 ---------- */
const inB=(p,b)=>p.x>=b[0][0]&&p.x<=b[1][0]&&p.y>=b[0][1]&&p.y<=b[1][1]&&p.z>=b[0][2]&&p.z<=b[1][2];
let zone=null;const zoneOf=p=>{let r=null;for(const k in zones)if(inB(p,zones[k].box)){if(zones[k].bath)return k;if(!r||zones[k].box[1][0]-zones[k].box[0][0]<zones[r].box[1][0]-zones[r].box[0][0])r=k}return r};
const placeName=(p,z)=>z?(z==='Lobby'?(p.y>7.8?'3階 回廊':p.y>4?'2階 回廊':'グランドロビー'):zones[z].label):p.y>11&&p.z<-17.5&&p.z>-21.3&&Math.abs(p.x)<9.2?'展望デッキ':p.z<-17.5&&p.z>-20.5&&p.x>-26&&p.x<XE&&(p.y>4||p.x>26)?'客室のバルコニー':p.x>ONS.x0-.2&&p.x<ONS.x1+.4&&p.z>ONS.z0-.4&&p.z<ONS.z1+.4?'露天風呂':p.z>0&&p.z<7.4&&Math.abs(p.x)<5.6?'車寄せ':p.x>13&&p.x<38&&p.z>12&&p.z<38?'駐車場':p.x<-11&&p.z>13&&p.z<32?'送迎バス乗り場':p.z>44?'山道':p.z>-1?'前庭':Math.hypot((p.x-LAKE.x)/24,(p.z-LAKE.z)/17)<1?'凍った湖':p.z<-150?'山頂':p.z<-47?'ゲレンデ':p.x<-26?'樅の林':p.z<-18?'裏庭':'前庭';

/* ---------- 表示の間引き ---------- */
const LB=['Lobby','Restaurant','Kitchen','Corr1W','Corr1E','Bell','Baggage','LiftG','Corr2W','Corr2E','Corr3W','Corr3E'];
const PUBLIC={Lobby:LB,Bell:['Bell','Lobby','Corr1E'],Baggage:['Baggage','Lobby'],Restaurant:['Restaurant','Lobby','Kitchen','Corr1W'],Kitchen:['Kitchen','Restaurant','Lobby'],Corr1W:['Corr1W','Lobby','StairS','LiftS'],Corr1E:['Corr1E','Lobby','StairG','LiftG','SkiExit','Bell','Passage'],SkiExit:['SkiExit','Corr1E'],
 StairS:['StairS','Corr1W','Corr2W','Corr3W','Hall4W','CorrB','LiftS'],StairG:['StairG','Corr1E','Corr2E','Corr3E','Hall4E','LiftG'],Corr2W:['Corr2W','Lobby','Corr2E','StairS','LiftS'],Corr2E:['Corr2E','Lobby','Corr2W','StairG','LiftG'],Corr3W:['Corr3W','Lobby','Corr3E','StairS','LiftS'],Corr3E:['Corr3E','Lobby','Corr3W','StairG','LiftG'],
 Lounge4:['Lounge4','Hall4E','Hall4W'],Hall4E:['Hall4E','Lounge4','StairG','LiftG'],Hall4W:['Hall4W','Lounge4','StairS','LiftS'],Clock:['Clock'],CorrB:['CorrB','StairS','LiftS'],Boiler:['Boiler'],LiftG:['LiftG','Corr1E','Corr2E','Corr3E','Hall4E','Lobby','Bell'],LiftS:['LiftS','CorrB','Corr1W','Corr2W','Corr3W','Hall4W'],
 Passage:['Passage','Corr1E','SpaHall'],SpaHall:['SpaHall','PoolHall','Passage'],PoolHall:['PoolHall','SpaHall','ColdBath','Sauna'],ColdBath:['ColdBath','PoolHall'],Sauna:['Sauna','PoolHall'],Lodge:['Lodge']};
const LINK={Kitchen:['Corr1W'],Office:['Corr1W'],Delivery:['Corr1W'],Baggage:['Lobby'],Security:['Corr1E'],Staff:['Corr1E'],Locker:['Corr1E'],WC:['Corr1E'],Passage:['Corr1E'],SpaHall:['Passage'],Change:['SpaHall','PoolHall'],Massage:['SpaHall'],Sauna:['PoolHall'],Boiler:['CorrB'],LaundryB:['CorrB'],Storage:['CorrB'],Equip:['CorrB'],Gen:['CorrB'],Clock:['Lounge4'],FirstAid:['Lodge'],Linen2:['Corr2W'],Clean2:['Corr2W'],Linen3:['Corr3W'],Clean3:['Corr3W']};for(const r of ROOMS_)LINK[r.k]=[r.F===F1?'Passage':'Corr'+r.F.n+(r.x<0?'W':'E')];
const doorsOf={};for(const d of DOORS){const k=Object.keys(zones).find(q=>zones[q].shell===d.leaf.parent.parent&&!zones[q].bath);if(k)(doorsOf[k]=doorsOf[k]||[]).push(d)}
const openD=k=>(doorsOf[k]||[]).some(d=>d.leaf.userData.hinge.open||Math.abs(d.leaf.rotation.y)>.05);
const MAINZ=Object.keys(zones).filter(k=>!zones[k].bath);const VIS=new Set();const dist2Box=(p,b)=>Math.hypot(Math.max(b[0][0]-p.x,0,p.x-b[1][0]),Math.max(b[0][1]-p.y,0,p.y-b[1][1])*1.5,Math.max(b[0][2]-p.z,0,p.z-b[1][2]));
const smalls=[];root.traverse(o=>{if(o.userData.small)smalls.push([o,o.getWorldPosition(new THREE.Vector3()),o.parent])});
const BSM=[];/* 名前で物を取り出す。まとめて描いている物なら、その分だけ元に戻してから渡す */
const byN=n=>{const o=root.getObjectByName(n);return window.__batch?unbatch(o):o};
function cull(p,all){VIS.clear();const cur=zone?(zones[zone].bath||zone):null;if(all)MAINZ.forEach(k=>VIS.add(k));else if(cur){const add=k=>{for(const q of PUBLIC[k]||[k])VIS.add(q)};add(cur);VIS.add(cur);if(LINK[cur]&&openD(cur))LINK[cur].forEach(add);for(const k in LINK)if(k!==cur&&openD(k)&&LINK[k].some(q=>VIS.has(q)))VIS.add(k)}
 else for(const k of MAINZ){const d=dist2Box(p,zones[k].box);if(zones[k].F.n&&d<(Q==='low'?.55:1)*(zones[k].F.n===0?0:/^(Lobby|PoolHall|Restaurant|Lounge4|Lodge)$/.test(k)?40:/^(Room|Passage|SpaHall)/.test(k)?26:/^(Lift|Pantry|Linen|Clean|Clock|Locker|WC)/.test(k)?9:18))VIS.add(k)}
 for(const k of MAINZ){const v=VIS.has(k);zones[k].f.visible=v;zones[k].i.visible=v}/* 描いていない部屋の明かりのにじみは、壁越しに見えないので描かない */for(const L of lights)if(L.sprite&&L._z){L._off=!VIS.has(L._z);L.sprite.visible=!L._off&&L.level>.004}const D=Q==='low'?7.5:all?24:cur?17:13;for(const [o,w] of smalls)o.visible=!o.userData.hide&&w.distanceTo(p)<D;for(const b of BSM)b.visible=b.userData.c.distanceTo(p)<D+b.userData.r}

for(const L of lights)if(!L.box)L.bounce=0;/* 雪は明るいので、屋外の照り返しは控えめに */
/* ---------- 毎フレームのライト割り当て ---------- */
for(const L of lights){L._z=null;if(L.box&&!L.virtual||L.box){for(const k of MAINZ)if(inB(L.pos,zones[k].box)){L._z=k;break}}}
let heroL=null;const order=[],_fw=new THREE.Vector3();
/* 光の届く範囲が画面にまったく入らない灯りは、計算から外す(見た目は変わらない) */
const _fr=new THREE.Frustum(),_frM=new THREE.Matrix4(),_frB=new THREE.Box3();const reach_=L=>{const r=L.radius+.1,q=L.pos;_frB.min.set(Math.max(L.A.x,q.x-r),Math.max(L.A.y,q.y-r),Math.max(L.A.z,q.z-r));_frB.max.set(Math.min(L.Bx.x,q.x+r),Math.min(L.Bx.y,q.y+r),Math.min(L.Bx.z,q.z+r));return _fr.intersectsBox(_frB)};
function assignLights(p,all){let h=zone?lightById[zones[zone].hero]:null;if(h&&h.level<.02)h=null;if(!zone){let bd=99;for(const L of lights)if(!L.box&&!L.virtual&&L.level>.02&&/Lamp|Porch|Lantern|Onsen_T|Gondola|Chair/.test(L.id)){const d=L.pos.distanceTo(p);if(d<bd){bd=d;h=L}}if(bd>16)h=null}if(Q==='low'||all)h=null;
 if(h!==heroL){heroL=h;if(h){hero.position.copy(h.pos);hero.shadow.needsUpdate=true;U.uHA.value.copy(h.HA||h.A);U.uHB.value.copy(h.HB||h.Bx);U.uHEA.value.copy(h.EA);U.uHEB.value.copy(h.EB);U.uHP.value.set(h.pos.x,h.pos.y,h.pos.z,h.radius)}}if(h)hero.color.copy(h.c);hero.intensity=h?h.intensity*h.level:0;
 order.length=0;cam.getWorldDirection(_fw);const fr_=!(typeof reflOn!=='undefined'&&reflOn)&&!all&&p.distanceToSquared(cam.position)<.3;if(fr_){cam.updateMatrixWorld();_frM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_fr.setFromProjectionMatrix(_frM)}for(const L of lights){if(L===h||L.level<=(L.sky?.05:.004))continue;if((L.pos.x-p.x)*_fw.x+(L.pos.y-p.y)*_fw.y+(L.pos.z-p.z)*_fw.z<-L.radius)continue;if(fr_&&!reach_(L))continue;if(L._z&&!VIS.has(L._z))continue;let d=L.pos.distanceTo(p)-Math.min(8,L.radius*.6);if(zone&&!L.box)d+=11;if(!zone&&L.box)d+=L._z&&/^Room/.test(L._z)?8:1;if(zone&&L._z&&L._z!==zone&&L._z!==zones[zone].bath)d+=3;d-=Math.min(6,L.intensity*.9);L._s=d;order.push(L)}
 order.sort((a,b)=>a._s-b._s);const n=Math.min(NL,order.length);for(let i=0;i<n;i++){const L=order[i],k=L.intensity*L.level*(!zone&&L.box&&!L.sky?1+E.night*.8:1);U.uLP.value[i].set(L.pos.x,L.pos.y,L.pos.z,L.radius);U.uLC.value[i].set(L.c.r*k,L.c.g*k,L.c.b*k,L.bounce);U.uLA.value[i].copy(L.A);U.uLB.value[i].copy(L.Bx);U.uEA.value[i].copy(L.EA);U.uEB.value[i].copy(L.EB)}U.uLN.value=n}
/* 鏡 */
let refl=null,reflOn=null;if(Q!=='low'&&window.Reflector){const M0=mirrors[0];refl=new Reflector(new THREE.PlaneGeometry(M0.w,M0.h),{textureWidth:512,textureHeight:544,clipBias:.003,color:0xb8c4c0,multisample:2});refl.name='FX_MirrorReflection';refl.visible=false;scene.add(refl)}
function updMirror(){if(!refl)return;const b=zone&&(zones[zone].bath||(/^(LiftG|WC|Change)$/.test(zone)?zone:null));let m=b?mirrors.find(q=>q.g.name.startsWith(b)):null;if(m&&!zones[zone].bath&&(Math.abs(m.g.position.x-cam.position.x)>6))m=null;if(m!==reflOn){if(reflOn)reflOn.m.visible=true;reflOn=m;refl.visible=!!m;if(m){m.g.add(refl);refl.position.set(0,0,.0125);refl.scale.set(m.w/mirrors[0].w,m.h/mirrors[0].h,1);m.m.visible=false}}}

/* ---------- 描画ループ ---------- */
let composer=null;function size(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();composer&&(composer.setPixelRatio(pr),composer.setSize(w,h))}
if(Q==='high'&&window.PP){const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4});composer=new PP.EffectComposer(renderer,rt);composer.addPass(new PP.RenderPass(scene,cam));composer.addPass(composer.bloom=new PP.UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.32,.55,.88));composer.addPass(new PP.OutputPass())}
addEventListener('resize',size);size();
/* ---------- 縁取り ---------- */
const mkRT=()=>new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true});const mask=mkRT();const maskMat=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,fog:false,toneMapped:false});
const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{m:{value:mask.texture},px:{value:new THREE.Vector2()},c:{value:new THREE.Color(1,.86,.55)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D m;uniform vec2 px;uniform vec3 c;void main(){float s=texture2D(m,u).r,o=0.;for(int i=0;i<12;i++){float a=float(i)*.5236;o=max(o,texture2D(m,u+vec2(cos(a),sin(a))*px).r);}float e=clamp(o-s,0.,1.);gl_FragColor=vec4(c,e*.8+s*.05);}'}));fsq.frustumCulled=false;const fsS=new THREE.Scene();fsS.add(fsq);const fsC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
let outl=[];function setOutline(o){for(const m of outl)m.layers.disable(5);outl=[];if(o)o.traverse(m=>{if(m.isMesh&&m.visible&&!m.userData.fx){m.layers.enable(5);outl.push(m)}})}
for(const l of[sun,hemi,hero,torch])l.layers.enable(5);
function outlinePass(){if(!outl.length)return;const at_=renderer.autoClear;cam.layers.set(5);const ov=scene.overrideMaterial;scene.overrideMaterial=maskMat;const cc_=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();renderer.setClearColor(0,1);renderer.setRenderTarget(mask);renderer.clear();renderer.autoClear=false;renderer.render(scene,cam);renderer.setRenderTarget(null);scene.overrideMaterial=ov;renderer.setClearColor(cc_,ca);renderer.render(fsS,fsC);cam.layers.set(0);renderer.autoClear=at_}
const nz=(()=>{const g=tvTex.userData.g;let k=0;return()=>{k++;g.fillStyle='#26364a';g.fillRect(0,0,128,96);g.fillStyle='#e8c890';g.beginPath();g.arc(64+Math.sin(k*.07)*30,40,15,0,7);g.fill();g.fillStyle='#3a5a4a';g.fillRect(0,64,128,32);g.fillStyle='#1a2a24';for(let i=0;i<7;i++){const x=((i*24-k*1.2)%168+168)%168-20;g.beginPath();g.moveTo(x,72);g.lineTo(x+8,42);g.lineTo(x+16,72);g.fill()}for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.25})`;g.fillRect(Math.random()*128,Math.random()*96,2,1)}g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<96;y+=3)g.fillRect(0,y,128,1);tvTex.needsUpdate=true}})();

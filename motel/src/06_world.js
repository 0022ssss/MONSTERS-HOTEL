/* ============================================================
   06 WORLD — 敷地・道路・森・看板・車・空
   ============================================================ */
const env=G('Environment');root.add(env);
/* ストロークで描くネオン文字 */
const STROKE={M:[[0,0],[0,1],[.4,.45],[.8,1],[.8,0]],O:[[.15,0],[.65,0],[.8,.2],[.8,.8],[.65,1],[.15,1],[0,.8],[0,.2],[.15,0]],T:[[[0,1],[.8,1]],[[.4,1],[.4,0]]],E:[[[.7,1],[0,1],[0,0],[.7,0]],[[0,.52],[.55,.52]]],L:[[0,1],[0,0],[.65,0]],V:[[0,1],[.4,0],[.8,1]],A:[[[0,0],[.4,1],[.8,0]],[[.15,.36],[.65,.36]]],C:[[.8,.82],[.65,1],[.15,1],[0,.8],[0,.2],[.15,0],[.65,0],[.8,.18]],N:[[0,0],[0,1],[.8,0],[.8,1]],Y:[[[0,1],[.4,.5],[.8,1]],[[.4,.5],[.4,0]]],F:[[[.7,1],[0,1],[0,0]],[[0,.52],[.55,.52]]],I:[[.1,0],[.1,1]],P:[[0,0],[0,1],[.6,1],[.78,.85],[.78,.6],[.6,.46],[0,.46]],S:[[.78,.85],[.62,1],[.15,1],[0,.85],[0,.63],[.15,.52],[.63,.5],[.8,.36],[.8,.15],[.65,0],[.15,0],[0,.14]],R:[[[0,0],[0,1],[.6,1],[.78,.85],[.78,.62],[.6,.48],[0,.48]],[[.4,.48],[.8,0]]],H:[[[0,0],[0,1]],[[.8,0],[.8,1]],[[0,.5],[.8,.5]]]};
function neonText(id,txt,s,r,color,gap=.32){const g=G(id),mats=[];let x=0;[...txt].forEach((ch,i)=>{if(ch===' '){x+=.5*s;return}const S=STROKE[ch],lines=Array.isArray(S[0][0])?S:[S];const m=emi(id+'_'+i,color);m.userData.dark=.13;mats.push(m);const b=new B();for(const l of lines){b.slot(m);b.pipe(m,0xffffff,l.map(p=>[p[0]*s,p[1]*s,0]),r,6);for(const e of[l[0],l.at(-1)])b.sph(m,0xffffff,r,[e[0]*s,e[1]*s,0],[1,1,1],6,5)}const o=b.build(`${id}_${ch}_${i+1}`,{cast:false,recv:false});o.position.x=x;g.add(o);const w=ch==='I'?.2:.8;x+=(w+gap)*s});const W=x-gap*s;g.children.forEach(c=>c.position.x-=W/2);g.userData.glow=mats;g.userData.w=W;return g}

function buildWorld(){
 /* ---- 地面(駐車場・道路の下も連続。遠方は緩やかに起伏) ---- */
 const hgt=(x,z)=>{const dx=Math.max(0,Math.abs(x-4)-46),dz=Math.max(0,-z-38,z-34);const d=Math.hypot(dx,dz);return -.03+Math.min(d,40)*.045*(1+Math.sin(x*.07)*.5+Math.cos(z*.09)*.5)+Math.sin(x*.21)*Math.cos(z*.17)*.05*clamp(d/8)};
 {const g=new THREE.PlaneGeometry(260,240,86,80);g.rotateX(-PI/2);g.translate(4,0,-2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hgt(p.getX(i),p.getZ(i)));g.computeVertexNormals();const b=new B();const A=col(0x6c7443),D=col(0x7d6e44),F=col(0x4c4a30);b.geo('grass',A,g,{smoothCol:(x,y,z)=>{const n=.5+.5*Math.sin(x*.13+Math.sin(z*.11)*2)*Math.cos(z*.15+x*.03);const c=A.clone().lerp(D,n*.55);const far=clamp((Math.hypot(Math.max(0,Math.abs(x-4)-36),Math.max(0,-z-30,0)))/14);c.lerp(F,far*.8);const w=Math.max(0,1-Math.abs(z+9.6)/1.2)*(x>-15&&x<19?1:0);return c.lerp(col(0x8a7a58),w*.7)}});const m=b.build('Ground',{cast:false});env.add(m)}
 addCol(-126,134,-3,-.03,-122,118,'ground');
 const P=(o,x,y,z,ry=0)=>{env.add(at(o,x,y,z,ry));return o};
 /* ---- 舗装 ---- */
 {const b=new B(),y=.0;const A=0x5a5955;
  const flat=(m,c,x0,x1,z0,z1,yy)=>b.quad(m,c,[x0,yy,z1],[x1,yy,z1],[x1,yy,z0],[x0,yy,z0]);
  flat('asphalt',A,-15.5,21,WALK,14.6,.0);flat('asphalt',A,-13,-4,14.6,20.6,.0);flat('asphalt',0x4b4b4a,-126,134,20.6,27.6,.012);
  /* 補修跡 */
  for(const [x,z,w,d] of[[3,10.6,2.6,1.3],[-8,12,1.8,2.2],[13.5,9.4,1.4,1.8],[-7.5,17.4,2,1.1],[20,24,3,1.5],[-30,22.6,2.4,1.6]])flat('asphalt',0x4e4d4a,x-w/2,x+w/2,z-d/2,z+d/2,z>20?.018:.006);
  /* 白線 */
  for(let i=0;i<=6;i++){const x=1.0+i*2.75;flat('concrete',0xe2dccb,x-.05,x+.05,3.1,7.9,.008)}flat('concrete',0xe2dccb,1,17.5,3.05,3.15,.008);
  for(let x=-120;x<130;x+=6)flat('concrete',0xd9b24a,x,x+3,24.02,24.16,.02);for(const z of[21.0,27.2])flat('concrete',0xd9d3c4,-126,134,z,z+.1,.02);
  b.box('concrete',0xa8a294,[.16,.16,12.3],[-15.55,.05,8.45],{ch:.02}).box('concrete',0xa8a294,[.16,.16,12.3],[21.05,.05,8.45],{ch:.02}).box('concrete',0xa8a294,[25,.16,.16],[8.55,.05,14.65],{ch:.02}).box('concrete',0xa8a294,[2.6,.16,.16],[-14.3,.05,14.65],{ch:.02});
  for(let i=0;i<6;i++)b.box('concrete',0xb9b3a4,[1.7,.13,.17],[1+2.75*(i+.5),.065,3.35],{ch:.03,wear:.3});
  /* 裏口の砂利道・増築予定地の土 */
  flat('concrete',0xa39a80,-18.2,-.2,-10.4,-8.4,.004);flat('concrete',0xa39a80,-18.4,-16.6,-10.4,3,.004);
  const m=b.build('Ground_Paving',{cast:false});env.add(m);
  addCol(-126,134,-1,.012,20.6,27.6,'road');addCol(-15.5,21,-1,.0,2.3,14.6,'lot')}
 /* ひび割れ(1枚に統合) */
 {const b=new B(),c=col(0x1f1e1c);const crack=(x,z,a,L,w)=>{let px=x,pz=z;const n=Math.ceil(L/.28);for(let i=0;i<n;i++){a+=rr(-.55,.55);const nx=px+Math.cos(a)*.28,nz=pz+Math.sin(a)*.28,k=w*(1-i/n*.7),ox=-Math.sin(a)*k,oz=Math.cos(a)*k;if(nx<-15||nx>20.5||nz<2.5||nz>14.3)break;b.quad('foliage',c,[px-ox,.011,pz-oz],[nx-ox,.011,nz-oz],[nx+ox,.011,nz+oz],[px+ox,.011,pz+oz]);b.quad('foliage',c,[px+ox,.011,pz+oz],[nx+ox,.011,nz+oz],[nx-ox,.011,nz-oz],[px-ox,.011,pz-oz]);if(rnd()<.16&&L>1.2)crack(nx,nz,a+rr(.6,1.2)*(rnd()<.5?-1:1),L*.45,w*.7);px=nx;pz=nz}};for(let i=0;i<20;i++)crack(rr(-14,20),rr(3,14),rnd()*6.3,rr(1.6,5),rr(.007,.017));env.add(b.build('Paving_Cracks',{cast:false}))}

 /* ---- 看板 ---- */
 {const g=G('Sign_Motel'),b=new B(),wood=0x5b4030;
  for(const s of[-1,1])b.box('rust',0x4a4740,[.18,6.6,.18],[s*1.25,3.3,0],{ch:.015});b.box('concrete',PAL.slab,[3.5,.42,1.0],[0,.21,0],{ch:.05,wear:.3});
  b.box('rust',0x2f5a4c,[4.9,1.55,.36],[0,5.15,0],{ch:.03,wear:.25});for(const s of[-1,1]){b.box('rust',0xe6d6ac,[4.66,.07,.4],[0,5.15+s*.68,0],{ch:.01}).box('rust',0xe6d6ac,[.07,1.4,.4],[s*2.33,5.15,0],{ch:.01})}
  /* 上部の飾り(屋根形)と矢印 */
  b.prism('rust',0x8c3326,[[-1.5,0],[1.5,0],[1.15,.62],[-1.15,.62]],.3,[0,5.95,0],{bevel:.015});b.prism('rust',0xe0b03c,[[-2.6,-.12],[-.6,-.12],[-.6,-.42],[.35,.12],[-.6,.62],[-.6,.32],[-2.6,.32]],.2,[4.0,3.92,0],{bevel:.012});
  b.box('rust',0xe9dfc4,[2.3,.5,.22],[0,4.02,0],{ch:.015,wear:.3}).box('rust',0x3a3a36,[2.3,.72,.16],[0,3.2,0],{ch:.015});
  g.add(b.build('Sign_Motel_Structure'));solid(g);
  for(const s of[1,-1]){const f=s>0?'South':'North',R=s>0?0:PI;const n=neonText('Sign_Neon_MOTEL_'+f,'MOTEL',.92,.034,0xff5a36);n.position.set(0,4.69,s*.235);n.rotation.y=R;g.add(n);const v=neonText('Sign_Neon_VACANCY_'+f,'VACANCY',.33,.014,0x54e0c0);v.position.set(0,3.03,s*.11);v.rotation.y=R;g.add(v);
   const t=textPlane('Sign_NamePlate_'+f,2.1,.4,(q,w,h)=>{q.fillStyle='#ece2c6';q.fillRect(0,0,w,h);q.fillStyle='#7a2a1e';q.textAlign='center';q.textBaseline='middle';q.font=`700 ${h*.62}px Georgia,serif`;q.fillText('MONSTERS',w/2,h*.54);for(let i=0;i<14;i++){q.fillStyle='rgba(120,70,30,.16)';q.fillRect(rnd()*w,rnd()*h,rr(4,40),rr(1,6))}},512);t.position.set(0,4.02,s*.114);t.rotation.y=R;g.add(t);
   const t2=textPlane('Sign_Crest_'+f,2.0,.42,(q,w,h)=>{q.fillStyle='#8c3326';q.fillRect(0,0,w,h);q.fillStyle='#f0dfae';q.textAlign='center';q.textBaseline='middle';q.font=`italic 700 ${h*.62}px Georgia,serif`;q.fillText('Rest easy.',w/2,h*.52)},384);t2.position.set(0,6.25,s*.153);t2.rotation.y=R;g.add(t2);
   light('Sign_Neon_Light_'+f,{circuit:'sign',color:0xff6a3e,intensity:9,radius:13,bounce:.02,auto:isDusk,mode:'steady',pos:v3([-16.2,5.1,16.9+s*1.2]),glow:n.userData.glow.filter((_,i)=>i!==2)});
   light('Sign_Neon_Vacancy_'+f,{circuit:'sign',color:0x54e0c0,intensity:2.2,radius:6,bounce:.02,auto:isDusk,mode:'dying',pos:v3([-16.2,3.2,16.9+s*.8]),glow:v.userData.glow});
   light('Sign_Neon_LetterT_'+f,{circuit:'sign',color:0xff6a3e,intensity:1.6,radius:8,bounce:0,auto:isDusk,mode:'flicker',pos:v3([-16.2,5.1,16.9+s*.9]),glow:[n.userData.glow[2]]})}
  P(g,-16.2,0,16.9,.0)}
 {const n=neonText('Canopy_Neon_OFFICE','OFFICE',.3,.013,0xffb04a);n.position.set(-9.7,2.72,5.05);n.userData.roof=true;root.getObjectByName('FrontHouse_Shell').add(n);light('Canopy_Neon_Light',{circuit:'sign',color:0xffa040,intensity:2.6,radius:5.5,bounce:.02,auto:isDusk,mode:'dying',pos:v3([-9.7,2.7,5.4]),glow:n.userData.glow})}

 /* ---- 街灯 ---- */
 const lampPost=(id,x,z,ry,mode)=>{const g=G(id),b=new B(),c=0x3f423c;b.cyl('rust',c,.055,.085,5.0,[0,2.5,0],{seg:10}).cyl('rust',c,.13,.16,.35,[0,.17,0],{seg:10}).pipe('rust',c,[[0,4.9,0],[0,5.25,.2],[0,5.3,.9],[0,5.22,1.1]],.035,8).lathe('rust',c,[[.03,.2],[.06,.16],[.08,.1],[.24,.0],[.245,-.02],[.22,-.0],[.05,.08]],[0,5.02,1.12],16).box('concrete',PAL.slab,[.5,.16,.5],[0,.05,0],{ch:.03});g.add(b.build(id+'_Post'));const m=emi(id,0xffcf8a);const o=new THREE.Mesh(new THREE.SphereGeometry(.1,12,8),m);o.position.set(0,5.03,1.12);o.name=id+'_Bulb';o.castShadow=false;g.add(o);P(g,x,0,z,ry);addCol(x-.13,x+.13,0,5,z-.13,z+.13,'lamp');g.updateMatrixWorld(true);const p=new THREE.Vector3(0,4.9,1.12).applyMatrix4(g.matrixWorld);light(id+'_Light',{circuit:'sign',color:0xffcf98,intensity:id==='StreetLamp_Rear'?9:16,radius:14,bounce:.012,auto:isDusk,mode,pos:p,glow:[m],halo:1.5,obj:g})};
 lampPost('StreetLamp_Lot_West',-2.6,14.95,PI,'steady');lampPost('StreetLamp_Lot_East',19.6,14.95,PI,'dying');lampPost('StreetLamp_Road',-24,20.2,0,'steady');lampPost('StreetLamp_Rear',-15.2,-11.6,.7,'steady');

 /* ---- 電柱と電線 ---- */
 const poles=[];for(let i=0;i<7;i++){const x=-86+i*30,z=29.4,id='UtilityPole_'+(i+1),b=new B();b.cyl('woodraw',0x6b543c,.11,.16,8.6,[0,4.3,0],{seg:9}).box('woodraw',0x6b543c,[2.1,.12,.12],[0,7.9,0],{ch:.01}).box('woodraw',0x6b543c,[1.5,.1,.1],[0,7.2,0],{ch:.01});for(const e of[-.95,-.4,.4,.95])b.lathe('gloss',0x6f8a80,[[0,0],[.045,0],[.035,.05],[.045,.07],[.02,.13],[0,.13]],[e,7.96,0],8);if(i===3)b.cyl('rust',0x7d8078,.24,.24,.75,[0,6.4,.36],{seg:14}).box('rust',0x55524a,[.1,.1,.3],[0,6.6,.14]);const m=b.build(id);m.rotation.y=PI/2;P(m,x,0,z,PI/2);addCol(x-.15,x+.15,0,8,z-.15,z+.15,'pole');poles.push([x,z])}
 {const pts=[];const wire=(a,c,sag)=>{let q=null;for(let i=0;i<=10;i++){const t=i/10;const p=new THREE.Vector3(lerp(a[0],c[0],t),lerp(a[1],c[1],t)-sag*4*t*(1-t),lerp(a[2],c[2],t));if(q)pts.push(q,p);q=p}};for(let i=0;i<6;i++)for(const e of[-.95,-.4,.4,.95])wire([poles[i][0],8.1,poles[i][1]+e],[poles[i+1][0],8.1,poles[i+1][1]+e],.7);
  wire([4,7.2,28.8],[-13.2,7.0,1.2-12.4],.9);const l=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({name:'M_Wire',color:0x15140f}));l.name='PowerLines';l.userData.roof=true;env.add(l);
  const b=new B();b.cyl('woodraw',0x6b543c,.09,.13,7.4,[-13.2,3.7,-11.2],{seg:9}).box('woodraw',0x6b543c,[.9,.1,.1],[-13.2,7.0,-11.2]);b.pipe('metal',0x7d8078,[[-10.45,2.6,-8.46],[-10.45,4.4,-8.5],[-10.45,4.5,-8.62]],.035);b.box('metal',0x7d8078,[.3,.42,.14],[-10.45,1.7,-8.48],{ch:.01});env.add(b.build('ServicePole_Rear'));addCol(-13.35,-13.05,0,7,-11.35,-11.05,'pole');const q=[];const w2=(a,c,s)=>{let p0=null;for(let i=0;i<=8;i++){const t=i/8,p=new THREE.Vector3(lerp(a[0],c[0],t),lerp(a[1],c[1],t)-s*4*t*(1-t),lerp(a[2],c[2],t));if(p0)q.push(p0,p);p0=p}};w2([-13.2,7,-11.2],[-10.45,4.45,-8.62],.2);w2([-13.0,7,-11.2],[-10.4,4.4,-8.62],.25);const l2=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(q),l.material);l2.name='PowerLines_Service';env.add(l2)}

 /* ---- ゴミ置き場・裏口まわり ---- */
 {const g=G('GarbageArea'),b=new B();b.box('concrete',0xa39d90,[4.4,.08,2.6],[0,.04,0],{ch:.02});for(let i=0;i<20;i++){if(i<20)b.box('woodraw',0x7a6248,[.2,1.55,.022],[-2.1+i*.221,.85,-1.28],{ch:.004,j:.14,wear:.3})}for(const s of[-1,1])for(let i=0;i<10;i++)b.box('woodraw',0x7a6248,[.022,1.55,.2],[s*2.2,.85,-1.15+i*.221],{ch:.004,j:.14,wear:.3});for(const y of[.45,1.3]){b.box('woodraw',0x6b543c,[4.4,.08,.05],[0,y,-1.24]);for(const s of[-1,1])b.box('woodraw',0x6b543c,[.05,.08,2.2],[s*2.16,y,-.15])}g.add(b.build('GarbageArea_Fence'));
  const D=new B();D.prism('rust',0x3f5f52,[[-.55,0],[.5,0],[.62,1.05],[-.62,1.25]],1.9,[0,.16,0],{bevel:.01,r:[0,PI/2]});for(let i=0;i<5;i++)D.box('rust',0x385548,[.06,.95,.04],[-.8+i*.4,.68,.6],{ch:.006});for(const x of[-.8,.8])for(const z of[-.35,.35])D.cyl('satin',0x24211d,.07,.07,.05,[x,.13,z],{seg:10,r:[0,0,PI/2]});const d=G('Dumpster');d.add(D.build('Dumpster_Body'));const q=new B();q.box('satin',0x2a2824,[1.94,.04,1.3],[0,0,.64],{r:[.0],ch:.01,wear:.2});const lid=q.build('Dumpster_Lid');lid.position.set(0,1.42,-.62);lid.rotation.x=.15;d.add(lid);let op=false;act(lid,()=>op?'ゴミ箱を閉める':'ゴミ箱を開ける',()=>{op=!op;const a=lid.rotation.x;tween(.5,t=>lid.rotation.x=lerp(a,op?-1.4:.15,sstep(0,1,t)));sfx('fridge',lid)});d.position.set(-.85,.08,-.35);d.userData.item={kind:'equipment',label:'大型ゴミ箱',hp:300,maxHp:300,state:'ok'};solid(d);g.add(d);
  P(g,-17.6,0,-12.4,0);late.push(()=>{addCol(-19.85,-15.35,0,1.6,-13.72,-13.6,'fence');addCol(-19.85,-19.75,0,1.6,-13.6,-11.3,'fence');addCol(-15.45,-15.35,0,1.6,-13.6,-11.3,'fence')});
  for(let i=0;i<4;i++){const k=new B();const gg=new THREE.IcosahedronGeometry(.3,1);const p=gg.attributes.position;for(let j=0;j<p.count;j++){const y=p.getY(j);const f=y>.15?1-(y-.15)*3.2:1;p.setXYZ(j,p.getX(j)*Math.max(.12,f)*rr(.96,1.04),y*1.15,p.getZ(j)*Math.max(.12,f))}gg.computeVertexNormals();k.geo('satin',col(0x2a2c30),gg);P(item(k.build('GarbageBag_'+(i+1)),'ゴミ袋'),-16.2+(i%2)*.55-.1,.36,-12.9+Math.floor(i/2)*.6,rnd()*6)}}
 {const b=new B();b.box('concrete',0xa39d90,[1.7,.12,1.0],[0,.06,0],{ch:.02});P(b.build('BackDoor_Step'),-1.22,0,-8.95);addCol(-2.07,-.37,-1,.12,-9.45,-8.45,'floor');const c=new B();c.box('concrete',0xa39d90,[1.7,.12,1.0],[0,.06,0],{ch:.02});P(c.build('Electrical_Step'),-9.15,0,-8.95);addCol(-10,-8.3,-1,.12,-9.45,-8.45,'floor');
  for(let i=0;i<3;i++){const q=new B();q.box('woodraw',0x9a7a55,[.5,.03,.34],[0,.02,0]).box('woodraw',0x9a7a55,[.5,.03,.34],[0,.28,0]);for(const s of[-1,1])for(let r=0;r<3;r++)q.box('woodraw',0x9a7a55,[.5,.07,.015],[0,.07+r*.09,s*.165],{ch:.004,j:.1});P(solid(item(q.build('Backyard_Crate_'+(i+1)),'木箱')),-.0+(i%2)*.1,i===2?.32:0,-9.0-(i===1?.5:0),rr(-.15,.15)).position.x+=.35}
  for(let i=0;i<2;i++){const q=new B();q.cyl('rust',0xb9b3a0,.18,.18,1.05,[0,.62,0],{seg:14}).sph('rust',0xb9b3a0,.18,[0,1.14,0],[1,.45,1],14,6).cyl('metal',0x6f6a5e,.11,.11,.12,[0,1.27,0],{seg:10,open:true}).cyl('rust',0x6f6a5e,.17,.17,.08,[0,.04,0],{seg:14});const o=q.build('Rear_GasCylinder_'+(i+1));o.userData.item={kind:'equipment',label:'ガスボンベ',hp:100,maxHp:100,state:'ok'};P(solid(o),-6.3+i*.45,0,-8.72)}
  const l=new B();l.pipe('metal',0xb08a4a,[[-6.3,1.3,-8.72],[-6.1,1.45,-8.5],[-5.6,1.45,-8.46]],.012,6);env.add(l.build('Rear_GasPipe'));
  /* 物干し */
  const c2=new B();for(const s of[-1,1])c2.cyl('rust',0x7d8078,.03,.035,2.0,[s*1.9,1,0],{seg:8}).box('rust',0x7d8078,[.05,.05,.9],[s*1.9,1.95,0]);for(const z of[-.35,.35])c2.rod('matte',0xe0d8c2,[-1.9,1.97,z],[1.9,1.97,z],.004,4);const cg=G('Backyard_ClothesLine');cg.add(c2.build('Backyard_ClothesLine_Poles'));for(let i=0;i<3;i++){const s=cloth('Backyard_Laundry_'+(i+1),[0xf6f2e8,0xf0e6d0,0xc7dadb][i],[1.1,.55,.9][i],[1.25,.7,1.2][i],3,.03);s.position.set([-1.6,-.2,.7][i],1.97,i%2?-.35:.35);cg.add(s)}P(cg,-5.2,0,-12.6)}

 /* ---- 車 ---- */
 const car=(id,c,x,z,ry,wagon)=>{const g=G(id),b=new B();const W=1.72;b.prism('metal',c,[[-2.25,.42],[-2.2,.3],[2.15,.3],[2.28,.45],[2.25,.78],[1.9,.9],[.95,.96],[-2.2,.98],[-2.28,.8]],W,[0,0,0],{bevel:.05});
   b.prism('metal',c,wagon?[[-2.12,.94],[.95,.94],[.35,1.44],[-1.98,1.44]]:[[-.75,.94],[.95,.94],[.4,1.47],[-.62,1.47]],W-.26,[0,0,0],{bevel:.045});
   const win=(p,s)=>b.prism('gloss',0x1b2426,p,.012,[0,0,s*(W/2-.123)]);for(const s of[-1,1]){if(wagon){win([[-1.95,1.0],[-1.05,1.0],[-1.05,1.36],[-1.88,1.36]],s);win([[-.98,1.0],[-.2,1.0],[-.2,1.36],[-.98,1.36]],s)}else win([[-.66,1.0],[-.2,1.0],[-.2,1.39],[-.58,1.39]],s);win([[-.13,1.0],[.76,1.0],[.36,1.36],[-.13,1.36]],s);b.box('metal',0xc9c4b6,[4.3,.035,.02],[0,.66,s*(W/2+.004)],{ch:.004}).box('metal',0xc9c4b6,[.13,.02,.025],[-.32,.88,s*(W/2+.0)],{ch:.004}).box('metal',c,[.12,.09,.12],[.78,1.02,s*(W/2+.0)],{ch:.02})}
   b.push(wagon?.655:.682,wagon?1.197:1.212,0,0,0,wagon?-.695:-.767);b.box('gloss',0x1b2426,[.6,.014,W-.4],[0,.0,0],{ch:0});b.pop();if(wagon){b.push(-2.056,1.19,0,0,0,1.298);b.box('gloss',0x1b2426,[.36,.012,W-.5],[0,0,0],{ch:0});b.pop()}else{b.box('metal',c,[1.5,.42,.06],[-1.48,1.02,W/2-.06],{ch:.01}).box('metal',c,[1.5,.42,.06],[-1.48,1.02,-W/2+.06],{ch:.01}).box('metal',c,[.06,.42,W-.1],[-2.2,1.02,0],{ch:.01}).box('matte',0x2f2a24,[1.44,.02,W-.16],[-1.48,.99,0],{ch:0})}
   for(const s of[-1,1]){b.box('metal',0xc9c4b6,[.09,.13,W+.02],[s*2.3,.46,0],{ch:.03,wear:.3});for(const k of[-1,1]){if(s>0)b.cyl('gloss',0xf3eed8,.095,.095,.03,[2.27,.68,k*.6],{seg:14,r:[0,0,PI/2]});else b.box('gloss',0x9c2a20,[.03,.14,.22],[-2.29,.72,k*.68],{ch:.008})}}b.box('matte',0x24211d,[.02,.12,.8],[2.275,.68,0],{ch:0});for(let i=0;i<4;i++)b.box('metal',0xc9c4b6,[.02,.01,.8],[2.287,.635+i*.03,0],{ch:0});b.box('satin',0xe8e0c8,[.012,.11,.33],[-2.352,.47,0],{ch:.002});
   for(const X of[-1.42,1.4])for(const s of[-1,1]){b.cyl('matte',0x1c1a18,.33,.33,.2,[X,.33,s*(W/2-.08)],{seg:18,r:[PI/2]}).cyl('metal',0xb5b0a4,.19,.17,.03,[X,.33,s*(W/2+.03)],{seg:14,r:[s*PI/2]}).cyl('matte',0x100f0e,.4,.4,.02,[X,.4,s*(W/2-.0)],{seg:18,r:[PI/2]})}b.box('matte',0x17150f,[3.9,.14,W-.3],[0,.27,0],{ch:0});
   g.add(b.build(id+'_Body'));addBlob(g,4.9,2.3,.9);P(g,x,.01,z,ry);return solid(g,.08)};
 window.__car=car;car('Car_OwnerPickup',0x8c4a32,-13.4,8.2,-PI/2+.06,false);

 /* ---- 植え込み・雑草・落ち葉・岩 ---- */
 const bush=(b,x,z,s)=>{for(let k=0;k<5;k++){const g=new THREE.IcosahedronGeometry(rr(.24,.4)*s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const h=.82+.36*Math.abs(Math.sin(p.getX(i)*31+p.getY(i)*17+p.getZ(i)*23+k));p.setXYZ(i,p.getX(i)*h,p.getY(i)*h*.9,p.getZ(i)*h)}g.computeVertexNormals();const c=jit(pick([0x4b6238,0x5a7040,0x445a36]),.12);const cx=x+rr(-.4,.4)*s,cy=.24*s,cz=z+rr(-.26,.26)*s;g.translate(cx,cy,cz);b.geo('foliage',c,g,{smoothCol:(a,y)=>c.clone().multiplyScalar(lerp(.45,1.15,clamp(y/(.6*s))))})}};
 {const b=new B();for(const [x,z] of[[-14.8,1.2],[-14.9,-.6],[-14.8,-2.6],[-15,-4.6],[18.9,.8],[19.0,-1.4],[18.9,-3.6],[-14.6,16],[-13.6,17.7],[-18.4,17.4],[-17.6,15.8]])bush(b,x,z,rr(.8,1.15));env.add(b.build('Bushes'))}
 {/* プランター */for(const [i,x] of[[1,-12.4],[2,-5.35],[3,-2.35]]){const b=new B(),w=1.7;for(let r=0;r<2;r++)for(const s of[-1,1])b.box('woodraw',0x7a5a3e,[w,.14,.03],[0,.08+r*.15,s*.15],{ch:.008,wear:.4,j:.08}).box('woodraw',0x7a5a3e,[.03,.14,.3],[s*(w/2-.015),.08+r*.15,0],{ch:.008,wear:.4,j:.08});b.box('matte',0x3a2c20,[w-.06,.02,.27],[0,.27,0],{ch:0});for(let k=0;k<26;k++){const X=rr(-w/2+.08,w/2-.08),Z=rr(-.1,.1),h=rr(.1,.24);for(let q=0;q<3;q++){const a=rnd()*6;b.tri('foliage',[X-.02,.27,Z,X+.02,.27,Z,X+Math.cos(a)*.06,.27+h,Z+Math.sin(a)*.06],[0,1,.3,0,1,.3,0,1,.3],jit(0x557040,.15))}if(k%2)b.sph('foliage',pick([0xd9583a,0xf0c050,0xefe6d0]),.028,[X,.28+h,Z],[1,.6,1],6,4)}const m=b.build('Planter_'+i);addBlob(m,1.9,.5,.5);P(solid(m),x,FY,.22)}}
 const inst=(name,geo,mat,list,cast)=>{const m=new THREE.InstancedMesh(geo,mat,list.length);m.name=name;const M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();list.forEach((l,i)=>{e.set(l.rx||0,l.ry||0,l.rz||0);q.setFromEuler(e);M4.compose(new THREE.Vector3(l.x,l.y||0,l.z),q,new THREE.Vector3(l.s,l.sy||l.s,l.s));m.setMatrixAt(i,M4);if(l.c)m.setColorAt(i,l.c)});m.castShadow=!!cast;m.receiveShadow=true;m.userData.inst=true;env.add(m);return m};
 const inPaved=(x,z)=>(x>-16&&x<21.5&&z>-10.4&&z<14.9)||(z>19.8&&z<28.4)||(x>-13.4&&x<-3.6&&z>14&&z<21)||(x<-14&&x>-20.2&&z<-8&&z>-14);
 {/* 草むら */const tuft=(n,h)=>{const b=new B();for(let i=0;i<n;i++){const a=i*2.4,r=.04+.05*rnd(),H=h*rr(.6,1),t=rr(.05,.16),w=.014,c=Math.cos(a),s=Math.sin(a);b.tri('foliage',[c*r-s*w,0,s*r+c*w,c*r+s*w,0,s*r-c*w,c*(r+t),H,s*(r+t)],[0,1,0,0,1,0,0,1,0],col(0xffffff),{smoothCol:(x,y)=>col(0xffffff).clone().multiplyScalar(.45+.7*y/h)})}return b.build('t').geometry};
  const L=[],cs=[0x6f7a42,0x7f7f48,0x5f6f3c,0x8f8450].map(col);for(let i=0;i<2600;i++){const near=i<1500;const x=near?rr(-34,42):rr(-60,70),z=near?rr(-30,34):rr(-50,50);if(inPaved(x,z))continue;L.push({x,z,y:hgt(x,z),s:rr(.6,1.5),ry:rnd()*6,c:pick(cs).clone().multiplyScalar(rr(.8,1.15))})}
  /* 舗装の割れ目や建物際から生える雑草 */for(let i=0;i<150;i++){const e=i%5;const x=e===0?rr(-15,20.5):e===1?rr(-15.4,-15.2):e===2?rr(-13.8,17.8):e===3?rr(20.7,20.95):rr(-3,20),z=e===0?rr(3,14):e===1?rr(2.6,14):e===2?-8.52:e===3?rr(3,14):14.5;L.push({x,z,y:0,s:rr(.35,.8),ry:rnd()*6,c:pick(cs)})}inst('GrassTufts',tuft(9,.34),M.foliage,L,false)}
 {const g=new THREE.BufferGeometry();{const b=new B();b.tri('foliage',[-.045,0,0,0,.012,-.03,.05,0,0,-.045,0,0,.05,0,0,0,.012,.03],[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],col(0xffffff));const m=b.build('l');g.copy(m.geometry)}const cs=[0xa8622a,0xb98a3a,0x8a4a26,0x6f5a30,0xc07a2e].map(col),L=[];for(let i=0;i<900;i++){let x=rr(-22,26),z=rr(-16,20);const lot=x>-14&&x<18&&z<0&&z>-8.4;if(lot)continue;const wk=x>-14&&x<18&&z>=0&&z<2.3;if(wk&&rnd()<.72)continue;L.push({x,z,y:wk?FY+.004:inPaved(x,z)?.014:hgt(x,z)+.03,s:rr(.7,1.5),ry:rnd()*6,rx:rr(-.15,.15),c:pick(cs)})}inst('FallenLeaves',g,M.foliage,L,false)}
 {const g0=new THREE.IcosahedronGeometry(.5,1),p=g0.attributes.position;for(let i=0;i<p.count;i++){const h=.75+.4*Math.abs(Math.sin(p.getX(i)*9+p.getZ(i)*13+p.getY(i)*7));p.setXYZ(i,p.getX(i)*h,p.getY(i)*h*.62,p.getZ(i)*h)}g0.computeVertexNormals();const b=new B();b.geo('concrete',col(0xffffff),g0);const L=[];for(let i=0;i<70;i++){const x=rr(-50,60),z=rr(-45,45);if(inPaved(x,z)||(x>-24&&x<46&&z>-26&&z<16))continue;L.push({x,z,y:hgt(x,z),s:rr(.4,1.5),ry:rnd()*6,c:col(0x858072).clone()})}inst('Rocks',b.build('r').geometry,M.concrete,L,true)}
 /* ---- 針葉樹の森 ---- */
 {const conifer=(layers,seg,H,R,seed)=>{const b=new B();b.cyl('foliage',0x5a4430,.05,.17,H*.42,[0,H*.21,0],{seg:7});for(let l=0;l<layers;l++){const t=l/layers,y0=H*(.16+.72*t),r=R*(1-t*.86),h=H*(.34-.1*t);const pos=[],nor=[];for(let i=0;i<seg;i++){const a0=i/seg*2*PI+l*.7,a1=(i+1)/seg*2*PI+l*.7,am=(a0+a1)/2;const j=k=>r*(.84+.3*Math.abs(Math.sin(k*7.3+l*2.1+seed)));const r0=j(i),r1=j((i+1)%seg),rm=(r0+r1)/2*.7;const P0=[Math.cos(a0)*r0,y0-r0*.18,Math.sin(a0)*r0],P1=[Math.cos(a1)*r1,y0-r1*.18,Math.sin(a1)*r1],Pm=[Math.cos(am)*rm,y0+.02,Math.sin(am)*rm],T=[0,y0+h,0];const add=(a,b_,c)=>{const u=new THREE.Vector3(...b_).sub(new THREE.Vector3(...a)),v=new THREE.Vector3(...c).sub(new THREE.Vector3(...a)),n=u.cross(v).normalize();if(n.y<0)n.negate();pos.push(...a,...b_,...c);for(let q=0;q<3;q++)nor.push(n.x,n.y,n.z)};add(P0,T,Pm);add(Pm,T,P1)}
    b.tri('foliage',pos,nor,col(0xffffff),{smoothCol:(x,y,z)=>{const e=Math.hypot(x,z)/r;return col(0x3f5638).clone().multiplyScalar(.5+.75*e)}})}return b.build('tree').geometry};
  const tg=[conifer(7,9,10,2.3,1),conifer(6,8,8.4,2.5,4),conifer(8,8,12.5,2.2,7)],far=conifer(4,6,10,2.5,2);const Ls=[[],[],[]],F=[];let n=0;const clear=(x,z)=>(x>-27&&x<47&&z>-31&&z<19.6)||(z>17.8&&z<31);
  while(n<620){const x=rr(-112,118),z=rr(-108,104);if(clear(x,z))continue;const d=Math.max(0,Math.max(-27-x,x-47,-31-z,z-31));if(d>34&&rnd()<.25)continue;n++;const s=rr(.72,1.32),o={x,z,y:hgt(x,z)-.12,s,sy:s*rr(.9,1.2),ry:rnd()*6,rx:rr(-.025,.025),rz:rr(-.025,.025),c:col(0xffffff).clone().multiplyScalar(rr(.75,1.2)).lerp(col(pick([0xffffff,0xd8e8c8,0xe6d8b0])),.6)};if(d>22)F.push(o);else{Ls[n%3].push(o);if(d<8)addCol(x-.25,x+.25,-1,9,z-.25,z+.25,'tree')}}
  /* 敷地内にも数本 */for(const [x,z,s] of[[-21.5,6,1.05],[-22.5,-4,1.2],[25,3.5,.9],[-9.5,-24,1.1],[24.5,-14,1.15],[10,17.4,.62],[16,17.6,.7]]){Ls[0].push({x,z,y:-.1,s,ry:rnd()*6,c:col(0xffffff)});addCol(x-.25,x+.25,-1,9,z-.25,z+.25,'tree')}
  tg.forEach((g,i)=>inst('Conifers_'+'ABC'[i],g,M.foliage,Ls[i],true));inst('Conifers_Far',far,M.foliage,F,false)}

 /* ---- 増築予定地の杭(将来の客室棟・レストラン) ---- */
 {const b=new B(),plots=[[EAST+1,EAST+19,-8.4,2.3],[-26,-16.5,-6,4],[-6,16,-28,-17]];for(const [a,c,d,e] of plots)for(const x of[a,c])for(const z of[d,e]){if(z>2&&x>18&&x<21)continue;b.box('woodraw',WOOD.light,[.05,.6,.05],[x,.28,z],{ch:.006}).box('foliage',0xd9583a,[.1,.06,.004],[x+.05,.52,z],{ch:0})}env.add(b.build('Expansion_Stakes'))}
 {const b=new B();b.box('rust',0x4a5a6a,[.28,.24,.46],[0,1.15,0],{ch:.03,wear:.3}).box('woodraw',0x6b543c,[.09,1.1,.09],[0,.55,0],{ch:.01}).box('rust',0xa8322a,[.012,.14,.06],[.15,1.25,-.1]);P(solid(b.build('Mailbox')),-3.0,0,19.7,.05)}
 {const g=G('Sign_ParkingRules'),t=textPlane('Sign_ParkingRules_Face',.62,.42,(q,w,h)=>{q.fillStyle='#e9dfc4';q.fillRect(0,0,w,h);q.fillStyle='#7a2a1e';q.textAlign='center';q.font=`700 ${h*.2}px sans-serif`;q.fillText('宿泊者専用',w/2,h*.36);q.fillStyle='#33261a';q.font=`${h*.14}px sans-serif`;q.fillText('夜間は徐行',w/2,h*.64);q.fillText('（人以外も通ります）',w/2,h*.85)});t.position.set(0,1.3,.02);const b=new B();b.box('woodraw',0x6b543c,[.07,1.5,.05],[0,.75,-.02],{ch:.008}).box('wood',0x5b4030,[.68,.48,.02],[0,1.3,.005],{ch:.006});g.add(b.build('Sign_ParkingRules_Post'),t);P(g,18.4,0,3.4,.0)}
}

/* ---------- 空(時刻で変化) ---------- */
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},gnd:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},md:{value:new THREE.Vector3(.5,.6,.4).normalize()},night:{value:0},t:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(230,32,20),new THREE.ShaderMaterial({name:'FX_Sky',uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,gnd,sunC,sd,md;uniform float night,t;
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h3(vec3(i,1.)),b=h3(vec3(i+vec2(1,0),1.)),c=h3(vec3(i+vec2(0,1),1.)),e=h3(vec3(i+vec2(1,1),1.));return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);}
 void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(hor,top,pow(clamp(y*1.35,0.,1.),.55));c=mix(c,gnd,smoothstep(0.,-.12,y));
 float s=max(dot(v,sd),0.);c+=sunC*(pow(s,900.)*6.+pow(s,18.)*.32+pow(s,4.)*.12);
 if(y>.02){vec2 q=v.xz/(y+.18)*1.6+vec2(t*.004,0.);float cl=n2(q)*.55+n2(q*2.3)*.28+n2(q*5.1)*.17;cl=smoothstep(.5,.85,cl)*smoothstep(.02,.25,y);c=mix(c,mix(hor*1.15+sunC*.1,vec3(.03,.035,.05),night),cl*.55);
  float m=dot(v,md);c+=night*vec3(.9,.92,.8)*smoothstep(.99955,.9997,m)*(1.-.3*n2(v.xy*90.))+night*vec3(.25,.3,.35)*pow(max(m,0.),160.)*.35;
  vec3 g=floor(v*190.);float st=h3(g);if(st>.9965){vec3 f=fract(v*190.)-.5;c+=night*(1.-cl)*smoothstep(.35,.0,length(f))*vec3(.8,.85,1.)*(.35+.65*fract(st*913.));}}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));sky.name='Sky';sky.frustumCulled=false;sky.renderOrder=-10;
/* 時刻キー: [時, 天頂, 地平, 光色, 光強度, 半球光(空), 強度, 霧色, 霧濃度, 夜度, 昼度] */
const KEYS=[
 [0 ,0x0b1322,0x1b2838,0x7f9ad0,.34,0x33466a,.30,0x0c141d,.0165,1,0],
 [4.6,0x0a1020,0x1b2634,0x7f9ad0,.30,0x3a4a6a,.32,0x131c27,.0185,1,0],
 [6.0,0x4a6286,0xe0a27a,0xffb27a,1.3,0x9ab0c8,.8,0xb59a8a,.011,.35,.35],
 [8.0,0x5a92bc,0xd9dcc8,0xffe2b8,3.0,0xc6d6dc,2.0,0xc4cfc8,.0055,0,.9],
 [12.5,0x4a8abf,0xcfdcd4,0xfff0d4,3.6,0xccdce2,2.2,0xc2d0cc,.0045,0,1],
 [15.8,0x5a90b4,0xe6dcbc,0xffe0ae,3.4,0xcfd6d2,2.0,0xcfccb8,.005,0,.95],
 [17.3,0x56749a,0xf0b074,0xffb468,2.7,0xbcb6bc,1.35,0xd0a884,.007,.12,.6],
 [18.3,0x3a4a6c,0xc98a62,0xffa468,1.1,0x8d90a8,.7,0x7d6c6a,.0095,.55,.22],
 [19.2,0x131d36,0x3f4a62,0x8a98c0,.4,0x46567a,.42,0x262e40,.0125,.9,.04],
 [20.5,0x0d1628,0x1e2c40,0x7f9ad0,.36,0x35486c,.31,0x0e1620,.0155,1,0],
 [24,0x0b1322,0x1b2838,0x7f9ad0,.34,0x33466a,.30,0x0c141d,.0165,1,0]];
const E={hour:18.75,night:.6,day:.2};window.__env=E;
const _ca=new THREE.Color(),_cb=new THREE.Color();
const mixHex=(o,a,b,t)=>o.copy(_ca.set(a)).lerp(_cb.set(b),t);

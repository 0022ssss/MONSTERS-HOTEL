/* ============================================================
   11z ADAPT — ランク3で作った営業の仕組みを、雪山のリゾートの建物につなぐ
   (名前の対応・エレベーター2基・使わない設備の控え・道具の置き場)
   ============================================================ */
const ALIAS={Reception_KeyBox:'Front_KeyCabinet',Reception_Computer:'Front_Computer',Reception_Computer_Screen:'Front_Computer_Screen',Reception_Phone:'Front_Phone',Reception_GuestBook:'Front_Ledger',Reception_CCTV:'Front_CCTV',Reception_LuggageShelf:'Baggage_Shelf',Reception_Counter:'Front_Counter',Electrical_BreakerPanel:'Equip_BreakerPanel',Electrical_BackupGenerator:'Gen_Generator',Kitchen_SinkUnit:'Kitchen_Sink',Restaurant_CoffeeMachine:'Buffet_CoffeeMachine',Restaurant_ReturnCounter:'Restaurant_DrinkStation',Linen2_DirtyBin:'Linen2_Bin',Linen3_DirtyBin:'Linen3_Bin',Laundry_DirtyBin_1:'LaundryB_LinenCart_1',Laundry_DirtyBin_2:'LaundryB_LinenCart_2',Linen2_Cart:'Clean2_Cart',Linen3_Cart:'Clean3_Cart',Cleaning_Cart_1:'Corr1W_Cart',Vending_Machine_1:'SpaHall_Vending',Tool_Toolbox:'Equip_Toolbox',Sign_Main:'Resort_Sign'};
for(let i=1;i<5;i++)ALIAS['Laundry_Washer_'+i]='LaundryB_Washer_'+i;for(let i=1;i<4;i++)ALIAS['Laundry_Dryer_'+i]='LaundryB_Dryer_'+i;
/* ---------- エレベーター:客用(G)を営業の「LF」とし、業務用(S)は従業員が使う ---------- */
const LG_=LIFTS[0],LS_=LIFTS[1],LF=LG_.s,SHX=LGX,LFT={x0:LGX-1.25,x1:LGX+1.25,z0:-8.44,z1:-6.0,cap:4,get speed(){return LG_.speed},set speed(v){LG_.speed=LS_.speed=v},get wait(){return LG_.wait},set wait(v){LG_.wait=LS_.wait=v}};
Object.assign(LF,{err:'',red:0,manual:0});
const LV={g:LG_.g,lit:1,moving:false},fyOf=n=>FLOORS[n].fy,inCar=(x,z,y)=>LG_.inside(x,z,y),liftOf=(x,z,y)=>LIFTS.find(l=>l.inside(x,z,y));
const liftView=()=>LIFTS.forEach(l=>l.view());
function liftCall(n){return LF.lock?false:LG_.call(n)}
function liftStep(dt,o={}){const L=LF;if(o.powered===false||L.lock){if(L.manual){L.d=Math.min(1,L.d+dt*.6);if(L.d>=1&&!L.lock){L.st='wait';L.t=6}}return 0}L.manual=0;return LG_.step(dt,o)}
/* ---------- 温水プールの営業は次の段階。それまで客は泳がない ---------- */
const inPool=()=>false,poolOpen=()=>false,addLeaf=()=>{},swimmers=()=>[],poolQ=()=>4,poolTick=()=>{},poolView=()=>{},buildPoolWork=()=>{},netTick=()=>{},WATY=-.2,SWY=-.9;
const usedTow=()=>[],TB_=0;function* changeTo(){}function* swim(){}function* poolOut(){}function* barSeat(){}function* shopping(){}function dropTowel(){}
/* ---------- 客の車:飾りで停まっている車の枠は使わない ---------- */
{const mv=(n,x,z)=>{const o=root.getObjectByName(n);if(!o)return;const ox=o.position.x,oz=o.position.z;for(const c of colliders)if(Math.abs((c.x0+c.x1)/2-ox)<.4&&Math.abs((c.z0+c.z1)/2-oz)<.4&&c.y1<4&&c.y1>.8&&c.x1-c.x0>1.4){for(const a of GRID.values()){const i=a.indexOf(c);if(i>=0)a.splice(i,1)}c.x0+=x-ox;c.x1+=x-ox;c.z0+=z-oz;c.z1+=z-oz;for(let i=Math.floor((c.x0-1.4)/CELL);i<=Math.floor((c.x1+1.4)/CELL);i++)for(let j=Math.floor((c.z0-1.4)/CELL);j<=Math.floor((c.z1+1.4)/CELL);j++){const k=i*1000+j;let a=GRID.get(k);if(!a)GRID.set(k,a=[]);a.push(c)}}
 if(window.__BM){const b=blobs.findIndex(q=>q.o===o);if(b>=0){const M4=new THREE.Matrix4();window.__BM.getMatrixAt(b,M4);M4.elements[12]+=x-ox;M4.elements[14]+=z-oz;window.__BM.setMatrixAt(b,M4);window.__BM.instanceMatrix.needsUpdate=true}}o.position.x=x;o.position.z=z};
 mv('Car_SUV',33.25,17.0);mv('Car_SkiWagon',36.35,17.1);mv('Car_Wagon_2',36.35,33.6)}
const PSLOT=[[20.85,17],[23.95,17],[27.05,17],[30.15,17],[17.75,33.6],[20.85,33.6],[23.95,33.6],[27.05,33.6],[30.15,33.6],[17.75,17],[33.25,33.6]];
/* 外の客用の車。ランク3と同じ形の車をこの建物の「vehicle」で作り、部品だけ借りる */
function car(id,c,x,z,r,type){const L=colliders.length,B0=blobs.length,P0=PARK.length;const o=vehicle(id+'_'+Math.random().toString(36).slice(2,7),{sedan:'wagon',wagon:'wagon',sport:'suv'}[type]||'wagon',c,0,60,0);colliders.length=L;blobs.length=B0;PARK.length=P0;o.parent?.remove(o);const g=new THREE.Group();o.position.set(0,0,0);o.rotation.set(0,PI/2,0);g.add(o);g.name=id;return g}
/* ---------- 天気:ランク3の「hour / over」に当たる物 ---------- */
var hour=17,over=false;
/* ---------- 座れる場所(ロビー・回廊・暖炉まわり・展望ラウンジ) ---------- */
{const v=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();const S_=(n,k,off,yo=0)=>{const o=root.getObjectByName(n);if(!o)return;o.getWorldPosition(v);o.getWorldQuaternion(q);e.setFromQuaternion(q,'YXZ');off.forEach((d,i)=>POINTS.seats.push({id:`${k}_${n}_${i+1}`,x:v.x+Math.cos(e.y)*d,y:v.y+yo,z:v.z-Math.sin(e.y)*d,yaw:e.y}))};
 S_('Lobby_Sofa_W','Lobby',[-.45,.45]);S_('Lobby_Sofa_E','Lobby',[-.45,.45]);S_('Lobby_Wing_1','Lobby',[0]);S_('Lobby_Wing_2','Lobby',[0]);for(const f of[2,3]){for(const c of['ArmChair_1','ArmChair_2','Chair_W','Chair_E'])S_(`Gallery${f}_${c}`,'Gallery',[0])}S_('Restaurant_Sofa_W','FireSide',[-.45,.45]);S_('Restaurant_Sofa_E','FireSide',[-.45,.45])}
/* ---------- 道具:モップ・掃除機・工具箱・昇降機の制御盤 ---------- */
{const hide=n=>{const o=root.getObjectByName(n);if(o){o.visible=false;o.userData.hide=true}};for(const f of[2,3]){hide(`Clean${f}_Tools`);hide(`Clean${f}_Vacuum`);for(const k of[2300,2310,2320])hide(`Linen${f}_Sheet_${k}`)}for(const k of['T320','T321','T330','T331'])hide('LaundryB_'+k);
 const B_=(n,f,z,x,y,Z_,ry=0)=>{const b=new B();f(b);const o=b.build(n);o.position.set(x,y,Z_);o.rotation.y=ry;zones[z].i.add(o);o.updateMatrixWorld(true);return o};
 for(const [f,F] of[[2,F2],[3,F3]]){B_(`Clean${f}_MopRail`,b=>{b.box('wood',0x7a5838,[1.5,.09,.03],[0,1.5,.015],{ch:.008});for(let i=0;i<4;i++)b.cyl('metal',0xb8bcc0,.012,.012,.06,[-.55+i*.36,1.5,.05],{seg:8,r:[PI/2]});b.rod('wood',0xb08a58,[.52,.25,.09],[.52,1.6,.05],.013,7).box('satin',0xb0332a,[.26,.16,.03],[.52,.16,.1],{ch:.01})},'Clean'+f,-20.8,F.fy,-7.2,PI/2)}
 for(const n of[1,2]){const m=B_('Tool_Mop_'+n,b=>{b.rod('wood',0xb08a58,[0,.1,0],[0,1.4,0],.014,8).cyl('satin',0x2f6a8a,.045,.055,.06,[0,.11,0],{seg:12});for(let i=0;i<14;i++){const a=i/14*2*PI;b.rod('fabric',i%2?0xe9e2d0:0xd8cfb8,[Math.cos(a)*.03,.1,Math.sin(a)*.03],[Math.cos(a)*.13,.012,Math.sin(a)*.11],.013,5)}},'Clean2',-20.7,F2.fy,-7.6+n*.36);m.userData.hide=true;m.visible=false}
 /* 昇降機の制御盤:地下の設備管理室 */B_('Machine_LiftPanel',b=>b.box('metal',0x5a6660,[.5,.7,.12],[0,0,.06],{ch:.012,wear:.3}).box('satin',0xe8dfc4,[.42,.12,.004],[0,.24,.122],{ch:0}).box('satin',0x24211d,[.1,.3,.02],[.0,-.06,.125],{ch:.004}).cyl('gloss',0x3aa05a,.018,.018,.02,[-.15,.06,.126],{seg:10,r:[PI/2]}).cyl('gloss',0xc8321e,.018,.018,.02,[-.15,-.02,.126],{seg:10,r:[PI/2]}),'Equip',-8.86,F0.fy+1.55,-5.02,PI/2);
 {const b=new B();b.rod('metal',0xc9c4b6,[0,0,0],[0,.16,.08],.012,8).sph('gloss',0xc8221e,.03,[0,.17,.085],[1,1,1],10,8);const o=b.build('Machine_LiftPanel_Lever');o.position.set(0,-.08,.12);const p=root.getObjectByName('Machine_LiftPanel');p.add(o);o.userData.dyn=true;const t=plateSign('Machine_LiftPanel_Sign','昇降機 制御盤',.38,.09,'#e8dfc4','#2a1c10');t.position.set(0,.24,.126);p.add(t);p.updateMatrixWorld(true)}}

/* トレー8枚:受け渡し台の下の棚(厨房側)に2山 */
const TRAYN=8,TRAYH=i=>[-19.13,F1.fy+.477+(i%4)*.03,i<4?-14.88:-17.16,PI/2];
/* 1階 防災センターの、除霊用具の棚 */
{const b=new B();for(const s of[-.62,.62])b.box('wood',0x5e3a22,[.05,1.62,.36],[s,.81,0],{ch:.006,wear:.35});for(const y of[.3,.78,1.13,1.6])b.box('wood',0x7a4e30,[1.24,.024,.36],[0,y,0],{ch:.005,wear:.35});b.box('wood',0x4a2c1a,[1.24,1.5,.015],[0,.86,-.17],{ch:0});for(let i=0;i<3;i++)b.box('woodraw',0xb08a56,[.3,.2,.26],[-.4+i*.4,.412,.02],{ch:.01});const o=b.build('Security_GhostShelf');o.position.set(9.3,F1.fy,-15.2);o.rotation.y=PI/2;zones.Security.i.add(o);const t=plateSign('Security_GhostSign','除霊用具',.5,.11,'#5e2a4a','#f0dca8');t.position.set(0,1.52,.19);o.add(t);o.updateMatrixWorld(true);const c=addCol(9.1,9.49,F1.fy,F1.fy+1.62,-15.84,-14.56,'furn');for(let i=1;i<=3;i++)for(let j=-5;j<=-3;j++){const k=i*1000+j;let a=GRID.get(k);if(!a)GRID.set(k,a=[]);a.push(c)}}
/* もとの大きさを基準に、少しだけ大きくする */const bsc=(o,k)=>{const u=o.userData;u.bs0??=o.scale.clone();o.scale.copy(u.bs0).multiplyScalar(k)};

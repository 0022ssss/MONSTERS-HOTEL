/* ============================================================
   15e POOL — プールの管理:落ち葉・タオル・飲み物・ろ過装置
   S.pool={leaf:[[id,x,z]..], dirt:0..1 水の汚れ, filt:0..1 ろ過装置の調子, od:[x,z]|0 水中の異変}
   ============================================================ */
const WATY=.17;/* 水面の高さ */
const inPool=(x,z,m=0)=>x>POOL[0]+m&&x<POOL[1]-m&&z>POOL[2]+m&&z<POOL[3]-m;
const poolOpen=()=>{const h=hourOf();return h>=8&&h<20.4&&!(S.evt('storm')&&S.h>16.5&&S.h<33)&&!Object.values(S.ghosts).some(g=>g.k==='drown'&&g.room<0)};
const addLeaf=n=>{for(let i=0;i<n&&S.pool.leaf.length<14;i++)S.pool.leaf.push([uid(),+RR(POOL[0]+.5,POOL[1]-.5).toFixed(2),+RR(POOL[2]+.5,POOL[3]-.5).toFixed(2)])};
const swimmers=()=>Object.values(S.guests).filter(g=>g.inw);
const usedTow=()=>Object.values(S.items).filter(i=>i.t==='utowel'&&i.room==null&&!i.by&&i.z<-17.4);
/* 仕上がり:きれいな水・タオル・落ち葉で決まる */
const poolQ=()=>clamp(4.9-S.pool.dirt*3.2-S.pool.leaf.length*.16-(S.stock.ptow<1?.7:0)-usedTow().length*.12,1,5);
Object.assign(ACT,{
 ptow:{p(a){const t=heldOf(a)?.t,n=S.stock.ptow;if(a.cart)return null;if(t==='towel')return n<CAP().ptow?{e:'プールタオルを補充する（6枚）'}:need('タオル置き場はいっぱい');if(t==='linen')return n<CAP().ptow?{e:'洗い上がりのタオルを並べる'}:need('タオル置き場はいっぱい');return t?null:need(`プールタオル　残り${n}枚`)},e(a){const h=heldOf(a);S.stock.ptow=Math.min(CAP().ptow,S.stock.ptow+(h.t==='towel'?6:8));consume(a);fx('cloth',atA(a));if(S.stock.ptow>=CAP().ptow-4)fx('ok',atA(a))}},
 ubin:{p(a){const h=heldOf(a);return h&&(h.t==='utowel'||h.t==='dsheet')?{e:'使用済みタオルを入れる'}:null},e(a){const h=heldOf(a);S.lin.w+=h.t==='utowel'?1:(h.d.tw||0);if(h.t==='dsheet'&&!h.d.only)S.lin.s++;consume(a);fx('cloth',atA(a))}},
 bar:{p(a){return heldOf(a)||a.cart?null:S.stock.bar>0?{e:'トロピカルドリンクを作る',hold:[1.1,.9,.7,.5][UP('stove')]}:need('ドリンクの材料がない（明日の14時に入荷）')},e(a){S.stock.bar--;give(a,'trop');fx('water',[19.07,1.4,-19.95])}},
 filter:{p(a){if(a.cart)return null;const f=S.pool.filt;return heldOf(a)?null:f<.72?{e:`ろ過装置を洗う（調子 ${Math.round(f*100)}%）`,hold:1.5}:need(`ろ過装置　調子 ${Math.round(f*100)}%・水の汚れ ${Math.round(S.pool.dirt*100)}%`)},e(a){S.pool.filt=1;fx('fix',atA(a));fx('water',atA(a));rate('equip',4.6,.05);fx('!done',null,['ろ過装置を整備した','水がきれいになっていきます'])}},
});
/* すくい網 */
function netAim(a){const f=fwd(a),h=a.y+1.62-WATY;let d=f[1]<-.04?h/-f[1]*Math.hypot(f[0],f[2]):4.6;d=clamp(d,.6,4.6);const l=Math.hypot(f[0],f[2])||1;return[a.x+f[0]/l*d,a.z+f[2]/l*d]}
function netTick(a,dt){const [x,z]=netAim(a);if(!inPool(x,z,-.2))return;if((a.sq=(a.sq||0)-dt)<=0){a.sq=.7;fx('water',at3(x,z,WATY+.1))}const L=S.pool.leaf;let i=L.findIndex(l=>Math.hypot(l[1]-x,l[2]-z)<.85);if(i<0){a.nt=0;return}a.nt=(a.nt||0)+dt;if(a.nt<.45)return;a.nt=0;L.splice(i,1);S.pool.dirt=Math.max(0,S.pool.dirt-.02);fx('set',at3(x,z,WATY+.1),'towel');if(!L.length){fx('ok',at3(x,z,WATY+.3));fx('!done',null,['プールの落ち葉をすべて片付けた','']);rate('pool',4.8,.07)}}
{const t=toolTick;toolTick=function(a,dt){const it=heldOf(a);if(a.use&&it?.t==='net')return netTick(a,dt);return t(a,dt)}}
function poolTick(dt){const P=S.pool,n=swimmers().length,F=P.filt*(S.power?1:.1)*(1+.55*UP('filter'));P.filt=Math.max(.05,P.filt-dt*(.00065+n*.0004)*[1,.8,.6,.4][UP('filter')]);P.dirt=clamp(P.dirt+dt*(n*.0011+P.leaf.length*.00016+.0002-F*.00095),0,1);
 const h=S.h;if(h>31.5&&P.d8!==S.day){P.d8=S.day;addLeaf(S.day===1?2:RI(2,4))}if(S.evt('wind')&&h>15&&h<33&&(P.wt=(P.wt??6)-dt)<=0){P.wt=RR(16,30);addLeaf(RI(1,3));fx('whoosh',[0,1,-27])}}
/* 見た目 */
const PV={};
function buildPoolWork(){ia('ptow',N('Pool_TowelStation'));ia('ubin',N('Pool_UsedTowelBin'));ia('bar',N('Pool_Bar_Juicer'),N('Pool_Bar'));ia('filter',N('Machine_PoolFilter'));
 PV.tow=Array.from({length:27},(_,i)=>N('Pool_Towel_'+(i+1))).filter(Boolean);
 const q=new B();q.prism('matte',0xffffff,[[0,.09],[.035,.05],[.045,0],[.025,-.05],[0,-.075],[-.025,-.05],[-.045,0],[-.035,.05]],.006,[0,0,0],{r:[-PI/2,0,0],bevel:.001});const g=q.build('PoolLeafGeo');PV.leafG=g.geometry;PV.leafM=[0xb0702a,0x8a5a24,0xc89a3a,0x6a7a34].map(c=>patch(new THREE.MeshStandardMaterial({name:'M_Leaf',color:c,roughness:.8,side:THREE.DoubleSide})));PV.leaf={};
 /* 掃除の目印 */}
function poolView(){setN(PV.tow,Math.ceil(S.stock.ptow/CAP().ptow*PV.tow.length));poolU.dirt.value=S.pool.dirt;const o=S.pool.od;poolU.odd.value=o?1:0;if(o)poolU.oddP.value.set(o[0],o[1]);window.__pool={clean:1-S.pool.dirt};
 const seen={};for(const [id,x,z] of S.pool.leaf){seen[id]=1;let m=PV.leaf[id];if(!m){m=new THREE.Mesh(PV.leafG,PV.leafM[id%4]);m.scale.setScalar(1.7);m.userData.fx=true;m.rotation.y=id*1.7;g_sea.add(m);m.userData.p=[x,z];PV.leaf[id]=m}}for(const id in PV.leaf)if(!seen[id]){g_sea.remove(PV.leaf[id]);delete PV.leaf[id]}}
WFX.push((dt,T)=>{for(const id in PV.leaf||{}){const m=PV.leaf[id],[x,z]=m.userData.p,k=+id;m.position.set(x+.16*Math.sin(T*.21+k),WATY+.012+.012*Math.sin(T*1.5+k),z+.16*Math.cos(T*.17+k*2));m.rotation.y=k*1.7+Math.sin(T*.13+k)*.6}});

/* ---------- 客の過ごし方 ---------- */
Object.assign(POSE,{swim:{y:-.05,tL:.55,tR:.75,kL:.35,kR:.2,aL:[-2.5,0,.25],aR:[-2.5,0,-.25],eL:-.35,eR:-.35,lean:1.05},tread:{y:0,tL:-.35,tR:-.2,kL:.6,kR:.5,aL:[-.75,0,.75],aR:[-.75,0,-.75],eL:-.55,eR:-.55},sun:{y:-.35,tL:-1.5,tR:-1.5,kL:.02,kR:.02,aL:[-.25,0,.12],aR:[-.25,0,-.12],eL:-.45,eR:-.45,lean:-.72},drown:{y:.05,tL:-.2,tR:-.1,kL:.4,kR:.4,aL:[-2.7,0,.4],aR:[-2.6,0,-.4],eL:-.4,eR:-.4,lean:-.1}});
const EDGE=[[-4.4,-22.45,0,-1],[-1.6,-22.45,0,-1],[1.6,-22.45,0,-1],[4.6,-22.45,0,-1],[-7.55,-25.2,1,0],[-7.55,-28.6,1,0],[7.55,-25.2,-1,0],[7.55,-28.6,-1,0]];
const SWY=-1.12;
/* 部屋で水着に着替えてから出かける */
function* changeTo(g,v){if(!!g.sw===!!v)return;if(!g.inr)yield* goRoom(g,1);if(g.panic)return;yield* walk(g,L(g,LUX(g.room)?2.0:1.72),-11.75,GY(g),{yaw:0});yield* wait(2.2);g.sw=v?1:0;yield* walk(g,L(g,DV),-12.6,GY(g));S.doors['b'+g.room]=0}
function* swim(g){yield* changeTo(g,1);if(g.panic)return;yield* leaveRoom(g);const E=EDGE.filter(e=>nFree(e[0],e[1],FA)&&!Object.values(S.guests).some(q=>q!==g&&q.edg===e[0]+','+e[1])),e=PICK(E.length?E:EDGE);g.edg=e[0]+','+e[1];if(!(yield* walk(g,e[0],e[1],FA,{yaw:Math.atan2(e[2],e[3])}))||!poolOpen()){g.edg=0;return}
 if(S.pool.dirt>.55||S.pool.leaf.length>8){say(g,'うーん、水が少し汚れていますね……。');g.sat.pool=Math.min(g.sat.pool??5,2.4);rate('pool',2,.08);g.edg=0;yield* wait(3);return}
 yield* glide(g,e[0]+e[2]*1.25,e[1]+e[3]*1.25,SWY,Math.atan2(e[2],e[3]),'tread',.8);fx('splash',at3(g.x,g.z,WATY));fx('!splash',at3(g.x,g.z,WATY));g.inw=1;g.edg=0;g.used.pool=1;let t=RR(16,30);
 while(t>0&&!g.panic&&poolOpen()){if(g.drown){yield* drowning(g);if(g.panic)return;break}const x=RR(POOL[0]+1.1,POOL[1]-1.1),z=RR(POOL[2]+1.1,POOL[3]-1.1);g.an='swim';let lim=9;while(lim>0&&!g.drown){const dt=yield;t-=dt;lim-=dt;const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz);if(d<.25)break;g.yaw=angTo(g.yaw,Math.atan2(dx,dz),dt*1.8);const s=.72*dt;g.x=clamp(g.x+Math.sin(g.yaw)*s,POOL[0]+.7,POOL[1]-.7);g.z=clamp(g.z+Math.cos(g.yaw)*s,POOL[2]+.7,POOL[3]-.7);g.sp=.7;g.y=SWY+.03*Math.sin(T*2+g.k)}g.sp=0;g.an='tread';let w=RR(1.5,4);while(w>0&&!g.drown){const dt=yield;w-=dt;t-=dt;g.y=SWY+.04*Math.sin(T*2+g.k)}}
 if(g.drown)yield* drowning(g);if(g.inw)yield* poolOut(g);const q=poolQ();g.sat.pool=q;rate('pool',q,.12);if(q>=4.4)g.ev.push('pool');
 if(g.panic)return;/* タオル */const st=[9.6+RR(-.4,.4),-18.85];yield* walk(g,st[0],st[1],FA,{yaw:0});if(S.stock.ptow>0){S.stock.ptow--;g.tw=1;fx('cloth',at3(g.x,g.z,FA+1))}else{say(g,'タオルが置いてありませんね……。');g.sat.pool-=.8;rate('pool',1.8,.08)}yield* sunbed(g)}
/* いちばん近い縁まで泳いで上がる */
function* poolOut(g){const c=[[clamp(g.x,-5.6,5.6),-22.45,0,-1],[-7.55,clamp(g.z,-30,-24),1,0],[7.55,clamp(g.z,-30,-24),-1,0]].filter(e=>nFree(e[0],e[1],FA)).sort((a,b)=>Math.hypot(a[0]-g.x,a[1]-g.z)-Math.hypot(b[0]-g.x,b[1]-g.z)),e=c[0]||[0,-22.45,0,-1];g.an='swim';const tx=e[0]+e[2]*.75,tz=e[1]+e[3]*.75;let lim=16;while(lim>0){const dt=yield;lim-=dt;const dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<.12)break;g.yaw=angTo(g.yaw,Math.atan2(dx,dz),dt*4);const s=Math.min(d,(g.panic?1.6:.95)*dt);g.x+=dx/d*s;g.z+=dz/d*s;g.y=SWY}yield* glide(g,e[0],e[1],FA,Math.atan2(-e[2],-e[3]),'stand',.9);fx('splash',at3(g.x,g.z,WATY));g.inw=0;g.y=FA}
const BEDS=POINTS.seats.filter(p=>/^Pool_Lounger/.test(p.id));
function* sunbed(g){const o=BEDS.filter(p=>seatFree(p.id)),wet=g.tw;if(!o.length||!poolOpen()){if(wet)dropTowel(g);return}const p=PICK(o);if(!(yield* sitAt(g,p,'sun')))return;let t=RR(14,26);if(!g.req&&!ghBusy()&&rqOpen()<(actors.length>2?3:2)&&CHANCE(S.day===1?.35:.6)){yield* wait(3);request(g,'trop')}while((t>0||(g.req?.k==='trop'&&g.req.t<80))&&!g.panic){t-=yield;if(S.h>=g.due&&!g.ate&&g.req?.k!=='trop')break}if(g.req?.k==='trop'){g.req=null}const q=seatStand(p);yield* standUp(g);if(wet)dropTowel(g,p)}
function dropTowel(g,p){g.tw=0;if(CHANCE(.3)){S.lin.w++;return}const x=p?p.x+RR(-.1,.1):g.x,z=p?p.z+RR(-.1,.1):g.z;const y=p?FA+.36:FA;spawn('utowel',x,y,z,{},{r:RR(0,6)})}
/* プールバー */
const BARS=POINTS.seats.filter(p=>/^Pool_Bar_/.test(p.id));
function* barSeat(g){const o=BARS.filter(p=>seatFree(p.id));if(!o.length||!poolOpen())return pubSpot(g);if(!(yield* sitAt(g,PICK(o),'sit')))return;if(!g.req&&!ghBusy()&&CHANCE(.7)){yield* wait(2);request(g,'trop')}let t=RR(12,20);while((t>0||(g.req?.k==='trop'&&g.req.t<80))&&!g.panic)t-=yield;if(g.req?.k==='trop')g.req=null}
/* 売店 */
const SHOPN=['絵はがき','貝がらの置物','灯台の模型','海塩キャラメル','麦わら帽子','ホテルのマグカップ'];
function* shopping(g){const b=PICK([[9.7,-1.4],[9.7,-3.5]]);yield* walk(g,b[0]+RR(-.3,.3),b[1],FA,{yaw:RR(-PI,PI)});yield* wait(RR(4,8));if(g.panic||Object.values(S.guests).some(q=>q.buy))return;if(!(yield* walk(g,11.55,-2.0,FA,{yaw:PI/2})))return;g.buy=RI(6,15)+(g.ty==='rich'||g.ty==='vip'?10:0);g.bt=0;g.it_=PICK(SHOPN);say(g,`${g.it_}をください。`);while(g.buy&&g.bt<44&&!g.panic){g.bt+=yield;if(S.h>=g.outAt)break}if(g.buy){g.buy=0;if(!g.panic){say(g,'お店の方、いないのかな……。');g.sat.serve-=.15}}}

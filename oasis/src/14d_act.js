/* ============================================================
   14d ACT — 見ている物への操作。判定はホスト、表示は手元
   key: i:持ち物 s:館内の物 u:操作する場所 g:客 m:怪異 v:乗り物 x:館内の扉や機器 P:置く
   ============================================================ */
const HOTS={};/* id→{p,label(a,h),use(a,h),need,o} */
const hot=(id,x,y,z,w,h,d,label,use,o={})=>{const g=new THREE.Group();g.name='Hot_'+id;const m=hitBox(g,w,h,d,0);m.position.y=0;g.position.set(x,y,z);g.rotation.y=o.ry||0;GV.add(g);HOTS[id]={id,x,y,z,label,use,o:g,...o};g.userData.act={label:'',use:null,gk:'u:'+id};acts.push(g);actPos.set(g,qV(x,y,z));return HOTS[id]};
const hotV=(id,v)=>{const g=HOTS[id]?.o;if(g){g.userData.held=!v}};
/* 物に物を使うとき(持ち物→置いてある物)。順に試す */
const COMBO=[];/* [判定(h,i,a), 名前, 実行(a,h,i)] */
const combo=(h,i,a)=>h&&i&&h.id!==i.id?COMBO.find(c=>c[0](h,i,a)):null;
const USEH=[];/* 手に持った物を左クリックで使う: [種類, 実行(a,i,key)] */
/* 館内の機器のうち、ゲームで役割を持つもの: 名前→{label,use} */
const OVR={};
const gkOf=o=>{if(!o)return null;const a=o.userData.act;if(a?.gk)return a.gk;if(a?.grab==='hold'&&!a.use)return's:'+o.name;return'x:'+o.name};
const XOBJ={};for(const o of acts)if(o.userData.act.use)XOBJ[o.name]=o;
const coldDoors=Object.fromEntries(Object.entries(XOBJ).filter(([n,o])=>/^Fridge_.*_Door_/.test(n)&&o.userData.hinge));
/* 右手 → 左手 → 空いた手 の順に、できることを探す(ランク4と同じ) */
const swapH=a=>{const h=a.held;a.held=a.held2;a.held2=h},NGL=/が必要|手を空け|空いた手|両手がふさ|まだ/;
const withH=(a,m,f)=>{if(!m)return f();swapH(a);try{return f()}finally{swapH(a);if(!a.held&&a.held2){a.held=a.held2;a.held2=null}}};
const labWith=(a,m,key)=>withH(a,m,()=>gLab0(a,key))||'';
function handFor(a,key){if(a.kind==='bot'||!a.held||a.veh||a.cart!=null||!/^[ugmxs]/.test(key))return 0;const h=heldOf(a);if(!h)return 0;const l1=gLab0(a,key),bad=!l1||NGL.test(l1);if(a.held2){const l2=labWith(a,1,key);if(!l2||NGL.test(l2)||l2===l1)return 0;if(bad)return 1;const q=a.held,r=a.held2;a.held=a.held2=null;const l0=gLab0(a,key);a.held=q;a.held2=r;return l1===l0?1:0}if(bad&&!two_(h.t)&&key[0]!=='s'){const l0=labWith(a,1,key);if(l0&&!NGL.test(l0)&&l0!==l1)return 1}return 0}
let gLabel=(a,key)=>key?labWith(a,handFor(a,key),key):'';
function gLab0(a,key){const h=heldOf(a);if(!key)return'';const p=key[0],id=key.slice(2);
 if(a.veh)return vehLabel(a,key);if(a.cart!=null)return'台車をはなす';
 if(p==='i'){const i=S.items[id];if(!i||i.by)return'';const c=combo(h,i,a)||combo(held2Of(a),i,a);if(c)return typeof c[1]==='function'?c[1](h,i,a):c[1];if(i.t==='tray'&&!h)return trayLabel(i);return canHold(a,i.t)?itN(i)+'（両手がふさがっています）':itN(i)+'を持つ'}
 if(p==='s'){const s=SRC[id];if(!s||S.tk[id])return'';const f={id:'',t:s.t,d:s.t==='dish'?{f:s.f}:{},src:id},c=combo(h,f,a);if(c)return typeof c[1]==='function'?c[1](h,f,a):c[1];return canHold(a,s.t)?s.l+'（両手がふさがっています）':(ING[s.t]?ING[s.t].n:s.l)+(s.o.userData.supply?'を取る　残り '+portionsLeft(id):'を持つ')}
 if(p==='u'){const u=HOTS[id];return u?(typeof u.label==='function'?u.label(a,h):u.label)||'':''}
 if(p==='g')return guestLabel(a,id,h);if(p==='m')return monLabel(a,id,h);if(p==='v')return vehLabel(a,key);
 if(p==='x'){if(OVR[id]){const l=OVR[id].label(a,h);if(l)return l}const o=XOBJ[id],l=o?.userData.act.label;return typeof l==='function'?l():l||''}return''}
// 置く瞬間にホストでも検証する。別のプレイヤーが先に置いた場合も同じ判定を通す。
const placeRadius=i=>/^(tray|case|oldcase|toolbox|board|sheet|duvet|pillow|unit2)$/.test(i.t)?.27:/^(plate|dish|basket|bucket|fbag|vacuum)$/.test(i.t)?.14:.085;
function placeError(a,i,p,slot=false){
 if(!p||![p.x,p.y,p.z,p.r??0].every(Number.isFinite))return '置く場所がありません';
 const dx=p.x-a.x,dy=p.y-a.y-1.55,dz=p.z-a.z,d=Math.hypot(dx,dy,dz);
 if(d>3.05)return '少し近づいてください';
 const rad=placeRadius(i);
 for(let t=.1;t<d-(slot?.09:0);t+=.06){
  const x=a.x+t*dx/d,y=a.y+1.55+t*dy/d,z=a.z+t*dz/d;
  for(const c of near_(x,z)){
   if(slot&&c.dw&&DWT.door>.5&&Math.abs(DWT.y-a.y)<.6)continue;/* 料理用エレベーターの開いた口 */
   if(!c.on||y<c.y0||y>c.y1||!(/^(wall|party|glass|liftdoor|pillar)$|_Leaf$/.test(c.tag)))continue;
   const pad=!slot&&d-t<rad?rad:0;
   if(x>c.x0-pad&&x<c.x1+pad&&z>c.z0-pad&&z<c.z1+pad)return '壁や扉に当たります';
  }
 }
 if(slot)return '';
 for(const q of Object.values(S.items)){
  if(q.by||q===i||Math.abs(q.y-p.y)>.18)continue;
  if(Math.hypot(q.x-p.x,q.z-p.z)<rad+placeRadius(q))return itN(q)+'と重なります';
 }
 for(const k in SRC){
  const s=SRC[k],w=s.w;
  if(S.tk[k]||Math.abs(w.y-p.y)>.16||Math.abs(w.x-p.x)>.42||Math.abs(w.z-p.z)>.42)continue;
  if(Math.hypot(w.x-p.x,w.z-p.z)<rad+placeRadius(s))return 'ほかの品物に重なります';
 }
 return '';
}
function doAct(a,key){if(!S||a.down>T)return;if(handFor(a,key)){withH(a,1,()=>doAct0(a,key));touchI();return}doAct0(a,key)}
function doAct0(a,key){const h=heldOf(a),p=key[0],id=key.slice(2);a.re=T+.35;
 if(p==='P'){/* 置く */if(!h)return;const v=id.split(',');if(v[0]==='@'){const at=v[1];if(/^Altar_Gem/.test(at)&&h.t==='gem'){HOTS.altar.use(a,h);return}const k=HS[at]?.kind,reason=placeError(a,h,slotPos(at),true);
  if(occOf(at)||reason||k&&k!==h.t&&SRC[HS[at].src]?.t!==h.t){say(a,reason||'ここには置けません');return}
  dropI(a,h,null,at)
 }else{
  const q={x:+v[0],y:+v[1],z:+v[2],r:+v[3]},reason=placeError(a,h,q);
  if(reason){say(a,reason);return}
  dropI(a,h,q)
 }return}
 if(p==='T'){starGot(a,id);return}
 if(p==='R'){if(a.held2){const q=a.held;a.held=a.held2;a.held2=q;touchI()}return}
 if(p==='D'){if(/^goal,/.test(id)||DEV5&&a.kind!=='remote')devCmd(id);return}if(p==='B'){buyUp(a,id);return}if(p==='O'){roleSet(id);return}if(p==='V'){if(id==='ff')voteFast(a);return}if(a.veh){vehAct(a,key);return}
 if(p==='i'){const i=S.items[id];if(!i||i.by)return;const c=combo(h,i,a);if(c){c[2](a,h,i);return}const h2=held2Of(a),c2=combo(h2,i,a);if(c2){c2[2](a,h2,i);return}if(i.t==='tray'&&!h&&!trayCan(a,i))return;takeItem(a,id);return}
 if(p==='s'){const s=SRC[id];if(!s||S.tk[id])return;const f={id:'',t:s.t,d:s.t==='dish'?{f:s.f}:{},src:id},c=combo(h,f,a);if(c){usePortion(id);if(ING[s.t])S.used+=ING[s.t].c;const q=mkItem(s.t,s.t==='dish'?{f:s.f,q:1,s:id}:{s:id},{x:s.w.x,y:s.w.y,z:s.w.z,r:s.ry});c[2](a,h,q);return}takeSrc(a,id);return}
 if(p==='u'){HOTS[id]?.use?.(a,h);return}if(p==='g'){guestAct(a,id,h);return}if(p==='m'){monAct(a,id,h);return}if(p==='v'){vehAct(a,key);return}
 if(p==='x'){if(OVR[id]&&OVR[id].label(a,h)){OVR[id].use(a,h);return}if(coldDoors[id]){coldDoors[id].userData.act.use();NET.ut=0;return}
 if(XOBJ[id])fx('use',0,id);return}
 if(p==='B'){buyUp(a,id);return}if(p==='O'){roleSet(id);return}if(p==='C'){clickTool(a,id);return}if(p==='K'){cartKey(a,id);return}if(p==='V'){/* 1日の結果を閉じた */return}}
FXP.use=(p,n)=>{const o=XOBJ[n];if(o){o.userData.act.use();shadowDirty=true}};
/* 料理用エレベーターの口:持っている物を E で中に置く。空いた手なら呼ぶ */const DWSL=['Dumbwaiter_Tray','Dumbwaiter_Tray2'],dwFree=()=>DWSL.find(s=>!occOf(s)),dwIn=()=>S.items[DWSL.map(s=>atMap()[s]).find(Boolean)];for(const F of DWT.F)hot('dw'+F.id,DWX,F.fy+1.25,HB+.53,.6,.6,.05,(a,h)=>{if(Math.abs(DWT.y-F.fy)>.01||DWT.to!==F.fy)return'料理用エレベーターを呼ぶ';if(DWT.door<.5)return'';if(!h){const i=dwIn();return i?itN(i)+'を取り出す':''}return dwFree()?itN(h)+'を中に置く':'料理用エレベーターはいっぱいです'},(a,h)=>{if(Math.abs(DWT.y-F.fy)>.01||DWT.to!==F.fy){fx('use',0,'DW_Call_'+F.id);return}if(DWT.door<.5)return;if(!h){const i=dwIn();if(i)doAct0(a,'i:'+i.id);return}const s=dwFree();if(s)dropI(a,h,null,s)});
/* 左クリックの1回ごと */function clickTool(a,k){a.ck=T;for(const f of CLK)if(f(a,heldOf(a),k)===true)return}const CLK=[];
/* 手元 → ホスト */
function act_(key){if(!key||!S)return;if(isHost())doAct(ME,key);else NET.send(['e',key])}
/* 運ぶ先のない台車は、押せない置物にする */for(const c of CARTS)if(/Truck|HandTruck|Laundry_Cart|_Bin$/.test(c.g.name)){c.fix=1;const a=c.g.userData.act;if(a){a.label=(typeof a.label==='string'?a.label.replace(/を押す$/,''):'台車')+'に触る'}}
const cartNudge=i=>{const o=CARTS[i].g;if(!TW.has(o)){TW.set(o,{t:0,p:o.position.clone(),q:o.quaternion.clone()});sfx('cloth',o)}};
/* 掛け布団は、客室清掃の手順だけで動かす */for(let i=acts.length;i--;)if(/^Room\w+_Bed_Duvet$/.test(acts[i].name)){delete XOBJ[acts[i].name];delete acts[i].userData.act;acts.splice(i,1)}
/* ---------- 見ている物 ---------- */
let gKey=null;const cartOf=o=>CARTS.findIndex(c=>c.g===o);
function gUse(){if(ME.veh){act_('v:off');return}const hit=findTarget();if(ME.cart!=null&&!/^Lift.*_(Call|Button|Open|Close)/.test(hit?.name||'')){act_('K:off');return}if(tgt!==hit){tgt=hit;setOutline(tgt);labelOf()}if(!tgt)return;if(tgt.userData.act?.local){tgt.userData.act.use();return}const k=gkOf(tgt);const ci=cartOf(tgt);cam.updateMatrixWorld();cam.getWorldPosition(_v);cam.getWorldDirection(_d);ray.set(_v,_d);ray.far=3;const hp=ray.intersectObject(tgt,true)[0]?.point||_v.clone().addScaledVector(_d,.8);
 if(ci>=0){if(CARTS[ci].fix){gesture('touch',hp);cartNudge(ci);return}act_('K:'+ci);return}gesture(k[0]==='x'?(XOBJ[k.slice(2)]?.userData.act.touch?'touch':/Tap|Knob|Valve/.test(k)?'turn':/Breaker/.test(k)?'lever':/Bell/.test(k)?'ring':/Btn|Button|Call|Switch|PC|Lamp|TV|Panel/.test(k)?'press':/Phone|Ledger|Dex/.test(k)?'grab':/Door_Leaf|Leaf$/.test(k)?'knob':/Lid|Door|Drawer|Hatch|Curtain|Slide|Lockers/.test(k)?'pull':'touch'):k[0]==='u'?(/bell/.test(k)?'ring':/pc|bulb|gen|dish|wash|dry/.test(k)?'press':/irr|lever/.test(k)?'turn':'grab'):k[0]==='g'?'touch':'grab',hp);
 if(k[0]==='x'&&!OVR[k.slice(2)]&&!coldDoors[k.slice(2)]&&!isHost()){/* 扉などは待たずに動かす */NET.echo_(k.slice(2));tgt.userData.act.use()}act_(k);labelOf()}
/* 置く先をさがす(元の判定を使う) */
function aimPlace(){const i=heldOf(ME);if(!i)return null;cam.updateMatrixWorld();cam.getWorldPosition(_v);cam.getWorldDirection(_d);ray.set(_v,_d);let best=null,bd=.24;const w=new THREE.Vector3();for(const h of HOLD){if(!visUp(h.parent)||h.parent.userData.item)continue;const q=slotPos(h.id);if(!q)continue;w.set(q.x,q.y,q.z);if(w.distanceToSquared(_v)>6.5)continue;const t=w.clone().sub(_v).dot(_d);if(t<.1||t>2.4)continue;const d=ray.ray.distanceToPoint(w);if(d<bd&&!occOf(h.id)&&(!h.kind||h.kind===i.t||SRC[h.src]?.t===i.t)){bd=d;best=h.id}}if(best)return'P:@,'+best;
 const L=[];const add=g=>g&&g.traverse(m=>{if(m.isMesh&&(m.name==='Batch'||!m.userData.batch&&!m.userData.fx&&!m.userData.bt&&!m.isInstancedMesh))L.push(m)});if(zone){add(zones[zone].f);add(zones[zone].i);add(zones[zone].shell);zones[zone].F.g.children.forEach(m=>{if(m.name==='Batch')L.push(m)})}else add(g_bld);add(g_cart);const f=ray.far;ray.near=.05;ray.far=2.5;const h=rayOn(L)[0];ray.far=f;
 let p=null;if(h&&h.face){const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(n.y>.75)p=h.point}if(!p){/* 壁や空中を見ているときは、足元の空いた床へ */const s=Math.sin(ME.yaw),c=Math.cos(ME.yaw);for(const d of[.75,.55,.35]){const x=ME.x-s*d,z=ME.z-c*d;if(!nBlock(x,z,ME.y,.12)){p=qV(x,gndY(x,z,ME.y),z);break}}}if(!p)return null;
 const reason=placeError(ME,i,p);if(reason)return '!'+reason;return`P:${R2(p.x)},${(+p.y).toFixed(3)},${R2(p.z)},${R2(ME.yaw)}`}
function gPlace(){if(ME.cart!=null){act_('K:off');return}const k=aimPlace();if(!k){if(ME.held)gToast('ここには置けません');return}if(k[0]==='!'){gToast('ここには置けません（'+k.slice(1)+'）');return}act_(k)}
/* ---------- 台車 ---------- */
function cartKey(a,id){if(id==='off'){if(a.cart!=null){const c=CARTS[a.cart];S.carts[a.cart].by=null;a.cart=null}return}const i=+id;if(S.carts[i]?.by&&S.carts[i].by!==a.id){say(a,'ほかの人が押しています');return}if(a.held){say(a,'両手がふさがっています（G で置く）');return}S.carts[i].by=a.id;a.cart=i}
function cartsView(){if(!S.carts)return;for(let i=0;i<CARTS.length;i++){const c=CARTS[i],s=S.carts[i],g=c.g;if(!s)continue;if(s.by===ME.id){if(CART.on!==c){CART.on=c;c.col.on=false}s.x=g.position.x;s.y=g.position.y;s.z=g.position.z;s.r=g.rotation.y}else{if(CART.on===c)CART.drop();if(s.by){const a=actorOf(s.by);if(a&&isHost()&&a.kind!=='remote'){const D=.62+c.d/2;s.x=a.x+Math.sin(a.yaw)*D;s.z=a.z+Math.cos(a.yaw)*D;s.y=a.y;s.r=a.yaw+PI}}if(Math.abs(g.position.x-s.x)+Math.abs(g.position.z-s.z)+Math.abs(g.position.y-s.y)>.01){const k=s.by?.35:1;g.position.set(lerp(g.position.x,s.x,k),lerp(g.position.y,s.y,k),lerp(g.position.z,s.z,k));let d=s.r-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*k;CART.sync(c)}}}}

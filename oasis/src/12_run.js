/* ---------- エレベーターと自動ドアの毎フレーム処理 ---------- */
LFfx=(n,L)=>{const p=[L.x,L.s.y+1.2,L.dz];sfx({ding:'ding',start:'liftgo',close:'liftdoor'}[n]||n,p);if(n==='ding')sfx('liftdoor',p)};
function liftTick(dt){for(const L of LIFTS){const mine=L.inside(pl.x,pl.z,pl.y)&&!free,door=(GAME.on&&actors.some(a=>a.kind==='remote'&&Math.abs(a.x-L.x)<L.dw/2+.13&&Math.abs(a.z-L.dz)<.52&&Math.abs(a.y-L.s.y)<.55))||(Math.abs(pl.x-L.x)<L.dw/2+.1&&Math.abs(pl.z-L.dz)<.55&&Math.abs(pl.y-L.s.y)<.5&&!free)||CART.blocks(L),dy=L.step(dt,{powered:power.main,blocked:door});if(dy&&mine){pl.y+=dy;pl.vy=0}if(dy)CART.ride(L,dy);L.view();const m=L.s.st==='move';if(L._m!==m){L._m=m;shadowDirty=true}}}
function autoTick(dt){autoDoorTick(dt,Math.hypot(pl.x,pl.z-ZS)<2.6&&pl.y<1.2&&pl.y>-.5&&started&&!free);weatherTick(dt)}
/* ============================================================
   12 RUN — 操作 / 画面 / メインループ
   ============================================================ */
const _p=new THREE.Vector3(),_v=new THREE.Vector3(),_d=new THREE.Vector3(),ray=new THREE.Raycaster();ray.layers.set(0);
let started=false,locked=false,wantLock=false,freeLook=false,sens=1,flow=false,torchKey=false,roofOn=true;
const uiOpen=()=>!$('menu').hidden||!$('read').hidden||!$('map').hidden||shopOpen||!!window.__starOn;
/* ---------- 触れる物を探す ---------- */
const visUp=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const actPos=new Map();for(const o of acts)actPos.set(o,o.getWorldPosition(new THREE.Vector3()));
// 昇降機と持ち物は動くため別扱い。固定物は4mの区画で絞り込む。
const staticActs=new Map(),movingActs=new Set();
function addAim(o,p){
 const a=o.userData.act;
 if(!a||a.gk||/^Lift.*_Button_/.test(o.name)||o.userData.ride||!p){movingActs.add(o);return}
 for(let q=o;q;q=q.parent)if(q===g_cart||/^Dumbwaiter/.test(q.name)){movingActs.add(o);return}
 const k=Math.floor(p.x/4)*1000+Math.floor(p.z/4);
 let bucket=staticActs.get(k);if(!bucket)staticActs.set(k,bucket=[]);
 bucket.push(o);
}
function nearbyActs(p,near){
 const x=Math.floor(p.x/4),z=Math.floor(p.z/4);
 for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
  const b=staticActs.get(i*1000+j);if(b)for(const o of b)near(o);
 }
 for(const o of movingActs)near(o);
}
function indexActions(){
 staticActs.clear();movingActs.clear();
 for(const o of acts)addAim(o,actPos.get(o));
}
cartsInit();let tgt=null;function findTarget(){cam.updateMatrixWorld();cam.getWorldPosition(_v);cam.getWorldDirection(_d);ray.set(_v,_d);ray.near=.05;ray.far=2.5;const near=[];nearbyActs(_v,o=>{
 const u=o.userData.act;
 if(!u||(!u.use&&u.grab!=='hold'&&!u.gk)||o.userData.held)return;
 const ap_=actPos.get(o);if(!ap_||ap_.distanceToSquared(_v)>(u.gk?20:14)||!visUp(o))return;
 if(o.userData.hinge||o.userData.slide)o.updateWorldMatrix(true,true);
 else if(u.gk){
  // 移動した直後の手渡しも、新しい座標で判定する。人物は骨格全体を再計算しない。
  o.updateWorldMatrix(true,false);
  for(const c of o.children)if(c.name==='HitBox'||c.material===PHITM)c.updateWorldMatrix(false,false)
 }
 near.push(o)
});let h=null,o=null;for(const q of ray.intersectObjects(near,true)){let p=q.object;while(p&&!(p.userData.act&&(p.userData.act.use||p.userData.act.grab==='hold'||p.userData.act.gk)))p=p.parent;if(!p||p.userData.held)continue;if(GAME.on&&!gLabel(ME,gkOf(p))&&cartOf(p)<0)continue;h=q;o=p;break}if(!o)return null;if(o.userData.act.grab==='hold'&&!o.userData.act.use&&HAND.hidden(h,o))return null;const door=/_Leaf$/.test(o.name);for(let t=.1;t<h.distance-.12;t+=.06){const x=_v.x+_d.x*t,y=_v.y+_d.y*t,z=_v.z+_d.z*t;for(const c of near_(x,z))if(c.on&&(c.tag==='wall'||c.tag==='party'||(!door&&(/_Leaf$/.test(c.tag)||c.tag==='liftdoor'||c.tag==='glass'&&!c.dw)))&&x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1&&z>c.z0&&z<c.z1)return null}return o}
const useIt=()=>{if(GAME.on){gInteract();return}if(CART.on){CART.drop();return}if(!tgt)return;const u=tgt.userData.act;if(u.use)u.use();else HAND.take(tgt);shadowDirty=true;labelOf()};
const labelOf=()=>{if(GAME.on){const lift=/^Lift.*_(Call|Button|Open|Close)/.test(tgt?.name||'');gKey=ME.veh||ME.cart!=null&&!lift?'':gkOf(tgt);const ci=tgt?cartOf(tgt):-1,t=ME.down>T?'':ME.veh?'':ME.cart!=null&&!lift?'台車をはなす':ci>=0?CARTS[ci].label+'を押す':gLabel(ME,gKey);$('prompt').classList.toggle('on',!!t);if(t)$('promptT').textContent=t+(holdOf(gKey)&&!t.includes('長押し')?'（長押し）':'');$('dot').classList.toggle('hot',!!t);return}const u=tgt?.userData.act,t=CART.on?'台車をはなす':u?(typeof u.label==='function'?u.label():u.label)+(u.use?'':'を持つ'):'';$('prompt').classList.toggle('on',!!t);if(t)$('promptT').textContent=t;$('dot').classList.toggle('hot',!!t)};
window.__read=(t,b)=>{$('readT').textContent=t;$('readB').textContent=b;$('read').hidden=false;unlock()};$('read').onclick=()=>{$('read').hidden=true;lock()};
let FOV_=70;let toastT=0;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');toastT=2.6};

/* ---------- マウス ---------- */
const lock=()=>{if(touch||mode!=='play')return;$('menu').hidden=true;wantLock=true;try{const p=canvas.requestPointerLock();p?.catch?.(()=>{freeLook=true})}catch(e){freeLook=true}setTimeout(()=>{if(wantLock&&!locked&&!uiOpen())freeLook=true},700)};
const unlock=()=>{wantLock=false;freeLook=false;for(const k in keys)keys[k]=false;document.exitPointerLock?.()};
ENV.on(document,'pointerlockchange',()=>{locked=document.pointerLockElement===canvas;if(locked)freeLook=false;else if(started&&!uiOpen()&&wantLock)openMenu()});
const openMenu=()=>{unlock();$('menu').hidden=false;if(GAME.on&&isHost())saveNow();syncMenu()},closeMenu=()=>{$('menu').hidden=true;lock()};
const look=(dx,dy,k=.0021)=>{const o=free?fc:pl;o.yaw-=dx*k*sens;o.pitch=clamp(o.pitch-dy*k*sens,-1.5,1.5)};
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;audioInit();if(mode!=='play')return;if(over)return;if(!locked&&!freeLook){lock();return}if(GAME.on){gMouse(e.button,1);return}if(e.button===0)useIt()});addEventListener('pointerup',e=>{if(GAME.on)gMouse(e.button,0)});
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||mode!=='play'||uiOpen())return;if(locked||freeLook)look(clamp(e.movementX,-160,160),clamp(e.movementY,-160,160))});addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- 時刻 ---------- */
const TIMES=[[6.7,'朝'],[12.5,'昼'],[16.9,'夕方'],[20.5,'夜'],[1.5,'深夜'],[5.4,'夜明け']];let hour=16.6,goal=null,ti=2;const WK=Object.keys(WEATHER);
const setTime=(h,smooth)=>{if(smooth){let d=h-hour;while(d<0)d+=24;goal={left:d,v:d/1.8}}else{hour=h;goal=null;setHour(h)}};
const nextTime=()=>{ti=(ti+1)%TIMES.length;if(ti===-1)ti=0;const [h,n]=TIMES[ti];setTime(h,true);showStat();toast(n)};
const pickWeather=(k,snap)=>{const w=WEATHER[k];setWeather(k,snap);toast(w.n)};const nextWeather=()=>pickWeather(WK[(WK.indexOf(WS.key)+1)%WK.length]);
const nightDay=()=>{const dark=E.night>.5;setTime(dark?12.5:20.5,true);ti=dark?1:3;showStat();toast(dark?'昼':'夜')};
const hhmm=h=>{const m=Math.floor(h*60+.01);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60-m%60%5).padStart(2,'0')};

/* ---------- 開発用の自由視点・移動先 ---------- */
function setFree(v,q){free=v;if(!v&&over){over=false;document.body.dataset.over=0}document.body.dataset.free=v?1:0;if(v){cam.getWorldPosition(_p);Object.assign(fc,{x:_p.x,y:_p.y,z:_p.z,yaw:pl.yaw,pitch:pl.pitch});q||toast('自由視点：WASD で移動、Space で上昇、C で下降、R で階を外す')}else{setCut(null);toast('歩行に戻りました')}shadowDirty=true}
/* 上の階を外して見下ろす。cutF=null で元どおり */
let cutF=null;const trims_=()=>g_bld.children.filter(o=>/^Exterior|^Hotel_Name|^Batch|^Caster/.test(o.name));
function setCut(n){cutF=n;const c=n!==null;if(window.__BM)window.__BM.visible=!c;g_roof.visible=!c;for(const o of trims_())o.visible=!c;for(const F of FALL)F.g.visible=!c?F.n>1:F.n<=n;for(const l of LIFTS)l.g.visible=true;shadowDirty=true}
const setRoof=v=>setCut(v?null:7);
const cutaway=()=>{const L=[null,7,6,5,4,3,2,1,0],n=L[(L.indexOf(cutF)+1)%9];setCut(n);toast(n===null?'建物を元に戻しました':FLOORS[n].lab+'を表示')};
/* ---------- マップ全体の確認 ---------- */
let over=false;const ov={x:0,z:6,h:86,f:null};
function setOver(v){over=v;document.body.dataset.over=v?1:0;if(v){if(!free)setFree(true,1);setCut(ov.f);buildOv()}else{setCut(null);if(free)setFree(false)}setHour(E.hour)}
const OVL=[];function buildOv(){const box=$('ovL');box.textContent='';OVL.length=0;const add=(t,x,y,z,fn,k='')=>{const b=document.createElement('button');b.textContent=t;b.className=k;if(fn)b.onclick=fn;box.append(b);OVL.push([b,x,y,z])};const F=ov.f;document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===(F===null?'':String(F))));
 if(F===null){for(const j of JUMP)if(j[6])add(j[0],j[1],(j[5]?.fy||hgt(j[1],j[2]))+(j[5]?8:3),j[2],()=>{jump(j)})}else for(const k of MAINZ){const z=zones[k];const b=z.box;if(z.F.n===F&&!/^(Lift|Stair)/.test(k))add(/^Room/.test(k)?k.slice(4):z.label,(b[0][0]+b[1][0])/2,z.F.fy+.5,(b[0][2]+b[1][2])/2,()=>jump(zoneJump(k)),/^Room/.test(k)?'rm':'')}}
const zoneJump=k=>{const j=JUMP.find(q=>q[7]===k);if(j)return j;const r=ROOMS_.find(q=>q.k===k);if(r)return roomJump(r);const b=zones[k].box;return[zones[k].label,...freeSpot(k),0,-.1,zones[k].F]};
function ovCam(dt){const [f,s]=axes(),v=ov.h*.7*dt;ov.x=clamp(ov.x+s*v,-100,100);ov.z=clamp(ov.z-f*v,-95,105);cam.position.set(ov.x,ov.h+(cutF===null?0:FLOORS[cutF].fy),ov.z+ov.h*.16);cam.lookAt(ov.x,cutF===null?0:FLOORS[cutF].fy,ov.z);cam.updateMatrixWorld();const put=[];for(const [b,x,y,z] of OVL){_v.set(x,y,z).project(cam);const on=Math.abs(_v.x)<1&&Math.abs(_v.y)<1;b.style.display=on?'':'none';if(on){const X=(_v.x+1)*innerWidth/2,w=(b._w||(b._w=b.offsetWidth))+6;const Y0=(1-_v.y)*innerHeight/2;let Y=Y0;for(let k=0;k<13;k++){Y=Y0+(k%2?1:-1)*Math.ceil(k/2)*14;if(!put.some(q=>Math.abs(q[0]-X)<(q[2]+w)/2&&Math.abs(q[1]-Y)<27))break}put.push([X,Y,w]);b.style.transform=`translate(-50%,-50%) translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`}}}
const freeSpot=k=>{const b=zones[k].box,F=zones[k].F,cx=(b[0][0]+b[1][0])/2,cz=(b[0][2]+b[1][2])/2;let r=[cx,cz],bd=99;for(let x=b[0][0]+.5;x<b[1][0]-.4;x+=.3)for(let z=b[0][2]+.5;z<b[1][2]-.4;z+=.3){const d=Math.hypot(x-cx,z-cz);if(d>=bd)continue;if(near_(x,z).some(c=>c.on&&c.y1>F.fy+.34&&c.y0<F.fy+1.7&&x>c.x0-.3&&x<c.x1+.3&&z>c.z0-.3&&z<c.z1+.3))continue;bd=d;r=[x,z]}return r};
/* [名前, x, z, 向き, 上下, 階, 全体図に出す, 区画] */
const J_=(n,k,x,z,yaw=0,pitch=-.04,F,o)=>[n,x,z,yaw,pitch,F===undefined?zones[k]?.F:F,o,k];
const JUMP=[['ホテル正面',0,46,0,.12,,1],['車寄せ',-3.5,30,.12,.06,,1],['中庭',-23.4,10.4,1.3,.04,,1],['オアシス',-37.6,9,PI/2,-.03,,1],['水上のあずまや',-51.9,9,PI/2,-.06,,1],['釣り場',-35.2,-12.6,PI/2,-.05,,1],['果樹園',-7,-22.8,1.2,-.02,,1],['らくだ貸出',34,9,-PI/2,-.02,,1],['バギー乗り場',49,-15.4,0,-.04,,1],['サンドボード受付',56,-70,0,.02,,1],['サンドボードの大砂丘',188,-110,PI/2,-.16,,1],['ピラミッドのふもと',-150,-112,0,.16,,1],['遊牧民の井戸',-127,34,.9,-.02,,1],['風の岩門',14,120,PI,.12,,1],['大きな骨',160,112,0,.02,,1],['砂漠の野営地',88,15.6,0,-.05,,1],['一般駐車場',38.4,34,-PI/2,-.02,,1],['砂漠の廃墟',-62,72,2.2,.05,,1],['搬入口スロープ',43.4,-7.9,PI/2,-.08,,1],
 J_('グランドロビー','Lobby',0,19,0,.12,F1),J_('フロント','Lobby',-3.6,14.6,PI/2,-.03,F1),J_('アラビアンマーケット','Market',-8.8,4.4,PI/2,-.05),J_('カフェ','Cafe',-9.4,18.7,PI/2,-.05),J_('マジリス','Majlis',8.8,17.6,-PI/2,-.05),J_('図書の間','Library',9,11.6,-PI/2,-.03),J_('砂漠ツアー受付','Tour',9,5.4,-PI/2,-.03),J_('王宮の展示室','Exhibit',9,-9,-PI/2,-.03),
 J_('2階 ロビー回廊','Lobby',-4.6,10,PI-.5,-.16,F2),J_('レストラン','Restaurant',-9,10.1,PI/2,-.04),J_('厨房','Kitchen',-9,-3.7,PI/2,-.06),J_('大宴会場','Banquet',9,10.1,-PI/2,-.02),
 J_('3階 リネン室','Linen3F'),J_('4階 リネン室','Linen4F'),J_('5階 リネン室','Linen5F'),J_('5階 書斎ラウンジ','Lounge5',9,8.2,-PI/2,-.05),
 J_('天空のプール','Pool',-7,-3,2.2,-.12),J_('スパ','Spa',6.4,-1,-PI/2,-.06),J_('天空ラウンジ','Lounge6',7,10,-1.0,-.05),J_('6階 中央収納室','Linen6F'),['星空レストラン',-6.6,0,PI/2,-.05,FR],['ヘリポート',6.6,.6,-.8,-.06,FR],J_('VIP待合室','VipWait'),
 J_('ランドリー','Laundry'),J_('水道管理室','Water'),J_('電気室','Elec'),J_('空調・冷却','Hvac'),J_('セキュリティ','Security'),J_('除霊装備室','Exorcism'),J_('呪物保管庫','Archive'),J_('搬入・荷さばき場','Dock'),J_('従業員休憩室','Break'),
 J_('遺跡への階段','Descent',-1.2,12.4,PI,-.35,FB1),J_('遺跡の入口','RuinGate',0,25,PI,-.02),J_('巨人の回廊','RuinHall',0,32,PI,.02),J_('石柱の部屋','RuinHypo',-4.2,36,PI/2,.03),J_('地下水路','RuinWater',-4.6,45.6,PI/2+.3,-.08),J_('石棺の部屋','RuinTomb',4.4,34.6,-PI/2-.3,-.05),J_('古代の祭壇','RuinAltar',4.6,45,-PI/2,.02),J_('地下神殿','Temple',0,50.6,PI,.1),J_('宝物庫','Treasure',10.4,55.2,-PI/2,-.1),J_('隠し部屋','Secret',-13.4,50.6,PI,-.1)].map(j=>{if(j[7]&&j[1]===undefined){const [x,z]=freeSpot(j[7]),b=zones[j[7]].box;j[1]=x;j[2]=z;/* 広く見える向き */const D=[[b[1][2]-z,PI],[z-b[0][2],0],[x-b[0][0],PI/2],[b[1][0]-x,-PI/2]].sort((p,q)=>q[0]-p[0]);j[3]=D[0][1]}return j});
const roomJump=r=>{const d=roomDoor(r),q=r.cls==='suite'&&r.no!==501?0:r.s<0?PI/2:-PI/2,n=[-Math.sin(q),-Math.cos(q)];return[r.no+'号室',(d.ax==='x'?d.a:d.c)+n[0]*.9,(d.ax==='x'?d.c:d.a)+n[1]*.9,q,-.08,r.F]};
function jump(j){const [n,x,z,yaw,pitch,F]=j;if(over)setOver(false);if(free)setFree(false);setCut(null);Object.assign(pl,{x,z,yaw,pitch,vx:0,vz:0,vy:0,ground:true});pl.y=F?groundAt(x,z,F.fy+.1):Math.max(groundAt(x,z,hgt(x,z)+.5),hgt(x,z));shadowDirty=true;if(mode==='play'&&!touch&&$('menu').hidden)lock();toast(n)}
{const mk=(j,box)=>{const b=document.createElement('button');b.textContent=j[0];b.onclick=()=>{jump(j);closeMenu()};$(box).append(b)};JUMP.forEach(j=>mk(j,'jumpA'));ROOMS_.forEach(r=>mk(roomJump(r),'jumpB'))}

/* ---------- キー ---------- */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type!=='range')return;if(mode!=='play')return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();if(e.repeat)return;if(GAME.on&&gKeyDown(e))return;
 if(!$('map').hidden){if(['Tab','Escape','KeyE'].includes(e.code)){MAP.close();lock()}return}if(e.code==='Tab'&&$('menu').hidden&&$('read').hidden){MAP.open();return}if(e.code==='Escape'||e.code==='Tab'){if(!$('read').hidden){$('read').hidden=true;lock()}else if(!$('menu').hidden)closeMenu();else openMenu();return}
 if(!$('read').hidden){if(e.code==='KeyE'){$('read').hidden=true;lock()}return}if(!$('menu').hidden)return;keys[e.code]=true;
 if(e.code==='KeyE')useIt();if(e.code==='KeyF'){torchOn=!torchOn;sfx('switch')}if(e.code==='KeyN')nightDay();if(e.code==='KeyG')HAND.place();if(e.code==='KeyY')nextWeather();if(e.code==='KeyC'&&!free)DEV.col();if(e.code==='KeyP')DEV.fps();if(e.code==='KeyB')DEV.speed();if(e.code==='KeyO')DEV.target();if(/^Digit[1-9]$/.test(e.code))DEV.floor(+e.code[5]-1);if(e.code==='KeyL')zoneLights();if(e.code==='KeyM'){setOver(!over);if(over)unlock();else lock()}if(e.code==='KeyH')hint(9);if(e.code==='KeyT')nextTime();if(e.code==='KeyV')setFree(!free);if(e.code==='KeyR'&&free)cutaway()});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab')closeTab()});addEventListener('blur',()=>{closeTab();for(const k in keys)keys[k]=false});
/* ---------- タッチ ---------- */
const tm={};canvas.addEventListener('touchstart',e=>{audioInit();for(const t of e.changedTouches){const L_=t.clientX<innerWidth*.42&&mode==='play';tm[t.identifier]={L:L_,x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY};if(L_)$('joy').style.cssText=`left:${t.clientX-56}px;top:${t.clientY-56}px;display:block`}e.preventDefault()},{passive:false});
canvas.addEventListener('touchmove',e=>{for(const t of e.changedTouches){const m=tm[t.identifier];if(!m)continue;if(m.L){let dx=(t.clientX-m.x0)/52,dy=(t.clientY-m.y0)/52;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy={x:dx,y:dy};$('nub').style.transform=`translate(${dx*34}px,${dy*34}px)`}else if(mode==='play'){look(t.clientX-m.x,t.clientY-m.y,.0052);m.x=t.clientX;m.y=t.clientY}}e.preventDefault()},{passive:false});
{const te=e=>{for(const t of e.changedTouches){if(tm[t.identifier]?.L){joy={x:0,y:0};$('joy').style.display='none'}delete tm[t.identifier]}};canvas.addEventListener('touchend',te);canvas.addEventListener('touchcancel',te)}
/* いまいる区画の照明をまとめて入り切り */
function zoneLights(){const k=zone?(zones[zone].bath||zone):null,L=lights.filter(l=>k?l._z===k&&!l.virtual:!l.box&&!l.virtual&&l.pos.distanceTo(_p)<30);if(!L.length)return;const on=L.some(l=>l.wants());L.forEach(l=>l.set(!on));if(!on)L.forEach(l=>l.auto=()=>true);const r=ROOMS_.find(q=>q.k===k);if(r)r.lit=!on;sfx('switch');toast(on?'照明を消しました':'照明をつけました')}
canvas.addEventListener('wheel',e=>{if(over){ov.h=clamp(ov.h*(1+Math.sign(e.deltaY)*.1),26,230)}},{passive:true});let ovD=null;canvas.addEventListener('pointerdown',e=>{if(over)ovD=[e.clientX,e.clientY]});addEventListener('pointerup',()=>ovD=null);addEventListener('pointermove',e=>{if(!over||!ovD)return;const k=ov.h/innerHeight*1.15;ov.x-=(e.clientX-ovD[0])*k;ov.z-=(e.clientY-ovD[1])*k;ovD=[e.clientX,e.clientY]});
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ov.f=b.dataset.f===''?null:+b.dataset.f;setCut(ov.f);if(ov.f!==null&&ov.h>60){ov.h=42;ov.x=0;ov.z=ov.f<4?5:1}buildOv()});$('ovX').onclick=()=>{setOver(false);lock()};
/* 案内は必要なときだけ出す */
let statT=0,hintT=0;const showStat=(t=3.2)=>{statT=t;$('stat').classList.add('on')},hint=t=>{hintT=t;$('hint').classList.add('on')};
$('bW').onclick=()=>HAND.place();$('bE').addEventListener('pointerdown',e=>{e.preventDefault();useIt()});for(const n of['pointerup','pointercancel','pointerleave'])$('bE').addEventListener(n,()=>GAME.on&&holdEnd('E'));$('bN').onclick=nightDay;$('bV').onclick=()=>setFree(!free);$('bM').onclick=openMenu;$('bT').onclick=()=>{if(!GAME.on)MAP.open();else tabOpen?closeTab():openTab()};

/* ---------- メニュー ---------- */
function syncMenu(){$('hr').value=hour;document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===WS.key));$('hrT').textContent=hhmm(hour);$('mFree').setAttribute('aria-pressed',free);$('mFlow').setAttribute('aria-pressed',flow)}
$('hr').oninput=e=>{setTime(+e.target.value);ti=-1;$('hrT').textContent=hhmm(hour)};document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{setTime(+b.dataset.h);syncMenu()});
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{pickWeather(b.dataset.w);syncMenu()});$('mOver').onclick=()=>{$('menu').hidden=true;setOver(true)};$('mFree').onclick=()=>{setFree(!free);closeMenu()};$('mFlow').onclick=()=>{flow=!flow;syncMenu()};$('mBack').onclick=closeMenu;
try{sens=+localStorage.getItem('oasis_sens')||1;VOL=+(localStorage.getItem('oasis_vol')??.6)}catch(e){}$('vol').value=VOL;$('sens').value=sens;$('vol').oninput=e=>{VOL=+e.target.value;if(master)master.gain.value=VOL;try{localStorage.setItem('oasis_vol',VOL)}catch(e){}};$('sens').oninput=e=>{sens=+e.target.value;try{localStorage.setItem('oasis_sens',sens)}catch(e){}};
document.querySelectorAll('[data-q]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.q===Q);b.onclick=()=>{try{localStorage.setItem('oasis_quality',b.dataset.q)}catch(e){}document.querySelectorAll('[data-q]').forEach(c=>c.setAttribute('aria-pressed',c===b));$('qn').textContent='次にページを開いたときから反映されます。'}});
$('look').onclick=()=>{audioInit();if(AC?.state==='suspended')AC.resume();started=true;mode='play';document.body.dataset.mode='play';cam.fov=70;cam.updateProjectionMatrix();lock();hint(12);showStat(6)};

/* ---------- 毎フレーム ---------- */
let EX_=1;/* 外は目が慣れるぶん明るく見せる */let hudT=0,shT=0;
function step(dt){T+=dt;frame++;for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];w.t+=dt;const k=Math.min(1,w.t/w.dur);w.fn(k);if(k>=1){tweens.splice(i,1);w.end&&w.end()}}
 if(goal){const s=Math.min(goal.left,goal.v*dt);hour=(hour+s)%24;goal.left-=s;if(goal.left<=1e-4)goal=null;setHour(hour)}else if(flow&&started&&!uiOpen()){hour=(hour+dt/50)%24;setHour(hour)}
 if(GAME.on)gamePre(dt);if(started&&!uiOpen()&&!over){free?fly(dt):GAME.on&&ME.down>T?0:GAME.on&&ME.veh?vehMove(dt):move(dt)}
 if(mode==='play'){if(over)ovCam(uiOpen()?0:dt);else if(free){cam.position.set(fc.x,fc.y,fc.z);cam.rotation.set(fc.pitch,fc.yaw,0)}else{cam.position.set(pl.x,pl.y+1.62+Math.sin(pl.bob*2)*.012,pl.z);cam.rotation.set(pl.pitch,pl.yaw,0)}}else{const a=T*.04;cam.position.set(-25+Math.sin(a)*6,4.2,53+Math.cos(a)*1.5);cam.lookAt(5,12,6)}
 cam.getWorldPosition(_p);const z=mode==='play'?zoneOf(_p):null,open_=free&&(cutF!==null||(!z));if(z!==zone){zone=z;shadowDirty=true;if(started&&!free)showStat()}
 {const o=zone||open_?0:1-E.day;M.glass.emissive.set(0xffb060);M.glass.emissiveIntensity=o*1.5;M.glass.opacity=.11+o*.25}
 liftTick(dt);autoTick(dt);U.uT.value=T;for(const f of WFX)f(dt,T,_p);for(const p of PEND)p.rotation.z=.11*Math.sin(T*PI);
 for(const L_ of lights)L_.update(dt);for(const c of clocks)c.s.rotation.z=-Math.floor(T)/60*2*PI;
 if(frame%6===1||shadowDirty){cull(_p,cutF!==null);if(cutF!==null)for(const k of MAINZ){const v=zones[k].F.n===cutF||k==='Lobby'&&cutF===3;zones[k].f.visible=zones[k].i.visible=v}}assignLights(over?_ovp.set(ov.x,cutF===null?2:FLOORS[cutF].fy+1,ov.z):_p,cutF!==null);updMirror();sunFollow();
 for(const f of FIRE)if(f.on)f.fl.forEach((m,i)=>{const s=.75+.35*Math.sin(T*(7+i*1.3)+i*2)+.15*Math.sin(T*17+i);m.scale.set(.9+.2*Math.sin(T*9+i*3),Math.max(.35,s),1);m.rotation.y=.35*Math.sin(i*1.7)});
 HAND.tick(dt);CART.tick(dt);DEV.tick(dt);
 skyU.t.value=T;{const e=E.exp*(zone?1:1+.42*E.night);EX_+=(e-EX_)*Math.min(1,dt*2.2);renderer.toneMappingExposure=EX_}if(frame%3===0&&zone&&/^Room|Break|Security/.test(zone))nz();
 if(started&&!uiOpen()&&frame%3===0&&!free){const t=findTarget();if(t!==tgt){tgt=t;setOutline(t)}labelOf()}else if(free&&tgt){tgt=null;setOutline(null);labelOf()}
 torch.intensity+=((torchOn?22:0)-torch.intensity)*Math.min(1,dt*18);if(!torchOn&&torch.intensity<.05)torch.intensity=0;torch.shadow.autoUpdate=torch.intensity>0&&Q!=='low';
 if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');if(statT>0&&(statT-=dt)<=0)$('stat').classList.remove('on');if(hintT>0&&(hintT-=dt)<=0)$('hint').classList.remove('on');if((hudT-=dt)<=0){hudT=.25;const n=placeName(_p,zone);if(n!==plc){plc=n;if(started&&!free)showStat()}$('place').textContent=n;$('clock').textContent=hhmm(hour)}
 if(GAME.on)gamePost(dt);if(AC){cam.getWorldDirection(_d);listener(cam.position,_d);amb.wind.gain.value=0;ambTick(dt,started&&AMB_ON)}}
let plc='';const _ovp=new THREE.Vector3(),sunC_=new THREE.Vector3(1,0,-3);
/* 日差しの影の範囲を、見ている場所に合わせて動かす */
function sunFollow(){const g=12,x=over?ov.x:_p.x,z=over?ov.z:_p.z,X=clamp(Math.round(x/g)*g,-96,96),Z_=clamp(Math.round(z/g)*g,-84,96),y=Math.max(0,hgt(X,Z_));if(X===sunC_.x&&Z_===sunC_.z)return;sunC_.set(X,0,Z_);const d=sun.position.clone().sub(sun.target.position);sun.target.position.set(X,y,Z_);sun.position.copy(sun.target.position).add(d);sun.target.updateMatrixWorld();shadowDirty=true}
function draw(){if(shadowDirty&&(shT-=1)<=0){sun.shadow.needsUpdate=true;hero.shadow.needsUpdate=true;shadowDirty=false;shT=2}
 const b=renderer.getDrawingBufferSize(new THREE.Vector2()),mw=Q==='low'?b.x>>1:b.x,mh=Q==='low'?b.y>>1:b.y;if(mask.width!==mw||mask.height!==mh){mask.setSize(mw,mh);fsq.material.uniforms.px.value.set((Q==='low'?1.3:2.2)/mw,(Q==='low'?1.3:2.2)/mh)}
 cam.layers.set(0);composer?composer.render():renderer.render(scene,cam);outlinePass();if(GAME.on&&!free&&!over)vmPass()}
function vmPass(){if(chase&&ME.veh||ME.down>T&&!rush5)return;const at=renderer.autoClear,f=scene.fog.density,rv=root.visible,gv=GV.visible,ti=torch.intensity;renderer.autoClear=false;renderer.clearDepth();cam.layers.set(6);scene.fog.density=0;root.visible=GV.visible=false;torch.intensity=Math.min(ti,.7);renderer.render(scene,cam);root.visible=rv;GV.visible=gv;scene.fog.density=f;torch.intensity=ti;cam.layers.set(0);renderer.autoClear=at}
setHour(hour);document.body.dataset.mode='title';
/* ---------- ほかの仕組みから使う窓口 ----------
   状態(時刻・天候・昇降機・扉・照明・客室)をまとめて取り出し、別の端末へ渡して再現できる */
const OASIS=window.OASIS={rank:5,slots:SLOTS,points:POINTS,places:PLACES,zones,rooms:ROOMS_,doors:DOORS,lights:lightById,root,power,lifts:LIFTS,weather:WEATHER,food:FOOD_API,next:NEXT,
 getState(){return{hour,weather:WS.key,lifts:LIFTS.map(l=>({...l.s,calls:[...l.s.calls]})),doors:DOORS.map(d=>+d.leaf.userData.hinge.open),lights:Object.fromEntries(lights.filter(l=>!l.virtual&&!l.auto).map(l=>[l.id,+l.on])),rooms:ROOMS_.map(r=>({no:r.no,...r.state,lit:r.lit,balcony:!!r.balc?.open})),power:{main:power.main,...power.circuits}}},
 setState(s){if(s.hour!=null)setTime(s.hour);if(s.weather)setWeather(s.weather,true);s.lifts?.forEach((q,i)=>Object.assign(LIFTS[i].s,q));s.doors?.forEach((o,i)=>DOORS[i].leaf.userData.toggle(!!o,true));for(const k in s.lights||{})lightById[k]?.set(!!s.lights[k]);s.rooms?.forEach(q=>{const r=ROOMS_.find(e=>e.no===q.no);if(r){Object.assign(r.state,q);r.lit=q.lit;r.balc?.set(!!q.balcony)}});shadowDirty=true},
 setHour:h=>setTime(h),setWeather,jump};
window.__test={dbgOrder:()=>order,gnd,deep,M,E,U,NL,step,draw,pl,fc,cam,renderer,scene,colliders,zones,acts,keys,near:near_,groundAt,hgt,setFree,setCut,setOver,ov,setTime,pickWeather,setWeather,WS,WEATHER,JUMP,roomJump,ROOMS_,jump,lights,VIS,THREE,smalls,findTarget,get zone(){return zone},get tgt(){return tgt},get free(){return free},useIt,begin(){started=true;mode='play';document.body.dataset.mode='play';cam.fov=70;cam.updateProjectionMatrix()},torch(v){torchOn=v},DOORS,POINTS,SLOTS,FLOORS,FB2,FB1,F1,F2,F3,F4,F5,F6,FR,resolve,LIFTS,WFX,OL,WL,INDOOR,INB:inB,EDGE,HAND,CART,MAP,DEV,PLACES,roomDoor,FALL,inHole,zoneOf,placeName,smallsList:smalls,FIRES,blobs,root,lightById,setHour,zoneLights,roofs:g_roof,STAGE:OASIS,NEXT,HOLD,CARTS,SEAL,SHUT,RL,POND:pondD,BOUND,FRUIT,PARK,outName,g_env,GLYPH,get tm(){return EB.length},get S(){return S},get ME(){return ME},get actors(){return actors},get GAME(){return GAME},get NET(){return NET},get HOTS(){return HOTS},get SRC(){return SRC},get DN(){return DN},get STAT(){return STAT},get MON(){return MON},get VEH(){return VEH},get TABLES(){return TABLES},get SPOTS(){return SPOTS},doAct:(...a)=>doAct(...a),tasks:()=>tasks(),GX:n=>eval(n)};
let last=performance.now(),acc_=0,cnt_=0;function loop(n){if(window.__stop)return;requestAnimationFrame(loop);const raw=(n-last)/1000;last=n;const dt=Math.min(.05,Math.max(.001,raw));step(dt);draw();acc_+=raw;if(++cnt_===90){const f=90/acc_;if(f<38&&pr>.65){pr=Math.max(.65,pr*.85);size()}else if(f>57&&pr<Math.min(devicePixelRatio||1,Q==='high'?1.75:Q==='mid'?1.25:1)){pr*=1.06;size()}acc_=cnt_=0}}
setHour(hour);requestAnimationFrame(loop);$('load').remove();$('start').disabled=false;$('look').disabled=false;

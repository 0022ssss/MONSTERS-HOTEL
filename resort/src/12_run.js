/* ---------- エレベーター2基と回転扉の毎フレーム処理 ---------- */
LFfx=(n,L)=>{const p=[L.x,L.s.y+1.2,-8.4];sfx({ding:'ding',start:'liftgo',close:'liftdoor'}[n]||n,p);if(n==='ding')sfx('liftdoor',p)};
function liftTick(dt){for(const L of LIFTS){const mine=L.inside(pl.x,pl.z,pl.y)&&!free,door=Math.abs(pl.x-L.x)<L.dw/2+.1&&pl.z<-8.05&&pl.z>-9.1&&Math.abs(pl.y-L.s.y)<.5&&!free,dy=L.step(dt,{powered:power.main,blocked:door});if(dy&&mine){pl.y+=dy;pl.vy=0}L.view();const m=L.s.st==='move';if(L._m!==m){L._m=m;shadowDirty=true}}}
let rvS=0;function autoTick(dt){const near=Math.hypot(pl.x,pl.z+.1)<2.3&&pl.y<1&&started&&!free;revolveTick(dt,near);if(near&&rvS<=0&&RV.v>.5){rvS=1;sfx('revolve',[0,1.4,-.1])}rvS-=dt}
/* ============================================================
   12 RUN — 操作 / 画面 / メインループ
   ============================================================ */
const _p=new THREE.Vector3(),_v=new THREE.Vector3(),_d=new THREE.Vector3(),ray=new THREE.Raycaster();ray.layers.set(0);
let started=false,locked=false,wantLock=false,freeLook=false,sens=1,flow=false,torchKey=false,roofOn=true;
const uiOpen=()=>!$('menu').hidden||!$('read').hidden;
/* ---------- 触れる物を探す ---------- */
const visUp=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const actPos=new Map();for(const o of acts)actPos.set(o,o.getWorldPosition(new THREE.Vector3()));
let tgt=null;function findTarget(){cam.updateMatrixWorld();cam.getWorldPosition(_v);cam.getWorldDirection(_d);ray.set(_v,_d);ray.near=.05;ray.far=2.5;const near=[];for(const o of acts){const u=o.userData.act;if(!u.use)continue;if(actPos.get(o).distanceToSquared(_v)>14||!visUp(o))continue;near.push(o)}const h=ray.intersectObjects(near,true)[0];if(!h)return null;let o=h.object;while(o&&!(o.userData.act&&o.userData.act.use))o=o.parent;if(!o)return null;const door=/_Leaf$/.test(o.name);for(let t=.1;t<h.distance-.12;t+=.06){const x=_v.x+_d.x*t,y=_v.y+_d.y*t,z=_v.z+_d.z*t;for(const c of near_(x,z))if(c.on&&(c.tag==='wall'||c.tag==='party'||(!door&&/_Leaf$/.test(c.tag)))&&x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1&&z>c.z0&&z<c.z1)return null}return o}
const useIt=()=>{if(!tgt)return;tgt.userData.act.use();shadowDirty=true;labelOf()};
const labelOf=()=>{const u=tgt?.userData.act,t=u?(typeof u.label==='function'?u.label():u.label):'';$('prompt').classList.toggle('on',!!t);if(t)$('promptT').textContent=t;$('dot').classList.toggle('hot',!!t)};
window.__read=(t,b)=>{$('readT').textContent=t;$('readB').textContent=b;$('read').hidden=false;unlock()};$('read').onclick=()=>{$('read').hidden=true;lock()};
let toastT=0;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');toastT=2.6};

/* ---------- マウス ---------- */
const lock=()=>{if(touch||mode!=='play')return;$('menu').hidden=true;wantLock=true;try{const p=canvas.requestPointerLock();p?.catch?.(()=>{freeLook=true})}catch(e){freeLook=true}setTimeout(()=>{if(wantLock&&!locked&&!uiOpen())freeLook=true},700)};
const unlock=()=>{wantLock=false;freeLook=false;for(const k in keys)keys[k]=false;document.exitPointerLock?.()};
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;if(locked)freeLook=false;else if(started&&!uiOpen()&&wantLock)openMenu()});
const openMenu=()=>{unlock();$('menu').hidden=false;syncMenu()},closeMenu=()=>{$('menu').hidden=true;lock()};
const look=(dx,dy,k=.0021)=>{const o=free?fc:pl;o.yaw-=dx*k*sens;o.pitch=clamp(o.pitch-dy*k*sens,-1.5,1.5)};
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;audioInit();if(mode!=='play')return;if(over)return;if(!locked&&!freeLook){lock();return}if(e.button===0)useIt()});
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||mode!=='play'||uiOpen())return;if(locked||freeLook)look(clamp(e.movementX,-160,160),clamp(e.movementY,-160,160))});addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- 時刻 ---------- */
const TIMES=[[6.7,'朝'],[12.5,'昼'],[16.9,'夕方'],[20.5,'夜'],[1.5,'深夜']];let hour=16.95,goal=null,ti=2;const WK=Object.keys(WEATHER);
const setTime=(h,smooth)=>{if(smooth){let d=h-hour;while(d<0)d+=24;goal={left:d,v:d/1.8}}else{hour=h;goal=null;setHour(h)}};
const nextTime=()=>{ti=(ti+1)%TIMES.length;if(ti===-1)ti=0;const [h,n]=TIMES[ti];setTime(h,true);showStat();toast(n)};
const pickWeather=(k,snap)=>{const w=WEATHER[k];setWeather(k,snap);if(w.night&&E.night<.8){setTime(w.night,!snap);ti=3}toast(w.n)};const nextWeather=()=>pickWeather(WK[(WK.indexOf(WS.key)+1)%WK.length]);
const nightDay=()=>{const dark=E.night>.5;setTime(dark?12.5:20.5,true);ti=dark?1:3;showStat();toast(dark?'昼':'夜')};
const hhmm=h=>{const m=Math.floor(h*60+.01);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60-m%60%5).padStart(2,'0')};

/* ---------- 開発用の自由視点・移動先 ---------- */
function setFree(v,q){free=v;if(!v&&over){over=false;document.body.dataset.over=0}document.body.dataset.free=v?1:0;if(v){cam.getWorldPosition(_p);Object.assign(fc,{x:_p.x,y:_p.y,z:_p.z,yaw:pl.yaw,pitch:pl.pitch});q||toast('自由視点：WASD で移動、Space で上昇、C で下降、R で階を外す')}else{setCut(null);toast('歩行に戻りました')}shadowDirty=true}
/* 上の階を外して見下ろす。cutF=null で元どおり */
let cutF=null;const trim_=root.getObjectByName('Exterior_Trim'),tw_=root.getObjectByName('Resort_Sign');
function setCut(n){cutF=n;const c=n!==null;if(window.__BM)window.__BM.visible=!c;g_roof.visible=!c;trim_.visible=!c;tw_.visible=!c;g_f4.visible=!c||n>=4;g_f3.visible=!c||n>=3;g_f2.visible=!c||n>=2;g_f1.visible=!c||n>=1;g_spa.visible=g_lodge.visible=g_pass.visible=!c||n>=1;g_st.visible=true;for(const m of g_ext.children)if(/^Porch|^Tower|^Belfry/.test(m.name))m.visible=!c;for(const l of LIFTS)l.g.visible=true;shadowDirty=true}
const setRoof=v=>setCut(v?null:4);
const cutaway=()=>{const L=[null,4,3,2,1,0],n=L[(L.indexOf(cutF)+1)%6];setCut(n);toast(n===null?'建物を元に戻しました':n===0?'地下を表示':n+'階を表示')};
/* ---------- マップ全体の確認 ---------- */
let over=false;const ov={x:12,z:-12,h:118,f:null};
function setOver(v){over=v;document.body.dataset.over=v?1:0;if(v){if(!free)setFree(true,1);setCut(ov.f);buildOv()}else{setCut(null);if(free)setFree(false)}setHour(E.hour)}
const OVL=[];function buildOv(){const box=$('ovL');box.textContent='';OVL.length=0;const add=(t,x,y,z,fn,k='')=>{const b=document.createElement('button');b.textContent=t;b.className=k;if(fn)b.onclick=fn;box.append(b);OVL.push([b,x,y,z])};const F=ov.f;document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===(F===null?'':String(F))));
 if(F===null){for(const j of JUMP)if(j[6])add(j[0],j[1],(j[5]?.fy||hgt(j[1],j[2]))+(j[5]?8:2),j[2],()=>{jump(j)})}else for(const k of MAINZ){const z=zones[k];if((z.F.n!==F)||/^(Lift|Passage)/.test(k)&&F!==1)continue;const b=z.box;if(/^Stair|^Lift/.test(k)&&!(k.endsWith('G')&&F===0)||z.F.n===F)add(/^Room/.test(k)?k.slice(4):z.label,(b[0][0]+b[1][0])/2,z.F.fy+.5,(b[0][2]+b[1][2])/2,()=>jump(zoneJump(k)),/^Room/.test(k)?'rm':'')}}
const zoneJump=k=>{const j=JUMP.find(q=>q[7]===k);if(j)return j;const r=ROOMS_.find(q=>q.k===k);if(r)return roomJump(r);const b=zones[k].box;return[zones[k].label,(b[0][0]+b[1][0])/2,(b[0][2]+b[1][2])/2,0,-.1,zones[k].F]};
function ovCam(dt){const [f,s]=axes(),v=ov.h*.7*dt;ov.x=clamp(ov.x+s*v,-60,80);ov.z=clamp(ov.z-f*v,-170,60);cam.position.set(ov.x,ov.h,ov.z+ov.h*.16);cam.lookAt(ov.x,0,ov.z);cam.updateMatrixWorld();const put=[];for(const [b,x,y,z] of OVL){_v.set(x,y,z).project(cam);const on=Math.abs(_v.x)<1&&Math.abs(_v.y)<1;b.style.display=on?'':'none';if(on){const X=(_v.x+1)*innerWidth/2,w=(b._w||(b._w=b.offsetWidth))+6;const Y0=(1-_v.y)*innerHeight/2;let Y=Y0;for(let k=0;k<13;k++){Y=Y0+(k%2?1:-1)*Math.ceil(k/2)*14;if(!put.some(q=>Math.abs(q[0]-X)<(q[2]+w)/2&&Math.abs(q[1]-Y)<27))break}put.push([X,Y,w]);b.style.transform=`translate(-50%,-50%) translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`}}}
/* [名前, x, z, 向き, 上下, 階, 全体図に出す, 区画] */
const JUMP=[['車寄せ・正面',0,12.6,0,.16,,1],['前庭から全景',-13,36,-.28,.16],['駐車場',27,26,.9,.04,,1],['送迎バス乗り場',-16,25,.6,.02,,1],['グランドロビー',0,-1.9,0,.1,F1,1,'Lobby'],['暖炉の前',0,-12.4,0,.06,F1],['フロント',-3.3,-2.2,PI/2,0,F1],['荷物預かり室',-10.2,-3.2,.7,-.1,F1,,'Baggage'],['メインレストラン',-9.8,-14.6,1.35,-.06,F1,,'Restaurant'],['厨房',-20.2,-11.8,1.0,-.08,F1,,'Kitchen'],['支配人室',-16.2,-7.9,2.6,-.1,F1,,'Office'],['搬入口',-23.5,-6,PI,-.05,F1,,'Delivery'],['防災センター',12.6,-11.5,.6,-.06,F1,,'Security'],['スタッフ休憩室',17.2,-11.5,.5,-.08,F1,,'Staff'],['従業員更衣室',19.6,-11.4,0,-.08,F1,,'Locker'],['スキー出口',23.6,-11.6,0,-.02,F1,,'SkiExit'],['エレベーター前',10.6,-10.3,PI,0,F1],['2階 回廊',0,-3.2,0,-.14,F2],['3階 回廊',0,-3.2,0,-.2,F3],['展望ラウンジ',0,-8,0,-.02,F4,,'Lounge4'],['展望デッキ',-4,-19.6,0,.12,F4,1],['時計塔',0,-5.6,PI,.2,F4,,'Clock'],['ガラスの渡り廊下',27,-9.7,-PI/2,0,F1,1,'Passage'],['スパ 受付',38.4,-9.2,-1.2,-.04,F1,1,'SpaHall'],['温水プール',42.5,-12.8,0,-.08,F1,,'PoolHall'],['サウナ',50.6,-13.6,-PI/2,-.05,F1,,'Sauna'],['露天風呂',51.6,-22.6,-1.05,-.06,F1,1],['スキーロッジ',13,-34,0,-.04,F1,1,'Lodge'],['ゲレンデの下',3,-49,0,.12,,1],['ゴンドラ山麓駅',22,-43,-.6,.14,,1],['リフト乗り場',-15,-47,.6,.12,,1],['凍った湖',40.6,-52,-.6,-.02,,1],['山頂',-20,-154,PI,-.14,,1],['地下 ボイラー室',2.4,-11.6,.35,-.16,F0,,'Boiler'],['地下 大型洗濯室',-13.2,-11.5,0,-.1,F0,,'LaundryB'],['地下 設備管理室',-5,-7.9,PI,-.05,F0,,'Equip'],['地下 発電機室',3,-7.9,PI,-.05,F0,,'Gen'],['地下 倉庫',-21.7,-11.5,0,-.08,F0,,'Storage']];
const roomJump=r=>{const mir=r.m?-1:1;return[r.no+'号室',roomDoorX(r),-11.4,mir*.12,-.1,r.F]};
function jump(j){const [n,x,z,yaw,pitch,F]=j;if(over)setOver(false);if(free)setFree(false);setCut(null);Object.assign(pl,{x,z,yaw,pitch,vx:0,vz:0,vy:0,ground:true});pl.y=F?groundAt(x,z,F.fy+.1):Math.max(groundAt(x,z,.6),hgt(x,z));shadowDirty=true;if(mode==='play'&&!touch&&$('menu').hidden)lock();toast(n)}
{const mk=(j,box)=>{const b=document.createElement('button');b.textContent=j[0];b.onclick=()=>{jump(j);closeMenu()};$(box).append(b)};JUMP.forEach(j=>mk(j,'jumpA'));ROOMS_.forEach(r=>mk(roomJump(r),'jumpB'))}

/* ---------- キー ---------- */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type!=='range')return;if(mode!=='play')return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();if(e.repeat)return;
 if(e.code==='Escape'||e.code==='Tab'){if(!$('read').hidden){$('read').hidden=true;lock()}else if(!$('menu').hidden)closeMenu();else openMenu();return}
 if(!$('read').hidden){if(e.code==='KeyE'){$('read').hidden=true;lock()}return}if(!$('menu').hidden)return;keys[e.code]=true;
 if(e.code==='KeyE')useIt();if(e.code==='KeyF'){torchOn=!torchOn;sfx('switch')}if(e.code==='KeyN')nightDay();if(e.code==='KeyG')nextWeather();if(e.code==='KeyL')zoneLights();if(e.code==='KeyM'){setOver(!over);if(over)unlock();else lock()}if(e.code==='KeyH')hint(9);if(e.code==='KeyT')nextTime();if(e.code==='KeyV')setFree(!free);if(e.code==='KeyR'&&free)cutaway()});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
/* ---------- タッチ ---------- */
const tm={};canvas.addEventListener('touchstart',e=>{audioInit();for(const t of e.changedTouches){const L_=t.clientX<innerWidth*.42&&mode==='play';tm[t.identifier]={L:L_,x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY};if(L_)$('joy').style.cssText=`left:${t.clientX-56}px;top:${t.clientY-56}px;display:block`}e.preventDefault()},{passive:false});
canvas.addEventListener('touchmove',e=>{for(const t of e.changedTouches){const m=tm[t.identifier];if(!m)continue;if(m.L){let dx=(t.clientX-m.x0)/52,dy=(t.clientY-m.y0)/52;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy={x:dx,y:dy};$('nub').style.transform=`translate(${dx*34}px,${dy*34}px)`}else if(mode==='play'){look(t.clientX-m.x,t.clientY-m.y,.0052);m.x=t.clientX;m.y=t.clientY}}e.preventDefault()},{passive:false});
{const te=e=>{for(const t of e.changedTouches){if(tm[t.identifier]?.L){joy={x:0,y:0};$('joy').style.display='none'}delete tm[t.identifier]}};canvas.addEventListener('touchend',te);canvas.addEventListener('touchcancel',te)}
/* いまいる区画の照明をまとめて入り切り */
function zoneLights(){const k=zone?(zones[zone].bath||zone):null,L=lights.filter(l=>k?l._z===k&&!l.virtual:!l.box&&!l.virtual&&l.pos.distanceTo(_p)<30);if(!L.length)return;const on=L.some(l=>l.wants());L.forEach(l=>l.set(!on));if(!on)L.forEach(l=>l.auto=()=>true);const r=ROOMS_.find(q=>q.k===k);if(r)r.lit=!on;sfx('switch');toast(on?'照明を消しました':'照明をつけました')}
canvas.addEventListener('wheel',e=>{if(over){ov.h=clamp(ov.h*(1+Math.sign(e.deltaY)*.1),26,230)}},{passive:true});let ovD=null;canvas.addEventListener('pointerdown',e=>{if(over)ovD=[e.clientX,e.clientY]});addEventListener('pointerup',()=>ovD=null);addEventListener('pointermove',e=>{if(!over||!ovD)return;const k=ov.h/innerHeight*1.15;ov.x-=(e.clientX-ovD[0])*k;ov.z-=(e.clientY-ovD[1])*k;ovD=[e.clientX,e.clientY]});
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ov.f=b.dataset.f===''?null:+b.dataset.f;setCut(ov.f);if(ov.f!==null&&ov.h>60){ov.h=ov.f===1?52:42;ov.x=ov.f===1?9:0;ov.z=-10}buildOv()});$('ovX').onclick=()=>{setOver(false);lock()};
/* 案内は必要なときだけ出す */
let statT=0,hintT=0;const showStat=(t=3.2)=>{statT=t;$('stat').classList.add('on')},hint=t=>{hintT=t;$('hint').classList.add('on')};
$('bW').onclick=nextWeather;$('bE').onclick=useIt;$('bN').onclick=nightDay;$('bV').onclick=()=>setFree(!free);$('bM').onclick=openMenu;

/* ---------- メニュー ---------- */
function syncMenu(){$('hr').value=hour;document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===WS.key));$('hrT').textContent=hhmm(hour);$('mFree').setAttribute('aria-pressed',free);$('mFlow').setAttribute('aria-pressed',flow)}
$('hr').oninput=e=>{setTime(+e.target.value);ti=-1;$('hrT').textContent=hhmm(hour)};document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{setTime(+b.dataset.h);syncMenu()});
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{pickWeather(b.dataset.w);syncMenu()});$('mOver').onclick=()=>{$('menu').hidden=true;setOver(true)};$('mFree').onclick=()=>{setFree(!free);closeMenu()};$('mFlow').onclick=()=>{flow=!flow;syncMenu()};$('mBack').onclick=closeMenu;
try{sens=+localStorage.getItem('resort_sens')||1;VOL=+(localStorage.getItem('resort_vol')??.6)}catch(e){}$('vol').value=VOL;$('sens').value=sens;$('vol').oninput=e=>{VOL=+e.target.value;if(master)master.gain.value=VOL;try{localStorage.setItem('resort_vol',VOL)}catch(e){}};$('sens').oninput=e=>{sens=+e.target.value;try{localStorage.setItem('resort_sens',sens)}catch(e){}};
document.querySelectorAll('[data-q]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.q===Q);b.onclick=()=>{try{localStorage.setItem('resort_quality',b.dataset.q)}catch(e){}document.querySelectorAll('[data-q]').forEach(c=>c.setAttribute('aria-pressed',c===b));$('qn').textContent='次にページを開いたときから反映されます。'}});
$('start').onclick=()=>{audioInit();if(AC?.state==='suspended')AC.resume();started=true;mode='play';document.body.dataset.mode='play';cam.fov=70;cam.updateProjectionMatrix();lock();hint(12);showStat(6)};

/* ---------- 毎フレーム ---------- */
let EX_=1;/* 外は目が慣れるぶん明るく見せる */let hudT=0,shT=0;
function step(dt){T+=dt;frame++;for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];w.t+=dt;const k=Math.min(1,w.t/w.dur);w.fn(k);if(k>=1){tweens.splice(i,1);w.end&&w.end()}}
 if(goal){const s=Math.min(goal.left,goal.v*dt);hour=(hour+s)%24;goal.left-=s;if(goal.left<=1e-4)goal=null;setHour(hour)}else if(flow&&started&&!uiOpen()){hour=(hour+dt/50)%24;setHour(hour)}
 if(started&&!uiOpen()&&!over){free?fly(dt):move(dt)}
 if(mode==='play'){if(over)ovCam(uiOpen()?0:dt);else if(free){cam.position.set(fc.x,fc.y,fc.z);cam.rotation.set(fc.pitch,fc.yaw,0)}else{cam.position.set(pl.x,pl.y+1.62+Math.sin(pl.bob*2)*.012,pl.z);cam.rotation.set(pl.pitch,pl.yaw,0)}}else{const a=T*.045;cam.position.set(-19+Math.sin(a)*3,4.2,37+Math.cos(a)*1.5);cam.lookAt(-3.5,9.5,-3)}
 cam.getWorldPosition(_p);const z=mode==='play'?zoneOf(_p):null,open_=free&&(cutF!==null||(!z));if(z!==zone){zone=z;shadowDirty=true;if(started&&!free)showStat()}
 {const o=zone||open_?0:1-E.day;M.glass.emissive.set(0xffa040);M.glass.emissiveIntensity=o*1.5;M.glass.opacity=.11+o*.25}
 liftTick(dt);autoTick(dt);U.uT.value=T;for(const f of WFX)f(dt,T,_p);for(const p of PEND)p.rotation.z=.11*Math.sin(T*PI);
 for(const L_ of lights)L_.update(dt);for(const c of clocks)c.s.rotation.z=-Math.floor(T)/60*2*PI;
 if(frame%6===1||shadowDirty){cull(_p,cutF!==null);if(cutF!==null)for(const k of MAINZ){const v=zones[k].F.n===cutF||k==='Lobby'&&cutF>0&&cutF<4;zones[k].f.visible=zones[k].i.visible=v}}assignLights(over?_ovp.set(ov.x,cutF===null?2:FLOORS[cutF].fy+1,ov.z):_p,cutF!==null);updMirror();sunFollow();
 for(const f of FIRE)if(f.on)f.fl.forEach((m,i)=>{const s=.75+.35*Math.sin(T*(7+i*1.3)+i*2)+.15*Math.sin(T*17+i);m.scale.set(.9+.2*Math.sin(T*9+i*3),Math.max(.35,s),1);m.rotation.y=.35*Math.sin(i*1.7)});
 for(const m of mist){m.position.x+=m.userData.v*dt;if(m.position.x>84)m.position.x=-60;m.position.y=hgt(m.position.x,m.position.z)+1.2;const near=clamp((m.position.distanceTo(_p)-5)/8);m.material.opacity=(E.night*.22+WS.snow*.22)*near;m.visible=m.material.opacity>.01}
 skyU.t.value=T;{const e=E.exp*(zone?1:1+.42*E.night);EX_+=(e-EX_)*Math.min(1,dt*2.2);renderer.toneMappingExposure=EX_}if(frame%3===0&&zone&&/^Room|Staff|Security/.test(zone))nz();
 if(started&&!uiOpen()&&frame%3===0&&!free){const t=findTarget();if(t!==tgt){tgt=t;setOutline(t)}labelOf()}else if(free&&tgt){tgt=null;setOutline(null);labelOf()}
 torch.intensity+=((torchOn?22:0)-torch.intensity)*Math.min(1,dt*18);if(!torchOn&&torch.intensity<.05)torch.intensity=0;torch.shadow.autoUpdate=torch.intensity>0&&Q!=='low';
 if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');if(statT>0&&(statT-=dt)<=0)$('stat').classList.remove('on');if(hintT>0&&(hintT-=dt)<=0)$('hint').classList.remove('on');if((hudT-=dt)<=0){hudT=.25;const n=placeName(_p,zone);if(n!==plc){plc=n;if(started&&!free)showStat()}$('place').textContent=n;$('clock').textContent=hhmm(hour)}
 if(AC){cam.getWorldDirection(_d);listener(cam.position,_d);amb.wind.gain.value=0;ambTick(dt,started)}}
let plc='';const _ovp=new THREE.Vector3(),sunC_=new THREE.Vector3(1,0,-3);
/* 日差しの影の範囲を、見ている場所に合わせて動かす */
function sunFollow(){const g=12,x=over?ov.x:_p.x,z=over?ov.z:_p.z,X=clamp(Math.round(x/g)*g,-60,72),Z_=clamp(Math.round(z/g)*g,-160,48),y=Math.max(0,hgt(X,Z_));if(X===sunC_.x&&Z_===sunC_.z)return;sunC_.set(X,0,Z_);const d=sun.position.clone().sub(sun.target.position);sun.target.position.set(X,y,Z_);sun.position.copy(sun.target.position).add(d);sun.target.updateMatrixWorld();shadowDirty=true}
function draw(){if(shadowDirty&&(shT-=1)<=0){sun.shadow.needsUpdate=true;hero.shadow.needsUpdate=true;shadowDirty=false;shT=2}
 const b=renderer.getDrawingBufferSize(new THREE.Vector2()),mw=Q==='low'?b.x>>1:b.x,mh=Q==='low'?b.y>>1:b.y;if(mask.width!==mw||mask.height!==mh){mask.setSize(mw,mh);fsq.material.uniforms.px.value.set((Q==='low'?1.3:2.2)/mw,(Q==='low'?1.3:2.2)/mh)}
 cam.layers.set(0);composer?composer.render():renderer.render(scene,cam);outlinePass()}
setHour(hour);document.body.dataset.mode='title';
/* ---------- ほかの仕組みから使う窓口 ----------
   状態(時刻・天候・昇降機・扉・照明・客室)をまとめて取り出し、別の端末へ渡して再現できる */
const RESORT=window.RESORT={rank:4,slots:SLOTS,points:POINTS,zones,rooms:ROOMS_,doors:DOORS,lights:lightById,parking:PARK,root,power,lifts:LIFTS,weather:WEATHER,ski:SKI,
 getState(){return{hour,weather:WS.key,lifts:LIFTS.map(l=>({...l.s,calls:[...l.s.calls]})),doors:DOORS.map(d=>+d.leaf.userData.hinge.open),lights:Object.fromEntries(lights.filter(l=>!l.virtual&&!l.auto).map(l=>[l.id,+l.on])),rooms:ROOMS_.map(r=>({no:r.no,...r.state,lit:r.lit,balcony:!!r.balc?.open})),power:{main:power.main,...power.circuits}}},
 setState(s){if(s.hour!=null)setTime(s.hour);if(s.weather)setWeather(s.weather,true);s.lifts?.forEach((q,i)=>Object.assign(LIFTS[i].s,q));s.doors?.forEach((o,i)=>DOORS[i].leaf.userData.toggle(!!o,true));for(const k in s.lights||{})lightById[k]?.set(!!s.lights[k]);s.rooms?.forEach(q=>{const r=ROOMS_.find(e=>e.no===q.no);if(r){Object.assign(r.state,q);r.lit=q.lit;r.balc?.set(!!q.balcony)}});shadowDirty=true},
 setHour:h=>setTime(h),setWeather,jump};
window.__test={M,E,U,NL,step,draw,pl,fc,cam,renderer,scene,colliders,zones,acts,keys,near:near_,groundAt,hgt,setFree,setCut,setOver,ov,setTime,pickWeather,setWeather,WS,WEATHER,JUMP,roomJump,ROOMS_,jump,lights,VIS,THREE,smalls,findTarget,get zone(){return zone},get tgt(){return tgt},get free(){return free},useIt,begin(){started=true;mode='play';document.body.dataset.mode='play';cam.fov=70;cam.updateProjectionMatrix()},torch(v){torchOn=v},DOORS,POINTS,SLOTS,FLOORS,F0,F1,F2,F3,F4,resolve,LIFTS,WFX,OL,WL,INDOOR,SHELTER,INB:inB,inHole,zoneOf,placeName,smallsList:smalls,PUBLIC,FIRES,blobs,root,lightById,setHour,zoneLights,ONS,GOND,LIFTL,SKI,roofs:g_roof};
let last=performance.now(),acc_=0,cnt_=0;function loop(n){if(window.__stop)return;requestAnimationFrame(loop);const raw=(n-last)/1000;last=n;const dt=Math.min(.05,Math.max(.001,raw));step(dt);draw();acc_+=raw;if(++cnt_===90){const f=90/acc_;if(f<38&&pr>.65){pr=Math.max(.65,pr*.85);size()}else if(f>57&&pr<Math.min(devicePixelRatio||1,Q==='high'?1.75:Q==='mid'?1.25:1)){pr*=1.06;size()}acc_=cnt_=0}}
setHour(hour);requestAnimationFrame(loop);$('load').remove();$('start').disabled=false;

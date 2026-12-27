/* ============================================================
   15 DAY — 1日の進行(演出家)・業務一覧・BOT
   ============================================================ */
/* 立ち位置:その設備を使うときに立つ床の座標(BOTと道案内で共用) */
const STAND={'stock:towel':[-11.6,-7.3],'stock:sheet':[-11.9,-7.3],'stock:pillow':[-11.6,-7.3],'stock:bulb':[-11.5,-6.7],'stock:bag':[-11.5,-6.15],basket:[-11.35,-6.15],washer:[-11.95,-6.2],board:[-11.3,-4.1],desk:[-11.0,-3.72],phone:[-12.3,-3.75],toaster:[-5.12,-3.9],coffee:[-5.6,-3.9],'stock:mug':[-4.6,-3.9],'stock:bread':[-4.2,-3.9],fridge:[-6.75,-6.95],'pan:0':[-3.9,-7.15],'pan:1':[-3.5,-7.15],sink:[-5,-7.15],pot:[-3.5,-7.15],mw:[-6.35,-7.15],chop:[-3.85,-6.05],'stock:batter':[-4.45,-6.05],'stock:tomato':[-6.45,-5.95],'stock:fruit':[-3.8,-3.9],'stock:bowl':[-3.4,-3.9],bin:[-.7,-7.25],tray:[-5.05,-6.05],dump:[-18.3,-11.3],breaker:[-9.15,-5.8],gear:[-9.8,-5.85],salt:[-2.05,-7.15],mop:[-13.2,-7.15],pc:[-11.92,-3.75]};
const GEARPOS={mop:'mop',vacuum:'washer',toolbox:'gear',detector:'gear',device:'gear',glight:'gear',salt:'salt'};
function standOf(k){if(STAND[k])return STAND[k];const [t,g]=kArg(k),i=+g[0];if(t==='item'){const it=S.items[g];if(!it)return null;if(it.at==='home'){const h=it.t==='key'?'board':it.t==='tray'?'tray':GEARPOS[it.t];if(h)return STAND[h]}return[it.x,it.z]}
 if(t==='bed')return[RXL(i,1.95),i===1?-3.0:-3.3];if(t==='tv')return[RXL(i,1.1),-3.15];if(t==='bulb')return[RXL(i,1.95),-3.8];if(t==='noise')return[RXL(i,3.7),-7.05];if(t==='lug')return[RXL(i,.95),-1.62];if(t==='furn'){const o=N_(RID(i)+'_'+g.slice(2));const p=o.getWorldPosition(new THREE.Vector3());return[p.x,p.z]}
 if(t==='guest'){const q=S.guests[g];if(!q)return null;if(q.ph==='desk'||q.ph==='pay')return STAND.desk;return aroundOf(q.x,q.z,.85)}if(/^(egg|water|juice|bacon|milk)$/.test(g))return STAND.fridge;const p=iaPos(k);return p?[p.x,p.z]:null}
const aroundOf=(x,z,r,from)=>{let b=null,bd=1e9;const A=areaOf(x,z);for(let i=0;i<12;i++){const a=i*PI/6,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(!nFree(X,Z)||areaOf(X,Z)!==A)continue;const d=from?Math.hypot(from.x-X,from.z-Z):i;if(d<bd){bd=d;b=[X,Z]}}return b||[x,z]};

/* ---------- 対応待ちの業務(Sから毎回つくる) ---------- */
const BORN={};
function taskList(){const o=[];const add=(k,tag,txt,urg,go,needIt)=>{BORN[k]??=T;o.push({k,tag,txt,urg,go,need:needIt,age:T-BORN[k],by:S.claims[k]||null})};
 const q=S.queue.map(id=>S.guests[id]).filter(Boolean);const d=q[0];if(d&&(d.ph==='desk'||d.ph==='pay'))add('desk','受付',d.ph==='pay'?'会計':q.length>1?q.length+'人':'1人',2,'guest:'+d.id,d.ph==='desk'&&d.talked?'key':null);
 for(const g of Object.values(S.guests)){if(g.room<0||g.hid)continue;const n=RNO(g.room);if(g.ph==='panic'&&!g.calmed)add('calm'+g.room,n,'客を助ける',4,'guest:'+g.id);if(g.req)add('req'+g.room,n,RQ[g.req.k][0],g.req.t>80?3:1.5,g.req.k==='bulb'?'bulb:'+g.room:g.req.k==='tv'?'tv:'+g.room:g.req.k==='noise'?'noise:'+g.room:g.req.k==='dirty'?'bed:'+g.room:'guest:'+g.id,{towel:'towel',pillow:'pillow',water:'water',bulb:'bulb',tv:'toolbox',dirty:'mop'}[g.req.k]);
  if(g.order)add('meal'+g.room,g.seat!=null?'食堂':n,g.order.map(f=>DISH[f].n).join('・'),g.oT>58?3:1.8,'guest:'+g.id,'tray')}
 for(const it of Object.values(S.items))if(it.t==='suitcase'&&!it.d.own&&!it.d.done&&S.rooms[it.d.room]?.guest)add('lug'+it.d.room,RNO(it.d.room),'荷物を運ぶ',1,it.by?'lug:'+it.d.room:'item:'+it.id,'suitcase');
 for(const g of Object.values(S.ghosts))if(g.st!=='bye'){const w=g.room>=0?RNO(g.room):g.k==='spark'?'設備室':'外';add('gh'+g.id,w,g.k==='spark'?'停電・電気の霊':g.k==='shadow'?'黒い影':'異変発生',3.5,'gh:'+g.id,{polter:'device',obake:'device',spark:'device',shadow:'glight',slime:'salt'}[g.k])}
 if(!S.power&&!Object.values(S.ghosts).some(g=>g.k==='spark'))add('brk','設備室','ブレーカー',3.6,'breaker');
 S.rooms.forEach((r,i)=>{const td=roomTodo(i);if(r.st==='dirty')add('clean'+i,RNO(i),'清掃（'+td.join('・')+'）',S.h<30&&S.h>15.5&&S.guests[S.queue[0]]?2.5:.6,'bed:'+i);else if(Object.keys(r.fallen).length)add('clean'+i,RNO(i),'家具を戻す',.7,'furn:'+i+'/'+Object.keys(r.fallen)[0]);else if(r.stains.length&&!guestIn(i)?.req&&!roomGhost(i))add('clean'+i,RNO(i),'床の汚れ',.7,'bed:'+i,'mop')});
 for(const k in BORN)if(!o.some(t=>t.k===k))delete BORN[k];return o.sort((a,b)=>b.urg-a.urg||b.age-a.age)}
/* 道具を取った人を担当者として表示 */
function claimBy(){}
function claimsTick(){const c={};for(const b of actors)if(b.kind==='bot'&&b.task)c[b.task]=b.id;const L_=taskList();for(const a of actors){if(a.kind==='bot')continue;for(const h of[heldOf(a),other(a)]){if(!h)continue;const m=L_.find(t=>!c[t.k]&&(t.need===h.t||(h.t==='suitcase'&&t.k==='lug'+h.d.room)));if(m)c[m.k]=a.id}}S.claims=c}

/* ---------- 演出家:その日に起きること ---------- */
const PLAN={ev:[]};
/* ---------- 同時発生をおさえる ----------
   霊は同時に1種類だけ。消えてから少し間をあける。依頼も、霊や別の依頼が片付くまで待つ */
let ghT=-99,rqT=-99;
const ghBusy=()=>Object.values(S.ghosts).some(g=>g.st!=='bye')||!!S.omens?.length||Object.values(S.guests).some(g=>g.ph==='panic');
const rqOpen=()=>Object.values(S.guests).filter(g=>g.req).length;
const quietTick=()=>{if(ghBusy())ghT=T;if(rqOpen())rqT=T};
/* 返り値が数なら、その時間(ゲーム内)だけ後ろへずらす。0 は取りやめ */
const ghGate=e=>S.h>28?0:ghBusy()||T-ghT<35?.2:(rqOpen()||T-rqT<8)&&(e.w=(e.w||0)+1)<=6?.2:null;
const rqGate=()=>{const big=actors.length>=3;return ghBusy()||T-ghT<12||rqOpen()>=(big?2:1)||(!big&&T-rqT<14)?.2:null};
function planDay(){const d=S.day,ev=PLAN.ev=[];const ready=4;const st=stars();const n=d===1?2:d===2?3:clamp(Math.round(2.4+(st-3)*1.1+RR(-.2,.9)),2,ready);
 const wants=RN.slice().sort(()=>Math.random()-.5);for(let i=0;i<n;i++){const h=d===1?[16.2,17.7][i]:16.1+i*(3.4/n)+RR(0,.55);ev.push({h,f:()=>{const w=CHANCE(d===1?.0:.5)?wants[i]:null;if(RN.filter(i=>S.rooms[i].st==='ready'&&!S.rooms[i].guest).length<=S.queue.length+Object.values(S.guests).filter(g=>g.ph==='drive').length)return S.h<21?.4:0;newGuest({lug:d===1?0:(d===2?i===0:CHANCE(.4))?1:0,want:w,due:30.2+i*.42+RR(0,.2),inRoom:d===1?i===1:undefined})}})}
 const reqs=d===1?[[19.4,'towel']]:[];if(d>1){const pool=['towel','pillow','water','bulb','tv','dirty','noise'];const m=clamp(n+RI(0,2),2,6);let last='';for(let i=0;i<m;i++){let k=PICK(pool);if(k===last)k=PICK(pool);last=k;reqs.push([RR(18.6,23.2),k])}if(d>2)reqs.push([RR(24,27),PICK(['noise','water','bulb'])])}
 for(const [h,k] of reqs)ev.push({h,f:()=>{const w=rqGate();if(w!=null)return w;const c=Object.values(S.guests).filter(g=>g.ph==='stay'&&!g.req&&g.inr&&g.an!=='lie');if(!c.length)return .35;request(PICK(c),k)}});
 /* 怪奇現象。人数と日数で増える */const gl=[];if(d===1)gl.push([23.3,'polter']);else if(d===2)gl.push([RR(21.6,22.4),'obake'],[RR(24.4,25.4),'shadow']);else{const must=d===3?['spark','slime']:[],pool=['polter','shadow','obake','slime','spark'];const m=clamp(1+Math.round(n*.4+d*.1+RR(-.3,.6)),2,3);const ks=[...must];while(ks.length<m){const k=PICK(pool);if(ks.filter(q=>q===k).length<(k==='spark'?1:2))ks.push(k)}ks.sort(()=>Math.random()-.5);ks.forEach((k,i)=>gl.push([22+(i+RR(.1,.9))*(6/m),k]))}
 for(const [h,k] of gl)ev.push({h,f:e=>{const w=ghGate(e);if(w!=null)return w;const oc=RN.filter(i=>S.rooms[i].guest&&!roomGhost(i)&&guestIn(i)?.ph==='stay');if(!oc.length&&k!=='spark')return S.h<28?.5:0;if(k==='spark'&&!S.power)return .5;spawnGhost(k,k==='spark'||k==='shadow'?-1:PICK(oc))}});
 for(let i=0;i<2;i++)ev.push({h:RR(22.5,28),f:()=>{const p=PICK([[-20,-8],[24,-6],[6,-18],[20,14],[-24,8]]);fx(PICK(['creak','spook','moan','knock']),[p[0],1,p[1]])}});
 ev.sort((a,b)=>a.h-b.h)}
/* 除霊の道具は、置いた場所にそのまま残す */
const KEEP=/^(device|glight|salt|detector)$/;
function newDay(){ /* 14:00 */const t=S.today;S.sum={day:S.day,...t,money:S.money,sn:uid()};S.day++;S.h-=24;S.today={inc:0,tips:0,guests:0,fled:0,ghosts:0,rev:[]};const c=CAP();for(const k of['bread','egg','water','juice','mug','bag','bulb','pillow','bacon','milk','batter','tomato','fruit','bowl'])S.stock[k]=c[k];S.stock.towel=Math.max(S.stock.towel,6);S.stock.sheet=Math.max(S.stock.sheet,4);
 for(const it of Object.values(S.items)){if(it.by||it.at?.startsWith?.('cart'))continue;if(KEEP.test(it.t)&&it.at!=='home')continue;if(HOME[it.id]&&!(it.t==='key'&&S.rooms[it.d.n-101].guest))goHome(it);else if(['suitcase','bread','toast','egg','fegg','coffee','mugE','juice','water','bacon','fbacon','batter','pancake','tomato','ctomato','fruit','cfruit','bowlE','soup','cmilk','hmilk'].includes(it.t))delete S.items[it.id]}
 S.lampOff={};fx('day');planDay();saveGame()}
function lostTick(){for(const it of Object.values(S.items)){if(it.by){const a=actorOf(it.by);if(!a||(a.held!==it.id&&a.held2!==it.id))it.by=null;else continue}if(it.at==='guest'||it.at==='home'||it.at==='table'||it.at?.startsWith?.('cart'))continue;if(it.y<-.3||!isFinite(it.x)||Math.abs(it.x)>58||Math.abs(it.z)>44)goHome(it)}}
const SAVEKEY='mh_save_v2';
function saveGame(){if(NET.role==='client')return;try{localStorage.setItem(SAVEKEY,JSON.stringify({day:S.day,money:S.money,rate:S.rate,upg:S.upg,rank:S.rank,dex:S.dex,reviews:S.reviews,total:S.total,rooms:S.rooms,stock:S.stock,cart:S.cart?{x:S.cart.x,z:S.cart.z,yaw:S.cart.yaw}:null,tools:Object.values(S.items).filter(i=>KEEP.test(i.t)&&!i.by&&i.at==null).map(i=>[i.id,i.x,i.y,i.z,i.r,i.room]),items:Object.values(S.items).filter(i=>['trash','utowel','shard','dsheet'].includes(i.t)&&!i.by)}))}catch(e){}}
function loadGame(){try{const d=JSON.parse(localStorage.getItem(SAVEKEY));if(!d||!d.day)return null;return d}catch(e){return null}}
function applySave(d){S.day=d.day;S.h=14;Object.assign(S,{money:d.money,rate:d.rate,upg:d.upg||{},rank:d.rank||0,dex:d.dex||{},reviews:d.reviews||[],total:d.total||S.total});d.rooms?.forEach((r,i)=>{S.rooms[i]={...newRoom(),...r,guest:null,st:r.st==='occupied'?'dirty':r.st};for(const s of S.rooms[i].stains)s.id=uid()});Object.assign(S.stock,d.stock||{});if(S.upg.cart)S.cart={x:-12.75,z:-6.35,yaw:PI/2,by:null,...(d.cart||{})};for(const [id,x,y,z,r,room] of d.tools||[])if(S.items[id])Object.assign(S.items[id],{x,y,z,r,room,at:null});for(const i of d.items||[])spawn(i.t,i.x,i.y,i.z,i.d,{room:i.room,r:i.r})}

/* ---------- ホストの1ステップ ---------- */
function cartFollow(a){if(!S.cart)return;const f=fwd({...a,pitch:0});let x=a.x+f[0]*.78,z=a.z+f[2]*.78;S.cart.x=x;S.cart.z=z;S.cart.yaw=a.yaw+PI/2}
let _ct=0;
function simTick(dt){quietTick();S.h+=dt/hsec(S.h)*calm;if(S.h>=38)newDay();while(PLAN.ev.length&&PLAN.ev[0].h<=S.h){const e=PLAN.ev.shift();const again=e.f(e);if(typeof again==='number'&&again>0&&S.h<30){e.h=S.h+again;PLAN.ev.push(e);PLAN.ev.sort((a,b)=>a.h-b.h)}}
 for(const a of actors){toolTick(a,dt);if(a.cart&&S.cart){if(S.cart.by!==a.id)S.cart.by=a.id;cartFollow(a)}}if(S.cart?.by&&!actorOf(S.cart.by))S.cart.by=null;
 guestsTick(dt);doorsTick(dt);ghostsTick(dt);cookTick(dt);if((_ct-=dt)<=0){_ct=.5;claimsTick();for(const i of RN)checkRoom(i);lostTick()}botsTick(dt)}

/* ============================================================
   BOT — 歩く・取りに行く・運ぶ・実行する。プレイヤーの仕事は横取りしない
   ============================================================ */
const BOTN=['ミナ','ゲン','ユズ'];
function addBot(n){const a=mkActor('b'+n,'bot',BOTN[n%3],n+1);a.w={x:-8.6+n*.7,z:-2.6,y:FY,yaw:0,sp:0,an:'stand'};a.cool=2+n*2;actors.push(a);return a}
/* きれいなトレー:定位置のものを優先し、なければ置き去りのもの(ほかのBOTが調理に使っている最中のものは除く) */
const trayOf=b=>{const L=Object.values(S.items).filter(i=>i.t==='tray'&&!i.by&&!i.d.dirty&&(i.at==='home'||i.at==null)&&!actors.some(q=>q!==b&&q.tr===i.id));return L.find(i=>i.at==='home')||L[0]};
const hasFood=i=>Object.keys(i?.d.food||{}).length>0;
/* いま手を付けても進まない仕事は選ばない(鍵を渡せる部屋がない受付、トレーがない食事) */
function canDo(b,t){if(b.av?.[t.k]>T)return false;if(t.k==='desk'){const g=S.guests[S.queue[0]];return !g||g.ph==='pay'||!g.talked||S.rooms.some(r=>r.st==='ready'&&!r.guest)}if(t.k.startsWith('meal'))return heldOf(b)?.t==='tray'||!!trayOf(b);if(t.k.startsWith('clean')){const td=roomTodo(+t.k.slice(5));if(td.length&&td.every(q=>q.startsWith('床掃除')))return Object.values(S.items).some(i=>i.t==='mop'&&(!i.by||i.by===b.id))}return true}
/* 火にかけたまま忘れられた料理を片付けて、器具を空ける */
function* clearOld(b){const L=[];S.cook.pan.forEach((q,n)=>q&&q.t>32&&(q.f==null||q.t-q.f>32)&&L.push('pan:'+n));if(S.cook.toast.some(q=>q.t>32))L.push('toaster');[].concat(S.cook.coffee||[]).forEach((q,n)=>q&&q.t>45&&L.push(Array.isArray(S.cook.coffee)?'coffee:'+n:'coffee'));for(const k of L){for(let n=0;n<2;n++){yield* bStash(b);yield* bGo(b,k);if(!(yield* bAct(b,k,3)))break}yield* bStash(b)}}
/* 同じ仕事が3回続いても終わらなければ、しばらく別の仕事へ回る */
function noteTask(b,k){if(!k)return;if(b.rk===k)b.rn=(b.rn||0)+1;else{b.rk=k;b.rn=1}if(b.rn>=3){(b.av??={})[k]=T+18;b.rn=0;b.rk=null}}
/* 使わなかった料理を片付けて、トレーを戻す */
function* clearTray(b,tr){if(!S.items[tr.id])return;if(heldOf(b)!==tr){if(tr.by||tr.at)return;yield* bStash(b);yield* bGo(b,'item:'+tr.id);if(!(yield* bAct(b,'item:'+tr.id,3.2)))return}if(hasFood(tr)){yield* bGo(b,'sink');yield* bAct(b,'sink',3.2)}yield* bStash(b)}
function botsTick(dt){for(const b of actors){if(b.kind!=='bot')continue;const w=b.w;if(b.down>T){w.sp=0;w.an='stand'}if(b.co){b.ct=(b.ct||0)+dt;let r;if(b.ct>150){b.co.return?.();b.co=null;b.tr=null;b.avoid=b.task;b.avT=T+25;b.task=null;b.cool=1;b.ct=0;b.use=b.torch=b.work=b.aim=false;continue}try{r=b.co.next(dt)}catch(e){console.error('bot',e);r={done:true}}if(r.done){b.tr=null;noteTask(b,b.task);b.ct=0;b.co=null;b.task=null;b.use=false;b.torch=false;b.work=false;b.cool=RR(.25,.7)}}else{b.cool-=dt;if(b.cool<=0){b.cool=.45;const all=taskList(),open=all.filter(t=>!t.by&&!(t.k===b.avoid&&b.avT>T)&&canDo(b,t)&&!actors.some(q=>q.kind==='bot'&&q!==b&&q.task===t.k));const hum=actors.filter(a=>a.kind!=='bot').length;const pool=open.filter(t=>t.age>(t.urg>=3?2:/^(calm|desk|meal)/.test(t.k)?4:open.length>hum?4:9)&&!(t.k==='desk'&&actors.some(a=>a.kind!=='bot'&&a.x<-7&&a.z<0&&a.z>-5&&t.age<12)));if(pool.length){const t=pickTask(b,pool);b.task=t.k;b.co=botDo(b,t);b.idle=0}else if((b.idle=(b.idle||0)+1)>9){b.idle=0;b.co=botIdle(b)}}}
  b.x=w.x;b.y=w.y;b.z=w.z;b.sp=w.sp;if(!b.aim)b.yaw=w.yaw+PI;if(!b.use&&!b.aim)b.pitch=-.15}}
/* 急ぎの度合い・自分からの近さ・待たせた時間で仕事を選ぶ。人が向かっている仕事は譲る */
const hotTask=b=>{if(actors.some(a=>a.kind==='bot'&&a!==b&&!a.co))return false;return taskList().some(q=>q.urg>=2&&!q.by&&q.age>4&&canDo(b,q)&&!actors.some(a=>a.kind==='bot'&&a!==b&&a.task===q.k))};
function pickTask(b,pool){let best=null,bs=-1e9;for(const t of pool){const p=standOf(t.go);if(!p){if(!best)best=t;continue}const d=Math.hypot(p[0]-b.w.x,p[1]-b.w.z);let s=t.urg*9-d*.42+Math.min(12,t.age*.12);if(t.need&&(heldOf(b)?.t===t.need||other(b)?.t===t.need))s+=6;for(const a of actors){if(a===b)continue;const e=Math.hypot(p[0]-a.x,p[1]-a.z);if(a.kind!=='bot'&&e<3.2&&t.age<9)s-=14;else if(a.kind==='bot'&&!a.co&&e<d-3)s-=5}if(s>bs){bs=s;best=t}}return best}
const BSP={sp:3.2};
function* bGo(b,k){const p=Array.isArray(k)?k:standOf(k);if(!p)return false;const ok=yield* walk(b.w,p[0],p[1],BSP);const q=Array.isArray(k)?null:iaPos(k)||(kArg(k)[0]==='item'?S.items[kArg(k)[1]]:null);if(ok&&q)yield* turn(b.w,Math.atan2(q.x-b.w.x,q.z-b.w.z),.16);b.x=b.w.x;b.z=b.w.z;b.y=b.w.y;return ok}
function* bAct(b,k,far=2.6){const p=promptOf(b,k);if(!p?.e)return false;b.work=true;yield* wait((p.hold||.12)+.1);b.work=false;b.x=b.w.x;b.z=b.w.z;return doAct(b,k,far)}
/* 棚へ戻す。片手が空いていると「もう1つ取る」が優先されるため、BOTは戻す方を直接選ぶ */
function* bBack(b,k,h){if(heldOf(b)!==h)return true;const p=iaPos(k);if(!p||Math.hypot(p.x-b.x,p.z-b.z)>3.2)return false;b.work=true;yield* wait(.25);b.work=false;if(heldOf(b)!==h)return true;S.stock[k.slice(6)]++;consume(b);normH(b);fx('set',at3(b.x,b.z),h.t);return true}
function* bStash(b){const h=heldOf(b);if(!h)return true;if(b.src?.id===h.id&&b.src.at!=='home'){const s=b.src;b.src=null;yield* bGo(b,aroundOf(s.x,s.z,.6,b.w));release(b);Object.assign(h,{x:s.x,y:s.y,z:s.z,r:s.r,at:s.at,room:s.room});fx('set',at3(b.x,b.z),h.t);return true}if(HOME[h.id]&&h.t!=='tray'){yield* bGo(b,h.t==='key'?'board':GEARPOS[h.t]||'gear');release(b);goHome(h);fx('set',at3(b.x,b.z),h.t);return true}const st={towel:'towel',sheet:'sheet',pillow:'pillow',bulb:'bulb',water:'water',bread:'bread',egg:'egg',juice:'juice',mugE:'mug',bowlE:'bowl',fruit:'fruit',tomato:'tomato'}[h.t];if(st&&!/egg|water|juice/.test(st)){yield* bGo(b,'stock:'+st);if(yield* bBack(b,'stock:'+st,h))return true}if(h.t==='dsheet'||h.t==='utowel'){yield* bGo(b,'basket');yield* bAct(b,'basket');return true}if(h.t!=='tray'&&!KEEP.test(h.t)){const k='bin';if(/^(toast|fegg|fbacon|pancake|coffee|juice|salad|hmilk|cmilk|soup|egg|bacon|batter|veg|tomato|ctomato|fruit|bread)/.test(h.t)){yield* bGo(b,k);if(yield* bAct(b,k,3.2))return true}}const f=fwd({...b,pitch:0});putDown(b,b.x+f[0]*.5,FYat(b.x,b.z),b.z+f[2]*.5,0);return true}
function* bFetch(b,t){if(heldOf(b)?.t===t)return true;if(t==='tray'){yield* bStash(b);const q=trayOf(b);if(!q)return false;yield* bGo(b,'item:'+q.id);return yield* bAct(b,'item:'+q.id,3.2)}yield* bStash(b);const tool=Object.values(S.items).filter(i=>i.t===t&&!i.by&&i.at!=='guest').sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z))[0];if(tool){if(KEEP.test(t))b.src={id:tool.id,at:tool.at,x:tool.x,y:tool.y,z:tool.z,r:tool.r,room:tool.room};yield* bGo(b,'item:'+tool.id);return yield* bAct(b,'item:'+tool.id,3.2)}
 const s={towel:'towel',sheet:'sheet',pillow:'pillow',bag:'bag',bulb:'bulb',bread:'bread',egg:'egg',water:'water',juice:'juice',mugE:'mug',bacon:'bacon',batter:'batter',tomato:'tomato',fruit:'fruit',bowlE:'bowl'}[t];if(!s||!(S.stock[s]>0))return false;yield* bGo(b,'stock:'+s);if(/egg|water|juice|bacon/.test(s)&&!S.doors.fridge){S.doors.fridge=1;yield* wait(.4)}const r=yield* bAct(b,'stock:'+s,3.2);if(/egg|water|juice|bacon/.test(s))S.doors.fridge=0;return r}
function* botIdle(b){yield* bStash(b);const p=PICK([[-8.4,-2.2],[-12.9,-1.6],[-3.4,-3.3],[-6.2,1.2],[-1.0,-5.9]]);yield* walk(b.w,p[0],p[1],BSP);yield* wait(RR(3,7))}
function* bAim(b,g,dy){while(false)yield;b.aim=true}
const aimAt=(b,x,y,z)=>{b.aim=true;const dx=x-b.x,dy=y-(b.y+1.5),dz=z-b.z;b.yaw=Math.atan2(-dx,-dz);b.pitch=Math.atan2(dy,Math.hypot(dx,dz));b.w.yaw=b.yaw-PI};
function* botDo(b,t){try{const k=t.k;
 if(k==='desk'){const g=S.guests[S.queue[0]];if(!g)return;if(g.ph==='pay'){yield* bStash(b);yield* bGo(b,'desk');yield* bAct(b,'guest:'+g.id);return}yield* bGo(b,'desk');if(!g.talked){yield* bAct(b,'guest:'+g.id);yield* wait(.9)}if(g.ph!=='desk')return;const i=g.want!=null?g.want:RN.find(i=>S.rooms[i].st==='ready'&&!S.rooms[i].guest);if(i===undefined||S.rooms[i].st!=='ready')return;const key='key'+RNO(i);if(heldOf(b)?.id!==key){yield* bStash(b);yield* bGo(b,'item:'+key);if(!(yield* bAct(b,'item:'+key,3.2)))return}yield* bGo(b,'desk');yield* bAct(b,'guest:'+g.id);yield* wait(.5);if(b.held)yield* bStash(b);return}
 if(k.startsWith('calm')){const g=guestIn(+k.slice(4));if(!g)return;yield* bGo(b,'guest:'+g.id);yield* bAct(b,'guest:'+g.id);return}
 if(k.startsWith('req')){const i=+k.slice(3),g=guestIn(i);if(!g?.req)return;const q=g.req.k;if(q==='dirty'){yield* botMop(b,i);return}if(q==='noise'){yield* bGo(b,'noise:'+i);yield* bAct(b,'noise:'+i);return}const it={towel:'towel',pillow:'pillow',water:'water',bulb:'bulb',tv:'toolbox'}[q];if(!(yield* bFetch(b,it)))return;if(!g.req)return;const tgt=q==='bulb'||q==='tv'?q+':'+i:'guest:'+g.id;for(let n=0;n<3&&g.req;n++){yield* bGo(b,tgt);if(yield* bAct(b,tgt,3))break;yield* wait(1)}return}
 if(k.startsWith('lug')){const i=+k.slice(3);const it=Object.values(S.items).find(q=>q.t==='suitcase'&&q.d.room===i&&!q.d.own&&!q.d.done&&!q.by);if(!it)return;yield* bStash(b);yield* bGo(b,'item:'+it.id);if(yield* bAct(b,'item:'+it.id)){yield* bGo(b,'lug:'+i);yield* bAct(b,'lug:'+i)}return}
 if(k.startsWith('meal')){yield* botCook(b,+k.slice(4));return}
 if(k==='brk'){yield* bStash(b);yield* bGo(b,'breaker');yield* bAct(b,'breaker');return}
 if(k.startsWith('gh')){yield* botExor(b,k.slice(2));return}
 if(k.startsWith('clean')){const i=+k.slice(5);let last='',n=0;while(n++<16){yield* botClean(b,i);checkRoom(i);const td=roomTodo(i).join();if(!td)break;if(td===last&&n>2)break;if(td!==last)b.ct=0;last=td;if(hotTask(b))break}yield* bStash(b);return}
 }finally{b.use=false;b.torch=false;b.aim=false;b.work=false}}
function* botMop(b,i,max=9){if(!(yield* bFetch(b,'mop')))return;let n=0;while(S.rooms[i].stains.length&&n++<max){if(b.task?.startsWith('clean')&&hotTask(b))break;const s=S.rooms[i].stains[0];const p=aroundOf(s.x,s.z,1.0,b.w);yield* walk(b.w,p[0],p[1],BSP);let t=0;b.use=true;while(t<6&&S.rooms[i].stains.includes(s)){const dt=yield;t+=dt;const a=T*5.2,r=.1+.24*((t*.9)%1);const x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r;b.x=b.w.x;b.z=b.w.z;b.aim=true;const d=Math.hypot(x-b.x,z-b.z);b.yaw=Math.atan2(-(x-b.x),-(z-b.z));b.pitch=-Math.atan2(1.62,d);b.w.yaw=b.yaw-PI}b.use=false;b.aim=false}}
function* botClean(b,i){const r=S.rooms[i];const of=ty=>Object.values(S.items).find(q=>q.t===ty&&q.room===i&&!q.by);
 for(const n of Object.keys(r.fallen)){yield* bStash(b);yield* bGo(b,`furn:${i}/${n}`);yield* bAct(b,`furn:${i}/${n}`)}
 if(r.sheet==='dirty'){yield* bStash(b);yield* bGo(b,'bed:'+i);if(yield* bAct(b,'bed:'+i)){const u=of('utowel');if(u){yield* bGo(b,'item:'+u.id);yield* bAct(b,'item:'+u.id)}yield* bGo(b,'basket');yield* bAct(b,'basket')}return}
 if(r.sheet==='none'){if(yield* bFetch(b,'sheet')){yield* bGo(b,'bed:'+i);yield* bAct(b,'bed:'+i);yield* wait(1);yield* bAct(b,'bed:'+i)}return}
 if(!r.made&&!r.guest){yield* bStash(b);yield* bGo(b,'bed:'+i);yield* bAct(b,'bed:'+i);return}
 if(of('trash')||of('shard')){if(yield* bFetch(b,'bag')){let q,n=0;while((q=of('trash')||of('shard'))&&n++<12){yield* bGo(b,'item:'+q.id);if(!(yield* bAct(b,'item:'+q.id)))break}yield* bGo(b,'dump');yield* bAct(b,'dump')}return}
 if(of('utowel')){yield* bStash(b);const u=of('utowel');yield* bGo(b,'item:'+u.id);if(yield* bAct(b,'item:'+u.id)){yield* bGo(b,'basket');yield* bAct(b,'basket')}return}
 if(r.stains.length){yield* botMop(b,i);yield* bStash(b)}}
function* botCook(b,i){const g=guestIn(i);if(!g?.order)return;yield* clearOld(b);if(!g.order)return;const o=g.order;if(!(yield* bFetch(b,'tray')))return;const tr=heldOf(b);b.tr=tr.id;if(!tr.d.dirty&&hasFood(tr)&&Object.keys(tr.d.food).some(k=>!o.includes(k))){yield* bGo(b,'sink');yield* bAct(b,'sink')}if(tr.d.dirty){yield* bGo(b,'sink');yield* bAct(b,'sink');return}const sx=-4.85+((+b.id.slice(1))%2)*1.2;yield* walk(b.w,sx,-3.9,BSP);yield* turn(b.w,PI,.3);b.x=b.w.x;b.z=b.w.z;putDown(b,sx,FY+.925,-4.42,0);
 const onTray=function*(){yield* walk(b.w,sx,-3.9,BSP);b.x=b.w.x;b.z=b.w.z;return yield* bAct(b,'item:'+tr.id)};
 const step2=function*(k,far){const c=kArg(k);yield* bGo(b,k);return yield* bAct(b,k,far||2.9)};
 for(const k of [...o].sort((x,y)=>(x==='toast')-(y==='toast'))){if(!g.order)break;
  if(k==='toast'){if(!(yield* bFetch(b,'bread'))||!(yield* step2('toaster')))continue;let w=0;while(w<14&&!S.cook.toast.some(q=>q.t>=TOAST[0]))w+=yield;if(yield* bAct(b,'toaster'))yield* onTray()}
  else if(PAN[k]){if(!(yield* bFetch(b,PAN[k].it)))continue;const n=S.cook.pan[0]?1:0;if(!(yield* step2('pan:'+n)))continue;let w=0;while(S.cook.pan[n]&&panSt(S.cook.pan[n])!=='done'&&w<24){if(panSt(S.cook.pan[n])==='flip')yield* bAct(b,'pan:'+n);w+=yield}if(yield* bAct(b,'pan:'+n))yield* onTray()}
  else if(k==='juice'){if(yield* bFetch(b,'juice'))yield* onTray()}
  else if(k==='coffee'){if((yield* bFetch(b,'mugE'))&&(yield* step2('coffee'))){let w=0;while(S.cook.coffee&&S.cook.coffee.t<4.2&&w<14)w+=yield;yield* bAct(b,'coffee');yield* onTray()}}
  else if(k==='milk'){if(!(yield* bFetch(b,'mugE')))continue;yield* bGo(b,'fridge');S.doors.fridge=1;yield* wait(.6);yield* bAct(b,'stock:milk',3.2);S.doors.fridge=0;if(!(yield* step2('mw')))continue;{let w=0;while(S.cook.mw&&S.cook.mw.t<5.2&&w<14)w+=yield}yield* bAct(b,'mw');yield* onTray()}
  else if(k==='fruit'){if((yield* bFetch(b,'fruit'))&&(yield* step2('chop')))yield* onTray()}
  else if(k==='soup'){if(!S.cook.pot){if(!(yield* bFetch(b,'tomato'))||!(yield* step2('chop'))||!(yield* step2('pot')))continue}if(!(yield* bFetch(b,'bowlE')))continue;yield* bGo(b,'pot');let w=0;while(S.cook.pot&&S.cook.pot.t<8.2&&w<14)w+=yield;if(yield* bAct(b,'pot'))yield* onTray()}}
 if(tr.by)return;if(!g.order||o.every(k=>!tr.d.food?.[k])){yield* clearTray(b,tr);return}yield* walk(b.w,sx,-3.9,BSP);b.x=b.w.x;b.z=b.w.z;if(!(yield* bAct(b,'item:'+tr.id)))return;for(let n=0;n<2&&g.order;n++){yield* bGo(b,'guest:'+g.id);if(yield* bAct(b,'guest:'+g.id,3))break;yield* wait(1)}if(b.held)yield* bStash(b)}
function* botExor(b,id){let g=S.ghosts[id];if(!g)return;const tool={polter:'device',obake:'device',spark:'device',shadow:'glight',slime:'salt'}[g.k];if(!(yield* bFetch(b,tool)))return;let lim=0,cool=false,fl=0,tk=null;const rng=g.k==='slime'?1.8:g.k==='shadow'?4.4:2.6;if(g.k==='polter')yield* wait(.6);
 while((g=S.ghosts[id])&&g.st!=='bye'&&lim<80){if(b.down>T){b.use=false;b.torch=false;lim+=yield;continue}const d=Math.hypot(g.x-b.w.x,g.z-b.w.z);const y=g.k==='shadow'?g.y+1.15:g.k==='slime'?g.y+.3:g.y;b.x=b.w.x;b.z=b.w.z;b.y=b.w.y;if(d>rng+1.4||blocked(b.x,b.y+1.5,b.z,g.x,y,g.z,.3)){b.use=false;b.aim=false;const p=aroundOf(g.x,g.z,rng*.85,b.w);const w=walk(b.w,p[0],p[1],{sp:3.8});let tt=0;while(tt<1.2){const dt=yield;tt+=dt;lim+=dt;if(w.next(dt).done)break}continue}
  aimAt(b,g.x,y,g.z);if(b.heat>.82)cool=true;if(b.heat<.25)cool=false;let use=!cool;if(g.cs==='tell'){if(tk!==g.ct&&!b._c){b._c=CHANCE(.72)?1:2}if(b._c===1&&g.ct<.35)use=g.ct<.26&&!cool;}else b._c=0;b.use=use;if(g.k==='obake'){fl-=.05;b.torch=fl>0&&fl<.25;if(g.cs!=='stun'&&fl<-1.2)fl=.25;if(g.cs!=='stun')b.use=false}{/* 当てているのに効いていないとき(扉の枠などが邪魔)は、近くへ立ち位置を変える */const dt=yield;lim+=dt;if(b.use){if(!(g.hp>=b.h0-.05)){b.h0=g.hp;b.nu=0}else b.nu=(b.nu||0)+dt}if(b.nu>4){b.nu=0;b.use=false;b.aim=false;const p=aroundOf(g.x,g.z,rng*.5,b.w);yield* walk(b.w,p[0],p[1],{sp:3.8})}}}
 b.use=false;b.aim=false;b.torch=false;b._c=0;yield* wait(.3);yield* bStash(b)}

/* ============================================================
   91 SAVE — 途中の状態をまるごと保存して、そこから再開する(4つの建物で共通)
   S(客・部屋・持ち物・料理・霊・設備)をそのまま書き出す。客は「いまの段階」から動きを作り直す。
   その日に起きる出来事は、同じ乱数の種でもう一度作り、残りだけを使う
   ============================================================ */
/* 6人それぞれ違う服にする */
function lookFree(){for(let i=0;i<6;i++)if(!actors.some(a=>a.look%6===i))return i;return actors.length%6}
const SAVE=(()=>{
const VER=1,EV=20;let pend=null,plan=null,last=0,lastAt=0,busy=false,bad=false;
const has=f=>{try{return f()}catch(e){return undefined}};
const plain=(k,v)=>k==='co'||typeof v==='function'?undefined:typeof v==='number'&&!Number.isFinite(v)?null:v;
const copy=o=>JSON.parse(JSON.stringify(o,plain));
/* ---- その日の出来事 ---- */
const seeded=(seed,fn)=>{const o=Math.random;let a=seed>>>0;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};try{return fn()}finally{Math.random=o}};
const plan0=planDay;
planDay=function(){if(pend)return replay(pend.plan);const pre=copy({...S,items:0,guests:0,ghosts:0,reviews:0,today:0,sum:0});plan={seed:Math.random()*4294967296>>>0,pre,crew:actors.map(a=>a.kind)};seeded(plan.seed,plan0);PLAN.ev.forEach((e,i)=>e.i=i);plan.n=PLAN.ev.length};
function replay(p){const keep={};for(const k in S)keep[k]=S[k];plan={seed:p.seed,pre:p.pre,crew:p.crew,n:p.n};const ac=actors.splice(0);
 try{for(const k in p.pre)if(!/^(items|guests|ghosts|reviews|today|sum)$/.test(k))S[k]=structuredClone(p.pre[k]);S.guests={};for(const kind of p.crew)actors.push({kind,x:0,y:0,z:0});seeded(p.seed,plan0)}finally{actors.length=0;actors.push(...ac);for(const k in S)if(!(k in keep))delete S[k];Object.assign(S,keep)}
 PLAN.ev.forEach((e,i)=>e.i=i);if(PLAN.ev.length===p.n){const M=new Map(p.ev.map(q=>[q.i,q]));PLAN.ev=PLAN.ev.filter(e=>M.has(e.i));for(const e of PLAN.ev)Object.assign(e,M.get(e.i))}else PLAN.ev=PLAN.ev.filter(e=>e.h>pend.S.h);PLAN.ev.sort((a,b)=>a.h-b.h)}
/* ---- 書き出し ---- */
const liftOf=()=>{const o={},L=has(()=>LF),M=has(()=>LS_.s);const p=q=>Object.fromEntries(Object.entries(q).filter(([k,v])=>v===null||/^(number|string|boolean)$/.test(typeof v)||Array.isArray(v)&&k==='calls'));if(L)o.a=p(L);if(M)o.b=p(M);return o};
function snap(){return{v:VER,S:copy(S),T,plan:{...plan,ev:PLAN.ev.map(e=>copy(e))},lift:liftOf(),me:{x:pl.x,y:pl.y,z:pl.z,yaw:pl.yaw,pitch:pl.pitch,torch:torchOn},ac:actors.map(a=>({id:a.id,kind:a.kind,x:a.x,y:a.y,z:a.z,yaw:a.yaw,held:a.held||null,held2:a.held2||null,cart:a.cart||0,hp:a.hp??100,heat:a.heat||0,w:a.w?{x:a.w.x,y:a.w.y,z:a.w.z,yaw:a.w.yaw}:0})),at:Date.now()}}
const save0=saveGame;
saveGame=function(){if(NET.role==='client'||!isHost())return false;
 /* 読み込みの途中で所持金だけが加わったとき:残りの状態は前のまま守る */
 if(pend){try{localStorage.setItem(SAVEKEY,JSON.stringify({...sv,money:S.money,snap:{...pend,S:{...pend.S,money:S.money}}}))}catch(e){}return true}
 save0();if(!started||!plan)return true;let t='';
 try{t=localStorage.getItem(SAVEKEY);const d=JSON.parse(t);d.snap=snap();localStorage.setItem(SAVEKEY,JSON.stringify(d));last=T;lastAt=Date.now();bad=false;show();return true}
 catch(e){console.error('save',e);if(!bad){bad=true;toast('セーブできませんでした。ブラウザの保存容量を確かめてください','bad')}return false}};
/* ---- 客を「いまの段階」から動かし直す ---- */
/* 階段の途中で保存された人は、道順を見失わないよう、上りなら自分の部屋の入口、下りならフロントの列から始める */
const offFloor=y=>y>.45&&!(has(()=>FYS)||[FY]).some(f=>Math.abs(f-y)<.09)&&!!has(()=>FYS);
const offStair=g=>{if(!offFloor(g.y)||g.sp0||g.inw||g.spk||g.away)return;const up=g.room>=0&&!/^(out|pay|leave|meal|queue|desk|drive)$/.test(g.ph);if(up){g.x=L(g,has(()=>DV)??3.48);g.z=-12.1;g.y=GY(g);if(g.ph==='stay')g.inr=1}else{const q=QS.at(-1);g.x=q[0];g.z=q[1];g.y=FA;g.inr=0}};
function* idle(g,f){let dt=0;while(f(dt)&&!g.panic)dt=yield}
function* resume(g){const ph=g.ph,am=S.h>27.5,has_=n=>typeof n==='function';g.lv=0;delete g.lt;offStair(g);
 if(ph==='drive'){if(!g.hid)g.rz=1;yield* life(g,{});return}
 if(ph==='queue'||ph==='desk'){g.rz=1;yield* life(g,{});return}
 if(ph==='toroom'){g.rz=2;yield* life(g,{});return}
 if(ph==='leave'){yield* leave(g);return}
 if(ph==='out'||ph==='pay'){const r=S.rooms[g.room];if(r?.guest===g.id){r.guest=null;makeDirty(g.room,g)}if(g.paid){S.queue=S.queue.filter(q=>q!==g.id);yield* leave(g)}else yield* payOut(g);return}
 if(ph==='panic'){if(!g.calmed||g.flee){yield* panic(g);if(!S.guests[g.id]||g.flee)return}else{g.panic=0;g.scared=0;g.wait_=0;g.fear=Math.min(g.fear,30);if(S.h>g.bedAt)g.bedAt=Math.min(g.upAt-.5,S.h+.4)}g.ph='stay'}
 /* 水の中・温泉・ゲレンデ */
 if(g.drown&&S.ghosts[g.drown]&&has_(has(()=>drowning)))yield* drowning(g);else{g.drown=0;if(g.inw||g.spk)yield* poolOut(g)}
 if(g.tw){g.tw=0;if(S.spa)S.spa.used++;else if(S.lin)S.lin.w++}
 if(g.gr&&g.away){g.x=0;g.z=-51.4;g.y=hgt_(0,-51.4);g.sp0=null;yield* skiEnd(g)}else if(g.rent||g.gr)yield* skiGo(g);
 /* 売店の会計・飲み物を待っている */
 if(g.buy){yield* idle(g,dt=>g.buy&&(g.bt+=dt)<44&&S.h<g.outAt);if(g.buy){g.buy=0;if(!g.panic){say(g,'お店の方、いないのかな……。');g.sat.serve-=.15}}}
 if(g.req&&/^(trop|cider)$/.test(g.req.k)){yield* idle(g,()=>g.req&&g.req.t<90);if(g.req&&!g.panic)g.req=null;yield* standUp(g)}
 /* 食事の途中 */
 const it=S.items[g.trayId]||Object.values(S.items).find(i=>i.at==='table:'+g.seat&&i.d.food);
 if(g.trf){g.trf=null;g.ph='stay';yield* standUp(g)}
 else if(g.ask||g.order){if(has_(has(()=>eatWait)))yield* eatWait(g);else if(ph!=='meal'){/* 部屋での食事 */g.rz=1;yield* roomServe(g);g.rz=0}else{g.rz=1;yield* await_(g,!am);yield* standUp(g);if(g.ph==='meal'){if(am)g.ate=1;g.ph='stay'}}}
 else if(g.an==='eat'){yield* wait(4);if(it&&!it.by&&it.d.food)it.d={dirty:1,mug:it.d.food.coffee||it.d.food.milk?1:0,bowl:it.d.food.soup?1:0};if(am)g.ate=1;yield* standUp(g);g.seat=null;g.ph='stay'}
 else if(ph==='meal'){yield* standUp(g);g.ph='stay'}
 if(has_(has(()=>eatWait))&&!g.inr&&!g.panic){/* モーテル:自分の部屋へ戻る */yield* standUp(g);g.seat=null;yield* walk(g,L(g,.75),-.95);if(!g.panic){g.inr=1;S.rooms[g.room].lit=1}}
 if(g.mim&&has_(has(()=>mimLife)))yield* mimLife(g);else yield* stay(g)}
/* ---- 読み込み ---- */
const begin0=begin;
begin=function(o={}){const s=o.cont&&o.role!=='client'&&sv?.snap;if(!s||s.v!==VER||!s.S||!s.plan)return begin0(o);
 pend=s;try{begin0(o);load(s)}catch(e){console.error('load',e);toast('途中の状態を読み込めなかったため、朝の状態から始めます','bad')}finally{pend=null}lastAt=s.at||0;show()};
function load(s){const add=S.money-(sv.money||0),dex=S.dex,tot=S.total;T=Math.max(T,s.T||0);
 for(const k of['items','guests','ghosts','cars'])for(const i in S[k])delete S[k][i];const n=structuredClone(s.S);for(const k in n)if(/^(items|guests|ghosts|cars)$/.test(k))Object.assign(S[k],n[k]);else S[k]=n[k];
 // 以前の定位置を保存したデータでも、持ち出していない物は新しい棚に揃える。
 for(const it of Object.values(S.items)){
  const p=HOME[it.id];if(!p||it.by||it.at!=='home')continue;
  Object.assign(it,{x:p[0],y:p[1],z:p[2],r:p[3]||0});
 }
 for(const it of Object.values(S.items))if(it.at==='home'&&(it.t==='tray'||it.t==='platter'))settleStack(it);
 /* 部屋が増える前の記録でも読めるよう、足りない部屋と鍵を補う */if(has(()=>RN))while(S.rooms.length<RN.length){const i=S.rooms.length;S.rooms.push(newRoom());const k='key'+RNO(i);if(HOME[k]&&!S.items[k]){S.items[k]={id:k,t:'key',by:null,at:null,room:null,d:{n:RNO(i)}};goHome(S.items[k])}}
 S.money+=Math.max(0,add);for(const k in dex)S.dex[k]=typeof dex[k]==='number'?Math.max(dex[k],+S.dex[k]||0):S.dex[k]||dex[k];for(const k in tot)if(typeof tot[k]==='number')S.total[k]=Math.max(tot[k],S.total[k]||0);lastSum=S.sum?.sn??null;S.claims={};
 {const L=has(()=>LF),M=has(()=>LS_.s);if(L&&s.lift?.a)for(const k in s.lift.a)L[k]=s.lift.a[k];if(M&&s.lift?.b)for(const k in s.lift.b)M[k]=s.lift.b[k]}
 /* 自分とBOTは元の場所・持ち物のまま。いない人が持っていた物は、その場に置く */
 const my=s.ac.find(a=>a.kind==='local');for(const q of s.ac){const a=q===my?ME:q.kind==='bot'?actorOf(q.id):null,c=q.cart&&(S.carts?S.carts[q.cart-1]:S.cart);
  if(a){a.held=S.items[q.held]?q.held:null;a.held2=S.items[q.held2]?q.held2:null;a.hp=q.hp;a.heat=q.heat;if(a===ME){a.cart=q.cart&&c?q.cart:a.cart;if(c)c.by=ME.id}else{if(c)c.by=null;if(q.w&&!offFloor(q.w.y)){Object.assign(a.w,q.w);Object.assign(a,{x:q.w.x,y:q.w.y,z:q.w.z})}}for(const i of[a.held,a.held2])if(i)S.items[i].by=a.id}
  else{if(c)c.by=null;for(const i of[q.held,q.held2]){const it=S.items[i];if(!it)continue;it.by=null;if(HOME[it.id])goHome(it);else Object.assign(it,{x:q.x,y:q.y,z:q.z,at:null,room:null})}}}
 for(const it of Object.values(S.items))if(it.by&&!(actorOf(it.by)?.held===it.id||actorOf(it.by)?.held2===it.id))it.by=null;
 Object.assign(pl,{x:s.me.x,y:s.me.y,z:s.me.z,yaw:s.me.yaw,pitch:s.me.pitch,vx:0,vz:0,cy:null});if('vy'in pl)pl.vy=0;Object.assign(ME,{x:pl.x,y:pl.y,z:pl.z,yaw:pl.yaw});torchOn=!!s.me.torch;
 for(const id in S.guests){const g=S.guests[id];if(g.ph==='leave'&&g.hid||g.ph==='leave'&&!g.k&&g.k!==0){delete S.guests[id];delete S.cars[id];continue}if(g.room>=0&&g.key&&g.ph!=='leave'&&!['out','pay'].includes(g.ph)&&S.rooms[g.room])S.rooms[g.room].guest=id;if(g.ph==='drive'&&g.hid&&S.cars[id])S.cars[id].v=9;g.co=resume(g)}
 S.queue=S.queue.filter(id=>S.guests[id]);for(const r of S.rooms)if(r.guest&&!S.guests[r.guest]){r.guest=null;if(r.st==='occupied')r.st='dirty'}
 for(const id in S.ghosts){const g=S.ghosts[id];if(g.k==='doppel'&&!g.rv)g.co=dopLife(g)}
 for(const k in tutSeen)delete tutSeen[k];if(S.day>1||S.h>17)for(const k of['start','clean','lug','req','desk'])tutSeen[k]=1;setHour(hourOf());toast(`DAY ${S.day}　${clock(S.h)} の続きから`,'good')}
const clock=h=>{const m=Math.floor(h%24*60);return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
/* ---- いつ保存するか:20秒ごと、画面を離れるとき、ポーズしたとき、ボタンを押したとき ---- */
const step0=simTick;simTick=function(dt){step0(dt);if(started&&!pend&&T-last>EV&&!window.__W?.busy)saveGame()};
const flush=()=>{if(started&&!pend&&mode==='play'&&!window.__W?.busy&&T-last>1)saveGame()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live())flush()});addEventListener('pagehide',()=>flush());
/* 建物を移ったあとに、前の建物の後片付けから呼ばれないようにする */const live=()=>pb.isConnected;
/* ---- ポーズ画面とタイトル ---- */
const pb=document.createElement('button'),ps=document.createElement('p');pb.id='saveB';pb.type='button';pb.textContent='ここまでをセーブ';ps.id='saveT';ps.style.cssText='font-size:14px;color:var(--teal);margin:6px 0 0';
function show(){const c=NET.role==='client';pb.hidden=c;const d=new Date(lastAt),z=n=>String(n).padStart(2,'0');ps.textContent=c?'セーブはホストの端末に残ります。':lastAt?`最後のセーブ　${z(d.getHours())}:${z(d.getMinutes())}（DAY ${S.day}　${clock(S.h)}）`:'まだセーブしていません。'}
{const r=$('resume');r.after(pb);r.parentElement.after(ps);pb.onclick=()=>{if(saveGame()){show();pb.textContent='セーブしました';setTimeout(()=>pb.textContent='ここまでをセーブ',1500)}}}
{const f=openPause;openPause=function(){f();flush();show()}}
$('quit').addEventListener('click',()=>flush(),true);
{const f=menu;menu=function(){f();const s=sv?.snap?.S;if(s&&sv.snap.v===VER){const n=Object.values(s.guests||{}).filter(g=>g.ph!=='leave').length;$('cont').textContent=`続きから（DAY ${s.day}　${clock(s.h)}・$${sv.money}${n?`・お客様${n}組`:''}）`}};if(sv)menu()}
/* セーブがあるのに「営業を始める」を押したら、消えることを一度確かめる */
{const b=$('start'),f=b.onclick,t0=b.textContent;let ask=-1e9;b.onclick=e=>{if(sv&&!started&&performance.now()-ask>6000){ask=performance.now();b.textContent='最初から始める（いまのセーブは消えます）';setTimeout(()=>{if(!started)b.textContent=t0},6000);return}return f(e)}}
return{snap,resume,flush,get last(){return lastAt}}})();
if(window.__test)Object.assign(window.__test,{save:SAVE,saveGame:()=>saveGame(),begin:o=>begin(o),planDay:()=>planDay(),leaveTo:n=>leaveTo(n),openPause:()=>openPause()});

/* ============================================================
   15 WORK — 操作対象と仕事のルール
   プレイヤー・友達・BOT はすべて同じ doAct / toolTick を通る
   ============================================================ */
const IA=[];const ia=(k,...o)=>{o=o.filter(Boolean);if(!o.length){console.warn('no object for',k);return null}const e={k,o:o.length===1?o[0]:o};IA.push(e);return e};
const _nc={};const N=n=>_nc[n]||(_nc[n]=root.getObjectByName(ALIAS[n]||n)||root.getObjectByName(n)),N_=N;
const actors=[];const actorOf=id=>actors.find(a=>a.id===id);
const mkActor=(id,kind,name,look=0)=>({id,kind,name,look,x:0,y:FA,z:0,yaw:0,pitch:0,sp:0,held:null,held2:null,use:false,torch:false,cart:0,work:false});
const heldOf=a=>a.held?S.items[a.held]:null;
const isHost=()=>NET.role!=='client';
/* 大きい物は両手で1つだけ。小さな物は左右に1つずつ */
const BIG=/^(suitcase|mop|vacuum|tray|linen|platter|net|ring|logs|coal|gear|shovel|blower|brush|crate)$/,other=a=>a.held2?S.items[a.held2]:null;
const swapH=a=>{const h=a.held;a.held=a.held2;a.held2=h},normH=a=>{if(!a.held&&a.held2){a.held=a.held2;a.held2=null}};
const canFree=a=>a.held&&!a.held2&&!a.cart&&S.items[a.held]&&!BIG.test(S.items[a.held].t);
const fx=(n,pos,arg)=>{noiseAt(n,pos);if(NET.rec)NET.pred.push([n,arg,T]),NET.pred.length>40&&NET.pred.shift();fxPlay(n,pos,arg);NET.fx(n,pos,arg)};
const note=(t,kind)=>fx('!note',null,[t,kind||'']);
const at3=(x,z,y=FA+1)=>[+x.toFixed(2),+y.toFixed(2),+z.toFixed(2)];
const atA=a=>[+a.x.toFixed(2),+((a.y||0)+1).toFixed(2),+a.z.toFixed(2)];
const money=(n,p,why)=>{S.money+=n;{const c=S.today.c??={},k=why==='room'||why==='food'||why==='tip'||why==='ski'||why==='spa'||why==='bar'?why:n>0?'etc':'loss';c[k]=(c[k]||0)+n}if(n>0){S.today.inc+=n;fx(why==='tip'?'tip':'cash',p||null);fx('!cash',null,[n,why||''])}else{S.today.out-=n;fx('!cash',null,[n,why||''])}};
const rate=(k,v,w=.16)=>{S.rate[k]=clamp(lerp(S.rate[k],v,w),1,5)};
const need=t=>({why:t});
/* ---------- 持つ・置く ---------- */
function take(a,it){if(!it||it.by||a.held||a.cart)return false;const stack=it.at==='home'&&(it.t==='tray'||it.t==='platter');it.by=a.id;it.at=null;if(stack)settleStack(it);a.held=it.id;const t=it.t;fx('take',atA(a),t);return true}
function give(a,t,d){const it=spawn(t,a.x,a.y+1,a.z,d||{});return take(a,it)?it:null}
function consume(a){const it=heldOf(a);if(it)delete S.items[it.id];a.held=null}
function release(a){const it=heldOf(a);a.held=null;if(it)it.by=null;return it}
/* 置く場所に別の物があれば、同じ面のすぐ横の空いた所へずらす。半径は物の大きさから決める */
const IRAD={};const iRad=t=>IRAD[t]??=(()=>{if(/^(mop|vacuum)$/.test(t))return .16;try{const s=new THREE.Box3().setFromObject(IT[t].mk({n:1,k:0})).getSize(new THREE.Vector3());return clamp(Math.max(s.x,s.z)*.5,.03,.34)}catch(e){return .1}})();
const _pv3=new THREE.Vector3(),_qA=new THREE.Vector3(),_qB=new THREE.Vector3(),_qC=new THREE.Vector3();
/* まわりの面を一度だけ集める。F=同じ高さの上向きの面(置ける所) O=その上に出ている物(よける所) */
function around(x,y,z){const W=1.15,F=[],O=underTables(x,y,z,W);root.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.fx||m.userData.batch||m.name==='HitBox'||!m.visible)return;
  // ホストの視界から外れた階でも、他のプレイヤーが使う台の面は調べる。
  for(let o=m;o&&o!==root;o=o.parent)if(o.userData.hide)return;
  const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=_b3.copy(g.boundingBox).applyMatrix4(m.matrixWorld);if(bb.min.x>x+W||bb.max.x<x-W||bb.min.z>z+W||bb.max.z<z-W||bb.min.y>y+.3||bb.max.y<y-.03)return;
  const p=g.attributes.position,ix=g.index,n=(ix||p).count;for(let i=0;i<n;i+=3){const a=_qA.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(m.matrixWorld),b=_qB.fromBufferAttribute(p,ix?ix.getX(i+1):i+1).applyMatrix4(m.matrixWorld),c=_qC.fromBufferAttribute(p,ix?ix.getX(i+2):i+2).applyMatrix4(m.matrixWorld);
   const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z),y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y);if(x0>x+W||x1<x-W||z0>z+W||z1<z-W||y0>y+.25||y1<y-.02)continue;if(y1<y+.02){if(y1-y0<.012)F.push([a.x,a.z,b.x,b.z,c.x,c.z,y1])}else if(y1>y+.028)O.push([x0,x1,z0,z1])}});return{F,O}}
const inTri=(t,u,v)=>{const s=(a,b,c,d)=>(u-c)*(b-d)-(a-c)*(v-d),p=s(t[0],t[1],t[2],t[3]),q=s(t[2],t[3],t[4],t[5]),r=s(t[4],t[5],t[0],t[1]);return Math.abs(p+q+r)>1e-10&&!((p<-1e-9||q<-1e-9||r<-1e-9)&&(p>1e-9||q>1e-9||r>1e-9))};
function freeSpot(it,x,y,z,a){const R0=it.t==='key'?.105:iRad(it.t),L=Object.values(S.items).filter(q=>q!==it&&!q.by&&Math.abs(q.y-y)<.22&&Math.hypot(q.x-x,q.z-z)<1.6),hit=(u,v)=>L.some(q=>Math.hypot(q.x-u,q.z-v)<R0+(q.t==='key'?.105:iRad(q.t))+.012);
 const{F,O}=around(x,y,z),on=(u,v)=>F.some(t=>inTri(t,u,v)),bump=(u,v,r)=>O.some(b=>Math.hypot(Math.max(b[0]-u,0,u-b[1]),Math.max(b[2]-v,0,v-b[3]))<r),ok=(u,v,k)=>{const r=R0*k;return!hit(u,v)&&!bump(u,v,r)&&on(u,v)&&on(u+r,v)&&on(u-r,v)&&on(u,v+r)&&on(u,v-r)&&!blocked(a.x,a.y+1.2,a.z,u,y+.12,v,.02)};
 if(it.t==='tray'){const s=traySpot(x,y,z,a,L,O);if(s!==undefined)return s}
 for(const k of[.96,.8]){if(ok(x,z,k))return supportedSpot(F,x,y,z,R0);for(let r=.04;r<=.9;r+=.05)for(let i=0,n=Math.ceil(6+r*18);i<n;i++){const t=i/n*2*PI,u=x+Math.cos(t)*r,v=z+Math.sin(t)*r;if(Math.hypot(u-a.x,v-a.z)<2.6&&ok(u,v,k))return supportedSpot(F,u,y,v,R0)}}return null}
function putDown(a,x,y,z,r,manual=false){const it=heldOf(a);if(!it)return;const d=Math.hypot(x-a.x,z-a.z);let bad=!isFinite(x+y+z)||d>2.7||Math.abs(y-a.y)>2.3||blocked(a.x,a.y+1.2,a.z,x,y+.12,z,.02);if(!bad)for(const c of near_(x,z))if((c.tag==='wall'||c.tag==='party')&&x>c.x0-.02&&x<c.x1+.02&&z>c.z0-.02&&z<c.z1+.02&&y<c.y1&&y>=c.y0-.1)bad=true;
 if(bad&&manual)return cannotPlace(a);if(bad){x=a.x;z=a.z;y=FYat(a.x,a.z,a.y)}{const spot=freeSpot(it,x,y,z,a);if(spot){[x,z,y]=spot;r=spot[3]??r}else if(manual)return cannotPlace(a)}release(a);normH(a);const rm=roomAt(x,z,y);Object.assign(it,{x:+x.toFixed(3),y:+y.toFixed(3),z:+z.toFixed(3),r:+(r||0).toFixed(2),at:null,room:rm>=0?rm:null});fx('set',at3(x,z,y),it.t);if(it.t==='suitcase')suitcasePut(it,a)}

/* ---------- 料理 ---------- */
const DISH={toast:{n:'トースト',it:'toast',c:'main',p:5},egg:{n:'目玉焼き',it:'fegg',c:'main',p:7},bacon:{n:'ベーコン',it:'fbacon',c:'main',p:8},cake:{n:'パンケーキ',it:'pancake',c:'main',p:10},salad:{n:'サラダ',it:'salad',c:'side',p:7},coffee:{n:'コーヒー',it:'coffee',c:'drink',p:5},juice:{n:'ジュース',it:'juice',c:'drink',p:5}};
const FK={};for(const k in DISH)FK[DISH[k].it]=k;
const MENU=()=>Object.keys(DISH).filter(k=>!DISH[k].hid&&(S.day>1||!/^(cake|saus|burger|ice)$/.test(k)));
/* 焼き加減の時刻 [焼けた, こんがり, 焼きすぎ寸前, 焦げ] */
const COOK={toast:[4,6,10,14],egg:[4,6.5,11,16],bacon:[4,6.5,10.5,15],side:[3,4.5,8.5,12.5]};
const qOf=(t,w)=>t<w[0]?0:t<w[1]?1:t<w[2]?2:t<w[3]?1:3;
const PAN={egg:{it:'egg',out:'fegg',e:'卵を割り入れる'},bacon:{it:'bacon',out:'fbacon',e:'ベーコンを焼く'},cake:{it:'batter',out:'pancake',e:'生地を流す'}},PANOF={egg:'egg',bacon:'bacon',batter:'cake'};
const panQ=c=>{if(c.k!=='cake')return qOf(c.t,COOK[c.k]);if(c.f==null)return qOf(c.t,COOK.side)===3?3:0;const q=qOf(c.t-c.f,COOK.side);return c.fq===3||q===3?3:Math.min(c.fq,q)};
const pans=()=>[2,3,4,4][UP('stove')],slots_=()=>slotsOven();
const cookK=()=>(UP('stove')>2?1.25:1)*(S.chef?1.35:1);
const STLAB={towel:'タオル',sheet:'清潔なシーツ',pillow:'枕',bag:'ゴミ袋',bulb:'電球',bread:'食パン',logs:'薪',coal:'石炭',egg:'卵',water:'水',juice:'ジュース',mug:'カップ',bacon:'ベーコン',batter:'パンケーキの生地',veg:'野菜'};
const STIT={mug:'mugE'},sb=t=>t.replace(/[23]$/,''),FRI=/^(egg|water|juice|bacon|veg|ham|saus|patty|fruit|beef|cheese|milk)$/,FRZ=/^(potato|ice|crois|dough)$/,shutOf=t=>FRI.test(t)&&!S.doors.fridge||FRZ.test(t)&&!S.doors.freezer;
const cartFree=c=>{for(let i=0;i<8;i++)if(!Object.values(S.items).some(q=>q.at===`c${c}:${i}`))return i;return-1};
const CARTOK=/^(sheet|towel|pillow|mop|vacuum|bag|bulb|toolbox|water|salt|detector|device|glight|robe|amen|seal|heater|trap|radio)$/;
const FURN=i=>FURNL[i]??=(LUX(i)?['Chair_1','Chair_2','TrashCan']:['Chair_Desk','TrashCan']).filter(n=>root.getObjectByName(RID(i)+'_'+n));const FURNL=[];const CHOPP=[-22.9,1.3,-21.75];
const ACT={
 item:{p(a,id){const it=S.items[id];if(!it||it.by)return null;const h=heldOf(a);if(a.cart)return null;
   if(it.t==='trash'||it.t==='shard')return h?.t==='bag'?(h.d.n>=10?need('ゴミ袋がいっぱい'):{e:'ゴミを入れる',m:'ゴミを入れる'}):h?null:need('ゴミ袋が必要');
   if(!h)return{e:itLab(it)+'を取る'};if(it.t==='tray'&&!it.d.dirty&&FK[h.t]&&!it.d.food?.[FK[h.t]])return{e:'皿に盛る'};
   if((it.t==='utowel'||it.t==='dsheet')&&h.t==='dsheet'&&(h.d.tw||0)<4)return{e:'まとめて持つ'};if(it.t==='utowel'&&h.t==='utowel')return{e:'まとめて持つ'};return null},
  e(a,id){const it=S.items[id],h=heldOf(a);if(it.t==='trash'||it.t==='shard'){h.d={n:(h.d.n||0)+1};delete S.items[id];fx('bag',at3(it.x,it.z,it.y));checkRoom(it.room);return}
   if(!h)return take(a,it);if(it.t==='tray'){it.d={...it.d,food:{...(it.d.food||{}),[FK[h.t]]:(h.d.q??2)+1}};consume(a);fx('dish',at3(it.x,it.z,it.y));return}
   if(h.t==='utowel'){h.t='dsheet';h.d={tw:1,only:1}}h.d={...h.d,tw:(h.d.tw||0)+1,only:h.d.only&&it.t==='utowel'?1:0};const rm=it.room;delete S.items[id];fx('cloth',atA(a));checkRoom(rm)}},
 stock:{p(a,t){const h=heldOf(a),b=sb(t);if(a.cart)return null;if(h){if(shutOf(t))return null;if(h.t===(STIT[b]||b)&&!(b==='bag'&&h.d.n))return{e:STLAB[b]+'を戻す'};if(h.t==='linen'&&(b==='sheet'||b==='towel'))return{e:'棚に補充する'};return null}
   if(shutOf(t))return null;return S.stock[t]>0?{e:STLAB[b]+'を取る'}:need(STLAB[b]+'の在庫なし'+(t==='towel'||t==='sheet'?'（2階・3階のリネン庫も確認）':''))},
  e(a,t){const h=heldOf(a),b=sb(t),c=CAP();if(h){if(h.t==='linen'){const s2=/[23]$/.test(t)?t.at(-1):'';S.stock['sheet'+s2]=Math.min(c['sheet'+s2],S.stock['sheet'+s2]+h.d.s);S.stock['towel'+s2]=Math.min(c['towel'+s2],S.stock['towel'+s2]+h.d.w)}else S.stock[t]++;consume(a);fx('set',atA(a),h.t);return}S.stock[t]--;give(a,STIT[b]||b)}},
 board:{p(a){const h=heldOf(a);return h?.t==='key'?{e:'鍵を掛ける'}:null},e(a){const h=release(a);goHome(h);fx('key',atA(a))}},
 door:{p(a,k){const d=doorOf(k);return a.cart?null:{e:d.label+(S.doors[k]?'を閉める':'を開ける')}},e(a,k){S.doors[k]=S.doors[k]?0:1}},
 fridge:{p(){return{e:S.doors.fridge?'冷蔵庫を閉める':'冷蔵庫を開ける'}},e(){S.doors.fridge=S.doors.fridge?0:1}},
 bed:{p(a,i){i=+i;const r=S.rooms[i],h=heldOf(a),g=r.guest&&S.guests[r.guest];if(a.cart||(g&&(g.an==='lie'||g.an==='sit')&&g.inr))return null;
   if(r.sheet==='dirty')return h?(h.t==='sheet'?need('先に汚れたシーツを外す'):null):{e:'汚れたシーツを外す',hold:.5};if(r.sheet==='none')return h?.t==='sheet'?{e:'シーツを敷く',hold:.35}:h?null:need('清潔なシーツが必要');
   if(!r.made)return h?need('両手を空けてベッドを整える'):{e:'枕と掛け布団を整える',hold:.8};return null},
  e(a,i){i=+i;const r=S.rooms[i],p=bedPos(i);if(r.sheet==='dirty'){r.sheet='none';r.made=false;give(a,'dsheet');fx('cloth',p)}else if(r.sheet==='none'){consume(a);r.sheet='clean';r.made=false;fx('sheet',p)}else{r.made=true;fx('bed',p);fx('ok',p);checkRoom(i)}}},
 rack:{p(a,i){const r=S.rooms[i],h=heldOf(a);if(r.tw||r.guest)return null;return h?.t==='towel'?{e:'新しいタオルを掛ける',hold:.3}:need('新しいタオルが必要')},e(a,i){S.rooms[i].tw=1;consume(a);fx('cloth',atA(a));checkRoom(+i)}},
 furn:{p(a,k){const [i,n]=k.split('/'),f=S.rooms[+i].fallen[n];if(!f)return null;const h=heldOf(a);if(f===2)return h?.t==='toolbox'?{e:'壊れた家具を修理する',hold:1.5}:need('壊れている。修理工具が必要（2階の清掃用具室）');return h?need('両手を空けて元に戻す'):{e:'家具を元に戻す',hold:.45}},e(a,k){const [i,n]=k.split('/');if(S.rooms[+i].fallen[n]===2)fx('fix',atA(a));delete S.rooms[+i].fallen[n];fx('furnup',atA(a));checkRoom(+i)}},
 basket:{p(a){const h=heldOf(a);if(a.cart){const c=S.carts[a.cart-1];return c&&(c.s||c.w)?{e:'カートの使用済みリネンを出す'}:null}return h&&(h.t==='dsheet'||h.t==='utowel')?{e:'使用済みリネンを入れる'}:null},e(a){if(a.cart){const c=S.carts[a.cart-1];S.lin.s+=c.s;S.lin.w+=c.w;c.s=c.w=0;fx('cloth',atA(a));return}const h=heldOf(a);if(h.t==='dsheet'&&!h.d.only)S.lin.s+=1;S.lin.w+=h.t==='utowel'?1:(h.d.tw||0);consume(a);fx('cloth',atA(a))}},
 washer:{p(a,n){const h=heldOf(a),w=S.wsh[n];if(a.cart)return null;if(w.done)return h?null:{e:'洗い上がりを取る'};if(w.t>0)return need(S.power?'洗濯中':'停電で止まっている');return S.lin.s||S.lin.w?{e:'洗濯機を回す'}:null},e(a,n){const w=S.wsh[n];if(w.done){give(a,'linen',{s:w.s,w:w.w});S.wsh[n]={s:0,w:0};return}const s=Math.min(4,S.lin.s),t=Math.min(6,S.lin.w);S.lin.s-=s;S.lin.w-=t;S.wsh[n]={t:WTIME(),s,w:t};fx('washer',at3(...WSHP(n)))}},
 dump:{p(a){const h=heldOf(a);return h?.t==='bag'&&h.d.n?{e:'ゴミを捨てる',hold:.3}:null},e(a){consume(a);S.stock.bag=Math.min(CAP().bag,S.stock.bag+1);fx('dump',atA(a));money(3,atA(a),'tip')}},
 toaster:{p(a){const c=S.cook.toast,cap=slots_(),h=heldOf(a);if(h)return h.t==='bread'?(c.length<cap?{e:'パンを入れる'}:need('トースターがいっぱい')):null;if(!c.length)return null;const q=Math.max(...c.map(z=>z.t));return{e:`トーストを出す（${QN[qOf(q,COOK.toast)]}）`}},e(a){const c=S.cook.toast,h=heldOf(a);if(h){consume(a);c.push({t:0});fx('lever',TSTP)}else{const i=c.reduce((m,q,i)=>q.t>c[m].t?i:m,0),q=c.splice(i,1)[0];give(a,'toast',{q:qOf(q.t,COOK.toast)})}}},
 pan:{p(a,n){n=+n;const c=S.cook.pan[n],h=heldOf(a);if(n>=pans())return null;if(h)return PANOF[h.t]?(c?null:{e:PAN[PANOF[h.t]].e}):null;if(!c)return null;if(c.k==='cake'&&c.f==null&&qOf(c.t,COOK.side)<3)return qOf(c.t,COOK.side)===0?need('ふつふつと泡が出たら裏返す'):{e:'ひっくり返す'};return{e:`${DISH[c.k].n}を取り出す（${QN[panQ(c)]}）`}},
  e(a,n){const h=heldOf(a),p=panPos(n);if(h){const k=PANOF[h.t];consume(a);S.cook.pan[n]={t:0,k,f:null};fx(k==='egg'?'crack':'sizzle',p)}else{const c=S.cook.pan[n];if(c.k==='cake'&&c.f==null&&qOf(c.t,COOK.side)<3){c.fq=qOf(c.t,COOK.side);c.f=c.t;fx('flip',p);return}S.cook.pan[n]=null;const q=panQ(c);give(a,PAN[c.k].out,{q});if(q===2)fx('tip',p)}}},
 chop:{p(a){return heldOf(a)?.t==='veg'?{e:'野菜を切ってサラダにする',hold:1}:null},e(a){consume(a);give(a,'salad',{q:2});fx('chop',CHOPP)}},
 coffee:{p(a,n){const c=S.cook.coffee[n],h=heldOf(a);if(h)return h.t==='mugE'&&!c?{e:'カップをセットする'}:null;return c?(c.t>=4?{e:'コーヒーを取る'}:need(S.power?'抽出しています':'停電で止まっている')):null},e(a,n){if(heldOf(a)){consume(a);S.cook.coffee[n]={t:0};fx('coffee',COFP[n])}else{S.cook.coffee[n]=null;give(a,'coffee',{q:2})}}},
 ret:{p(a){const h=heldOf(a);return h?.t==='tray'&&h.d.dirty?{e:'食器を返却口に置く'}:null},e(a){const h=release(a);const n=Object.values(S.items).filter(q=>q.at==='ret').length;Object.assign(h,{x:-9.42,y:FA+.92+n*.035,z:-22.12,r:PI/2,at:'ret',room:null,wt:0});fx('dish',atA(a))}},
 sink:{p(a){const h=heldOf(a);if(h)return h.t==='tray'&&(h.d.dirty||Object.keys(h.d.food||{}).length)?{e:h.d.dirty?'食器を洗う':'料理を片付ける',hold:.8}:null;const n=Object.values(S.items).filter(q=>q.at==='ret').length;return n?{e:`返却された食器をまとめて洗う（${n}）`,hold:1.6}:null},e(a){const h=heldOf(a);const w=t=>{cupsBack(t);t.cl=0;goHome(t)};if(h){release(a);w(h)}else for(const q of Object.values(S.items))if(q.at==='ret')w(q);fx('water',SNKP);fx('dish',SNKP)}},
 bin:{p(a){const h=heldOf(a);return h&&(FK[h.t]||['bread','egg','bacon','batter','veg','ham'].includes(h.t))?{e:'捨てる'}:null},e(a){const h=heldOf(a);if(h.t==='coffee')S.stock.mug=Math.min(CAP().mug,S.stock.mug+1);consume(a);fx('bag',atA(a))}},
 lug:{p(a,i){const h=heldOf(a);return h?.t==='suitcase'&&h.d.room===+i?{e:'荷物置き場に置く'}:null},e(a,i){i=+i;putDown(a,RXL(i,LGV(i)),RY(i),LGZ,0)}},
 bulb:{p(a,i){const r=S.rooms[i];if(r.bulb)return null;return heldOf(a)?.t==='bulb'?{e:'電球を交換する',hold:1}:need('新しい電球が必要（地下の設備管理室）')},e(a,i){i=+i;S.rooms[i].bulb=true;consume(a);fx('bulb',atA(a));solve(i,'bulb',a)}},
 tv:{p(a,i){const r=S.rooms[i];if(!r.tvok)return heldOf(a)?.t==='toolbox'?{e:'テレビを修理する',hold:1.4}:need('修理工具が必要（2階の清掃用具室）');return a.cart?null:{e:'テレビを'+(r.tv?'消す':'つける')}},e(a,i){i=+i;const r=S.rooms[i];if(!r.tvok){r.tvok=true;r.tv=1;fx('fix',atA(a));solve(i,'tv',a)}else{r.tv=r.tv?0:1;fx('tvon',atA(a))}}},
 ac:{p(a,i){return S.rooms[i].ac?{e:'室温を調整する',hold:.8}:null},e(a,i){S.rooms[i].ac=0;fx('switch',atA(a));fx('steam',atA(a));solve(+i,'temp',a)}},
 sw:{p(a,i){return{e:'部屋の照明を'+(S.rooms[i].lit?'消す':'つける')}},e(a,i){const r=S.rooms[i];r.lit=r.lit?0:1;fx('switch',atA(a))}},
 bsw:{p(a,i){return{e:'浴室の照明を'+(S.rooms[i].bl?'消す':'つける')}},e(a,i){const r=S.rooms[i];r.bl=r.bl?0:1;fx('switch',atA(a))}},
 noise:{p(a,i){const g=guestIn(+i);return g?.req?.k==='noise'?{e:'物音を調べる',hold:.8}:null},e(a,i){investigate(+i,a)}},
 breaker:{p(a){if(S.power)return null;return Object.values(S.ghosts).some(g=>g.k==='spark'&&g.st!=='bye')?need('霊が居座っていて触れない'):{e:'ブレーカーを上げる',hold:.7}},e(a){S.power=true;fx('breaker',atA(a));fx('powerup',atA(a));note('電気が復旧した','good');rate('equip',4.6,.08)}},
 phone:{p(){return S.phone?{e:'電話に出る'}:null},e(a){const p=S.phone;S.phone=null;fx('phoneup',atA(a));const g=S.guests[p.g];if(g){g.sat.serve+=.25;note(`${RNO(g.room)}号室：${p.msg}`)}else if(p.msg)note(`${p.no}号室：${p.msg}`)}},
 guest:{p:(a,id)=>guestPrompt(S.guests[id],a),e:(a,id)=>guestExec(S.guests[id],a)},
 dop:{p:(a,id)=>dopPrompt(S.ghosts[id],a),e:(a,id)=>dopExec(S.ghosts[id],a)},
 cart:{p(a,n){const c=S.carts[n];if(!c||a.cart)return null;const h=heldOf(a);if(h){if(h.t==='dsheet'||h.t==='utowel')return c.s+c.w<16?{e:'カートの袋に入れる'}:need('カートの袋がいっぱい');return CARTOK.test(h.t)?(cartFree(n)>=0?{e:'カートに載せる'}:need('カートがいっぱい')):null}return c.by?null:{e:'カートを押す'}},
  e(a,n){n=+n;const c=S.carts[n],h=heldOf(a);if(h){if(h.t==='dsheet'||h.t==='utowel'){if(h.t==='dsheet'&&!h.d.only)c.s++;c.w+=h.t==='utowel'?1:(h.d.tw||0);const rm=h.room;consume(a);fx('cloth',atA(a));return}const q=cartFree(n);release(a);h.at=`c${n}:${q}`;h.room=null;fx('set',atA(a),h.t)}else{c.by=a.id;a.cart=n+1;fx('pick',atA(a))}}},
 vend:{p(a){return heldOf(a)||a.cart?null:S.money>=1?{e:'水を買う（$1）'}:null},e(a){S.money--;give(a,'water');fx('vend',atA(a))}},
 lostbox:{p(a){return heldOf(a)?.t==='lost'?{e:'忘れ物として預かる'}:null},e(a){consume(a);fx('ok',atA(a));money(5,atA(a),'tip');rate('serve',4.6,.05);note('忘れ物を保管した。後日、持ち主からお礼が届く','good')}},
 pc:{p(a){return a.kind==='bot'?null:{e:'ホテル管理用パソコンを使う'}},e(a){a.kind==='local'?openShop():NET.fxTo(a.id,'!shop')}},
 ledger:{p(a){return a.kind==='bot'?null:{e:'宿泊台帳を見る'}},e(a){const t=ledgerText();a.kind==='local'?window.__read(...t):NET.fxTo(a.id,'!read',null,t)}},
 cctv:{p(){return UP('cctv')?{e:'監視カメラを切り替える'}:need('監視カメラは未契約（パソコンで購入）')},e(a){fx('!cctv');fx('switch',atA(a))}},
};
const kArg=k=>{const i=k.indexOf(':');return i<0?[k,'']:[k.slice(0,i),k.slice(i+1)]};
/* 右手→左手→空いた手 の順に、できることを探す(md: 0右手 1左手 2空いた手) */
const FREE=/^(item|stock|toaster|pan|coffee|bed|ice|cs|top|pz)$/,SAME=/^(bread|egg|bacon|mug|veg|batter|saus|patty|potato|fruit|beef|cheese|milk|dough|crois|apple|roots|poti|mush|salami)$/;
const promptOf=(a,k)=>{const [t,g]=kArg(k),A=ACT[t];if(!A)return null;const p=A.p(a,g)||null;
 const free=()=>{if(!FREE.test(t)||!S.items[a.held])return null;const h=a.held;a.held=null;const q=A.p(a,g);a.held=h;if(!q?.e)return null;if(t==='item'&&BIG.test(S.items[g].t))return null;if(t==='bed'&&S.rooms[+g].sheet!=='dirty')return null;return q};
 if(canFree(a)&&t==='stock'&&SAME.test(g)){const q=free();if(q)return{...q,md:2}}if(p?.e)return p;
 if(a.held2){swapH(a);const q=A.p(a,g);swapH(a);if(q?.e)return{...q,md:1};if(!p&&/^(item|stock)$/.test(t)&&free())return need('両手がふさがっている')}
 else if(canFree(a)){const q=free();if(q)return{...q,md:2}}return p};
const iaPos=(k,a)=>{let b=null,bd=1e9;for(const e of IA){if(e.k!==k)continue;for(const o of Array.isArray(e.o)?e.o:[e.o]){const p=o.getWorldPosition(new THREE.Vector3()),d=a?Math.hypot(p.x-a.x,(p.y-(a.y||0)-1.1)*1.5,p.z-a.z):0;if(d<bd){bd=d;b=p}if(!a)return p}}return b};
/* ホスト側の実行口。距離・階・条件をここで必ず確認する */
function doAct(a,k,far=3.1){const drw=k.startsWith('guest:')&&S.guests[k.slice(6)]?.drown;if(drw)far=7.5;const p=promptOf(a,k);if(!p||!p.e)return false;const [t,g]=kArg(k);let w=t==='item'?S.items[g]:t==='guest'?S.guests[g]:t==='dop'?S.ghosts[g]:t==='cart'?S.carts[g]:null;if(!w)w=iaPos(k,a);if(!w||Math.hypot(w.x-a.x,w.z-a.z)>far||!drw&&w.y<a.y-1.1||w.y>a.y+3.05)return false;if(t==='item'&&blocked(a.x,a.y+1.5,a.z,w.x,w.y+.03,w.z,.025))return false;if(p.md===1){swapH(a);ACT[t].e(a,g);if(a.held)swapH(a)}else if(p.md===2){const h=a.held;a.held=null;ACT[t].e(a,g);if(a.held)a.held2=h;else a.held=h}else ACT[t].e(a,g);normH(a);a.didAct=T;return true}
function dropCart(a){if(a.cart){const c=S.carts[a.cart-1];a.cart=0;if(c)c.by=null;fx('put',atA(a))}}

/* ---------- 道具(左クリック長押し) ---------- */
const fwd=a=>{const c=Math.cos(a.pitch);return[-Math.sin(a.yaw)*c,Math.sin(a.pitch),-Math.cos(a.yaw)*c]};
function aimFloor(a,max=1.9){const f=fwd(a),h=1.62;let d=f[1]<-.05?h/-f[1]*Math.hypot(f[0],f[2]):max;d=clamp(d,.1,max);const l=Math.hypot(f[0],f[2])||1;return[a.x+f[0]/l*d,a.z+f[2]/l*d]}
const cone=(a,x,y,z)=>{const f=fwd(a),dx=x-a.x,dy=y-(a.y+1.5),dz=z-a.z,d=Math.hypot(dx,dy,dz)||1;return{d,a:Math.acos(clamp((dx*f[0]+dy*f[1]+dz*f[2])/d,-1,1))}};
function toolTick(a,dt){const it=heldOf(a);if(!a.use||!it)return;const t=it.t;
 if(t==='mop'||t==='vacuum'){const [x,z]=aimFloor(a);if(blocked(a.x,a.y+1,a.z,x,a.y+.15,z,.3))return;const i=roomAt(x,z,a.y);const rad=t==='vacuum'?.38*[1,1.35,1.7,2.1][UP('vacuum')]:.32;let n=0;if(i>=0){n=wipe(S.rooms[i],x,z,rad,t==='vacuum'?['crumb','dust',...(UP('vacuum')>1?['mud']:[])]:null);if(n){a.wiped=(a.wiped||0)+n;if(!S.rooms[i].stains.length){fx('ok',at3(x,z,a.y));if(S.rooms[i].st!=='dirty'&&guestIn(i)?.req?.k!=='dirty')fx('!done',null,[`${RNO(i)}号室　床がきれいになった`,'']);solve(i,'dirty',a)}checkRoom(i)}}if(t==='mop'&&(a.sq=(a.sq||0)-dt)<=0){a.sq=.5;fx('squeak',at3(x,z,a.y+.2))}}
 else if(t==='bag'&&(it.d.n||0)<10){const [x,z]=aimFloor(a);for(const q of Object.values(S.items))if((q.t==='trash'||q.t==='shard')&&!q.by&&sameF(q,a)&&Math.hypot(q.x-x,q.z-z)<.7&&Math.hypot(q.x-a.x,q.z-a.z)<2.2&&!blocked(a.x,a.y+1.2,a.z,q.x,q.y+.1,q.z)){it.d={n:(it.d.n||0)+1};delete S.items[q.id];fx('bag',at3(q.x,q.z,q.y));checkRoom(q.room)}}
 else exorTick(a,it,dt)}

/* ---------- 客室の完成判定・使用後の状態 ---------- */
const bedV=i=>7.22;
const bedZ=i=>TYPE(i)==='twin'?-14.24:LUX(i)?-14.42:-14.72;
const bedPos=i=>at3(RXL(i,bedV(i)),bedZ(i),RY(i)+.8);
function checkRoom(i){if(i==null||i<0)return;const r=S.rooms[i];if(r.st!=='dirty'||r.guest||roomTodo(i).length)return;r.st='ready';r.lit=0;r.bl=0;r.tv=0;S.doors['b'+i]=0;fx('!shine',null,i);fx('!done',null,[`${RNO(i)}号室　清掃完了`,'お客様を案内できます']);rate('clean',5,.09)}
/* 泊まり方によって汚れ方が変わる */
function makeDirty(i,g){const r=S.rooms[i],u=g?.used||{};r.st='dirty';r.guest=null;r.lit=1;r.tv=0;r.bl=1;if(u.bed!==0){r.sheet='dirty';r.made=false}else r.made=false;
 const spot=()=>{for(let k=0;k<40;k++){const v=RR(.8,7.8),x=RXL(i,v),z=RR(-17.0,-11.7),b=RP(i);if(v<b.bx+.3&&z>b.bz[0]-.3&&z<b.bz[1]+.3)continue;if(nFree(x,z,RY(i)))return[x,z]}return[RXL(i,4.6),-13.6]};const bsp=()=>{const g=RP(i).grime;for(let k=0;k<30;k++){const x=RXL(i,RR(...g[0])),z=RR(...g[1]);if(nFree(x,z,RY(i)))return[x,z]}return[RXL(i,(g[0][0]+g[0][1])/2),(g[1][0]+g[1][1])/2]};
 const mess=(g?.per==='glut'?2:1),n=RI(S.day===1?0:1,mess+(CHANCE(.3)?1:0));const kinds=['crumb','dust','spill','mud'];
 if(CHANCE(.22)){for(let k=0;k<2;k++)r.stains.push(mkStain('mud',RXL(i,DV+.1+RR(-.15,.15)),-12.0-k*.62))}
 for(let k=0;k<n;k++){const [x,z]=spot();r.stains.push(mkStain(PICK(kinds),x,z))}
 if(u.bath){r.tw=0;if(CHANCE(.7-.2*UP('bath')))r.stains.push(mkStain('grime',...bsp()));for(let k=0,m=1;k<m;k++){const [x,z]=bsp();spawn('utowel',x,RY(i),z,{},{room:i,r:RR(0,6)})}}
 for(let k=0,m=RI(1,mess);k<m;k++){const [x,z]=spot();spawn('trash',x,RY(i),z,{k:RI(0,3)},{room:i,r:RR(0,6)})}
 if(CHANCE(.25))r.fallen[FURN(i)[0]]=1}

/* ---------- 調理・洗濯の進行 ---------- */
const COFP=[[-25.5,1.4,-17.75],[-9.45,1.45,-19.35]],TSTP=[-21.6,1.35,-18.3],SNKP=[-19.45,1.2,-23.3],WSHP=n=>[-16.7+n,-17.2,FG+1];
const PANP=[[-22.9,-24.31],[-22.51,-24.31],[-23.29,-24.31],[-22.9,-24.64]];const panPos=n=>[PANP[n][0],FA+1,PANP[n][1]];
function cookTick(dt){const c=S.cook,P=S.power,K=dt*cookK();const snd=(b,q,p,n)=>{if(b===q)return;if(q===2)fx('pop',p);if(q===3){fx('burn',p);note(n+'が焦げた！','bad')}};
 for(const q of c.toast){const b=qOf(q.t,COOK.toast);if(P)q.t+=K;snd(b,qOf(q.t,COOK.toast),TSTP,'トースト')}
 c.pan.forEach((q,n)=>{if(!q)return;const w=q.k==='cake'?COOK.side:COOK[q.k],t0=q.f==null?q.t:q.t-q.f,b=qOf(t0,w);q.t+=K;const s=qOf(q.f==null?q.t:q.t-q.f,w);if(q.k==='cake'&&q.f==null){if(b===0&&s===1)fx('ping',panPos(n));if(b!==3&&s===3){fx('burn',panPos(n));note('パンケーキが焦げた！','bad')}}else snd(b,s,panPos(n),DISH[q.k].n)});
 c.coffee.forEach((q,n)=>{if(!q)return;const b=q.t;if(P)q.t+=dt;if(b<4&&q.t>=4)fx('ping',COFP[n])});
 S.wsh.forEach((w,n)=>{if(w.t>0){if(P)w.t-=dt;if(w.t<=0){w.t=0;w.done=1;fx('ping',at3(...WSHP(n)))}}});
 /* 食器洗浄機:返却された食器を自動で洗う */if(UP('dish')&&P)for(const q of Object.values(S.items))if(q.at==='ret'&&(q.wt=(q.wt||0)+dt)>[0,9,4,1.5][UP('dish')]){cupsBack(q);q.cl=0;goHome(q);fx('dish',[-19.5,1.2,-21.9])}}

/* ---------- 設備の購入(各3段階) ---------- */
const SHOP=[
 {k:'bed',n:'高級ベッド',c:[260,520,900],d:'宿泊料と満足度が上がる',l:['ヘッドボードと厚い羽毛','ベルベットの背もたれ','金装飾のロイヤル仕様']},
 {k:'sofa',n:'高級ソファ',c:[180,360,640],d:'ロビーで待つ客が機嫌を損ねにくい',l:['上質な革に張り替え','深緑の革と金の鋲','真紅の王室仕様']},
 {k:'wall',n:'高級壁紙',c:[200,420,760],d:'設備の評価が上がる',l:['客室に縁飾り','廊下とロビーも一新','金の縁取り']},
 {k:'carpet',n:'高級カーペット',c:[200,400,720],d:'清潔さの評価が下がりにくい',l:['廊下に金の縁','客室も深い色に','王室の赤']},
 {k:'washer',n:'高性能洗濯機',c:[160,320,560],d:'洗濯時間を短縮（16秒→11・7・4秒）',l:['ステンレス','大型ドラム','業務用']},
 {k:'vacuum',n:'高性能掃除機',c:[120,260,480],d:'吸い取れる範囲が広がる。2段階目から泥も取れる',l:['吸引力アップ','広幅ノズル','静音プロ仕様']},
 {k:'fridge',n:'大型冷蔵庫',c:[180,360,600],d:'しまえる食材が増える',l:['1.6倍','2.3倍','3倍']},
 {k:'stove',n:'高性能コンロ',c:[240,460,820],d:'フライパンが3つ、4つに増える',l:['フライパン3つ','フライパン4つ・トースト4枚','火力アップ']},
 {k:'dish',n:'食器洗浄機',c:[180,340,600],d:'返却口に置いた食器を自動で洗う',l:['9秒','4秒','1.5秒']},
 {k:'cctv',n:'監視カメラ',c:[220,420,700],d:'フロントのモニターで廊下の異変を確認できる',l:['映像','霊を赤い枠で表示','出現を知らせる']},
 {k:'gen',n:'非常用発電機',c:[300,560,900],d:'停電しても灯りが戻る',l:['廊下とロビー','厨房と裏方も','全館すぐに復旧']},
 {k:'glight',n:'強力な除霊ライト',c:[260,520,880],d:'除霊が速くなり、過熱しにくい',l:['1.3倍','1.6倍','2倍']},
 {k:'det',n:'高性能霊探知機',c:[200,400,700],d:'探知範囲が広がる。前兆も見つけやすい',l:['18m','25m','全館']}];
const upSum=()=>SHOP.reduce((n,s)=>n+UP(s.k),0);
function buy(a,k){const s=SHOP.find(q=>q.k===k);if(!s)return false;const l=UP(k);if(l>=3||S.money<s.c[l])return false;S.money-=s.c[l];S.today.out+=s.c[l];S.upg[k]=l+1;if(k==='fridge'){const c=CAP();for(const q of['egg','bacon','batter','veg','ham','juice','water','bread'])S.stock[q]=c[q]}if(/bed|wall|sofa/.test(k))rate('equip',5,.14);if(k==='carpet')rate('clean',5,.1);if(/cctv|gen|glight|det/.test(k))rate('safe',5,.08);fx('cash',atA(a));fx('!done',null,[`${s.n}　レベル${l+1}`,s.l[l]]);saveGame();return true}
/* 宿泊台帳:ここに載っていない「宿泊客」は、客ではない */
function ledgerText(){const L=RNS.map(i=>{const r=S.rooms[i],g=guestIn(i);return `${RNO(i)}　`+(g?`${g.name}　${PERS[g.per].n}`:r.st==='dirty'?'（清掃待ち）':'空室')});return[`宿泊台帳　DAY ${S.day}`,L.join('\n')+'\n\n同じ顔の人物を二度見かけたら、台帳の部屋番号と、手に持った鍵を確かめること。']}

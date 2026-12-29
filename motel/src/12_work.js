/* ============================================================
   12 WORK — 操作対象と仕事のルール
   プレイヤー・友達・BOT はすべて同じ doAct / toolTick を通る。
   ============================================================ */
const IA=[];                    // {k:'種類:引数', o:Object3D|配列}
const ia=(k,...o)=>{const e={k,o:o.length===1?o[0]:o};if(!o[0])console.warn('no object for',k);IA.push(e);return e};
const _nc={};const N=n=>_nc[n]||(_nc[n]=root.getObjectByName(n));
const actors=[];                // {id,kind,name,x,y,z,yaw,pitch,held,use,torch,cart,work}
const actorOf=id=>actors.find(a=>a.id===id);
const mkActor=(id,kind,name,look=0)=>({id,kind,name,look,x:0,y:FY,z:0,yaw:0,pitch:0,sp:0,held:null,held2:null,use:false,torch:false,cart:false,work:false});
const heldOf=a=>a.held?S.items[a.held]:null;
const isHost=()=>NET.role!=='client';
/* 右手(held・使う手)と左手(held2)。大きい物は両手でひとつだけ */
const BIG=/^(suitcase|mop|vacuum|tray|linen)$/,other=a=>a.held2?S.items[a.held2]:null;
const swapH=a=>{const h=a.held;a.held=a.held2;a.held2=h},normH=a=>{if(!a.held&&a.held2){a.held=a.held2;a.held2=null}};
const canFree=a=>a.held&&!a.held2&&!a.cart&&S.items[a.held]&&!BIG.test(S.items[a.held].t);
/* 音・通知。ホストで起きたことは全員に届く */
const fx=(n,pos,arg)=>{if(NET.rec)NET.pred.push([n,arg,T]),NET.pred.length>40&&NET.pred.shift();fxPlay(n,pos,arg);NET.fx(n,pos,arg)};
const note=(t,kind)=>fx('!note',null,[t,kind||'']);
const at3=(x,z,y=1)=>[+x.toFixed(2),y,+z.toFixed(2)];
const money=(n,x,z,why)=>{S.money+=n;if(n>0){S.today.inc+=n;fx(why==='tip'?'tip':'cash',at3(x,z));fx('!cash',null,[n,why||''])}};
const rate=(k,v,w=.16)=>{S.rate[k]=clamp(lerp(S.rate[k],v,w),1,5)};

/* ---------- 持つ・置く ---------- */
function take(a,it){if(!it||it.by||a.held||a.cart)return false;const stack=it.at==='home'&&(it.t==='tray'||it.t==='platter');it.by=a.id;it.at=null;if(stack)settleStack(it);a.held=it.id;const t=it.t;fx('take',at3(a.x,a.z),t);claimBy(a,it);return true}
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
function putDown(a,x,y,z,r,manual=false){const it=heldOf(a);if(!it)return;const d=Math.hypot(x-a.x,z-a.z);let bad=!isFinite(x+y+z)||d>2.7||y<-.1||y>2.2||blocked(a.x,a.y+1.2,a.z,x,y+.12,z,.02);if(!bad)for(const c of colliders)if((c.tag==='wall'||c.tag==='party')&&x>c.x0-.02&&x<c.x1+.02&&z>c.z0-.02&&z<c.z1+.02&&y<c.y1&&y>=c.y0-.1)bad=true;
 if(bad&&manual)return cannotPlace(a);if(bad){x=a.x;z=a.z;y=groundAt(a.x,a.z,a.y)}
 {const spot=freeSpot(it,x,y,z,a);if(spot){[x,z,y]=spot;r=spot[3]??r}else if(manual)return cannotPlace(a)}
 release(a);normH(a);Object.assign(it,{x:+x.toFixed(3),y:+y.toFixed(3),z:+z.toFixed(3),r:+(r||0).toFixed(2),at:null,room:roomAt(x,z)>=0?roomAt(x,z):null});fx('set',at3(x,z,y),it.t);
 if(it.t==='suitcase')suitcasePut(it,a)}

/* ---------- 仕事の種類ごとの表示(p)と実行(e) ---------- */
/* メニュー。c=分類 d=解禁日 */
const DISH={toast:{n:'トースト',c:'main',d:1},egg:{n:'目玉焼き',c:'main',d:1},coffee:{n:'コーヒー',c:'drink',d:1},juice:{n:'ジュース',c:'drink',d:1},bacon:{n:'ベーコン',c:'main',d:2},milk:{n:'ホットミルク',c:'drink',d:2},cake:{n:'パンケーキ',c:'main',d:3},fruit:{n:'カットフルーツ',c:'side',d:3},soup:{n:'トマトスープ',c:'side',d:4}};
const MENU=()=>Object.keys(DISH).filter(k=>DISH[k].d<=S.day);
const FOOD={toast:'トースト',fegg:'目玉焼き',coffee:'コーヒー',juice:'ジュース',fbacon:'ベーコン',pancake:'パンケーキ',hmilk:'ホットミルク',cfruit:'カットフルーツ',soup:'トマトスープ'}, FK={toast:'toast',fegg:'egg',coffee:'coffee',juice:'juice',fbacon:'bacon',pancake:'cake',hmilk:'milk',cfruit:'fruit',soup:'soup'};
const TOAST=[5,14];              // 焼き上がり・焦げ
const PAN={egg:{it:'egg',out:'fegg',d:6,b:16,e:'卵を割り入れる',n:'目玉焼き'},bacon:{it:'bacon',out:'fbacon',d:4.5,b:12,e:'ベーコンを焼く',n:'ベーコン'},cake:{it:'batter',out:'pancake',e:'生地を流す',n:'パンケーキ'}};
const PANOF={egg:'egg',bacon:'bacon',batter:'cake'};
const panSt=c=>c.k==='cake'?(c.f?(c.t-c.f<2.8?'raw':c.t-c.f<11?'done':'burnt'):c.t<3.2?'raw':c.t<10?'flip':'burnt'):c.t<PAN[c.k].d?'raw':c.t<PAN[c.k].b?'done':'burnt';
const STLAB={towel:'タオル',sheet:'清潔なシーツ',pillow:'枕',bag:'ゴミ袋',bulb:'電球',bread:'食パン',egg:'卵',water:'水',juice:'オレンジジュース',mug:'カップ',bacon:'生ベーコン',milk:'牛乳',batter:'パンケーキの生地',tomato:'トマト',fruit:'果物',bowl:'スープ皿'};
const STIT={mug:'mugE',bowl:'bowlE'};
const need=t=>({why:t});
const ACT={
 item:{p(a,id){const it=S.items[id];if(!it||it.by)return null;const h=heldOf(a);if(a.cart)return null;
   if(it.t==='trash'||it.t==='shard')return h?.t==='bag'?(h.d.n>=10?need('ゴミ袋がいっぱい'):{e:'ゴミを入れる',m:'ゴミを入れる'}):h?null:need('ゴミ袋が必要');
   if(!h)return{e:itLab(it)+'を取る'};
   if(it.t==='tray'&&!it.d.dirty&&FOOD[h.t]&&!it.d.food?.[FK[h.t]])return{e:'トレーに載せる'};
   if((it.t==='utowel'||it.t==='dsheet')&&h.t==='dsheet'&&(h.d.tw||0)<4)return{e:'まとめて持つ'};
   if(it.t==='utowel'&&h.t==='utowel')return{e:'まとめて持つ'};return null},
  e(a,id){const it=S.items[id],h=heldOf(a);if(it.t==='trash'||it.t==='shard'){h.d={n:(h.d.n||0)+1};delete S.items[id];fx('bag',at3(it.x,it.z,.3));checkRoom(it.room);return}
   if(!h)return take(a,it);if(it.t==='tray'){it.d={...it.d,food:{...(it.d.food||{}),[FK[h.t]]:h.d.b?2:1}};consume(a);fx('dish',at3(it.x,it.z));return}
   if(h.t==='utowel'){h.t='dsheet';h.d={tw:1,only:1}}h.d={...h.d,tw:(h.d.tw||0)+(it.t==='dsheet'?1:1)};const rm=it.room;delete S.items[id];fx('cloth',at3(a.x,a.z));checkRoom(rm)}},
 stock:{p(a,t){const h=heldOf(a);if(a.cart)return null;if(h){if(t==='milk')return S.doors.fridge&&h.t==='mugE'?(S.stock.milk>0?{e:'カップに牛乳を注ぐ'}:need('牛乳の在庫なし')):null;if(h.t===(STIT[t]||t)&&!(t==='bag'&&h.d.n))return{e:STLAB[t]+'を戻す'};if(h.t==='linen'&&(t==='sheet'||t==='towel'))return{e:'棚に補充する'};return null}
   if((t==='egg'||t==='water'||t==='juice'||t==='bacon'||t==='milk')&&!S.doors.fridge)return null;if(t==='milk')return need('先にカップを持ってくる');return S.stock[t]>0?{e:STLAB[t]+'を取る'}:need(STLAB[t]+'の在庫なし')},
  e(a,t){const h=heldOf(a);if(h){if(t==='milk'){S.stock.milk--;consume(a);give(a,'cmilk');fx('pour',at3(a.x,a.z));return}if(h.t==='linen'){S.stock.sheet=Math.min(8,S.stock.sheet+h.d.s);S.stock.towel=Math.min(12,S.stock.towel+h.d.w)}else S.stock[t]++;consume(a);fx('set',at3(a.x,a.z),h.t);return}S.stock[t]--;give(a,STIT[t]||t)}},
 board:{p(a){const h=heldOf(a);return h?.t==='key'?{e:'鍵を掛ける'}:null},e(a){const h=release(a);goHome(h);fx('key',at3(a.x,a.z))}},
 door:{p(a,k){const d=doorOf(k);return a.cart?null:{e:d.label+(S.doors[k]?'を閉める':'を開ける')}},e(a,k){S.doors[k]=S.doors[k]?0:1}},
 fridge:{p(){return{e:S.doors.fridge?'冷蔵庫を閉める':'冷蔵庫を開ける'}},e(){S.doors.fridge=S.doors.fridge?0:1}},
 bed:{p(a,i){i=+i;const r=S.rooms[i],h=heldOf(a),g=r.guest&&S.guests[r.guest];if(a.cart||(g&&(g.an==='lie'||g.an==='sit')&&g.inr))return null;
   if(r.sheet==='dirty')return h?(h.t==='sheet'?need('先に汚れたシーツを外す'):null):{e:'汚れたシーツを外す',hold:0.48};
   if(r.sheet==='none')return h?.t==='sheet'?{e:'シーツを敷く',hold:0.3}:h?null:need('清潔なシーツが必要');
   if(!r.made)return h?need('両手を空けてベッドを整える'):{e:'枕と掛け布団を整える',hold:0.84};return null},
  e(a,i){i=+i;const r=S.rooms[i],x=RXL(i,3.3),z=-3.3;if(r.sheet==='dirty'){r.sheet='none';r.made=false;give(a,'dsheet');fx('cloth',at3(x,z))}else if(r.sheet==='none'){consume(a);r.sheet='clean';r.made=false;fx('sheet',at3(x,z))}else{r.made=true;fx('bed',at3(x,z));fx('ok',at3(x,z));checkRoom(i)}}},
 furn:{p(a,k){const [i,n]=k.split('/');return S.rooms[+i].fallen[n]?(heldOf(a)?need('両手を空けて元に戻す'):{e:'家具を元に戻す',hold:0.42}):null},e(a,k){const [i,n]=k.split('/');delete S.rooms[+i].fallen[n];fx('furnup',at3(a.x,a.z));checkRoom(+i)}},
 basket:{p(a){const h=heldOf(a);return h&&(h.t==='dsheet'||h.t==='utowel')?{e:'回収カゴに入れる'}:null},e(a){const h=heldOf(a);if(h.t==='dsheet'&&!h.d.only)S.wash+=1;S.washT_=(S.washT_||0)+(h.t==='utowel'?1:(h.d.tw||0));consume(a);fx('cloth',at3(a.x,a.z))}},
 washer:{p(a){const h=heldOf(a);if(S.washDone)return h?null:{e:'洗い上がりを取る'};if(S.washing)return need('洗濯中');return S.wash||S.washT_?{e:'洗濯機を回す'}:null},e(a){if(S.washDone){give(a,'linen',S.washDone);S.washDone=null;return}S.washing={t:12,s:S.wash,w:S.washT_||0};S.wash=0;S.washT_=0;fx('washer',at3(-11.95,-5.4))}},
 dump:{p(a){const h=heldOf(a);return h?.t==='bag'&&h.d.n?{e:'ゴミを捨てる',hold:0.3}:null},e(a){consume(a);S.stock.bag=Math.min(4,S.stock.bag+1);fx('dump',at3(-18.4,-12.7));money(2,-18.4,-12.7,'tip')}},
 toaster:{p(a){const c=S.cook.toast,cap=S.upg.toaster?4:2,h=heldOf(a);if(h)return h.t==='bread'?(c.length<cap?{e:'パンを入れる'}:need('トースターがいっぱい')):null;const d=c.find(q=>q.t>=TOAST[0]);return d?{e:d.t>TOAST[1]?'焦げたパンを出す':'トーストを取る'}:c.length?need(S.power?'焼いています':'停電で止まっている'):null},e(a){const c=S.cook.toast,h=heldOf(a);if(h){consume(a);c.push({t:0});fx('lever',at3(-5.12,-4.6))}else{const i=c.reduce((m,q,i)=>q.t>=TOAST[0]&&(m<0||q.t>c[m].t)?i:m,-1);const q=c.splice(i,1)[0];give(a,'toast',{b:q.t>TOAST[1]?1:0})}}},
 pan:{p(a,n){const c=S.cook.pan[n],h=heldOf(a);if(h)return PANOF[h.t]?(c?null:{e:PAN[PANOF[h.t]].e}):null;if(!c)return null;const s=panSt(c),q=PAN[c.k];return s==='flip'?{e:'ひっくり返す'}:s==='raw'?need(c.k==='cake'&&!c.f?'泡が出たら裏返す':'焼いています'):{e:s==='burnt'?'焦げた料理を取り出す':q.n+'を取る'}},e(a,n){const h=heldOf(a);if(h){const k=PANOF[h.t];consume(a);S.cook.pan[n]={t:0,k,f:0};fx(k==='egg'?'crack':'sizzle',at3(-3.7,-7.8))}else{const c=S.cook.pan[n],s=panSt(c);if(s==='flip'){c.f=c.t;fx('flip',at3(-3.7,-7.8));return}S.cook.pan[n]=null;give(a,PAN[c.k].out,{b:s==='burnt'?1:0})}}},
 pot:{p(a){const c=S.cook.pot,h=heldOf(a);if(h)return h.t==='ctomato'?(c?need('鍋は使用中'):{e:'鍋で煮込む'}):h.t==='bowlE'?(c?(c.t>=8?{e:'スープをよそう'}:need('煮込んでいます')):need('先に切ったトマトを煮込む')):null;return c?need(c.t>=8?'スープ皿を持ってきてよそう':'煮込んでいます'):null},e(a){const h=heldOf(a);if(h.t==='ctomato'){consume(a);S.cook.pot={t:0,n:2};fx('sizzle',at3(-3.54,-8))}else{const b=S.cook.pot.t>26?1:0;consume(a);give(a,'soup',{b});if(--S.cook.pot.n<=0)S.cook.pot=null;fx('pour',at3(-3.54,-8))}}},
 chop:{p(a){const h=heldOf(a);return h&&(h.t==='tomato'||h.t==='fruit')?{e:(h.t==='tomato'?'トマト':'果物')+'を切る',hold:1}:null},e(a){const t=heldOf(a).t;consume(a);give(a,t==='tomato'?'ctomato':'cfruit');fx('chop',at3(-3.85,-5.42))}},
 mw:{p(a){const c=S.cook.mw,h=heldOf(a);if(h)return h.t==='cmilk'&&!c?{e:'電子レンジで温める'}:null;return c?(c.t>=5?{e:'ホットミルクを取る'}:need(S.power?'温めています':'停電で止まっている')):null},e(a){if(heldOf(a)){consume(a);S.cook.mw={t:0};fx('mwon',at3(-6.35,-7.9))}else{S.cook.mw=null;give(a,'hmilk')}}},
 coffee:{p(a){const c=S.cook.coffee,h=heldOf(a);if(h)return h.t==='mugE'&&!c?{e:'カップをセットする'}:null;return c?(c.t>=4?{e:'コーヒーを取る'}:need(S.power?'抽出しています':'停電で止まっている')):null},e(a){if(heldOf(a)){consume(a);S.cook.coffee={t:0};fx('coffee',at3(-5.6,-4.6))}else{S.cook.coffee=null;give(a,'coffee')}}},
 sink:{p(a){const h=heldOf(a);return h?.t==='tray'&&(h.d.dirty||(h.d.food&&Object.keys(h.d.food).length))?{e:h.d.dirty?'トレーを洗う':'料理を片付ける',hold:0.84}:null},e(a){const h=heldOf(a),m=h.d.food?.coffee||h.d.food?.milk||h.d.mug;if(h.d.bowl||h.d.food?.soup)S.stock.bowl=Math.min(4,S.stock.bowl+1);release(a);if(m)S.stock.mug=Math.min(6,S.stock.mug+1);goHome(h);fx('water',at3(-5,-7.9));fx('dish',at3(-5,-7.9))}},
 bin:{p(a){const h=heldOf(a);return h&&(FOOD[h.t]||['bread','egg','bacon','batter','tomato','ctomato','fruit','cmilk'].includes(h.t))?{e:'捨てる'}:null},e(a){const h=heldOf(a);if(h.t==='soup')S.stock.bowl=Math.min(4,S.stock.bowl+1);if(['coffee','hmilk','cmilk'].includes(h.t))S.stock.mug=Math.min(6,S.stock.mug+1);consume(a);fx('bag',at3(a.x,a.z))}},
 lug:{p(a,i){const h=heldOf(a);return h?.t==='suitcase'&&h.d.room===+i?{e:'荷物置き場に置く'}:null},e(a,i){putDown(a,RXL(+i,.42),FY,-1.62,PI/2)}},
 bulb:{p(a,i){const r=S.rooms[i];if(r.bulb)return null;return heldOf(a)?.t==='bulb'?{e:'電球を交換する',hold:0.96}:need('新しい電球が必要（倉庫）')},e(a,i){S.rooms[i].bulb=true;consume(a);fx('bulb',at3(RXL(+i,2.25),-3.75,2.5));solve(+i,'bulb',a)}},
 tv:{p(a,i){const r=S.rooms[i];if(!r.tvok)return heldOf(a)?.t==='toolbox'?{e:'テレビを修理する',hold:1.4}:need('修理工具が必要（設備室）');return a.cart?null:{e:'テレビを'+(r.tv?'消す':'つける')}},e(a,i){const r=S.rooms[i];if(!r.tvok){r.tvok=true;r.tv=1;fx('fix',at3(RXL(+i,.4),-3.2));solve(+i,'tv',a)}else{r.tv=r.tv?0:1;fx('tvon',at3(RXL(+i,.4),-3.2))}}},
 sw:{p(a,i){return{e:'部屋の照明を'+(S.rooms[i].lit?'消す':'つける')}},e(a,i){const r=S.rooms[i];r.lit=r.lit?0:1;fx('switch',at3(RXL(+i,.1),-.4))}},
 bsw:{p(a,i){return{e:'浴室の照明を'+(S.rooms[i].bl?'消す':'つける')}},e(a,i){const r=S.rooms[i];r.bl=r.bl?0:1;fx('switch',at3(RXL(+i,3),-6.6))}},
 noise:{p(a,i){const g=S.guests[S.rooms[i].guest];return g?.req?.k==='noise'?{e:'物音を調べる',hold:0.72}:null},e(a,i){investigate(+i,a)}},
 breaker:{p(a){if(S.power)return null;return Object.values(S.ghosts).some(g=>g.k==='spark')?need('霊が居座っていて触れない'):{e:'ブレーカーを上げる',hold:0.6}},e(a){S.power=true;fx('breaker',at3(-9.15,-5.2));fx('powerup',at3(-9.15,-5.2));note('電気が復旧した','good');rate('equip',4.6,.08)}},
 phone:{p(){return S.phone?{e:'電話に出る'}:null},e(a){const p=S.phone;S.phone=null;fx('phoneup',at3(-12.4,-3));const g=S.guests[p.g];if(g){g.sat.serve+=.25;note(`${RNO(g.room)}号室：${p.msg}`)}}},
 guest:{p:(a,id)=>guestPrompt(S.guests[id],a),e:(a,id)=>guestExec(S.guests[id],a)},
 cart:{p(a){if(!S.cart)return null;const h=heldOf(a);if(a.cart)return null;if(h)return ['sheet','towel','pillow','mop','vacuum','bag','dsheet','utowel','bulb','toolbox','water','salt','detector','device','glight','trash'].includes(h.t)?(cartFree()>=0?{e:'カートに載せる'}:need('カートがいっぱい')):null;return S.cart.by?null:{e:'カートを押す'}},e(a){const h=heldOf(a);if(h){const n=cartFree();release(a);h.at='cart'+n;h.room=null;fx('set',at3(S.cart.x,S.cart.z),h.t)}else{S.cart.by=a.id;a.cart=true;fx('pick',at3(a.x,a.z))}}},
 pc:{p(a){return a.kind==='bot'?null:{e:'ホテル管理用パソコンを使う'}},e(a){a.kind==='local'?openShop():NET.fxTo(a.id,'!shop')}},
 cctv:{p(){return S.upg.cctv?{e:'監視カメラを切り替える'}:need('監視カメラは未契約（パソコンで購入）')},e(){fx('!cctv');fx('switch',at3(-9.85,-4.5))}},
};
const cartFree=()=>{for(let i=0;i<8;i++)if(!Object.values(S.items).some(q=>q.at==='cart'+i))return i;return-1};
const kArg=k=>{const i=k.indexOf(':');return i<0?[k,'']:[k.slice(0,i),k.slice(i+1)]};
/* 右手→左手→空いた手 の順に、できることを探す(md: 0右手 1左手 2空いた手) */
const FREE=/^(item|stock|toaster|pan|mw|coffee|bed)$/,SAME=/^(bread|egg|bacon|tomato|fruit|mug|bowl)$/;
const promptOf=(a,k)=>{const [t,g]=kArg(k),A=ACT[t];if(!A)return null;const p=A.p(a,g)||null;
 const free=()=>{if(!FREE.test(t)||!S.items[a.held])return null;const h=a.held;a.held=null;const q=A.p(a,g);a.held=h;if(!q?.e)return null;if(t==='item'&&BIG.test(S.items[g].t))return null;if(t==='bed'&&S.rooms[+g].sheet!=='dirty')return null;return q};
 if(canFree(a)&&t==='stock'&&SAME.test(g)){const q=free();if(q)return{...q,md:2}}if(p?.e)return p;
 if(a.held2){swapH(a);const q=A.p(a,g);swapH(a);if(q?.e)return{...q,md:1};if(!p&&/^(item|stock)$/.test(t)&&free())return need('両手がふさがっている')}
 else if(canFree(a)){const q=free();if(q)return{...q,md:2}}return p};
const iaPos=(k,a)=>{let b=null,bd=1e9;for(const e of IA){if(e.k!==k)continue;for(const o of Array.isArray(e.o)?e.o:[e.o]){const p=o.getWorldPosition(new THREE.Vector3()),d=a?Math.hypot(p.x-a.x,(p.y-(a.y||0)-1.1)*1.5,p.z-a.z):0;if(d<bd){bd=d;b=p}if(!a)return p}}return b};
/* ホスト側の実行口。距離と条件をここで必ず確認する */
function doAct(a,k,far=3.1){const p=promptOf(a,k);if(!p||!p.e)return false;const [t,g]=kArg(k);let w=t==='item'?S.items[g]:t==='guest'?S.guests[g]:t==='cart'?S.cart:null;if(!w)w=iaPos(k,a);if(!w||Math.hypot(w.x-a.x,w.z-a.z)>far)return false;if(t==='item'&&blocked(a.x,a.y+1.5,a.z,w.x,w.y+.03,w.z,.025))return false;if(p.md===1){swapH(a);ACT[t].e(a,g);if(a.held)swapH(a)}else if(p.md===2){const h=a.held;a.held=null;ACT[t].e(a,g);if(a.held)a.held2=h;else a.held=h}else ACT[t].e(a,g);normH(a);a.didAct=T;return true}
function dropCart(a){if(a.cart){a.cart=false;if(S.cart)S.cart.by=null;fx('put',at3(a.x,a.z))}}

/* ---------- 道具(左クリック長押し) ---------- */
const fwd=a=>{const c=Math.cos(a.pitch);return[-Math.sin(a.yaw)*c,Math.sin(a.pitch),-Math.cos(a.yaw)*c]};
/* 視線が床に当たる点(届く範囲に丸める) */
function aimFloor(a,max=1.9){const f=fwd(a),fy=groundAt(a.x,a.z,a.y),h=a.y+1.62-fy;let d=f[1]<-.05?h/-f[1]*Math.hypot(f[0],f[2]):max;d=clamp(d,.1,max);const l=Math.hypot(f[0],f[2])||1;return[a.x+f[0]/l*d,a.z+f[2]/l*d]}
const cone=(a,x,y,z)=>{const f=fwd(a),dx=x-a.x,dy=y-(a.y+1.5),dz=z-a.z,d=Math.hypot(dx,dy,dz)||1;return{d,a:Math.acos(clamp((dx*f[0]+dy*f[1]+dz*f[2])/d,-1,1))}};
function toolTick(a,dt){const it=heldOf(a);if(!a.use||!it)return;const t=it.t;
 if(t==='mop'||t==='vacuum'){const [x,z]=aimFloor(a);if(blocked(a.x,a.y+1,a.z,x,FYat(x,z)+.15,z,.3))return;const i=roomAt(x,z);const rad=(t==='vacuum'?.38:.3)*(S.upg.mop&&t==='mop'?1.6:1);let n=0;if(i>=0){n=wipe(S.rooms[i],x,z,rad,t==='vacuum'?['crumb','dust']:null);if(n){a.wiped=(a.wiped||0)+n;if(!S.rooms[i].stains.length){fx('ok',at3(x,z));if(S.rooms[i].st!=='dirty'&&guestIn(i)?.req?.k!=='dirty')fx('!done',null,[`${RNO(i)}号室　床がきれいになった`,'']);solve(i,'dirty',a)}checkRoom(i)}}if(t==='mop'&&(a.sq=(a.sq||0)-dt)<=0){a.sq=.5;fx('squeak',at3(x,z,.2))}}
 else if(t==='bag'&&(it.d.n||0)<10){const [x,z]=aimFloor(a);for(const q of Object.values(S.items))if((q.t==='trash'||q.t==='shard')&&!q.by&&Math.hypot(q.x-x,q.z-z)<.7&&Math.hypot(q.x-a.x,q.z-a.z)<2.2&&!blocked(a.x,a.y+1.2,a.z,q.x,q.y+.1,q.z)){it.d={n:(it.d.n||0)+1};delete S.items[q.id];fx('bag',at3(q.x,q.z,.3));checkRoom(q.room)}}
 else exorTick(a,it,dt)}

/* ---------- 客室の完成判定 ---------- */
function checkRoom(i){if(i==null||i<0)return;const r=S.rooms[i];if(r.st!=='dirty'||r.guest||roomTodo(i).length)return;r.st='ready';r.lit=0;r.tv=0;S.doors['b'+i]=0;fx('!shine',null,i);fx('!done',null,[`${RNO(i)}号室　清掃完了`,'お客様を案内できます']);rate('clean',5,.1);delete S.claims['clean'+i]}
function makeDirty(i,g){const r=S.rooms[i];r.st='dirty';r.guest=null;r.sheet='dirty';r.made=false;r.lit=0;r.tv=0;r.res=null;
 const spot=()=>{for(let k=0;k<40;k++){const lx=RR(.5,3.2),z=RR(-5.6,-.6),x=RXL(i,lx);if(nFree(x,z))return[x,z]}return[RXL(i,1.2),-1.2]};
 const kinds=PICK([['mud','crumb'],['spill','crumb'],['mud','spill'],['dust','crumb'],['mud','dust','spill']]);const n=S.day===1?1:RI(1,3);
 if(kinds[0]==='mud'){let x=RXL(i,.8),z=-.95,a=RR(-.2,.4)*(i%2?-1:1);for(let k=0;k<2;k++){r.stains.push(mkStain('mud',x+RR(-.1,.1),z));x+=Math.sin(a)*.6;z-=.62}}
 for(let k=0;k<n;k++){const [x,z]=spot();r.stains.push(mkStain(PICK(kinds.filter(q=>q!=='mud').concat('dust')),x,z))}
 if(CHANCE(.5))r.stains.push(mkStain('grime',RXL(i,RR(1.2,2.2)),RR(-7.3,-6.9)));
 for(let k=0,m=S.day===1?2:RI(2,4);k<m;k++){const [x,z]=spot();spawn('trash',x,FY,z,{k:RI(0,3)},{room:i,r:RR(0,6)})}
 for(let k=0,m=CHANCE(.35)?2:1;k<m;k++){const b=CHANCE(.6);const x=RXL(i,b?RR(1.5,2.4):RR(1.2,2.2)),z=b?RR(-7.4,-6.8):RR(-5.6,-4.9);spawn('utowel',x,FY,z,{},{room:i,r:RR(0,6)})}
 if(CHANCE(.3)&&i!==3)r.fallen.Chair_1=1}

/* ---------- 調理・洗濯の進行 ---------- */
function cookTick(dt){const c=S.cook,P=S.power;for(const q of c.toast){const b=q.t;if(P||q.t>=TOAST[0])q.t+=dt;if(b<TOAST[0]&&q.t>=TOAST[0])fx('pop',at3(-5.12,-4.6));if(b<TOAST[1]&&q.t>=TOAST[1]){fx('burn',at3(-5.12,-4.6));note('トーストが焦げた！','bad')}}
 c.pan.forEach((q,n)=>{if(!q)return;const b=panSt(q);q.t+=dt;const s=panSt(q);if(s===b)return;const p=at3(-3.9+n*.36,-7.8);if(s==='done')fx('pop',p);if(s==='flip')fx('ping',p);if(s==='burnt'){fx('burn',p);note(PAN[q.k].n+'が焦げた！','bad')}});
 if(c.pot){const b=c.pot.t;c.pot.t+=dt;if(b<8&&c.pot.t>=8)fx('ping',at3(-3.54,-8));if(b<26&&c.pot.t>=26){fx('burn',at3(-3.54,-8));note('スープが煮詰まった！','bad')}}
 if(c.mw){const b=c.mw.t;if(P)c.mw.t+=dt;if(b<5&&c.mw.t>=5)fx('ping',at3(-6.35,-7.9))}
 if(c.coffee){const b=c.coffee.t;if(P)c.coffee.t+=dt;if(b<4&&c.coffee.t>=4)fx('ping',at3(-5.6,-4.6))}
 if(S.washing){if(P)S.washing.t-=dt;if(S.washing.t<=0){S.washDone={s:S.washing.s,w:S.washing.w};S.washing=null;fx('ping',at3(-11.9,-5.4))}}}

/* ---------- 設備の購入 ---------- */
const SHOP=[{k:'cart',n:'清掃カート',c:150,d:'道具やリネンを8つまで積み、押して運べる'},{k:'mop',n:'高性能モップ',c:100,d:'拭ける幅が広がり、床掃除が速くなる'},{k:'bed',n:'高級ベッド',c:200,d:'客室の評価が上がり、宿泊料も上がる'},{k:'wall',n:'新しい壁紙',c:120,d:'客室とロビーの内装が明るくなる'},{k:'toaster',n:'高性能トースター',c:180,d:'同時に4枚焼ける'},{k:'fridge',n:'大型冷蔵庫',c:250,d:'食材と水を2倍しまえる'},{k:'cctv',n:'監視カメラ',c:300,d:'受付のモニターで客室前と裏庭を確認できる'},{k:'glight',n:'強力な除霊ライト',c:350,d:'シャドウを約2倍の速さで祓える'},{k:'gen',n:'非常用発電機',c:500,d:'停電しても通路とロビーの灯りが戻る'}];
function buy(a,k){const s=SHOP.find(q=>q.k===k);if(!s||S.upg[k]||S.money<s.c)return false;S.money-=s.c;S.upg[k]=1;if(k==='cart')S.cart={x:-12.75,z:-6.35,yaw:PI/2,by:null};if(k==='fridge')for(const q of['egg','bread','water','juice'])S.stock[q]=CAP()[q];if(k==='cctv')rate('safe',5,.12);if(k==='bed'||k==='wall')rate('equip',5,.15);fx('cash',at3(-11.8,-3));note(`${s.n}を導入した`,'good');return true}

/* ============================================================
   見た目を S に合わせる(ホスト・友達・BOT 共通)
   ============================================================ */
const syncBreakers=()=>(window.__breakers||[]).forEach(b=>b.userData.sync());
const RV=[];const RM={};let upgSeen='';
const dirtyMat=(()=>{const m=patch(new THREE.MeshStandardMaterial({name:'M_dirtySheet',vertexColors:true,roughness:1,side:THREE.DoubleSide}));m.map=ctex(256,(g,s)=>{fill(g,s,'#e6d8b0');blotch(g,s,9,'140,100,50',.42);blotch(g,s,4,'90,60,30',.4)});return m})();
function workInit(){
 /* 旧・見学モードの操作のうち、遊びに関わらない雑貨は触れないようにする */
 for(let i=acts.length-1;i>=0;i--){const o=acts[i],n=o.name,u=o.userData.act;if(!u.use||/_Bed_|_Door_Leaf|BathDoor|_TV$|Room\d+_Switch$|_BathSwitch|^Lobby_(Bell|Phone|CCTV)|Toaster|CoffeeMachine|Fridge|Storage_(WashingMachine|CleaningCart|Door)|Dumpster_Lid|Breaker|Stove_Knob|(Lobby|Kitchen|Electrical)_(Door|BackDoor)|Kitchen_Microwave|Vending|BackupGenerator/.test(n))acts.splice(i,1);else{IA.push({k:'old:'+n,o});}}
 ACT.old={p(a,n){const o=N(n)?.userData.act;if(!o||a.held&&!/Tap|Lamp|Light|Curtain|Sash/.test(n))return null;return{e:typeof o.label==='function'?o.label():o.label}},e(a,n){fx('!old',null,n)}};
 for(const d of DOORS){const e=ia('door:'+d.k,...d.leafs)}
 ia('stock:towel',...Array.from({length:12},(_,i)=>N('Linen_Towel_'+(i+1))));ia('stock:sheet',...Array.from({length:8},(_,i)=>N('Linen_Sheet_'+(i+1))));ia('stock:pillow',...[1,2,3].map(i=>N('Linen_Pillow_'+i)));ia('stock:bulb',N('Supply_BulbBox_1'),N('Supply_BulbBox_2'));ia('stock:bag',FIX.bags);
 ia('stock:bread',N('Food_BreadLoaf'),N('Dining_BreadBoard'));ia('stock:mug',...Array.from({length:6},(_,i)=>N('Dining_Mug_'+(i+1))));for(const k in FIX.fridge)ia('stock:'+k,FIX.fridge[k]);
 ia('board',N('Lobby_KeyBox'));ia('fridge',N('Kitchen_Fridge_Door_Lower'));ia('basket',FIX.basket);ia('washer',N('Storage_WashingMachine'));ia('dump',N('Dumpster'));ia('toaster',N('Dining_Toaster'));ia('coffee',N('Dining_CoffeeMachine'));ia('sink',N('Kitchen_SinkUnit'));ia('bin',N('Kitchen_TrashCan'));ia('phone',N('Lobby_Phone'));ia('cctv',N('Lobby_CCTV_Monitor'));
 /* 分電盤(主幹レバーだけ操作) */ia('breaker',N('Electrical_BreakerPanel'));N('Electrical_BreakerPanel').children.forEach(c=>{});
 /* コンロ:フライパン2つ */
 ia('pot',N('Kitchen_StewPot'));ia('mw',N('Kitchen_Microwave'));ia('chop',N('Kitchen_CuttingBoard'),N('Kitchen_ChefKnife'));ia('stock:batter',N('Kitchen_MixingBowl'));ia('stock:tomato',N('Food_Crate_Tomatoes'));ia('stock:fruit',N('Dining_FruitBowl'),...[1,2,3,4,5].map(i=>N('Food_Fruit_'+i)));ia('stock:bowl',...[1,2,3,4].map(i=>N('Dining_StackBowl_'+i)));{const b=mb('Kitchen_Batter',k=>k.cyl('satin',0xf2dfae,.066,.05,.02,[0,.042,0],{seg:16}));N('Kitchen_MixingBowl').add(b);RM.batter=b}N('Kitchen_FryingPan').position.set(-3.9,FY+.922,-7.74);const p2=N('Kitchen_FryingPan').clone(true);p2.name='Kitchen_FryingPan_2';p2.position.set(-3.54,FY+.922,-7.74);N('Kitchen_FryingPan').parent.add(p2);[N('Kitchen_FryingPan'),p2].forEach((p,n)=>{ia('pan:'+n,p);const c=G('PanFood_'+n);c.position.y=.01;p.add(c);RM['pan'+n]={g:c,s:''}});
 /* トースターの中身は S から */RM.toast=[N('Food_Toast_1'),N('Food_Toast_2')];const gt=N('Dining_Toaster'),pro=mb('Dining_ToasterPro',b=>{b.box('metal',0xd8d4c8,[.5,.22,.24],[0,.12,0],{ch:.035,wear:.2}).box('satin',0x24211d,[.48,.016,.22],[0,.008,0]).box('satin',0x8c3326,[.12,.06,.006],[0,.11,.121],{ch:.002});for(const x of[-.12,.12])for(const z of[-.045,.045])b.box('matte',0x1c1916,[.16,.004,.026],[x,.231,z],{ch:0})});pro.visible=false;gt.add(pro);RM.toastPro=pro;for(let i=0;i<2;i++){const t=RM.toast[i].clone(true);t.name='Food_Toast_'+(3+i);gt.add(t);RM.toast.push(t)}
 {const m=NR_(()=>mug('Coffee_CupSet',0xe8dcc0));m.position.set(0,.072,.06);N('Dining_CoffeeMachine').add(m);RM.cup=m;N('Dining_CoffeePot').position.set(0,.525,-.04)}
 /* パソコン */
 {const g=G('Lobby_ManagementPC'),b=new B();b.box('satin',0xd8d0b8,[.36,.29,.05],[0,.26,0],{ch:.014}).box('satin',0xc9c0a4,[.28,.22,.18],[0,.26,-.1],{ch:.03}).box('satin',0xc9c0a4,[.2,.06,.2],[0,.08,-.05],{ch:.01}).box('satin',0xd8d0b8,[.4,.05,.3],[0,.027,-.04],{ch:.01}).box('satin',0xd8d0b8,[.36,.022,.13],[0,.012,.2],{ch:.006});for(let r=0;r<4;r++)for(let q=0;q<11;q++)b.box('satin',0xf3ecd8,[.025,.01,.022],[-.145+q*.029,.026,.158+r*.027],{ch:.002});g.add(b.build('Lobby_ManagementPC_Body'));const c=document.createElement('canvas');c.width=160;c.height=120;RM.pcC=c.getContext('2d');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;RM.pcT=t;const s=new THREE.Mesh(new THREE.PlaneGeometry(.29,.215),new THREE.MeshBasicMaterial({name:'E_PC',map:t}));s.position.set(0,.262,.027);g.add(s);RM.pcS=s;g.position.set(-11.92,FY+1.075,-3.12);g.rotation.y=PI;zones.Lobby.g.add(g);ia('pc',g);N('Lobby_GuestBook').position.set(-11.5,FY+1.075,-2.98)}
 for(const i of RN){const id=RID(i),tw=i===1;const beds=tw?[N(id+'_A_Bed'),N(id+'_B_Bed')]:[N(id+'_Bed')];ia('bed:'+i,...beds);ia('tv:'+i,N(id+'_TV'));ia('sw:'+i,N(id+'_Switch'));ia('bsw:'+i,N(id+'_BathSwitch'));ia('bulb:'+i,N(id+'_CeilingLamp'));ia('noise:'+i,N(id+'_Closet'));ia('lug:'+i,FIX.spots[i]);
  const fur=['Chair_1',i===3?'Armchair':'Chair_2','TrashCan'];for(const n of fur)ia(`furn:${i}/${n}`,N(id+'_'+n));for(const n of['CeilingLamp'])N(id+'_'+n);
  const L=lightById[id+'_Ceiling'];L.auto=()=>S.rooms[i].lit&&S.rooms[i].bulb;for(const k of['Lamp_1','Lamp_2']){const l=lightById[id+'_'+k];if(l)l.auto=()=>S.rooms[i].lit&&hourOf()>17||S.rooms[i].lamp===1}lightById[id+'_TVLight'].auto=()=>!!S.rooms[i].tv;lightById[id+'_Bath'].auto=()=>S.rooms[i].bl||false;
  RV.push({i,beds:beds.map(b=>({b,sheet:b.children.find(c=>/_Sheet$/.test(c.name)),duv:b.children.find(c=>/_Duvet$/.test(c.name)),pil:b.children.filter(c=>/Pillow/.test(c.name))})),fur:fur.map(n=>({n,o:N(id+'_'+n),k:0,y:N(id+'_'+n).position.y})),st:{},spread:1})}
 N('Storage_CleaningCart').visible=false;const cc=N('Storage_CleaningCart');if(cc.userData.col)cc.userData.col.on=false,cc.userData.col.nonav=true;cc.children.filter(c=>/^Cart_/.test(c.name)).forEach(hideO);scene.attach(cc);RM.cart=cc;ia('cart',cc);const bi=blobs.find(b=>b.o===cc);if(bi)bi.w=0;
 for(const n of[1,2,3])N('SecurityCamera_'+n).visible=false;
 /* 汚れの板 */RM.stainTex={};for(const k in STK){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');drawStain(g,k);RM.stainTex[k]=c}
 for(const n of['Room101_Suitcase','Room104_Suitcase','Room104_Hat'])hideO(N(n));
 /* ロビーなどのスイッチは従来どおり */
}
function drawStain(g,k){const c=STK[k].c;g.fillStyle=c;if(k==='mud'){for(const [x,y,r] of[[44,40,-.15],[84,88,.12]]){g.save();g.translate(x,y);g.rotate(r);g.globalAlpha=.85;g.beginPath();g.ellipse(0,-12,11,17,0,0,7);g.fill();g.beginPath();g.ellipse(0,18,9,10,0,0,7);g.fill();g.globalAlpha=.5;for(let i=0;i<14;i++){g.beginPath();g.arc(RR(-20,20),RR(-32,32),RR(1,3),0,7);g.fill()}g.restore()}}
 else if(k==='crumb'){for(let i=0;i<130;i++){const a=RR(0,6.3),r=RR(0,50)*Math.sqrt(Math.random());g.globalAlpha=RR(.6,1);g.fillStyle=PICK(['#b98a4a','#d8b070','#8a5c2c']);const s=RR(1.5,5);g.fillRect(64+Math.cos(a)*r,64+Math.sin(a)*r,s,s*.8)}}
 else if(k==='dust'){for(let i=0;i<60;i++){const a=RR(0,6.3),r=RR(0,44);g.globalAlpha=.13;g.beginPath();g.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,RR(5,14),0,7);g.fill()}g.strokeStyle='#e8e0cc';g.globalAlpha=.6;for(let i=0;i<9;i++){g.beginPath();const x=RR(30,98),y=RR(30,98);g.moveTo(x,y);g.quadraticCurveTo(x+RR(-14,14),y+RR(-14,14),x+RR(-18,18),y+RR(-18,18));g.stroke()}}
 else{for(let i=0;i<34;i++){const a=RR(0,6.3),r=RR(0,34);g.globalAlpha=k==='slime'?.5:.34;g.beginPath();g.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,RR(8,20),0,7);g.fill()}g.globalAlpha=.8;for(let i=0;i<10;i++){const a=RR(0,6.3);g.beginPath();g.arc(64+Math.cos(a)*52,64+Math.sin(a)*52,RR(2,5),0,7);g.fill()}if(k==='slime'){g.fillStyle='#d8ffb0';for(let i=0;i<8;i++){g.globalAlpha=.5;g.beginPath();g.arc(RR(36,92),RR(36,92),RR(2,6),0,7);g.fill()}}}g.globalAlpha=1;/* 縁を付けて、床の色に埋もれないようにする */const c2=document.createElement('canvas');c2.width=c2.height=128;const q=c2.getContext('2d');q.shadowColor=k==='spill'||k==='soot'?'rgba(240,220,180,.9)':'rgba(28,14,6,.95)';q.shadowBlur=7;for(let i=0;i<3;i++)q.drawImage(g.canvas,0,0);g.clearRect(0,0,128,128);g.drawImage(c2,0,0)}
const SV={};
function stainsView(){const seen={};S.rooms.forEach((r,i)=>r.stains.forEach(s=>{seen[s.id]=1;let v=SV[s.id];if(!v){const c=document.createElement('canvas');c.width=c.height=128;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),patch(new THREE.MeshStandardMaterial({name:'FX_Stain',map:t,transparent:true,depthWrite:false,roughness:s.k==='slime'?.12:.7,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-46})));m.userData.fx=true;m.receiveShadow=true;m.renderOrder=2;const z=STK[s.k].s;m.scale.set(z,1,z);m.position.set(s.x,FY+.011+(s.id%7)*.0008,s.z);m.rotation.y=s.r;zones[RID(i)].g.parent.add(m);m.position.x-=i*ROOMW;v=SV[s.id]={m,c:c.getContext('2d'),t,sig:''}}
  if(v.sig!==s.m){v.sig=s.m;const g=v.c;g.globalCompositeOperation='source-over';g.clearRect(0,0,128,128);g.drawImage(RM.stainTex[s.k],0,0);g.globalCompositeOperation='destination-out';const o=cellsOf(s.m);for(let q=0;q<64;q++)if(!o[q]){const x=((q%8)+.5)*16,y=((q>>3)+.5)*16,G2=g.createRadialGradient(x,y,2,x,y,14);G2.addColorStop(0,'rgba(0,0,0,1)');G2.addColorStop(.6,'rgba(0,0,0,.95)');G2.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G2;g.fillRect(x-14,y-14,28,28)}v.t.needsUpdate=true}}));
 for(const id in SV)if(!seen[id]){SV[id].m.parent?.remove(SV[id].m);SV[id].t.dispose();delete SV[id]}}
let _wv=0;
function workView(dt){
 for(const d of DOORS)for(const l of d.leafs){const h=l.userData.hinge;if(h.open!==!!S.doors[d.k]&&!l.userData.busy){l.userData.busy=true;l.userData.toggle(!!S.doors[d.k],d.leafs[1]===l);setTimeout(()=>l.userData.busy=false,350)}}
 {const l=N_('Kitchen_Fridge_Door_Lower');if(l.userData.hinge.open!==!!S.doors.fridge)l.userData.toggle(!!S.doors.fridge);for(const k in FIX.fridge){const g=FIX.fridge[k];g.visible=!!S.doors.fridge}}
 if(power.main!==S.power){power.main=S.power;syncBreakers()}const gen=!S.power&&S.upg.gen&&S.genT>4;for(const L of lights)if(L.circuit==='walk'||L.circuit==='lobby')L.emer=gen;
 S.rooms.forEach((r,i)=>{const id=RID(i),tl=lightById[id+'_TVLight'],cl=lightById[id+'_Ceiling'];tl.mode=r.tvok&&r.tv!==2?'steady':'flicker';cl.mode=r.flick?'flicker':'steady';const l1=lightById[id+'_Lamp_1'];if(l1)l1.mode=cl.mode});
 for(const id of RN.map(i=>RID(i)+'_DoorLight').concat('Dining_WallLamp_Light','Lobby_PorchLamp_L_Light','Lobby_PorchLamp_R_Light'))lightById[id].broken=!!S.lampOff[id];
 for(const v of RV){const r=S.rooms[v.i];for(const f of v.fur){const w=r.fallen[f.n]?1:0;if(Math.abs(f.k-w)>.001){f.k+=(w-f.k)*Math.min(1,dt*(w?9:7));if(Math.abs(f.k-w)<.01)f.k=w;f.o.rotation.z=f.k*1.5;f.o.position.y=f.y+Math.sin(f.k*PI)*.12+f.k*.2;shadowDirty=true}}
  if(v.st.s!==r.sheet){if(v.st.s==='none'&&r.sheet==='clean')v.spread=0;v.st.s=r.sheet;v.beds.forEach(b=>{b.sheet.visible=r.sheet!=='none';b.sheet.material=r.sheet==='dirty'?dirtyMat:M.fabric});shadowDirty=true}
  if(v.spread<1){v.spread=Math.min(1,v.spread+dt/1.1);const k=v.spread,e=1-(1-k)*(1-k);v.beds.forEach(b=>{b.sheet.scale.set(lerp(.55,1,e),1,Math.max(.04,e));b.sheet.position.set(0,Math.sin(k*PI)*.34,-(1-e)*.98);b.sheet.rotation.x=Math.sin(k*PI)*-.16})}
  if(v.st.m!==r.made){v.st.m=r.made;v.beds.forEach(b=>b.b.userData.setMade(r.made))}
  v.beds.forEach(b=>{b.duv.visible=!(r.sheet==='none')||true;b.duv.position.y=r.sheet==='none'?.0:0})}
 if((_wv-=dt)<=0){_wv=.12;stainsView();propView();const s=S.stock,shw=(n,c)=>{for(let i=1;i<=c;i++){const o=N_(n+i);o.userData.hide=i>(({Food_Fruit_:s.fruit,Dining_StackBowl_:s.bowl,Linen_Towel_:s.towel,Linen_Sheet_:s.sheet,Linen_Pillow_:s.pillow,Dining_Mug_:s.mug,Supply_BulbBox_:s.bulb})[n]);if(o.userData.hide)o.visible=false}};shw('Linen_Towel_',12);shw('Linen_Sheet_',8);shw('Linen_Pillow_',3);shw('Dining_Mug_',6);shw('Supply_BulbBox_',2);shw('Food_Fruit_',5);shw('Dining_StackBowl_',4);RM.batter.visible=s.batter>0;RM.batter.scale.y=.4+s.batter/6;FIX.fridge.bacon.children.forEach((c,i)=>c.visible=i<Math.ceil(s.bacon/3));FIX.fridge.milk.children.forEach((c,i)=>c.visible=i<Math.ceil(s.milk/3));menuBoard();
  FIX.fridge.water.children.forEach((c,i)=>c.visible=i<s.water);FIX.fridge.juice.children.forEach((c,i)=>c.visible=i<s.juice);FIX.fridge.egg.children.forEach((c,i)=>c.visible=!i||i<=s.egg);{const l=N_('Food_BreadLoaf');l.scale.x=clamp(s.bread/CAP().bread,.02,1)*.9+.1;if(!s.bread)l.visible=false}
  FIX.fill.visible=!!(S.wash||S.washT_);const k=JSON.stringify(S.upg);if(k!==upgSeen){upgSeen=k;upgView()}drawPC()}
 const c=S.cook,cap=S.upg.toaster?4:2;RM.toast.forEach((o,i)=>{const q=c.toast[i];o.visible=!!q;if(q){o.position.set(cap===4?(i<2?-.12:.12):0,(cap===4?.03:0)+(q.t>=TOAST[0]?.19:.12),(i%2?1:-1)*(cap===4?.045:.035));const b=q.t>TOAST[1]?.18:q.t>10?.6:1;if(o.userData.b!==b){o.userData.b=b;o.traverse(m=>{if(m.isMesh){m.material=b===1?M.fabric:(RM['burn'+b]||(RM['burn'+b]=(()=>{const z=patch(M.fabric.clone());z.color.setScalar(b);return z})()))}})}}});
 for(const n of[0,1]){const q=c.pan[n],v=RM['pan'+n],st=q?panSt(q):'',sig=q?q.k+st+(q.f?1:0):'';if(v.s!==sig){v.s=sig;v.g.clear();if(q){const o=q.k==='cake'?(st==='burnt'?IT.pancake.mk({b:1}):q.f?IT.pancake.mk({}):IT.batter.pan(st==='flip')):IT[st==='raw'&&q.k==='bacon'?'bacon':PAN[q.k].out].mk({b:st==='burnt'?1:0});o.scale.setScalar(1.2);v.g.add(o)}}v.g.position.y=.01+(q?.f&&q.t-q.f<.45?Math.sin((q.t-q.f)/.45*PI)*.34:0);v.g.rotation.x=q?.f&&q.t-q.f<.45?(q.t-q.f)/.45*PI:0;const f=N_('Kitchen_Stove_Flame_'+(n?4:2));f.visible=!!q;if(amb.siz)amb.siz[n].g.gain.value=q&&q.t<30?.05:0;if(q&&Math.random()<dt*(st==='burnt'?8:st==='done'?3:0))puff(-3.9+n*.36,1.2,-7.74,st==='burnt'?0x2a2624:0xb8b0a4,1)}
 N_('Kitchen_Stove_Flame_3').visible=!!c.pot;if(c.pot&&Math.random()<dt*(c.pot.t>8?6:2.5))puff(-3.54+RR(-.06,.06),1.28,-8.02,c.pot.t>26?0x4a3a34:0xd8d0c8,1);{const l=N_('Kitchen_StewPot');l.rotation.z=c.pot&&c.pot.t>5?Math.sin(T*31)*.012:0;const d=N_('Kitchen_Microwave_Display');d.material.color.setHex(c.mw?(c.mw.t>=5?0x7dffb0:0xffc04a):0x2a6a4a)}
 for(const q of c.toast)if(q.t>10&&Math.random()<dt*5)puff(-5.12,1.35,-4.62,q.t>TOAST[1]?0x2a2624:0x8a8680,1);
 RM.cup.visible=!!c.coffee;if(S.cart){const g=RM.cart,k=1-Math.exp(-dt*14);g.visible=true;g.position.x+=(S.cart.x-g.position.x)*k;g.position.z+=(S.cart.z-g.position.z)*k;g.position.y=FYat(S.cart.x,S.cart.z);let d=S.cart.yaw-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*k}else RM.cart.visible=false;
 if(S.phone){RM.ph=(RM.ph||0)-dt;if(RM.ph<=0){RM.ph=2.6;sfx('ring',[-12.4,1.3,-3.1])}const h=N_('Lobby_Phone_Handset');h.rotation.y=Math.sin(T*70)*.05}else if(RM.ph!==0){RM.ph=0;window.__ringOff?.();N_('Lobby_Phone_Handset').rotation.y=0};
 window.__cctv.mat.color.setRGB(...(S.upg.cctv&&S.power?[1.7,2.1,1.85]:[.02,.03,.025]))}
/* 黒板のメニューは解禁に合わせて書き換わる */
let _mb='';function menuBoard(){const m=MENU(),k=m.join();if(k===_mb)return;_mb=k;const t=N_('Dining_MenuBoard').material.map,c=t.image,a=c.getContext('2d'),w=c.width,h=c.height;a.fillStyle='#26332c';a.fillRect(0,0,w,h);a.fillStyle='#f0e6c8';a.textAlign='center';a.font=`700 ${h*.13}px Georgia,serif`;a.fillText('BREAKFAST',w/2,h*.17);a.font=`${h*.085}px sans-serif`;a.textAlign='left';m.forEach((q,i)=>{a.fillStyle=DISH[q].d===S.day&&S.day>1?'#ffd27a':'#e9e2cc';a.fillText(DISH[q].n,w*(i%2?.54:.08),h*(.34+Math.floor(i/2)*.125))});a.fillStyle='#e0a070';a.textAlign='center';a.fillText('※ 生肉は前日までに',w/2,h*.95);t.needsUpdate=true}
const N_=N;
function drawPC(){const g=RM.pcC;RM.pcS.material.color.setScalar(S.power?1:.02);g.fillStyle='#020a05';g.fillRect(0,0,160,120);g.fillStyle='#5dff94';g.font='700 13px monospace';g.fillText('HOTEL MANAGER',12,20);g.font='11px monospace';g.fillText('$'+S.money,12,38);S.rooms.forEach((r,i)=>{g.fillStyle={ready:'#5dff94',occupied:'#28b252',dirty:'#0e5c26'}[r.st];g.fillRect(12+i*36,52,30,22);g.fillStyle='#0c1c16';g.fillText(101+i,16+i*36,67)});g.fillStyle='#5dff94';g.fillText(Math.floor(T*2)%2?'> SHOP _':'> SHOP',12,98);RM.pcT.needsUpdate=true}
/* 設備を買うと実際に見た目が変わる */
function upgView(){const u=S.upg;for(const n of[1,2,3])N('SecurityCamera_'+n).visible=!!u.cctv;
 if(u.toaster){N('Dining_Toaster_Body').visible=false;N('Dining_Toaster_Lever').visible=false;RM.toastPro.visible=true}
 if(u.fridge&&!RM.fr){RM.fr=1;const f=N('Kitchen_Fridge');const st=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.55,color:0xe8eef0}));f.scale.set(1,1.13,1.06);f.traverse(o=>{if(o.isMesh&&/Body|Door_(Lower|Upper)$/.test(o.name)){o.material=Array.isArray(o.material)?o.material.map(m=>m===M.satin?st:m):st}})}
 if(u.gen&&!RM.ge){RM.ge=1;const b=mb('Generator_Pro',k=>{k.box('metal',0xd9a83a,[.74,.5,.54],[0,1.12,0],{ch:.03,wear:.3}).cyl('satin',0x24211d,.05,.05,.5,[.22,1.5,0],{seg:12}).box('satin',0x24211d,[.24,.16,.006],[-.14,1.18,.272],{ch:0})});const l=new THREE.Mesh(new THREE.SphereGeometry(.02,8,6),new THREE.MeshBasicMaterial({color:0x5aff8a}));l.position.set(.2,1.2,.28);b.add(l);N('Electrical_BackupGenerator').add(b)}
 if(u.bed&&!RM.be){RM.be=1;for(const v of RV)for(const b of v.beds){const w=v.i===1?1:1.5;b.b.add(mb('Bed_LuxuryHeadboard',k=>{const n=Math.round(w/.25);for(let i=0;i<n;i++)k.box('fabric',0x5a2f4a,[w/n-.01,.62,.07],[-w/2+(i+.5)*w/n,.82,-.985],{ch:.028,wear:.2});k.box('metal',0xc9a04a,[w+.06,.03,.08],[0,1.15,-.985],{ch:.008})}));b.b.add(mb('Bed_Runner',k=>k.geo('fabric',col(0x7a3f62),clothGeo(16,2,(x,z)=>{const s=(x-.5)*(w+.46),a=Math.abs(s),h=w/2+.02;return a<=h?[s,.585,lerp(.45,.8,z)]:[Math.sign(s)*(h+.03),.585-(a-h),lerp(.45,.8,z)]}))));}}
 if(u.wall&&!RM.wa){RM.wa=1;const pal=[0xe8d9c0,0xd6e2dc,0xf0dcb4,0xe6d2d6];const rec=(mesh,from,to,lowF,lowT)=>{const a=mesh.geometry.attributes.color,n=mesh.geometry.attributes.normal,f=col(from),t=new THREE.Color(to),lf=col(lowF),lt=new THREE.Color(lowT);for(let i=0;i<a.count;i++){const r=a.getX(i),g=a.getY(i),b=a.getZ(i);const near=c=>Math.abs(r-c.r)<.03&&Math.abs(g-c.g)<.03&&Math.abs(b-c.b)<.03;if(Math.abs(n.getY(i))<.5){if(near(f))a.setXYZ(i,t.r,t.g,t.b);else if(near(lf))a.setXYZ(i,lt.r,lt.g,lt.b)}}a.needsUpdate=true};
  for(const i of RN){rec(N(RID(i)+'_Walls'),STY[i].wall,pal[i],STY[i].low,[0x8fa88a,0x6f98a4,0xb9824a,0x96606c][i]);const w=mb(RID(i)+'_WallpaperFrieze',b=>{const c=[0xa8523c,0x3f6470,0xb7853a,0x7a4a68][i];for(const z of[-.21])b.box('matte',c,[ROOMW-.17,.07,.006],[ROOMW/2,FY+2.36,z],{ch:0});for(const x of[.079,ROOMW-.079]){b.box('matte',c,[.006,.07,5.7],[x,FY+2.36,-3.07],{ch:0});for(let k=0;k<19;k++)b.box('matte',0xf3e6c4,[.008,.034,.034],[x,FY+2.36,-.4-k*.3],{r:[PI/4,0,0],ch:0});for(let k=0;k<14;k++)b.box('matte',c,[.004,1.2,.012],[x,FY+1.66,-.5-k*.4],{ch:0,j:0})}});N(RID(i)+'_Shell').add(w)}rec(N('FrontHouse_Walls'),0xe0c791,0xe9d8b4,0x8a5a34,0x7a4630)}
}

/* ============================================================
   15d FOOD — 朝食ビュッフェ・ルームサービスの調理
   S.buf[k]={n:残り皿数, q:仕上がり(1..3), t:出してからの秒数}
   ============================================================ */
Object.assign(DISH,{saus:{n:'ソーセージ',it:'fsaus',c:'main',p:8},burger:{n:'ハンバーガー',it:'burger',c:'main',p:14,rs:1},fries:{n:'フライドポテト',it:'fries',c:'side',p:8,rs:1},sand:{n:'サンドイッチ',it:'sand',c:'main',p:11,rs:1},ice:{n:'アイスクリーム',it:'ice',c:'side',p:8,rs:1},fruit:{n:'フルーツ',it:'fruitp',c:'side',p:6,hid:1},patty:{n:'ハンバーグ',it:'fpatty',c:'main',p:0,hid:1}});
for(const k in DISH)if(k!=='patty'&&k!=='fruit')FK[DISH[k].it]=k;
Object.assign(COOK,{saus:[4,6.5,11,16],patty:[4.5,7,11.5,16],_f:[4,7,11,16]});
Object.assign(PAN,{saus:{it:'saus',out:'fsaus',e:'ソーセージを焼く'},patty:{it:'patty',out:'fpatty',e:'ハンバーグを焼く'},_f:{it:'_f',out:'fries',e:''}});Object.assign(PANOF,{saus:'saus',patty:'patty'});
Object.assign(STLAB,{saus:'ソーセージ',patty:'ハンバーグ',potato:'冷凍ポテト',fruit:'果物',ice:'アイスクリーム',robe:'バスローブ',amen:'アメニティ',ptow:'プールタオル'});
/* ビュッフェに並ぶ8品。sv=1回の調理で増える皿数 mx=置ける最大 */
/* ビュッフェ台は東の壁ぎわ。客は西側(x=BUFW)を、南から北へ進む */const BUFX=-9.44,BUFW=-10.35,BUFZ=k=>BUF[k].z;const BUF={toast:{sv:4,z:-16.67},egg:{sv:4,z:-17.05},bacon:{sv:4,z:-17.43},saus:{sv:4,z:-17.81},crois:{sv:6,z:-18.19},fruit:{sv:6,z:-18.57},juice:{sv:6,z:-18.95},coffee:{sv:8,z:-19.35}};
const BUFK=Object.keys(BUF),BMAX=k=>(k==='juice'||k==='coffee'?12:10),BSV=k=>BUF[k].sv+(k==='toast'?UP('oven')*2:0)+(PAN[k]?UP('stove'):0);
/* 初日は品数を少なく。2日目からすべて並ぶ */
const BMENU=()=>S.day===1?['toast','egg','coffee','juice']:BUFK;
const bufN=k=>S.buf[k]?.n||0;
/* 置いておくと少しずつ冷める。保温ビュッフェで長持ち */
const BFRESH=()=>[75,120,190,400][UP('warm')];
const bufQ=k=>{const b=S.buf[k];if(!b)return 0;if(/juice|fruit|coffee/.test(k))return b.q;return Math.max(1,b.q-Math.floor(b.t/BFRESH()))};
const bufOpen=()=>S.h>=28.6&&S.h<34.4;
function bufAdd(k,n,q){const b=S.buf[k]||(S.buf[k]={n:0,q:3,t:0}),o=b.n,m=Math.min(BMAX(k),o+n);b.q=o?Math.round((bufQ(k)*o+q*n)/(o+n)):q;b.t=o?b.t*o/(o+n)*.5:0;const add=m-o;b.n=m;return add}
/* 大皿に載せる */
{const s=ACT.item,ok=(a,id)=>{const it=S.items[id],k=FK[heldOf(a)?.t];return it&&!it.by&&!a.cart&&it.t==='platter'&&k&&BUF[k]&&!/juice|coffee|fruit/.test(k)?k:null};
 ACT.item={p(a,id){const it=S.items[id],h=heldOf(a),k=ok(a,id);if(k){if((h.d.q??2)===3)return need('焦げた料理は出せない。ゴミ箱へ');if((h.d.q??2)===0)return need('まだ生焼け');const f=it.d.food||{};return f[k]||Object.keys(f).length<3?{e:`大皿に盛る（${BSV(k)}皿分）`}:need('大皿に載せられるのは3種類まで')}return s.p(a,id)},
  e(a,id){const k=ok(a,id);if(!k)return s.e(a,id);const it=S.items[id],h=heldOf(a),f={...(it.d.food||{})},o=f[k],q=(h.d.q??2)+1;f[k]=o?{n:o.n+BSV(k),q:Math.round((o.q+q)/2)}:{n:BSV(k),q};it.d={food:f};consume(a);fx('dish',at3(it.x,it.z,it.y))}}}
/* ビュッフェ台 */
ACT.buf={p(a,k){if(a.cart)return null;const h=heldOf(a),b=S.buf[k],n=DISH[k].n;if(h?.t==='platter'){const f=Object.keys(h.d.food||{});return f.length?{e:'料理を補充する（'+f.map(q=>DISH[q].n).join('・')+'）',hold:.3}:null}
  if(k==='juice'&&h?.t==='juice')return bufN(k)>=BMAX(k)?need('満タン'):{e:'サーバーにジュースを注ぐ',hold:.4};if(k==='fruit'&&h?.t==='fruitp')return bufN(k)>=BMAX(k)?need('満タン'):{e:'果物を並べる'};
  if(k==='coffee'){if(b?.b>0)return need(S.power?'コーヒーを抽出中':'停電で止まっている');return bufN(k)>=BMAX(k)-2?need('ポットは満タン'):{e:'コーヒーをいれる（8杯分）',hold:.4}}
  if(h)return null;if(bufN(k)&&bufQ(k)<2&&!/juice|fruit/.test(k))return{e:`冷めた${n}を下げる`,hold:.4};return need(bufN(k)?`${n}　残り${bufN(k)}皿`:`${n}は品切れ`)},
 e(a,k){const h=heldOf(a);if(k==='coffee'){const b=S.buf.coffee||(S.buf.coffee={n:0,q:3,t:0});b.b=[7,5,3,2][UP('coffee')];fx('coffee',COFP[1]);return}
  if(h?.t==='platter'){const f=h.d.food,L=[];for(const q in f){bufAdd(q,f[q].n,f[q].q);L.push(DISH[q].n)}h.d={};fx('dish',atA(a));fx('!done',null,['ビュッフェに補充した',L.join('・')]);rate('food',4.7,.03);return}
  if(h?.t==='juice'||h?.t==='fruitp'){bufAdd(k,BSV(k),3);consume(a);fx(k==='juice'?'water':'dish',atA(a));return}
  const n=bufN(k);S.buf[k]={n:0,q:3,t:0};money(-Math.ceil(n*.5),atA(a),'廃棄');fx('bag',atA(a))}};
/* まな板:野菜→サラダ 果物→盛り合わせ パン→サンドイッチ 焼いたハンバーグ→ハンバーガー */
ACT.chop={p(a){const t=heldOf(a)?.t;return t==='veg'?{e:'野菜を切ってサラダにする',hold:1}:t==='fruit'?{e:'果物を切って盛り合わせる',hold:1}:t==='bread'||t==='ham'?((t==='ham'?S.stock.bread:S.stock.ham)<=0?need(t==='ham'?'パンの在庫がない':'ハムの在庫がない'):S.stock.veg>0?{e:'パンに野菜とハムをはさんでサンドイッチにする',hold:1}:need('野菜の在庫がない')):t==='fpatty'?(heldOf(a).d.q===3?need('焦げている。ゴミ箱へ'):S.stock.bread>0?{e:'パンにはさんでハンバーガーにする',hold:.9}:need('パンの在庫がない')):null},
 e(a){const h=heldOf(a),t=h.t,q=h.d.q??2;consume(a);if(t==='veg')give(a,'salad',{q:2});else if(t==='fruit')give(a,'fruitp',{});else if(t==='bread'||t==='ham'){S.stock.veg--;S.stock[t==='ham'?'bread':'ham']--;give(a,'sand',{q:2})}else{S.stock.bread--;give(a,'burger',{q})}fx('chop',CHOPP)}};
ACT.ice={p(a){return heldOf(a)||a.cart||!S.doors.freezer?null:S.stock.ice>0?{e:'アイスクリームを盛る',hold:.7}:need('アイスクリームの在庫なし')},e(a){S.stock.ice--;give(a,'ice',{q:2});fx('dish',atA(a))}};
{const s=ACT.bin;ACT.bin={p(a,g){const h=heldOf(a);return h&&/^(saus|patty|fpatty|potato|fruit|fruitp)$/.test(h.t)||h?.t==='platter'&&Object.keys(h.d.food||{}).length?{e:'捨てる'}:s.p(a,g)},e(a,g){const h=heldOf(a);if(h.t==='platter'){h.d={};fx('bag',atA(a));return}return s.e(a,g)}}}
/* 客室の机にトレーを置く */
ACT.rst={p(a,i){const g=guestIn(+i),h=heldOf(a);return g?.order&&g.req?.k==='rs'&&h?.t==='tray'&&!h.d.dirty?{e:'テーブルに料理を置く'}:null},e(a,i){const g=guestIn(+i);if(!g.tb)g.tb=rsTable(g);guestExec(g,a)}};
const RSTN=i=>LUX(i)?'_Dining':'_Desk';const rsTable=g=>{const i=g.room,p=N(RID(i)+RSTN(i)).getWorldPosition(new THREE.Vector3());return[p.x+(LUX(i)?0:RXL(i,1)>RXL(i,0)?.02:-.02),RY(i)+(LUX(i)?.76:.785),p.z+(LUX(i)?0:.06),0]};
const RSM=[['burger','fries'],['pizza','juice'],['sand','coffee'],['pizza','choco'],['bpot','latte'],['waffle','latte'],['cake','ice'],['pie','choco'],['crois','latte']];
function rsOrder(g){const o=[...PICK(S.day>1?RSM:RSM.slice(2,7))];if(g.ty==='vip')return['steak','pie','latte'];if(CHANCE(.2)&&!o.includes('ice'))o.push('ice');return o}
/* 時間経過:冷める・抽出・自動コーヒーマシン・アイスが溶ける・閉店時の廃棄 */
function foodTick(dt){for(const k in S.buf){const b=S.buf[k];if(b.n)b.t+=dt;if(b.b>0&&S.power&&(b.b-=dt)<=0){b.b=0;bufAdd('coffee',8,3);fx('ping',COFP[1])}}
 if(UP('coffee')>=2&&S.power&&bufOpen()&&BMENU().includes('coffee')&&bufN('coffee')<4&&!(S.buf.coffee?.b>0))(S.buf.coffee??={n:0,q:3,t:0}).b=5;
 for(const it of Object.values(S.items)){const c=it.t==='ice'?it:it.t==='tray'&&it.d.food?.ice&&!it.d.dirty?it:null;if(!c)continue;it.mt=(it.mt||0)+dt;if(it.mt>70){if(it.t==='ice'&&it.d.q>1)it.d={q:1};else if(it.t==='tray'&&it.d.food.ice>2)it.d={...it.d,food:{...it.d.food,ice:2}}}}
 if(S.h>=34.7&&!S.bufEnd){S.bufEnd=1;let n=0;for(const k in S.buf){n+=/juice|coffee/.test(k)?0:S.buf[k].n;S.buf[k]={n:0,q:3,t:0}}if(n>0){const c=Math.ceil(n*.7);money(-c,[-9.6,1.4,-17.8],'廃棄');note(`朝食の残り ${n}皿を廃棄（-$${c}）`)}}else if(S.h<34)S.bufEnd=0}

/* ---------- 見た目 ---------- */
const BV_={};
function buildFood(){/* 台の上の飾りを片付けて、8つの配膳口を並べる */const v=new THREE.Vector3(),y=FA+.925,dl=[];for(const n of['Buffet_SoupWarmer_1','Buffet_SoupWarmer_2','Buffet_BreadBasket_1','Buffet_BreadBasket_2','Buffet_PlateStack'])dl.push(N(n));for(const n of dl)n?.traverse(o=>{const i=acts.indexOf(o);if(i>=0)acts.splice(i,1)});
 root.traverse(o=>{if(!/^Restaurant_(Chafing(Dish|Food|Lid)|JuiceServer|Stack|Fruit|Buffet_(Food|Bread)|Bread|Serving)|^Food_(Toast|Fruit|Bread|Croissant)/.test(o.name))return;o.getWorldPosition(v);0});dl.filter(Boolean).forEach(hideO);
 const Z=zones.Restaurant.i;for(const k of BUFK){const s=G('Buffet_'+k);if(k!=='coffee'){s.position.set(BUFX,y,BUF[k].z);s.rotation.y=-PI/2;Z.add(s);if(k==='juice')s.add(mb('Buffet_Juice_Server',b=>{b.cyl('metal',0xc9c4b6,.088,.096,.05,[0,.025,0],{seg:18}).cyl('metal',0xc9c4b6,.078,.078,.03,[0,.39,0],{seg:18}).sph('metal',0xd8b667,.018,[0,.42,0],[1,1,1],8,6).box('metal',0xc9c4b6,[.02,.02,.06],[0,.075,.1],{ch:.004}).cyl('glass',0xffffff,.072,.072,.32,[0,.215,0],{seg:18,open:true})}));
   else if(k==='toast'||k==='crois')s.add(mb('Buffet_Toast_Basket',b=>{b.box('woodraw',0xb08a56,[.36,.02,.26],[0,.01,0],{ch:.004});for(let r=0;r<3;r++)for(const q of[-1,1])b.box('woodraw',[0xb08a56,0x9a7444][r%2],[.36,.024,.012],[0,.032+r*.026,q*.13],{ch:.004}).box('woodraw',[0x9a7444,0xb08a56][r%2],[.012,.024,.26],[q*.176,.032+r*.026,0],{ch:.004});b.box('fabric',0xf4ecd8,[.33,.006,.23],[0,.023,0],{ch:0})}));
   else if(k==='fruit')s.add(mb('Buffet_Fruit_Stand',b=>b.lathe('gloss',0xf4eee0,[[0,0],[.075,0],[.07,.01],[.02,.02],[.02,.06],[.1,.085],[.17,.115],[.166,.12],[.1,.095],[0,.08]],[0,0,0],22)));
   else s.add(mb('Buffet_Chafer_'+k,b=>{b.box('metal',0xd4cfc2,[.36,.075,.32],[0,.085,0],{ch:.012,wear:.2}).box('satin',0x2a2622,[.32,.004,.28],[0,.1235,0],{ch:0}).box('metal',0xe2ddd0,[.375,.014,.335],[0,.127,0],{ch:.004});for(const a of[-1,1]){for(const c of[-1,1])b.cyl('metal',0x8f8c81,.008,.01,.05,[a*.15,.025,c*.13],{seg:7});b.box('metal',0xb9964e,[.012,.012,.1],[a*.195,.1,0],{ch:.003})}/* 開いたふた */const q=new THREE.CylinderGeometry(.165,.165,.35,16,1,false,0,PI);q.rotateZ(PI/2);q.rotateX(-PI*.62);q.translate(0,.17,-.2);b.geo('metal',0xd8d4c8,q);{const q2=q.clone();q2.scale(-1,1,1);b.geo('metal',0xb8b4a8,q2)}b.torus('metal',0xb9964e,.024,.006,[0,.31,-.245],[-.5,0,0],2*PI,10);/* 保温の火 */b.cyl('metal',0xb9964e,.03,.034,.026,[0,.015,0],{seg:10})}));
   const lab=textPlane('Buffet_Label_'+k,.24,.07,(c,W,H)=>{c.fillStyle='#f6eed8';c.fillRect(0,0,W,H);c.strokeStyle='#2f7d78';c.lineWidth=5;c.strokeRect(4,4,W-8,H-8);c.fillStyle='#4a2a18';c.font=`700 ${H*.5}px "Zen Kaku Gothic New",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText({saus:'ソーセージ',cake:'パンケーキ',fruit:'フルーツ',juice:'ジュース'}[k]||DISH[k].n,W/2,H*.54)},256);lab.position.set(0,.045,.205);lab.rotation.x=-.35;s.add(lab)}
  const hold=G('BufFood_'+k);hold.userData.fx=true;const V=BV_[k]={s,hold,sig:''};
  if(k==='juice'){const m=mb('l',b=>b.cyl('gloss',0xf0962a,.068,.068,.3,[0,.15,0],{seg:18}));m.position.y=.058;hold.add(m);V.liq=m;s.add(hold)}else if(k==='coffee'){const c=N('Restaurant_CoffeeMachine');V.s=c;const m=G('CoffeePot');m.add(mb('pot',b=>b.cyl('metal',0xd4cfc2,.085,.095,.26,[0,.13,0],{seg:18}).sph('metal',0xd4cfc2,.085,[0,.26,0],[1,.45,1],16,8).sph('satin',0x24211d,.016,[0,.305,0],[1,1,1],8,6).box('metal',0xb9964e,[.02,.02,.07],[0,.05,.11],{ch:.004}).box('gloss',0x120c08,[.02,.18,.006],[.045,.14,.083],{r:[0,.45,0],ch:0})));m.position.set(-9.62,FA+.92,-20.95);m.rotation.y=-PI/2;Z.add(m);const w=mb('lv',b=>b.box('gloss',0xc98a4a,[.012,.17,.006],[0,.085,0],{ch:0}));w.position.set(.047,.055,.087);w.rotation.y=.45;w.userData.fx=true;m.add(w);V.liq=w;V.pot=m}else{hold.position.y=k==='toast'||k==='crois'?.026:k==='fruit'?.1:.126;s.add(hold)}
  ia('buf:'+k,V.s,V.pot)}
 /* 清掃用具室のバスローブとアメニティ */for(const F_ of[2,3]){const c=zones['Clean'+F_].i,fy_=FYS[F_-1],g=G('Cleaning_GuestShelf_'+F_,mb('gs',b=>{b.box('wood',0x5e3a22,[1.0,.86,.4],[0,.43,0],{ch:.01,wear:.35}).box('wood',0x7a4e30,[1.06,.04,.46],[0,.88,0],{ch:.01,wear:.4});for(const s of[-1,1])b.box('wood',0x6a4228,[.46,.68,.02],[s*.24,.42,.2],{ch:.012}).sph('metal',0xc9a55a,.014,[s*.05,.44,.22],[1,1,1],8,6)}));g.position.set(-19.55,fy_,-4.32);g.rotation.y=PI;c.add(g);g.updateMatrixWorld(true);dynSet(dynCol('furn'),true,-20.08,-19.02,fy_,fy_+.9,-4.55,-4.08);const A=[],R=[];for(let i=0;i<4;i++){const o=IT.robe.mk();o.scale.setScalar(.8);o.position.set(-.27,.9+(i%2)*.1,-.06+(i>1?.0:0)+(i>1?.001:0));if(i>1)o.position.y+=.2;o.rotation.y=.03*i;g.add(o);R.push(o)}for(let i=0;i<6;i++){const o=IT.amen.mk();o.scale.setScalar(.8);o.position.set(.1+(i%2)*.2,.9,-.12+Math.floor(i/2)*.12);g.add(o);A.push(o)}(RM.s_robe??=[]).push(R);(RM.s_amen??=[]).push(A);ia('stock:robe',...R);ia('stock:amen',...A);const t=plateSign('Cleaning_GuestSign','ルームサービス備品',.62,.11,'#5e2a22','#f0dca8');t.position.set(-19.55,fy_+1.5,-4.09);t.rotation.y=PI;c.add(t)}
 for(const i of RN){const o=N(RID(i)+RSTN(i));if(o)IA.push({k:'rst:'+i,o})}
}
function foodView(){for(const k of BUFK){const b=S.buf[k],V=BV_[k],n=b?.n||0;if(V.liq){V.liq.scale.y=Math.max(.02,n/BMAX(k));V.liq.visible=n>0;continue}const s=n+'/'+bufQ(k);if(s===V.sig)continue;V.sig=s;V.hold.clear();if(n)V.hold.add(foodPile(k,n,bufQ(k),0,0,0,k==='toast'||k==='crois'?1.05:k==='fruit'?1:.95,BMAX(k)))}
 for(const q of RM.s_robe)setN(q,S.stock.robe);for(const q of RM.s_amen)setN(q,S.stock.amen)}
/* 湯気:温かい料理だけ */
function foodSteam(dt){if(zone!=='Restaurant'&&zone!=='Kitchen')return;for(const k of['egg','bacon','saus'])if(bufN(k)&&bufQ(k)>1&&Math.random()<dt*1.2)puff(BUFX+RR(-.08,.08),FA+1.12,BUF[k].z+RR(-.1,.1),0xf4ead8,.7,.28)}

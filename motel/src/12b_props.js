/* ============================================================
   PROPS — 置いてある小物。使える物は本当に使えるようにし、
   使えない物は、使える物と見間違えない見た目にするか片付ける
   ============================================================ */
const PK=[];
const PKT={mugE:{n:'コップ'},glassE:{n:'グラス'},plate:{n:'皿'},bowlE:{n:'スープ皿'}};
const glassGeo=(b,full)=>{b.lathe('gloss',0xc4dfe4,[[0,.004],[.026,.004],[.028,.01],[.034,.11],[.031,.11],[.026,.014],[0,.012]],[0,0,0],12);if(full)b.cyl('gloss',0x6fb4cc,.0302,.0265,.078,[0,.053,0],{seg:12})};
IT.glassE={lab:'空のグラス',pose:'one',fp:[.2,-.22,-.42,0,0,.03,1.1],tp:[0,-.05,.04,0,0,0,1],mk:()=>mb('glassE',b=>glassGeo(b))};
IT.plate={lab:'きれいな皿',pose:'one',fp:[.19,-.22,-.43,.12,0,0,1],tp:[0,-.02,.07,0,0,0,1],mk:d=>{const g=G('plate'),p=NR_(()=>d?.b?bowl('b',0xd9c79a):plate('p',0xf4eee0,.105));p.position.y=.008;g.add(p);return g}};
{const w=IT.water.mk;IT.water.mk=d=>d?.g?mb('waterG',b=>glassGeo(b,1)):w(d);const t=IT.tray.mk;IT.tray.mk=d=>{const g=t(d);if(d?.plate&&!d.dirty&&!Object.keys(d.food||{}).length){const p=NR_(()=>plate('p',0xf4eee0,.11));p.position.set(-.08,.014,0);g.add(p)}return g}}
if(PINN){HANDS.glassE=HANDS.water;HANDS.plate=HANDS.salad||HANDS.mugE}
const gotOf=n=>S.got?.includes(n);
const capOf=k=>CAP()[k]||6;
const pkBack=t=>{const i=(S.got||[]).findLastIndex(n=>PK[n]?.t===t);if(i>=0)S.got.splice(i,1)};
ACT.pk={p(a,n){n=+n;const q=PK[n],h=heldOf(a);if(!q||a.cart)return null;if(h)return h.t===q.t&&gotOf(n)?{e:PKT[q.t].n+'を戻す'}:null;return gotOf(n)?null:{e:PKT[q.t].n+'を取る'}},
 e(a,n){n=+n;const q=PK[n];if(heldOf(a)){S.got=S.got.filter(v=>v!==n);consume(a);return}(S.got??=[]).push(n);give(a,q.t,q.d)}};
/* 在庫とつながった置き場(卵の箱、野菜の木箱、ジュース、洗濯室の棚など) */
ACT.src={p(a,k){const t=k.split('/')[0],h=heldOf(a);if(h||a.cart)return null;return S.stock[t]>0?{e:STLAB[t]+'を取る'}:need(STLAB[t]+'の在庫なし')},e(a,k){const t=k.split('/')[0];S.stock[t]--;give(a,STIT[t]||t)}};
/* 流し:グラスに水をくむ、使わなかった食器を洗って戻す */
{const s=ACT.sink;ACT.sink={p(a,g){const t=heldOf(a)?.t;return t==='glassE'?{e:'グラスに水をくむ',hold:.4}:/^(mugE|plate|bowlE)$/.test(t||'')?{e:'洗って棚に戻す',hold:.4}:s.p(a,g)},
 e(a,g){const h=heldOf(a),t=h?.t;if(!/^(glassE|mugE|plate|bowlE)$/.test(t||''))return s.e(a,g);consume(a);fx('water',PINN?[17.95,1.2,-.6]:at3(-5,-7.9));if(t==='glassE')give(a,'water',{g:1});else{const k={mugE:'mug',bowlE:'bowl'}[t];if(k&&S.stock[k]<capOf(k))S.stock[k]++;else pkBack(t)}}}}
/* 皿をトレーに敷くと、盛り付けがきれいになってチップが増える */
{const s=ACT.item;const pl=(a,id)=>{const it=S.items[id];return it&&!it.by&&!a.cart&&it.t==='tray'&&!it.d.dirty&&!it.d.plate&&heldOf(a)?.t==='plate'};ACT.item={p(a,id){return pl(a,id)?{e:'トレーに皿を敷く'}:s.p(a,id)},e(a,id){if(!pl(a,id))return s.e(a,id);const it=S.items[id];it.d={...it.d,plate:1};consume(a);fx('dish',PINN?at3(it.x,it.z,it.y):at3(it.x,it.z))}}}
const plateTip=(g,h)=>{if(!h.d.plate)return;g.sat.serve+=.25;PINN?money(3,at3(g.x,g.z,(g.y||0)+1),'tip'):money(3,g.x,g.z,'tip');note('皿の盛り付けが喜ばれた','good')};

/* 飾りの色替え。明るさの差は残して色だけ寄せる */
function tintO(o,hex,k=.85){const c=new THREE.Color(hex);o.traverse(m=>{const a=m.isMesh&&m.geometry.attributes.color;if(!a)return;m.geometry=m.geometry.clone();const q=m.geometry.attributes.color;let mx=.02;for(let i=0;i<q.count;i++)mx=Math.max(mx,q.getX(i)*.3+q.getY(i)*.6+q.getZ(i)*.1);for(let i=0;i<q.count;i++){const l=(q.getX(i)*.3+q.getY(i)*.6+q.getZ(i)*.1)/mx;q.setXYZ(i,lerp(q.getX(i),c.r*l,k),lerp(q.getY(i),c.g*l,k),lerp(q.getZ(i),c.b*l,k))}})}
function propInit(){roadSign();const each=(re,f)=>{const L=[];root.traverse(o=>{if(re.test(o.name)&&!o.userData.hide)L.push(o)});L.forEach(f);return L};const pk=(re,t,d)=>each(re,o=>{const n=PK.length;PK.push({t,d,o});ia('pk:'+n,o)});let sn=0;const src=(re,t)=>each(re,o=>ia(`src:${t}/${sn++}`,o)),bin=re=>each(re,o=>ia('bin:'+(sn++),o));
 /* 最初から重なっていた物を離す */{const mv=(n,x,z)=>{const o=N(n);if(o){o.position.x+=x;o.position.z+=z;if(o.userData.col){o.updateWorldMatrix(true,true);setCol(o.userData.col,boxOf(o),.02)}}};if(PINN){FIX.mugG.position.z=-4.30;mv('Lobby_FireTools',0,.22);each(/^(Room(103|104|203|204)_Remote|Room201_Stationery)$/,hideO);const q=N('Room202_Plant');if(q){hideO(q)}}else{mv('Lobby_Plant',0,.18);mv('Room103_Mug',-.17,0);each(/^Kitchen_ServingPlate_\d$/,hideO)}}
 pk(/^(Kitchen_DishCupboard_\d_Mug_\d+|Lobby_Mug|Lounge_Mug|Room\d+_Mug|Restaurant_Mug_\d+)$/,'mugE');
 pk(/^(Kitchen_DishCupboard_\d_Glass_\d+|Restaurant_JuiceGlass_\d+|Room\d+_Glass(_\d)?|Room\d+_ToothGlass)$/,'glassE');
 pk(/^(Kitchen_DishCupboard_\d_Plate_\d+|(Dining|Restaurant)_StackPlate_\d+|(Dining|Restaurant)_Table_\d+_Plate_\d+|Kitchen_(Rack|Serving|Shelf)Plate_\d+|Pass_Plate_\d+)$/,'plate');
 if(PINN)pk(/^(Kitchen_ShelfBowl_\d+|Restaurant_StackBowl_\d+)$/,'plate',{b:1});else pk(/^Kitchen_DishCupboard_\d_Bowl_\d+$/,'bowlE');
 src(/^(Kitchen|Food)_EggCrate$/,'egg');bin(/^(Dining|Lobby|Office|Reception|Restaurant|Vending)_TrashCan$/);
 if(PINN){src(/^Food_Crate_(Tomato|Potato|Onion|Mushroom)$/,'veg');each(/^Restaurant_JuiceServer_\d+$/,o=>/牛乳/.test(o.userData.act?.label)?hideO(o):ia(`src:juice/${sn++}`,o));src(/^Laundry_(Stock_T|FoldTowel_)/,'towel');src(/^Laundry_(Stock_S|FoldSheet_)/,'sheet');each(/^Restaurant_BusTub_\d+$/,o=>ia('ret:'+(sn++),o))}
 each(/^((Dining|Restaurant)_Table_\d+_(Salt|Pepper|Syrup)|Tool_Broom|Tool_Bucket(_\d+)?|GarbageBag_\d+|Food_Crate_(Potatoes|Apple)|(Lobby|Reception)_Suitcase_\d+)$/,hideO);if(PINN)each(/^(Restaurant_FruitBowl|Food_Fruit_\d+|Room\d+_Water)$/,hideO);
 each(/^(Kitchen_HangingPan_\d+|Kitchen_RackPot|Pantry_StockPot_\d+)$/,o=>tintO(o,0xb8683a));each(PINN?/^Kitchen_StewPot$/:/^Kitchen_StockPot$/,o=>tintO(o,0xb8683a));
 each(PINN?/^(Room\d+_HandTowel|Linen\d*_Blanket_\d+)$/:/^Room\d+_Towel_\d+$/,o=>tintO(o,0x2f5a46,.92));}
let _pv='';function propView(){const s=JSON.stringify(S.got||0);if(s===_pv)return;_pv=s;PK.forEach((q,n)=>{if(!q)return;const h=!!gotOf(n);if(!!q.o.userData.hide!==h){q.o.userData.hide=h;q.o.visible=!h;shadowDirty=true}})}

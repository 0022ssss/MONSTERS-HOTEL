/* ============================================================
   13b CORE — ゲームの状態・持ち物・置き場所・合図
   S がすべて。ホスト(1人のときは自分)だけが S を書き換え、友達には差分を送る
   ============================================================ */
/* 確認用(テスト)の機能は、単体の確認版だけ。本番のサイトでは出さず、受け付けもしない */const DEV5=!window.__W;
const GAME={on:false,fast:1,bots:0,name:'オーナー',dev:false,pause:false};
let S=null,ME=null;const actors=[];const actorOf=id=>actors.find(a=>a.id===id);
const rnd1=a=>a[Math.random()*a.length|0],isHost=()=>NET.role!=='client',R2=v=>Math.round(v*100)/100;
const hyp=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near3=(a,b,r,h=1.6)=>Math.abs(a.y-b.y)<h&&hyp(a,b)<r;
const wpos=o=>{const o_=typeof o==='string'?root.getObjectByName(o):o;if(!o_)return null;o_.updateWorldMatrix(true,false);return o_.getWorldPosition(new THREE.Vector3())};
/* 外の砂丘は高くても1階あつかい */const floorOf=(y,x,z)=>{if(x!==undefined&&y>-1.2&&!(x>INSIDE[0]&&x<INSIDE[1]&&z>INSIDE[2]&&z<INSIDE[3]))return 2;let n=0;for(const F of FALL)if(y>F.fy-.9)n=F.n;return n};
let gidN=0;const newId=()=>NET.nid?NET.nid+(gidN++).toString(36):'i'+(S.n=(S.n||0)+1).toString(36);
/* ---------- 館内にある物 → ゲームの持ち物の種類 ---------- */
const LT={'枕':'pillow','クッション':'cushion','替えのシーツ':'sheet','掛け布団':'duvet','バスタオル':'towel','畳んだタオル':'htowel','タオル':'htowel','プール用タオル':'ptowel','バスローブ':'robe','予備の毛布':'blanket','アメニティ':'amen','トイレットペーパー':'roll','洗剤':'soap','ゴミ袋':'bag','交換用の電球':'bulb','工具箱':'toolbox','バケツ':'bucket','除霊装置':'device','霊灯':'lamp','清めの塩':'salt','お札の束':'seal','モップ':'mop','掃除機':'vacuum','花束':'bouquet','ショートケーキ':'cake','天体望遠鏡':'scope','食材用トレー':'tray2','トレー':'tray','新聞':'news','読みかけの本':'book','古いスーツケース':'oldcase','宅配物':'parcel','らくだの置物':'gcamel','香水瓶':'gperf','砂の小瓶':'gsand','浄水フィルター':'filter','空調フィルター（防砂）':'afilter','ヒューズ':'fuse','プール用の薬剤':'chem','ひしゃくと桶':'ladle','古代のランプ':'glamp','釣り竿':'rod','餌箱':'bait','収穫用の籠':'basket','らくだ用ブラシ':'cbrush','ヘルメット':'helmet','ゴーグル':'goggle','サンドボード':'board','飾りの箱':'gift',
 'サーモン':'salmon','白身魚':'whitefish','マグロ':'tuna','エビ':'shrimp','冷凍エビ':'shrimp','ロブスター':'lobster','鯛':'bream','イカ':'squid','あさり':'clam','ムール貝':'mussel','ホタテ':'scallop','ラム':'lamb','鶏肉':'chicken','ひき肉':'mince','サーロイン':'beef','ローストビーフ用':'beef','ベーコン':'bacon','ハム':'ham','ソーセージ':'sausage','トマト':'tomato','レタス':'lettuce','にんじん':'carrot','ズッキーニ':'zucchini','玉ねぎ':'onion','じゃがいも':'potato','パプリカ':'paprika','アスパラガス':'aspara','バジル':'basil','きのこ':'mushroom','ブロッコリー':'broccoli','ひよこ豆':'chickpea','クスクス':'couscous','米':'rice','小麦粉':'flour','冷凍パン生地':'dough','生地':'dough','牛乳':'milk','ミルク':'milk','生クリーム':'cream','クリーム':'cream','バター':'butter','チーズ':'cheese','モッツァレラ':'cheese','卵':'egg','ヨーグルト':'yogurt','マンゴー':'mango','レモン':'lemon','ザクロ':'pome','ざくろ':'pome','オレンジ':'orange','イチジク':'fig','デーツ':'date','ナツメヤシの実':'date','スイカ':'melon','ココナッツ':'coconut','ピスタチオ':'pistachio','チョコ':'choco','蜂蜜':'honey','ナッツ':'nuts','バニラアイス':'vanilla','氷':'icecube','冷凍ベリー':'berry','いちご':'berry','クミン':'cumin','パプリカ粉':'cumin','ターメリック':'turmeric','サフラン':'saffron','シナモン':'cinnamon','プリン液':'pudmix'};
/* 種類ごとの名前・持ち方・重さ。g: 1片手 2両手 T水平に両手 L長い道具 */
const GI={device:['除霊装置','2',2],lamp:['霊灯','1'],salt:['清めの塩','1'],seal:['お札','1'],vacuum:['掃除機','L',1],mop:['モップ','L'],bag:['ゴミ袋','1'],towel:['バスタオル','2'],htowel:['タオル','2'],ptowel:['プール用タオル','2'],sheet:['シーツ','2'],duvet:['掛け布団','2'],pillow:['枕','2'],robe:['バスローブ','2'],amen:['アメニティ','1'],tray:['トレー','T'],rod:['釣り竿','L'],board:['サンドボード','2'],basket:['収穫用の籠','2'],bucket:['バケツ','1'],glamp:['古代のランプ','1'],toolbox:['工具箱','1',1],oldcase:['古いスーツケース','1',2],parcel:['宅配物','2',1],bait:['餌箱','1'],
 plate:['皿','1'],glass:['グラス','1'],dish:['料理','1'],dplates:['使い終わった食器','T'],case:['宿泊客の荷物','1',2],dsheet:['汚れたシーツ','2'],dtowel:['使用済みタオル','2'],trash:['ゴミ','1'],mugE:['空のカップ','1'],shard:['割れた食器','1'],fbag:['いっぱいのゴミ袋','1',1],lost:['忘れ物','1'],fish:['魚','2'],gem:['宝石','1'],treasure:['宝','2',1],hose:['水のバケツ','1',1],scissors:['大きなはさみ','1'],detector:['霊の探知機','1'],shovel:['シャベル','L'],akey:['古代の鍵','1'],flute:['蛇使いの笛','1'],jar:['蛇のつぼ','2',1],curse:['呪物','2'],kmeat:['ケバブの肉','1'],pita:['ピタパン','1'],wood:['薪','2',1],feed:['らくだの餌','2'],saddle:['鞍','2',1],bkey:['バギーの鍵','1'],torchs:['松明','1'],unit2:['大型捕獲装置','2',2],net:['すくい網','L'],aroma:['アロマオイル','1'],statue:['守護像のかけら','2'],mint:['ミント','1'],pasta:['パスタ','1'],bread:['パン','1'],cbean:['コーヒー豆','1'],parasol:['パラソル','L']};
const itN=i=>{if(!i)return'';const d=i.d||{};if(i.t==='dish')return(d.Q!=null&&d.Q!==2&&!DN[d.f]?.drk&&HEAT.test(DN[d.f]?.m||'')&&DN[d.f].m!=='pot'?QN4[d.Q]:'')+(DN[d.f]?.n||'料理')+(d.dn!=null&&d.Q!==3?'（'+DNN4[d.dn]+'）':'');if(i.t==='bag'&&d.n)return'ゴミ袋（'+d.n+'）';if(i.t==='lost')return['忘れ物の腕時計','忘れ物の手帳','忘れ物のぬいぐるみ'][(d.k|0)%3]+(d.no?'（'+d.no+'号室）':'');if(d.n)return d.n;if(/^key\d/.test(i.t))return i.t.slice(3)+'号室の鍵';if(ING[i.t])return(d.h?QN4[QCl(d.q??1.1)]:d.c?'切った':'')+ING[i.t].n;return GI[i.t]?.[0]||GTN[i.t]||'物'};
const gripOf=t=>/^key/.test(t)?'1':GI[t]?.[1]||'1',wtOf=t=>GI[t]?.[2]||0,BIGH=/^(case|mop|vacuum|tray|dplates|net|rod|shovel|parasol|basket|board|saddle|wood|unit2)$/,two_=t=>BIGH.test(t);/* 大きい物は両手で1つだけ。ほかは左右の手に1つずつ(ランク4と同じ) */
/* 仕事で使う物だけを持てるようにする。飾りの小物は、触ると少し動くだけ */
const TOOLT=/^(towel|pillow|sheet|robe|amen|news|bouquet|bulb|bag|mop|vacuum|device|lamp|salt|seal|bucket|toolbox|tray|chem|filter|rod|basket|board|cbrush|glamp|gem|gcamel|gperf|gsand|bait)$/,FOODZ=/^(Kitchen|Store|Recv|FoodB|MStore|Market)$|^Pantry/;
const canTake=(n,t,z)=>{const r=/^(Room|Nook|Lounge|Majlis|Royal|Vip|VIP|Banquet|Pool$|Tour|Library|Star)/.test(z||'');if(/^key\d/.test(t)||/^Fridge_/.test(n))return true;if(t==='ladle')return z==='Spa';if(r)return false;if(t==='dish')return/^Cafe|^Restaurant/.test(z||'');if(TOOLT.test(t))return true;const i=COOKS.has(t);return i&&(!z||FOODZ.test(z)||t==='choco'||z==='Restaurant'&&/^(mango|berry)$/.test(t))};
const COOKS=new Set('whitefish|basil|lemon|salmon|butter|tuna|lettuce|shrimp|onion|lobster|rice|mussel|saffron|potato|paprika|pasta|clam|squid|flour|milk|bream|tomato|kmeat|pita|lamb|chicken|carrot|cumin|couscous|zucchini|chickpea|dough|mince|turmeric|nuts|honey|choco|pistachio|vanilla|mango|cream|melon|orange|date|coconut|egg|cheese|mint|icecube|pome|cbean|berry|beef|aspara|bread|dough|fig|date|bacon|sausage|ham|mushroom|mugE'.split('|'));/* 料理に使う食材 */
/* 触ると少し動く */const TW=new Map();function touchAct(o,l){const a=o.userData.act;a.grab=null;a.label=l+'に触る';a.touch=1;a.use=()=>{if(TW.has(o))return;TW.set(o,{t:0,p:o.position.clone(),q:o.quaternion.clone()});sfx(/皿|ボウル|グラス|カップ|フォーク|ナイフ|スプーン|ドーム|ポット|ケトル|セット/.test(l)?'dish':'cloth',o)}}
const touchTick=dt=>{for(const [o,w] of TW){w.t+=dt;const u=Math.min(1,w.t/.55),k=(1-u)*(1-u);o.position.copy(w.p);o.quaternion.copy(w.q);if(u<1){o.position.y+=Math.sin(Math.min(1,u*2.4)*PI)*.012;o.rotateZ(Math.sin(u*17)*.075*k);o.rotateY(Math.sin(u*11)*.06*k)}else TW.delete(o);o.updateMatrix();o.updateMatrixWorld(true)}};
const SRC={},SRCT={},GTN={};
const TNM=new Set();for(const o of acts){const u=o.userData;if(u.act.grab!=='hold'||!u.item||u.act.use)continue;let n=o.name;while(SRC[n])n+='_';o.name=n;const l=u.item.label,kd=u.kind||'';let t=/^key/.test(kd)?kd:kd==='gem'?'gem':kd==='food'?'dish':/^Linen6F_Sheets/.test(n)?'ptowel':kd==='carkey'?'carkey':LT[l]||'x_'+l;if(!canTake(n,t,zoneOf(wpos(o)))){let m=n;while(SRC[m]||TNM.has(m))m+='_';o.name=m;TNM.add(m);touchAct(o,l);continue}if(!GI[t]&&!/^key/.test(t))GTN[t]=l;SRC[n]={o,n,t,l,par:o.parent,w:wpos(o),ry:new THREE.Euler().setFromQuaternion(o.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y,sc:o.getWorldScale(new THREE.Vector3()).x,z:zoneOf(wpos(o)),f:u.foodId,m:u.item};(SRCT[t]??=[]).push(n)}
/* 形だけを写し取る(まとめ描き用の印は持ち込まない) */
function cloneO(o){const q=o.isMesh?new THREE.Mesh(o.geometry,o.material):new THREE.Group();q.position.copy(o.position);q.quaternion.copy(o.quaternion);q.scale.copy(o.scale);q.castShadow=false;q.receiveShadow=!!o.receiveShadow;for(const c of o.children)if(!c.isLight&&!c.userData.batch&&c.material!==HITM)q.add(cloneO(c));return q}
const srcClone=(n,k=1)=>{const s=SRC[n];if(!s)return null;const g=new THREE.Group(),q=cloneO(s.o);q.position.set(0,0,0);q.quaternion.identity();q.scale.setScalar(s.sc*k);g.add(q);return g};
/* ---------- 置き場所(枠) ---------- */
const HS={};for(const h of HOLD){HS[h.id]=h;if(h.by?.userData.act?.touch){h.fix=1;h.by=null}let p=h.parent,d=false;for(;p;p=p.parent)if(p===g_cart||/^Dumbwaiter/.test(p.name))d=true;h.dyn=d;h.src=h.by?.name||null;if(h.src&&SRC[h.src])SRC[h.src].slot=h.id}
const _sv=new THREE.Vector3(),_sq=new THREE.Quaternion(),_se=new THREE.Euler();
const TRP=[[-.1,.022,.05],[.115,.022,.07],[.15,.022,-.085],[-.01,.022,-.09]];
function slotPos(at){if(!at)return null;if(at[0]==='@'){const [id,k]=at.slice(1).split(':'),t=S.items[id];if(!t)return null;let b=t;if(t.at){b=slotPos(t.at)||t}const p=TRP[k]||TRP[0],c=Math.cos(b.r),s=Math.sin(b.r);return{x:b.x+p[0]*c+p[2]*s,y:b.y+p[1],z:b.z-p[0]*s+p[2]*c,r:b.r}}
 const h=HS[at];if(h){if(h.wc&&!h.dyn)return h.wc;_sv.copy(h.p);h.parent.updateWorldMatrix(true,false);h.parent.localToWorld(_sv);_se.setFromQuaternion(h.parent.getWorldQuaternion(_sq),'YXZ');const r={x:_sv.x,y:_sv.y,z:_sv.z,r:_se.y+h.ry};if(!h.dyn)h.wc=r;return r}return GS_[at]||null}
/* ゲームで足した置き場所 */const GS_={};
let ATV=-1,ATM={};const atMap=()=>{if(ATV===S.iv)return ATM;ATV=S.iv;ATM={};for(const id in S.items){const a=S.items[id].at;if(a)ATM[a]=id}return ATM};
const occOf=at=>{const id=atMap()[at];if(id)return id;const h=HS[at];if(h?.fix)return'fix';if(h?.src&&SRC[h.src]&&!S.tk[h.src])return'src:'+h.src;return null};
const touchI=()=>{S.iv=(S.iv||0)+1};
/* ---------- 物を作る・動かす ---------- */
function mkItem(t,d={},p={}){const id=newId();S.items[id]={id,t,d,x:p.x||0,y:p.y||0,z:p.z||0,r:p.r||0,at:p.at||null,by:null};if(p.at){const q=slotPos(p.at);if(q)Object.assign(S.items[id],{x:q.x,y:q.y,z:q.z,r:q.r})}touchI();return S.items[id]}
function delItem(id){const i=S.items[id];if(!i)return;for(const a of actors){if(a.held===id){a.held=a.held2||null;a.held2=null}if(a.held2===id)a.held2=null}if(/^(tray|basket)$/.test(i.t))for(const k in S.items)if(S.items[k].at?.startsWith('@'+id+':'))delete S.items[k];delete S.items[id];touchI()}
const heldOf=a=>a&&a.held?S.items[a.held]||null:null,held2Of=a=>a&&a.held2?S.items[a.held2]||null:null,hasT=(a,...t)=>{const h=heldOf(a);return h&&t.includes(h.t)?h:null},anyT=(a,t)=>{const h=heldOf(a),q=held2Of(a);return h?.t===t?h:q?.t===t?q:null};
const say=(a,t,c)=>{if(!t)return;if(a===ME)gToast(t,c);else if(a?.kind==='remote')NET.fxTo(a.id,'toast',0,t)};
const note=(t,c)=>{fx('note',0,t+(c?'|'+c:''))};
/* 手に持てるか。大きい物・重い物は1つ、片手で持てる物は2つまで */
const canHold=(a,t)=>{const h=heldOf(a);if(a.cart!=null||a.veh)return'いまは持てません';if(!h)return'';if(a.held2)return'両手がふさがっています（G で置く）';const w=a.kind==='bot'?t=>gripOf(t)!=='1'||wtOf(t)>1:two_;if(w(t)||w(h.t))return'先に、持っている物を置いてください（G）';return''};
function giveTo(a,i){if(a.held&&a.held!==i.id){if(a.kind==='bot'){a.held2=a.held;a.held=i.id}else a.held2=i.id}else a.held=i.id;/* 2つ目は空いた左手へ */i.by=a.id;i.at=null;a.re=T+.4;touchI();fx('take',i,i.t)}
function give(a,t,d,from){const e=canHold(a,t);if(e){say(a,e);return null}const i=mkItem(t,d,from||{x:a.x,y:a.y+1,z:a.z});i.from=from?1:0;giveTo(a,i);return i}
function takeItem(a,id){const i=S.items[id];if(!i||i.by)return false;const e=canHold(a,i.t);if(e){say(a,e);return false}giveTo(a,i);return true}
// S.tk は最後の一食を取ったときだけ立てる。以前のセーブでも空の棚を維持する。
const portionsLeft=n=>S.tk[n]?0:(S.portions?.[n]??(SRC[n]?.o.userData.supply?3:1));
function usePortion(n){
 const left=portionsLeft(n)-1;
 if(left>0)(S.portions??={})[n]=left;
 else{S.tk[n]=1;if(S.portions)delete S.portions[n]}
 S.tkv=(S.tkv||0)+1;touchI()
}
function takeSrc(a,n){const s=SRC[n];if(!s||S.tk[n])return false;const e=canHold(a,s.t);if(e){say(a,e);return false}usePortion(n);const d=s.t==='dish'?{f:s.f,q:1,s:n}:{s:n};if(s.t==='gem')d.c=+n.slice(-1);const i=mkItem(s.t,d,{x:s.w.x,y:s.w.y,z:s.w.z,r:s.ry});giveTo(a,i);if(ING[s.t])S.used=(S.used||0)+ING[s.t].c;return true}
function dropI(a,i,p,at){if(!i)return;const id=i.id;if(a.held===id){a.held=a.held2||null;a.held2=null}else if(a.held2===id)a.held2=null;i.by=null;i.at=at||null;if(at){const q=slotPos(at);if(q)p=q}if(p)Object.assign(i,{x:R2(p.x),y:p.y,z:R2(p.z),r:p.r||0});a.re=T+.4;touchI();fx('set',i,i.t)}
const fwd=a=>a.kind==='bot'?[Math.sin(a.yaw),Math.cos(a.yaw)]:[-Math.sin(a.yaw),-Math.cos(a.yaw)];const freeHand=(a,i)=>{const [s,c]=fwd(a);let k=.5;if(nBlock(a.x+s*k,a.z+c*k,a.y,.1))k=.1;dropI(a,i,{x:a.x+s*k,y:gndY(a.x+s*k,a.z+c*k,a.y),z:a.z+c*k,r:a.yaw})};
const gndY=(x,z,y)=>Math.max(groundAt(x,z,y+.12),gnd(x,z,y),-11);
/* ---------- 合図(音・粒・知らせ)。ホストが鳴らしたものを、友達にも送る ---------- */
const FXP={};function fx(n,p,arg){const q=p&&p.x!==undefined?[R2(p.x),R2(p.y),R2(p.z)]:p||0;NET.fx(n,q,arg);fxPlay(n,q,arg)}
function fxPlay(n,p,arg){const o=Array.isArray(p)?p:null;if(FXP[n])FXP[n](o,arg);else sfx(n,o||undefined,arg)}
const V3A=p=>({x:p[0],y:p[1],z:p[2]});
/* ---------- お金と評価 ---------- */
const fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
function earn(n,why,p){n=Math.round(n);S.money+=n;S.sum[why]=(S.sum[why]||0)+n;S.tot[why]=(S.tot[why]||0)+n;if(n>0&&p)fx('cash',p,'+'+fmt(n));}
const RK=['clean','food','serve','equip','safe','act'],RN={clean:'清潔さ',food:'料理',serve:'接客',equip:'設備',safe:'安全性',act:'アクティビティ'};
const stars=()=>RK.reduce((s,k)=>s+S.rate[k],0)/6;const rateUp=(k,v)=>{S.rate[k]=clamp(S.rate[k]+(v>0?v*(1+.15*UP('lobby')):v),1,5)};
/* ---------- 1日の流れ。実時間は約18分 ---------- */
const HSEG=[[14,16,78],[16,20,238],[20,23,166],[23,24,26],[0,5,132],[5,8,199],[8,11,174],[11,14,66]];/* 1時間の長さの割り振りはランク4と同じ比率 */const hSpeed=h=>{for(const [a,b,s] of HSEG)if(h>=a&&h<b)return(b-a)/s;return 1/60};
const PHN=h=>h>=14&&h<16?'開店準備':h>=16&&h<19?'チェックイン':h>=19&&h<22?'夕食とルームサービス':h>=22?'スパと夜の営業':h<5?'深夜':h<8?'朝食の準備':h<11?'チェックアウト':'客室清掃と補充';
const hrs=()=>{const h=S.h-14;return h<0?h+24:h};/* その日の14時からの経過時間 */
const S0=()=>({v:1,n:0,day:1,h:14,money:3000,rate:{clean:3,food:3,serve:3,equip:3,safe:3,act:3},items:{},iv:0,tk:{},portions:{},guests:{},mon:{},orders:{},rooms:ROOMS_.map(r=>({no:r.no,st:'ok',bed:0,bs:0,tw:1,am:1,by:null})),stains:{},st:{},bd:{},veh:{},req:{},sum:{},tot:{},upg:{},dex:{},fdex:{},tdex:{},rec:{},fruit:{},ev:{},evs:{},pool:{d:.1,q:1,t:0,on:1},spa:{b:1,aroma:.5,d:0,heat:1},ruin:{},storm:{s:0,t:0,out:0,sh:0},lau:{w:[],d:[]},dw:{},chute:0,plates:24,glass:24,dplates:0,buf:{},k4:1,menu:[],roles:{},fac:{},stat:{co:0,rev:0,fail:0,mon:0,dish:0,fish:0},used:0,boss:0,danger:0,seen:{},rv:[],camp:{fire:0,wood:0,set:0},tut:0});
/* 物の種類→名前(食材) と 料理は 15c で定義 */

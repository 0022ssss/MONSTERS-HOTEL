/* ============================================================
   共通65 SUPPLY — ランク3・4:ハム / ランク3:2階・3階のリネン庫にゴミ袋・バスローブ・アメニティ
   ============================================================ */
if(BOOK_STAGE>2){IT.ham={...IT.bacon,lab:'ハム',mk:()=>mb('ham',b=>{b.cyl('satin',0xf6ecdc,.062,.062,.005,[0,.003,0],{seg:16});for(let i=0;i<4;i++){const x=-.021+i*.014;b.cyl('satin',0xe8a0a0,.042,.042,.006,[x,.012+i*.005,0],{seg:16,r:[0,0,-.16]}).cyl('satin',0xf4c4c0,.034,.034,.0066,[x,.0125+i*.005,0],{seg:16,r:[0,0,-.16]})}})};QHO.ham=QHO.fegg;STLAB.ham='ハム';S.stock.ham??=CAP().ham;
 /* 冷蔵庫:ソーセージとハンバーグの間 */const U0=QFR.find(u=>u.key==='fridge'),g=G('Fridge_Ham');{const o=IT.ham.mk();o.position.y=1.515;g.add(o)}U0.g.add(g);FIX.fridge.ham=g;const w=BOOK_STAGE===3?1.1:1.2;U0.L.push(qRow(g,'ham',BOOK_STAGE===3?-.035:.185,BOOK_STAGE===3?-.035:.185,-.1,.18,.12,.13,3));ia('stock:ham',g);g.visible=false}
{const f=simTick;simTick=function(dt){if(BOOK_STAGE>2&&!isFinite(S.stock.ham))S.stock.ham=CAP().ham;f(dt)}}
const QSP=[];if(BOOK_STAGE===3){
 /* 大皿と重なっていた卵のケースは、同じ台の下の段へ */{const e=N('Kitchen_EggCrate');qUnb(e);e.position.y-=.62;e.position.x+=.12}
 for(const [n,x,z,F] of[['Linen2',1.95,-.45,FB],['Linen3',-1.45,-4.45,FC]]){for(const i of[3,4,5,6])qGone(N(n+'_Blanket_'+i));const y1=N(n+'_Blanket_3').getWorldPosition(qV()).y,y2=N(n+'_Blanket_5').getWorldPosition(qV()).y,c=zones[n].i,bags=[],R=[],A=[],put=(o,X,y,Z,r)=>{o.position.set(X,y,Z);o.rotation.y=r;o.traverse(m=>{m.userData.fx=true});c.add(o);return o};
  for(let i=0;i<4;i++){const b=mb('BagBox',k=>k.box('satin',0x2c3a34,[.24,.15,.17],[0,.075,0],{ch:.012}).box('matte',0xe8dcc0,[.17,.07,.003],[0,.08,.0865],{ch:0}).box('matte',0x3a3a3e,[.12,.018,.09],[0,.156,0],{ch:.006}));bags.push(put(b,x-.44+i*.29,y1,z,PI))}
  for(let i=0;i<4;i++){const o=IT.robe.mk();o.scale.setScalar(.8);R.push(put(o,x+.42-(i%2)*.3,y2+Math.floor(i/2)*.09,z,PI))}for(let i=0;i<6;i++){const o=IT.amen.mk();o.scale.setScalar(.8);A.push(put(o,x-.14-(i%3)*.17,y2,z+(i>2?.1:-.09),PI))}
  ia('stock:bag',...bags);ia('stock:robe',...R);ia('stock:amen',...A);QSP.push(['bag',bags],['robe',R],['amen',A]);const t=plateSign(n+'_Sign2','ゴミ袋・ローブ・アメニティ',1.0,.16,'#7a3a3a');t.position.set(x,F+1.955,z-.24);t.rotation.y=PI;t.traverse(m=>m.userData.fx=true);c.add(t)}
 root.updateMatrixWorld(true);const f=itemsView;let t=0;itemsView=function(dt,me){f(dt,me);if((t-=dt)>0)return;t=.2;const cp=CAP();for(const [k,L] of QSP){const n=Math.ceil(S.stock[k]/cp[k]*L.length);L.forEach((o,i)=>o.visible=i<n)}}}

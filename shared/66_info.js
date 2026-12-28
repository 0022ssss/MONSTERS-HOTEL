/* ============================================================
   共通66 INFO — 食材の箱の運び先と、いま遊んでいる人数
   ============================================================ */
/* ---- 参加している人数(ポーズ画面の上の方) ---- */
{const card=document.querySelector('#pause .card'),h=card.querySelector('h3'),t=document.createElement('h3'),p=document.createElement('p');t.id='plT';p.id='plL';p.style.cssText='margin:0 0 10px;line-height:1.7';card.insertBefore(t,h);card.insertBefore(p,h);let sig='',w=0;
 const f=itemsView;itemsView=function(dt,me){f(dt,me);if((w-=dt)>0)return;w=.4;draw_()};
 const draw_=()=>{const P=actors.filter(a=>a.kind!=='bot'),b=actors.length-P.length,g=[P.length,b,NET.role,...P.map(a=>a.name)].join('|');if(g===sig)return;sig=g;t.textContent=`参加人数　${P.length} / 6人`;
  p.textContent=P.map(a=>a===ME?(a.name&&a.name!=='あなた'?a.name+'（自分）':'自分'):a.name||'ゲスト').join('・')+(b?`　＋BOT ${b}体`:'')+(NET.role==='solo'?'　（ひとりで遊んでいます）':P.length>=6?'　（満員）':`　（あと${6-P.length}人入れます）`)};
 new MutationObserver(()=>{sig='';draw_()}).observe($('pause'),{attributes:true,attributeFilter:['hidden']})}
/* ---- 食材の箱:持つと、冷蔵庫の上に札が出て、足あとの光が案内する ---- */
if(typeof IT!=='undefined'&&IT.crate){IT.crate.lab='食材の箱（厨房の冷蔵庫へ）';
 const has=a=>['held','held2'].some(k=>S.items[a[k]]?.t==='crate'),left=()=>Object.values(S.items).filter(i=>i.t==='crate').length;
 {const f=guideOf;guideOf=function(t,a){if(t.k!=='crate')return f(t,a);const h=has(a),p=standOf('fridge'),c=Object.values(S.items).filter(i=>i.t==='crate'&&!i.by).sort((x,y)=>Math.hypot(x.x-a.x,x.z-a.z)-Math.hypot(y.x-a.x,y.z-a.z))[0];return{title:`搬入口　食材を運ぶ（残り${left()}箱）`,st:['搬入口で食材の箱を持つ','厨房の冷蔵庫へ運ぶ','冷蔵庫に向けて E 長押しでしまう'],cur:h?(Math.hypot(a.x-p[0],a.z-p[1])<2.2?2:1):0,to:h?p:c?standOf('item:'+c.id):p}}}
 /* 隣の冷凍庫に向けても、しまえる */if(ACT.freezer){const z=ACT.freezer;ACT.freezer={...z,p:(a,g)=>S.items[a.held]?.t==='crate'?ACT.fridge.p(a,g):z.p(a,g),e:(a,g)=>S.items[a.held]?.t==='crate'?ACT.fridge.e(a,g):z.e(a,g)}}
 const cv=document.createElement('canvas');cv.width=384;cv.height=128;const g=cv.getContext('2d');g.font='700 42px "Zen Kaku Gothic New",sans-serif';g.fillStyle='rgba(20,14,10,.9)';g.beginPath();g.roundRect(6,6,372,82,18);g.fill();g.beginPath();g.moveTo(170,86);g.lineTo(214,86);g.lineTo(192,122);g.fill();g.strokeStyle='#8fe08a';g.lineWidth=6;g.beginPath();g.roundRect(9,9,366,76,16);g.stroke();g.fillStyle='#8fe08a';g.textAlign='center';g.textBaseline='middle';g.fillText('食材の箱はここへ',192,49,340);
 const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({name:'FX_CrateMark',map:tx,transparent:true,depthTest:false,depthWrite:false,fog:false}));s.name='FX_CrateMark';s.renderOrder=30;s.visible=false;scene.add(s);
 let was=false;const f=itemsView;itemsView=function(dt,me){f(dt,me);const h=has(ME);if(h&&!was&&!gdTask){gdTask='crate';gdT=T;gdRe=0}was=h;s.visible=h&&!free;if(!h)return;const p=iaPos('fridge');if(!p){s.visible=false;return}const y=p.y+1.25+.05*Math.sin(T*3),d=Math.hypot(cam.position.x-p.x,cam.position.z-p.z),k=clamp(d*.11,.34,2.6);s.position.set(p.x,y,p.z);s.scale.set(k*3,k,1)}}

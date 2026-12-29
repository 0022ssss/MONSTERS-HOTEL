/* ============================================================
   19c BOOK — 置いてある本(運用書・調理書)、台帳、早送り、休業、BOTの担当、BGM
   本の画面そのものは book/ と shared/90_book.js から組み立てて、このあとに入る
   ============================================================ */
const BOOKV={};{const POS={ops:[-6.34,F1.fy+1.047,12.42,-PI/2],cook:[-13.36,F2.fy+.907,-3.9,0]};
 const tx=(t,bg)=>{const c=document.createElement('canvas');c.width=192;c.height=240;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,192,240);for(let i=0;i<260;i++){g.fillStyle=`rgba(${i%2?'255,230,190':'0,0,0'},.05)`;g.fillRect((i*73)%192,(i*131)%240,6+(i%9),2+(i%4))}g.strokeStyle='#c99b52';g.lineWidth=4;g.strokeRect(12,12,168,216);g.fillStyle='#e6d6ac';g.fillRect(42,48,108,92);g.fillStyle='#2b1d14';g.textAlign='center';g.font='32px "Klee One","YuKyokasho",serif';g.fillText(t,96,104);const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=4;return m};
 for(const k in POS){const [x,y,z,r]=POS[k],g=new THREE.Group(),cv=k==='cook'?0x2f3d31:0x4a2a22,W=.215,H=.27,n=k==='cook'?'調理書':'運用書';g.name='Book_'+k;g.add(mb('Book_'+k+'_Body',b=>{b.box('matte',cv,[W,.007,H],[0,.0035,0],{ch:.002}).box('matte',0xd9c89c,[W-.014,.026,H-.016],[.003,.02,0],{ch:.002}).box('matte',cv,[W,.007,H],[0,.0365,0],{ch:.002}).box('matte',cv,[.009,.038,H],[-W/2+.002,.02,0],{ch:.003}).box('matte',0xa3281b,[.013,.003,.05],[.045,.012,H/2+.018],{ch:0})}));
  const p=new THREE.Mesh(new THREE.PlaneGeometry(W-.012,H-.012),new THREE.MeshStandardMaterial({name:'M_Book_'+k,map:tx(n,'#'+cv.toString(16).padStart(6,'0')),roughness:.85}));p.rotation.x=-PI/2;p.position.y=.0412;g.add(p);g.position.set(x,y,z);g.rotation.y=r;GV.add(g);BOOKV[k]=g;hot('book_'+k,x,y+.05,z,.27,.16,.32,()=>n+'を開く',()=>{},{ry:r})}}
hot('front_pc',-6.3,F1.fy+1.24,14.3,.5,.46,.56,()=>'パソコンを使う（設備・予報・担当）',()=>{},{ry:0});
hot('ledger',-6.28,F1.fy+1.09,13.2,.36,.12,.46,()=>'宿泊台帳を見る',()=>{},{ry:0});
/* 本やパソコンは、見た人の手元だけで開く */
{const g0=gInteract;gInteract=function(){if(!ME.veh&&ME.cart==null&&gKey){const m=/^u:book_(ops|cook)$/.exec(gKey);if(m){opsBook(m[1]);return}if(gKey==='u:front_pc'){openShop();return}if(gKey==='x:Front_Ledger'||gKey==='u:ledger'){const [t,b]=ledgerText();__read(t,b);return}if(gKey==='x:Fish_Dex'){__read('釣りの記録',Object.entries(FISH).map(([k,f])=>S.fdex[k]?`${f[0]}　${S.fdex[k]}kg`:'？？？　'+'★'.repeat(f[1])).join('\n')+'\n\nいちばん大きい物の重さです。水面をのぞき込みすぎないこと。');return}}g0()}}
OVR.Front_Ledger={label:()=>'宿泊台帳を見る',use:()=>{}};if(XOBJ.Fish_Dex)OVR.Fish_Dex={label:()=>'釣りの記録を読む',use:()=>{}};
/* ほかの部屋の画面は飾り。操作できるのはフロントの1台だけ */for(const n of['Office_PC','BackOf_PC','Archive_PC','Dock_PC'])if(XOBJ[n])OVR[n]={label:()=>' ',use:()=>{}};
/* ---------- 早送り(全員が希望していて、急ぎの仕事がないときだけ) ---------- */
const hurry=()=>!!S.storm.s||!!S.out||!!S.boss&&S.boss<2||tasks().some(t=>t.p>=70);
const voteFast=a=>{if(S.fast){S.fast=0;S.vote={};note('早送りを終えます');return}S.vote??={};S.vote[a.id]=!S.vote[a.id];const hm=actors.filter(q=>q.kind!=='bot'),n=hm.filter(q=>S.vote[q.id]).length;if(n<hm.length){if(S.vote[a.id])note(`${a.name}が早送りを希望（${n}/${hm.length}）`);return}S.vote={};if(hurry()){note('急ぎの仕事があるので、早送りできません');return}S.fast=1;S.fastTo=(S.h+1.5)%24;S.fastN=S.day;note('早送り中……','good')};
let fsT=0;const fastTick=dt=>{if(!S.fast||(fsT-=dt)>0)return;fsT=.5;const d=(S.h-S.fastTo+24)%24,u=hurry();if(u||d<12){S.fast=0;S.vote={};note(u?'仕事が入ったので、早送りを終えます':'早送りを終えます')}};
/* ---------- 担当と休業(パソコンから届く) ---------- */
{const r0=roleSet;roleSet=v=>{const [id,k]=v.split(',');if(id==='fac'){facSet(k);return}if(id==='no'){if(RDESC[k])S.roles.no={...(S.roles.no||{}),[k]:S.roles.no?.[k]?0:1};return}if(/^b\d$/.test(id))r0(v)}}
/* ---------- BGM ---------- 音の出し方はランク4の 10b_music.js と同じ。怪異が近いと曲が変わる */
var drd=0,paused=false;const RI=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function bgmTick(dt){if(!S||!GAME.on)return;paused=GAME.pause;let d=99;for(const m of Object.values(S.mon))if(m.k&&m.st!=='cap'&&(!m.inv||m.lit>0))d=Math.min(d,Math.hypot(m.x-pl.x,m.z-pl.z)+Math.abs(m.y-pl.y)*2);drd=lerp(drd,clamp((13-d)/10),Math.min(1,dt*1.5));musicTick(dt)}
{const s=$('bgm'),f=$('fov'),a=$('ambC');s.value=BGV;s.oninput=e=>{BGV=+e.target.value;if(AC)MUS.bus?.gain.setTargetAtTime(BGV*2.2,AC.currentTime,.05);try{localStorage.setItem('mh_bgm',BGV)}catch(e){}};a.checked=AMB_ON;a.onchange=e=>{AMB_ON=e.target.checked;try{localStorage.setItem('mh_amb',AMB_ON?'1':'0')}catch(e){}};
 try{FOV_=clamp(+localStorage.getItem('mi_fov')||70,60,95)}catch(e){}f.value=FOV_;$('fovT').textContent=FOV_+'°';f.oninput=e=>{FOV_=+e.target.value;$('fovT').textContent=FOV_+'°';if(mode==='play'){cam.fov=FOV_;cam.updateProjectionMatrix()}try{localStorage.setItem('mi_fov',FOV_)}catch(e){}}}
/* ホイールでも持ち替える */{let wT=0;canvas.addEventListener('wheel',e=>{if(!GAME.on||over||uiOpen()||T-wT<.25)return;wT=T;act_('R:')},{passive:true})}
/* 見つけた宝を記録に残す */let tdT=0;const tdexTick=dt=>{if((tdT-=dt)>0)return;tdT=.6;for(const a of actors){const h=heldOf(a);if(h?.t==='treasure'&&TRES[h.d.k]&&!S.tdex?.[h.d.k])S.tdex={...(S.tdex||{}),[h.d.k]:1}}};
/* 参加人数 */const crewTxt=()=>{const h=actors.filter(a=>a.kind!=='bot').length,b=actors.length-h;return`参加 ${h} / ${MAXP}人`+(b?`　BOT ${b}人`:'')+(NET.code&&NET.role!=='solo'?`　合言葉 ${NET.code}`:'')+`　${actors.map(a=>a===ME?a.name+'（自分）':a.name).join('・')}`};
{const f=syncMenu;syncMenu=function(){f();if(GAME.on)$('crew').textContent=crewTxt()}}

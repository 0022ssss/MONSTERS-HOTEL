/* ============================================================
   ROAD — モーテルと宿屋は同じ「前の道」に面している。
   道を歩いていくと、もう一方の建物に着く(切り替えの幕は __W が受け持つ)
   ============================================================ */
const PINN=typeof FB!=='undefined';
const RD=PINN?{to:1,name:'旧モーテル',sg:1,end:57,warn:38,z:[34,48],at:[47,40.2,PI/2]}:{to:2,name:'宿屋',sg:-1,end:52,warn:33,z:[17.5,31],at:[-43,24.1,-PI/2]};
let roadSeen=0;
const roadOpen=()=>!!window.__W&&(PINN||!!S.rank||window.__W.ranked());
const houseBusy=()=>Object.values(S.guests).some(g=>!g.paid&&g.ph!=='leave'&&g.ph!=='drive');
function roadSign(){const b=new B();b.box('woodraw',0x6b543c,[.12,2.5,.12],[0,1.25,0],{ch:.012,wear:.3}).box('wood',0x5b4030,[1.9,.56,.05],[0,2.05,.07],{ch:.012,wear:.35});const g=G('Sign_ToNext',b.build('Sign_ToNext_Post'));for(const s of[1,-1]){const f=textPlane('Sign_ToNext_Face'+s,1.78,.46,(q,w,h)=>{q.fillStyle='#2f4f44';q.fillRect(0,0,w,h);q.fillStyle='#f6ead0';q.textBaseline='middle';q.textAlign='center';q.font=`700 ${h*.42}px sans-serif`;const L=RD.sg*s<0;q.fillText((L?'← ':'')+(PINN?'旧モーテル':'MONSTERS INN')+(L?'':' →'),w/2,h*.53)},512);f.position.set(0,2.05,s>0?.1:-.03);f.rotation.y=s>0?0:PI;if(s<0)f.position.z=.043;g.add(f)}
 at(g,PINN?15:-21,0,PINN?35.6:19.3,PINN?PI:0);root.add(g);g.updateMatrixWorld(true)}
/* 建物を離れる:所持金は持っていく。宿泊中の客がいれば、その日の営業はそこで終わる */
function leaveTo(n){if(!window.__W||window.__W.busy)return;const host=isHost(),role=NET.role,code=role==='solo'?'':NET.code;if(host&&role==='host')fx('!go',null,n);unlockKeys();
 window.__W.go(n,{role,code,nb:actors.filter(a=>a.kind==='bot').length,torch:torchOn,col:'#'+scene.fog.color.getHexString(),night:E.night,leave:()=>{let carry=0;if(host){carry=S.money;S.money=0;if(S.h>18)S.day++;S.today.rev=[];saveGame();recOut(S);S.money=carry}try{NET.room?.leave?.()}catch(e){}NET.role='solo';return carry}}).then(ok=>{if(!ok){toast('道の先を読み込めませんでした。通信を確かめて、もう一度歩いてください','bad');pl.x=RD.sg*(RD.warn-2);roadSeen=0}})}
const unlockKeys=()=>{mDown=eDown=false};
function roadTick(){if(!window.__W||!started||mode!=='play'||window.__W.busy)return;const u=pl.x*RD.sg,on=pl.z>RD.z[0]&&pl.z<RD.z[1];if(u<RD.warn-6)roadSeen=0;if(!on||u<RD.warn)return;
 if(!roadSeen){roadSeen=1;if(roadOpen()){window.__W.pre(RD.to);toast(isHost()?`この先は${RD.name}。`+(houseBusy()?'お客様がいるので、進むと今日の営業はここで終わりになります':'そのまま歩いていけます'):`この先は${RD.name}。ホストが向かうと一緒に移動します`)}else toast('この先に2階建ての宿屋がある。フロントのパソコンでランクアップすると、行けるようになる')}
 if(!roadOpen()){if(u>RD.warn+3)pl.x=RD.sg*(RD.warn+3);return}if(u>RD.end){if(isHost())leaveTo(RD.to);else pl.x=RD.sg*RD.end}}
/* 着いたとき:道の端から、歩いてきた向きのまま始める */
async function arrive(A){const T0=performance.now(),nap=t=>new Promise(r=>setTimeout(r,t));try{if(A.carry>0)localStorage.setItem('mh_carry',String((+localStorage.getItem('mh_carry')||0)+A.carry))}catch(e){A.keep=A.carry}
 if(A.role==='client'){sel='friend';menu();$('jc').value=A.code;while(!started&&performance.now()-T0<60000){await $('join').onclick();if(!started)await nap(1200)}}
 else if(A.role==='host'){window.__code=A.code;bots=A.nb;sel=A.nb?'fbot':'friend';menu();for(let i=0;i<4&&!started;i++){await go(!!sv);if(!started)await nap(900)}if(!started){begin({cont:!!sv,nb:A.nb});toast('部屋を作れなかったので、1人で続けます','bad')}}
 else begin({cont:!!sv,nb:A.nb});
 if(started){if(A.keep)S.money+=A.keep;if(!sv&&A.nb!==undefined&&A.role!=='client')saveGame();const j=A.role==='client'?1.2:0;Object.assign(pl,{x:RD.at[0],z:RD.at[1]+j,y:Math.max(0,hgt_(RD.at[0],RD.at[1]+j)),yaw:RD.at[2],pitch:0,vx:0,vz:0,cy:null});Object.assign(ME,{x:pl.x,y:pl.y,z:pl.z});for(const a of actors)if(a.kind==='bot'&&!PINN)a.y=a.w.y;torchOn=!!A.torch;for(const k of window.__W.held)keys[k]=true;roadSeen=1;toast(PINN?'宿屋に着いた。道を西へ進むと、右手に建物が見える':'旧モーテルに戻ってきた')}
 return started}
const hgt_=(x,z)=>{const g=groundAt(x,z,1);return g>-1?g:0};

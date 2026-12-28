/* ============================================================
   MOVE — ほかの建物との行き来(切り替えの幕は __W が受け持つ)
   ============================================================ */
const PINN=true;
const houseBusy=()=>Object.values(S.guests).some(g=>!g.paid&&g.ph!=='leave'&&g.ph!=='drive');
const unlockKeys=()=>{mDown=eDown=false};
const roadTick=()=>{};
/* 建物を離れる:所持金は持っていく。宿泊中の客がいれば、その日の営業はそこで終わる */
function leaveTo(n){if(!window.__W||window.__W.busy)return;const host=isHost(),role=NET.role,code=role==='solo'?'':NET.code;if(host&&role==='host')fx('!go',null,n);unlockKeys();
 window.__W.go(n,{role,code,nb:actors.filter(a=>a.kind==='bot').length,torch:torchOn,col:'#'+scene.fog.color.getHexString(),night:E.night,leave:()=>{let carry=0;if(host){carry=S.money;S.money=0;if(S.h>18)S.day++;S.today.rev=[];saveGame();recOut(S);S.money=carry}try{NET.room?.leave?.()}catch(e){}NET.role='solo';return carry}}).then(ok=>{if(!ok)toast('移動先を読み込めませんでした。通信を確かめて、もう一度試してください','bad')})}
/* 着いたとき */
async function arrive(A){const T0=performance.now(),nap=t=>new Promise(r=>setTimeout(r,t));try{if(A.carry>0)localStorage.setItem('mh_carry',String((+localStorage.getItem('mh_carry')||0)+A.carry))}catch(e){A.keep=A.carry}
 if(A.role==='client'){sel='friend';menu();$('jc').value=A.code;while(!started&&performance.now()-T0<60000){await $('join').onclick();if(!started)await nap(1200)}}
 else if(A.role==='host'){window.__code=A.code;bots=A.nb;sel=A.nb?'fbot':'friend';menu();for(let i=0;i<4&&!started;i++){await go(!!sv);if(!started)await nap(900)}if(!started){begin({cont:!!sv,nb:A.nb});toast('部屋を作れなかったので、1人で続けます','bad')}}
 else begin({cont:!!sv,nb:A.nb});
 if(started){if(A.keep)S.money+=A.keep;if(!sv&&A.role!=='client')saveGame();torchOn=!!A.torch;for(const k of window.__W.held)keys[k]=true}
 return started}
const hgt_=(x,z)=>{const g=groundAt(x,z,1);return g>-1?g:0};

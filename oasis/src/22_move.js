/* ============================================================
   22 MOVE — ほかの建物との行き来(切り替えの幕は __W が受け持つ)
   所持金は持っていく。客・荷物・仕事の途中はこの建物に残り、戻ると続きから始まる
   ============================================================ */
FXP['!go']=(p,n)=>{if(!isHost())leaveTo(+n)};
function moveStage(n){if(!isHost())return;if(shopOpen)closeShop();leaveTo(n)}
function leaveTo(n){if(!window.__W||window.__W.busy)return;const host=isHost(),role=NET.role,code=role==='solo'?'':NET.code;if(host&&role==='host')fx('!go',0,n);MS.l=MS.r=0;holdEnd();
 window.__W.go(n,{role,code,nb:actors.filter(a=>a.kind==='bot').length,torch:torchOn,col:'#'+scene.fog.color.getHexString(),night:E.night,leave:()=>{let carry=0;if(host){carry=Math.max(0,Math.round(S.money));S.money=Math.min(0,S.money);saveNow();S.money=carry}try{NET.room?.leave?.()}catch(e){}NET.role='solo';return carry}}).then(ok=>{if(!ok)gToast('移動先を読み込めませんでした。通信を確かめて、もう一度試してください')})}
/* 着いたとき。1人・ホスト・友達のどれでも、同じ形のまま続ける */
async function arrive(A){const T0=performance.now(),nap=t=>new Promise(r=>setTimeout(r,t)),sv=loadSave(),keep=()=>{if(A.keep&&S)S.money+=A.keep};try{if(A.carry>0)localStorage.setItem('mh_carry',String((+localStorage.getItem('mh_carry')||0)+A.carry))}catch(e){A.keep=A.carry}
 GAME.name=($('nm').value||'オーナー').slice(0,10);
 if(A.role==='client'){$('jc').value=A.code;while(!started&&performance.now()-T0<60000){await $('join').onclick();if(!started)await nap(1200)}}
 else if(A.role==='host'){for(let i=0;i<4&&!started;i++){try{await NET.open(A.code,'host');begin_({bots:A.nb,save:sv});$('code').hidden=false;$('pcode').textContent=A.code}catch(e){if(started)break;NET.role='solo';NET.room=null;await nap(900)}}if(!started){begin_({bots:A.nb,save:sv});gToast('部屋を作れなかったので、1人で続けます')}keep()}
 else{begin_({bots:A.nb,save:sv});keep()}
 if(started){torchOn=!!A.torch;for(const k of window.__W.held)keys[k]=true}}
Object.assign(window.__test,{moveStage,leaveTo});
if(window.__arrive){const A=window.__arrive;delete window.__arrive;arrive(A).catch(e=>{console.error('arrive',e)}).finally(()=>window.__arrived=1)}

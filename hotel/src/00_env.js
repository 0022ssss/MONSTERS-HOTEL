/* 00 ENV — 建物を移るときに片付けられるよう、タイマーやイベントの登録先をまとめる */
const ENV=window.__W?.env()||{on:(t,k,f,o)=>t.addEventListener(k,f,o),st:window.setTimeout.bind(window),si:window.setInterval.bind(window),raf:window.requestAnimationFrame.bind(window),AC:window.AudioContext||window.webkitAudioContext,WK:window.Worker};
const setTimeout=ENV.st,setInterval=ENV.si,requestAnimationFrame=ENV.raf,Worker=ENV.WK,addEventListener=(k,f,o)=>ENV.on(window,k,f,o);
/* 建物が変わっても、怪異の記録と通算の数字は引き継ぐ */
const recOut=S=>{try{localStorage.setItem('mh_rec',JSON.stringify({dex:S.dex,total:S.total}))}catch(e){}},recIn=S=>{try{const r=JSON.parse(localStorage.getItem('mh_rec'));if(!r)return;S.dex=S.dex||{};for(const k in r.dex||{})S.dex[k]=typeof r.dex[k]==='number'?Math.max(r.dex[k],+S.dex[k]||0):S.dex[k]||r.dex[k];for(const k in r.total||{})S.total[k]=Math.max(S.total[k]||0,r.total[k]||0)}catch(e){}};
/* フロントのパソコンに出す「ほかの建物へ移る」ボタン。行ったことのある建物だけ */
const destBtns=(me,go)=>{const W=window.__W;if(!W||window.__trial)return[];return[[1,'旧モーテル',1],[2,'2階建ての宿屋',W.ranked()],[3,'MONSTERS HOTEL',W.got3()],[4,'MONSTERS RESORT',W.got4?.()],[5,'MONSTERS OASIS',W.got5?.()]].filter(d=>d[0]!==me&&d[2]).map(d=>{const b=document.createElement('button');b.className='big';b.style.marginTop='8px';b.textContent=d[1]+'へ移る';b.onclick=()=>go(d[0]);return b})};

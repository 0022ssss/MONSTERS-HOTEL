/* 00 ENV — 建物を移るときに片付けられるよう、タイマーやイベントの登録先をまとめる */
const ENV=window.__W?.env()||{on:(t,k,f,o)=>t.addEventListener(k,f,o),st:window.setTimeout.bind(window),si:window.setInterval.bind(window),raf:window.requestAnimationFrame.bind(window),AC:window.AudioContext||window.webkitAudioContext,WK:window.Worker};
const setTimeout=ENV.st,setInterval=ENV.si,requestAnimationFrame=ENV.raf,Worker=ENV.WK,addEventListener=(k,f,o)=>ENV.on(window,k,f,o);

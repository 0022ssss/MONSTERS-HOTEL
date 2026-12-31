const http = require('node:http')
const fs = require('node:fs')
const zlib = require('node:zlib')
const {randomBytes,createHash} = require('node:crypto')
const {WebSocketServer} = require('ws')
process.chdir(__dirname)
const read = file => fs.readFileSync(file, 'utf8')
// ブラウザ側の通信。WebSocket が使えない回線では HTTP(EventSource + POST)に切り替え、
// 途中で切れても同じ席のままつなぎ直す。この関数は文字列として各ページに埋め込まれる
const network={
 async open(code,role){
  if(this.connecting||this.room)throw new Error('すでに接続中です')
  this.connecting=true
  const net=this,stage='STAGE_TOKEN',now=()=>performance.now(),nap=t=>new Promise(r=>setTimeout(r,t))
  const sid=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
  const FINAL={4001:'合言葉が重なりました。もう一度営業を始めてください',4003:'満室です（最大6人）',4004:'ホストが退出しました'}
  let conn=null,kind='ws',done=false,lastRx=now(),lastTx=0,lastHost=now(),away=false,busy=false,timer=0
  const say=t=>{if(!started){$('msg').textContent=t;return}let b=document.getElementById('netb');if(!b){b=document.createElement('div');b.id='netb';b.setAttribute('role','status');b.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:60;background:#8c2418;color:#ffe9c4;border-radius:14px;padding:4px 16px;font-size:14px;font-weight:700;pointer-events:none;white-space:nowrap;box-shadow:0 2px 8px #0008';document.body.append(b)}b.textContent=t;b.hidden=!t}
  // --- 2種類の通り道。どちらも {send,close,room()} をそろえる ---
  const viaWS=(open,msg,shut)=>{
   const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/room')
   let dead=false,opened=false;const end=(c,r)=>{if(dead)return;dead=true;shut(c,r,opened)}
   ws.onopen=()=>{opened=true;open()};ws.onmessage=e=>{if(!dead)msg(e.data)};ws.onclose=e=>end(e.code,e.reason)
   return{send:t=>{if(ws.readyState===1)ws.send(t)},room:()=>ws.readyState===1&&ws.bufferedAmount<98304,close:()=>{if(dead)return;dead=true;try{ws.close()}catch(e){}}}
  }
  const viaHTTP=(open,msg,shut)=>{
   const es=new EventSource('/down');let key='',dead=false,opened=false,must=[],last=null,flying=false,fails=0
   const end=(c,r)=>{if(dead)return;dead=true;es.close();shut(c,r,opened)}
   const pump=async()=>{if(flying||dead||!key||(!must.length&&!last))return;flying=true;const t0=now(),body=must.length?must.shift():last;if(body===last)last=null
    try{const r=await fetch('/up?k='+key,{method:'POST',body,cache:'no-store'});if(r.status===410)end(4000,'gone');fails=0}catch(e){if(++fails>4)end(1006,'post')}
    setTimeout(()=>{flying=false;pump()},Math.max(0,60-(now()-t0)))}
   es.onmessage=e=>{if(dead)return;const d=JSON.parse(e.data);if(d.key){key=d.key;opened=true;open();return}if(d.shut){end(d.shut[0],d.shut[1]);return}msg(e.data)}
   es.onerror=()=>end(1006,'sse')
   return{send:(t,fresh)=>{if(fresh)last=t;else must.push(t);pump()},room:()=>true,close:()=>{if(dead)return;dead=true;es.close();if(must.length&&key)navigator.sendBeacon?.('/up?k='+key,must.pop())}}
  }
  const receive=raw=>{
   let d;try{d=JSON.parse(raw)}catch(e){return}lastRx=now();if(d.hb)return
   if('away' in d){away=!!d.away;return}
   if(role==='client'&&d.presence)lastHost=now()
   const first=role==='host'&&d.peer&&!actorOf('p:'+d.peer)
   net.recv({peers:d.peer?[{...d,kind:'viewer',sameTab:false}]:[],left:d.left?[{peer:d.left}]:[]})
   if(first&&started){net.t=0;net.tick(0)}
  }
  const dial=resume=>new Promise((ok,no)=>{
   let joined=false,c;const fail=(cd,rs,opened)=>{clearTimeout(tm);c?.close();no({code:cd,reason:rs||'',opened})},tm=setTimeout(()=>fail(0,'slow',false),14000)
   try{c=(kind==='ws'?viaWS:viaHTTP)(()=>c?.send(JSON.stringify({code,role,stage,sid,resume})),raw=>{
     if(!joined){const d=JSON.parse(raw);if(!d.welcome)return;joined=true;clearTimeout(tm);net.peer=d.welcome;away=!!d.away;lastRx=lastHost=now();ok(c);return}
     receive(raw)
    },(cd,rs,opened)=>{if(!joined)fail(cd,rs,opened);else if(conn===c&&!done)again(cd,rs)})}catch(e){fail(0,'blocked',false)}
  })
  // 切れたあとの、つなぎ直し。ホストは何度でも、友達は2分まで
  const again=async(cd,rs)=>{
   if(busy||done)return;conn?.close();conn=null
   if(cd===4004&&role==='client')return finish(rs)
   if(cd===4001||cd===4003)return finish('',FINAL[cd])
   busy=true;const t0=now();let wait=250
   while(!done){
    say('通信が切れました。つなぎ直しています…')
    try{const c=await dial(true);if(done){c.close();break}conn=c;net.t=0;net.lastPose=null;net.urgent=true;say('');toast('つながりました','good');busy=false;return}
    catch(e){if(e.code===4004&&role==='client'){busy=false;return finish(e.reason)}if(e.code===4001||e.code===4003){busy=false;return finish('',FINAL[e.code])}if(!e.opened)kind=kind==='ws'?'http':'ws'}
    if(role==='client'&&now()-t0>120000){busy=false;return finish('','通信が切れました。接続を確認してください')}
    await nap(wait);wait=Math.min(4000,wait*1.7)
   }
   busy=false
  }
  const stop=()=>{done=true;clearInterval(timer);removeEventListener('online',wake);document.removeEventListener('visibilitychange',wake);removeEventListener('pagehide',bye);conn?.close();conn=null}
  const finish=async(why,text)=>{
   if(done)return;stop();if(window.__W?.busy)return
   if(role==='client'&&why==='moved'){// ホストが建物を移ったのに、合図が届かなかったとき:行き先を調べて追いかける
    say('ホストが建物を移りました。追いかけています…')
    for(let i=0;i<30&&!window.__W?.busy;i++){try{const w=await(await fetch('/where?code='+code,{cache:'no-store'})).json();if(w.stage&&w.stage!==stage&&await net.follow(code,w.stage))return}catch(e){}await nap(2000)}
    if(window.__W?.busy)return}
   say('');net.room=null
   if(role==='host'){$('code').hidden=true;$('pcode').textContent='接続終了';net.recv({peers:[],left:actors.filter(a=>a.kind==='remote').map(a=>({peer:a.id.slice(2)}))});toast('通信が切れたためソロで続行します')}
   net.lost(text||FINAL[4004])
  }
  const wake=()=>{if(!document.hidden&&!done&&conn&&now()-lastRx>7000)again(1006,'')}
  const bye=e=>{if(!e.persisted)conn?.send(JSON.stringify({bye:1}))}
  try{
   const t0=now();let miss=0,wait=300
   for(;;){
    try{conn=await dial(false);break}
    catch(e){
     if(e.code===4001||e.code===4003)throw new Error(FINAL[e.code])
     if(e.code===4002){
      const at=/^at:(\w+)/.exec(e.reason)?.[1];if(at&&!started){say('友達のいる建物へ向かっています…');this.connecting=false;if(await net.follow(code,at))throw new Error('')}
      miss=miss||now();if(now()-miss>8000)throw new Error('この合言葉のホテルが見つかりません。合言葉と、友達が営業中かを確かめてください');say('友達のホテルを探しています…')
     }else{if(!e.opened)kind=kind==='ws'?'http':'ws';if(now()-t0>110000)throw new Error('サーバーにつながりませんでした。通信環境を確かめて、もう一度押してください');say(now()-t0>3500?'サーバーを起こしています…（1分ほどかかることがあります）':'接続しています…')}
     await nap(wait);wait=Math.min(2500,wait*1.5)
    }
   }
  }finally{this.connecting=false}
  this.code=code;this.role=role;this.synced=false;this.ok=false;this.wait=1e9
  this.room={presence:async p=>{if(conn&&conn.room()){lastTx=now();conn.send(JSON.stringify(p),true)}},
   leave:()=>{conn?.send(JSON.stringify({bye:1,move:window.__W?.busy?1:0}));const c=conn;conn=null;setTimeout(()=>c?.close(),200);stop();say('');this.room=null}}
  let beat=now(),shown=''
  timer=setInterval(()=>{const t=now(),late=t-beat>6000;beat=t;if(done)return
   if(conn&&t-lastTx>4000){lastTx=t;conn.send('{"hb":1}')}
   if(late){lastRx=Math.max(lastRx,t-9000);return}// 端末が固まっていただけなら、届いた分を読む時間を先に取る
   if(conn&&!document.hidden&&t-lastRx>17000)return void again(1006,'')
   if(role==='host'){const old=actors.filter(a=>a.kind==='remote'&&T-(a.seenAt||0)>140);if(old.length)net.recv({peers:[],left:old.map(a=>({peer:a.id.slice(2)}))});return}
   if(!conn||!started)return
   const m=away?'ホストの通信が切れました。戻るのを待っています…':t-lastHost>6000?'ホストの応答を待っています…':'';if(m!==shown){shown=m;say(m)}
   if(t-lastHost>180000)finish('','ホストからの応答がありません')
  },1000)
  addEventListener('online',wake);document.addEventListener('visibilitychange',wake);addEventListener('pagehide',bye)
 },
 // 友達のいる建物へ移って、そこで自動的に参加する。自分の進み具合(解放した建物)は変えない
 async follow(code,at){
  const n={motel:1,inn:2,hotel:3,resort:4,oasis:5}[at],W=window.__W;if(!n||!W?.go||W.busy)return false
  const ok=await W.go(n,{role:'client',visit:true,code,nb:0,torch:false,col:'#'+scene.fog.color.getHexString(),night:E.night,leave:()=>0})
  return ok!==false
 },
}
// Only the served copies change. Keep the original Claude and GitHub builds intact.
function page(file,stage){
  let s=read('dist/'+file)
    .replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js','/three.js')
    .replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/','/addons/')
    .replaceAll('<claude-share></claude-share>','')
    .replaceAll('参加できるのは、共有ボタンでこのページに招待され、Claudeにログインしている人だけです。','友達は同じURLを開き、英字4文字の合言葉で参加してください。別の建物にいても、自動で合流します。')
  if(!stage)return s
  const start=s.indexOf(' async api(){',s.indexOf('const NET={'))
  const end=s.indexOf(' lost(t){',start)
  if(start<0||end<0||!s.slice(start,end).includes('window.claude'))throw Error('Room interface changed: '+file)
  s=s.slice(0,start)+network.open.toString().replace('STAGE_TOKEN',stage)+',\n'+network.follow.toString()+',\n'+s.slice(end)
  return s.replace('let left=3820-blen','let left=48000-blen')
    .replace(/while\(i\+\+<\d+&&!NET\.synced\)/,'while(i++<600&&NET.room&&!(NET.synced&&NET.ok))')
    .replace("if(!NET.synced){NET.role='solo';NET.room.leave?.();","if(!NET.synced||!NET.ok||!NET.room){NET.role='solo';NET.room?.leave?.();")
    .replace("const go=async cont=>{","const go=async cont=>{if(NET.connecting||NET.room||started)return;")
    .replace("$('join').onclick=async()=>{","$('join').onclick=async()=>{if(NET.connecting||NET.room||started)return;")
}
const html=page('index.html','motel')
const assets = new Map([
  ['/', ['text/html',html]], ['/index.html',['text/html',html]],
  ['/inn.html',['text/html',page('inn.html')]],
  ['/inn.js',['text/javascript',page('inn.js','inn')]],
  ['/hotel.html',['text/html',page('hotel.html')]],
  ['/hotel.js',['text/javascript',page('hotel.js','hotel')]],
  ['/resort.html',['text/html',page('resort.html')]],
  ['/resort.js',['text/javascript',page('resort.js','resort')]],
  ['/oasis.html',['text/html',page('oasis.html')]],
  ['/oasis.js',['text/javascript',page('oasis.js','oasis')]],
  ['/health',['text/plain','OK']],
  ['/three.js',['text/javascript',read('node_modules/three/build/three.module.min.js')]],
  ['/addons/objects/Reflector.js',['text/javascript',read('node_modules/three/examples/jsm/objects/Reflector.js')]],
  ['/three-license',['text/plain',read('node_modules/three/LICENSE')]]
])
const etag=body=>'"'+createHash('sha1').update(body).digest('base64url').slice(0,20)+'"'
const packed=new Map()
// 圧縮して送る。中身が変わらない限り、2回目からは読み直さない
function pack(path,body){
  let p=packed.get(path)
  if(!p){p={tag:etag(body),gz:null};packed.set(path,p);zlib.gzip(body,{level:6},(e,b)=>{if(!e)p.gz=b})}
  return p
}
const server = http.createServer((req,res)=>{
  const url=new URL(req.url,'http://x'),path=url.pathname
  if(path==='/down'&&req.method==='GET')return down(req,res)
  if(path==='/up'&&req.method==='POST')return up(req,res,url.searchParams.get('k'))
  if(path==='/where'){
    const code=String(url.searchParams.get('code')||''),at=/^[A-Z]{4}$/.test(code)?STAGES.find(s=>rooms.get(s+'-'+code)?.host):null
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({stage:at||null}))
  }
  if(!assets.has(path)&&/^\/addons\/(postprocessing|shaders|objects)\/[A-Za-z0-9_]+\.js$/.test(path)){
    const file='node_modules/three/examples/jsm/'+path.slice(8)
    if(fs.existsSync(file)) assets.set(path,['text/javascript',read(file)])
  }
  const asset=assets.get(path)
  if (!asset) return res.writeHead(404).end()
  const p=pack(path,asset[1]),h={'Content-Type':asset[0]+'; charset=utf-8','Cache-Control':'no-cache','ETag':p.tag,'Vary':'Accept-Encoding','X-Content-Type-Options':'nosniff'}
  if(req.headers['if-none-match']===p.tag)return res.writeHead(304,h).end()
  if(p.gz&&/\bgzip\b/.test(req.headers['accept-encoding']||'')){res.writeHead(200,{...h,'Content-Encoding':'gzip'});return res.end(p.gz)}
  res.writeHead(200,h)
  res.end(asset[1])
})
const STAGES=['motel','inn','hotel','resort','oasis'],GRACE=Number(process.env.GRACE_MS||120000)
const rooms=new Map(),conns=new Set()
const sockets = new WebSocketServer({noServer:true,maxPayload:262144,perMessageDeflate:false})
const sameSite=req=>{try{const o=new URL(req.headers.origin);return o.host===req.headers.host&&['http:','https:'].includes(o.protocol)}catch{return false}}
server.on('upgrade',(req,socket,head)=>{
  if(req.url!='/room' || !sameSite(req) || conns.size>=256) return socket.destroy()
  sockets.handleUpgrade(req,socket,head,ws=>{
    ws.on('error',()=>ws.terminate())
    const c=connect({send:t=>{if(ws.readyState===1)ws.send(t)},backlog:()=>ws.bufferedAmount,shut:(code,why)=>{if(ws.readyState<2)ws.close(code,why)},kill:()=>ws.terminate(),ping:()=>{if(ws.readyState===1)ws.ping()}})
    ws.on('pong',()=>c.seen=Date.now())
    ws.on('message',(buf,binary)=>binary?c.end(4000,'invalid'):c.take(buf))
    ws.on('close',()=>c.gone())
  })
})
// --- WebSocket が通らない回線向けの、HTTP だけの通り道 ---
const channels=new Map()
function down(req,res){
  if(conns.size>=256)return res.writeHead(503).end()
  const key=randomBytes(18).toString('base64url')
  res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no','Connection':'keep-alive'})
  res.flushHeaders()
  const c=connect({send:t=>res.write('data: '+t+'\n\n'),backlog:()=>res.writableLength,shut:(code,why)=>{res.write('data: '+JSON.stringify({shut:[code,why]})+'\n\n');res.end()},kill:()=>res.destroy(),ping:()=>{}})
  channels.set(key,c)
  res.on('error',()=>{});res.on('close',()=>{channels.delete(key);c.gone()})
  res.write('data: '+JSON.stringify({key})+'\n\n')
}
function up(req,res,key){
  const c=channels.get(key)
  if(!c||(req.headers.origin&&!sameSite(req)))return res.writeHead(410).end()
  const parts=[];let n=0
  req.on('data',b=>{n+=b.length;if(n>262144)req.destroy();else parts.push(b)})
  req.on('end',()=>{c.take(Buffer.concat(parts));res.writeHead(204,{'Cache-Control':'no-store'}).end()})
  req.on('error',()=>{})
}
/* 1人分の接続。席(seat)は接続とは別に持ち、切れても GRACE の間は空けておく */
function connect(io){
  const c={seen:Date.now(),seat:null,room:null,open:true,
    send(data,fresh){// 位置などの「最新だけでよい」知らせは、回線が詰まっていれば1回見送る(切断はしない)
      if(!c.open)return
      const b=io.backlog();if(b>8*1048576)return io.kill()
      if(fresh&&b>131072)return
      io.send(typeof data==='string'?data:JSON.stringify(data))},
    end(code,why){if(!c.open)return;io.shut(code,why||'');c.gone()},
    ping:io.ping,kill:io.kill,
    take(buf){if(!c.open)return;c.seen=Date.now()
      if(c.seen-start>=1000){count=0;start=c.seen}
      if(++count>160)return// 詰まっていた分が一度に届いただけのことが多い。切らずに読み飛ばす
      let d;try{d=JSON.parse(buf)}catch{return c.seat?void 0:c.end(4000,'invalid')}
      if(!d||typeof d!=='object')return
      if(!c.seat)return d.hb?void 0:enter(c,d,()=>clearTimeout(timeout))
      if(d.hb)return
      if(d.bye)return leave(c,d.move?'moved':'left')
      relay(c,d,buf.length)},
    gone(){if(!c.open)return;c.open=false;conns.delete(c);clearTimeout(timeout);const {seat,room}=c;if(!seat||seat.conn!==c)return
      seat.conn=null;if(seat===room.host)for(const g of room.guests.values())g.conn?.send({away:1})
      seat.timer=setTimeout(()=>drop(room,seat,'left'),GRACE)}}
  let count=0,start=Date.now()
  const timeout=setTimeout(()=>c.end(4000,'timeout'),20000)
  conns.add(c);return c
}
function drop(room,seat,why){// 席を片付ける
  clearTimeout(seat.timer)
  if(seat===room.host){
    if(rooms.get(room.key)===room)rooms.delete(room.key)
    room.host=null
    for(const g of room.guests.values()){clearTimeout(g.timer);g.conn?.end(4004,why)}
    room.guests.clear()
  }else if(room.guests.get(seat.id)===seat){room.guests.delete(seat.id);room.host?.conn?.send({left:seat.id})}
}
function leave(c,why){const {seat,room}=c;c.seat=null;seat.conn=null;drop(room,seat,why);c.end(1000,'bye')}
function enter(c,d,ready){
  const {code,role,stage,sid}=d
  if(typeof code!=='string'||!/^[A-Z]{4}$/.test(code)||!['host','client'].includes(role)||!STAGES.includes(stage)||typeof sid!=='string'||!/^[0-9a-f]{32}$/.test(sid))return c.end(4000,'invalid')
  const key=stage+'-'+code,id=createHash('sha256').update(sid).digest('hex').slice(0,12)
  let room=rooms.get(key),seat
  if(role==='host'){
    if(room&&room.host.id!==id)return c.end(4001,'taken')
    if(!room){room={key,host:{id},guests:new Map()};rooms.set(key,room)}// サーバーが再起動したあとでも、同じ合言葉で部屋を作り直せる
    seat=room.host
  }else{
    if(!room){const at=STAGES.find(s=>s!==stage&&rooms.has(s+'-'+code));return c.end(4002,at?'at:'+at:'missing')}
    seat=room.guests.get(id)
    if(!seat){
      if(room.guests.size>=5){const idle=[...room.guests.values()].find(g=>!g.conn);if(!idle)return c.end(4003,'full');drop(room,idle,'left')}
      seat={id};room.guests.set(id,seat)
    }
  }
  ready();clearTimeout(seat.timer)
  const old=seat.conn;seat.conn=c;c.seat=seat;c.room=room;if(old){old.seat=null;old.end(4009,'replaced')}
  c.send({welcome:id,away:role==='client'&&!room.host.conn?1:0})
  if(role==='host')for(const g of room.guests.values())g.conn?.send({away:0})
}
function relay(c,d,size){
  const {seat,room}=c
  if(seat===room.host){
    if(d.h!==1||!Array.isArray(d.f?.a)||!Array.isArray(d.l))return
    const text=JSON.stringify({peer:seat.id,presence:d})
    for(const g of room.guests.values())if(g.conn&&d.f.a.some(a=>a?.[0]==='p:'+g.id))g.conn.send(text,true)
  }else{
    if(size>4096||d.h||!Array.isArray(d.p)||d.p.length!==7||!d.p.every(Number.isFinite)||!Array.isArray(d.q)||d.q.length>8)return
    const q=d.q.filter(c=>Array.isArray(c)&&c.length<=6&&Number.isSafeInteger(c[0])&&['e','g','w','buy','v','rank','fac','bath','role'].includes(c[1])&&c.every(v=>v===null||Number.isFinite(v)||typeof v==='string'&&v.length<100))
    const n=String(typeof d.n==='string'?d.n:'').replace(/[<>&]/g,'').slice(0,10)
    room.host?.conn?.send({peer:seat.id,presence:{n,p:d.p,q,k:Number.isSafeInteger(d.k)?d.k:0,fx:Number.isSafeInteger(d.fx)?d.fx:-1}},true)
  }
}
setInterval(()=>{
  const t=Date.now()
  for(const c of conns){if(t-c.seen>45000)c.kill();else{c.ping();if(c.seat)c.send('{"hb":1}')}}
},5000).unref()
for(const [path,a] of assets)pack(path,a[1])
const port=Number(process.env.PORT||3000)
server.keepAliveTimeout=75000
server.listen(port,'0.0.0.0',()=>console.log('MONSTERS HOTEL on '+port))

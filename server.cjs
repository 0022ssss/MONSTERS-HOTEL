const http = require('node:http')
const fs = require('node:fs')
const {randomBytes} = require('node:crypto')
const {WebSocketServer} = require('ws')
process.chdir(__dirname)
const read = file => fs.readFileSync(file, 'utf8')
const network={
 async open(code,role){
  if(this.connecting||this.room)throw new Error('すでに接続中です')
  this.connecting=true
  try{
   await new Promise((resolve,reject)=>{
    const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/room')
    let joined=false,leaving=false
    const timer=setTimeout(()=>{ws.close();reject(new Error('接続がタイムアウトしました。もう一度試してください'))},18000)
    ws.onopen=()=>ws.send(JSON.stringify({code,role,stage:'STAGE_TOKEN'}))
    ws.onmessage=e=>{
     const data=JSON.parse(e.data)
     if(!joined&&data.welcome){
      joined=true;clearTimeout(timer)
      this.peer=data.welcome;this.code=code;this.role=role;this.synced=false;this.ok=false
      this.room={presence:async p=>{if(ws.readyState===1&&ws.bufferedAmount<262144)ws.send(JSON.stringify(p))},
       leave:()=>{leaving=true;ws.close();this.room=null}}
      resolve();return
     }
     if(!joined||leaving)return
     const first=role==='host'&&data.peer&&!actorOf('p:'+data.peer)
     this.recv({peers:data.peer?[{...data,kind:'viewer',sameTab:false}]:[],left:data.left?[{peer:data.left}]:[]})
     if(first&&started){this.t=0;this.tick(0)}
    }
    ws.onclose=e=>{
     clearTimeout(timer)
     const reason=({4001:'合言葉が重なりました。もう一度営業を始めてください',4002:'この合言葉のホテルが見つかりません',4003:'満室です（最大4人）',4004:'ホストが退出しました'})[e.code]||'通信が切れました。接続を確認してください'
     if(!joined)return reject(new Error(reason))
     if(leaving)return
     this.room=null
     if(role==='host'){
      $('code').hidden=true;$('pcode').textContent='接続終了'
      this.recv({peers:[],left:actors.filter(a=>a.kind==='remote').map(a=>({peer:a.id.slice(2)}))})
      toast('通信が切れたためソロで続行します')
     }
     this.lost(reason)
    }
   })
  }finally{this.connecting=false}
 },
}
// Only the served copies change. Keep the original Claude and GitHub builds intact.
function page(file,stage){
  let s=read('dist/'+file)
    .replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js','/three.js')
    .replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/','/addons/')
    .replaceAll('<claude-share></claude-share>','')
    .replaceAll('参加できるのは、共有ボタンでこのページに招待され、Claudeにログインしている人だけです。','友達は同じURLで同じ施設を開き、英字4文字で参加してください。')
  if(!stage)return s
  const start=s.indexOf(' async api(){',s.indexOf('const NET={'))
  const end=s.indexOf(' lost(t){',start)
  if(start<0||end<0||!s.slice(start,end).includes('window.claude'))throw Error('Room interface changed: '+file)
  s=s.slice(0,start)+network.open.toString().replace('STAGE_TOKEN',stage)+',\n'+s.slice(end)
  return s.replace('let left=3820-blen','let left=48000-blen')
    .replace(/while\(i\+\+<\d+&&!NET\.synced\)/,'while(i++<280&&NET.room&&!(NET.synced&&NET.ok))')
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
  ['/health',['text/plain','OK']],
  ['/three.js',['text/javascript',read('node_modules/three/build/three.module.min.js')]],
  ['/addons/objects/Reflector.js',['text/javascript',read('node_modules/three/examples/jsm/objects/Reflector.js')]],
  ['/three-license',['text/plain',read('node_modules/three/LICENSE')]]
])
const server = http.createServer((req,res)=>{
  const path=req.url.split('?')[0]
  if(!assets.has(path)&&/^\/addons\/(postprocessing|shaders|objects)\/[A-Za-z0-9_]+\.js$/.test(path)){
    const file='node_modules/three/examples/jsm/'+path.slice(8)
    if(fs.existsSync(file)) assets.set(path,['text/javascript',read(file)])
  }
  const asset=assets.get(path)
  if (!asset) return res.writeHead(404).end()
  res.writeHead(200, {'Content-Type':asset[0]+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  res.end(asset[1])
})
const rooms = new Map()
const sockets = new WebSocketServer({noServer:true,maxPayload:65536,perMessageDeflate:false})
server.on('upgrade',(req,socket,head)=>{
  let origin
  try { origin=new URL(req.headers.origin) } catch { return socket.destroy() }
  if(req.url!='/room' || origin.host!==req.headers.host || !['http:','https:'].includes(origin.protocol) || sockets.clients.size>=256) return socket.destroy()
  sockets.handleUpgrade(req,socket,head,ws=>sockets.emit('connection',ws))
})
function send(ws,data){
  if(ws.readyState!==1)return
  if(ws.bufferedAmount>512*1024)return ws.close(4010,'slow')
  ws.send(JSON.stringify(data))
}
sockets.on('connection',ws=>{
  let room, id=randomBytes(6).toString('hex'), count=0, start=Date.now()
  ws.alive=true
  ws.on('pong',()=>ws.alive=true)
  ws.on('error',()=>ws.terminate())
  const timeout=setTimeout(()=>ws.close(4000,'timeout'),10000)
  ws.on('message',(buf,binary)=>{
    if(ws.readyState!==1)return
    if(Date.now()-start>=1000){count=0;start=Date.now()}
    if(binary||++count>80)return ws.close(4000,'invalid')
    let d
    try { d=JSON.parse(buf) }catch{return ws.close(4000,'invalid')}
    if(!d||typeof d!=='object')return ws.close(4000,'invalid')
    if(!room){
      const {code,role}=d
      if(typeof code!=='string'||!/^[A-Z]{4}$/.test(code)||!['host','client'].includes(role))return ws.close(4000,'invalid')
      if(!['motel','inn','hotel'].includes(d.stage))return ws.close(4000,'stage')
      const key=d.stage+'-'+code
      const existing=rooms.get(key)
      if(role==='host'){
        if(existing)return ws.close(4001,'taken')
        room={code:key,host:ws,guests:new Set()}
        rooms.set(key,room)
      }else{
        if(!existing||existing.host.readyState!==1)return ws.close(4002,'missing')
        if(existing.guests.size>=3)return ws.close(4003,'full')
        room=existing
        ws.playerId='p:'+id
        room.guests.add(ws)
      }
      clearTimeout(timeout)
      return send(ws,{welcome:id})
    }
    if(ws===room.host){
      if(d.h!==1||!Array.isArray(d.f?.a)||!Array.isArray(d.l))return
      for(const guest of room.guests){
        if (d.f.a.some(a=>a?.[0]===guest.playerId)) send(guest,{peer:id,presence:d})
      }
    }else{
      if(buf.length>4096||d.h||!Array.isArray(d.p)||d.p.length!==7||!d.p.every(Number.isFinite)||!Array.isArray(d.q)||d.q.length>8)return
      const q=d.q.filter(c=>Array.isArray(c)&&c.length<=6&&Number.isSafeInteger(c[0])&&['e','g','w','buy','v','rank'].includes(c[1])&&c.every(v=>v===null||Number.isFinite(v)||typeof v==='string'&&v.length<100))
      const n=String(typeof d.n==='string'?d.n:'').replace(/[<>&]/g,'').slice(0,10)
      send(room.host,{peer:id,presence:{n,p:d.p,q,k:Number.isSafeInteger(d.k)?d.k:0}})
    }
  })
  ws.on('close',()=>{
    clearTimeout(timeout)
    if(!room)return
    if(room.host===ws){
      rooms.delete(room.code)
      for(const guest of room.guests)guest.close(4004,'host left')
    }else{
      room.guests.delete(ws)
      send(room.host,{left:id})
    }
  })
})
setInterval(()=>{
  for(const ws of sockets.clients){
    if(!ws.alive)ws.terminate()
    else{ws.alive=false;ws.ping()}
  }
},25000).unref()
const port=Number(process.env.PORT||3000)
server.listen(port,'0.0.0.0',()=>console.log('MONSTERS HOTEL on '+port))

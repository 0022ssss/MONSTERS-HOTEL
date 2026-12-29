/* 4館共通。操作はホストの確認が返るまで先頭から最大8件ずつ送る。 */
function queueAction(net,cmd){
 if(net.cmd.length>=96){note('通信待ちです。少し待って再度お試しください');return false}
 net.cmd.push([++net.cn,...cmd]);net.pt=T;net.t=0;
 if(!net.scheduled){
  net.scheduled=true;
  queueMicrotask(()=>{
   net.scheduled=false;
   if(net.role==='client'&&net.room&&net.t<=0)net.tick(0);
  });
 }
 return true;
}
function confirmActions(net,seq){
 if(!Number.isSafeInteger(seq)||seq<=(net.srv||0))return;
 net.srv=seq;net.okAt=T;
 while(net.cmd.length&&net.cmd[0][0]<=seq)net.cmd.shift();
 if(net.cmd.length)net.t=0;
}
function sendPlayer(net,r2){
 const a=ME,p=[r2(a.x),r2(a.y),r2(a.z),r2(a.yaw),r2(a.pitch),(a.use?1:0)|(a.torch?2:0)|(a.work?4:0),r2(a.sp)];
 const now=performance.now(),old=net.lastPose;
 // 直前の送信が欠落しても、停止位置と受信確認を定期的に再送。
 if(net.ok&&!net.cmd.length&&old&&now-net.poseAt<250&&net.poseAck===net.ack&&net.fxAck===net.lastFx&&
    p.every((v,i)=>old[i]===v))return;
 net.lastPose=p;net.poseAt=now;net.poseAck=net.ack;net.fxAck=net.lastFx;
 net.room.presence({n:a.name,p,q:net.cmd.slice(0,8),k:net.ack,fx:net.lastFx}).catch(()=>{net.lastPose=null});
}
// 状態の差分を計算する頻度と、位置・カメラを送る頻度を分ける。
// 物を持ち替えた瞬間、会計、接客などは次の周期を待たない。
function refreshState(net,frame){
 const stamp=frame.a.map(a=>[a[9],a[14],a[15]].join('/')).join('|');
 if(!net.urgent&&net.nextState>T&&net.lastMoney===frame.m&&net.lastHands===stamp&&net.lastEffect===net.fxn)return;
 net.nextState=T+.10;net.urgent=false;net.lastMoney=frame.m;net.lastHands=stamp;net.lastEffect=net.fxn;
 const data=net.units();
 for(const k in data){
  const j=JSON.stringify(data[k]),prev=net.log.get(k);
  if(prev&&prev.j===j)continue;
  net.log.delete(k);
  // バージョンの付いた値は、次フレームのゲーム更新から切り離す。
  net.log.set(k,{n:++net.ver,j,v:j===undefined?null:JSON.parse(j)});
 }
 for(const [k,o] of net.log){
  if(!(k in data)&&o.v!==null){
   net.log.delete(k);net.log.set(k,{n:++net.ver,j:'null',v:null,t:T});
  }else if(o.v===null&&o.t!=null&&T-o.t>180)net.log.delete(k);
 }
}
function finishInitialSync(net){
 if(net.synced)return;
 // 参加者の初期マップにしか残っていない物を取り除く。
 for(const id in S.items)if(!net.cache['i:'+id]&&!S.items[id].by)delete S.items[id];
 net.synced=true;
}

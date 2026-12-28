/* ============================================================
   13 GUESTS — 宿泊客の一日(ホストだけが動かす)
   到着→受付→客室→過ごす→就寝→朝食→会計→出発 を1本の流れとして書く
   ============================================================ */
const QS=[[-11.0,-2.15],[-10.15,-1.55],[-9.35,-1.2],[-9.0,-.75]];
const STALL=[0,1,2,3].map(k=>1+2.75*(k+.5)), ROAD_IN=25.7, ROAD_OUT=22.4;
const L=(g,x)=>RXL(g.room,x);
const say=(g,t)=>{g.say=t;g.sn=(g.sn||0)+1;g.sayT=4.6;fx('talk',at3(g.x,g.z,1.6),g.look%2?150:215)};
const OPEN=['こんばんは。今夜泊まれる部屋はありますか？','やっと着いた……。一晩お願いします。','ここ、ずいぶん静かな場所ですね……。','森の中で迷いかけました。空いていますか？','看板の灯りを見て来ました。一泊できますか？'];
const wait=function*(t){while(t>0)t-=yield};
function* turn(g,yaw,t=.5){while(t>0){const dt=yield;t-=dt;g.yaw=angTo(g.yaw,yaw,dt*6)}}
const angTo=(a,b,k)=>{let d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+clamp(d,-k,k)};
/* 歩行:経路に沿って曲がりながら進む。扉は手前で止まって開け、通ったら閉める */
function* walk(g,x,z,o={}){let path=findPath(g.x,g.z,x,z),i=0,stuck=0,rep=0,lx=g.x,lz=g.z,tm=0;g.an=o.an||(g.carry?'case':'stand');if(!path){g.fail=(g.fail||0)+1;return false}
 const max=o.sp||(o.run?4:1.62);const near=[];let L0=0,qx0=g.x,qz0=g.z;for(const p of path){L0+=Math.hypot(p[0]-qx0,p[1]-qz0);qx0=p[0];qz0=p[1]}/* 譲り合いで進めないときは、一定時間で人を避けるのをやめて通り抜ける */const lim=7+L0/max*1.6;
 while(true){const dt=yield;tm+=dt;const tx=path[i][0],tz=path[i][1],dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);
  if(d<(i<path.length-1?.22:.07)){if(++i>=path.length)break;continue}
  let v=max;const want=Math.atan2(dx,dz),off=Math.abs(Math.atan2(Math.sin(want-g.yaw),Math.cos(want-g.yaw)));g.yaw=angTo(g.yaw,want,dt*(o.run?9:5.2));v*=clamp(1.15-off*.75,.12,1);if(i===path.length-1)v=Math.min(v,Math.max(.35,d*3));
  let block=false;for(const q of DOORS){const e=Math.hypot(q.x-g.x,q.z-g.z);if(e<1.25){const to=(q.x-g.x)*dx+(q.z-g.z)*dz;let cross=false;let px=g.x,pz=g.z;for(let j=i;j<Math.min(path.length,i+3);j++){if(segD(q.x,q.z,px,pz,path[j][0],path[j][1])<.42)cross=true;px=path[j][0];pz=path[j][1]}
    if(cross&&to>0&&!S.doors[q.k]){S.doors[q.k]=1;q.t=.55}if(cross&&to>0&&q.t>0){block=true}if(cross&&!near.some(n=>n.q===q))near.push({q,on:0})}}
  /* 他の人とぶつからない */if(tm<lim)for(const p of crowd()){if(p===g||p.w===g)continue;const ex=p.x-g.x,ez=p.z-g.z,e=Math.hypot(ex,ez);if(e<.75&&e>.001){const f=(ex*Math.sin(g.yaw)+ez*Math.cos(g.yaw))/e;if(f>.3){v*=clamp((e-.38)/.4,0,1);if(p.sp>.1||e<.6){const s=.55*dt,nx=g.x+Math.cos(g.yaw)*s*-1,nz=g.z+Math.sin(g.yaw)*s;if(!nHit(nx,nz)){g.x=nx;g.z=nz}}}}}
  if(block)v=0;g.sp=lerp(g.sp||0,v,Math.min(1,dt*8));const s=Math.min(d,g.sp*dt);const nx=g.x+Math.sin(g.yaw)*s,nz=g.z+Math.cos(g.yaw)*s;if(!nHit(nx,nz)||nHit(g.x,g.z)){g.x=nx;g.z=nz}else if(!nHit(nx,g.z))g.x=nx;else if(!nHit(g.x,nz))g.z=nz;else{const qx=g.x+dx/d*s,qz=g.z+dz/d*s;if(!nHit(qx,qz)){g.x=qx;g.z=qz}}
  g.y=stepY(g,dt);stuck+=dt;if(stuck>2.2){if(Math.hypot(g.x-lx,g.z-lz)<.25&&!block){if(++rep>7){g.fail=(g.fail||0)+1;g.sp=0;return false}path=findPath(g.x,g.z,x,z)||path;i=0}lx=g.x;lz=g.z;stuck=0}
  for(const n of near){const e=Math.hypot(n.q.x-g.x,n.q.z-g.z);if(e<.45)n.on=1;else if(n.on===1&&e>1.0){n.on=2;closeDoor(n.q)}}}
 for(const n of near)if(n.on===1)closeDoor(n.q);g.sp=0;if(o.yaw!=null)yield* turn(g,o.yaw);return true}
const closeDoor=q=>{if(q.k==='lobby'&&S.h<37&&hourOf()<22.5&&hourOf()>6)return;q.close=.5};
const stepY=(g,dt)=>{const t=Math.max(0,groundAt(g.x,g.z,(g.y||0)+.1));return g.y+(t-g.y)*Math.min(1,dt*9)};
const segD=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?clamp(((px-ax)*dx+(pz-az)*dz)/l):0;return Math.hypot(ax+dx*t-px,az+dz*t-pz)};
const crowd=()=>[...Object.values(S.guests).filter(g=>!g.hid&&g.an!=='lie'&&g.an!=='sit'&&g.an!=='eat'),...actors];
function doorsTick(dt){for(const q of DOORS){if(q.t>0)q.t-=dt;if(q.close>0){q.close-=dt;if(q.close<=0){if([...crowd()].some(p=>Math.hypot(p.x-q.x,p.z-q.z)<.95))q.close=.4;else{S.doors[q.k]=0}}}}}
/* 椅子・ベッドへ座る/立つ:短い移動をアニメーションでつなぐ */
function* glide(g,x,z,y,yaw,an,t=.65){const a=[g.x,g.z,g.y,g.yaw];let k=0;if(yaw!=null){while(Math.abs(Math.atan2(Math.sin(yaw-g.yaw),Math.cos(yaw-g.yaw)))>.25){const dt=yield;g.yaw=angTo(g.yaw,yaw,dt*5)}a[3]=g.yaw}g.an=an;const b=a[3]+Math.atan2(Math.sin((yaw??a[3])-a[3]),Math.cos((yaw??a[3])-a[3]));while(k<1){k=Math.min(1,k+(yield)/t);const e=sstep(0,1,k);g.x=lerp(a[0],x,e);g.z=lerp(a[1],z,e);g.y=lerp(a[2],y,e);g.yaw=lerp(a[3],b,e)}}
function* standUp(g){if(g.sp0){const p=g.sp0;g.sp0=null;yield* glide(g,p[0],p[1],p[2],null,'stand',.6)}g.an='stand'}
function* sitOn(g,x,z,y,yaw,an='sit'){g.sp0=[g.x,g.z,g.y];yield* glide(g,x,z,y,yaw,an)}

/* ---------- 部屋の中の居場所 ---------- */
const mirY=(g,y)=>g.room%2?-y:y;
const SPOTS={
 bed:function*(g){const tw=g.room===1,z=tw?-1.95:-3.3;yield* walk(g,L(g,1.95),z,{yaw:mirY(g,-PI/2)});yield* sitOn(g,L(g,2.62),z,FY-.02,mirY(g,-PI/2))},
 chair:function*(g){const tw=g.room===1,x=tw?2.13:g.room===3?2.2:2.48,z=tw?-.8:g.room===3?-1.0:-.97;if(S.rooms[g.room].fallen.Chair_1)return yield* SPOTS.bed(g);yield* walk(g,L(g,x-.42),z-.1,{yaw:mirY(g,PI/2)});yield* sitOn(g,L(g,x+.02),z,FY-.0,mirY(g,PI/2))},
 window:function*(g){yield* walk(g,L(g,1.75),-.55,{yaw:0})},
 bath:function*(g){S.rooms[g.room].bl=1;yield* walk(g,L(g,1.62),-6.95,{yaw:0});S.doors['b'+g.room]=0;yield* wait(RR(5,10));fx('water',at3(g.x,g.z));yield* wait(RR(4,8));yield* walk(g,L(g,3.6),-6.6);S.rooms[g.room].bl=0;S.doors['b'+g.room]=0},
 greet:function*(g){yield* walk(g,L(g,1.25),-1.45,{yaw:mirY(g,-.45)})}};
/* ---------- 車 ---------- */
const carPath=(k)=>new THREE.CatmullRomCurve3([[-52,ROAD_IN],[-30,ROAD_IN],[-15,ROAD_IN-.2],[-9.6,22.6],[-8.2,18.5],[-7,13.6],[-2.5,11.3],[STALL[k]-4.2,11.0],[STALL[k]-.8,9.6],[STALL[k],7.4],[STALL[k],5.6]].map(p=>new THREE.Vector3(p[0],0,p[1])),false,'catmullrom',.35);
const outBack=k=>new THREE.CatmullRomCurve3([[STALL[k],5.6],[STALL[k],8.6],[STALL[k]+1.6,10.9],[STALL[k]+4.2,11.4]].map(p=>new THREE.Vector3(p[0],0,p[1])),false,'catmullrom',.4);
const outFwd=k=>new THREE.CatmullRomCurve3([[STALL[k]+4.2,11.4],[STALL[k]-1,11.6],[-3,12.2],[-8.2,15.4],[-9.4,19.4],[-14,ROAD_OUT],[-34,ROAD_OUT],[-74,ROAD_OUT]].map(p=>new THREE.Vector3(p[0],0,p[1])),false,'catmullrom',.35);
function* drive(c,cv,v0,back){const len=cv.getLength();let s=0,v=v0>6?v0:.2;const p=new THREE.Vector3(),t=new THREE.Vector3(),q=new THREE.Vector3();while(s<len){const dt=yield;const left=len-s;cv.getPointAt(Math.min(1,s/len),p);cv.getTangentAt(Math.min(1,s/len),t);cv.getTangentAt(Math.min(1,(s+4)/len),q);let mx=clamp(1-t.angleTo(q)*1.1,.3,1)*(p.z>21?14:back?3:6);if(!(back||cv.__out))mx=Math.min(mx,.35+left*.95);
  for(const a of crowd()){const dx=a.x-p.x,dz=a.z-p.z,f=(dx*t.x+dz*t.z),l=Math.abs(-dx*t.z+dz*t.x);if(f>0&&f<4.4&&l<1.3){mx=0;if(!c.hk||T-c.hk>4){c.hk=T;fx('horn',at3(p.x,p.z))}}}
  v+=clamp(mx-v,-11*dt,5*dt);if(mx===0)v=Math.max(0,v-14*dt);s+=Math.max(0,v)*dt;cv.getPointAt(Math.min(1,s/len),p);cv.getTangentAt(Math.min(1,s/len),t);c.x=p.x;c.z=p.z;c.v=v;c.r=Math.atan2(-t.z,t.x)+(back?PI:0)}c.v=0}
/* ---------- 一生 ---------- */
function newGuest(o={}){const k=[2,0,3,1].find(k=>!Object.values(S.cars).some(c=>c.k===k));if(k===undefined)return null;const id='g'+uid(),lk=RI(0,60);
 const g={id,look:lk,room:-1,ph:'drive',x:-52,z:ROAD_IN,y:0,yaw:0,sp:0,an:'stand',hid:1,fear:0,sat:{clean:4.2,food:3.4,serve:4.1,equip:4.1,safe:5},k,lug:o.lug||0,carry:0,req:null,res:null,say:'',sn:0,talked:0,ev:[],order:null,due:o.due??RR(30.2,31.4),inRoom:o.inRoom??CHANCE(.35),bedAt:RR(22.8,24),upAt:RR(29.9,30.4),outAt:RR(32.2,34),want:o.want??null,late:0};S.cars[id]={x:-52,z:ROAD_IN,r:0,v:9,k,c:RI(0,5)};S.guests[id]=g;g.co=life(g,o);return g}
function* life(g,o){const rz=g.rz||0;g.rz=0;const c=S.cars[g.id];if(!rz){yield* drive(c,carPath(g.k),13);yield* wait(.8);fx('cardoor',at3(c.x,c.z));
 g.hid=0;g.x=STALL[g.k]+1.32;g.z=5.7;g.y=0;g.yaw=PI/2;yield* wait(.5);yield* walk(g,STALL[g.k]+1.38,8.3);fx('cardoor',at3(c.x,c.z+2));g.carry=1;yield* wait(.8)}
 if(rz<2){g.ph='queue';if(!S.queue.includes(g.id))S.queue.push(g.id)}let sl=-1,rang=0,w=0;
 while(!g.key){const s=Math.min(QS.length-1,S.queue.indexOf(g.id));if(s!==sl){sl=s;yield* walk(g,QS[s][0],QS[s][1],{yaw:PI})}
  const dt=yield;w+=dt;if(sl===0&&!rang){rang=1;w=0;g.ph='desk';fx('bell',at3(-11,-2.86,1.2));}if(sl===0&&rang&&!g.talked&&w>16*rang){rang++;fx('bell',at3(-11,-2.86,1.2));g.sat.serve-=.35}
  if(w>180-40*LK()&&!g.talked||w>265-45*LK()){say(g,'もういいです。別の宿を探します。');S.queue=S.queue.filter(q=>q!==g.id);S.today.fled++;rate('serve',1,.12);pushReview(1,'受付でずっと待たされました。泊まれませんでした。');yield* leave(g);return}}
 S.queue=S.queue.filter(q=>q!==g.id);if(rz<2){g.sat.serve+=w<35?.6:w<70?.2:-.3;g.ph='toroom';yield* wait(.9)}
 if(g.lug&&rz<2){g.carry=0;const it=spawn('suitcase',g.x+.42,FY,g.z+.25,{room:g.room,c:g.look%5});g.lugId=it.id;g.lugT=T}
 const r=S.rooms[g.room];yield* walk(g,L(g,.75),-.95);r.lit=1;fx('switch',at3(g.x,g.z));
 if(g.carry){yield* walk(g,L(g,.85),-1.75,{yaw:mirY(g,-PI/2)});g.carry=0;const it=spawn('suitcase',L(g,.42),FY,-1.62,{room:g.room,c:g.look%5,own:1},{r:PI/2});g.own=it.id;fx('put',at3(g.x,g.z));yield* wait(.8)}
 g.ph='stay';g.inr=1;yield* stay(g)}
function* stay(g){while(true){const h=S.h,r=S.rooms[g.room];
  if(g.panic){yield* panic(g);continue}
  if(h>=35||(h>=g.outAt&&g.ate)){yield* checkout(g);return}
  if(g.due!=null&&h>=g.due&&!g.ate&&!g.order){yield* breakfast(g);continue}
  if(g.req&&['towel','pillow','water'].includes(g.req.k)){yield* standUp(g);if(!g.inr||Math.hypot(g.x-L(g,1.25),g.z+1.45)>.5)yield* SPOTS.greet(g);g.an='stand';yield* wait(1);continue}
  if(h>=g.bedAt&&h<g.upAt&&!g.scared){if(g.an!=='lie'){yield* standUp(g);const tw=g.room===1,z=tw?-1.95:-3.3;yield* walk(g,L(g,1.95),z);r.lit=0;r.tv=0;fx('switch',at3(g.x,g.z));g.sp0=[g.x,g.z,FY];g.slept=1;yield* glide(g,L(g,2.62),z,FY-.02,mirY(g,-PI/2),'sit');yield* glide(g,L(g,2.5),z,FY+.46,mirY(g,-PI/2),'lie',1.1)}yield* wait(1);continue}
  if(g.an==='lie'){r.lit=1;r.made=false;yield* glide(g,L(g,2.62),g.room===1?-1.95:-3.3,FY-.02,mirY(g,-PI/2),'sit',1);yield* wait(1.5)}
  yield* standUp(g);const a=PICK(r.tvok&&S.power?['bed','chair','bath','window','bed']:['chair','window','bath']);g.act=a;if(a==='bed'&&r.tvok&&S.power&&!r.tv){r.tv=1}yield* SPOTS[a](g);let t=a==='window'?RR(5,10):a==='bath'?0:RR(16,34);
  while(t>0){t-=yield;if(g.panic||(g.req&&['towel','pillow','water'].includes(g.req.k))||(S.h>=g.bedAt&&S.h<g.upAt)||(g.due!=null&&S.h>=g.due&&!g.ate&&!g.order)||S.h>=(g.outAt||99))break}}}
/* 朝食:食堂か客室で待ち、届いたら食べる */
function* breakfast(g){yield* standUp(g);const r=S.rooms[g.room];const mn=MENU(),of=c=>mn.filter(k=>DISH[k].c===c);const n=S.day===1?2:CHANCE(.55)?3:2;let o=[PICK(of('main')),PICK(of('drink'))];if(n===3){const x=[...of('side'),...of('main').filter(k=>k!==o[0])];o.splice(1,0,PICK(x))}
 const seats=[];for(let t=0;t<3;t++)seats.push([[-5.75,-3.45,-1.15][t],-2.38,0,t],[[-5.75,-3.45,-1.15][t],-1.12,PI,t]);
 const used=Object.values(S.guests).filter(q=>q.seat!=null).map(q=>q.seat);const free=seats.map((_,i)=>i).filter(i=>!used.some(u=>seats[u][3]===seats[i][3]));
 if(!g.inRoom&&free.length){const s=PICK(free),q=seats[s];g.seat=s;g.inr=0;r.lit=0;r.tv=0;yield* walk(g,q[0]+(q[2]?.0:.0)+.52,q[1]+(q[2]?.12:-.12));S.doors['r'+g.room]=0;yield* sitOn(g,q[0],q[1]+(q[2]?.03:-.03),FY+.0,q[2]);g.tb=[q[0],FY+.75,-1.75+(q[2]?.21:-.21)]}
 else{yield* SPOTS.chair(g);const tw=g.room===1;g.tb=[L(g,tw?2.75:g.room===3?2.95:3.1),FY+.737,tw?-.78:-.96]}
 g.order=o;g.oT=0;say(g,g.seat!=null?'おはようございます。朝食をお願いします。':'部屋で朝食をいただけますか？');yield* eatWait(g)}
function* eatWait(g){const r=S.rooms[g.room];
 while(!g.got&&g.oT<100&&S.h<35.2){g.oT+=yield;if(g.panic)break;if(g.oT>62&&!g.nag){g.nag=1;say(g,'朝食はまだでしょうか……。');g.sat.food-=.6}}
 if(g.got){const f=g.got;g.order=null;g.an='eat';const it=S.items[g.trayId];const nb=Object.values(f).filter(v=>v===2).length;const sp=g.oT<45?.7:g.oT<80?.3:-.2;g.sat.food=clamp(4.4+sp-nb*1.3,1,5);g.ev.push(nb?'burnt':g.oT<60?'yum':'food');say(g,nb?'……少し焦げていますね。':PICK(['いい香り。いただきます。','おいしそう！ありがとう。','これは元気が出ますね。']));yield* wait(7);if(it){it.d={dirty:1,mug:f.coffee||f.milk?1:0,bowl:f.soup?1:0}}g.ate=1;money(nb?2:RI(4,8),g.x,g.z,'tip');yield* wait(1)}
 else{g.order=null;g.ate=1;if(!g.panic){g.sat.food=1.3;g.ev.push('nofood');say(g,'もう時間なので、朝食は結構です。')}}
 yield* standUp(g);g.seat=null;if(!g.inr){yield* walk(g,L(g,.75),-.95);g.inr=1;r.lit=1}}
function* checkout(g){yield* standUp(g);g.req=null;const r=S.rooms[g.room];g.inr=1;yield* walk(g,L(g,.85),-1.75,{yaw:mirY(g,-PI/2)});yield* wait(.7);for(const id of[g.own,g.lugId])if(id&&S.items[id]&&!S.items[id].by)delete S.items[id];g.carry=1;fx('pick',at3(g.x,g.z));
 g.ph='out';g.inr=0;r.lit=0;r.tv=0;yield* walk(g,L(g,.75),.9);S.doors['r'+g.room]=0;const rm=g.room;S.rooms[rm].guest=null;makeDirty(rm,g);
 yield* payOut(g)}
function* payOut(g){if(!S.queue.includes(g.id))S.queue.push(g.id);let sl=-1,w=0,rang=0;while(!g.paid){const s=Math.min(QS.length-1,S.queue.indexOf(g.id));if(s!==sl){sl=s;yield* walk(g,QS[s][0],QS[s][1],{yaw:PI})}w+=yield;if(sl===0&&!rang){rang=1;w=0;g.ph='pay';fx('bell',at3(-11,-2.86,1.2));say(g,'チェックアウトをお願いします。')}if(sl===0&&w>42){g.sat.serve-=.8;say(g,'代金はここに置いておきますね。');settle(g,null)}}
 S.queue=S.queue.filter(q=>q!==g.id);yield* wait(1.4);yield* leave(g)}
function settle(g,a){g.paid=1;const q=g.sat;for(const k in q)q[k]=clamp(q[k],1,5);const avg=(q.clean+q.food+q.serve+q.equip+q.safe)/5;const st=clamp(Math.round(avg-(g.fear>55?.6:0)),1,5);const pay=Math.round((52+avg*7+(S.upg.bed?16:0)+(S.upg.wall?9:0)+(g.room===1?8:0))/1)+(st===5?RI(6,12):0);money(pay,-11,-2.9,'room');for(const k in q)rate(k,q[k],.2);S.today.guests++;S.total.guests++;pushReview(st,reviewText(g,st));if(a)say(g,st>=4?PICK(['お世話になりました。また来ます。','いい宿でした。ありがとう！']):PICK(['……ええ、どうも。','なかなか忘れられない夜でした。']));
 const k=S.items['key'+RNO(g.room)];if(k){Object.assign(k,{x:-10.75+g.room*.09,y:FY+1.077,z:-2.86,r:1.2,by:null,at:null,room:null})}g.key=null;fx('key',at3(-10.8,-2.8))}
function* leave(g){g.ph='leave';g.inr=0;const c=S.cars[g.id];yield* standUp(g);yield* walk(g,STALL[g.k]+1.35,g.flee?6.6:8.3,{run:g.flee});g.carry=0;fx('cardoor',at3(c.x,c.z+1));if(!g.flee){yield* wait(.6);yield* walk(g,STALL[g.k]+1.32,5.8)}g.hid=1;yield* wait(.7);fx('cardoor',at3(c.x,c.z));yield* wait(.6);const b=outBack(g.k);yield* drive(c,b,1,true);yield* wait(.4);const f=outFwd(g.k);f.__out=1;yield* drive(c,f,1);delete S.cars[g.id];delete S.guests[g.id]}

/* ---------- 恐怖 ---------- */
function scare(g,n,why){n*=.7;if(!g||g.room<0||['drive','queue','desk','toroom','leave','pay','out'].includes(g.ph))return;const was=g.fear;g.fear=clamp(g.fear+n,0,100);g.sat.safe-=n*.024;g.lastScare=T;if(why&&!g.ev.includes(why))g.ev.push(why);if(n>=5&&!(g.gsT>T)){g.gsT=T+7;fx(n>=14?'scream':'gasp',at3(g.x,g.z,1.6));say(g,PICK(n>=14?['きゃああっ！','な、何かいる！','助けて！']:['いま、何か……。','ひっ……。','気のせい、ですよね？']))}
 if(was<58&&g.fear>=58&&!g.panic)g.panic=1}
/* 恐怖で部屋を飛び出す → 助けてもらう → 霊が消えるまでロビーで待つ */
function* panic(g){if(g.order){g.order=null;g.ate=1;g.ev.push('nofood')}g.seat=null;yield* standUp(g);g.scared=1;g.inr=0;g.ph='panic';g.calmed=0;say(g,'もう無理！ 誰か来て！');fx('scream',at3(g.x,g.z,1.6));yield* walk(g,L(g,1.75)+RR(-.2,.2),1.15,{run:1,an:'panic'});S.doors['r'+g.room]=0;g.an='cower';let t=0;
 while(!g.calmed){t+=yield;if(g.fear>=99||t>75){g.flee=1;break}}
 if(g.flee){S.today.fled++;g.fear=100;say(g,'こんな所、もう帰ります！！');for(const id of[g.own,g.lugId])if(id&&S.items[id])delete S.items[id];g.req=null;const rm=g.room;S.rooms[rm].guest=null;makeDirty(rm,g);for(const k in S.rate)rate(k,k==='safe'?1:g.sat[k],k==='safe'?.35:.1);pushReview(1,PICK(['黒い何かに追いかけられました。もう二度と来ません。','夜中に逃げ出しました。命が惜しい人は泊まらないで。']));const k=S.items['key'+RNO(rm)];if(k&&!k.by)goHome(k);note(`${RNO(rm)}号室の客が逃げ出した……`,'bad');yield* leave(g);while(true)yield}
 g.an='stand';say(g,'ありがとう……。ロビーで待たせてください。');yield* walk(g,-8.2,-2.55,{yaw:-2.2});g.wait_=1;while(roomGhost(g.room)&&S.h<32){const dt=yield;g.fear=Math.max(12,g.fear-dt*1.1)}g.wait_=0;say(g,'もう大丈夫……ですよね？');yield* walk(g,L(g,.75),-.95);g.panic=0;g.scared=0;g.ph='stay';g.inr=1;S.rooms[g.room].lit=1;if(S.h>g.bedAt)g.bedAt=Math.min(g.upAt-.5,S.h+.4)}
const roomGhost=i=>Object.values(S.ghosts).find(q=>q.room===i&&q.st!=='bye');

/* ---------- 口コミ ---------- */
function pushReview(st,t){S.reviews.unshift({st,t,d:S.day});S.reviews.length=Math.min(S.reviews.length,14);S.today.rev.push(st);fx('!review',null,[st,t])}
function reviewText(g,st){const e=g.ev,q=g.sat,bad=[],good=[];if(q.clean>=4.4)good.push('部屋も清潔で');if(e.includes('yum'))good.push('朝食も最高でした');if(q.serve>=4.6)good.push('スタッフの対応も早くて');if(S.upg.bed&&CHANCE(.5))good.push('ベッドがふかふかで');
 if(e.includes('tvghost'))bad.push('夜中にテレビが勝手につきました');if(e.includes('float'))bad.push('椅子が宙に浮いた気がします');if(e.includes('shadow'))bad.push('窓の外に黒い人影がいました');if(e.includes('sheet'))bad.push('髪の長い白い女が、枕元に立っていました');if(e.includes('slime'))bad.push('お風呂から、目がたくさんあるものが出てきました');if(e.includes('dark'))bad.push('夜中に停電しました');if(e.includes('burnt'))bad.push('朝食が焦げていました');if(e.includes('nofood'))bad.push('朝食が出てきませんでした');if(e.includes('late'))bad.push('お願いしたものがなかなか届きませんでした');
 if(st>=4)return (good.length?good.slice(0,2).join('、'):'静かでくつろげました')+'。'+(bad.length&&CHANCE(.6)?'ただ、'+bad[0]+'。':'')+'また来ます。';if(st===3)return 'スタッフは親切でしたが、'+(bad[0]||'設備の古さが気になりました')+'。';return (bad.slice(0,2).join('。')||'期待したほどではありませんでした')+'。もう来ないと思います。'}

/* ---------- 客への対応(話す・鍵・品物・会計・救助) ---------- */
const RQ={towel:['タオル','タオルをもう1枚いただけますか？'],pillow:['枕','枕をもう1つお願いします。'],water:['水','お水をいただけますか？'],bulb:['電球交換','部屋の電球が切れてしまって……。'],tv:['テレビ修理','テレビが映らないんです。'],dirty:['床掃除','床に飲み物をこぼしてしまいました。'],noise:['物音の調査','部屋のどこかから変な音がします。']};
function guestPrompt(g,a){if(!g||g.hid||a.cart)return null;const h=heldOf(a);
 if(g.ph==='desk'){if(!g.talked)return{e:'話しかける'};if(h?.t==='key')return{e:'鍵を渡す'};return h?null:need(g.want!=null?`${RNO(g.want)}号室の鍵を渡す`:'きれいな部屋の鍵を渡す')}
 if(g.ph==='pay')return{e:'会計をする'};if(g.ph==='panic'&&!g.calmed&&g.an==='cower')return{e:'落ち着かせて避難させる',hold:1.3};
 if(g.req&&h&&h.t===g.req.k)return{e:IT[h.t].lab+'を渡す'};if(g.order&&h?.t==='tray'&&!h.d.dirty)return{e:'朝食を渡す'};if(g.order&&h&&FOOD[h.t])return need('トレーに載せて運ぶ');
 if(g.ph==='stay'&&!h&&g.an!=='lie')return{e:'声をかける'};return null}
function guestExec(g,a){const h=heldOf(a);g.yaw=g.an==='sit'||g.an==='cower'?g.yaw:Math.atan2(a.x-g.x,a.z-g.z);
 if(g.ph==='desk'){if(!g.talked){g.talked=1;const c=RN.filter(i=>S.rooms[i].st==='ready'&&!S.rooms[i].guest);if(g.want!=null&&!c.includes(g.want))g.want=null;say(g,(g.want!=null?`予約した${RNO(g.want)}号室をお願いします。`:PICK(OPEN))+(g.lug?' 荷物も運んでもらえますか？':''));S.claims['desk']=a.id;return}
   const i=h.d.n-101,r=S.rooms[i];if(r.guest||r.st!=='ready'){fx('no',at3(g.x,g.z));say(g,r.guest?'そのお部屋、使用中のようですが……。':'まだ掃除が済んでいないようです。別の部屋を。');return}if(g.want!=null&&g.want!==i){fx('no',at3(g.x,g.z));say(g,`鍵が違います。${RNO(g.want)}号室です。`);return}
   release(a);h.by=null;h.at='guest';h.x=0;h.z=0;h.y=-9;g.room=i;r.guest=g.id;r.st='occupied';g.key=1;fx('key',at3(g.x,g.z));a.gave=T;say(g,PICK(['ありがとう。ゆっくりさせてもらいます。','どうも。助かります。','鍵、確かに。おやすみなさい。']));S.claims.desk=null;fx('!done',null,[`${RNO(i)}号室　チェックイン完了`,'']);if(i===3&&CHANCE(.6)){g.sat.serve+=.2}return}
 if(g.ph==='pay'){settle(g,a);return}
 if(g.ph==='panic'){g.calmed=1;g.fear=Math.max(20,g.fear-38);g.sat.safe+=1.1;g.sat.serve+=.5;fx('ok',at3(g.x,g.z));return}
 if(g.req&&h&&h.t===g.req.k){consume(a);solve(g.room,g.req.k,a);return}
 if(g.order&&h?.t==='tray'){const f=h.d.food||{},miss=g.order.filter(q=>!f[q]);if(miss.length){fx('no',at3(g.x,g.z));say(g,miss.map(q=>DISH[q].n).join('と')+'がまだのようです。');return}release(a);Object.assign(h,{x:g.tb[0],y:g.tb[1],z:g.tb[2],r:0,at:'table',room:null});g.trayId=h.id;g.got=f;plateTip(g,h);fx('dish',at3(g.x,g.z));rate('food',4.6,.05);fx('!done',null,['朝食を届けた',Object.values(f).includes(2)?'焦げた料理が混ざっていた……':g.order.map(q=>DISH[q].n).join('・')]);return}
 say(g,g.req?RQ[g.req.k]?.[1]||'……':g.fear>30?PICK(['このホテル、何かいませんか……？','さっき廊下で音がしました。']):PICK(['いい部屋ですね。','静かで落ち着きます。','朝食、楽しみにしています。','森の匂いがしますね。']))}
/* 依頼 */
const guestIn=i=>S.guests[S.rooms[i]?.guest];
function request(g,k){if(g.req||g.panic||g.ph!=='stay')return false;const r=S.rooms[g.room];if(k==='bulb')r.bulb=false;if(k==='tv'){r.tvok=false;r.tv=2}if(k==='dirty')for(let n=0;n<2;n++)r.stains.push(mkStain('spill',L(g,RR(1.0,1.9)),RR(-2.2,-.9)));g.req={k,t:0};S.phone={g:g.id,msg:RQ[k][1]};fx('!ring',null,RNO(g.room)+' '+RQ[k][0]);return true}
function solve(i,k,a){const g=guestIn(i);if(!g?.req||g.req.k!==k)return;const t=g.req.t;g.req=null;if(S.phone?.g===g.id)S.phone=null;const good=t<55,ok=t<110;g.sat.serve+=good?.55:ok?.2:-.4;if(k==='bulb'||k==='tv')g.sat.equip+=.3;if(!ok)g.ev.push('late');say(g,good?PICK(['早い！ ありがとうございます。','助かりました。気が利きますね。']):ok?'ありがとうございます。':'……ずいぶん待ちましたよ。');const tp_=ok?good?RI(4,8):RI(2,4):0;if(tp_)money(tp_,g.x,g.z,'tip');fx('!done',null,[`${RNO(i)}号室　依頼達成`,RQ[k][0]+(tp_?`　チップ $${tp_}`:'　（待たせすぎてチップなし）')]);fx('ok',at3(g.x,g.z));delete S.claims['req'+i]}
function suitcasePut(it,a){if(it.d.own||it.d.done)return;const i=it.d.room;if(it.room===i){it.d={...it.d,done:1};const g=S.guests[S.rooms[i].guest];if(g){const d=T-(g.lugT||T);say(g,'わざわざありがとう。これ、気持ちです。');g.sat.serve+=.5;const n=d<90?RI(6,10):RI(3,5);money(n,g.x,g.z,'tip');fx('!done',null,[`${RNO(i)}号室　荷物を届けた`,`チップ $${n}`])}delete S.claims['lug'+i]}}
function investigate(i,a){const g=guestIn(i);if(!ghBusy()&&CHANCE(S.day===1?0:.3)){say(g,'い、いま動きませんでした！？');spawnGhost(PICK(S.day>1?['polter','obake','slime']:['polter']),i);solve(i,'noise',a)}else{fx('creak',at3(RXL(i,3.6),-7.6));solve(i,'noise',a);note('古い配管のきしみだった')}}

/* ---------- 毎フレーム ---------- */
/* 鳴りっぱなしにしない:30秒で切れる。かけた客の用が済んだり、いなくなったりしたときも切れる */
let phRef=null,phT=0;function phoneTick(dt){const p=S.phone;if(!p){phRef=null;return}if(p!==phRef){phRef=p;phT=0}phT+=dt;const g=p.g&&S.guests[p.g];if(phT>30||p.g&&(!g||!g.req||g.panic))S.phone=null}
function guestsTick(dt){phoneTick(dt);for(const id in S.guests){const g=S.guests[id];if(g.sayT>0&&(g.sayT-=dt)<=0)g.say='';if(g.req){g.req.t+=dt;if(g.req.t>145-35*LK()){g.sat.serve-=.9;g.ev.push('late');if(g.req.k==='bulb'||g.req.k==='tv')g.sat.equip-=1;say(g,'もう結構です……。');if(S.phone?.g===id)S.phone=null;g.req=null}}if(g.fear>0&&T-(g.lastScare||0)>9)g.fear=Math.max(0,g.fear-dt*.55);if(!S.power&&g.inr&&g.ph==='stay'&&g.an!=='lie'){g.dk=(g.dk||0)+dt;if(g.dk>9){g.dk=0;scare(g,6,'dark')}}
  try{const r=g.co.next(dt);if(r.done&&S.guests[id]&&!g.fin){g.fin=1}}catch(e){console.error('guest',e);g.co=leave(g)}}
 for(const id in S.guests){const g=S.guests[id];g.ry??=RR(-.02,.02)}}
/* 見た目 */
const GV={},CV={};const CARC=[0x7f9a94,0xa8503c,0xc9b27a,0x4a5a7a,0x6b7a52,0x8a8a88];
function guestsView(dt){for(const id in GV)if(!S.guests[id]){scene.remove(GV[id].g);const k=IA.indexOf(GV[id].ia);if(k>=0)IA.splice(k,1);GV[id].lb.remove();delete GV[id]}
 for(const id in S.guests){const g=S.guests[id];let v=GV[id];if(v&&v.lk!==g.look){scene.remove(v.g);v.lb.remove();IA.splice(IA.indexOf(v.ia),1);delete GV[id];v=null}if(!v){v=GV[id]={lk:g.look,g:human(guestLook(g.look)),x:g.x,z:g.z,y:g.y,yaw:g.yaw,sp:0,sn:g.sn||0,lb:bubble()};scene.add(v.g);v.ia={k:'guest:'+id,o:v.g};IA.push(v.ia);const c=NR_(()=>suitcase('gs',[0x7c5130,0x3a4a4a,0x6b2f2a,0x4a4a5a,0x5a6a3a][g.look%5]));c.position.set(.02,-.46,.0);c.rotation.y=PI/2;v.g.userData.J.aR.hand.add(c);v.cs=c}
  const k=isHost()?1:1-Math.exp(-dt*10);const px=v.x,pz=v.z;if(Math.hypot(g.x-v.x,g.z-v.z)>4){v.x=g.x;v.z=g.z;v.y=g.y;v.yaw=g.yaw}v.x+=(g.x-v.x)*k;v.z+=(g.z-v.z)*k;v.y+=(g.y-v.y)*k;v.yaw+=Math.atan2(Math.sin(g.yaw-v.yaw),Math.cos(g.yaw-v.yaw))*k;const sp=Math.hypot(v.x-px,v.z-pz)/Math.max(dt,.001);v.sp=lerp(v.sp,Math.min(sp,5),.25);
  v.g.visible=!g.hid&&(g.inr?zones[RID(Math.max(0,g.room))].g.visible||S.rooms[g.room].lit:true);v.cs.visible=!!g.carry;v.cs.rotation.x=-(v.g.userData.J.k.bx||0)-(v.g.userData.J.k.eb||0);if(v.g.visible){{const J=v.g.userData.J;J.ex=g.an==='lie'?'sleep':g.panic||g.ph==='panic'?'fear':g.fear>35?'fear':g.an==='eat'?'happy':'calm';if(v.sf!==g.say){v.sf=g.say;if(g.say)J.talk=Math.min(2.6,.25+g.say.length*.09)}const dx=cam.position.x-v.x,dz=cam.position.z-v.z,d=Math.hypot(dx,dz),q=Math.atan2(Math.sin(Math.atan2(dx,dz)-v.yaw),Math.cos(Math.atan2(dx,dz)-v.yaw)),nr=d<3.4&&Math.abs(q)<1.3&&g.an!=='lie';J.hy=nr?q*.6:0;J.hx=0;J.gz=nr?[clamp(q*.8,-1,1),0]:[0,0];faceTick(J,dt,d<10)}placeHuman(v.g,v.x,v.y,v.z,v.yaw,g.an);animHuman(v.g,g.an,g.an==='sit'||g.an==='eat'||g.an==='lie'?0:v.sp,dt)}
  if(v.g.visible&&v.sp>.4){v.st=(v.st||0)+v.sp*dt;if(v.st>.74){v.st=0;const d=cam.position.distanceTo(v.g.position);if(d<5)sfx('foot',[v.x,.1,v.z])}}
  if(v.sn!==g.sn){v.sn=g.sn}bubbleAt(v.lb,v.g,g.say,g.hid,1.92+(g.an==='sit'||g.an==='eat'||g.an==='cower'?-.42:g.an==='lie'?-1.1:0))}
 for(const id in CV)if(!S.cars[id]){scene.remove(CV[id].o);if(CV[id].c)CV[id].c.on=false;delete CV[id]}let n=0;for(const e of amb.eng||[])e.g.gain.value=0;
 for(const id in S.cars){const c=S.cars[id];let v=CV[id];if(!v){const o=NR_(()=>window.__car('Car_'+id,CARC[c.c%6],0,0,0,c.c%2===0));o.parent?.remove(o);late.length=0;scene.add(o);v=CV[id]={o,c:addCol(0,0,0,1.5,0,0,'car'),x:c.x,z:c.z,r:c.r};v.c.nonav=true;o.traverse(m=>{if(m.isMesh)m.castShadow=true});const hl=new THREE.Group();for(const s of[-.6,.6]){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:0xffe2a8,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));q.position.set(2.4,.68,s);q.scale.setScalar(.9);hl.add(q)}o.add(hl);v.hl=hl}
  const k=isHost()?1:1-Math.exp(-dt*9);if(Math.hypot(c.x-v.x,c.z-v.z)>12){v.x=c.x;v.z=c.z;v.r=c.r}v.x+=(c.x-v.x)*k;v.z+=(c.z-v.z)*k;v.r+=Math.atan2(Math.sin(c.r-v.r),Math.cos(c.r-v.r))*k;v.o.position.set(v.x,.02+(c.v>.5?Math.sin(T*23)*.006:0),v.z);v.o.rotation.y=v.r;v.hl.visible=c.v>.05&&E.night>.2;const mv=c.v>.05;const hx=Math.abs(Math.cos(v.r))*2.2+Math.abs(Math.sin(v.r))*.85,hz=Math.abs(Math.sin(v.r))*2.2+Math.abs(Math.cos(v.r))*.85;Object.assign(v.c,{x0:v.x-hx,x1:v.x+hx,z0:v.z-hz,z1:v.z+hz,on:!mv});if(mv)shadowDirty=T%1<.5?shadowDirty:shadowDirty;if(v.was&&!mv)shadowDirty=true;v.was=mv;if(mv&&amb.eng&&n<2){const e=amb.eng[n++];setP(e.p,v.x,.6,v.z);e.g.gain.value=.16;e.o.frequency.value=44+c.v*7}}}
/* 吹き出し */
function bubble(){const e=document.createElement('div');e.className='say';e.hidden=true;$('says').append(e);return e}
const _bv=new THREE.Vector3();function bubbleAt(e,o,t,hid,h){if(!t||hid||mode!=='play'){e.hidden=true;return}_bv.set(o.position.x,o.position.y+h,o.position.z);const d=_bv.distanceTo(cam.position);if(d>9||!o.visible){e.hidden=true;return}_bv.project(cam);if(_bv.z>1||(e.classList.contains('nm')&&(Math.abs(_bv.x)>.96||Math.abs(_bv.y)>.92))){e.hidden=true;return}if(e.textContent!==t)e.textContent=t;e.hidden=false;const w=innerWidth,x=clamp((_bv.x*.5+.5)*w,130,w-130),y=clamp((-_bv.y*.5+.5)*innerHeight,90,innerHeight-160);e.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%) scale(${clamp(1.15-d*.035,.8,1.05)})`}

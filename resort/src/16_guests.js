/* ============================================================
   16 GUESTS — 宿泊客の一日(ホストだけが動かす)
   到着→受付→客室→思い思いに過ごす→就寝→食事→会計→出発
   ============================================================ */
const PERS={mild:{n:'温厚な方',w:1.6,f:.9},hasty:{n:'せっかちな方',w:.55,f:1},neat:{n:'きれい好きな方',w:1,f:1},timid:{n:'怖がりな方',w:1.1,f:1.55},glut:{n:'食いしん坊な方',w:1,f:.9},rich:{n:'お金持ちの方',w:.8,f:1},owl:{n:'夜更かしの方',w:1.1,f:.8}};
const BELLP=[-5.3,1.5,-2.2],FRP=[-5.5,1.6,-2.2];/* フロントの卓上 */
const NAMES=['ブラウン','ミラー','ウィルソン','ガルシア','テイラー','クラーク','ルイス','ヤング','アレン','スコット','ベイカー','ネルソン','カーター','ペレス','ターナー','パーカー','モリス','リード','クーパー','ワード','グレイ','ロス','フォスター','ペリー'];
const QS=[[-4.3,-2.2,-PI/2],[-3.4,-2.3,-PI/2],[-2.55,-2.55,-PI/2],[-1.7,-2.85,-PI/2],[-.85,-3.15,-PI/2],[0,-3.45,-PI/2],[.85,-3.75,-PI/2],[1.7,-4.05,-PI/2]];
const L=(g,v)=>RXL(g.room,v),GY=g=>RY(g.room),mirY=(g,y)=>ROOMS_[g.room].m?-y:y;
const say=(g,t)=>{g.say=t;g.sn=(g.sn||0)+1;g.sayT=4.8;fx('talk',at3(g.x,g.z,g.y+1.6),LOOKS[g.look%LOOKS.length].lip?225:155)};
const OPEN=['こんばんは。一晩お願いします。','やっと着きました。泊まれますか？','看板の灯りを見て来ました。','立派な山荘ですね。雪山が見えて最高です。'];
const wait=function*(t){while(t>0)t-=yield};
const angTo=(a,b,k)=>{let d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+clamp(d,-k,k)};
function* turn(g,yaw,t=.5){while(t>0){const dt=yield;t-=dt;g.yaw=angTo(g.yaw,yaw,dt*6)}}
const crowd=()=>[...Object.values(S.guests).filter(g=>!g.hid&&!/^(lie|sit|eat|read)$/.test(g.an)),...actors];
const segD=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?clamp(((px-ax)*dx+(pz-az)*dz)/l):0;return Math.hypot(ax+dx*t-px,az+dz*t-pz)};
let stepY=(g,dt)=>{const t=FYat(g.x,g.z,(g.y||0)+.06);return Math.abs(t-g.y)>.9?t:g.y+(t-g.y)*Math.min(1,dt*10)};
/* 歩行:経路に沿って曲がりながら進む。曲がり角と扉の手前では減速し、扉は開けて、通ったら閉める */
function* walk1(g,x,z,y,o={}){const st=!!o.staff;let path=findPath(g.x,g.z,g.y,x,z,y,st),i=0,stuck=0,rep=0,lx=g.x,lz=g.z;g.an=o.an||(g.carry?'case':'stand');if(!path){g.fail=(g.fail||0)+1;return false}
 const max=(o.sp||(o.run?4:g.pace||1.55));const near=[];let tm=0;let L0=0,qx0=g.x,qz0=g.z;for(const p of path){L0+=Math.hypot(p[0]-qx0,p[1]-qz0);qx0=p[0];qz0=p[1]}/* 譲り合いで進めないときは、一定時間で人を避けるのをやめて通り抜ける */const lim=7+L0/max*1.6;
 while(true){const dt=yield;tm+=dt;const tx=path[i][0],tz=path[i][1],dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);
  if(d<(i<path.length-1?.22:.07)&&Math.abs(path[i][2]-g.y)<1){if(++i>=path.length)break;continue}
  let v=max;const want=Math.atan2(dx,dz),off=Math.abs(Math.atan2(Math.sin(want-g.yaw),Math.cos(want-g.yaw)));g.yaw=angTo(g.yaw,want,dt*(o.run?9:5.2));v*=clamp(1.15-off*.75,.12,1);if(i===path.length-1)v=Math.min(v,Math.max(.35,d*3));const slope=path[i][2]-g.y;g.cl=Math.abs(slope)>.12&&onStair(g.x,g.z)?Math.sign(slope):0;if(g.cl)v*=.78;
  let block=false;for(const q of GD){if(Math.abs(q.y-g.y)>1)continue;const e=Math.hypot(q.x-g.x,q.z-g.z);if(e<1.3){const to=(q.x-g.x)*dx+(q.z-g.z)*dz;let cross=false,px=g.x,pz=g.z;for(let j=i;j<Math.min(path.length,i+3);j++){if(segD(q.x,q.z,px,pz,path[j][0],path[j][1])<.45)cross=true;px=path[j][0];pz=path[j][1]}
    if(cross&&to>0&&!S.doors[q.k]){S.doors[q.k]=1;q.t=.55}if(cross&&to>0&&q.t>0)block=true;if(cross&&!near.some(n=>n.q===q))near.push({q,on:0})}}
  if(tm<lim)for(const p of crowd()){if(p===g||p.w===g||!sameF(p,g))continue;const ex=p.x-g.x,ez=p.z-g.z,e=Math.hypot(ex,ez);if(e<.75&&e>.001){const f=(ex*Math.sin(g.yaw)+ez*Math.cos(g.yaw))/e;if(f>.3){v*=clamp((e-.38)/.4,0,1);if(p.sp>.1||e<.6){const s=.55*dt,nx=g.x-Math.cos(g.yaw)*s,nz=g.z+Math.sin(g.yaw)*s;if(!nHit(nx,nz,g.y)){g.x=nx;g.z=nz}}}}}
  if(block)v=0;g.sp=lerp(g.sp||0,v,Math.min(1,dt*8));const s=Math.min(d,g.sp*dt);const nx=g.x+Math.sin(g.yaw)*s,nz=g.z+Math.cos(g.yaw)*s;const H=(a,b)=>nHit(a,b,g.y);if(!H(nx,nz)||H(g.x,g.z)){g.x=nx;g.z=nz}else if(!H(nx,g.z))g.x=nx;else if(!H(g.x,nz))g.z=nz;else{const qx=g.x+dx/d*s,qz=g.z+dz/d*s;if(!H(qx,qz)){g.x=qx;g.z=qz}}
  g.y=stepY(g,dt);stuck+=dt;if(stuck>2.2){if(Math.hypot(g.x-lx,g.z-lz)<.25&&!block){if(++rep>7){g.fail=(g.fail||0)+1;g.sp=0;g.cl=0;return false}const p2=findPath(g.x,g.z,g.y,x,z,y,st);if(p2){path=p2;i=0}if(rep>3){/* 人の列で詰まったときだけ、道の上へ寄せ直す */const p=path[Math.min(i,path.length-1)],e=Math.hypot(p[0]-g.x,p[1]-g.z)||1;const nx=g.x+(p[0]-g.x)/e*.12,nz=g.z+(p[1]-g.z)/e*.12;if(!H(nx,nz)){g.x=nx;g.z=nz}}}lx=g.x;lz=g.z;stuck=0}
  for(const n of near){const e=Math.hypot(n.q.x-g.x,n.q.z-g.z);if(e<.5)n.on=1;else if(n.on===1&&e>1.05){n.on=2;closeDoor(n.q)}}}
 for(const n of near)if(n.on===1)closeDoor(n.q);g.sp=0;g.cl=0;if(o.yaw!=null)yield* turn(g,o.yaw);return true}
const closeDoor=q=>{q.close=.5};
const onStair=(x,z)=>(Math.abs(Math.abs(x)-5.9)<1&&z<-5.4&&z>-11.3)||(Math.abs(Math.abs(x)-3.9)<1.5&&z<-5.2&&z>-7.9)||(Math.abs(Math.abs(x)-13.8)<1.6&&z>-7.2&&z<-2.6);
function doorsTick(dt){for(const q of GD){if(q.t>0)q.t-=dt;if(q.close>0){q.close-=dt;if(q.close<=0){if(crowd().some(p=>Math.abs((p.y||0)-q.y)<1&&Math.hypot(p.x-q.x,p.z-q.z)<.95))q.close=.4;else S.doors[q.k]=0}}}}
function* glide(g,x,z,y,yaw,an,t=.65){const a=[g.x,g.z,g.y,g.yaw];let k=0;if(yaw!=null){while(Math.abs(Math.atan2(Math.sin(yaw-g.yaw),Math.cos(yaw-g.yaw)))>.25){const dt=yield;g.yaw=angTo(g.yaw,yaw,dt*5)}a[3]=g.yaw}g.an=an;const b=a[3]+Math.atan2(Math.sin((yaw??a[3])-a[3]),Math.cos((yaw??a[3])-a[3]));while(k<1){k=Math.min(1,k+(yield)/t);const e=sstep(0,1,k);g.x=lerp(a[0],x,e);g.z=lerp(a[1],z,e);g.y=lerp(a[2],y,e);g.yaw=lerp(a[3],b,e)}}
function* standUp(g){if(g.sp0){const p=g.sp0;g.sp0=null;yield* glide(g,p[0],p[1],p[2],null,'stand',.6)}g.an='stand';g.seat=null}
function* sitOn(g,x,z,y,yaw,an='sit'){g.sp0=[g.x,g.z,g.y];yield* glide(g,x,z,y,yaw,an)}

/* ---------- 居場所 ---------- */
const BV=g=>bedV(g.room),BZ=g=>bedZ(g.room);
/* 部屋の椅子:その部屋に実際に置いてある物から選ぶ */
const RCHAIR=[];const roomSeats=i=>RCHAIR[i]??=(()=>{const L_=[],v=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();for(const [n,o] of LUX(i)?[['Sofa',.42],['Wing',0],['Wing_1',0],['Chair_2',0],['Chair_1',0]]:[['Sofa',.45],['Armchair',0],['Chair_Desk',0]]){const m=N(RID(i)+'_'+n);if(!m||m.userData.hide)continue;m.getWorldPosition(v);m.getWorldQuaternion(q);e.setFromQuaternion(q,'YXZ');for(const d of o?[-o,o]:[0]){const p={id:`${RID(i)}_${n}_s${d}`,n,x:v.x+Math.cos(e.y)*d,y:RY(i),z:v.z-Math.sin(e.y)*d,yaw:e.y};if(seatStand(p))L_.push(p)}}return L_})();
const SPOTS={
 bed:function*(g){yield* walk(g,L(g,BV(g)-1.55),BZ(g),GY(g),{yaw:mirY(g,-PI/2)});yield* sitOn(g,L(g,BV(g)-.8),BZ(g),GY(g)-.02,mirY(g,-PI/2));g.used.bed=1},
 chair:function*(g){const c=roomSeats(g.room).filter(p=>!S.rooms[g.room].fallen[p.n]);if(!c.length)return yield* SPOTS.bed(g);const p=PICK(c);if(!(yield* sitAt(g,p,CHANCE(.45)?'read':'sit')))yield* SPOTS.window(g)},
 window:function*(g){if(CHANCE(.45)&&!(S.evt('storm')&&S.h>16.5)&&S.h<26){yield* SPOTS.balcony(g);return}yield* walk(g,BALX(g.room),-17.3,GY(g),{yaw:PI})},
 bath:function*(g){const r=S.rooms[g.room],b=RP(g.room);r.bl=1;g.used.bath=1;yield* walk(g,L(g,b.sink[0]),b.sink[1],GY(g),{yaw:0});S.doors['b'+g.room]=0;fx('water',at3(g.x,g.z,g.y+1));yield* wait(RR(6,10));fx(CHANCE(.5)?'flush':'water',at3(g.x,g.z,g.y+1));yield* wait(RR(3,6));yield* walk(g,L(g,b.bo[0]),b.bo[1],GY(g));r.bl=0;S.doors['b'+g.room]=0},
 greet:function*(g){yield* walk(g,L(g,DV+.1),-12.05,GY(g),{yaw:0})},
 balcony:function*(g){const x=BALX(g.room),k='v'+g.room;yield* walk(g,x,-17.2,GY(g),{yaw:PI});S.doors[k]=1;yield* wait(.8);const y=GY(g)-.02;if(CHANCE(.4)){const p=POINTS.seats.find(q=>q.id.startsWith(RID(g.room)+'_Balcony_')&&seatStand(q));if(p)yield* sitAt(g,p,CHANCE(.4)?'read':'sit')}else yield* walk(g,x+RR(-.3,.3),-19.05,y,{yaw:PI});g.onb=1}};
/* 椅子に座る前に立つ場所。前が机でふさがっていれば、横の空いた床を選ぶ */
const SEATP={};function seatStand(p){if(SEATP[p.id])return SEATP[p.id];let b=null,bc=1e9;for(let r=.45;r<=1.15;r+=.1)for(let i=0;i<24;i++){const a=i*PI/12,x=p.x+Math.sin(p.yaw+a)*r,z=p.z+Math.cos(p.yaw+a)*r;if(!nFree(x,z,p.y))continue;const c=r+(1-Math.cos(a))*.42;if(c<bc){bc=c;b=[x,z]}}return b?(SEATP[p.id]=b):null}
function* sitAt(g,p,an){const q=seatStand(p);if(!q)return false;g.seat=p.id;if(!(yield* walk(g,q[0],q[1],p.y)))return false;g.seat=p.id;yield* sitOn(g,p.x,p.z,p.y-.02,p.yaw,an);return true}
const seatFree=id=>!Object.values(S.guests).some(q=>q.seat===id);
/* 館内と屋外の居場所。時刻と天気で選べる場所が変わる */
const EXTRA=[['fire',-1.7,-15.7,FA,PI],['fire2',1.6,-15.7,FA,PI],['books',7.6,-14.6,FA,PI/2],['clock',-7.7,-16.2,FA,-PI/2],['rail',-7.55,-8.4,FB,PI/2],['rail2',7.55,-8.4,FB,-PI/2],['front2',2.6,-1.2,FB,0],['rail3',-7.55,-7.6,FC,PI/2],['rail4',7.55,-7.6,FC,-PI/2],['look4',3.4,-16.8,FD,PI],['look5',-3.4,-16.8,FD,PI]];
const OUTX=[['plaza',4.6,10.6,0,PI*.12],['plaza2',-5.2,11.0,0,-PI*.1],['fir',-6.9,18.2,0,1.1]];
function* pubSpot(g){const late=S.h>22.5,rain=S.evt('storm')&&S.h>16.5,day=(hourOf()>7&&hourOf()<18.6)&&!rain,o=[];for(const p of POINTS.seats){if(!/^(Lobby|Gallery|Lounge|FireSide)_/.test(p.id)||!seatFree(p.id))continue;o.push(p)}
 const ex=[...EXTRA,...(day?OUTX:[])].filter(e=>seatFree(e[0]));
 if(CHANCE(.6)&&o.length){yield* sitAt(g,PICK(o),CHANCE(.4)?'read':'sit')}
 else{const e=PICK(ex);g.seat=e[0];const y=e[3]<0?hgt(e[1],e[2]):e[3];yield* walk(g,e[1],e[2],y,{yaw:e[4]});if(e[0]==='fire'||e[0]==='fire2')g.an='stand'}}
function* goRoom(g,k){if(g.inr)return;yield* standUp(g);yield* walk(g,L(g,DV+.1),-12.15,GY(g));g.inr=1;S.rooms[g.room].lit=1;fx('switch',at3(g.x,g.z,g.y+1))}
function* leaveRoom(g){if(!g.inr)return;yield* standUp(g);const r=S.rooms[g.room];g.inr=0;r.lit=0;r.tv=r.tvok?0:r.tv}

/* ---------- 車 ---------- */
const SX=k=>PSLOT[k][0],SZ=k=>PSLOT[k][1],PORD=[0,4,1,5,2,6,3,7,8,9,10],TXK=x=>Math.min(x+4.2,35.6);
const mkC=(p,t=.35)=>new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(q[0],0,q[1])),false,'catmullrom',t);
const LZ=25.2;/* 駐車場の通路の中央 */
const carPath=k=>{const x=SX(k),s=SZ(k)<20?-1:1;return mkC([[-92,50.3],[-50,50.3],[-16,50.3],[-6,49.6],[-.4,47.4],[1.7,42.6],[1.9,37.4],[3.4,33.2],[6.4,30.6],[9.6,26.6],[12.6,24.4],...(x-4>14.6?[[x-4,LZ-.6]]:[]),[x-1.1,LZ+s*.7],[x,LZ+s*2.9],[x,SZ(k)]])};
const outBack=k=>{const x=SX(k),s=SZ(k)<20?1:-1;return mkC([[x,SZ(k)],[x,SZ(k)+s*3.4],[x+1.5,LZ-s*.6],[TXK(x),LZ]],.4)};
/* 帰りは車寄せの前を回って、海岸通りへ出る */
/* 帰りは樅の木をぐるりと回って、車寄せの前から山道へ出る */const outFwd=k=>{const x=SX(k);return mkC([[TXK(x),LZ],[x-1,LZ],...(x>19?[[16.5,24.2]]:[]),[12.4,21.8],[9.6,18.4],[6.6,14.9],[2.6,12.9],[-2.6,12.9],[-6.6,14.9],[-9,19],[-9.1,24],[-7.2,28.8],[-4.0,32.2],[-2.0,36],[-1.8,41],[-.2,45.6],[5,47.5],[14,47.7],[40,47.7],[92,47.7]])};
function* drive(c,cv,v0,back){const len=cv.getLength();let s=0,v=v0>6?v0:.2,hold=0;const p=new THREE.Vector3(),t=new THREE.Vector3(),q=new THREE.Vector3();while(s<len){const dt=yield;const left=len-s;cv.getPointAt(Math.min(1,s/len),p);cv.getTangentAt(Math.min(1,s/len),t);cv.getTangentAt(Math.min(1,(s+4)/len),q);let mx=clamp(1-t.angleTo(q)*1.1,.3,1)*(p.z>46.4?14:back?2.6:6);if(!(back||cv.__out))mx=Math.min(mx,.35+left*.95);
  let stop=false;for(const a of crowd()){if((a.y||0)>1)continue;const dx=a.x-p.x,dz=a.z-p.z,f=(dx*t.x+dz*t.z),l=Math.abs(-dx*t.z+dz*t.x);if(f>0&&f<4.4&&l<1.3){stop=true;if(!c.hk||T-c.hk>4){c.hk=T;fx('horn',at3(p.x,p.z))}}}
  for(const o of Object.values(S.cars)){if(o===c)continue;const dx=o.x-p.x,dz=o.z-p.z,f=dx*t.x+dz*t.z,l=Math.abs(-dx*t.z+dz*t.x);if(f>0&&f<(o.v>.05?7.5:5.4)&&l<1.7&&!(o.v<.05&&left<6))stop=true}
  if(stop&&hold<7){mx=0;hold+=dt}else if(!stop)hold=Math.max(0,hold-dt);
  v+=clamp(mx-v,-11*dt,5*dt);if(mx===0)v=Math.max(0,v-14*dt);s+=Math.max(0,v)*dt;cv.getPointAt(Math.min(1,s/len),p);cv.getTangentAt(Math.min(1,s/len),t);c.x=p.x;c.z=p.z;c.v=v;c.r=Math.atan2(-t.z,t.x)+(back?PI:0)}c.v=0}

/* ---------- 一生 ---------- */
function newGuest(o={}){const ty=o.ty||'tour';const k=PORD.find(k=>!Object.values(S.cars).some(c=>c.k===k));if(k===undefined&&!o.foot)return null;const id='g'+uid(),used=Object.values(S.guests).map(g=>g.look%LOOKS.length);const lk=lookFor(ty);const per=o.per||PICK(Object.keys(PERS)),old=LOOKS[lk%LOOKS.length].old;
 const g={id,look:lk,ty,name:o.name||PICK(NAMES.filter(n=>!Object.values(S.guests).some(q=>q.name===n)&&!S.resv?.includes(n))),sg:o.sg||0,mim:o.mim||0,per,room:-1,ph:'drive',x:-90,z:50.3,y:0,yaw:0,sp:0,an:'stand',hid:1,fear:0,sat:{clean:4.1,food:3.5,serve:4.1,equip:3.9+.12*UP('wall')+.08*UP('sofa'),safe:5},k:k??-1,lug:o.lug||0,carry:0,req:null,say:'',sn:0,talked:0,ev:[],order:null,ask:0,due:o.due??RR(30,31.8),bedAt:per==='owl'?RR(25.6,26.8):RR(22.8,24.2),upAt:RR(29.3,30),outAt:o.outAt??RR(31.0,32.5),want:o.want??null,used:{bed:0,bath:0,pool:0},pace:(old?1.7:per==='hasty'||ty==='biz'?2.25:2.0)*RR(.95,1.06),insp:o.insp||0,dinner:o.dinner??(per==='glut'||ty==='vip'||CHANCE(DINP())?RR(18.4,20.9):0),tot:0,foot:o.foot||0,sw:3,lunch:0};if(!facOn('dinner')&&!o.dinner)g.dinner=0;if(facOn('lunch')&&!g.mim&&CHANCE(.6))g.lunch=RR(15.3,17.2);
 if(!o.foot)S.cars[id]={x:-92,z:50.3,r:0,v:9,k,c:RI(0,5)};S.guests[id]=g;g.co=life(g,o);return g}
const hallKeep=r=>r.flick=0;
function* life(g,o){const rz=g.rz||0;g.rz=0;const c=S.cars[g.id];if(rz){}else if(c){yield* drive(c,carPath(g.k),13);yield* wait(.8);fx('cardoor',at3(c.x,c.z));g.hid=0;g.x=SX(g.k)-1.36;g.z=SZ(g.k);g.y=0;g.yaw=-PI/2;yield* wait(.6);g.carry=g.lug?1:1;yield* walk(g,SX(g.k)-1.45,SZ(g.k)<20?20.2:30.4,0);fx('pick',at3(g.x,g.z))}else{g.hid=0;g.x=-2.4;g.z=45.5;g.y=0;g.carry=0;yield* walk(g,1.6,9.0,0)}
 if(rz<2){g.ph='queue';if(!S.queue.includes(g.id))S.queue.push(g.id)}let sl=-1,rang=0,w=0;const P=PERS[g.per],pt=P.w*(1+.2*UP('sofa')+.2*UP('counter')+.12*UP('chand'));
 while(!g.key){const s=Math.min(QS.length-1,S.queue.indexOf(g.id));if(s!==sl){sl=s;yield* walk(g,QS[s][0],QS[s][1],FA,{yaw:QS[s][2]})}
  const dt=yield;w+=dt;if(sl===0&&!rang){rang=1;w=0;g.ph='desk';fx('bell',BELLP)}if(sl===0&&rang&&!g.talked&&w>17*rang*pt){rang++;fx('bell',BELLP);g.sat.serve-=.3;if(rang===3)say(g,g.per==='hasty'?'まだですか！':'すみません、どなたか……。')}
  if(w>(g.talked?270:165)*(1.05-.22*LK())*Math.max(.7,pt)||S.h>27.5){say(g,'もういいです。別の宿を探します。');S.queue=S.queue.filter(q=>q!==g.id);S.today.fled++;rate('serve',1,.1);pushReview(1,'受付でずっと待たされました。泊まれませんでした。');yield* leave(g);return}}
 S.queue=S.queue.filter(q=>q!==g.id);if(rz<2){g.sat.serve+=w<35*pt?.55:w<70*pt?.2:-.35;g.ph='toroom';yield* wait(1)}
 if(g.lug&&rz<2){g.carry=0;const it=spawn('suitcase',g.x+.45,FA,g.z+.95,{room:g.room,c:g.look%5},{r:.2});g.lugId=it.id;g.lugT=T}
 const r=S.rooms[g.room];yield* walk(g,L(g,DV+.1),-12.1,GY(g));r.lit=1;fx('switch',at3(g.x,g.z,g.y+1));
 if(r.stains.length||junkIn(g.room).length){g.sat.clean-=g.per==='neat'?1.6:.8;say(g,'……掃除が行き届いていませんね。')}
 if(g.carry){yield* walk(g,L(g,LGV(g.room)-.75),LGZ,GY(g),{yaw:mirY(g,PI/2)});g.carry=0;const it=spawn('suitcase',L(g,LGV(g.room)),GY(g),LGZ,{room:g.room,c:g.look%5,own:1},{r:0});it.room=g.room;g.own=it.id;fx('put',at3(g.x,g.z,g.y+.3));yield* wait(.8)}
 yield* wait(.9);g.sw=0;fx('cloth',at3(g.x,g.z,g.y+1));g.ph='stay';g.inr=1;if(g.mim){yield* mimLife(g);return}yield* stay(g)}
/* 夕食を頼む客の割合。人手が少ないほど控えめ */const DINP=()=>{const n=Object.values(S.guests).filter(g=>g.dinner).length,c=crewN();return n>=Math.round(1.4+c*1.3)?0:.3+.12*c};
const HANDREQ=['towel','pillow','water','robe','amen'];
function* stay(g){while(true){const h=S.h,r=S.rooms[g.room];
  if(g.panic){yield* panic(g);continue}
  if(h>=33.2||(h>=g.outAt&&(g.ate||h>=33))){yield* checkout(g);return}
  if(g.lunch&&h>=g.lunch){g.lunch=0;if(h<18.2&&facOn('lunch')){yield* meal(g,1);continue}}
  if(g.dinner&&h>=g.dinner&&h<22){g.dinner=0;yield* meal(g,1);continue}
  if(h>=g.due&&!g.ate){yield* buffet(g);continue}
  if(g.rs){yield* roomServe(g);continue}
  if(g.req&&g.inr&&HANDREQ.includes(g.req.k)){yield* standUp(g);if(Math.hypot(g.x-L(g,DV+.1),g.z+12.05)>.5)yield* SPOTS.greet(g);g.an='stand';yield* wait(1);continue}
  if(h>=g.bedAt&&h<g.upAt&&!g.scared){if(g.an!=='lie'){yield* standUp(g);yield* goRoom(g);if(g.panic)continue;yield* walk(g,L(g,BV(g)-1.5),BZ(g),GY(g));r.lit=0;r.tv=r.tvok?0:r.tv;fx('switch',at3(g.x,g.z,g.y+1));g.sp0=[g.x,g.z,GY(g)];g.slept=1;g.used.bed=1;yield* glide(g,L(g,BV(g)-.8),BZ(g),GY(g)-.02,mirY(g,-PI/2),'sit');yield* glide(g,L(g,BV(g)-.85),BZ(g),GY(g)+.46,mirY(g,-PI/2),'lie',1.1)}yield* wait(1);continue}
  if(g.an==='lie'){r.lit=1;r.made=false;yield* glide(g,L(g,BV(g)-.8),BZ(g),GY(g)-.02,mirY(g,-PI/2),'sit',1);yield* wait(1.5)}
  const pub=!g.req&&(h<(g.per==='owl'?26:22.8)||h>30.5)&&CHANCE(facWish(g)+TY[g.ty].pub+(g.per==='owl'?.12:0));yield* standUp(g);
  if(pub){if(yield* activity(g))continue}else{if(g.sw)yield* changeTo(g,0);if(g.panic)continue;yield* goRoom(g);if(g.panic)continue;const a=PICK(r.tvok&&S.power?['bed','chair','bath','window','bed','window']:['chair','window','bath']);if(a==='bed'&&r.tvok&&S.power&&!r.tv)r.tv=1;yield* SPOTS[a](g);if(a==='bath')continue}
  let t=pub?RR(14,30):RR(12,28);while(t>0){t-=yield;if(g.panic||g.rs||(g.req&&g.inr&&HANDREQ.includes(g.req.k))||(S.h>=g.bedAt&&S.h<g.upAt)||(S.h>=g.due&&!g.ate)||(g.dinner&&S.h>=g.dinner)||S.h>=(g.outAt||99))break}}}
/* ---------- 食事 ---------- */
const FSEAT=POINTS.seats.filter(p=>/^Dining_/.test(p.id)),tabOf=id=>TABLES.find(t=>(id||'').startsWith(t.id+'_')),TNO=g=>g.inr||g.req?.k==='rs'?'ROOM '+RNO(g.room):(t=>t?'TABLE '+String(t.no).padStart(2,'0'):'ROOM '+RNO(g.room))(tabOf(g.seat));
const pickOrder=g=>pickMeal(g);
function* meal(g,dinner){yield* standUp(g);if(g.inr)yield* leaveRoom(g);const used=Object.values(S.guests).filter(q=>q!==g&&/^Dining_/.test(q.seat||'')).map(q=>q.seat);let c=FSEAT.filter(p=>!used.includes(p.id));const fr=c.filter(p=>!used.some(u=>tabOf(u)===tabOf(p.id)));if(fr.length)c=fr;const p=PICK(c);if(!p){g.ate=dinner?g.ate:1;return}g.seat=p.id;
 const [sx,sz]=seatStand(p)||[p.x,p.z];yield* walk(g,sx,sz,FA);if(g.panic)return;g.seat=p.id;yield* sitOn(g,p.x,p.z,FA-.0,p.yaw);g.ph='meal';g.tb=TB(p);
 g.od=pickOrder(g);g.ask=1;g.oT=0;g.nag=0;say(g,dinner?PICK(['食事をお願いします。','お腹が空きました。注文いいですか？']):'おはようございます。注文をお願いします。');yield* await_(g,dinner);yield* standUp(g);if(!dinner)g.ate=1;g.ph='stay'}
/* 注文を取ってもらい、届いたら食べる(食堂・客室で共通) */
function* await_(g,dinner){const P=PERS[g.per].w,lim=S.h+(dinner?2.4:9);if(!g.rz)g.got=null;g.rz=0;while(g.ask&&S.h<lim&&S.h<35.4){g.oT+=yield;if(g.panic)break;if(g.oT>40*P&&!g.nag){g.nag=1;say(g,'注文を取りに来ていただけますか？');g.sat.serve-=.4}if(g.oT>95*P)break}
 if(!g.ask){const t0=g.oT;g.oT=0;while(!g.got&&g.oT<130*P&&S.h<35.4){g.oT+=yield;if(g.panic)break;if(g.oT>72*P&&g.nag<2){g.nag=2;say(g,'料理はまだでしょうか……。');g.sat.food-=.4}}}
 const o=g.order;g.ask=0;if(g.got){const f=g.got,v=Object.values(f).map(q=>q-1);g.order=null;g.an='eat';const it=S.items[g.trayId],pf=v.filter(q=>q===2).length,bad=v.filter(q=>q===3).length,raw=v.filter(q=>q===0).length;const avg=v.reduce((a,q)=>a+[-1.5,.2,1,-2][q],0)/v.length,sp=g.oT<55*P?.45:g.oT<95*P?.1:-.4;g.sat.food=clamp(3.9+avg+sp+(g.mqs||0),1,5);g.ev.push(bad?'burnt':raw?'raw':pf===v.length?'yum':'food');say(g,bad?'……焦げていますね。':raw?'これ、まだ生では……？':g.mbad?g.mbad+'……。':pf===v.length?PICK(['完璧な焼き加減！ 最高です。','いい香り。いただきます！']):PICK(['おいしそう。ありがとう。','いただきます。']));
  const pr=Math.round(o.reduce((a,k)=>a+DISH[k].p*(k===S.reco?1.2:1),0));money(pr,atA(g),'food');yield* wait(o.some(k=>/^(steak|stew|fondue|pizza)$/.test(k))?14:8);if(it&&S.items[it.id]){it.d={dirty:1,mug:['coffee','latte','choco'].filter(k=>f[k]).length,fp:f.fondue?1:0}}const tip=bad||raw||g.mqs<-.5?0:pf*2+(g.per==='rich'?4:0)+(g.ty==='vip'?14:0);if(tip){money(tip,atA(g),'tip')}yield* wait(1)}
 else{g.order=null;if(!g.panic&&!dinner){g.sat.food=1.4;g.ev.push('nofood');say(g,'もう時間なので、結構です。')}else if(!g.panic){g.sat.food-=.5;say(g,'やっぱり部屋に戻ります。')}}}
function* roomServe(g){g.rs=0;yield* standUp(g);yield* goRoom(g);yield* SPOTS.chair(g);g.tb=rsTable(g);yield* await_(g,1);if(g.req?.k==='rs')g.req=null;yield* standUp(g)}
/* ---------- 会計と出発 ---------- */
function* checkout(g){yield* standUp(g);if(g.sw)yield* changeTo(g,0);yield* goRoom(g);g.req=null;const r=S.rooms[g.room];yield* walk(g,L(g,LGV(g.room)-.75),LGZ,GY(g),{yaw:mirY(g,PI/2)});yield* wait(.7);for(const id of[g.own,g.lugId])if(id&&S.items[id]&&!S.items[id].by)delete S.items[id];g.carry=1;g.sw=3;fx('pick',at3(g.x,g.z,g.y+.4));
 g.ph='out';g.inr=0;r.lit=0;r.tv=r.tvok?0:r.tv;yield* walk(g,L(g,DV),-9.7,GY(g));S.doors['r'+g.room]=0;const rm=g.room;S.rooms[rm].guest=null;makeDirty(rm,g);if(g.lost){const [x,z]=[RXL(rm,RR(4.4,5.3)),RR(-13.9,-12.9)];spawn('lost',x,RY(rm)+.0,z,{k:RI(0,2),g:g.id,n:g.name},{room:rm});note(`${RNO(rm)}号室に忘れ物があるようだ`,'good')}
 yield* payOut(g)}
function* payOut(g){if(!S.queue.includes(g.id))S.queue.push(g.id);let sl=-1,w=0,rang=0;while(!g.paid){const s=Math.min(QS.length-1,S.queue.indexOf(g.id));if(s!==sl){sl=s;yield* walk(g,QS[s][0],QS[s][1],FA,{yaw:QS[s][2]})}w+=yield;if(sl===0&&!rang){rang=1;w=0;g.ph='pay';fx('bell',BELLP);say(g,'チェックアウトをお願いします。')}if(sl===0&&w>30*PERS[g.per].w){g.sat.serve-=.4;say(g,'代金はここに置いておきますね。');settle(g,null)}}
 S.queue=S.queue.filter(q=>q!==g.id);yield* wait(1.4);yield* leave(g)}
const WGT={neat:{clean:2.2},glut:{food:2.2},timid:{safe:1.8},hasty:{serve:2},rich:{equip:1.8,serve:1.3}};
function settle(g,a){g.paid=1;const q=g.sat;q.clean+=.12*UP('carpet');q.equip+=.16*UP('bed')+.08*UP('rtv')+.06*UP('rlight')+.06*UP('chand');q.clean+=.1*UP('bath');for(const k in q)q[k]=clamp(q[k],1,5);const w=WGT[g.per]||{};let sw=0,sm=0;for(const k in q){const v=w[k]||1;sw+=v;sm+=q[k]*v}const avg=sm/sw,st=clamp(Math.round(avg+.08-(g.fear>55?.6:0)-(g.per==='rich'?.15:0)),1,5);
 const base=BASE(g.room)*(1+.1*UP('bed'))+4*UP('wall');const pay=Math.round(base*TY[g.ty].m*(.55+avg*.11)*(S.evt('full')?1.2:1)*(1+.04*UP('paint')));money(pay,FRP,'room');const tip=st>=4?Math.round((st===5?RI(7,12):RI(2,5))*TM(g,2.2)):0;if(tip)money(tip,FRP,'tip');if(st<=1&&g.sat.safe<2.4){const b=Math.round(pay*.4);money(-b,FRP,'返金')}
 for(const k in q)rate(k,q[k],g.insp?.34:.18);S.today.guests++;S.total.guests++;pushReview(st,(g.insp?'【覆面調査員】':g.ty==='vip'?'【VIP】':'')+reviewText(g,st));if(g.insp)inspResult(g,st);
 if(a)say(g,st>=4?PICK(['お世話になりました。また来ます。','いい宿でした。ありがとう！']):PICK(['……ええ、どうも。','なかなか忘れられない夜でした。']));
 const k=S.items['key'+RNO(g.room)];if(k){Object.assign(k,{x:-5.42,y:FA+1.108,z:-2.12+g.room*.054,r:1.2,by:null,at:null,room:null})}g.key=null;fx('key',FRP)}
function* leave(g){g.ph='leave';g.inr=0;const c=S.cars[g.id];yield* standUp(g);if(!c){yield* walk(g,1.6,9.0,0,{run:g.flee});yield* walk(g,-2.4,45.5,0,{run:g.flee});delete S.guests[g.id];return}yield* walk(g,SX(g.k)-1.45,SZ(g.k)<20?20.2:30.4,0,{run:g.flee});yield* walk(g,SX(g.k)-1.45,SZ(g.k),0,{run:g.flee,yaw:PI/2});g.carry=0;fx('cardoor',at3(c.x,c.z));yield* wait(.5);g.hid=1;yield* wait(.8);fx('cardoor',at3(c.x,c.z));yield* wait(.6);yield* drive(c,outBack(g.k),1,true);yield* wait(.4);const f=outFwd(g.k);f.__out=1;yield* drive(c,f,1);delete S.cars[g.id];delete S.guests[g.id]}

/* ---------- 恐怖 ---------- */
function scare(g,n,why){n*=.68*PERS[g?.per]?.f*(g?.ty==='vip'?1.35:1);if(!g||!n||g.room<0||!['stay','meal','panic'].includes(g.ph))return;const was=g.fear;g.fear=clamp(g.fear+n,0,100);g.sat.safe-=n*.024;g.lastScare=T;if(why&&!g.ev.includes(why))g.ev.push(why);if(n>=4&&!(g.gsT>T)){g.gsT=T+7;fx(n>=13?'scream':'gasp',at3(g.x,g.z,g.y+1.6));say(g,PICK(n>=13?['きゃああっ！','な、何かいる！','助けて！']:['いま、何か……。','ひっ……。','気のせい、ですよね？']))}if(was<58&&g.fear>=58&&!g.panic)g.panic=1}
/* 逃げ出す → 助けてもらう → 霊が消えるまでロビーで待つ */
function* panic(g){dropGear(g);g.buy=0;g.trf=null;if(g.inw)yield* poolOut(g);if(g.order||g.ask){g.order=null;g.ask=0;g.ate=S.h>28?1:g.ate;if(S.h>28)g.ev.push('nofood')}yield* standUp(g);const was=g.inr;g.scared=1;g.inr=0;g.ph='panic';g.calmed=0;g.rs=0;say(g,'もう無理！ 誰か来て！');fx('scream',at3(g.x,g.z,g.y+1.6));const c=flr(g.y)?[[-8.1,-9.7],[8.1,-9.7],[-3.4,-3.4],[3.4,-3.4]]:[[-2.6,-6.6],[2.0,-5.4],[-1.8,-3.6]];const p=PICK(c);yield* walk(g,p[0]+RR(-.3,.3),p[1]+RR(-.2,.2),FN(g.y),{run:1,an:'panic'});if(was)S.doors['r'+g.room]=0;g.an='cower';let t=0;
 while(!g.calmed){t+=yield;if(g.fear>=99||t>85){g.flee=1;break}}
 if(g.flee){S.today.fled++;g.fear=100;say(g,'こんな所、もう帰ります！！');for(const id of[g.own,g.lugId])if(id&&S.items[id])delete S.items[id];g.req=null;const rm=g.room;S.rooms[rm].guest=null;makeDirty(rm,g);for(const k in S.rate)rate(k,k==='safe'?1:g.sat[k]??S.rate[k],k==='safe'?.28:.08);pushReview(1,g.ev.includes('dop')?'自分とまったく同じ顔の人間が廊下に立っていました。':PICK(['黒い何かに追いかけられました。もう二度と来ません。','夜中に逃げ出しました。命が惜しい人は泊まらないで。']));const k=S.items['key'+RNO(rm)];if(k&&!k.by)goHome(k);note(`${RNO(rm)}号室の客が逃げ出した……`,'bad');yield* leave(g);return}
 g.an='stand';say(g,'ありがとう……。下で待たせてください。');yield* walk(g,1.6+RR(-.3,.3),-9.4+RR(-.3,.3),FA,{yaw:PI});g.wait_=1;while((roomGhost(g.room)||S.ghosts[g.gh])&&S.h<31){const dt=yield;g.fear=Math.max(12,g.fear-dt*1.1)}g.wait_=0;say(g,'もう大丈夫……ですよね？');g.ph='stay';yield* goRoom(g);g.sw=0;g.panic=0;g.scared=0;g.fear=Math.min(g.fear,30);if(S.h>g.bedAt)g.bedAt=Math.min(g.upAt-.5,S.h+.4)}
const roomGhost=i=>Object.values(S.ghosts).find(q=>q.room===i&&q.st!=='bye');
/* ---------- 口コミ:実際に起きたことから作る ---------- */
function pushReview(st,t){S.reviews.unshift({st,t,d:S.day});S.reviews.length=Math.min(S.reviews.length,14);S.today.rev.push(st);fx('!review',null,[st,t])}
const BADT={drown:'プールで、何かに足を引っぱられました',lift:'エレベーターに、存在しない階の表示が出ました',mimic:'知らない客が、人ではないものに変わりました',cold:'朝食が冷めていました',coldm:'料理が冷めていました',wrongm:'頼んだ物と少し違う料理でした',bufout:'朝食の人気の料理が品切れでした',dop:'自分とまったく同じ顔の人間が廊下に立っていました',crawl:'夜中に天井から奇妙な足音が聞こえました',tvghost:'夜中にテレビが勝手につきました',float:'椅子が宙に浮いた気がします',shadow:'廊下に黒い人影がいました',sheet:'髪の長い白い女が、枕元に立っていました',slime:'お風呂から、目がたくさんあるものが出てきました',dark:'夜中に停電しました',burnt:'料理が焦げていました',raw:'料理が生焼けでした',nofood:'朝食が出てきませんでした',late:'お願いしたものがなかなか届きませんでした',room:'希望と違う部屋に通されました',light:'突然、紫の光を顔に当てられました'};
const GOODT={pool:'プールの水がとてもきれいでした',buf:'焼きたての並ぶ朝食ビュッフェが最高でした',resc:'溺れかけたところを助けてもらいました',lug:'スタッフがすぐに荷物を運んでくれました',yum:'焼き加減が完璧な料理でした',wish:'希望どおりの部屋を用意してくれました',fast:'お願いにすぐ応えてくれました',saved:'怖い思いをしたとき、すぐ助けに来てくれました',lost:'忘れ物を届けてくれました'};
function reviewText(g,st){const e=g.ev,bad=Object.keys(BADT).filter(k=>e.includes(k)).map(k=>BADT[k]),good=Object.keys(GOODT).filter(k=>e.includes(k)).map(k=>GOODT[k]);if(g.sat.clean>=4.4)good.push('部屋もとても清潔でした');if(UP('bed')&&g.slept)good.push('ベッドがふかふかでした');if(!good.length)good.push(PICK(['静かでくつろげました','暖炉のあるロビーと雪山の景色が素敵でした']));
 if(st>=4)return good.slice(0,2).join('。')+'。'+(bad.length&&CHANCE(.7)?'ただ、'+bad[0]+'。':'')+(st===5?'また来ます。':'');if(st===3)return good[0]+'が、'+(bad[0]||'設備の古さが気になりました')+'。';return(bad.slice(0,2).join('。')||'期待したほどではありませんでした')+'。もう来ないと思います。'}

/* ---------- 客への対応 ---------- */
const RQ={robe:['バスローブ','バスローブを1着お借りできますか？'],amen:['アメニティ','歯ブラシなどをもう1組いただけますか？'],trop:['飲み物','トロピカルドリンクをひとつお願いします！'],towel:['タオル','タオルをもう1枚いただけますか？'],pillow:['枕','枕をもう1つお願いします。'],water:['水','お水をいただけますか？'],bulb:['電球交換','部屋の電球が切れてしまって……。'],tv:['テレビ修理','テレビが映らないんです。'],dirty:['床掃除','床に飲み物をこぼしてしまいました。'],noise:['物音の調査','部屋のどこかから変な音がします。'],temp:['室温の調整','部屋が寒いんです。暖房を見てもらえますか？'],rs:['ルームサービス','部屋に軽食を持ってきてもらえますか？']};
function guestPrompt(g,a){if(!g||g.hid||a.cart)return null;const h=heldOf(a);if(g.drown)return h?.t==='ring'?{e:'救命浮き輪を投げる'}:need('溺れている！ プール西側の救命浮き輪が必要');if(h?.t==='seal'&&['desk','stay','queue','toroom','meal'].includes(g.ph)&&g.an!=='lie')return{e:'退魔札をかざす',hold:.9};if(g.buy)return{e:`レジを打つ（$${g.buy}）`};if(h?.t==='ring')return null;if(h?.t==='lost'&&h.d.g===g.id)return{e:'忘れ物を渡す'};
 if(g.ph==='desk'){if(!g.talked)return{e:'話しかける'};if(h?.t==='key')return{e:'鍵を渡す'};return h?null:need(g.want?`希望：${FEAT[g.want].n}　鍵箱の緑のランプを確認`:'空いている部屋の鍵を渡す')}
 if(g.ph==='pay')return{e:'会計をする'};if(g.ph==='panic'&&!g.calmed&&g.an==='cower')return{e:'落ち着かせて避難させる',hold:1.3};
 if(g.ask)return{e:'注文を聞く'};if(g.req&&h&&h.t===g.req.k)return{e:IT[h.t].lab+'を渡す'};if(g.order&&h?.t==='tray'&&!h.d.dirty)return{e:'料理を出す'};if(g.order&&h&&FK[h.t])return need('トレーの皿に盛って運ぶ');
 if((g.ph==='stay'||g.ph==='meal')&&!h&&g.an!=='lie')return{e:'声をかける'};return null}
function guestExec(g,a){const h=heldOf(a);if(!/sit|cower|eat|read/.test(g.an))g.yaw=Math.atan2(a.x-g.x,a.z-g.z);g.lk=a.id;g.lkT=T+4;if(g.drown){if(h?.t==='ring')rescue(g,a);return}if(h?.t==='seal'){sealTest(g,a);return}if(g.buy){money(g.buy,atA(g),'shop');g.sat.serve+=.15;say(g,'ありがとう。いい記念になります。');fx('!done',null,['売店の会計',`${g.it_}　$${g.buy}`]);g.buy=0;return}
 if(h?.t==='lost'&&h.d.g===g.id){consume(a);g.ev.push('lost');g.sat.serve=5;say(g,'これ、探していたんです！ 本当にありがとう。');money(15,atA(g),'tip');fx('!done',null,['忘れ物を届けた','お礼　$15']);return}
 if(g.ph==='desk'){if(!g.talked){g.talked=1;const c=RN.filter(i=>S.rooms[i].st==='ready'&&!S.rooms[i].guest);if(g.want&&!c.some(FEAT[g.want].f))g.want=null;say(g,g.vis?'……部屋を、ひとつ。':(g.want?PICK(FEAT[g.want].t):PICK(OPEN))+(g.lug?' 荷物も運んでもらえますか？':''));return}
   const i=RN.find(i=>RNO(i)===h.d.n),r=S.rooms[i];if(r.guest||r.st!=='ready'){fx('no',atA(g));say(g,r.guest?'そのお部屋、使用中のようですが……。':'まだ掃除が済んでいないようです。別の部屋を。');return}
   release(a);h.by=null;h.at='guest';h.x=0;h.z=0;h.y=-9;g.room=i;r.guest=g.id;r.st='occupied';g.key=1;fx('key',atA(g));let bonus='';if(g.want){if(FEAT[g.want].f(i)){g.sat.serve+=.6;g.sat.equip+=.5;g.ev.push('wish');const t=Math.round(RI(4,7)*TM(g,2));money(t,atA(g),'tip');bonus=`希望どおりの部屋　チップ $${t}`;say(g,'まさに希望どおりです。ありがとう！')}else{g.sat.serve-=.5;g.ev.push('room');bonus='希望とは違う部屋だった';say(g,'希望とは違いますが……まあ、いいでしょう。')}}else say(g,PICK(['ありがとう。ゆっくりさせてもらいます。','どうも。助かります。']));fx('!done',null,[`${RNO(i)}号室　チェックイン完了`,bonus]);return}
 if(g.ph==='pay'){settle(g,a);return}
 if(g.ph==='panic'){g.calmed=1;g.fear=Math.max(20,g.fear-38);g.sat.safe+=1.2;g.sat.serve+=.5;g.ev.push('saved');fx('ok',atA(g));return}
 if(g.ask){g.ask=0;g.order=g.od;g.osp=mkSp(g.order);g.oT=0;say(g,g.order.filter(k=>k!=='dips').map(k=>dishName(k,g.osp)).join('と')+'をお願いします。');fx('stamp',atA(g));return}
 if(g.req&&h&&h.t===g.req.k){consume(a);g.arm=T+1.2;solve(g.room,g.req.k,a);return}
 if(g.order&&h?.t==='tray'){const f=h.d.food||{},miss=g.order.filter(q=>!f[q]);if(miss.length){fx('no',atA(g));say(g,miss.map(q=>dishName(q,g.osp)).join('と')+'がまだのようです。');return}release(a);Object.assign(h,{x:g.tb[0],y:g.tb[1],z:g.tb[2],r:g.tb[3],at:'table:'+(g.seat||''),room:null});g.trayId=h.id;const o={};for(const k of g.order)o[k]=f[k];g.mqs=mealCheck(g,h);h.d={...h.d,tk:0};g.got=o;plateTip(g,h);fx('dish',atA(g));rate('food',4.6,.04);const v=Object.values(o),p=v.filter(q=>q===3).length;fx('!done',null,['料理を出した',v.includes(4)?'焦げた料理が混ざっていた……':v.includes(1)?'生焼けの料理が混ざっていた……':p===v.length?'すべて完璧な仕上がり！':g.mbad||g.order.filter(k=>k!=='dips').map(q=>dishName(q,g.osp)).join('・')]);if(g.req?.k==='rs')solve(g.room,'rs',a);return}
 say(g,g.mim&&g.ph!=='desk'?PICK(['……ええ。','ここの人たちは、おいしそう……いえ、親切そうですね。','まばたき？ ……忘れていました。']):g.req?RQ[g.req.k]?.[1]||'……':g.fear>30?PICK(['このホテル、何かいませんか……？','さっき、天井から音がしました。']):PICK(['いい宿ですね。','静かで落ち着きます。','朝食、楽しみにしています。','バルコニーから見る雪山、最高ですね。','ロビーの暖炉、ずっと眺めていられます。']))}
const guestIn=i=>S.guests[S.rooms[i]?.guest];
function request(g,k){if(g.req||g.panic||g.ph!=='stay')return false;const r=S.rooms[g.room];if(k==='bulb')r.bulb=false;if(k==='tv'){r.tvok=false;r.tv=2}if(k==='temp')r.ac=1;if(k==='dirty')for(let n=0;n<2;n++)r.stains.push(mkStain('spill',L(g,RR(4.4,5.6)),RR(-14.6,-13.2)));g.req={k,t:0};if(k==='rs'){g.rs=1;g.order=rsOrder(g);g.osp=mkSp(g.order);g.oT=0}if(/^(trop|cider)$/.test(k))say(g,RQ[k][1]);else S.phone={g:g.id,msg:RQ[k][1]};return true}
function solve(i,k,a){const g=guestIn(i);if(!g?.req||g.req.k!==k)return;const P=PERS[g.per].w,t=g.req.t/P;g.req=null;if(S.phone?.g===g.id)S.phone=null;const good=t<60,ok=t<120;g.sat.serve+=good?.5:ok?.2:-.4;if(good&&!g.ev.includes('fast'))g.ev.push('fast');if(/bulb|tv|temp/.test(k))g.sat.equip+=.3;if(!ok)g.ev.push('late');if(/^(trop|cider)$/.test(k))money(9,atA(g),'bar');if(k!=='rs')say(g,good?PICK(['早い！ ありがとうございます。','助かりました。気が利きますね。']):ok?'ありがとうございます。':'……ずいぶん待ちましたよ。');const tp_=ok?Math.round((good?RI(4,8):RI(2,4))*TM(g,2)):0;if(tp_)money(tp_,atA(g),'tip');fx('!done',null,[`${RNO(i)}号室　依頼達成`,RQ[k][0]+(tp_?`　チップ $${tp_}`:'　（待たせすぎてチップなし）')]);fx('ok',atA(g))}
function suitcasePut(it,a){if(it.d.own||it.d.done)return;const i=it.d.room;if(it.room===i){it.d={...it.d,done:1};const g=S.guests[S.rooms[i].guest];if(g){const d=T-(g.lugT||T);say(g,'わざわざありがとう。これ、気持ちです。');g.sat.serve+=.5;g.ev.push('lug');const n=Math.round((d<90?RI(6,10):RI(3,5))*TM(g,2));money(n,atA(g),'tip');fx('!done',null,[`${RNO(i)}号室　荷物を届けた`,`チップ $${n}`])}}}
function investigate(i,a){const g=guestIn(i);if(!ghBusy()&&CHANCE(S.day===1?0:.3)){say(g,'い、いま動きませんでした！？');spawnGhost(PICK(S.day>1?['polter','obake','slime']:['polter']),i);solve(i,'noise',a)}else{fx('creak',atA(a));solve(i,'noise',a);note('古い配管のきしみだった')}}

/* ---------- 毎フレーム ---------- */
/* 鳴りっぱなしにしない:30秒で切れる。かけた客の用が済んだり、いなくなったりしたときも切れる */
let phRef=null,phT=0;function phoneTick(dt){const p=S.phone;if(!p){phRef=null;return}if(p!==phRef){phRef=p;phT=0}phT+=dt;const g=p.g&&S.guests[p.g];if(phT>30||p.g&&(!g||!g.req||g.panic))S.phone=null}
function guestsTick(dt){phoneTick(dt);for(const id in S.guests){const g=S.guests[id];if(g.sayT>0&&(g.sayT-=dt)<=0)g.say='';if(g.req){g.req.t+=dt;if(g.req.t>165*(1.05-.22*LK())*PERS[g.per].w){g.sat.serve-=.8;g.ev.push('late');if(/bulb|tv|temp/.test(g.req.k))g.sat.equip-=.8;say(g,'もう結構です……。');if(S.phone?.g===id)S.phone=null;if(g.req.k==='rs')g.order=null;g.req=null}}if(g.fear>0&&T-(g.lastScare||0)>9)g.fear=Math.max(0,g.fear-dt*.6);if(!S.power&&g.ph==='stay'&&g.an!=='lie'){g.dk=(g.dk||0)+dt;if(g.dk>10&&!(UP('gen')>2)){g.dk=0;scare(g,6,'dark')}}
  try{const r=g.co.next(dt);if(r.done&&S.guests[id]&&!g.fin){g.fin=1}}catch(e){console.error('guest',e);g.co=leave(g)}}}
/* 見た目 */
const GV={},CV={};const CARC=[0x7f9a94,0xa8503c,0xc9b27a,0x4a5a7a,0x6b7a52,0x8a8a88];
const exOf=g=>g.an==='lie'?'sleep':g.ph==='panic'||g.fear>45?'fear':g.say&&T-(g._sy||0)<4?(g.sat?.serve<3?'angry':'happy'):g.sat&&g.sat.serve<2.8?'angry':'calm';
const VISR=(p,r)=>{const i=roomAt(p.x,p.z,p.y);return i<0||zones[RID(i)].f.visible};
function lookAt_(J,v,yaw,tx,ty,tz,on){const K=on?1:0,dx=tx-v.x,dz=tz-v.z,a=Math.atan2(Math.sin(Math.atan2(dx,dz)-yaw),Math.cos(Math.atan2(dx,dz)-yaw));const ok=on&&Math.abs(a)<1.35;J.hy=ok?a*.75:0;J.hx=ok?clamp(-Math.atan2(ty-(v.y+1.55),Math.hypot(dx,dz))*.7,-.4,.4):0;J.gz=ok?[clamp(a*.9,-1,1),0]:[Math.sin(T*.37+v.x)*.6,0]}
function guestsView(dt){for(const id in GV)if(!S.guests[id]){scene.remove(GV[id].g);const k=IA.indexOf(GV[id].ia);if(k>=0)IA.splice(k,1);GV[id].lb.remove();delete GV[id]}
 for(const id in S.guests){const g=S.guests[id];let v=GV[id];if(v&&v.lk!==g.look+(g.sw||0)*1000){scene.remove(v.g);v.lb.remove();IA.splice(IA.indexOf(v.ia),1);delete GV[id];v=null}if(!v){v=GV[id]={lk:g.look+(g.sw||0)*1000,g:human(guestLook(g.look,g.sw)),x:g.x,z:g.z,y:g.y,yaw:g.yaw,sp:0,sn:g.sn||0,lb:bubble()};scene.add(v.g);v.ia={k:'guest:'+id,o:v.g};IA.push(v.ia);const c=NR_(()=>suitcase('gs',[0x7c5130,0x3a4a4a,0x6b2f2a,0x4a4a5a,0x5a6a3a][g.look%5]));c.position.set(.02,-.46,.0);c.rotation.y=PI/2;v.g.userData.J.aR.hand.add(c);v.cs=c}
  const k=isHost()?1:1-Math.exp(-dt*10);const px=v.x,pz=v.z;if(Math.hypot(g.x-v.x,g.z-v.z)>4||Math.abs(g.y-v.y)>2){v.x=g.x;v.z=g.z;v.y=g.y;v.yaw=g.yaw}v.x+=(g.x-v.x)*k;v.z+=(g.z-v.z)*k;v.y+=(g.y-v.y)*k;v.yaw+=Math.atan2(Math.sin(g.yaw-v.yaw),Math.cos(g.yaw-v.yaw))*k;const sp=Math.hypot(v.x-px,v.z-pz)/Math.max(dt,.001);v.sp=lerp(v.sp,Math.min(sp,5),.25);
  const d=Math.hypot(cam.position.x-v.x,cam.position.y-v.y-1.4,cam.position.z-v.z);v.g.visible=!g.hid&&VISR(v)&&d<60;v.cs.visible=!!g.carry;const J=v.g.userData.J;traitView(g,v,J,dt);v.cs.rotation.x=-(J.k.bx||0)-(J.k.eb||0);if(v.sn!==g.sn){v.sn=g.sn;g._sy=T;J.talk=Math.min(2.6,.25+(g.say||'').length*.09)}
  if(v.g.visible){const sit=/^(sit|eat|lie|read|sun|swim|tread|drown|ski|board|chair|soak)$/.test(g.an);J.climb=g.cl||0;J.ex=exOf(g);const nr=d<3.6&&g.an!=='lie'&&g.an!=='cower'&&Math.abs(cam.position.y-v.y-1.6)<1.2;lookAt_(J,v,v.yaw,cam.position.x,cam.position.y,cam.position.z,nr&&(T-(g._sy||-9)<5||d<2.2));if(g.an==='read'){J.hx=.35;J.hy=0}placeHuman(v.g,v.x,v.y,v.z,v.yaw,g.an);const st=(g.arm||0)>T?'reach':g.an;animHuman(v.g,st,sit?0:/^(ski|board|chair)$/.test(g.an)?0:v.sp,dt);gearView2(g,v);faceTick(J,dt,d<11);if(!v.bk&&g.an==='read'){v.bk=mb('bk',b=>b.box('fabric',0x7a2f2a,[.24,.012,.17],[0,0,0],{ch:.003}).box('matte',0xf3ead2,[.225,.014,.155],[0,.004,0],{ch:0}));J.tor.add(v.bk);v.bk.position.set(0,.2,.32);v.bk.rotation.x=-.7}if(v.bk)v.bk.visible=g.an==='read'}
  traitLate(g,v,J);if(v.g.visible&&v.sp>.4&&!g.inw){v.st=(v.st||0)+v.sp*dt;if(v.st>.74){v.st=0;if(d<(g.sg&32?9:5))sfx(g.sg&32?'thump':'foot',[v.x,v.y+.1,v.z]);if(g.sg&1)wetStep(v)}}
  bubbleAt(v.lb,v.g,g.say,g.hid,1.95+(/^(sit|eat|read|cower)$/.test(g.an)?-.42:g.an==='lie'?-1.1:0))}
 for(const id in CV)if(!S.cars[id]){scene.remove(CV[id].o);dynSet(CV[id].c,false);delete CV[id]}let n=0;for(const e of amb.eng||[])e.g.gain.value=0;
 for(const id in S.cars){const c=S.cars[id];let v=CV[id];if(!v){const n0=late.length,o=NR_(()=>car('Car_'+id,CARC[c.c%6],0,0,0,['sedan','wagon','sport'][c.c%3]));o.parent?.remove(o);late.length=n0;blobs.length=blobs.length;scene.add(o);v=CV[id]={o,c:dynCol('car'),x:c.x,z:c.z,r:c.r};o.traverse(m=>{if(m.isMesh)m.castShadow=true});const hl=new THREE.Group();for(const s of[-.6,.6]){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:0xffe2a8,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));q.position.set(2.4,.68,s);q.scale.setScalar(.9);hl.add(q)}o.add(hl);v.hl=hl}
  const k=isHost()?1:1-Math.exp(-dt*9);if(Math.hypot(c.x-v.x,c.z-v.z)>12){v.x=c.x;v.z=c.z;v.r=c.r}v.x+=(c.x-v.x)*k;v.z+=(c.z-v.z)*k;v.r+=Math.atan2(Math.sin(c.r-v.r),Math.cos(c.r-v.r))*k;v.o.position.set(v.x,.02+(c.v>.5?Math.sin(T*23)*.006:0),v.z);v.o.rotation.y=v.r;v.hl.visible=c.v>.05&&E.night>.2;const mv=c.v>.05;if(v.was!==mv){const hx=Math.abs(Math.cos(v.r))*2.25+Math.abs(Math.sin(v.r))*.95,hz=Math.abs(Math.sin(v.r))*2.25+Math.abs(Math.cos(v.r))*.95;dynSet(v.c,!mv,v.x-hx,v.x+hx,0,1.45,v.z-hz,v.z+hz);shadowDirty=true;v.was=mv}if(mv&&amb.eng&&n<2){const e=amb.eng[n++];setP(e.p,v.x,.6,v.z);e.g.gain.value=.16;e.o.frequency.value=44+c.v*7}}}
/* 吹き出し */
function bubble(){const e=document.createElement('div');e.className='say';e.hidden=true;$('says').append(e);return e}
const _bv=new THREE.Vector3();function bubbleAt(e,o,t,hid,h){if(!t||hid||mode!=='play'||free){e.hidden=true;return}_bv.set(o.position.x,o.position.y+h*(o.userData.sc||1),o.position.z);const d=_bv.distanceTo(cam.position);if(d>9||!o.visible||Math.abs(o.position.y+1.6-cam.position.y)>2.2){e.hidden=true;return}_bv.project(cam);if(_bv.z>1||(e.classList.contains('nm')&&(Math.abs(_bv.x)>.96||Math.abs(_bv.y)>.92))){e.hidden=true;return}if(e.textContent!==t)e.textContent=t;e.hidden=false;const w=innerWidth,x=clamp((_bv.x*.5+.5)*w,130,w-130),y=clamp((-_bv.y*.5+.5)*innerHeight,90,innerHeight-160);e.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%) scale(${clamp(1.15-d*.035,.8,1.05)})`}

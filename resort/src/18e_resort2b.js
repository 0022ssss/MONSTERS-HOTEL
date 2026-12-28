/* ============================================================
   18e RESORT 2 — 客の過ごし方(スキー・温泉・ラウンジ)・出来事・業務・道案内・BOT・画面
   ============================================================ */
/* ---------- 服装:0 ふだん 1 水着 2 スキーウェア 3 コート ---------- */
/* 雪山の宿なので、夏服の客は冬の装いに替える */Object.assign(LOOKS[8],{hat:'beanie',hatC:0xd8c08a});Object.assign(LOOKS[14],{w:'sweater',short:0,shade:0,hat:'beanie',hatC:0x2f5a7a,bot:0x4a4a42});Object.assign(LOOKS[15],{w:'sweater',skirt:0,bot:0x3a4a5a,shade:0,hat:'beanie',hatC:0xe6d6a0,scarf:0xf0e6d0});
const SKW=[0xe0503a,0x2f7dba,0xe0a83a,0x3f9a6a,0x9a4a8a,0xe8e2d4],COATC=[0x4a3a30,0x2f3a4a,0x5a2f34,0x3a4a3a,0x6a5a48,0x3a3440];
function skiLook(o,n){return{...o,w:'jacket',top:SKW[n%6],in:0xf0ece2,bot:[0x24303e,0x3a3440,0x2f3a34][n%3],skirt:0,short:0,tie:0,pearl:0,bag:0,hat:'beanie',hatC:SKW[(n*5+2)%6],scarf:0}}
function coatLook(o,n){return{...o,w:'jacket',top:COATC[n%6],in:o.top,short:0,tie:0,scarf:o.scarf||SKW[(n*3+1)%6],hat:o.hat&&o.hat!=='sun'?o.hat:'beanie',hatC:o.hat&&o.hat!=='sun'?o.hatC:SKW[(n*5)%6]}}
Object.assign(POSE,{swim:{y:-.05,tL:.55,tR:.75,kL:.35,kR:.2,aL:[-2.5,0,.25],aR:[-2.5,0,-.25],eL:-.35,eR:-.35,lean:1.05},tread:{y:0,tL:-.35,tR:-.2,kL:.6,kR:.5,aL:[-.75,0,.75],aR:[-.75,0,-.75],eL:-.55,eR:-.55},
 soak:{y:-.66,tL:-1.42,tR:-1.36,kL:.35,kR:.3,aL:[-.25,0,.3],aR:[-.25,0,-.3],eL:-.5,eR:-.5,lean:-.18},ski:{y:-.14,tL:-.62,tR:-.62,kL:.9,kR:.9,aL:[-.45,0,.26],aR:[-.45,0,-.26],eL:-1.05,eR:-1.05,lean:.4},board:{y:-.12,tL:-.45,tR:-.45,kL:.8,kR:.8,aL:[-.2,0,.95],aR:[-.2,0,-.95],eL:-.35,eR:-.35,lean:.12},chair:{y:-.4,tL:-1.45,tR:-1.45,kL:1.2,kR:1.2,aL:[-.5,0,.04],aR:[-.5,0,-.04],eL:-.6,eR:-.6}});
/* 担いだ板・足につけた板 */
function gearView2(g,v){const sg=g.gr?JSON.stringify(g.gr):'';if(v.gs!==sg){v.gs=sg;for(const o of v.go||[])o.parent?.remove(o);v.go=[];const r=g.gr;if(r){const J=v.g.userData.J,add=(p,o)=>{p.add(o);v.go.push(o)};if(r.m==='on'){const o=mb('SkiOn',b=>{if(r.k==='board')b.box('gloss',GEC.board[r.s],[1.45,.024,.25],[0,-.004,.02],{ch:.01}).box('gloss',0xf0e6cc,[1.0,.004,.1],[0,.01,.02],{ch:0});else for(const e of[-.1,.1])b.box('gloss',GEC.ski[r.s],[.075,.022,1.5],[e,-.004,.06],{ch:.006}).box('gloss',GEC.ski[r.s],[.075,.02,.2],[e,.035,.87],{r:[-.42],ch:.005}).box('satin',0x24262a,[.06,.05,.24],[e,.02,.03],{ch:.01})});add(v.g,o);if(r.k==='ski')for(const a of[J.aL,J.aR]){const p=mb('Pole',b=>b.rod('metal',0x9aa0a6,[0,.05,0],[0,-.95,-.35],.008,6).cyl('satin',0x24262a,.04,.04,.01,[0,-.86,-.32],{seg:8}));add(a.hand,p)}}
   else{const o=mb('SkiCarry',b=>{gearMesh(b,r);if(r.b&&g.sw!==2)bootPair(b,.0,1.0,-.16,GEC[r.k][r.s],PI)});o.position.set(-.2,-.42,-.12);o.rotation.set(-.28,PI,.16);add(J.tor,o)}
   if(r.h&&g.sw===2){const o=mb('Helm',b=>helmet(b,0,.0,0,0x2f6fae));o.position.set(0,.13,0);o.scale.setScalar(1.12);add(J.head,o)}}}}

/* ---------- 着替え ---------- */
const LOCK=[[46.3,-8.9],[47.1,-8.9],[49.0,-8.9],[49.8,-8.9]];
changeTo=function*(g,v){const w=g.sw||0;if(w===v)return;const near_=g.x>36&&g.z>-32&&g.z<-3;if((v===1||w===1)&&near_){const l=PICK(LOCK);yield* walk(g,l[0]+RR(-.15,.15),l[1],FA,{yaw:0});if(g.panic)return}yield* wait(1.6);g.sw=v;fx('cloth',at3(g.x,g.z,g.y+1));yield* wait(.5)};

/* ---------- 温泉 ---------- */
const SPS={out:(()=>{const L=[];for(const a of[2.45,1.75,1.05,-1.75,-2.4]){let r=1;for(let i=0;i<16;i++)r*=.72/onsE(ONS.cx+Math.cos(a)*r,ONS.cz+Math.sin(a)*r);const x=ONS.cx+Math.cos(a)*r,z=ONS.cz+Math.sin(a)*r;L.push([x,z,-.3,Math.atan2(ONS.cx-x,ONS.cz-z)])}return L})(),
 jac:[0,1.25,2.5,3.75,5.0].map(a=>{const x=47.55+Math.cos(a)*.78,z=-17.6+Math.sin(a)*.78;return[x,z,FA+.12,Math.atan2(47.55-x,-17.6-z)]}),
 sauna:[[51.5,-12.95,FA,PI],[52.3,-12.95,FA,PI],[53.05,-12.95,FA,PI]],cold:[[52.6,-17.5,FA+.05,0]],pool:[[44.4,-15.6],[42,-17],[40,-18.6],[43,-19.2]]};
/* 入る所と、そこからの道 */
const SPE={out:{at:[52.6,-25.3,PI/2],in:[[54.3,-25.35,-.3],[55.6,-25.4,-.62]]},jac:{at:[49.45,-17.6,-PI/2],in:[[48.75,-17.6,FA+.6],[48.2,-17.6,FA+.14]]},cold:{at:[50.95,-17.0,PI/2],in:[[51.6,-17,FA+.62],[52.3,-17,FA+.06]]},pool:{at:[45.95,-15.25,-PI/2],in:[[45.0,-15.25,FA-.3],[44.2,-15.3,-.75]]}};
const hopTo=function*(g,x,z,y,yaw,an,t=.7,up=0){const a=[g.x,g.z,g.y,g.yaw];const b=yaw==null?Math.atan2(x-g.x,z-g.z):yaw,d=Math.atan2(Math.sin(b-a[3]),Math.cos(b-a[3]));g.an=an;let k=0;while(k<1){k=Math.min(1,k+(yield)/t);const e=sstep(0,1,k);g.x=lerp(a[0],x,e);g.z=lerp(a[1],z,e);g.y=lerp(a[2],y,e)+up*Math.sin(k*PI);g.yaw=a[3]+d*Math.min(1,k*1.6)}};
const spaFree=(k,i)=>!Object.values(S.guests).some(q=>q.seat==='spa_'+k+i);
function* spaOut(g){const k=g.spk;if(!k)return;g.spk=0;if(k!=='sauna'){const e=SPE[k];if(e){for(const p of e.in.slice().reverse())yield* hopTo(g,p[0],p[1],p[2],null,k==='pool'?'tread':'stand',.7);yield* hopTo(g,e.at[0],e.at[1],FA,null,'stand',.8)}fx('water',at3(g.x,g.z,FA+.5))}else yield* standUp(g);g.inw=0;g.seat=null;g.an='stand';g.y=FA}
poolOut=function*(g){yield* spaOut(g)};
const tempBad=k=>{if(k==='sauna')return S.spa.st<74?-1:0;const t=S.spa.b[k].t,r=SPB[k].r;return t<r[0]-1?-1:t>r[1]+1?1:0};
function* bathe(g,k){let i=[0,1,2,3,4].filter(i=>SPS[k][i]&&spaFree(k,i));if(!i.length)return 0;i=PICK(i);const p=SPS[k][i];g.seat='spa_'+k+i;
 if(k==='sauna'){if(!(yield* walk(g,p[0],-13.75,FA,{yaw:PI})))return 0;g.spk=k;yield* sitOn(g,p[0],p[1],p[2],PI,'sit')}
 else{const e=SPE[k];if(!(yield* walk(g,e.at[0],e.at[1],FA,{yaw:e.at[2]})))return 0;if(g.panic)return 0;g.spk=k;g.inw=1;for(const q of e.in)yield* hopTo(g,q[0],q[1],q[2],null,'stand',.8,k==='jac'?.12:0);fx('water',at3(g.x,g.z,FA));if(k!=='pool'){yield* hopTo(g,p[0],p[1],p[2]-(k==='out'?0:0),p[3],'stand',1);yield* hopTo(g,p[0],p[1],p[2],p[3],'soak',.7)}}
 const b=tempBad(k);if(b){g.sat.equip-=.35;g.spb=1;say(g,b<0?k==='sauna'?'サウナがあまり熱くないですね……。':PICK(['少しぬるいですね……。','体が温まりません……。']):'熱くて入っていられません！')}else if(CHANCE(.55))say(g,k==='out'?S.spa.on?PICK([`${BATHK[S.spa.on].n}、いい香り……。`,'雪を見ながらの湯は最高です。']):PICK(['雪見風呂、最高ですね。','はぁ……生き返ります。']):k==='sauna'?'じんわり汗が出てきました。':k==='cold'?'つ、冷たいっ！':PICK(['気持ちいい……。','疲れが取れますね。']));
 let t=k==='cold'?RR(4,6):b>0?4:b<0?9:RR(16,26);if(k==='pool'){while(t>0&&!g.panic){const q=PICK(SPS.pool);g.an='swim';let lim=9;while(lim>0&&!g.panic){const dt=yield;t-=dt;lim-=dt;const dx=q[0]+RR(-.01,.01)-g.x,dz=q[1]-g.z,d=Math.hypot(dx,dz);if(d<.25)break;g.yaw=angTo(g.yaw,Math.atan2(dx,dz),dt*1.8);const s=.75*dt;g.x+=Math.sin(g.yaw)*s;g.z+=Math.cos(g.yaw)*s;g.x=clamp(g.x,38.9,44.9);g.z=clamp(g.z,-19.8,-15);g.y=-1.12+.03*Math.sin(T*2)}g.an='tread';let w=RR(1.5,4);while(w>0&&!g.panic){const dt=yield;w-=dt;t-=dt;g.y=-1.12+.04*Math.sin(T*2)}}}
 else while(t>0&&!g.panic){t-=yield;if(k==='sauna'&&S.spa.steam>0&&!g.stm){g.stm=1;g.sat.serve+=.15;say(g,'おお、熱波だ！ 気持ちいい！')}}
 if(!g.panic)yield* spaOut(g);return 1}
const spaPrice=()=>Math.round((14+2*UP('spaw')+(S.spa.on?BATHK[S.spa.on].p:0))*(S.evt('spaf')?1.4:1));
function* spaTrip(g){g.used.spa=1;if(!(yield* walk(g,42.4+RR(-.5,.5),-7.3,FA,{yaw:0})))return;if(g.panic)return;fx('bell',[41.9,1.4,-6.2]);yield* wait(1.2);
 if(!(yield* walk(g,40.4+RR(-.35,.35),-10.75,FA,{yaw:PI})))return;let w=0;if(S.spa.tow<1){say(g,'タオルが1枚もありませんね……。');while(S.spa.tow<1&&w<28&&!g.panic)w+=yield;if(S.spa.tow<1){g.sat.equip-=.5;g.ev.push('notow');rate('pool',2,.08);return}}
 if(g.panic)return;S.spa.tow--;g.tw=1;g.arm=T+.7;fx('cloth',at3(g.x,g.z,FA+1));money(spaPrice(),atA(g),'spa');yield* wait(.8);
 yield* changeTo(g,1);if(g.panic)return;const cold=badWx(),opt=[];for(const [k,n] of[['out',cold?0:/heavy/.test(wxKey())?3:4],['jac',3],['pool',g.per==='mild'?1:2],['sauna',S.spa.sf>.01?2:0]])for(let i=0;i<n;i++)opt.push(k);
 let n=0;const m=RI(1,2);for(let i=0;i<m+1&&n<m&&!g.panic;i++){const k=PICK(opt);if(yield* bathe(g,k)){n++;for(let j=opt.length-1;j>=0;j--)if(opt[j]===k)opt.splice(j,1);if(k==='sauna'&&!g.panic&&CHANCE(.7))yield* bathe(g,'cold')}if(!opt.length||S.h>g.outAt-1||(g.dinner&&S.h>g.dinner+.4))break}if(g.panic)return;
 const q=spaQ();g.sat.pool=q;rate('pool',q,.13);if(q>=4.3&&!g.spb)g.ev.push('spa');else if(q<3.2)g.ev.push('spabad');if(S.spa.on&&q>3.8){g.ev.push('spk');g.sat.serve+=.2}
 yield* changeTo(g,0);if(g.panic)return;yield* walk(g,51.2+RR(-.3,.3),-9.1,FA,{yaw:0});g.tw=0;S.spa.used++;fx('cloth',at3(g.x,g.z,FA+1));
 const f=[.7,.55,.42,.3][UP('spaf')];if(CHANCE(f))dirtAdd(PICK(['foam','scum','puddle','puddle']));if(CHANCE(f*.5))dirtAdd(PICK(['foam','puddle','leaf']));
 if(CHANCE(.45)){const s=PICK([['r1',44.45,-8.8,-PI/2],['r2',44.45,-7.95,-PI/2]]);if(seatFree(s[0])&&(yield* sitAt(g,{id:s[0],x:s[1],y:FA,z:s[2],yaw:s[3]},CHANCE(.4)?'read':'sit'))){if(CHANCE(.6)){money(3,atA(g),'bar');fx('vend',[38.3,1.2,-11.5])}yield* wait(RR(8,14));yield* standUp(g)}}}

/* ---------- スキー ---------- */
const SKQ=[[13.0,-38.35],[14.4,-38.3],[12.2,-38.3]];
const dropGear=g=>{const r=g.gr;if(r){S.ski.n[r.k][r.s]++;if(r.b)S.ski.n.boots[r.s]++}g.gr=0;g.rent=0;if(g.tw){g.tw=0;S.spa.used++}};
function skiWant(g){const s=g.look%LOOKS.length,sz=LOOKS[s].s<.96?0:LOOKS[s].s>1.02?2:1,k=CHANCE(.62)?'ski':'board',h=CHANCE(.35)?1:0,q=CHANCE(.3)?1:0;return{k,s:sz,b:k==='ski'&&CHANCE(.18)?0:1,h,g:q,st:0}}
function* pathGo(g,P,sp,an='stand'){for(const [x,z] of P){while(true){const dt=yield,dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz);if(d<.15)break;g.an=an;g.yaw=angTo(g.yaw,Math.atan2(dx,dz),dt*5);const s=Math.min(d,sp*dt*(snowAt(g.x,g.z,0)?.7:1));g.x+=dx/d*s;g.z+=dz/d*s;g.sp=sp;const y=FYat(g.x,g.z,g.y+.1);g.y+=(y-g.y)*Math.min(1,dt*9)}}g.sp=0}
/* 山の斜面を、左右に弧を描いて滑り降りる */
function* skiRun(g,ph){const Z0=-124,Z1=-57,bd=g.gr.k==='board';let z=Z0;const X=z=>{const s=(z-Z0)/(Z1-Z0);return lerp(-27,-7,s)+Math.sin(z*.17+ph)*3.4*Math.min(1,s*8)*Math.min(1,(1-s)*6)};let v=2;while(z<Z1){const dt=yield;v=Math.min(8.6,v+dt*2.2);const x=X(z),x2=X(z+.3),l=Math.hypot(x2-x,.3);z+=.3/l*v*dt*(z>Z1-9?.62:1);g.x=X(z);g.z=z;g.y=hgt(g.x,g.z);const d=Math.atan2(x2-x,.3);g.yaw=d+(bd?PI/2:0);g.an=bd?'board':'ski'}g.an='stand'}
function* chairUp(g){const R=SKI[0],LL=(R.S-2*PI*R.off)/2,y0=2.62;let u=1.6,b=null,w=0;const p0=R.pos(1.6);yield* pathGo(g,[[p0[0],p0[2]+.4]],1.6);/* 次の搬器を待つ */let ph=R.ph;while(w<5){w+=yield;const i=R.items.find(s=>{const q=(s+R.ph)%R.S;return q>1&&q<2.2});if(i!==undefined){b=i;break}}
 if(b!==null)u=(b+R.ph)%R.S;g.an='chair';let t=0,last=R.ph;while(u<LL-2.2&&t<60){const dt=yield;t+=dt;if(b!==null&&R.ph!==last){u=(b+R.ph)%R.S;last=R.ph}else u+=3*dt;const p=R.pos(u);g.x=p[0];g.z=p[2];const k=Math.min(1,t/.9);g.y=lerp(FYat(p0[0],p0[2],2),p[1]-y0,k);g.yaw=p[3]}
 const y=FYat(g.x,g.z,99);yield* hopTo(g,-29,-124.6,hgt(-29,-124.6),null,'stand',1.6,.2)}
function* skiTrip(g){g.used.ski=1;const i=SKQ.findIndex((q,i)=>seatFree('skq'+i));if(i<0)return;g.seat='skq'+i;const q=SKQ[i];if(!(yield* walk(g,q[0],q[1],FA,{yaw:PI})))return;if(g.panic)return;g.rent=skiWant(g);g.rT=0;fx('bell',[15.45,1.4,-39.2]);say(g,PICK(['すみません、道具を借りたいのですが。','滑りに行きたいんです。貸し出しはこちらですか？']));yield* skiGo(g)}
function* skiGo(g){const P=PERS[g.per].w;let nag=0;
 while(!g.gr){g.rT+=yield;if(g.gr)break;if(g.panic||!g.rent)return;if(g.rT>45*P&&!nag){nag=1;fx('bell',[15.45,1.4,-39.2]);g.sat.serve-=.2}if(g.rT>105*P){say(g,'もう日が暮れてしまいますね。やめておきます。');g.sat.serve-=.5;g.ev.push('norent');rate('serve',2.2,.07);g.rent=0;g.seat=null;return}}
 g.seat=null;yield* walk(g,9.6+RR(-.6,.6),-35.75,FA,{yaw:PI});yield* wait(1.4);if(g.panic)return;g.sw=2;fx('cloth',at3(g.x,g.z,FA+1));yield* wait(.6);
 yield* walk(g,9.3,-43.6,.3);if(g.panic)return;g.away=1;yield* pathGo(g,[[6.6,-47],[0,-51.2],[-9,-52.6]],2.3);
 let n=0;const m=S.h<17.4&&CHANCE(.4)?2:1;while(n++<m&&!badWx()){yield* pathGo(g,[[-15.6,-52.8]],2.2);g.gr={...g.gr,m:'on'};yield* wait(1);yield* chairUp(g);yield* wait(.8);yield* skiRun(g,g.look*1.7+n)}
 yield* skiEnd(g)}
function* skiEnd(g){g.gr={...g.gr,m:0};yield* wait(1);yield* pathGo(g,[[0,-51.4],[6.6,-47],[9.3,-43.6]],2.4);g.away=0;
 yield* walk(g,18.75,-34.5+RR(-.3,.3),FA,{yaw:PI/2});const r=g.gr;if(r){S.ski.ret.push({k:r.k,s:r.s,b:r.b?1:0,w:CHANCE([.5,.36,.24,.14][UP('skiq')])?1:0});g.gr=0;fx('set',at3(g.x,g.z,FA+1),'suitcase')}g.sw=0;g.ev.push('ski');g.sat.equip+=.25;say(g,PICK(['最高の雪でした！','滑った滑った。体が冷えましたね。','いいゲレンデですね！']));if(g.star){g.star=0;money(60,atA(g),'tip');note(`有名スキー選手の${g.name}様が、ゲレンデを絶賛している`,'good');rate('equip',5,.12)}yield* wait(1.5)}

/* ---------- ラウンジ ---------- */
{const v=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();for(const [n,off,yo] of[['Lounge4_Sofa_1',[-.48,.48],0],['Lounge4_Sofa_2',[-.48,.48],0],['Lounge4_Window_W1',[0],0],['Lounge4_Window_W2',[0],0],['Lounge4_Window_E1',[0],0],['Lounge4_Window_E2',[0],0]]){const o=root.getObjectByName(n);if(!o)continue;o.getWorldPosition(v);o.getWorldQuaternion(q);e.setFromQuaternion(q,'YXZ');off.forEach((d,i)=>POINTS.seats.push({id:`Lng_${n}_${i}`,x:v.x+Math.cos(e.y)*d,y:v.y,z:v.z-Math.sin(e.y)*d,yaw:e.y}))}}
RQ.cider=['温かい飲み物','ホットサイダーをひとつお願いします。'];RQT.cider='ホットサイダーを届ける';
function* lounge(g){const o=POINTS.seats.filter(p=>p.id.startsWith('Lng_')&&seatFree(p.id)&&seatStand(p));if(!o.length||!(yield* sitAt(g,PICK(o),CHANCE(.3)?'read':'sit')))return;g.used.lng=(g.used.lng||0)+1;const au=wxKey()==='aurora';if(au&&CHANCE(.7)){say(g,'見て、オーロラ……！');g.ev.push('aur');g.sat.equip+=.2}
 yield* wait(RR(2,4));if(!g.req&&!g.panic&&!ghBusy())request(g,'cider');let t=RR(16,26);while((t>0||(g.req?.k==='cider'&&g.req.t<95))&&!g.panic){t-=yield;if(S.h>=g.due&&!g.ate)break}if(g.req?.k==='cider'){g.req=null;if(!g.panic)g.sat.serve-=.35}yield* standUp(g)}

/* ---------- 何をして過ごすか:目的と天気で変わる ---------- */
Object.assign(TY.tour.a,{pub:4,ski:2,spa:3,lng:2});Object.assign(TY.biz.a,{pub:5,ski:0,spa:3,lng:3});Object.assign(TY.rich.a,{pub:3,ski:1,spa:4,lng:3});Object.assign(TY.vac.a,{pub:2,ski:9,spa:3,lng:1});Object.assign(TY.vip.a,{pub:2,ski:1,spa:4,lng:3});
/* 開いている施設があり、まだ使っていない客は、部屋を出て行きたがる */const facWish=g=>{const h=S.h,a=TY[g.ty||'tour'].a;let w=0;if(facOn('ski')&&!g.used.ski&&a.ski&&h<18.6&&!badWx())w+=.08*a.ski;if(facOn('spa')&&!g.used.spa)w+=.3;if(facOn('lounge')&&!g.used.lng&&h>16.5)w+=.12;return w};
{const f=activity;activity=function*(g){const h=S.h,w=wxKey(),a=TY[g.ty||'tour'].a,o=[],add=(k,n)=>{for(let i=0;i<Math.round(n);i++)o.push(k)};add('pub',a.pub*(facWish(g)>.2?.5:1));
  if(facOn('ski')&&!g.used.ski&&h>14.5&&h<18.6&&w!=='blizzard'&&S.power)add('ski',((a.ski||0)+(g.star?9:0))*(w==='sunny'?1.6:w==='heavy'?.45:1)*(S.evt('skic')?1.8:1));
  if(facOn('spa')&&!g.used.spa&&(h>14.5&&h<23||h>30.2&&h<g.outAt-1.6)&&Object.values(S.guests).filter(q=>q.spk||q.tw).length<6)add('spa',(a.spa||0)*(w==='heavy'||w==='blizzard'?1.6:1)*(S.evt('spaf')?1.8:1));
  if(facOn('lounge')&&(g.used.lng||0)<1&&h>16.5&&h<24)add('lng',(a.lng||0)*(w==='aurora'?2.6:1));
  const k=PICK(o);if(k==='pub'||!k)return yield* f(g);if(g.inr)yield* leaveRoom(g);if(g.panic)return 1;if(k==='ski')yield* skiTrip(g);else if(k==='spa')yield* spaTrip(g);else yield* lounge(g);return 1}}
Object.assign(BADT,{cold2:'部屋がとても寒かったです',notow:'温泉のタオルが切れていました',spabad:'お湯の温度や掃除が、いまひとつでした',norent:'スキー用品を借りられませんでした'});Object.assign(GOODT,{spa:'雪を見ながらの露天風呂が最高でした',spk:'特別な湯の香りに癒やされました',ski:'ゲレンデがすぐ裏で、思いきり滑れました',aur:'ラウンジから見たオーロラが忘れられません'});

/* ---------- 客への対応 ---------- */
{const p=guestPrompt,e=guestExec;guestPrompt=function(g,a){const r=g?.rent;if(r&&!g.hid&&!a.cart&&heldOf(a)?.t!=='seal'){const h=heldOf(a);if(!r.st)return h&&h.t!=='gear'?need('両手を空けて注文を聞く'):{e:'注文を聞く'};if(h?.t==='gear'&&gearOk(r,h.d))return{e:'用品を渡す（$'+gearPrice(r)+'）'};return need('注文：'+gearTxt(r)+(h?.t==='gear'?'　持っている物と合っていない':''))}if(g?.spk||g?.away)return null;return p(g,a)};
 guestExec=function(g,a){const r=g.rent;if(!r||heldOf(a)?.t==='seal')return e(g,a);if(!r.st){g.rent={...r,st:1};say(g,gearTxt(r)+'をお願いします。');return}const h=heldOf(a);if(!gearOk(r,h.d))return;consume(a);g.gr={k:r.k,s:r.s,b:r.b,h:r.h,g:r.g,m:0};g.rent=0;money(gearPrice(r),atA(g),'ski');const P=PERS[g.per].w,ok=g.rT<48*P;g.sat.serve+=ok?.4:.05;if(ok){const t=Math.round(RI(2,5)*TM(g,2));money(t,atA(g),'tip')}say(g,PICK(['ぴったりです。ありがとう！','これで滑れます。行ってきます！']));fx('ok',atA(a))}}

/* ---------- 出来事 ---------- */
Object.assign(EVT,{boilf:['ボイラーの不調','今日はボイラーが止まりそうです。修理工具と携帯ヒーターの場所を確認しておきましょう。'],skic:['スキー大会','滑りに来る客が増え、貸し出し料金も上がります。スキー用品の営業がおすすめです。'],spaf:['温泉フェア','温泉の利用客が増え、利用料も4割増し。湯加減とタオルの準備を。'],star:['有名スキー選手の宿泊','選手がお忍びで泊まりに来ます。滑ってもらえれば、評判が上がります。']});EVT.storm[1]='夕方から道が閉ざされ、停電や故障、怪奇現象が増えそうです。温泉と食事の需要は上がります。';
function planR2(ev,E_){const d=S.day;ev.push({h:14.12,f:()=>{if(d>1&&/heavy/.test(wxKey())){snowAdd(.85,2);note('夜のうちに大雪が積もった。玄関前を除雪しよう')}}});
 if(E_('storm')){for(const e of ev)if(e.arr&&e.h>17.3)e.h=17.1+Math.random()*.2;ev.push({h:17.7,f:()=>note('吹雪で山道が通行止めになった。明日の朝まで、新しいお客様は来られない','bad')},{h:28.3,f:()=>{snowAdd(.9,3);note('吹雪で、玄関前に雪が積もっている。出発までに道を空けよう')}})}
 const be=(h,ks)=>ev.push({h,f:()=>{if(S.boil.err||ghBusy()||!S.power)return S.h<27?.3:0;boilErr(PICK(ks))}});if(d>1){if(E_('boilf'))be(RR(16.6,20.5),['press','leak','freeze']);else if(E_('storm')&&CHANCE(.7-.15*UP('boiler')))be(RR(18.5,23),['freeze','freeze','leak','press']);else if(d>3&&CHANCE(.12-.03*UP('boiler')))be(RR(17,22),['press','leak'])}
 for(let i=0;i<2;i++)ev.push({h:i?RR(18.5,21.5):RR(15.4,17.6),f:()=>{if(!facOn('spa')||S.boil.err)return 0;if(CHANCE([.12,.45,.7,1][UP('spat')]))return 0;const k=PICK(['out','out','jac','pool','cold']),b=S.spa.b[k];if(!spSet(k))return 0;const up=k==='cold'?1:CHANCE(.3)?1:-1;b.s=r1(b.s+up*RR(4,6))}});
 if(E_('star'))ev.push({h:RR(14.8,15.4),f:()=>{if(!RN.some(i=>S.rooms[i].st==='ready'&&!S.rooms[i].guest))return S.h<18?.4:0;const g=newGuest({ty:'vac',per:'rich',want:'view'});if(!g)return .4;g.star=1;note(`有名スキー選手の${g.name}様がまもなく到着します`,'good')}});
 if(d===2)ev.push({h:14.6,f:()=>note('フロントのパソコンの「4 施設と予報」から、温泉やスキーの貸し出しを始められる')})}

/* ---------- 業務一覧 ---------- */
Object.assign(FTAG,{玄関:['外',''],ロビー:['1F','ロビー　'],ボイラー室:['B1','ボイラー室　'],温泉:['温泉',''],ロッジ:['ロッジ',''],展望ラウンジ:['4F','ラウンジ　']});
const NEEDB={press:null,leak:'toolbox',freeze:'heater'};
{const f=tasks3;tasks3=function(add){f(add);const P=S.spa,B_=S.boil,G_=Object.values(S.guests),spa=facOn('spa')||G_.some(g=>g.spk);
 for(const g of G_)if(g.rent)add('rent'+g.id,'ロッジ',g.rent.st?`${gearTxt(g.rent)}を渡す`:'貸し出しの注文を聞く',(g.rT||0)>50?2.7:1.9,'guest:'+g.id,g.rent.st?'gear':null);
 if(B_.err)add('boil','ボイラー室',{press:'蒸気圧を上げる',leak:'蒸気もれの修理',freeze:'凍った配管を溶かす'}[B_.err],2.3,B_.err==='press'?'bvalve':'bpipe',NEEDB[B_.err]);else if(B_.f<.22)add('bfuel','ボイラー室',B_.f<=0?'燃料が切れた':'石炭を足す',B_.f<=.05?2.2:.95,'bfuel','coal');
 if(S.fire<.28)add('fire','ロビー',S.fire<=0?'暖炉の火が消えた':'暖炉に薪をくべる',S.fire<=.03?1.7:.9,'hearth','logs');
 for(const a of SNA){const n=snCnt(a);if(n>a.w*a.h*.3&&a.on())add('snow_'+a.k,a.k==='front'?'玄関':a.k==='lodge'?'ロッジ':'玄関',a.n+'の雪かき',a.u,'snow:'+a.k,'shovel')}
 if(spa){for(const k in SPB)if(!spSet(k)){const b=P.b[k];add('sp_'+k,'温泉',`${SPB[k].n}の湯加減（${b.s<SPB[k].r[0]?'ぬるい':'熱い'}）`,G_.some(g=>g.spk===k)?1.8:1.2,(b.s<SPB[k].r[0]?'vh:':'vc:')+k)}
  if(P.sf<.2)add('sauna','温泉',P.sf<=.01?'サウナの火が消えた':'サウナに薪を足す',P.sf<=.01?1.4:.8,'sauna','logs');if(P.dirt.length>(facOn('spa')?1:0))add('spad','温泉',`掃除（${[...new Set(P.dirt.map(d=>DTK[d.k].n))].join('・')}）`,P.dirt.length>4?1.4:.75,'dirt',DTK[P.dirt[0].k].t);
  if(P.tow<4&&facOn('spa'))add('stow','温泉',`タオルの補充（残り${P.tow}）`,P.tow<1?2.1:1,'stow','towel');if(P.used>5)add('sbin','温泉',`使用済みタオルの回収（${P.used}）`,.6,'sbin');if(P.kind&&!P.on)add('tub','温泉',BATHK[P.kind].n+'の用意',1.1,'tub:0','bathadd')}
 if(S.ski.ret.length)add('skret','ロッジ',`返却された用品の手入れ（${S.ski.ret.length}）`,S.ski.ret.length>3?1.1:.62,'skret')}}
Object.assign(SRC,{logs:['stock:logs','stock:logs2'],coal:['stock:coal'],cider:['lbar']});Object.assign(PLACE,{'stock:logs':'玄関脇の薪棚','stock:logs2':'温泉受付の奥の薪棚','stock:coal':'ボイラー室の石炭箱',lbar:'4階ラウンジのバー'});
const BY=FBB.fy;Object.assign(STAND,{hearth:[0,-15.5,FA],'stock:logs':[5.45,1.35,.14],'stock:logs2':[44.3,-6.2,FA],'stock:coal':[-3.5,-16.3,BY],bfuel:[-2.6,-15.5,BY],bvalve:[-2.3,-13.55,BY],bpipe:[-6.3,-15.35,BY],'vh:out':[51.45,-23.6,FA],'vc:out':[51.45,-23.6,FA],'vh:pool':[46.1,-13.15,FA],'vc:pool':[46.1,-13.15,FA],'vh:jac':[49.0,-13.15,FA],'vc:jac':[49.0,-13.15,FA],'vh:cold':[50.75,-16.35,FA],'vc:cold':[50.75,-16.35,FA],sauna:[52.3,-14.2,FA],stow:[40.4,-10.75,FA],sbin:[51.2,-9.2,FA],lbar:[4.6,-9.75,FD],'tub:0':[52.6,-25.3,FA],'tub:1':[49.45,-17.6,FA],'skr:ski0':[10.95,-40.75,FA],'skr:ski1':[11.72,-40.75,FA],'skr:ski2':[15.4,-40.75,FA],'skr:board0':[7.25,-35.45,FA],'skr:board1':[7.25,-34.65,FA],'skr:board2':[7.25,-33.95,FA],'skb:0':[7.35,-41.0,FA],'skb:1':[7.35,-40.2,FA],'skb:2':[7.35,-39.4,FA],skh:[14.7,-40.4,FA],skg:[13.05,-40.4,FA],skret:[18.75,-34.5,FA],skd:[18.7,-37.0,FA],skw:[7.35,-36.95,FA]});
Object.assign(HSTAND,{shovel0:[4.4,1.3,.14],shovel1:[24.9,-12.4,FA],blower0:[6.4,1.6,.14],heater0:[4.6,-14.2,BY],brush0:[51.1,-10.95,FA],mop4:[51.5,-10.95,FA],net0:[52.0,-10.95,FA]});
const PN2={shovel0:'玄関の脇',shovel1:'スキー出口の部屋',blower0:'玄関の脇',heater0:'ボイラー室の作業台',brush0:'温泉の更衣室',mop4:'温泉の更衣室',net0:'温泉の更衣室'};
const snTo=(a,p)=>{let b=null,bd=1e9;const q=S.snw[a.k];for(let i=0;i<q.length;i++)if(q[i]>'0'){const x=a.x+(i%a.w+.5)*SNC,z=a.z+(Math.floor(i/a.w)+.5)*SNC,d=Math.hypot(x-p.x,z-p.z);if(d<bd){bd=d;b=[x,z]}}return b};
{const f=standOf;standOf=function(k){if(k.startsWith('snow:')){const a=SNA.find(q=>q.k===k.slice(5)),c=snTo(a,{x:a.x+a.w*SNC/2,z:a.z});return c?[...aroundOf(c[0],c[1],FYat(c[0],c[1],.3),1.1).slice(0,2),FYat(c[0],c[1],.3)]:[a.x,a.z,.1]}if(k==='dirt'){const d=S.spa.dirt[0];if(!d)return null;if(d.k==='leaf')return dirtSt(d);return aroundOf(d.x,d.z,FA,.95)}return f(k)}}
/* 落ち葉は、湯船のまわりの歩ける所からすくう */
function dirtSt(d){let b=null,bd=1e9;for(let i=0;i<48;i++){const a=i*PI/24;for(const e of[1.12,1.3,1.5,1.75]){let r=4;for(let j=0;j<8;j++)r*=e/onsE(ONS.cx+Math.cos(a)*r,ONS.cz+Math.sin(a)*r);const x=ONS.cx+Math.cos(a)*r,z=ONS.cz+Math.sin(a)*r;if(!nFree(x,z,FA))continue;const q=Math.hypot(x-d.x,z-d.z);if(q<bd){bd=q;b=[x,z,FA]}}}return b||[52.6,-25.3,FA]}
/* 道案内:次にすることだけを順に示す */
{const f=guideOf;guideOf=function(t,a){const k=t.k,h=heldOf(a),dist=p=>Math.hypot(p[0]-a.x,p[1]-a.z);if(k.startsWith('rent')){const g=S.guests[k.slice(4)],r=g?.rent;const ti={title:'ロッジ　スキー用品の貸し出し'};if(!r)return f(t,a);if(!r.st)return{...ti,st:['裏のロッジへ行く','お客様に注文を聞く'],cur:dist([14,-38])<6?1:0,to:standOf('guest:'+g.id)};const st=[`壁のラックで${r.k==='board'?'スノーボード':'スキー板'} ${SZ_[r.s]} を取る`],to=[STAND['skr:'+r.k+r.s]],d=h?.t==='gear'?h.d:null,ok=[!!d&&d.k===r.k&&d.s===r.s];if(r.b){st.push(`棚のブーツ ${SZ_[r.s]} も持つ`);to.push(STAND['skb:'+r.s]);ok.push(!!d?.b)}if(r.h){st.push('カウンターのヘルメットも持つ');to.push(STAND.skh);ok.push(!!d?.h)}if(r.g){st.push('カウンターのゴーグルも持つ');to.push(STAND.skg);ok.push(!!d?.g)}st.push('お客様に渡す');to.push(standOf('guest:'+g.id));ok.push(false);const cur=ok[0]?ok.indexOf(false):0;return{...ti,st,cur,to:to[cur]}}
  if(k==='skret'){const d=h?.t==='gear'&&h.d.ret?h.d:null,st=['返却ラックから用品を取る','ブーツを乾燥機にかける','ワックスを塗る（必要な板だけ）','元のラックへ戻す'];const cur=!d?0:d.b?1:d.w?2:3;return{title:'ロッジ　用品の手入れ',st,cur,to:[STAND.skret,STAND.skd,STAND.skw,d&&STAND['skr:'+d.k+d.s]][cur]}}
  if(k==='boil'&&S.boil.err==='press')return{title:'ボイラー室　蒸気圧の調整',st:['地下のボイラー室へ行く','圧力計の針が緑に入るまで、黄色い主バルブを回す'],cur:dist(STAND.bvalve)<5&&a.y<-4?1:0,to:STAND.bvalve};
  const r=f(t,a);const act={fire:'暖炉に薪をくべる',bfuel:'焚き口に石炭をくべる',boil:S.boil.err==='leak'?'配管を直す':'配管を温める',sauna:'サウナの炉に薪をくべる',stow:'棚にタオルを並べる',sbin:'まとめて持ち、洗濯室のかごへ入れる',tub:'露天風呂に入れる',spad:'汚れに向けて左クリックを長押し'}[k]||(k.startsWith('snow_')?'雪に向けて左クリックを長押し':k.startsWith('sp_')?'計器の針が緑に入るよう、バルブを回す':null);r.title=r.title.replace(/^(\S+)　\1　/,'$1　');if(k==='tub')r.st[0]=r.st[0].replace('落ちている場所','温泉受付のカウンター');if(act){r.st[r.st.length-1]=act;const L_=Object.values(S.items).filter(i=>i.t===t.need&&!i.by&&i.at==='home');if(t.need&&L_.length&&r.st.length>2){const b=L_.map(i=>[i,standOf('item:'+i.id)]).filter(q=>q[1]).sort((p,q)=>dist(p[1])+(Math.abs(p[1][2]-a.y)>1.5?14:0)-dist(q[1])-(Math.abs(q[1][2]-a.y)>1.5?14:0))[0];if(b&&PN2[b[0].id])r.st[0]=`${PN2[b[0].id]}で${IT[t.need].lab}を取る`}}return r}}

/* ============================================================
   BOT — 施設の仕事
   ============================================================ */
{const f=bFetch;bFetch=function*(b,t){if(heldOf(b)?.t===t)return true;const s=t==='logs'?['stock:logs','stock:logs2']:t==='coal'?['stock:coal']:t==='cider'?['lbar']:null;if(s){yield* bStash(b);const L=s.filter(k=>k==='lbar'?S.stock.cider>0:S.stock[k.slice(6)]>0).sort((p,q)=>Math.hypot(STAND[p][0]-b.w.x,STAND[p][1]-b.w.z)-Math.hypot(STAND[q][0]-b.w.x,STAND[q][1]-b.w.z));if(!L.length)return false;yield* bGo(b,L[0]);return yield* bAct(b,L[0],3.3)}return yield* f(b,t)}}
{const f=bStash;bStash=function*(b){const h=heldOf(b);if(h?.t==='logs'||h?.t==='coal'){const k='stock:'+h.t;yield* bGo(b,k);if(yield* bAct(b,k,3.3))return true}if(h?.t==='gear'){const d=h.d;if(d.ret){yield* botGear(b);return true}const k='skr:'+d.k+d.s;yield* bGo(b,k);if(yield* bAct(b,k,3.3))return true}return yield* f(b)}}
function* botGear(b){const h=heldOf(b);if(h?.t!=='gear')return;if(h.d.b){yield* bGo(b,'skd');for(let i=0;i<20&&!(yield* bAct(b,'skd',3.2));i++)yield* wait(1)}if(h.d.w){yield* bGo(b,'skw');yield* bAct(b,'skw',3.2)}const k='skr:'+h.d.k+h.d.s;yield* bGo(b,k);yield* bAct(b,k,3.3)}
/* 道具を当て続ける。lim 秒で切り上げる */
function* hold_(b,x,y,z,done,lim){aimAt(b,x,y,z);b.w.yaw=b.yaw-PI;b.use=true;let t=0;while(t<lim&&!done()){aimAt(b,x,y,z);t+=yield}b.use=false;b.aim=false}
function* botR2(b,t){const k=t.k;
 if(k.startsWith('snow_')){const a=SNA.find(q=>q.k===k.slice(5));const bl=S.items.blower0&&!S.items.blower0.by;if(!(yield* bFetch(b,bl?'blower':'shovel')))return true;let n=0;while(n++<44){const c=snTo(a,b.w);if(!c||n%6===0&&hotTask(b))break;const y=FYat(c[0],c[1],.3);b.ct=0;if(Math.hypot(c[0]-b.w.x,c[1]-b.w.z)>1.75){const p=aroundOf(c[0],c[1],y,1.25,b.w);if(!(yield* walk(b.w,p[0],p[1],y,BSP)))break;bSync(b)}const s0=S.snw[a.k];let w=0;const i=snCell(a,c[0],c[1]);yield* hold_(b,c[0],y,c[1],()=>S.snw[a.k][i]==='0',2.4)}yield* bStash(b);return true}
 if(k==='spad'){let n=0;while(S.spa.dirt.length&&n++<9){if(hotTask(b))break;const h=heldOf(b)?.t,d=S.spa.dirt.find(d=>DTK[d.k].t===h)||S.spa.dirt[0];const tl=DTK[d.k].t;if(h!==tl&&!(yield* (tl==='mop'&&!S.items.mop4.by?(function*(){yield* bStash(b);yield* bGo(b,'item:mop4');return yield* bAct(b,'item:mop4',3.2)})():bFetch(b,tl))))break;const p=d.k==='leaf'?dirtSt(d):aroundOf(d.x,d.z,FA,.95,b.w);b.ct=0;if(!(yield* walk(b.w,p[0],p[1],p[2],BSP)))break;bSync(b);if(d.k==='leaf'&&Math.hypot(d.x-b.x,d.z-b.z)>4.6){d.x+=(b.x-d.x)*.3;d.z+=(b.z-d.z)*.3}yield* hold_(b,d.x,d.k==='leaf'?ONS.w:b.y,d.z,()=>!S.spa.dirt.includes(d),3.5)}yield* bStash(b);return true}
 if(/^(fire|bfuel|sauna)$/.test(k)){if(yield* bFetch(b,k==='bfuel'?'coal':'logs')){yield* bGo(b,t.go);yield* bAct(b,t.go,3.2)}yield* bStash(b);return true}
 if(k==='boil'){const e=S.boil.err;if(e==='press'){yield* bStash(b);yield* bGo(b,'bvalve');for(let i=0;i<9&&S.boil.err==='press';i++){if(!(yield* bAct(b,'bvalve',3)))break;yield* wait(.25)}return true}if(yield* bFetch(b,NEEDB[e])){yield* bGo(b,'bpipe');yield* bAct(b,'bpipe',3.2)}yield* bStash(b);return true}
 if(k.startsWith('sp_')){const q=k.slice(3);yield* bStash(b);yield* bGo(b,'vh:'+q);for(let i=0;i<9&&!spSet(q);i++){if(!(yield* bAct(b,(S.spa.b[q].s<SPB[q].r[0]?'vh:':'vc:')+q,3)))break;yield* wait(.2)}return true}
 if(k==='stow'){for(let i=0;i<2&&S.spa.tow<9;i++){if(!(yield* bFetch(b,'towel')))break;yield* bGo(b,'stow');yield* bAct(b,'stow',3)}yield* bStash(b);return true}
 if(k==='sbin'){yield* bStash(b);yield* bGo(b,'sbin');if(yield* bAct(b,'sbin',3)){yield* bGo(b,'basket');yield* bAct(b,'basket',3.2)}yield* bStash(b);return true}
 if(k==='tub'){if(yield* bFetch(b,'bathadd')){yield* bGo(b,'tub:0');yield* bAct(b,'tub:0',3.3)}yield* bStash(b);return true}
 if(k==='skret'){let n=0;yield* bStash(b);while(S.ski.ret.length&&n++<4){if(hotTask(b))break;b.ct=0;yield* bGo(b,'skret');if(!(yield* bAct(b,'skret',3)))break;yield* botGear(b);if(heldOf(b))break}yield* bStash(b);return true}
 if(k.startsWith('rent')){const g=S.guests[k.slice(4)];if(!g?.rent)return true;if(!g.rent.st){yield* bStash(b);yield* bGo(b,'guest:'+g.id);if(!(yield* bAct(b,'guest:'+g.id,3.2)))return true;yield* wait(.6)}const r=g.rent;if(!r)return true;yield* bStash(b);if(S.ski.n[r.k][r.s]<1){/* 在庫がないときは断る */yield* wait(1);if(S.ski.n[r.k][r.s]<1){say(g,'貸し出し中ですか。残念です……。');g.sat.equip-=.3;g.rent=0;return true}}const s='skr:'+r.k+r.s;yield* bGo(b,s);if(!(yield* bAct(b,s,3.3)))return true;if(r.b){yield* bGo(b,'skb:'+r.s);yield* bAct(b,'skb:'+r.s,3.3)}if(r.h){yield* bGo(b,'skh');yield* bAct(b,'skh',3.3)}if(r.g){yield* bGo(b,'skg');yield* bAct(b,'skg',3.3)}yield* bGo(b,'guest:'+g.id);yield* bAct(b,'guest:'+g.id,3.3);yield* wait(.4);if(heldOf(b))yield* bStash(b);return true}
 return false}
{const f=botNew;botNew=function*(b,t){if(yield* botR2(b,t))return true;return yield* f(b,t)}}

/* ---------- 毎回の進行と見た目へつなぐ ---------- */
{const f=dayTick3;dayTick3=function(dt){f(dt);resTick(dt)}}
{const f=workView;workView=function(dt){f(dt);resView(dt)}}
/* 雪の上は客も歩きにくい。初めて積もった雪を踏んだ客は、少し機嫌を損ねる */
{const f=stepY;stepY=function(g,dt){if((g.y||0)<1&&g.sp>.2&&g.ph&&snowAt(g.x,g.z,g.y)>0){g.x-=Math.sin(g.yaw)*g.sp*dt*.36;g.z-=Math.cos(g.yaw)*g.sp*dt*.36;if(!g.snm){g.snm=1;g.sat.serve-=.2;if(CHANCE(.5))say(g,PICK(['雪が深くて歩きにくいですね……。','靴に雪が入ってしまいました。']))}}return f(g,dt)}}

/* ---------- 設備 ---------- */
SHOP.push({k:'skiq',g:'スキー',n:'高品質スキー板',c:[220,440,780],d:'貸し出し料金が上がり、手入れも減る',l:['8%増し','16%増し','24%増し']},{k:'skin',g:'スキー',n:'レンタル用品の追加',c:[200,380,680],d:'貸し出せる板とブーツが増える',l:['板とボードを1組ずつ','ブーツも1足ずつ','さらに1組ずつ']},{k:'skid',g:'スキー',n:'大型乾燥機',c:[160,320,560],d:'ブーツが早く乾く',l:['12秒','8秒','5秒']},
 {k:'spaf',g:'温泉',n:'ろ過装置',c:[220,440,760],d:'床や湯が汚れにくくなる',l:['2割減','4割減','6割減']},{k:'spat',g:'温泉',n:'自動温度調整',c:[240,480,860],d:'湯加減が乱れにくくなる',l:['半分近くに減る','7割減る','乱れなくなる']},{k:'sauna',g:'温泉',n:'高性能サウナ',c:[180,360,640],d:'薪が長持ちする',l:['1.2倍','1.6倍','2.2倍']},{k:'spaw',g:'温泉',n:'高級タオルと浴室照明',c:[180,360,640],d:'利用料と満足度が上がる',l:['利用料 +$2','利用料 +$4','利用料 +$6']},
 {k:'boiler',g:'暖房と除雪',n:'高性能ボイラー',c:[280,560,980],d:'石炭が長持ちし、故障しにくい',l:['1.2倍','1.6倍','2.2倍']},{k:'insul',g:'暖房と除雪',n:'断熱窓',c:[200,400,720],d:'暖房が止まっても冷えにくい',l:['1.3倍','1.7倍','2.4倍']},{k:'hearth',g:'暖房と除雪',n:'大型暖炉',c:[180,360,640],d:'薪が長持ちし、炎も大きくなる',l:['1.2倍','1.6倍','2倍']},{k:'blow',g:'暖房と除雪',n:'小型除雪機',c:[260,480,820],d:'玄関の脇に置かれる。雪を広くまとめて飛ばせる',l:['除雪機を導入','幅が広がる','さらに広がる']});
{const O=['客室','フロント','厨房','スキー','温泉','暖房と除雪','清掃','ホテル全体','除霊'];SHOP.sort((a,b)=>O.indexOf(a.g)-O.indexOf(b.g))}
{const f=buy;buy=function(a,k){const c0=k==='skin'?skiCap():null,r=f(a,k);if(r&&c0){const c1=skiCap();for(const q in c1)c1[q].forEach((v,i)=>S.ski.n[q][i]+=v-c0[q][i])}return r}}
{const f=upgView;upgView=function(){f();const ch=k=>{const c=UL['3'+k]!==UP(k)&&UP(k)>0;UL['3'+k]=UP(k);return c};const led=(k,o,x,y,z,n,c=0x7dff9a)=>{if(!o)return;clrU(k);addU(k,o,mb('Up_'+k,b=>{b.box('satin',0x24262a,[.05+.05*3,.07,.03],[x,y,z],{ch:.006});for(let i=0;i<n;i++)b.box('gloss',c,[.03,.03,.008],[x-.05+i*.05,y,z+.018],{ch:0})}))};
 if(ch('skid'))led('skid',N('Lodge_Dryer'),-.42,.46,.262,UP('skid'),0xffa04a);if(ch('sauna'))led('sauna',N('Sauna_Stove'),0,.42,.262,UP('sauna'),0xffa04a);if(ch('spat')){clrU('spat');for(const k in R2.sp){const o=N('Spa_Valve_'+k);addU('spat',o,mb('Up_spat',b=>{b.box('satin',0x24262a,[.3,.1,.05],[0,.62,.0],{ch:.008});for(let i=0;i<UP('spat');i++)b.box('gloss',0x7dff9a,[.05,.04,.008],[-.08+i*.08,.62,.028],{ch:0})}))}}
 if(ch('boiler')){clrU('boiler');addU('boiler',zones.Boiler.i,mb('Up_boiler',b=>{const y=FBB.fy;b.box('metal',0xd8b667,[.03,.42,1.1],[-1.33,y+3.35,-15.5],{ch:.008});for(let i=0;i<UP('boiler');i++)b.box('gloss',0x7dff9a,[.02,.12,.16],[-1.352,y+3.35,-15.8+i*.3],{ch:.004})}))}
 if(ch('hearth')){clrU('hearth');addU('hearth',zones.Lobby.i,mb('Up_hearth',b=>{const l=UP('hearth');for(const s of[-1,1]){b.cyl('metal',0xd8b667,.03,.045,.5+.08*l,[s*1.02,FA+.4+.04*l,-16.5],{seg:12}).sph('metal',0xe0bd5a,.06,[s*1.02,FA+.7+.08*l,-16.5],[1,1,1],10,8)}if(l>1)b.box('metal',0xd8b667,[2.0,.03,.03],[0,FA+.62,-16.5],{ch:.006});if(l>2)b.box('metal',0xd8b667,[2.0,.03,.03],[0,FA+.46,-16.5],{ch:.006})}))}
 if(ch('skiq')){clrU('skiq');addU('skiq',zones.Lodge.i,mb('Up_skiq',b=>{for(const [x0,x1] of[[10.62,12.06],[14.86,16.24]])b.box('metal',0xd8b667,[x1-x0,.02+.01*UP('skiq'),.02],[(x0+x1)/2,FA+1.21,-41.64],{ch:.004})}))}
 if(ch('spaw')){clrU('spaw');addU('spaw',N('SpaHall_TowelShelf'),mb('Up_spaw',b=>{for(let r=0;r<UP('spaw');r++)b.box('metal',0xd8b667,[1.38,.018,.016],[0,.262+r*.48,.205],{ch:.004})}))}}}

/* ---------- パソコンの「施設と予報」 ---------- */
function drawFac(L){const nx=S.evN?.d===S.day+1?S.evN.e:[],bx=(t,b)=>{const d=el('div');d.append(el('b','',t),document.createTextNode('\n'+b));return d},w=el('div','fw'),en=a=>a.filter(k=>k!=='lost').map(k=>'・'+EVT[k][0]+'　'+EVT[k][1]).join('\n')||'・特別な予定はありません';
 w.append(bx(`今日　DAY ${S.day}　${wxName(wxKey())}`,en(S.evts)),bx(`明日の予報　${wxOf(S.day+1,nx)}`,en(nx)));const F_=Object.keys(FACS).map(k=>{const on=facOn(k),e=el('div','fc'),b=el('button','',on?'営業中':'休業中');b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',FACS[k][0]+(on?'を休業する':'の営業を始める'));b.onclick=()=>{isHost()?facSet(k):NET.send(['fac',k]);sfx('switch');setTimeout(()=>drawShop(1),isHost()?0:300)};e.append(el('b','',(on?'● ':'○ ')+FACS[k][0]),el('span','',FACS[k][1]),b);return e});
 const P=S.spa,bh=el('div','fb');for(const k in BATHK){const b=el('button','',`${BATHK[k].n}　$${BATHK[k].c}`);b.disabled=!facOn('spa')||!!P.kind||S.money<BATHK[k].c;b.onclick=()=>{isHost()?bathSet(k):NET.send(['bath',k]);sfx('switch');setTimeout(()=>drawShop(1),isHost()?0:300)};bh.append(b)}
 const st=`宿泊と朝食はいつも営業します。施設を開けるほど客と売上が増え、仕事も増えます。\n暖炉の薪 ${pct(S.fire)}　ボイラー ${boilOk()?'正常':'停止'}（石炭 ${pct(S.boil.f)}）　貸し出しタオル ${P.tow}枚　返却待ちの用品 ${S.ski.ret.length}`;const p=el('p','',st);p.style.whiteSpace='pre-line';
 L.replaceChildren(w,el('h3','grp','営業する施設'),...F_,el('h3','grp','今日の特別な湯'+(P.kind?`　${BATHK[P.kind].n}${P.on?'（用意済み）':'（まだ湯に入れていない）'}`:'　ひとつ選べる（受付に届く）')),bh,el('h3','grp','設備の様子'),p)}

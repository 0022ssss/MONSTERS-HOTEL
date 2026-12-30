/* ============================================================
   17e FIGHT — 戦いの流れと痛手(ランク1〜4と同じ)
   前兆(11〜15秒。道具を向ければ、出る前に祓える) → 出現 → 予兆(目が赤く光る) → 攻撃 → 空振りの隙
   予兆のあいだに吸い始めると返し技。体力は日数と人数で増え、減ると怒って手ごわくなる
   ============================================================ */
/* s 攻め方 d 痛手 rd 怒ったとき see 気づく距離 v 突進の速さ t 突進の秒 w 予兆の秒 */
const FG5={mummy:{s:'dash',d:20,rd:26,see:4.4,v:5.2,t:.62,w:.95},sandman:{s:'dash',d:21,rd:26,see:4.4,v:5,t:.5,w:.8,r:.95},scarab:{s:'dash',d:11,rd:15,see:3,v:5,t:.5,w:.75},guardian:{s:'slam',d:26,rd:28,see:0,w:.95,r:1.9},genie:{s:'shot',d:17,rd:17,see:5.5,w:.75},carpet:{s:'dash',d:18,rd:23,see:4.4,v:6.2,t:.62,w:.95},cobra:{s:'dash',d:20,rd:26,see:3.6,v:7,t:.36,w:.8},mirage:{s:'dash',d:20,rd:28,see:6,v:6.2,t:.62,w:.95},oasis:{s:'wave',d:18,rd:24,see:4.4,w:.95},ghost:{s:'grab',d:19,rd:25,see:0,w:1},slime:{s:'slime',d:21,rd:21,see:0,v:5,t:.5,w:.8}};
const foe5=(m,r)=>{let b=null,bd=r;for(const a of actors){if(a.down>T||a.veh||Math.abs(a.y-m.y)>2.2)continue;const d=Math.hypot(a.x-m.x,a.z-m.z);if(d<bd&&!wallBetween(a,m)){bd=d;b=a}}return b};
const canFight=m=>!(m.inv&&!(m.lit>0))&&!m.gst&&!(m.hard>0)&&!/^(jar|charm|stag|wrap|stun)$/.test(m.st)&&!(m.k==='guardian'&&m.st!=='loose')&&!(m.k==='mirage'&&!m.shown);
/* 攻撃の構えに入る。すぐには当たらない */
function strike(a,m){if(m.cs||(m.fc||0)>0||!a||a.down>T)return;const F=FG5[m.k];if(!F)return;m.cs='tell';m.sp5=m.k==='slime'&&!m.mini&&Math.hypot(a.x-m.x,a.z-m.z)>1.9?1:0;m.ct=(m.rg?F.w*.74:F.w)*1.35;m.tp=a.id;m.att=0;m.rt=null;fx('mtell',[m.x,mMid(m),m.z],m.k)}
FXP.mtell=(p,k)=>{if(!AC)return;/^(slime|sandman|guardian)$/.test(k)?sfx('growl',p):sfx('inhale',p)};
const mvBy=(m,dx,dz)=>{const y=MON[m.k].fly?FLOORS[floorOf(m.y)].fy:m.y,ok=(x,z)=>!nBlock(x,z,y,.25)&&(MON[m.k].fly||m.k==='oasis'||Math.abs(gndY(x,z,m.y+.3)-m.y)<.5);if(ok(m.x+dx,m.z+dz)){m.x+=dx;m.z+=dz}else if(ok(m.x+dx,m.z))m.x+=dx;else if(ok(m.x,m.z+dz))m.z+=dz;if(!MON[m.k].fly&&m.k!=='oasis')m.y=gndY(m.x,m.z,m.y+.3)};
const face5=(m,x,z,dt,k=9)=>{const d=Math.atan2(x-m.x,z-m.z)-m.ry;m.ry+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*k)};
/* true:この1歩は戦いの動きだけ */
function fightTick(m,dt,pulled){const F=FG5[m.k],k=m.k;m.age=(m.age||0)+dt;if(!F)return false;m.fc=(m.fc??RR(2,4))-dt;
 if(!m.rg&&!m.mini&&canFight(m)&&(m.hp<.35||m.age>(S.day===1?999:130-45*LK5()))){m.rg=1;m.fc=Math.min(m.fc,1.2);fx('mrage',[m.x,mMid(m),m.z])}
 /* 朝になると、相手がいなければ薄れて消える */if(h36()>30.2&&m.age>30&&!pulled&&!m.gst&&k!=='mirage'&&!foe5(m,5)){if((m.fade=(m.fade||0)+dt)>3){if(m.lamp)delItem(m.lamp);delete S.mon[m.id];return true}}else m.fade=0;
 if(/^(mummy|carpet|sandman)$/.test(k)&&T-(m.pt||-9)>1&&m.hp<1&&!foe5(m,6))m.hp=Math.min(1,m.hp+dt*.25/m.mx);
 if(m.stun>0){m.cs=0;return false}
 if(m.cs&&!canFight(m)&&k!=='guardian'){m.cs=0;return false}
 if(k==='guardian'&&m.cs==='tell'&&m.st!=='loose'&&m.seen){m.cs=0;m.fc=1.5;return false}
 const a=m.tp&&actorOf(m.tp),dm=m.mini?F.d*.52:m.rg?F.rd:F.d;
 if(m.cs==='tell'){m.ct-=dt;if(a){m.ax=a.x;m.az=a.z;face5(m,a.x,a.z,dt);if(k==='ghost')flyTo(m,a.x,a.y+.1,a.z,dt,m.look?.4:1.1)}
  if(m.ct<=0){m.att=T;m.fc=m.rg?RR(1.4,2.2):RR(2.4,3.6);const dx=(m.ax??m.x)-m.x,dz=(m.az??m.z)-m.z,D=Math.hypot(dx,dz)||1,near=a&&!(a.down>T)&&Math.abs(a.y-m.y)<2.4;m.cs=0;
   if(F.s==='dash'||F.s==='slime'&&!m.sp5){m.cs='dash';m.ct=F.t;m.vx=dx/D;m.vz=dz/D;m.hitOk=0;fx('mdash',[m.x,mMid(m),m.z],k)}
   else if(F.s==='slime'){m.fc=m.rg?2.6:3.8;if(a)for(let i=0;i<(m.rg?3:1);i++)shoot5(m,a.x+(i?RR(-1,1):0),a.z+(i?RR(-1,1):0),a.y,.95,15,.62,1)}
   else if(F.s==='shot'){m.fc=m.rg?RR(2.4,3.2):RR(3.2,4.6);if(near)for(const q of m.rg?[0,.32,-.32]:[0]){const an=Math.atan2(dx,dz)+q;shoot5(m,m.x+Math.sin(an)*D,m.z+Math.cos(an)*D,a.y,clamp(D/7.2,.3,.9),dm,.5,0)}}
   else if(F.s==='wave'){if(near)shoot5(m,a.x,a.z,a.y,.95,dm,.75,2);m.cs='tired';m.ct=1.9}
   else if(F.s==='slam'){fx('stomp',[m.x,m.y,m.z]);if(near&&D<F.r)hurt(a,dm,m,dx*2,dz*2);else{m.cs='tired';m.ct=2.2}}
   else{/* grab:近ければつかみ、すぐ別の場所へ消える */m.fc=m.rg?RR(3.6,5):RR(5,7);if(near&&D<1.9)hurt(a,dm,m,dx*2,dz*2);fx('poof',[m.x,m.y+1,m.z]);const p=freeAround(m,5);if(p){m.x=p.x;m.z=p.z;m.y=p.y+(MON[k].fly?.25:0)}}}
  return true}
 if(m.cs==='dash'){m.ct-=dt;const v=F.v*(m.rg?1.19:1);mvBy(m,m.vx*v*dt,m.vz*v*dt);m.ry=Math.atan2(m.vx,m.vz);for(const q of actors)if(!(q.down>T)&&Math.abs(q.y-m.y)<2&&Math.hypot(q.x-m.x,q.z-m.z)<(m.mini?.55:F.r||.85)&&hurt(q,dm,m,m.vx*3,m.vz*3))m.hitOk=1;if(m.ct<=0){if(m.hitOk)m.cs=0;else{m.cs='tired';m.ct=F.s==='slime'?1.1:2.2}}return true}
 if(m.cs==='tired'){m.ct-=dt;if(m.ct<=0){m.cs=0;m.fc=m.rg?RR(1.4,2.2):RR(2.2,3.2)}return true}
 /* 吸われているあいだも、すきを見て反撃する */if(m.fc<=0&&F.see&&canFight(m)){const r=pulled||T-(m.pt||-9)<7||m.lit>0?5.5:F.see,f=foe5(m,r);if(f){strike(f,m);return true}}
 return false}
FXP.mrage=p=>{sfx('shriek',p);burst(p,0xff4a30,16)};FXP.mdash=(p,k)=>{if(AC)k==='cobra'?nzz(0,.3,.2,'highpass',3200,5200,.8,.02):k==='slime'?sfx('blob',p):swish(.35,.2,700,1900)};
/* ---------- 投げつけてくる物。落ちる所が床に光る ---------- */
const SHOT5=[],SHV=[];function shoot5(m,x,z,y,t,n,r,ac){SHOT5.push({x,z,y,t,n,r,ac,m:m.id});fx('shot5',[m.x,mMid(m),m.z],[R2(x),R2(z),R2(t),ac,+y.toFixed(2),r].join('|'))}
function shot5Tick(dt){for(let i=SHOT5.length-1;i>=0;i--){const s=SHOT5[i];if((s.t-=dt)>0)continue;SHOT5.splice(i,1);fx(s.ac?'splash':'clang',[s.x,s.y+.3,s.z]);if(s.ac===1&&zoneOf(qV(s.x,s.y+1,s.z))&&Object.keys(S.stains).length<60)mkStain('water',s.x,s.z,s.y,{k:1.1,r:-1});const m=S.mon[s.m];for(const a of actors)if(Math.abs(a.y-s.y)<1&&Math.hypot(a.x-s.x,a.z-s.z)<s.r)hurt(a,s.n,m||null,(a.x-(m?.x??s.x))*.6,(a.z-(m?.z??s.z))*.6)}}
const warnR=new THREE.RingGeometry(.42,.5,28).rotateX(-PI/2),warnD=new THREE.CircleGeometry(.48,24).rotateX(-PI/2),flat5=(c,o)=>new THREE.MeshBasicMaterial({name:'FX_Warn',color:c,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-30});
FXP.shot5=(p,a)=>{const [x,z,t,ac,y,r]=a.split('|').map(Number),o=ac?new THREE.Mesh(new THREE.SphereGeometry(.13,12,9),new THREE.MeshStandardMaterial({name:'FX_Shot',color:ac===2?0x7ad0ea:0x5fae2a,emissive:ac===2?0x1a5a7a:0x2a6a10,roughness:.1})):mbs('potx',b=>b.lathe('satin',0xb8743a,[[0,0],[.06,0],[.1,.08],[.07,.16],[.05,.19],[.06,.21]],[0,-.1,0],12)),w=new THREE.Mesh(warnR,flat5(ac?0xb8ff5a:0xff5a3a,.85)),f=new THREE.Mesh(warnD,flat5(ac?0x7ac83a:0xff3a20,.28));for(const q of[o,w,f])q.raycast=()=>{};w.position.set(x,y+.035,z);f.position.set(x,y+.03,z);w.scale.setScalar(r/.5);GV.add(o,w,f);SHV.push({o,w,f,p,x,z,y,t:0,m:t,r:r/.5,ac});if(AC)swish(.3,.2,600,1500)};
function shot5View(dt){for(let i=SHV.length-1;i>=0;i--){const s=SHV[i];s.t+=dt;const k=Math.min(1,s.t/s.m);s.o.position.set(lerp(s.p[0],s.x,k),lerp(s.p[1],s.y+.3,k)+Math.sin(k*PI)*(s.ac?1.1:.35),lerp(s.p[2],s.z,k));s.o.rotation.set(s.t*13,s.t*9,0);s.f.scale.setScalar(Math.max(.01,k*s.r));if(k>=1){burst([s.x,s.y+.25,s.z],s.ac?0x9ae05a:0xd8b88a,12);GV.remove(s.o,s.w,s.f);s.w.material.dispose();s.f.material.dispose();SHV.splice(i,1)}}}
/* ---------- 痛手 ---------- 続けては当たらない。離れて3.5秒たつと、すぐ治っていく */
hurt=function(a,n,m,kx=0,kz=0){if(a.down>T||(a.inv||0)>T)return false;a.inv=T+2;a.hT=T;const s=anyT(a,'seal');if(s){s.d={...s.d,n:(s.d.n??3)-1};if(s.d.n<=0)delItem(s.id);touchI();fx('seal',[a.x,a.y+1.2,a.z]);say(a,'お札が身代わりになった！');return false}
 a.hp=Math.max(0,(a.hp??100)-n*(.45+.33*LK5())*[1,.85,.7,.55][Math.min(3,UP('gear'))]*(a.kind==='bot'?.6:1));a.sk=null;const dn=a.hp<=0;fx('hurt',[a.x,a.y+1.2,a.z],[a.id,R2(kx),R2(kz),Math.round(a.hp),m?.k||''].join('|'));
 if(dn){a.hp=45;a.down=T+6;a.inv=T+9;for(let i=0;i<2&&a.held;i++)freeHand(a,heldOf(a));if(a.cart!=null)cartKey(a,'off');if(a.veh)vehAct(a,'v:off');earn(-10,'治療費');if(m?.mx){m.hp=Math.min(1,m.hp+.2);m.cs=0;m.fc=4}rateUp('safe',-.05);note((a===ME&&NET.role==='solo'?'気を失った':a.name+'が気を失った')+'……（治療費 -$10）','bad')}return true};
/* 装置と霊灯の熱(続けて約6.5秒で止まり、2.3秒休む) */
function heatTick(dt){for(const a of actors){const t=heldOf(a)?.t,on=a.use&&/^(device|lamp)$/.test(t||'')&&!(a.oh>T);if(a.use&&!a.uP)a.press=T;a.uP=a.use;a.heat=clamp((a.heat||0)+(on?dt/(t==='lamp'?6+1.3*UP('lamp'):6.5):-dt/1.6));if(a.heat>=1&&!(a.oh>T)){a.oh=T+2.3;a.sk=null;fx('mheat',[a.x,a.y+1.3,a.z])}
  if((a.hp??100)<100&&T-(a.hT??-9)>3.5&&!(a.down>T))a.hp=Math.min(100,(a.hp??100)+dt*8)}}
FXP.mheat=p=>{sfx('steam',p);puff(p,0xf4f0e8,8,1)};
/* ---------- 前兆を祓う ---------- */
function omenHit(a,dt){for(const id in S.mon){const m=S.mon[id];if(m.st!=='omen'||Math.hypot(m.x-a.x,m.z-a.z)>4.4||Math.abs(m.y-a.y)>2.4||wallBetween(a,m))continue;m.op=(m.op||0)+dt/1.7;m.pt=T;m.by=a.id;a.skk=.5;if(m.op>=1){delete S.mon[id];S.stat.mon++;S.dex[m.k]=S.dex[m.k]||1;earn(12,'除霊',[m.x,m.y+1.2,m.z]);rateUp('safe',.06);fx('soul5',[m.x,m.y+1,m.z],MON[m.k].c);note('前兆のうちに祓いました（'+MON[m.k].n+'）','good')}return true}return false}
function omenTick5(m,dt){m.ot-=dt;if((m.os=(m.os||0)-dt)<=0){m.os=RR(2.2,3.6);fx('omen5',[m.x,m.y+1,m.z],m.k)}if(m.ot<=0){m.st='idle';m.t=0;m.age=0;m.cd=Math.max(m.cd||0,1.5);m.fc=RR(2,4);fx('mshow',[m.x,mMid(m),m.z],m.k)}}
FXP.omen5=(p,k)=>{const L={mummy:['cloth','moan'],genie:['whisper','knock'],sandman:['whisper','creak'],scarab:['step','creak'],guardian:['thump','creak'],carpet:['cloth','whisper'],cobra:['whisper','creak'],oasis:['splash_','water'],ghost:['whisper','moan'],slime:['blob','water']}[k]||['whisper'];sfx(rnd1(L),p);if(Math.hypot(p[0]-_p.x,p[2]-_p.z)<16)puff(p,0x3a2a4a,7,1.5)};
FXP.mshow=(p,k)=>{sfx('shriek',p);puff(p,0x2a2036,12,1.8);gToast(MON[k].n+'が現れました！','bad')};FXP.soul5=(p,c)=>{sfx('rest',p);burst(p,0xffffff,24);burst(p,+c||0xffe9b0,20)};
/* ---------- 塩 ---------- */
function saltHit(a){const [s,c]=fwd(a);for(const id in S.mon){const m=S.mon[id];if(m.k!=='slime'||m.st==='cap'||m.st==='omen')continue;const dx=m.x-a.x,dz=m.z-a.z,d=Math.hypot(dx,dz);if(d>2.9||Math.abs(m.y-a.y)>1.6||(dx*s+dz*c)/Math.max(d,.1)<.8||wallBetween(a,m))continue;const cr=m.cs==='tell'||m.cs==='tired';m.hp-=(cr?2:1)/m.mx;m.by=a.id;m.lit=.3;if(cr){m.stun=.9;m.cs=0}fx('blob5',[m.x,m.y+.3,m.z]);if(m.hp<=.01)banish5(m,a);return true}return false}
FXP.blob5=p=>{sfx('blob',p);burst(p,0x7dff5a,14)};
function banish5(m,a){const M_=MON[m.k];delete S.mon[m.id];fx('soul5',[m.x,m.y+.5,m.z],M_.c);if(!m.mini&&S.day>1){for(const s of[-1,1]){const q=mkMon2(m.k,{x:m.x+s*.35,y:m.y,z:m.z},{mini:1,fc:1.4});q.mx=1}note('分裂しました！','bad');return}const v=m.mini?10:tip5(m);S.dex[m.k]=(S.dex[m.k]||0)+1;S.stat.mon++;earn(v,'除霊',[m.x,m.y+1,m.z]);rateUp('safe',m.mini?.03:.06);calm5(m);if(!m.mini||!Object.values(S.mon).some(q=>q.k===m.k))fx('done',0,M_.n+'を祓いました +'+fmt(v))}
const tip5=m=>Math.round(MON[m.k].v*(1+.1*S.day))+(m.rg?10:0),calm5=m=>{for(const g of Object.values(S.guests))if(Math.abs(g.y-m.y)<2.4&&Math.hypot(g.x-m.x,g.z-m.z)<9){g.fear=Math.max(0,(g.fear||0)-18);satUp(g,2,'safe')}};
/* ---------- 見た目 ---------- 予兆は赤い目の光と、のけぞり。隙はうなだれる */
const EYE5=(()=>{const c=ctex(64,(g,s)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,90,60,.9)');r.addColorStop(1,'rgba(255,20,0,0)');g.fillStyle=r;g.fillRect(0,0,s,s)});return new THREE.SpriteMaterial({name:'FX_Tell',map:c,color:0xff5a40,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending})})();const EYV={};
function fight5View(dt){shot5View(dt);for(const id in MV){const m=S.mon[id],v=MV[id];if(!m)continue;const tell=m.cs==='tell'&&m.st!=='cap'&&v.g.visible,h=MON[m.k].h*(m.mini?.62:1);v.lean=lerp(v.lean||0,tell?-.24:m.cs==='dash'?.38:m.cs==='tired'?.3:0,1-Math.exp(-dt*10));if(Math.abs(v.lean)>.004&&m.k!=='carpet')v.g.rotation.x+=v.lean;if(tell){v.g.position.x+=(Math.random()-.5)*.025;v.g.position.z+=(Math.random()-.5)*.025}let e=EYV[id];if((tell||m.rg&&m.st!=='cap'&&m.cs!=='tired')&&v.g.visible){if(!e){e=EYV[id]=new THREE.Group();for(const s of[-1,1]){const q=new THREE.Sprite(EYE5);q.position.x=s*.075;q.raycast=()=>{};e.add(q)}GV.add(e)}e.visible=true;const f=.17+(m.k==='carpet'?.9:m.k==='scarab'?.1:0),y=m.k==='carpet'?.16:h*(m.k==='slime'?.62:.9);e.position.set(v.x+Math.sin(v.r)*f,v.g.position.y+y,v.z+Math.cos(v.r)*f);e.rotation.y=v.r;const z=tell?.2+.07*Math.sin(T*22):.11;for(const q of e.children)q.scale.setScalar(z)}else if(e)e.visible=false}for(const id in EYV)if(!S.mon[id]){GV.remove(EYV[id]);delete EYV[id]}
 dread5(dt)}
/* 自分が襲われたとき:のけぞり、赤い縁、鼓動、目の前に飛び出す影 */
let jump5=true;try{jump5=localStorage.getItem('mi_jump')!=='0'}catch(e){}
const kb5={x:0,z:0};let rush5=null,rush5T=0,heart5=0,drd5=0;const RC5={};
FXP.hurt=(p,t)=>{const [id,x,z,hp,k]=t.split('|');if(AC)thud(.5);burst(p,0xff6040,10);if(id!==ME.id){if(AC)voice(210,130,.3,.12,FMT[0]);return}hurtV=1;shakeC=.5;const l=Math.hypot(+x,+z);if(l>.05){kb5.x=x/l*3.4;kb5.z=z/l*3.4}if(jump5&&MB[k]&&(/^(mummy|ghost|cobra|mirage|guardian|genie|pharaoh)$/.test(k)||+hp<=0)){sfx('sting');if(rush5)VM.remove(rush5);rush5=RC5[k]??=(()=>{const g=new THREE.Group(),q=MB[k](),J=q.userData.J||{};for(const s of[-1,1])if(J['a'+s])J['a'+s].rotation.set(-1.7,0,s*.3);g.add(q);g.traverse(m=>{m.layers.set(6);m.frustumCulled=false;m.castShadow=false});g.userData.h=MON[k].h;return g})();VM.add(rush5);rush5T=.62}else sfx('shriek')};
const dreadOf=()=>{let d=0;for(const id in S.mon){const m=S.mon[id];if(m.st==='cap')continue;const q=Math.hypot(m.x-_p.x,m.z-_p.z)+Math.max(0,Math.abs(m.y+1-(_p.y-.4))-1.7)*4;d=Math.max(d,m.st==='omen'?clamp(1-q/6)*.4:clamp(1-q/8)*(m.rg?1.15:1)*(m.inv&&!(m.lit>0)?.6:1))}return clamp(d)};
function dread5(dt){drd5=lerp(drd5,dreadOf(),1-Math.exp(-dt*2.2));const dn=ME.down>T;if((kb5.x||kb5.z)&&!ME.veh){const x=pl.x+kb5.x*dt,z=pl.z+kb5.z*dt;if(!nBlock(x,pl.z,pl.y,R))pl.x=x;if(!nBlock(pl.x,z,pl.y,R))pl.z=z;kb5.x*=Math.exp(-dt*7);kb5.z*=Math.exp(-dt*7);if(Math.hypot(kb5.x,kb5.z)<.1)kb5.x=kb5.z=0}
 $('vig').style.opacity=clamp(drd5*.75+(dn?1:0)).toFixed(2);if(drd5>.32&&(heart5-=dt)<=0){heart5=lerp(1.15,.5,drd5);sfx('heart')}
 if(rush5){rush5T-=dt;const q=1-clamp(rush5T/.62),h=rush5.userData.h,sc=lerp(1,1.75,q*q)*1.7/Math.max(1,h);rush5.scale.setScalar(sc);rush5.position.set((Math.random()-.5)*.03,-h*.9*sc+(Math.random()-.5)*.03,lerp(-1.6,-.66,Math.min(1,q*2.2)));rush5.rotation.set(0,0,Math.sin(T*50)*.05);if(rush5T<=0){VM.remove(rush5);rush5=null}}
 const ht=ME.heat||0,hp=ME.hp??100;$('hp').classList.toggle('on',hp<99.5);$('hpF').style.width=hp+'%';$('heat').classList.toggle('on',ht>.04);$('heat').classList.toggle('hot',ME.oh>T||ht>.8);$('heatF').style.width=ht*100+'%'}
/* 気を失うと、床に倒れた目線になる */const downCam=()=>{if(!(ME.down>T))return;const k=clamp((ME.down-T)/6),e=Math.min(1,(1-k)*6)*Math.min(1,k*6);cam.position.y-=1.05*e;cam.rotation.z+=.5*e};
{const c=$('jumpC');if(c){c.checked=jump5;c.onchange=()=>{jump5=c.checked;try{localStorage.setItem('mi_jump',jump5?'1':'0')}catch(e){}}}}

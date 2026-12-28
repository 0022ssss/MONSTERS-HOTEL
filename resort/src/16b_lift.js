/* ============================================================
   16b LIFT — 客・BOT・プレイヤーがエレベーターに乗る
   ホストが LF を進め、かごの中の全員を一緒に動かす
   ============================================================ */
const LSLOT=[[SHX-.55,-6.7],[SHX+.5,-6.7],[SHX-.55,-7.55],[SHX+.5,-7.55]],LWAIT=[[SHX-.55,-9.5],[SHX+.6,-9.5],[SHX-1.05,-10.1],[SHX+1.1,-10.1],[SHX,-10.2]];
const riders=()=>[...Object.values(S.guests).filter(g=>g.lv),...actors.filter(a=>a.w?.lv).map(a=>a.w)];
const liftOK=()=>S.power&&!LF.lock&&!LF.err&&!S.lift?.hold;
const liftPeople=()=>[...Object.values(S.guests).filter(g=>!g.hid),...actors];
/* 戸口をふさいでいる人がいれば閉めない */
const doorway=()=>liftPeople().some(p=>Math.abs(p.x-SHX)<.7&&p.z<-8.02&&p.z>-8.95&&Math.abs((p.y||0)-LF.y)<.5);
/* 業務用エレベーター:人・荷物・台車を乗せて動く */
function liftStaff(dt,on){const l=LS_,dy=l.step(dt,{powered:on,blocked:liftPeople().some(p=>Math.abs(p.x-l.x)<.75&&p.z<-8.02&&p.z>-9.0&&Math.abs((p.y||0)-l.s.y)<.5)});if(!dy)return;for(const a of actors)if(a.kind==='local'&&!free&&l.inside(pl.x,pl.z,pl.y-dy)){pl.y+=dy;pl.vy=0;pl.cy=pl.cy==null?null:pl.cy+dy}
 for(const it of Object.values(S.items))if(!it.by&&l.inside(it.x,it.z,it.y-dy))it.y=+(it.y+dy).toFixed(3);for(const c of S.carts)if(l.inside(c.x,c.z,c.y-dy))c.y+=dy}
/* 階の途中の昇降路に取り残された人は、近い階の乗り場へ戻す */
function shaftFix(dt){for(const q of [...Object.values(S.guests).filter(g=>!g.hid),...actors.filter(a=>a.kind==='bot'&&a.w).map(a=>a.w)]){if(inShaft(q)&&!q.lv&&!FYS.some(f=>Math.abs(f-q.y)<.3)){q.shT=(q.shT||0)+dt;if(q.shT>6){q.shT=0;q.x=SHX;q.z=-9.4;q.y=FYS[flr(q.y+1.2)]}}else q.shT=0}}
function liftHost(dt){shaftFix(dt);const gen=S.power||(UP('gen')>1&&S.genT>4);LFT.speed=1.7*[1,1.25,1.5,1.8][UP('elev')];LFT.wait=[4.2,3.8,3.4,3][UP('elev')];
 liftStaff(dt,gen&&power.circuits.lift!==false);const dy=liftStep(dt,{powered:gen&&power.circuits.lift!==false,blocked:doorway()});if(!dy)return;
 for(const g of riders())if(g.lv===2)g.y=LF.y;for(const a of actors)if(a.kind==='local'&&!free&&inCar(pl.x,pl.z,pl.y-dy)){pl.y+=dy;pl.vy=0;pl.cy=pl.cy==null?null:pl.cy+dy}
 for(const it of Object.values(S.items))if(!it.by&&inCar(it.x,it.z,it.y-dy))it.y=+(it.y+dy).toFixed(3);for(const c of S.carts)if(inCar(c.x,c.z,c.y-dy))c.y+=dy}
/* 友達の画面:ホストの値へなめらかに寄せ、乗っている自分も一緒に動く */
const LN={y:null},LNS={y:null};function liftClientS(dt){if(LNS.y==null)return;const L=LS_.s,o=L.y,d=LNS.y-o;let y=Math.abs(d)>1?LNS.y:o+d*Math.min(1,dt*9);if(Math.abs(LNS.y-y)<.002)y=LNS.y;const was=LS_.inside(pl.x,pl.z,pl.y);L.y=y;L.d=lerp(L.d,LNS.d,Math.min(1,dt*10));const dy=y-o;if(dy&&!free&&was){pl.y+=dy;pl.vy=0;if(pl.cy!=null)pl.cy+=dy}}
function liftClient(dt){liftClientS(dt);if(LN.y==null)return;const o=LF.y,d=LN.y-o;const vy=LN.st==='move'?LFT.speed*Math.sign(d):0;let y=Math.abs(d)>1?LN.y:o+d*Math.min(1,dt*9);if(Math.abs(LN.y-y)<.002)y=LN.y;LF.y=y;LF.d=lerp(LF.d,LN.d,Math.min(1,dt*10));const dy=y-o;if(dy&&!free&&inCar(pl.x,pl.z,pl.y)){pl.y+=dy;pl.vy=0;if(pl.cy!=null)pl.cy+=dy}}
const liftState=()=>[+LF.y.toFixed(3),LF.f,LF.st,+LF.d.toFixed(2),LF.dir,LF.calls.slice(1).map(c=>c?1:0).join(''),LF.lock||0,LF.err||'',LF.red||0,LF.manual||0,[+LS_.s.y.toFixed(3),LS_.s.f,LS_.s.st,+LS_.s.d.toFixed(2),LS_.s.dir,LS_.s.calls.map(c=>c?1:0).join('')]];
function liftSet(v){if(!Array.isArray(v))return;const o=LN.st;[LN.y,LF.f,LN.st,LN.d]=v;LF.st=v[2];LF.dir=v[4];LF.calls=[0,...[...v[5]].map(Number)];LF.lock=v[6];LF.err=v[7];LF.red=v[8];LF.manual=v[9];if(v[10]){const q=v[10],L=LS_.s,o2=L.st,f0=LNS.y==null;LNS.y=q[0];LNS.d=q[3];L.f=q[1];L.st=q[2];L.dir=q[4];L.calls=[...q[5]].map(Number);if(f0){L.y=q[0];L.d=q[3]}else if(o2!==L.st)LFfx(L.st==='open'?'ding':L.st==='move'?'start':L.st==='close'?'close':'',LS_)}if(o===undefined){LF.y=v[0];LF.d=v[3]}else if(o!==LF.st){if(LF.st==='open'&&o==='move')LFfx('ding');else if(LF.st==='move')LFfx('start');else if(LF.st==='close')LFfx('close')}}
LFfx=(n,l)=>{if(!n)return;const l_=l||LG_,y=l_.s.y+1.2,p=[l_.x,y,-8.4];sfx({ding:'ding',start:'liftgo',close:'liftdoor',alarm:'ring'}[n]||n,p);if(n==='ding')sfx('liftdoor',p)};
function liftSeen(dt){LV.lit=S.power?1:0;liftView();if(LV.moving!==(LF.st==='move')){LV.moving=LF.st==='move';shadowDirty=true}}
for(const l of LIFTS){const c=l.call.bind(l);l.call=n=>l===LG_&&LF.lock?false:c(n)}
/* 回転扉:押した分だけ回る(宿泊客は横の扉を使う) */
let rvS=0;function autoTick(dt){const on=started&&!free,P=on?actors.filter(p=>(p.y||0)<1&&Math.hypot(p.x,p.z+.1)<2).map(p=>p===ME?pl:p):[];if(on&&pl.y<1)revolvePole(pl,dt);const hit=revolveTick(dt,P);if(hit&&rvS<=0&&Math.abs(REVD.v)>.3){rvS=.9;sfx('revolve',[0,1.4,-.1])}rvS-=dt}

/* 乗る。戻り値 true=目的の階に着いた / false=あきらめて階段へ */
function* ride(g,to,o={}){const f0=flr(g.y)+1;if(f0===to)return true;const st={staff:o.staff,sp:o.sp};
 const used=()=>new Set(riders().filter(q=>q!==g&&q.lv===1).map(q=>q.lw));let w=0;for(let i=0;i<LWAIT.length;i++)if(!used().has(i)){w=i;break}
 g.lw=w;if(!(yield* walk1(g,LWAIT[w][0],LWAIT[w][1],FYS[f0-1],{...st,yaw:0})))return false;if(!liftOK()){return false}
 g.lv=1;let t=0,pressed=-9;const lim=g.lim||24;
 try{while(true){const dt=yield;t+=dt;if(g.panic||!liftOK()||t>lim){return false}const here=LF.f===f0&&Math.abs(LF.y-fyOf(f0))<.02&&(LF.st==='wait'||LF.st==='open')&&LF.d>.9;
   if(!here){if(t-pressed>5){pressed=t;if(LF.st==='move'||LF.f!==f0||LF.st==='idle'||LF.st==='close'){g.arm=T+.5;liftCall(f0);fx('switch',[SHX-.95,g.y+1.1,-8.7])}}continue}
   /* 降りる人が先。定員は4人 */const ins=riders().filter(q=>q.lv>=2),ppl=liftPeople().filter(p=>p!==g&&p.w!==g&&inCar(p.x,p.z,p.y));if(ins.some(q=>q.lt===f0)||ppl.length>=LFT.cap)continue;
   let s=-1;for(let i=0;i<4;i++)if(!ins.some(q=>q.ls===i)&&!ppl.some(p=>Math.hypot(p.x-LSLOT[i][0],p.z-LSLOT[i][1])<.42)){s=i;break}if(s<0)continue;
   if(liftPeople().some(p=>p!==g&&p.w!==g&&Math.abs(p.x-SHX)<.6&&p.z>-9.1&&p.z<-8.0&&Math.abs(p.y-g.y)<.6))continue;
   g.ls=s;g.lt=to;g.lv=3;LF.t=Math.max(LF.t,2.4);const v=o.sp?1.6:1.25;const L0=[g.x,g.z];
   yield* slide_(g,SHX,-8.75,FYS[f0-1],v);yield* slide_(g,SHX,-7.9,null,v);yield* slide_(g,LSLOT[s][0],LSLOT[s][1],null,v);yield* turn(g,PI,.35);g.lv=2;break}
  liftCall(to);fx('switch',[SHX+.9,LF.y+1.2,-8.3]);let q=0;
  while(true){const dt=yield;q+=dt;g.y=LF.y;if(LF.f===to&&Math.abs(LF.y-fyOf(to))<.02&&LF.d>.9&&(LF.st==='wait'||LF.st==='open'))break;if(LF.err){if(LF.d>.9&&!LF.lock)break;continue}if(q>7&&!LF.calls[to]&&LF.st!=='move'){liftCall(to);q=0}
   /* 停電や非常停止で止まったまま、扉だけ手で開いたとき */if(LF.manual&&LF.d>.9)break}
  g.lv=3;const f1=[1,2,3,4].reduce((a,b)=>Math.abs(fyOf(b)-LF.y)<Math.abs(fyOf(a)-LF.y)?b:a);yield* slide_(g,SHX,-7.95,null,1.4);yield* slide_(g,SHX,-9.25,FYS[f1-1],1.4);g.y=FYS[f1-1];return f1===to}
 finally{g.lv=0;g.lt=0;g.ls=null}}
/* 経路探索を使わず、まっすぐ動く(かごの中だけ) */
function* slide_(g,x,z,y,v){let t=0;while(t<4){const dt=yield;t+=dt;const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz);if(d<.05)break;g.yaw=angTo(g.yaw,Math.atan2(dx,dz),dt*8);const s=Math.min(d,v*dt);g.x+=dx/d*s;g.z+=dz/d*s;g.sp=v;g.y=y==null?LF.y:g.z>-8.45?LF.y:y;LF.t=Math.max(LF.t,1.2)}g.sp=0;g.x=x;g.z=z}
/* 階をまたぐ移動では、エレベーターか階段を選ぶ */
const inShaft=g=>g.x>SHX-1.5&&g.x<SHX+1.5&&g.z>-8.62&&g.z<-5.85;
/* かごの中で予定が変わったとき:扉が開くのを待って、乗り場へ出てから歩き出す */
function* leaveCar(g,o){let t=0;g.lv=2;try{while(t<12){const dt=yield;t+=dt;g.y=inCar(g.x,g.z,g.y)?LF.y:g.y;const f=[1,2,3,4].find(n=>Math.abs(fyOf(n)-LF.y)<.03);if(f&&LF.d>.85&&LF.st!=='move')break;if(f&&!LF.lock&&LF.st==='idle')liftCall(f)}const f=flr(g.y+.3)+1;g.lv=3;yield* slide_(g,SHX,-7.95,null,1.6);yield* slide_(g,SHX,-9.3,FYS[f-1],1.6);g.y=FYS[f-1]}finally{g.lv=0}}
function* walk(g,x,z,y,o={}){if(inShaft(g)&&!g.lv)yield* leaveCar(g,o);const a=flr(g.y),b=flr(y||0);if(a!==b&&!o.run&&!g.panic&&!g.flee&&!o.nolift&&a!==4&&b!==4){let use;const q=riders().filter(r=>r.lv===1).length;
  if(o.staff)use=Math.abs(a-b)>1&&q<2&&(LF.st==='idle'||LF.st==='wait')&&(g.x>-4||x>-2)&&CHANCE(.4);
  else if(g.stairs)use=false;else use=g.carry||Math.abs(a-b)>1?q<4:q<3&&CHANCE(.7);
  if(use&&liftOK()){yield* ride(g,b+1,o);if(g.panic&&!o.staff)return false}}
 return yield* walk1(g,x,z,y,o)}

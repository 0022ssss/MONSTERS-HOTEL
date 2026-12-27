/* ============================================================
   16b LIFT — 客・BOT・プレイヤーがエレベーターに乗る
   ホストが LF を進め、かごの中の全員を一緒に動かす
   ============================================================ */
const LSLOT=[[8.1,-6.75],[9.05,-6.75],[8.1,-7.5],[9.05,-7.5]],LWAIT=[[8.05,-9.45],[9.2,-9.45],[7.6,-10.05],[9.7,-10.05],[8.6,-10.15]];
const riders=()=>[...Object.values(S.guests).filter(g=>g.lv),...actors.filter(a=>a.w?.lv).map(a=>a.w)];
const liftOK=()=>S.power&&!LF.lock&&!LF.err&&!S.lift?.hold;
const liftPeople=()=>[...Object.values(S.guests).filter(g=>!g.hid),...actors];
/* 戸口をふさいでいる人がいれば閉めない */
const doorway=()=>liftPeople().some(p=>Math.abs(p.x-SHX)<.7&&p.z<-8.02&&p.z>-8.95&&Math.abs((p.y||0)-LF.y)<.5);
function liftHost(dt){const gen=S.power||(UP('gen')>1&&S.genT>4);LFT.speed=1.35*[1,1.25,1.5,1.8][UP('elev')];LFT.wait=[4.2,3.8,3.4,3][UP('elev')];
 const dy=liftStep(dt,{powered:gen&&power.circuits.lift!==false,blocked:doorway()});if(!dy)return;
 for(const g of riders())if(g.lv===2)g.y=LF.y;for(const a of actors)if(a.kind==='local'&&!free&&inCar(pl.x,pl.z,pl.y-dy)){pl.y+=dy;pl.vy=0;pl.cy=pl.cy==null?null:pl.cy+dy}
 for(const it of Object.values(S.items))if(!it.by&&inCar(it.x,it.z,it.y-dy))it.y=+(it.y+dy).toFixed(3);for(const c of S.carts)if(inCar(c.x,c.z,c.y-dy))c.y+=dy}
/* 友達の画面:ホストの値へなめらかに寄せ、乗っている自分も一緒に動く */
const LN={y:null};
function liftClient(dt){if(LN.y==null)return;const o=LF.y,d=LN.y-o;const vy=LN.st==='move'?LFT.speed*Math.sign(d):0;let y=Math.abs(d)>1?LN.y:o+d*Math.min(1,dt*9);if(Math.abs(LN.y-y)<.002)y=LN.y;LF.y=y;LF.d=lerp(LF.d,LN.d,Math.min(1,dt*10));const dy=y-o;if(dy&&!free&&inCar(pl.x,pl.z,pl.y)){pl.y+=dy;pl.vy=0;if(pl.cy!=null)pl.cy+=dy}}
const liftState=()=>[+LF.y.toFixed(3),LF.f,LF.st,+LF.d.toFixed(2),LF.dir,LF.calls.slice(1).map(c=>c?1:0).join(''),LF.lock||0,LF.err||'',LF.red||0,LF.manual||0];
function liftSet(v){if(!Array.isArray(v))return;const o=LN.st;[LN.y,LF.f,LN.st,LN.d]=v;LF.st=v[2];LF.dir=v[4];LF.calls=[0,...[...v[5]].map(Number)];LF.lock=v[6];LF.err=v[7];LF.red=v[8];LF.manual=v[9];if(o===undefined){LF.y=v[0];LF.d=v[3]}else if(o!==LF.st){if(LF.st==='open'&&o==='move')LFfx('ding');else if(LF.st==='move')LFfx('start');else if(LF.st==='close')LFfx('close')}}
LFfx=n=>{const y=LF.y+1.2,p=[SHX,y,-8.4];sfx({ding:'ding',start:'liftgo',close:'liftdoor',alarm:'ring'}[n]||n,p);if(n==='ding')sfx('liftdoor',p)};
function liftSeen(dt){LV.lit=S.power?1:0;liftView();if(LV.moving!==(LF.st==='move')){LV.moving=LF.st==='move';shadowDirty=true}}
/* 自動ドア:客もスタッフも近づけば開く */
function autoTick(dt){for(const a of AUTO){const near=started&&crowd().some(p=>Math.abs((p.y||0)-a.y)<1.1&&Math.hypot(p.x-a.x,p.z-a.z)<a.r),k=clamp(a.k+(near?dt:-dt)*2.4);if(k!==a.k){if(a.k===0&&near)sfx('slidedoor',[a.x,a.y+1,a.z]);a.k=k;a.o.userData.set(sstep(0,1,k));a.col.on=k<.75}}}

/* 乗る。戻り値 true=目的の階に着いた / false=あきらめて階段へ */
function* ride(g,to,o={}){const f0=flr(g.y)+1;if(f0===to)return true;const st={staff:o.staff,sp:o.sp};
 const used=()=>new Set(riders().filter(q=>q!==g&&q.lv===1).map(q=>q.lw));let w=0;for(let i=0;i<LWAIT.length;i++)if(!used().has(i)){w=i;break}
 g.lw=w;if(!(yield* walk1(g,LWAIT[w][0],LWAIT[w][1],FYS[f0-1],{...st,yaw:0})))return false;if(!liftOK()){return false}
 g.lv=1;let t=0,pressed=-9;const lim=g.lim||24;
 try{while(true){const dt=yield;t+=dt;if(g.panic||!liftOK()||t>lim){return false}const here=LF.f===f0&&Math.abs(LF.y-fyOf(f0))<.02&&(LF.st==='wait'||LF.st==='open')&&LF.d>.9;
   if(!here){if(t-pressed>5){pressed=t;if(LF.st==='move'||LF.f!==f0||LF.st==='idle'||LF.st==='close'){g.arm=T+.5;liftCall(f0);fx('switch',[7.6,g.y+1.1,-8.7])}}continue}
   /* 降りる人が先。定員は4人 */const ins=riders().filter(q=>q.lv>=2),ppl=liftPeople().filter(p=>p!==g&&p.w!==g&&inCar(p.x,p.z,p.y));if(ins.some(q=>q.lt===f0)||ppl.length>=LFT.cap)continue;
   let s=-1;for(let i=0;i<4;i++)if(!ins.some(q=>q.ls===i)&&!ppl.some(p=>Math.hypot(p.x-LSLOT[i][0],p.z-LSLOT[i][1])<.42)){s=i;break}if(s<0)continue;
   if(liftPeople().some(p=>p!==g&&p.w!==g&&Math.abs(p.x-SHX)<.6&&p.z>-9.1&&p.z<-8.0&&Math.abs(p.y-g.y)<.6))continue;
   g.ls=s;g.lt=to;g.lv=3;LF.t=Math.max(LF.t,2.4);const v=o.sp?1.6:1.25;const L0=[g.x,g.z];
   yield* slide_(g,SHX,-8.75,FYS[f0-1],v);yield* slide_(g,SHX,-7.9,null,v);yield* slide_(g,LSLOT[s][0],LSLOT[s][1],null,v);yield* turn(g,PI,.35);g.lv=2;break}
  liftCall(to);fx('switch',[9.48,LF.y+1.2,-8.3]);let q=0;
  while(true){const dt=yield;q+=dt;g.y=LF.y;if(LF.f===to&&Math.abs(LF.y-fyOf(to))<.02&&LF.d>.9&&(LF.st==='wait'||LF.st==='open'))break;if(LF.err){if(LF.d>.9&&!LF.lock)break;continue}if(q>7&&!LF.calls[to]&&LF.st!=='move'){liftCall(to);q=0}
   /* 停電や非常停止で止まったまま、扉だけ手で開いたとき */if(LF.manual&&LF.d>.9)break}
  g.lv=3;const f1=[1,2,3].reduce((a,b)=>Math.abs(fyOf(b)-LF.y)<Math.abs(fyOf(a)-LF.y)?b:a);yield* slide_(g,SHX,-7.95,null,1.4);yield* slide_(g,SHX,-9.25,FYS[f1-1],1.4);g.y=FYS[f1-1];return f1===to}
 finally{g.lv=0;g.lt=0;g.ls=null}}
/* 経路探索を使わず、まっすぐ動く(かごの中だけ) */
function* slide_(g,x,z,y,v){let t=0;while(t<4){const dt=yield;t+=dt;const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz);if(d<.05)break;g.yaw=angTo(g.yaw,Math.atan2(dx,dz),dt*8);const s=Math.min(d,v*dt);g.x+=dx/d*s;g.z+=dz/d*s;g.sp=v;g.y=y==null?LF.y:g.z>-8.45?LF.y:y;LF.t=Math.max(LF.t,1.2)}g.sp=0;g.x=x;g.z=z}
/* 階をまたぐ移動では、エレベーターか階段を選ぶ */
const inShaft=g=>g.x>7.2&&g.x<10&&g.z>-8.62&&g.z<-5.8;
/* かごの中で予定が変わったとき:扉が開くのを待って、乗り場へ出てから歩き出す */
function* leaveCar(g,o){let t=0;g.lv=2;try{while(t<12){const dt=yield;t+=dt;g.y=inCar(g.x,g.z,g.y)?LF.y:g.y;const f=[1,2,3].find(n=>Math.abs(fyOf(n)-LF.y)<.03);if(f&&LF.d>.85&&LF.st!=='move')break;if(f&&!LF.lock&&LF.st==='idle')liftCall(f)}const f=flr(g.y+.3)+1;g.lv=3;yield* slide_(g,SHX,-7.95,null,1.6);yield* slide_(g,SHX,-9.3,FYS[f-1],1.6);g.y=FYS[f-1]}finally{g.lv=0}}
function* walk(g,x,z,y,o={}){if(inShaft(g)&&!g.lv)yield* leaveCar(g,o);const a=flr(g.y),b=flr(y||0);if(a!==b&&!o.run&&!g.panic&&!g.flee&&!o.nolift&&(y||0)>-1){let use;const q=riders().filter(r=>r.lv===1).length;
  if(o.staff)use=(a===2||b===2)&&a+b!==3&&q<2&&(LF.st==='idle'||LF.st==='wait')&&(g.x>-6||x>-2)&&CHANCE(.35);
  else if(g.stairs)use=false;else use=g.carry||Math.abs(a-b)>1?q<4:q<3&&CHANCE(.7);
  if(use&&liftOK()){yield* ride(g,b+1,o);if(g.panic&&!o.staff)return false}}
 return yield* walk1(g,x,z,y,o)}

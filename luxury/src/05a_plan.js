/* ============================================================
   05a PLAN — ランク5 MONSTERS LUXURY の平面(地上6階・地下2階・屋上)
   南(+Z)=正面玄関と大通り。
   塔(3〜6階)   x -20..20  z -12..12
   基壇(1・2階) x -24..24  z -12..20   地下も同じ大きさ
   芯(全階共通) x -8.6..8.6  z -8.6..8.6
     東西に抜けるEVホール z -1.9..1.9
     北側:客用EV2基(x ±2.7)、東西の階段(x ±7)、奥に共用室
     南側:西から 設備室・従業員用EV(x -2.6)・リネン室・除霊ロッカー
   芯のまわりは一周できる廊下。3〜5階は同じ位置に同じ設備がある
   ============================================================ */
const CX=8.6,HZ=1.9,XT=19.9,XP=23.9,ZN=-11.9,ZT=11.9,ZS=19.9,SX_=-2.6,GXS=[-2.7,2.7],STX=7;
const XIN={4:13.4,5:12,6:12};/* 客室の廊下側の壁(3階は廊下が広く、客室は少し小さい) */
const TF=[F3,F4,F5];
/* ---- 仕上げ ---- */
const T_=(base,crown,rail=true)=>({base,crown,rail}),WAL=0x4a2e1f,WAL2=0x6a4430,GOLD=0xd0a850,GOLDD=0xa98238,EMER=0x1f6a50,NAVY=0x24386a,CRIM=0x8a1f2a,CRM=0xefe6d0,MARB=0xe8e2d4,MARD=0x3a3d42;
const wfin=(c,h,low,lc,m='deco',tr)=>F=>({m,c,low:{m:low,c:lc,h:F.fy+h},trim:tr||{base:WAL,rail:true,crown:0xf6efdc}});
const FIN={
 lobby:wfin(0xefe4c8,1.2,'marble',0x5a3028,'plaster',{base:0x2a1c16,rail:true,crown:GOLD}),lobby2:wfin(0xefe4c8,1.0,'wood',WAL2,'plaster',{base:WAL,rail:true,crown:GOLD}),
 hall:{2:wfin(0xe9d9b4,1.1,'wood',WAL2),3:wfin(0xe6d8bc,1.1,'wood',0x5e4030),4:wfin(0xc9d2e2,1.05,'wood',0x26365e),5:wfin(0xcfe0d2,1.05,'wood',0x1f5442),6:wfin(0xf4eedc,1.05,'wood',0xe4d8b8,'deco',{base:0xb89a58,rail:true,crown:GOLD}),7:wfin(0x2a3238,1.05,'wood',0x16282c,'deco',{base:0x0f1a1c,rail:true,crown:0x3f9a9c}),8:wfin(0xf0ece2,1.0,'wood',0xa8362e)},
 back:wfin(0xd6d4c8,1.15,'plaster',0x5f7480,'plaster',{base:0x3a4248}),conc:F=>({m:'concrete',c:0x9a9a96,low:{m:'concrete',c:0x5a7084,h:F.fy+1.15}}),park:F=>({m:'concrete',c:0xa4a29a,low:{m:'concrete',c:0xb8982e,h:F.fy+.75}}),
 linen:wfin(0xf0efe8,1.35,'tile',0xdfe6e6,'plaster',{base:0x5a6a70}),wc:wfin(0xefe8da,1.5,'tile',0x4f7f78,'plaster',{crown:CRM}),kitchen:wfin(0xf0eee6,2.1,'tile',0xe8eeec,'plaster',{crown:0xd8d4c8}),
 cafe:wfin(0xe9d6b0,1.05,'wood',0x5c3a28),shop:wfin(0xf0e2cc,1.05,'wood',0x7a3a34),flower:wfin(0xe6ecd8,1.05,'wood',0x4a6a4c),rest:wfin(0xe6d3ac,1.1,'wood',0x4a2c1e),banq:wfin(0xefe2c2,1.15,'wood',0x6a4a34,'deco',{base:WAL,rail:true,crown:GOLD}),chapel:wfin(0xf4f0e6,.9,'marble',0xe6dfd0,'plaster',{base:0xc9b48a,rail:true,crown:GOLD}),office:wfin(0xd4cdb0,1.05,'wood',0x4c2f1e),
 bar:wfin(0x4a6068,1.1,'wood',0x2a2422,'deco',{base:0x0e1214,rail:true,crown:0x3f9a9c}),pool:wfin(0xe6ece8,1.4,'tile',0x3f9a9c,'plaster',{crown:0xd8e6e4}),gym:wfin(0xd8dcdc,1.0,'wood',0x2a3438,'plaster',{base:0x16282c}),spa:wfin(0xd9c8a6,1.1,'marble',0x6a7f78,'plank',{base:WAL,rail:true})};
/* 外壁:白い切り石。1階は少し濃い石 */
const EXT=F=>F===F1?{m:'cut',c:0xcfc2a4}:F===FR?{m:'cut',c:0xd9cdb0}:{m:'cut',c:0xe4d8bc};
const zn=(k,l,x0,x1,z0,z1,F,e)=>zone_(k,l,[x0,x1,z0,z1],F,e);
/* ---- 区画 ---- */
for(const F of FALL){const n=F.id;if(F!==FR){zn('Hall'+n,F.lab+' EVホール',-CX,CX,-HZ,HZ,F)}
 if(F!==FB2&&F!==FR){const xi=XIN[F.n]||12,s=F===F1||F===F2?CX:12;zn('CorrW'+n,F.lab+' 西廊下',-xi,-CX,-12,F===F6?-1.5:F===F5||s===CX||F===FB1?CX:12,F);zn('CorrE'+n,F.lab+' 東廊下',CX,xi,-12,F===F6?HZ:s===CX||F===FB1?CX:12,F);zn('CorrN'+n,F.lab+' 北廊下',-CX,CX,-12,-CX,F)}}
for(const F of[F3,F4])zn('CorrS'+F.id,F.lab+' 南廊下',-CX,CX,CX,12,F);zn('CorrS5F','5階 展望の廊下',-1,12,CX,12,F5);
for(const F of TF){const n=F.id,l=F.lab;zn('Serv'+n,l+' 従業員設備室',-CX,-4.2,HZ,CX,F);zn('Linen'+n,l+' リネン・清掃用具室',-1,4.6,HZ,CX,F);zn('Gear'+n,l+' 除霊ロッカー',4.6,CX,HZ,CX,F);zn('Ice'+n,l+' 自販機・製氷コーナー',-5.4,5.4,-CX,-5,F)}
zn('Lobby','グランドロビー',-12,12,CX,20,F1,{top:9.4});
zn('Office','ホテル管理室',-CX,-4.2,HZ,CX,F1);zn('Pass1','ロビー中央通路',-1,2.6,HZ,CX,F1);zn('Luggage','荷物預かり所',2.6,CX,HZ,CX,F1);zn('WC1','1階 お手洗い',-5.4,5.4,-CX,-5,F1);
zn('Cafe','カフェ',-24,-12,CX,20,F1);zn('Flower','花屋',-24,-12,HZ,CX,F1);zn('Shop','お土産ショップ',-24,-12,-12,HZ,F1);zn('Lounge1','待合ラウンジ',12,24,CX,20,F1);zn('Valet','ベル・バレーデスク',12,24,HZ,CX,F1);zn('Gallery1','展示室',12,24,-12,HZ,F1);
zn('Kitchen','厨房',-24,-12,-12,5,F2);zn('Restaurant','メインダイニング',-24,-12,5,20,F2);zn('VIP','VIP個室',-24,-18.5,15.6,20,F2);zn('Serv2F','配膳準備室',-CX,-4.2,HZ,CX,F2);zn('Meeting','会議室',-1,CX,HZ,CX,F2);zn('WC2','2階 お手洗い',-5.4,5.4,-CX,-5,F2);
zn('Banquet','大宴会場',12,24,5,20,F2);zn('AVRoom','照明・音響操作室',12,16,HZ,5,F2);zn('Green','控室',16,20,HZ,5,F2);zn('Decor','装飾品保管庫',20,24,HZ,5,F2);zn('Chapel','ウェディングチャペル',12,24,-12,-2,F2);zn('Bridal','新郎新婦控室',12,24,-2,HZ,F2);
zn('Bar','スカイバー',-20,-CX,-1.5,12,F6);zn('Gym','フィットネスジム',-20,-12,-12,-1.5,F6);zn('Pool','インフィニティプール',CX,20,HZ,12,F6);zn('Spa','スパ',12,20,-12,HZ,F6);zn('Clean6F','6階 清掃用品室',-1,4.6,HZ,CX,F6);zn('Serv6F','6階 従業員設備室',-CX,-4.2,HZ,CX,F6);zn('Change','更衣室・シャワー',4.6,CX,HZ,CX,F6);zn('WC6','6階 お手洗い',-5.4,5.4,-CX,-5,F6);
zn('HallR','屋上 ホール',-CX,CX,-HZ,HZ,FR);zn('VipWait','VIP待合ラウンジ',-1,CX,HZ,CX,FR);zn('Machine','昇降機械室',-5.4,5.4,-CX,-5,FR);zn('ServR','屋上 倉庫',-CX,-4.2,HZ,CX,FR);
zn('Security','セキュリティルーム',-CX,-4.2,HZ,CX,FB1);zn('Exorcism','除霊装備室',-1,CX,HZ,CX,FB1);zn('Laundry','ランドリールーム',-12,2,CX,20,FB1);zn('Trash','ゴミ集積所',2,7,CX,20,FB1);zn('CleanB','清掃用品倉庫',7,12,CX,20,FB1);zn('Equip','設備管理室',-24,-12,-12,5,FB1);zn('FoodB','食材倉庫',-24,-12,5,20,FB1);zn('Break','従業員休憩室',12,24,-12,-2,FB1);zn('LockerB','ロッカールーム',12,24,-2,6,FB1);zn('Dock','搬入・荷さばき場',12,24,6,20,FB1);zn('GenB','発電機室',-5.4,5.4,-CX,-5,FB1);
zn('Parking','地下駐車場',-24,24,-12,20,FB2);zn('Booth','駐車場 管理人室',-CX,-4.2,HZ,CX,FB2);zn('PumpB','消火ポンプ・洗車用具',-1,CX,HZ,CX,FB2);
zn('StairW','西階段',-CX,-5.4,-CX,-HZ,FB2);zn('StairE','東階段',5.4,CX,-CX,-HZ,FB2);for(const[k,a,b]of[['StairW',-CX,-5.4],['StairE',5.4,CX]])zones[k].box=[[a,-7.8,-CX],[b,28.6,-HZ]];
zn('LiftG1','客用エレベーター 1号機',-4,-1.4,-5,-HZ,F1);zn('LiftG2','客用エレベーター 2号機',1.4,4,-5,-HZ,F1);zn('LiftS','従業員用エレベーター',-4.2,-1,HZ,5,F1);for(const[k,a,b,c,d]of[['LiftG1',-4,-1.4,-5,-HZ],['LiftG2',1.4,4,-5,-HZ],['LiftS',-4.2,-1,HZ,5]])zones[k].box=[[a,-7.8,c],[b,28.6,d]];
zn('Ramp','地下駐車場スロープ',24,31.4,-12.4,17,FB2,{top:-.2});
/* ---- 客室 ----  u=廊下の壁からの奥行き v=扉側からの距離。世界座標へは X(u) Z(v) */
const ROOMS_=[];
for(const F of[F3,F4])for(let i=0;i<6;i++){const s=i<3?-1:1,b=i%3,no=F.lv=(F===F3?300:400)+i+1,k='Room'+no,xi=XIN[F.n],D=20-xi,z0=[-12,-4,4][b],r={no,k,F,s,b,D,V:8,xi,X:u=>s*(xi+u),Z:b===0?v=>-4-v:v=>[0,-4,4][b]+v,dz:b===0?-1:1,state:{door:0,lit:true,clean:true,guest:null},cls:F===F3?'dlx':'exe',lit:true};
 zone_(k,no+'号室',s<0?[-20,-xi,z0,z0+8]:[xi,20,z0,z0+8],F);ROOMS_.push(r)}
const suite_=(no,x0,x1,z0,z1,s)=>{const k='Room'+no,r={no,k,F:F5,s,cls:'suite',box:[x0,x1,z0,z1],state:{door:0,lit:true,clean:true,guest:null},lit:true};zone_(k,no+'号室',[x0,x1,z0,z1],F5);ROOMS_.push(r)};
suite_(501,-20,-12,-12,3,-1);suite_(502,-20,-1,3,12,-1);suite_(503,12,20,-4,12,1);/* 502 は L 字:寝室 x -20..-12 z 3..12、居間 x -12..-1 z 8.6..12 */
zones.Room502.box=[[-20,F5.y0-.12,3],[-12,F5.y1-.02,12]];zn('Room502L','502号室',-12,-1,CX,12,F5);
const DOORV=1.15;/* 客室の扉の位置(v) */
const roomDoor=r=>r.cls!=='suite'?{ax:'z',c:r.s*r.xi,a:r.Z(DOORV)}:r.no===501?{ax:'z',c:-12,a:0}:r.no===502?{ax:'x',c:CX,a:-10.2}:{ax:'z',c:12,a:0};
/* ---- 壁 ---- */
function registerWalls(){
 for(const F of FALL){const up=F===F1||F===F2,ug=F===FB1||F===FB2,rf=F===FR,X=up||ug?XP:XT,e=ug?0:1,A=up||ug?24:20;
  if(!rf){/* 外壁 */
   if(F===F5){W_(F,'x',-20,12,ZN,.24,-1);W_(F,'z',-12,12,-XT,.24,-1);W_(F,'z',-4,12,XT,.24,1);W_(F,'x',12,20,-4,.24,-1);W_(F,'z',-12,-4,12,.2,1);W_(F,'x',-20,20,ZT,.24,1)}
   else if(F===F6){W_(F,'x',-20,20,ZN,.24,-1);W_(F,'z',-12,12,-XT,.24,-1);W_(F,'z',-12,12,XT,.24,1);W_(F,'x',-20,-CX,ZT,.24,1);W_(F,'x',CX,20,ZT,.24,1)}
   else{W_(F,'x',-A,A,ZN,.24,-e);W_(F,'x',-A,A,up||ug?ZS:ZT,.24,e);W_(F,'z',-12,up||ug?20:12,-X,.24,-e);W_(F,'z',-12,up||ug?20:12,X,.24,e)}}
  /* 芯 */const cx=rf?.2:.16,ce=rf?1:0;for(const s of[-1,1]){W_(F,'x',-CX,CX,s*HZ);W_(F,'x',-CX,CX,s*CX,cx,F===F6&&s>0?1:s*ce);W_(F,'z',-CX,-HZ,s*CX,cx,s*ce);W_(F,'z',HZ,CX,s*CX,cx,s*ce);W_(F,'z',-CX,-HZ,s*5.4)}
  if(rf)for(const s of[-1,1])W_(F,'z',-HZ,HZ,s*CX,.2,s);
  W_(F,'x',-5.4,5.4,-5);for(const x of[-4.05,-1.35,1.35,4.05])W_(F,'z',-5,-HZ,x,.1);W_(F,'z',HZ,CX,-4.25,.12);W_(F,'z',HZ,CX,-1);W_(F,'x',-4.2,-1,5.05,.1);
  if(TF.includes(F)||F===F6)W_(F,'z',HZ,CX,4.6);if(F===F1)W_(F,'z',HZ,CX,2.6)}
 for(const F of[F3,F4]){const xi=XIN[F.n];for(const s of[-1,1]){W_(F,'z',-12,12,s*xi);for(const z of[-4,4])W_(F,'x',...(s<0?[-20,-xi]:[xi,20]),z,.2)}}
 W_(F5,'z',-12,CX,-12);W_(F5,'x',-20,-12,3,.2);W_(F5,'x',-12,-CX,CX);W_(F5,'z',CX,12,-1);W_(F5,'z',-4,12,12);
 for(const F of[F1,F2])for(const s of[-1,1])W_(F,'z',-12,20,s*12);W_(F1,'x',-12,-CX,CX);for(const s of[-1,1])for(const z of[HZ,CX])W_(F1,'x',...(s<0?[-24,-12]:[12,24]),z);
 W_(F2,'x',-24,-12,5);W_(F2,'x',-24,-18.5,15.6);W_(F2,'z',15.6,20,-18.5);for(const z of[-2,HZ,5])W_(F2,'x',12,24,z);W_(F2,'z',HZ,5,16);W_(F2,'z',HZ,5,20);W_(F2,'z',-2,HZ,18);
 W_(F6,'x',-20,-CX,-1.5);W_(F6,'z',-12,-1.5,-12);W_(F6,'x',CX,20,HZ);W_(F6,'z',-12,HZ,12);
 for(const s of[-1,1]){W_(FB1,'z',-12,20,s*12);W_(FB1,'x',...(s<0?[-12,-CX]:[CX,12]),CX)}W_(FB1,'z',CX,20,2);W_(FB1,'z',CX,20,7);W_(FB1,'x',-24,-12,5);W_(FB1,'x',12,24,-2);W_(FB1,'x',12,24,6)}
/* ---- 開口 ---- */
const doorO=(F,ax,c,a,id,z,ry,o={})=>O_(F,ax,c,a,o.w||1.2,o.h||2.2,0,{k:'door',id,z,ry,...o}),gapO=(F,ax,c,a,w,h=2.6,o={})=>O_(F,ax,c,a,w,h,0,{k:'gap',...o}),winO=(F,ax,c,a,w,h,s,id,o={})=>O_(F,ax,c,a,w,h,s,{k:'lwin',id,...o});
function registerOpenings(){
 for(const F of FALL){const n=F.id;for(const s of[-1,1])gapO(F,'x',-HZ,s*STX,2.2,2.45);O_(F,'x',HZ,SX_,1.8,2.3,0,{k:'lift'});if(F!==FB1&&F!==FR)for(const x of GXS)O_(F,'x',-HZ,x,1.3,2.3,0,{k:'lift'})}
 const staff={dc:0x5a6a70},stf=['#28363c','#e8d8a8'];
 for(const F of TF){const n=F.id,l=F.lab;gapO(F,'x',HZ,.9,1.7,2.4);if(F!==F5)gapO(F,'x',CX,2.6,1.7,2.4);else gapO(F,'x',CX,2.6,1.7,2.4);doorO(F,'x',HZ,-6.4,`Serv${n}_Door`,'Serv'+n,PI,{...staff,sign:['従業員専用',...stf]});doorO(F,'x',HZ,6.6,`Gear${n}_Door`,'Gear'+n,PI,{dc:0x5a3a6a,sign:['緊急 除霊ロッカー','#4a2a5e','#f0dcff']});gapO(F,'x',-CX,0,2.4);
  for(const x of[-6.4,-2.2,2.2,6.4])winO(F,'x',ZN,x,1.9,2.5,.45,`Corr${n}_N_${x}`);for(const x of F===F5?[1.6,6,10]:[-6.4,-2.2,2.2,6.4])winO(F,'x',ZT,x,F===F5?2.6:1.9,F===F5?2.9:2.5,F===F5?.2:.45,`Corr${n}_S_${x}`)}
 for(const r of ROOMS_){const d=roomDoor(r);O_(r.F,d.ax,d.c,d.a,1.34,2.3,0,{k:'rdoor',r});
  if(r.cls==='suite')continue;const X=r.s*XT,w=(v,wd,h,s,id,o)=>winO(r.F,'z',X,r.Z(v),wd,h,s,`${r.k}_${id}`,{r,...o});
  if(r.cls==='dlx'){w(3.6,2.5,2.5,.4,'Win1',{cur:1,main:1});w(6.6,1.3,2.1,.7,'Win2',{cur:1})}else{O_(r.F,'z',X,r.Z(2.6),2.9,2.55,0,{k:'balc',r});w(6.4,1.9,2.3,.6,'Win2',{cur:1})}
  if(r.b!==1)winO(r.F,'x',r.b?ZT:ZN,r.X(r.F===F3?4.25:5.6),1.5,1.3,1.75,`${r.k}_Win3`,{r})}
 /* 5階 */{const w=(ax,c,a,wd,h,s,id,o)=>winO(F5,ax,c,a,wd,h,s,id,{cur:1,...o});const r1=ROOMS_.find(r=>r.no===501),r2=ROOMS_.find(r=>r.no===502),r3=ROOMS_.find(r=>r.no===503);
  for(const [z,q] of[[-9.6,2.4],[-5.6,2.4],[-1.4,2.4]])w('z',-XT,z,q,2.7,.35,'Room501_W'+z,{r:r1,main:z===-5.6});w('x',ZN,-16.2,2.2,2.5,.45,'Room501_N',{r:r1});
  w('z',-XT,9.3,3.6,3.1,.1,'Room502_W',{r:r2,main:1});w('x',ZT,-16.4,3.4,3.1,.1,'Room502_S0',{r:r2});for(const x of[-10,-6.4,-2.8])winO(F5,'x',ZT,x,3.1,3.15,.06,'Room502L_S'+x,{r:r2,z:'Room502L'});
  for(const [z,q] of[[2.0,2.4],[6.2,2.4],[9.9,2.0]])w('z',XT,z,q,2.7,.35,'Room503_E'+z,{r:r3,main:z===6.2});w('x',ZT,16.4,2.4,2.6,.4,'Room503_S',{r:r3});O_(F5,'x',-4,16.6,3.0,2.6,0,{k:'balc',r:r3});
  gapO(F5,'z',-12,10.3,2.9,2.8)}
 /* 1階 */
 O_(F1,'x',ZS,0,3.5,3.2,0,{k:'revolve'});doorO(F1,'x',ZS,3.3,'Entrance_SideDoor','Lobby',0,{w:1.3,h:2.6,sign:['ENTRANCE','#3a2114','#e8c878'],dc:0x3a2018,glassH:1.7,ext:1});
 for(const x of[-22,-18,-14,-9.8,-6.2,6.2,9.8,14,18,22])winO(F1,'x',ZS,x,2.3,3.2,.45,'F1_S_'+x,{arch:1});for(const x of[-22,-18,-14,-9.8,-6.2,-2.1,2.1,6.2,9.8,14,18,22])winO(F2,'x',ZS,x,2.3,3.0,.5,'F2_S_'+x,{arch:1});
 for(const s of[-1,1]){for(const z of[11.6,16.6])winO(F1,'z',s*XP,z,2.3,3.2,.45,`F1_${s}_${z}`,{arch:1});for(const z of[5.2,-3,-8.4])winO(F1,'z',s*XP,z,2.3,3.2,.45,`F1_${s}_${z}`,{arch:1})}
 for(const z of[8.6,12.2])winO(F2,'z',-XP,z,2.3,3.0,.5,'F2_W_'+z,{arch:1});O_(F2,'z',-XP,10.4,1.0,2.4,0,{k:'none'});OL.pop();doorO(F2,'z',-XP,14.6,'Terrace_Door','Restaurant',-PI/2,{w:1.3,h:2.5,dc:0x3a2018,glassH:1.7,ext:1,sign:['テラス','#3a2114','#e8c878']});winO(F2,'z',-XP,17.8,1.9,2.6,.6,'F2_W_17.8',{arch:1});for(const z of[-9,-5,-1])winO(F2,'z',-XP,z,1.8,1.2,1.75,'F2_W_'+z);
 for(const z of[8,12.4,16.8])winO(F2,'z',XP,z,2.3,3.0,.5,'F2_E_'+z,{arch:1});for(const z of[-9.4,-7,-4.6])winO(F2,'z',XP,z,1.3,3.2,.4,'Chapel_E_'+z,{arch:1,stain:1});
 for(const F of[F1,F2])for(const x of[-6.4,-2.2,2.2,6.4])winO(F,'x',ZN,x,1.9,2.6,.6,`${F.id}_N_${x}`,{arch:1});for(const x of[-20,-16])winO(F1,'x',ZN,x,2.2,2.6,.7,'F1_N_'+x,{arch:1});for(const x of[15,18.2,21.4])winO(F1,'x',ZN,x,1.8,2.6,.7,'F1_N_'+x,{arch:1});
 doorO(F1,'x',HZ,-6.4,'Office_Door','Office',PI,{...staff,sign:['ホテル管理室',...stf]});doorO(F1,'x',CX,-5.05,'OfficeFront_Door','Office',PI,{w:1.05,dc:WAL2,sign:['従業員専用',...stf]});gapO(F1,'x',HZ,.8,3,2.9);gapO(F1,'x',CX,.8,3,2.9);doorO(F1,'x',CX,5.6,'Luggage_Door','Luggage',PI,{w:1.4,dc:WAL2,sign:['荷物預かり所','#3a2114','#e8c878']});for(const s of[-1,1])O_(F1,'x',-CX,s*2.6,1.2,2.2,0,{k:'door',id:'WC1_Door_'+(s<0?'M':'W'),z:'WC1',ry:0,sign:[s<0?'紳士':'婦人',s<0?'#24386a':'#8a1f2a','#f6ead0'],dc:WAL2});
 gapO(F1,'z',-12,14.3,4.4,3.1);gapO(F1,'z',12,14.3,5,3.1);gapO(F1,'z',-12,5.2,2.4,2.8);gapO(F1,'z',-12,-3,2.6,2.8);gapO(F1,'z',12,5.2,2.4,2.8);gapO(F1,'z',12,-3,2.6,2.8);
 /* 2階 */
 gapO(F2,'z',-12,2.2,2.0,2.5);O_(F2,'x',5,-20.4,1.0,.0,0,{k:'none'});OL.pop();O_(F2,'x',5,-15.9,5.6,1.7,.92,{k:'pass'});gapO(F2,'x',5,-12.0-.0-0.95-.35,1.3,2.5);OL.pop();gapO(F2,'z',-12,7.2,2.6,2.8);O_(F2,'x',5,-21.6,1.7,1.1,.92,{k:'pass'});gapO(F2,'x',5,-19.72,1.3,2.5);
 doorO(F2,'x',15.6,-20.4,'VIP_Door','VIP',0,{w:1.3,dc:0x5a2a1c,sign:['VIP ROOM','#3a2114','#e8c878']});doorO(F2,'x',HZ,-6.4,'Serv2F_Door','Serv2F',PI,{...staff,sign:['配膳準備室',...stf]});gapO(F2,'x',HZ,3.6,2.4,2.6);for(const s of[-1,1])O_(F2,'x',-CX,s*2.6,1.2,2.2,0,{k:'door',id:'WC2_Door_'+(s<0?'M':'W'),z:'WC2',ry:0,sign:[s<0?'紳士':'婦人',s<0?'#24386a':'#8a1f2a','#f6ead0'],dc:WAL2});
 gapO(F2,'z',12,12.4,3.2,3.0);gapO(F2,'z',12,6.6,1.9,2.6);doorO(F2,'z',12,3.4,'AV_Door','AVRoom',PI/2,{...staff,sign:['照明・音響',...stf]});doorO(F2,'x',5,18,'Green_Door','Green',PI,{sign:['控室',...stf],dc:WAL2});doorO(F2,'x',5,22,'Decor_Door','Decor',PI,{sign:['装飾品保管庫',...stf],dc:WAL2});gapO(F2,'z',12,-7,2.4,2.9);doorO(F2,'x',-2,20.6,'Bridal_Door','Bridal',PI,{dc:0xe8dcc0,sign:['控室','#8a6a3a','#fff6e0']});doorO(F2,'z',12,0,'Bridal_DoorW','Bridal',PI/2,{dc:0xe8dcc0,sign:['新郎新婦控室','#8a6a3a','#fff6e0']});gapO(F2,'z',18,0,1.4,2.4);O_(F2,'x',5,14,2.4,1.1,1.1,{k:'pass'});
 /* 6階 */
 gapO(F6,'z',-CX,0,3.6,2.8);OL.pop();doorO(F6,'z',-12,-6,'Gym_Door','Gym',-PI/2,{w:1.4,glassH:1.4,dc:0x1f4a50,sign:['GYM','#123a40','#a8f0f0']});doorO(F6,'z',12,-4,'Spa_Door','Spa',PI/2,{w:1.4,dc:0x5a4030,sign:['SPA','#123a40','#a8f0f0']});gapO(F6,'x',HZ,10.3,2.6,2.7);doorO(F6,'x',HZ,17.4,'SpaPool_Door','Spa',PI,{glassH:1.4,dc:0x5a4030,sign:['プール','#123a40','#a8f0f0']});gapO(F6,'x',HZ,.9,1.7,2.4);doorO(F6,'x',HZ,-6.4,'Serv6F_Door','Serv6F',PI,{...staff,sign:['従業員専用',...stf]});doorO(F6,'x',HZ,6.6,'Change_Door','Change',PI,{dc:0x1f4a50,sign:['更衣室','#123a40','#a8f0f0']});doorO(F6,'z',CX,7.2,'ChangePool_Door','Change',PI/2,{dc:0x1f4a50,sign:['プールへ','#123a40','#a8f0f0']});for(const s of[-1,1])O_(F6,'x',-CX,s*2.6,1.2,2.2,0,{k:'door',id:'WC6_Door_'+(s<0?'M':'W'),z:'WC6',ry:0,sign:[s<0?'紳士':'婦人',s<0?'#24386a':'#8a1f2a','#f6ead0'],dc:0x16282c});
 gapO(F6,'x',-1.5,-10.3,2.6,2.7);gapO(F6,'z',-CX,10.3,2.4,2.8);W_(F6,'z',CX,12,-CX,.2,1);W_(F6,'z',CX,12,CX,.2,-1);
 for(const z of[.8,4.8,8.8])winO(F6,'z',-XT,z,3.5,3.1,.1,'Bar_W_'+z);for(const x of[-17.6,-12.4])winO(F6,'x',ZT,x,3.6,3.1,.1,'Bar_S_'+x);for(const z of[-9.4,-5])winO(F6,'z',-XT,z,3,2.8,.3,'Gym_W_'+z);winO(F6,'x',ZN,-16,3.4,2.8,.3,'Gym_N');for(const z of[4.4,8.8])winO(F6,'z',XT,z,3.6,2.0,1.4,'Pool_E_'+z);for(const x of[11.8,16.6])winO(F6,'x',ZT,x,3.8,2.0,1.4,'Pool_S_'+x);for(const z of[-9,-4])winO(F6,'z',XT,z,1.8,1.4,1.6,'Spa_E_'+z,{frost:1});for(const x of[-6.4,-2.2,2.2,6.4])winO(F6,'x',ZN,x,1.9,2.6,.45,'Corr6F_N_'+x);
 /* 屋上 */
 for(const s of[-1,1])doorO(FR,'z',s*CX,0,'Roof_Door_'+(s<0?'W':'E'),'HallR',s*PI/2,{w:1.5,h:2.2,glassH:1.2,dc:0xa8362e,ext:1,sign:[s<0?'ヘリポート':'屋上庭園','#8a1f2a','#fff']});gapO(FR,'x',HZ,3.6,2.2,2.4);doorO(FR,'x',HZ,-6.4,'ServR_Door','ServR',PI,{...staff,sign:['倉庫',...stf]});doorO(FR,'x',-CX,0,'Machine_Door','Machine',0,{steel:1,ext:1,sign:['昇降機械室','#d9b23c','#1d1a14']});for(const x of[1.6,5.8])winO(FR,'x',CX,x,3,2.2,.35,'Vip_S_'+x);winO(FR,'z',CX,5.6,3,2.2,.35,'Vip_E');
 /* 地下1階 */{const d=(ax,c,a,id,z,ry,l,o)=>doorO(FB1,ax,c,a,id,z,ry,{steel:1,w:1.3,sign:[l,'#2c4458','#e8f0f4'],...o});d('x',HZ,-6.4,'Security_Door','Security',PI,'セキュリティ');d('x',HZ,2.6,'Exorcism_Door','Exorcism',PI,'除霊装備室',{sign:['除霊装備室','#4a2a5e','#f0dcff']});d('x',CX,-10.3,'Laundry_Door','Laundry',PI,'ランドリー',{w:1.7});d('x',CX,10.3,'CleanB_Door','CleanB',PI,'清掃用品倉庫');d('z',2,17,'Trash_Door','Trash',PI/2,'ゴミ集積所',{w:1.6});d('z',7,17,'Trash_Door2','Trash',PI/2,'ゴミ集積所');d('z',-12,-2,'Equip_Door','Equip',-PI/2,'設備管理室');d('z',-12,6.6,'FoodB_Door','FoodB',-PI/2,'食材倉庫',{w:1.6});d('z',12,-6,'Break_Door','Break',PI/2,'休憩室');d('z',12,2,'LockerB_Door','LockerB',PI/2,'ロッカー');d('z',12,7.6,'Dock_Door','Dock',PI/2,'搬入場',{w:1.6});d('x',-CX,0,'GenB_Door','GenB',0,'発電機室',{sign:['⚠ 発電機室','#d9b23c','#1d1a14']})}
 /* 地下2階 */doorO(FB2,'x',HZ,-6.4,'Booth_Door','Booth',PI,{steel:1,sign:['管理人室','#d9b23c','#1d1a14']});doorO(FB2,'x',HZ,3.6,'PumpB_Door','PumpB',PI,{steel:1,w:1.4,sign:['消火ポンプ・洗車用具','#8a1f2a','#fff']});O_(FB2,'z',XP,-8,7.2,3.3,0,{k:'hole'});O_(FB2,'z',-CX,5.2,2.2,1.1,1.0,{k:'boothwin'})}

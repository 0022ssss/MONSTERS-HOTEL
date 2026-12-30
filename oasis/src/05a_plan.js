/* ============================================================
   05a PLAN — ランク5 MONSTERS OASIS の平面(地上6階・地下2階・屋上)
   南(+Z)=正面玄関。西=中庭とオアシス。東=砂漠の遊び場。
   基壇(1・2階) x -18..18  z -11.4..20.4   南の中央が吹き抜けのロビー
   塔(3〜6階)   z -11.4..11.4  3階 x±13.9 / 4〜6階 x±15.2
   芯(全階共通) x -5.4..5.4  z -8.9..8.8  まわりは一周できる廊下
     北:  従業員用EV(x0)と、左右の階段(x ±4)
     中央:東西に抜けるサービス通路 z -1.4..1.2
     南:  中央リネン室(x -3.2..3.2)、料理用EV(x -4.6)、休憩の間、その南に客用EV2基
   ============================================================ */
const CX=5.4,HA=-1.4,HB=1.2,CN=-8.9,CS=8.8,XI=8,X3=14.1,X4=15.2,XW=18,ZT=11.4,ZS=20.4,ZB1=16.4,GXS=[-1.5,1.5],STX=4.05,DWX=-4.55,ZK=-1,ZV=11.4,VX=4.9;
const TF=[F3,F4,F5],XO=F=>F===F3?X3:X4;
/* ---- 色 ---- */
const T_=(base,crown,rail=true)=>({base,crown,rail}),WAL=0x5a341e,WAL2=0x7a4a2a,GOLD=0xd4a840,GOLDD=0xa98238,EMER=OC.emer,NAVY=OC.navy,CRIM=0x8a1f34,CRM=0xf2e8d2,MARB=0xf4eee0,MARD=0x3a3d42;
const wfin=(c,h,low,lc,m='arab',tr)=>F=>({m,c,low:{m:low,c:lc,h:F.fy+h},trim:tr||{base:WAL2,rail:true,crown:GOLD}});
const GT={base:0xb89a58,rail:true,crown:GOLD};
const FIN={
 lobby:wfin(0xf6ecd4,1.25,'zell',0xffffff,'plaster',GT),lobby2:wfin(0xf6ecd4,1.05,'marble',0xe8d8b4,'plaster',GT),
 hall:{1:null,2:wfin(0xf6ecd4,1.15,'marble',0xe6d4ac,'plaster',GT),3:wfin(0xf0dcb8,1.1,'wood',0x7a3a2a),4:wfin(0xe6efe8,1.05,'zell',0xffffff),5:wfin(0xdfeadb,1.05,'wood',0x1f5a44),6:wfin(0xe6dcee,1.05,'wood',0x4a2e66),7:wfin(0xf6f4ec,1.05,'zell',0xffffff,'plaster',{base:0x4aa6c4,rail:true,crown:0xd8ecf0}),8:wfin(0xf2e6cc,1.0,'marble',0x2c3a66,'plaster',GT)},
 back:wfin(0xe2dccb,1.15,'plaster',0x7f8f8c,'plaster',{base:0x4a4238}),conc:F=>({m:'concrete',c:0xaaa498,low:{m:'concrete',c:0x5a7084,h:F.fy+1.15}}),
 linen:wfin(0xf6f2e8,1.3,'tile',0xcfe4e2,'plaster',{base:0x3f7f7a}),wc:wfin(0xf6efe0,1.5,'zell',0xffffff,'plaster',{crown:CRM}),kitchen:wfin(0xf4f0e6,2.05,'tile',0xe6ecea,'plaster',{crown:0xd8d4c8}),
 cafe:wfin(0xf0dcb0,1.05,'zell',0xffffff,'plaster'),market:wfin(0xe2c48e,1.0,'sandb',OC.sandD,'plaster',{base:0x8a5a34,rail:true}),rest:wfin(0xf0d8ac,1.1,'wood',0x7a2e26),banq:wfin(0xf2e4c4,1.15,'marble',0xdcc48e,'arab',GT),office:wfin(0xe6d8b6,1.05,'wood',0x6a4024),majlis:wfin(0xead2a4,1.05,'wood',0x6a2436),library:wfin(0xe2cfa6,1.05,'wood',0x4a2c1c),tour:wfin(0xeed4a2,1.05,'wood',0xa4622e),exhibit:wfin(0xd8c49a,1.0,'sandb',0xb89a68,'plaster'),
 lounge:wfin(0x2f4a6a,1.05,'wood',0x5a341e,'arab',{base:0x3a2418,rail:true,crown:GOLD}),pool:wfin(0xf4f4ee,1.3,'zell',0xffffff,'plaster',{crown:0xd8ecf0}),spa:wfin(0xe6d4b0,1.2,'zell',0xffffff,'plaster',{base:0x8a6a44,rail:true,crown:GOLD}),ruin:F=>({m:'hiero',c:0xc8ab74,low:{m:'sandb',c:0xa88a58,h:F.fy+1.0}}),ruinp:F=>({m:'sandb',c:0xc2a36c})};
/* 外壁:白い石。1階は砂岩 */
const EXT=F=>F===F1?{m:'sandb',c:0xead2a0}:F===FR?{m:'sandb',c:0xf4e8cc}:{m:'sandb',c:0xf8efd8};
const zn=(k,l,x0,x1,z0,z1,F,e)=>zone_(k,l,[x0,x1,z0,z1],F,e);
/* ---- 区画 ---- */
for(const F of FS_){const n=F.id;zn('Hall'+(F===FR?'R':n),F.lab+' 中央通路',-CX,CX,HA,HB,F);if(F===FR||F===F6)continue;
 const zS=F===FB1?ZT:F===F5?ZT:F.n<4?CS:ZT,zN=F===F5?HA:-ZT;zn('CorrW'+n,F.lab+' 西廊下',-XI,-CX,zN,zS,F);zn('CorrE'+n,F.lab+' 東廊下',CX,XI,zN,zS,F);if(F!==F5)zn('CorrN'+n,F.lab+' 北廊下',-CX,CX,-ZT,CN,F);if(F.n>3||F===FB1)zn('CorrS'+n,F.lab+(F===FB1?' 南廊下':' 客用エレベーター前'),-CX,CX,F===FB1?CS:7.8,ZT,F)}
zn('CorrS6F','6階 客用エレベーター前',-CX,CX,7.8,ZT,F6);
for(const F of[F1,F2,...TF,F6]){const n=F.id,l=F.lab;zn('NookW'+n,l+({'1F':' 電話・手荷物ロッカー','2F':' ワインの棚','6F':' タオル返却台'}[n]||' 製氷・飲み物コーナー'),-CX,-3.2,2.5,5.7,F);zn('NookE'+n,l+({'1F':' 館内案内','2F':' 待合のくぼみ','6F':' 冷たい飲み物'}[n]||' お茶の間'),3.2,CX,HB,5.7,F)}
for(const F of[...TF,F6])zn('Linen'+F.id,F.lab+(F===F6?' 中央収納室':' 中央リネン室'),-3.2,3.2,HB,5.7,F);
for(const F of[F1,F2,F3,F4])zn('Util'+F.id,F.lab+({'1F':' 清掃用具室','2F':' 食器洗浄の控え'}[F.id]||' 設備室'),-2.7,2.7,CN,-4.75,F);
zn('Lobby','グランドロビー',-XI,XI,CS,ZS,F1,{top:9.4});
zn('Office','ホテル管理室',-3.2,3.2,HB,5.7,F1);zn('BackOf','フロント裏 事務室',-11.2,-XI,CS,17.3,F1);zn('StaffP','従業員通路',-11.2,-XI,7.1,CS,F1);zn('MStore','市場の倉庫',-XW,-11.2,7.1,CS,F1);zn('Cafe','カフェ',-XW,-11.2,CS,ZS,F1);zn('CafeB','カフェ 菓子売り場',-11.2,-XI,17.3,ZS,F1);
zn('Market','アラビアンマーケット',-XW,-XI,-2.2,7.1,F1);zn('Store1','食材の一時保管室',-XW,-XI,-6.6,-2.2,F1);zn('Recv','厨房の搬入口',-XW,-XI,-ZT,-6.6,F1);
zn('Majlis','マジリス(敷物のラウンジ)',XI,XW,14.4,ZS,F1);zn('Library','図書の間',XI,XW,CS,14.4,F1);zn('Tour','砂漠ツアー受付',XI,XW,2,CS,F1);zn('Luggage','荷物預かり所',XI,XW,-2.2,2,F1);zn('WC1','1階 お手洗い',XI,13,-6.6,-2.2,F1);zn('Aid','救護室',13,XW,-6.6,-2.2,F1);zn('Exhibit','王宮の展示室',XI,XW,-ZT,-6.6,F1);
zn('Kitchen','厨房',-XW,-XI,-ZT,ZK,F2);zn('Restaurant','パノラマレストラン',-XW,-XI,ZK,ZS,F2);zn('VIP','VIP個室',-XW,-12.6,15.4,ZS,F2);zn('Serv2F','食器・配膳準備室',-3.2,3.2,HB,5.7,F2);
zn('Banquet','大宴会場',XI,XW,3.4,ZS,F2);zn('Pantry2','宴会 配膳室',XI,13,ZK,3.4,F2);zn('AVRoom','照明・音響操作室',13,XW,ZK,3.4,F2);zn('Green','控室',XI,13.6,-6.2,ZK,F2);zn('Decor','装飾品保管庫',13.6,XW,-ZT,ZK,F2);zn('WC2','2階 お手洗い',XI,13.6,-ZT,-6.2,F2);
zn('Lounge5','5階 王族の書斎ラウンジ',XI,X4,5.2,ZT,F5);
zn('Pool','天空のプール',-X4,-CX,-5.8,ZT,F6);zn('Change','更衣室・シャワー',-X4,-CX,-ZT,-5.8,F6);zn('PoolM','プール水質管理室',-CX,CX,-ZT,CN,F6);zn('Util6F','プール用品庫',-2.7,2.7,CN,-4.75,F6);zn('Spa','スパ',CX,X4,-ZT,HB,F6);zn('Lounge6','天空ラウンジ',CX,X4,HB,ZT,F6);
zn('VipWait','VIP待合室',-3.2,CX,HB,5.7,FR);zn('UtilR','昇降機械室',-2.7,2.7,CN,-4.75,FR);zn('NookWR','屋上 ドリンクカウンター',-CX,-3.2,2.5,5.7,FR);
zn('Laundry','ランドリー',-CX,CX,HB,CS,FB1);zn('UtilB1','清掃用品倉庫',-2.7,2.7,CN,-4.75,FB1);zn('FoodB','食材倉庫',-XW,-XI,-ZT,-4.4,FB1);zn('Water','水道管理室',-XW,-XI,-4.4,4.2,FB1);zn('Elec','電気室',-XW,-XI,4.2,10.2,FB1);zn('Hvac','空調・冷却設備室',-XW,-XI,10.2,ZB1,FB1);
zn('Dock','搬入・荷さばき場',XI,XW,-ZT,-4.4,FB1);zn('Trash','ゴミ集積所',XI,XW,-4.4,-.4,FB1);zn('Break','従業員休憩室',XI,XW,-.4,6,FB1);zn('LockerB','ロッカールーム',XI,XW,6,10.6,FB1);zn('Archive','呪物保管庫・調査資料室',XI,XW,10.6,ZB1,FB1);zn('Exorcism','除霊装備室',-XI,-2.8,ZT,ZB1,FB1);zn('Security','セキュリティルーム',2.8,XI,ZT,ZB1,FB1);
/* 地下2階:古代遺跡。ホテルの南の地中 */
const RY=FB2.fy;zn('Descent','遺跡への階段',-2.8,2.8,ZT,24.2,FB1);zones.Descent.box=[[-2.8,RY-.2,ZT],[2.8,-.4,24.2]];
const RUIN={RuinGate:['遺跡の入口',-5,5,24.2,31.2,4.6],RuinHall:['巨人の回廊',-3.3,3.3,31.2,49.4,5.8],RuinHypo:['石柱の部屋',-16.4,-3.3,31.2,41.6,4.8],RuinWater:['地下水路',-16.4,-3.3,41.6,49.4,4.0],RuinTomb:['石棺の部屋',3.3,15.6,31.2,40.2,4.4],RuinAltar:['古代の祭壇',3.3,15.6,40.2,49.4,4.8],Temple:['地下神殿',-9.3,9.3,49.4,66,7.6],Treasure:['宝物庫',9.3,17,51,59.4,4.0],Secret:['隠し部屋',-16.8,-9.3,49.4,57,3.6]};
for(const k in RUIN){const [l,a,b,c,d,h]=RUIN[k];zn(k,l,a,b,c,d,FB2,{top:RY+h+.1,rh:h})}
for(const[k,a,b]of[['StairW',-CX,-2.7],['StairE',2.7,CX]]){zn(k,k==='StairW'?'西の非常階段':'東の非常階段',a,b,CN,HA,FB1);zones[k].box=[[a,FB1.fy-.2,CN],[b,28.6,HA]]}
zn('LiftG1','客用エレベーター 1号機',-2.85,0,5.7,CS,F1);zn('LiftG2','客用エレベーター 2号機',0,2.85,5.7,CS,F1);zn('LiftS','従業員用エレベーター',-1.45,1.45,-4.75,HA,FB1);for(const[k,a,b,c,d,y]of[['LiftG1',-2.85,0,5.7,CS,.1],['LiftG2',0,2.85,5.7,CS,.1],['LiftS',-1.45,1.45,-4.75,HA,-3.9]])zones[k].box=[[a,y,c],[b,28.6,d]];
zn('Ramp','地下搬入口スロープ',XW,40.4,-10.6,-5.2,FB1,{top:-.1});
/* ---- 客室 ----  u=廊下の壁からの奥行き v=扉側からの距離。世界座標へは X(u) Z(v) */
const ROOMS_=[];
for(const F of[F3,F4])for(let i=0;i<6;i++){const s=i<3?-1:1,b=i%3,no=(F===F3?300:400)+i+1,k='Room'+no,D=XO(F)-XI,z0=[-ZT,-3.8,3.8][b],r={no,k,F,s,b,D,V:7.6,xi:XI,X:u=>s*(XI+u),Z:b===0?v=>-3.8-v:v=>[0,-3.8,3.8][b]+v,dz:b===0?-1:1,state:{door:0,lit:true,clean:true,guest:null},cls:F===F3?'dlx':'pre',lit:true};
 zone_(k,no+'号室',s<0?[-XO(F),-XI,z0,z0+7.6]:[XI,XO(F),z0,z0+7.6],F);ROOMS_.push(r)}
const suite_=(no,x0,x1,z0,z1,s,nm)=>{const k='Room'+no,r={no,k,F:F5,s,cls:'suite',nm,box:[x0,x1,z0,z1],state:{door:0,lit:true,clean:true,guest:null},lit:true};zone_(k,no+'号室',[x0,x1,z0,z1],F5);ROOMS_.push(r)};
suite_(501,-X4,-XI,HA,ZT,-1);suite_(502,-X4,-CX,-ZT,HA,-1);suite_(503,CX,X4,-ZT,HA,1);zn('Room502L','502号室 プールの間',-CX,0,-ZT,CN,F5);zn('Room503L','503号室 星の間',0,CX,-ZT,CN,F5);
const DOORV=1.15;
const roomDoor=r=>r.cls!=='suite'?{ax:'z',c:r.s*XI,a:r.Z(DOORV)}:r.no===501?{ax:'z',c:-XI,a:6.6}:{ax:'x',c:HA,a:r.s*6.7};
/* ---- 壁 ---- */
function registerWalls(){const E=.26;
 for(const F of FS_){const ug=F===FB1,low=F===F1||F===F2,rf=F===FR,A=rf?0:F.n<4?XW:XO(F),zs=ug?ZB1:low?ZS:ZT,e=ug?0:1;
  if(!rf){W_(F,'x',-A,A,-ZT,E,-e);W_(F,'x',-A,A,zs,E,e);W_(F,'z',-ZT,zs,-A,E,-e);W_(F,'z',-ZT,zs,A,E,e)}
  /* 芯 */const c=rf?.24:.16,x=s=>rf?s:F===F6?0:0;for(const [a,q] of[[CN,HA],[HB,CS]])for(const s of[-1,1])W_(F,'z',a,q,s*CX,c,x(s));if(rf)for(const s of[-1,1])W_(F,'z',HA,HB,s*CX,c,s);
  W_(F,'x',-CX,CX,HA);W_(F,'x',-CX,CX,HB);W_(F,'x',-CX,CX,CN,c,x(-1));for(const s of[-1,1]){W_(F,'z',CN,HA,s*2.7);W_(F,'z',-4.75,HA,s*1.45,.1)}W_(F,'x',-2.7,2.7,-4.75);W_(F,'x',-CX,CX,CS,c,x(1));
  if(ug)continue;W_(F,'x',-CX,CX,5.7);W_(F,'z',HB,5.7,-3.2);if(!rf)W_(F,'z',HB,5.7,3.2);W_(F,'x',-CX,-3.2,2.5);for(const s of[-1,1]){W_(F,'z',5.7,CS,s*2.85);W_(F,'x',...(s<0?[-CX,-2.85]:[2.85,CX]),7.8)}W_(F,'z',5.7,CS,0,.1)}
 for(const F of[F3,F4])for(const s of[-1,1]){W_(F,'z',-ZT,ZT,s*XI);for(const z of[-3.8,3.8])W_(F,'x',...(s<0?[-XO(F),-XI]:[XI,XO(F)]),z,.2)}
 for(const s of[-1,1]){W_(F5,'z',HA,ZT,s*XI);W_(F5,'x',...(s<0?[-X4,-CX]:[CX,X4]),HA,.2,s>0?0:0);W_(F5,'z',-ZT,CN,s*CX)}W_(F5,'z',-ZT,CN,0);W_(F5,'x',XI,X4,5.2,.2);
 const X_=(F,s,z,a=XI,b=XW)=>W_(F,'x',...(s<0?[-b,-a]:[a,b]),z);
 for(const F of[F1,F2])for(const s of[-1,1])W_(F,'z',-ZT,ZS,s*XI);
 for(const z of[-6.6,-2.2,7.1,CS])X_(F1,-1,z);W_(F1,'z',7.1,ZS,-11.2);W_(F1,'x',-11.2,-XI,17.3);for(const z of[-6.6,-2.2,2,CS,14.4])X_(F1,1,z);W_(F1,'z',-6.6,-2.2,13);
 X_(F2,-1,ZK);W_(F2,'x',-XW,-12.6,15.4);W_(F2,'z',15.4,ZS,-12.6);for(const z of[ZK,3.4])X_(F2,1,z);W_(F2,'z',ZK,3.4,13);W_(F2,'z',-ZT,ZK,13.6);W_(F2,'x',XI,13.6,-6.2);
 W_(F6,'x',-X4,-CX,-5.8);W_(F6,'x',CX,X4,HB);for(const s of[-1,1]){W_(F6,'z',CS,ZT,s*CX);W_(F6,'z',-ZT,CN,s*CX)}
 /* スパの小部屋 */W_(F6,'z',-ZT,-4.4,11,.12);W_(F6,'x',11,X4,-7.9,.12);W_(F6,'x',11,X4,-4.4,.12);W_(F6,'x',CX,9.6,-8,.12);W_(F6,'x',CX,9.6,-4.6,.12);W_(F6,'z',-ZT,-4.6,9.6,.12);
 for(const s of[-1,1])W_(FB1,'z',-ZT,ZB1,s*XI);for(const z of[-4.4,4.2,10.2])X_(FB1,-1,z);for(const z of[-4.4,-.4,6,10.6])X_(FB1,1,z);W_(FB1,'x',-XI,XI,ZT);for(const s of[-1,1])W_(FB1,'z',ZT,ZB1,s*2.8)}
/* ---- 開口 ---- */
const doorO=(F,ax,c,a,id,z,ry,o={})=>O_(F,ax,c,a,o.w||1.2,o.h||2.2,0,{k:'door',id,z,ry,...o}),gapO=(F,ax,c,a,w,h=2.6,o={})=>O_(F,ax,c,a,w,h,0,{k:'gap',...o}),winO=(F,ax,c,a,w,h,s,id,o={})=>O_(F,ax,c,a,w,h,s,{k:'lwin',id,arch:1,...o});
function registerOpenings(){const staff={dc:0x4f6a6a},stf=['#28363c','#f0dcae'],gs=['#5a2418','#f6d890'];
 for(const F of FS_){for(const s of[-1,1])gapO(F,'x',HA,s*STX,1.9,2.45);O_(F,'x',HA,0,1.7,2.3,0,{k:'lift'});if(F!==FB1){for(const x of GXS)O_(F,'x',CS,x,1.2,2.3,0,{k:'lift'});for(const s of[-1,1])gapO(F,'x',CS,s*4.12,2.0,2.5)}}
 for(const F of[F1,F2,...TF,F6]){gapO(F,'z',-CX,4.1,2.6,2.5);gapO(F,'z',CX,3.45,3.5,2.6)}gapO(FR,'z',-CX,4.55,1.8,1.35).k='bar';OL.at(-1).y0+=1;OL.at(-1).y1+=1;
 for(const F of FS_)if(F!==FB1)O_(F,'x',HB,DWX,.7,.68,.91,{k:'dw'});for(const F of[...TF,F6,F2,FB1])for(const s of[-1,1])gapO(F,'x',HB,s*1.9,1.6,2.4);for(const F of[F1,F2,F3,F4,FB1])doorO(F,'x',CN,0,`Util_${F.id}_Door`,'Util'+F.id,PI,{...staff,w:1.3,steel:F===FB1?1:0,sign:[{'1F':'清掃用具室','2F':'食器洗浄','B1':'清掃用品倉庫'}[F.id]||'設備室',...stf]});
 for(const F of[F3,F4,F1,F2])for(const x of[-6.7,-3.6,0,3.6,6.7])if(!(F===F1&&!x))winO(F,'x',-ZT,x,1.5,F.n<4?2.9:2.4,F.n<4?.6:.4,`Corr${F.id}_N_${x}`);for(const F of[F3,F4,F5,F6])for(const x of F===F5?[-6.7,-3.4,0,3.4,6.7]:F===F6?[-3.4,0,3.4]:[-6.7,-3.4,0,3.4,6.7])winO(F,'x',ZT,x,1.9,F===F3?2.55:2.8,.3,`Corr${F.id}_S_${x}`);
 for(const r of ROOMS_){const d=roomDoor(r);O_(r.F,d.ax,d.c,d.a,1.3,2.26,0,{k:'rdoor',r});if(r.cls==='suite')continue;const X=r.s*XO(r.F),w=(v,wd,h,s,id,o)=>winO(r.F,'z',X,r.Z(v),wd,h,s,`${r.k}_${id}`,{r,cur:1,...o});
  if(r.cls==='dlx'){w(2.75,2.3,2.5,.3,'Win1',{main:1});w(5.85,1.7,2.5,.3,'Win2')}else{O_(r.F,'z',X,r.Z(2.7),2.5,2.6,0,{k:'balc',r,arch:1});w(5.85,1.8,2.7,.35,'Win2')}
  if(r.b!==1)winO(r.F,'x',r.b?ZT:-ZT,r.X(r.F===F3?4.0:4.9),1.4,1.3,1.55,`${r.k}_Win3`,{r,arch:0})}
 {const [r1,r2,r3]=[501,502,503].map(n=>ROOMS_.find(r=>r.no===n)),w=(ax,c,a,wd,r,id,o)=>winO(F5,ax,c,a,wd,2.8,.3,`Room${r.no}_${id}`,{r,cur:1,...o});
  w('z',-X4,.9,1.8,r1,'W1');w('z',-X4,3.5,1.8,r1,'W2');O_(F5,'z',-X4,6.7,2.6,2.7,0,{k:'balc',r:r1,arch:1});w('z',-X4,9.6,1.9,r1,'W3',{main:1});w('x',ZT,-11.6,2.2,r1,'S1');w('x',ZT,-13.9,1.4,r1,'S2',{arch:1});OL.pop();
  w('z',-X4,-3.2,1.9,r2,'W1',{main:1});O_(F5,'z',-X4,-5.45,1.8,2.7,0,{k:'balc',r:r2,arch:1});w('z',-X4,-9.5,1.9,r2,'W2');w('x',-ZT,-12.4,2.2,r2,'N1');for(const x of[-4,-1.6])winO(F5,'x',-ZT,x,1.8,2.8,.3,'Room502L_N'+x,{r:r2,z:'Room502L'});gapO(F5,'z',-CX,-10.15,1.9,2.6);
  w('z',X4,-3.2,1.9,r3,'E1');w('z',X4,-5.45,1.7,r3,'E2',{main:1});w('z',X4,-9.5,1.9,r3,'E3');w('x',-ZT,12.4,2.2,r3,'N1');for(const x of[1.6,4])winO(F5,'x',-ZT,x,1.8,2.8,.3,'Room503L_N'+x,{r:r3,z:'Room503L'});gapO(F5,'z',CX,-10.15,1.9,2.6);O_(F5,'x',HA,12.4,2.6,2.7,0,{k:'balc',r:r3,arch:1})}
 doorO(F5,'z',XI,8.2,'Lounge5_Door','Lounge5',PI/2,{w:1.4,dc:0x4a2a72,glassH:1.3,sign:['書斎ラウンジ','#3a2058','#f6dc9a']});winO(F5,'x',ZT,11.6,2.2,2.8,.3,'Lounge5_S');for(const z of[7,9.6])winO(F5,'z',X4,z,1.9,2.8,.3,'Lounge5_E'+z);for(const z of[.9,3.5])O_(F5,'z',X4,z,2.0,2.9,0,{k:'arcO'});
 /* 1階 */O_(F1,'x',ZS,0,3.0,3.1,0,{k:'auto'});for(const s of[-1,1]){for(const x of[3.4,6.2])winO(F1,'x',ZS,s*x,1.7,3.0,.5,'Lobby_S_'+s*x);for(const x of[10.2,13,15.8])winO(F1,'x',ZS,s*x,1.8,3.0,.5,'F1_S_'+s*x)}
 for(const z of[10.4,13.2])winO(F1,'z',-XW,z,1.8,3.0,.5,'Cafe_W_'+z);doorO(F1,'z',-XW,16.6,'Cafe_Terrace_Door','Cafe',-PI/2,{w:1.5,h:2.5,dc:0x1f6a72,glassH:1.6,ext:1,sign:['中庭','#136a78','#fff2cc']});winO(F1,'z',-XW,18.9,1.5,3.0,.5,'Cafe_W_18');
 doorO(F1,'z',-XW,3.6,'Market_Court_Door','Market',-PI/2,{w:1.6,h:2.5,dc:0x8a4a2a,glassH:1.6,ext:1,sign:['中庭','#136a78','#fff2cc']});for(const z of[-.9,1.3,5.8])winO(F1,'z',-XW,z,1.4,2.8,.6,'Market_W_'+z);winO(F1,'z',-XW,-4.4,1.6,1.3,1.8,'Store1_W',{arch:0});doorO(F1,'z',-XW,-9,'Recv_Door','Recv',-PI/2,{w:1.9,h:2.4,ext:1,steel:1,sign:['食材 搬入口','#1f6a4a','#fff']});for(const x of[-15.4,-11])winO(F1,'x',-ZT,x,1.7,1.3,1.8,'Recv_N_'+x,{arch:0});
 for(const z of[16,18.6,10.2,13])winO(F1,'z',XW,z,1.8,3.0,.5,'F1_E_'+z);doorO(F1,'z',XW,5.4,'Tour_Door','Tour',PI/2,{w:1.6,h:2.5,ext:1,dc:0x8a4a2a,glassH:1.6,sign:['砂漠へ','#b85a24','#fff2cc']});for(const z of[3.2,7.5])winO(F1,'z',XW,z,1.3,2.8,.6,'Tour_E_'+z);winO(F1,'z',XW,-4.4,1.5,1.3,1.6,'Aid_E',{arch:0});for(const z of[-10,-8])winO(F1,'z',XW,z,1.2,2.2,1.2,'Exh_E_'+z);for(const x of[10.5,15.4])winO(F1,'x',-ZT,x,1.7,2.4,1.1,'Exh_N_'+x);
 doorO(F1,'x',-ZT,0,'North_Door','CorrN1F',PI,{w:1.7,h:2.4,ext:1,dc:0x6a4024,glassH:1.2,sign:['果樹園','#1f6a4a','#fff2cc']});
 for(const x of[1.9])doorO(F1,'x',HB,x,'Office_Door','Office',PI,{...staff,w:1.3,sign:['ホテル管理室',...stf]});
 gapO(F1,'z',-XI,18.75,2.7,3.0);doorO(F1,'z',-XI,15.9,'BackOf_Door','BackOf',-PI/2,{w:1.05,dc:WAL2,sign:['従業員専用',...stf]});doorO(F1,'x',CS,-9.6,'BackOf_N','BackOf',PI,{...staff,w:1.1,sign:['従業員通路',...stf]});doorO(F1,'z',-XI,7.95,'StaffP_Door','StaffP',-PI/2,{...staff,w:1.1,sign:['従業員通路',...stf]});doorO(F1,'z',-11.2,7.95,'MStore_Door','MStore',-PI/2,{...staff,w:1.1,sign:['市場倉庫',...stf]});gapO(F1,'z',-11.2,18.75,2.5,2.9);
 gapO(F1,'z',-XI,4.4,2.6,2.9);gapO(F1,'z',-XI,-.6,2.2,2.9);doorO(F1,'z',-XI,-4.4,'Store1_Door','Store1',-PI/2,{...staff,w:1.6,sign:['食材保管',...stf]});gapO(F1,'x',-6.6,-12.4,2.0,2.5);doorO(F1,'z',-XI,-8,'Recv_In','Recv',-PI/2,{...staff,w:1.6,sign:['搬入口',...stf]});
 gapO(F1,'z',XI,17.6,3.2,3.0);gapO(F1,'z',XI,11.6,2.4,2.9);gapO(F1,'x',14.4,14.6,2.2,2.9);gapO(F1,'z',XI,5.4,2.6,2.9);doorO(F1,'z',XI,-.1,'Luggage_Door','Luggage',PI/2,{w:1.6,dc:WAL2,sign:['荷物預かり所',...gs]});for(const [z,l,c] of[[-3.4,'紳士','#22305e'],[-5.5,'婦人','#8a1f34']])O_(F1,'z',XI,z,1.1,2.2,0,{k:'door',id:'WC1_Door_'+(z>-4?'M':'W'),z:'WC1',ry:PI/2,sign:[l,c,'#fff2cc'],dc:WAL2});doorO(F1,'x',-2.2,15.6,'Aid_Door','Aid',PI,{dc:0xf0ece0,sign:['救護室','#f4f0e6','#b02a2a']});gapO(F1,'z',XI,-9,2.2,2.8);
 /* 2階 */gapO(F2,'z',-XI,-3.7,1.8,2.5);O_(F2,'x',ZK,-13.3,5.5,1.65,.92,{k:'pass'});gapO(F2,'x',ZK,-9.1,1.4,2.5);O_(F2,'x',ZK,-17,1.3,1.0,.92,{k:'pass'});gapO(F2,'z',-XI,3.6,1.7,2.6);gapO(F2,'z',-XI,10.1,2.4,3.0);doorO(F2,'z',-12.6,17.2,'VIP_Door','VIP',-PI/2,{w:1.3,dc:0x7a1a2c,sign:['VIP',...gs]});for(const z of[1.2,3.7,6.2,8.7,13.6])winO(F2,'z',-XW,z,1.7,3.0,.45,'Rest_W_'+z);doorO(F2,'z',-XW,11.2,'Terrace_Door','Restaurant',-PI/2,{w:1.5,h:2.5,dc:0x7a3a24,glassH:1.7,ext:1,sign:['テラス席',...gs]});winO(F2,'z',-XW,17.9,1.8,3.0,.45,'VIP_W');winO(F2,'x',ZS,-15.3,2.2,3.0,.45,'VIP_S');winO(F2,'x',ZS,-10.3,2.2,3.0,.45,'Rest_S');for(const z of[-9.6,-6.4,-3.2])winO(F2,'z',-XW,z,1.6,1.2,1.95,'Kit_W_'+z,{arch:0});
 for(const x of[-6.4,-3.2,0,3.2,6.4])winO(F2,'x',ZS,x,1.9,3.0,.5,'Gallery_S_'+x);
 gapO(F2,'z',XI,10.1,2.4,3.0);gapO(F2,'z',XI,16.8,2.0,2.8);gapO(F2,'z',XI,1.2,1.7,2.5);gapO(F2,'x',3.4,10.2,1.8,2.5);doorO(F2,'x',3.4,15.6,'AV_Door','AVRoom',PI,{...staff,sign:['照明・音響',...stf]});doorO(F2,'z',XI,-3.6,'Green_Door','Green',PI/2,{dc:WAL2,sign:['控室',...gs]});doorO(F2,'z',13.6,-3.6,'Decor_Door','Decor',PI/2,{...staff,w:1.4,sign:['装飾品保管庫',...stf]});for(const [z,l,c] of[[-7.4,'紳士','#22305e'],[-10,'婦人','#8a1f34']])O_(F2,'z',XI,z,1.1,2.2,0,{k:'door',id:'WC2_Door_'+(z>-8?'M':'W'),z:'WC2',ry:PI/2,sign:[l,c,'#fff2cc'],dc:WAL2});
 for(const z of[6.4,9,14,16.6])winO(F2,'z',XW,z,1.8,3.0,.45,'Banq_E_'+z);doorO(F2,'z',XW,11.5,'Banq_Terrace','Banquet',PI/2,{w:1.5,h:2.5,dc:0x7a3a24,glassH:1.7,ext:1,sign:['テラス',...gs]});for(const x of[10.6,13,15.4])winO(F2,'x',ZS,x,1.8,3.0,.45,'Banq_S_'+x);winO(F2,'z',XW,-6,1.6,1.2,1.95,'Decor_E',{arch:0});
 /* 6階 */doorO(F6,'x',-5.8,-7,'Change_Door','Change',PI,{w:1.4,dc:0x2f8aa0,glassH:1.2,sign:['更衣室','#1f6a84','#eafaff']});doorO(F6,'z',-CX,-10.15,'PoolM_W','PoolM',-PI/2,{...staff,sign:['水質管理室',...stf]});doorO(F6,'z',CX,-10.15,'PoolM_E','PoolM',PI/2,{...staff,sign:['水質管理室',...stf]});doorO(F6,'x',CN,0,'Util_6F_Door','Util6F',PI,{...staff,w:1.3,sign:['プール用品庫',...stf]});for(const s of[-1,1]){const o=gapO(F6,'z',s*CX,10.1,2.0,2.8)}
 gapO(F6,'x',HB,8.4,2.2,2.7);for(const [ax,c,a,id,l,ry] of[['z',11,-6.2,'Steam','スチームバス',PI/2],['z',11,-9.8,'Sauna','サウナ',PI/2],['z',9.6,-9.6,'Bedrock','岩盤浴',-PI/2],['z',9.6,-6.3,'Massage','マッサージ',-PI/2]])doorO(F6,ax,c,a,id+'_Door','Spa',ry,{w:1.0,h:2.15,dc:/Sa|Be/.test(id)?0xa8703a:0x3f8a94,glassH:/St|Sa/.test(id)?1.3:0,sign:[l,'#1f4a5a','#eafaff']});
 for(const z of[-10,-6.2])winO(F6,'z',X4,z,1.4,1.1,1.7,'Spa_E_'+z,{arch:0,frost:1});for(const z of[-2.8,-.4])winO(F6,'z',X4,z,1.8,2.9,.3,'Spa_E_'+z);for(const x of[7.4,13])winO(F6,'x',-ZT,x,1.4,1.1,1.7,'Spa_N_'+x,{arch:0,frost:1});for(const x of[-13.4,-10.4,-7.4])winO(F6,'x',-ZT,x,1.4,1.1,1.7,'Change_N_'+x,{arch:0,frost:1});for(const z of[3.2,6,8.8])winO(F6,'z',X4,z,2.0,2.9,.25,'Lounge_E_'+z);for(const x of[7.4,10.3,13.2])winO(F6,'x',ZT,x,2.0,2.9,.25,'Lounge_S_'+x);
 for(const z of[-3.6,-.6,2.4,5.4,8.4])O_(F6,'z',-X4,z+.7,2.3,2.9,0,{k:'arcO'});for(const x of[-13.2,-10.3,-7.4])O_(F6,'x',ZT,x,2.3,2.9,0,{k:'arcO'});
 /* 屋上 */for(const s of[-1,1])doorO(FR,'z',s*CX,0,'Roof_Door_'+(s<0?'W':'E'),'HallR',s*PI/2,{w:1.6,h:2.25,glassH:1.2,dc:0x22305e,ext:1,sign:[s<0?'星空レストラン':'ヘリポート','#22305e','#ffe6a0']});gapO(FR,'x',HB,2.2,1.8,2.4);doorO(FR,'z',-CX,3.03,'RoofBar_Door','NookWR',-PI/2,{w:.85,h:2.15,ext:1,dc:0x22305e,sign:['従業員専用',...stf]});doorO(FR,'z',CX,4,'VipWait_Door','VipWait',PI/2,{w:1.4,ext:1,dc:0x22305e,glassH:1.2,sign:['VIP','#22305e','#ffe6a0']});doorO(FR,'x',CN,0,'Util_R_Door','UtilR',PI,{steel:1,ext:1,sign:['昇降機械室','#d9b23c','#1d1a14']});
 /* 地下1階 */{const d=(ax,c,a,id,z,ry,l,o)=>doorO(FB1,ax,c,a,id,z,ry,{steel:1,w:1.3,sign:[l,'#2c4458','#e8f0f4'],...o}),W=-PI/2,Q=PI/2;d('z',-XI,-7.4,'FoodB_Door','FoodB',W,'食材倉庫',{w:1.6});d('z',-XI,0,'Water_Door','Water',W,'水道管理室');d('z',-XI,7,'Elec_Door','Elec',W,'電気室',{sign:['⚠ 電気室','#d9b23c','#1d1a14']});d('x',10.2,-12.4,'Hvac_Door','Hvac',0,'空調設備室');d('z',XI,-7.9,'Dock_Door','Dock',Q,'搬入場',{w:1.9});d('z',XI,-2.4,'Trash_Door','Trash',Q,'ゴミ集積所',{w:1.6});d('x',-4.4,12,'Trash_Dock','Trash',0,'ゴミ集積所',{w:1.6});d('z',XI,2.6,'Break_Door','Break',Q,'休憩室');d('z',XI,8.4,'LockerB_Door','LockerB',Q,'ロッカー');d('z',XI,13.6,'Archive_Door','Archive',Q,'呪物保管庫',{sign:['呪物保管庫','#4a2a5e','#f0dcff']});d('x',ZT,-5.6,'Exorcism_Door','Exorcism',0,'除霊装備室',{sign:['除霊装備室','#4a2a5e','#f0dcff']});d('x',ZT,5.4,'Security_Door','Security',0,'セキュリティ');doorO(FB1,'x',ZT,0,'Descent_Door','Descent',0,{steel:1,w:1.7,h:2.3,sign:['立入注意　地下遺跡','#7a2a1a','#ffe0a0']});O_(FB1,'z',XW,-7.9,5.0,3.0,0,{k:'hole'});gapO(FB1,'x',ZB1,0,5.4,3.0).k='hole'}}
/* 自動でつながりを拾えない所(壁のない口) */
const XEDGE=[];for(const F of FS_){const n=F.id,h='Hall'+(F===FR?'R':n);for(const s of['W','E']){const c='Corr'+s+n;if(zones[c]){XEDGE.push([h,c]);for(const d of['N','S'])if(zones['Corr'+d+n])XEDGE.push([c,'Corr'+d+n]);if(F===F1||F===F2)XEDGE.push([c,'Lobby'])}}}
XEDGE.push(['Hall6F','Pool'],['Hall6F','Spa'],['Descent','RuinGate'],['RuinGate','RuinHall'],['RuinHall','RuinHypo'],['RuinHall','RuinTomb'],['RuinHypo','RuinWater'],['RuinWater','RuinHall'],['RuinTomb','RuinAltar'],['RuinAltar','RuinHall'],['RuinHall','Temple'],['Temple','Treasure'],['Temple','Secret'],['Secret','RuinWater'],['Dock','Ramp'],['Lobby','CafeB']);

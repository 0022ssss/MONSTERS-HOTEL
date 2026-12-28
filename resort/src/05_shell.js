/* ============================================================
   05 SHELL — ランク4 RESORT の躯体(地上4階・地下1階)
   南(+Z)=車寄せ・駐車場 / 北(-Z)=ゲレンデ・湖
   中央本館 x -9..9   z -18..0    1〜3階はロビーの吹き抜け、4階は展望ラウンジ、正面に時計塔
   階段塔   x ±(9..15.4) z -8.6..-2.6  昇降機と階段。東=宿泊客用 / 西=従業員用(地下まで)
   客室棟   x ±(9..26)  z -18..-8.6   2階・3階に客室4室ずつ
   東の増築 x 26..34.5  z -18..-8.6   105・205・305。1階は渡り廊下から、2・3階は東廊下の先から入る
   渡り廊下 x 26..37 → スパ別館 x 37..54 → 露天風呂
   ============================================================ */
const g_env=G('Environment'),g_bld=G('Building'),g_f0=G('Basement'),g_f1=G('Floor_01'),g_f2=G('Floor_02'),g_f3=G('Floor_03'),g_f4=G('Floor_04'),g_spa=G('Spa_Annex'),g_lodge=G('Ski_Lodge'),g_st=G('Stairs'),g_roof=G('Roof'),g_fur=G('Furniture'),g_itm=G('InteractableItems'),g_nav=G('Navigation');
F0.g=FBB.g=g_f0;F1.g=FX.g=g_f1;F2.g=g_f2;F3.g=g_f3;F4.g=g_f4;FS.g=FP.g=FW.g=g_spa;FL_.g=g_lodge;
g_bld.add(g_f0,g_f1,g_f2,g_f3,g_f4,g_spa,g_lodge,g_st,g_roof);root.add(g_env,g_bld,g_fur,g_itm,g_nav);
const DW=0x4a2c1b,TR=0x4e2f1d,REDW=0x6a3c22,OAK=0x8f6038,HONEY=0xb07f4a,BRASS=0xc49f58,IVORY=0xefe4cc,STONE=0xa39d92,BORD=0x6e1f26,PINE=0x28483a,CREAM=0xe9dcc0,TEAL=0x3c4f48,SNOWC=0xe9eef5;
const zones={};let Z=null;
function zone_(k,label,b,F,extra={}){const box=[[b[0],F.y0-.12,b[2]],[b[1],extra.top??F.y1-.02,b[3]]],par=G(k);F.g.add(par);const f=G('F_'+k),i=G('I_'+k);g_fur.add(f);g_itm.add(i);zones[k]={k,label,box,F,shell:par,f,i,g:[f,i],hero:null,...extra};return zones[k]}
const inZone=k=>{Z=zones[k];setF(Z.F);return Z};
const P=(o,x,y,z,ry=0)=>{at(o,x,y,z,ry);(o.userData.item?.kind==='prop'?Z.i:Z.f).add(o);return o};
const PS=(o,x,y,z,ry=0)=>{at(o,x,y,z,ry);Z.shell.add(o);return o};
const slabCol=(x0,x1,y0,y1,z0,z1)=>addCol(x0,x1,y0,y1,z0,z1,'floor');
const fq=(b,m,c,x0,x1,z0,z1,y=FY)=>floorQ(b,m,c,x0,x1,z0,z1,y),cq=(b,c,x0,x1,z0,z1,m='plaster',y=CEIL)=>b.quad(m,c,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]);
const face=(b,ax,a0,a1,c,y0,y1,ops,F,s)=>wall(b,ax,a0,a1,c,c,y0,y1,ops,s>0?F:null,s>0?null:F,{col:false,rev:null});
const shadeAO=(name,list)=>{const a=new AO();for(const r of list)a.room(...r);return a.build(name)};
const casing=(b,ax,a0,a1,c0,c1,y0,y1,col_=TR)=>{const t=c1-c0,m=(c0+c1)/2;for(const s of[-1,1]){const z=m+s*(t/2+.014);const put=(a,y,w,h,d=.03)=>ax==='x'?b.box('wood',col_,[w,h,d],[a,y,z],{ch:.009,wear:.35}):b.box('wood',col_,[d,h,w],[z,y,a],{ch:.009,wear:.35});put(a0-.055,(y0+y1)/2+.03,.13,y1-y0+.06);put(a1+.055,(y0+y1)/2+.03,.13,y1-y0+.06);put((a0+a1)/2,y1+.07,a1-a0+.3,.17,.04);put((a0+a1)/2,y1+.17,a1-a0+.38,.045,.07)}};
/* 丸太や角材の梁。端に面取り */
const beam=(b,A,Bq,w=.2,h=.26,c=DW,o={})=>slopeBox(b,'woodraw',c,w,h,A,Bq,{ch:.022,wear:.35,...o});
const slopeBox=(b,m,c,w,h,A,Bq,o)=>{const a=new THREE.Vector3(...A),d=new THREE.Vector3(...Bq).sub(a),L=d.length(),ry=Math.atan2(d.x,d.z),rx=-Math.asin(clamp(d.y/L,-1,1));b.push((A[0]+Bq[0])/2,(A[1]+Bq[1])/2,(A[2]+Bq[2])/2,ry,rx);b.box(m,c,[w,h,L],[0,0,0],o||{ch:.008,wear:.3});b.pop()};
/* 鍛冶屋風の木と鉄の手すり。親柱に山の彫り */
function balustrade(b,ax,a0,a1,c,y,{h=1.0,hit=true,ends=true,snow=0,m0=OAK}={}){const L=a1-a0;if(L<.05)return;const pt=(a,yy,d=0)=>ax==='x'?[a,yy,c+d]:[c+d,yy,a],sz=(l,hh,t)=>ax==='x'?[l,hh,t]:[t,hh,l],rot=q=>ax==='x'?[0,0,q]:[q,0,0];
 b.box('wood',m0,sz(L,.075,.13),pt((a0+a1)/2,y+h),{ch:.026,wear:.5}).box('wood',DW,sz(L,.05,.07),pt((a0+a1)/2,y+h-.13),{ch:.01}).box('wood',DW,sz(L,.07,.08),pt((a0+a1)/2,y+.11),{ch:.012});
 const k=Math.max(1,Math.round(L/1.5)),w=L/k;for(let i=0;i<k;i++){const m=a0+(i+.5)*w,n=Math.max(2,Math.round((w-.24)/.15));for(let j=0;j<=n;j++){const u=a0+i*w+.12+(w-.24)*j/n;if(Math.abs(u-m)<.2&&w>.9)continue;b.box('metal',0x2b2826,sz(.018,h-.28,.018),pt(u,y+.13+(h-.26)/2),{ch:.003})}
  if(w>.9){/* 中央の飾り:山形の鍛鉄 */for(const e of[-1,1]){b.box('metal',0x2b2826,sz(.02,.5,.02),pt(m+e*.09,y+.47),{r:rot((ax==='x'?1:-1)*e*.36),ch:.003})}b.box('metal',BRASS,sz(.1,.1,.02),pt(m,y+.3),{r:rot(PI/4),ch:.004}).box('metal',0x2b2826,sz(.36,.018,.018),pt(m,y+.5),{ch:.002})}}
 if(ends)for(let i=0;i<=k;i++){const a=a0+i*w;if(i%2&&i!==k&&k>2)continue;b.box('wood',m0,sz(.14,h+.12,.14),pt(a,y+(h+.12)/2),{ch:.02,wear:.45}).box('wood',DW,sz(.18,.05,.18),pt(a,y+h+.14),{ch:.016,wear:.4}).lathe('wood',m0,[[.05,0],[.075,.03],[.07,.08],[.03,.12],[0,.125]],pt(a,y+h+.16),10)}
 if(snow)b.box('snow',SNOWC,sz(L+.04,snow,.17),pt((a0+a1)/2,y+h+.035+snow/2),{ch:.03,wear:0});
 if(hit)ax==='x'?addCol(a0,a1,y,y+h+.1,c-.06,c+.06,'rail'):addCol(c-.06,c+.06,y,y+h+.1,a0,a1,'rail')}
/* ---- 仕上げ ---- */
const T_=(base,crown,rail=true)=>({base,crown,rail});
const FIN={
 lobby:F=>({m:'plank',c:0xa88760,low:{m:'ashlar',c:0xa8a196,h:F.fy+1.15},trim:{base:DW,rail:true}}),
 lobbyUp:F=>({m:'plank',c:0xa88760,low:{m:'wood',c:0x6a4128,h:F.fy+1.0},trim:{base:DW,rail:true}}),
 hall2:F=>({m:'damask',c:0xdccfa8,low:{m:'wood',c:0x6a3f28,h:F.fy+1.0},trim:T_(DW,0x7a4a2c)}),
 hall3:F=>({m:'damask',c:0xc9b394,low:{m:'wood',c:0x4c2a1b,h:F.fy+1.0},trim:T_(0x331c11,0x5a3320)}),
 rest:F=>({m:'log',c:0xa87848,low:{m:'wood',c:0x5a3520,h:F.fy+.95},trim:T_(DW,DW)}),
 office:F=>({m:'damask',c:0xc7c2a0,low:{m:'wood',c:0x4c2f1e,h:F.fy+1.05},trim:T_(0x331c11,0x5a3a26)}),
 kitchen:F=>({m:'plaster',c:0xe6e3da,low:{m:'tile',c:0xe6ebea,h:F.fy+1.9},trim:{crown:0xd8d4c8}}),
 back:F=>({m:'plaster',c:0xd3ccb6,low:{m:'plaster',c:0x5f7a6a,h:F.fy+1.15},trim:{base:0x4a463e}}),
 plant:F=>({m:'concrete',c:0x9b978d,low:{m:'concrete',c:0x6f7a70,h:F.fy+1.2}}),
 cellar:F=>({m:'stone',c:0x7d776c}),
 wc:F=>({m:'plaster',c:0xeadfc8,low:{m:'tile',c:0x6f8f80,h:F.fy+1.4},trim:{crown:IVORY}}),
 lounge:F=>({m:'damask',c:0x5c7364,low:{m:'wood',c:0x4a2a1a,h:F.fy+1.05},trim:T_(0x2f1a10,0x6a4226)}),
 spa:F=>({m:'plank',c:0xc99f6c,low:{m:'ashlar',c:0x8f9692,h:F.fy+1.0},trim:{rail:true,base:0x5a3a24}}),
 pool:F=>({m:'plank',c:0xc39866,low:{m:'tile',c:0x5f8a8c,h:F.fy+1.5}}),
 sauna:F=>({m:'plank',c:0xd0a066}),
 lodge:F=>({m:'log',c:0xb58550,low:{m:'wood',c:0x6a4128,h:F.fy+.95},trim:{base:DW}}),
 clock:F=>({m:'woodraw',c:0x7a5638})};
/* 外壁:1階は大きな天然石、上は濃い板張り */
const EXT=F=>F===F1||F===FX||F===FS||F===FP?{m:'ashlar',c:0xa59f95}:F===FL_?{m:'log',c:0x8a5c38,low:{m:'ashlar',c:0xa59f95,h:.95}}:F===F4?{m:'siding',c:0x6b4129}:{m:'siding',c:0x7a4b30};
/* ============================================================
   壁と開口の台帳
   ============================================================ */
const WL=[],OL=[];
const W_=(F,ax,a0,a1,c,t=.16,ext=0)=>WL.push({F,ax,a0,a1,c,t,ext});
const O_=(F,ax,c,a,w,h=2.1,s=0,o={})=>{const q={F,ax,c,a0:a-w/2,a1:a+w/2,y0:F.fy+s,y1:F.fy+s+h,a,w,h,s,...o};OL.push(q);return q};
const opsOn=(F,ax,c,a0,a1)=>OL.filter(o=>o.F===F&&o.ax===ax&&Math.abs(o.c-c)<.02&&o.a0>=a0-.01&&o.a1<=a1+.01);
const wallAt=(F,ax,c,a0,a1)=>WL.find(w=>w.F===F&&w.ax===ax&&Math.abs(w.c-c)<.02&&w.a0<=a0+.35&&w.a1>=a1-.35);
/* 部屋の内側4面。box=壁芯の座標。fl:床を張る階(省略時は自分) */
function roomIn(b,F,fin,[x0,x1,z0,z1],{skip='',floor,ceil=IVORY,ceilM='plaster'}={}){const S=fin?.(F),th=(ax,c,a0,a1)=>{const w=wallAt(F,ax,c,a0,a1)||WL.find(w=>w.ax===ax&&Math.abs(w.c-c)<.02&&w.F.y0<F.ce-.5&&w.F.y1>F.fy+.5&&Math.min(w.a1,a1)-Math.max(w.a0,a0)>.4);return w?w.t/2:0};
 const tn=th('x',z0,x0,x1),ts=th('x',z1,x0,x1),tw=th('z',x0,z0,z1),te=th('z',x1,z0,z1),X0=x0+tw,X1=x1-te,Z0=z0+tn,Z1=z1-ts;
 if(S){if(!skip.includes('n'))face(b,'x',X0,X1,Z0,F.fy,F.ce,opsOn(F,'x',z0,x0,x1),S,1);if(!skip.includes('s'))face(b,'x',X0,X1,Z1,F.fy,F.ce,opsOn(F,'x',z1,x0,x1),S,-1);if(!skip.includes('w'))face(b,'z',Z0,Z1,X0,F.fy,F.ce,opsOn(F,'z',x0,z0,z1),S,1);if(!skip.includes('e'))face(b,'z',Z0,Z1,X1,F.fy,F.ce,opsOn(F,'z',x1,z0,z1),S,-1)}
 if(floor)fq(b,floor[0],floor[1],x0,x1,z0,z1,F.fy);if(ceil!==null)cq(b,ceil,X0,X1,Z0,Z1,ceilM,F.ce);return[X0,X1,Z0,Z1]}
/* ---------- 区画の定義 [x0,x1,z0,z1] ---------- */
const NZ=-17.9,EX=25.9,SZW=-8.7,XE=34.5,EXX=34.4;/* XE/EXX … 東の増築の端(外面/壁芯) *//* 外周の壁芯:北 / 東西 / 棟の南 */
zone_('Lobby','グランドロビー',[-9,9,-18,0],F1,{top:11.5});
zone_('Baggage','荷物預かり室',[-12.2,-9,-5.8,-2.6],F1);zone_('Bell','ベルデスク',[9,12.2,-5.8,-2.6],F1);
zone_('Corr1W','従業員通路',[-26,-9,-10.8,-8.6],F1);zone_('Corr1E','東廊下',[9,26,-10.8,-8.6],F1);
zone_('Restaurant','メインレストラン',[-19,-9,-25,-10.8],F1);zone_('Kitchen','厨房',[-26,-19,-25,-10.8],F1);
zone_('Office','支配人室',[-21,-15.4,-8.6,-4],F1);zone_('Delivery','食材搬入口・ゴミ集積場',[-26,-21,-8.6,-4],F1);
zone_('Security','防災センター',[9,13.4,-18,-10.8],F1);zone_('Staff','スタッフ休憩室',[13.4,18,-18,-10.8],F1);zone_('Locker','従業員更衣室',[18,21.2,-18,-10.8],F1);zone_('SkiExit','スキー出口',[21.2,26,-18,-10.8],F1);zone_('WC','お手洗い',[15.4,20,-8.6,-4],F1);
zone_('StairS','従業員階段',[-15.4,-12.2,-8.6,-2.6],F1,{});zones.StairS.box=[[-15.4,-3.6,-8.6],[-12.2,15.1,-2.6]];
zone_('StairG','東階段',[12.2,15.4,-8.6,-2.6],F1,{});zones.StairG.box=[[12.2,0,-8.6],[15.4,15.1,-2.6]];
zone_('LiftS','業務用エレベーター',[-12.2,-9,-8.6,-5.8],F1);zones.LiftS.box=[[-12.2,-3.9,-8.6],[-9,15.1,-5.8]];
zone_('LiftG','エレベーター',[9,12.2,-8.6,-5.8],F1);zones.LiftG.box=[[9,-.4,-8.6],[12.2,15.1,-5.8]];
for(const [F,n] of[[F2,2],[F3,3]]){zone_('Corr'+n+'W',n+'階 西廊下',[-26,-9,-10.8,-8.6],F);zone_('Corr'+n+'E',n+'階 東廊下',[9,XE,-10.8,-8.6],F);zone_('Linen'+n,n+'階 リネン庫',[-18.2,-15.4,-8.6,-4],F);zone_('Clean'+n,n+'階 清掃用具室',[-21,-18.2,-8.6,-4],F)}
zone_('Lounge4','展望ラウンジ',[-9,9,-18,-6.4],F4);zone_('Hall4E','4階 ホール',[9,15.4,-10.8,-8.6],F4);zone_('Hall4W','4階 配膳室',[-15.4,-9,-10.8,-8.6],F4);zone_('Clock','時計塔 点検通路',[-2.6,2.6,-6.4,-1.4],F4,{top:21});
/* 地下 */
zone_('CorrB','地下通路',[-26,9,-10.8,-8.6],F0);zone_('Boiler','ボイラー室',[-9,9,-18,-10.8],FBB);zone_('LaundryB','大型洗濯室',[-17.5,-9,-18,-10.8],F0);zone_('Storage','地下倉庫',[-26,-17.5,-18,-10.8],F0);zone_('Equip','設備管理室',[-9,-1,-8.6,-2.6],F0);zone_('Gen','発電機室',[-1,9,-8.6,-2.6],F0);
/* スパ・渡り廊下・ロッジ */
zone_('Passage','ガラスの渡り廊下',[26,37,-10.9,-8.5],FW);
zone_('SpaHall','スパ 受付',[37,45,-12,-4.5],FS);zone_('Change','更衣室',[45,54,-12,-7.8],FS);zone_('Massage','マッサージルーム',[45,51,-7.8,-4.5],FS);zone_('PoolHall','温水プール',[37,50,-21.5,-12],FP);zone_('Sauna','サウナ',[50,54,-15.2,-12],FS);zone_('ColdBath','水風呂',[50,54,-18.6,-15.2],FS);
zone_('Lodge','スキーロッジ',[6,20,-42,-33],FL_);zone_('FirstAid','救護室',[16.4,20,-42,-38.4],FL_);
/* 客室 */
const RW=8.5,ROOMS_=[];
const mkRoom=(F,x,m,no)=>{const k='Room'+no;ROOMS_.push({no,k,F,x,m,state:{door:0,lit:true,clean:true,guest:null}});zone_(k,no+'号室',[x,x+RW,-18,-10.8],F);const bx=m?[x+RW-3.4,x+RW]:[x,x+3.4];zone_(k+'_Bath',no+'号室 浴室',[...bx,-14,-10.8],F,{bath:k});for(const q of['g','f','i','shell'])zones[k+'_Bath'][q]=zones[k][q]};
for(const F of[F2,F3])[[-26,true],[-17.5,false],[9,true],[17.5,false]].forEach(([x,m],i)=>mkRoom(F,x,m,F.n*100+i+1));
/* 増築の3室。これまでの記録の部屋番号がずれないよう、必ず後ろに足す */for(const F of[F1,F2,F3])mkRoom(F,26,false,F.n*100+5);ROOMS_.forEach(r=>r.tw=r.no===202||r.no===105);
const rX=(r,x)=>r.x+(r.m?RW-x:x),BX=r=>r.F===F3?6.5:2.35;/* 2階はバルコニーが浴室側、3階のスイートは寝室側 */
const roomDoorX=r=>rX(r,4.35),roomBalX=r=>rX(r,BX(r)),roomWinX=r=>rX(r,r.F===F3?4.1:6.6);
const LGX=10.6,LSX=-10.6;/* 昇降機の中心 */
function registerWalls(){
 for(const F of[F1,F2,F3]){if(F!==F1)W_(F,'x',-26,-9,NZ,.2,-1);W_(F,'x',-9,9,NZ,.2,-1);W_(F,'x',9,XE,NZ,.2,-1);if(F===F1){W_(F,'z',-18,-10.8,EX,.2);W_(F,'z',-10.8,-8.6,EX,.2,1);W_(F,'z',-18,-10.8,EXX,.2,1);W_(F,'x',26,XE,-10.8)}else{W_(F,'z',-18,-10.8,EX,.2);W_(F,'z',-18,-8.6,EXX,.2,1)}W_(F,'z',-18,-8.6,-EX,.2,-1);
  W_(F,'x',-15.4,-9,-2.7,.2,1);W_(F,'x',9,15.4,-2.7,.2,1);W_(F,'x',-9,9,-.1,.2,1);for(const s of[-1,1])W_(F,'z',-2.6,0,s*9,.2,s);
  /* 塔とロビーの境、廊下の両側 */for(const s of[-1,1]){W_(F,'z',-18,-10.8,s*9,.2);W_(F,'z',-10.8,-8.6,s*9,.2);W_(F,'z',-8.6,-2.6,s*9,.2);W_(F,'z',-8.6,-2.6,s*12.2);W_(F,'z',-8.6,-2.6,s*15.3,.2,F===F1?0:s)}
  W_(F,'x',-26,-9,-10.8);W_(F,'x',9,F===F1?26:XE,-10.8);W_(F,'x',-15.4,-9,-8.6);W_(F,'x',9,15.4,-8.6);W_(F,'x',-21,-15.4,-8.6)}
 /* 1階の張り出しと間仕切り */
 W_(F1,'x',-26,-15.4,-4.1,.2,1);W_(F1,'z',-8.6,-4,-EX,.2,-1);W_(F1,'x',-26,-21,-8.6);W_(F1,'z',-8.6,-4,-21);W_(F1,'x',15.4,20,-8.6);W_(F1,'x',15.4,20,-4.1,.2,1);W_(F1,'z',-8.6,-4,19.9,.2,1);W_(F1,'x',20,26,SZW,.2,1);
 W_(F1,'z',-18,-10.8,-19);/* レストランと厨房の北側の増築 */W_(FX,'x',-26,-8.9,-25,.2,-1);W_(FX,'z',-25,-18,-EX,.2,-1);W_(FX,'z',-25,-18,-9,.2,1);W_(FX,'z',-25,-18,-19);for(const x of[13.4,18,21.2])W_(F1,'z',-18,-10.8,x);
 W_(F1,'x',-12.2,-9,-5.8);W_(F1,'x',9,12.2,-5.8);
 /* 2・3階 */
 for(const F of[F2,F3]){W_(F,'x',-26,-21,SZW,.2,1);W_(F,'x',15.4,XE,SZW,.2,1);W_(F,'x',-21,-15.4,-4.1,.2,1);W_(F,'z',-8.6,-4,-20.9,.2,-1);W_(F,'z',-8.6,-4,-18.2)}
 /* 4階 */
 W_(F4,'x',-9,9,NZ,.2,-1);for(const s of[-1,1]){W_(F4,'z',-18,-10.8,s*8.9,.2,s);W_(F4,'z',-10.8,-8.6,s*8.9,.2);W_(F4,'z',-8.6,-6.4,s*8.9,.2);W_(F4,'z',-6.4,-2.6,s*9.1,.2,-s);W_(F4,'z',-10.8,-2.6,s*15.3,.2,s);W_(F4,'z',-8.6,-2.6,s*12.2)}
 W_(F4,'x',-15.4,-9,-10.7,.2,-1);W_(F4,'x',9,15.4,-10.7,.2,-1);W_(F4,'x',-15.4,-9,-8.6);W_(F4,'x',9,15.4,-8.6);W_(F4,'x',-15.4,-9,-2.7,.2,1);W_(F4,'x',9,15.4,-2.7,.2,1);
 W_(F4,'x',-9,-2.6,-6.5,.2,1);W_(F4,'x',-2.6,2.6,-6.5,.2);W_(F4,'x',2.6,9,-6.5,.2,1);for(const s of[-1,1])W_(F4,'z',-6.4,-1.4,s*2.5,.2,s);W_(F4,'x',-2.6,2.6,-1.5,.2,1);
 /* 地下 */
 W_(F0,'x',-26,-9,NZ,.2);W_(FBB,'x',-9,9,NZ,.2);W_(F0,'z',-18,-8.6,-EX,.2);W_(F0,'x',-26,-15.4,-8.6,.2);W_(F0,'x',-15.4,-9,-8.6);W_(F0,'x',-9,9,-8.6);W_(F0,'x',-26,-9,-10.8);W_(FBB,'x',-9,9,-10.8,.2);W_(F0,'z',-10.8,-8.6,8.9,.2);
 W_(F0,'z',-18,-10.8,-17.5);W_(FBB,'z',-18,-10.8,-9,.2);W_(FBB,'z',-18,-10.8,8.9,.2);W_(F0,'z',-8.6,-2.6,-15.3,.2);W_(F0,'z',-8.6,-2.6,-12.2);W_(F0,'z',-8.6,-2.6,-9,.2);W_(F0,'x',-15.4,9,-2.7,.2);W_(F0,'z',-8.6,-2.6,-1);W_(F0,'z',-8.6,-2.6,8.9,.2);
 /* スパ別館 */
 W_(FP,'x',37,50,-21.4,.2,-1);W_(FP,'z',-21.5,-12,37.1,.2,-1);W_(FP,'z',-21.5,-18.6,49.9,.2,1);W_(FP,'z',-18.6,-12,49.9,.2);W_(FP,'x',37,50,-12,.2);
 W_(FS,'z',-12,-4.5,37.1,.2,-1);W_(FS,'x',37,45,-12,.2);W_(FS,'x',45,54,-12,.2);W_(FS,'x',37,51,-4.6,.2,1);W_(FS,'z',-12,-4.5,45);W_(FS,'x',45,54,-7.8);W_(FS,'z',-7.8,-4.5,50.9,.2,1);W_(FS,'x',51,54,-7.7,.2,1);W_(FS,'z',-12,-7.7,53.9,.2,1);
 W_(FS,'z',-18.6,-12,53.9,.2,1);W_(FS,'z',-18.6,-12,50);W_(FS,'x',50,54,-15.2);W_(FS,'x',50,54,-18.5,.2,-1);
 /* ロッジ */
 W_(FL_,'x',6,20,-41.9,.2,-1);W_(FL_,'x',6,20,-33.1,.2,1);W_(FL_,'z',-42,-33,6.1,.2,-1);W_(FL_,'z',-42,-33,19.9,.2,1);W_(FL_,'z',-42,-38.4,16.4);W_(FL_,'x',16.4,20,-38.4);
}
const TALLX=[-4.75,4.75];
function registerOpenings(){const G_=PINE,win=(F,ax,c,a,w,h,s,z,id,o={})=>O_(F,ax,c,a,w,h,s,{k:'win',z,id,...o}),door=(F,ax,c,a,id,z,ry,o={})=>O_(F,ax,c,a,o.w||1.14,o.h||2.1,0,{k:'door',id,z,ry,...o});
 /* ---- 1階 ---- */
 O_(F1,'x',-.1,0,3.5,2.95,0,{k:'revolve'});door(F1,'x',-.1,3.05,'Entrance_SideDoor','Lobby',0,{w:1.1,h:2.3,sign:['ENTRANCE','#3a2114','#e8c878'],dc:0x5a2a1c,glassH:1.5,ext:1});
 for(const x of[-6.7,-3.6,6.7])win(F1,'x',-.1,x,x===-3.6?1.5:2.4,1.9,.65,'Lobby','Lobby_Front_'+(x===-6.7?1:x<0?2:3),{cur:BORD});
 for(const x of TALLX)for(const F of[F1,F2,F3])O_(F,'x',NZ,x,3.7,F===F1?3.44:F===F2?3.74:2.7,F===F1?.3:0,{k:'tall'});
 for(const F of[F1,F2,F3])for(const s of[-1,1])win(F,'x',NZ,s*7.95,1.3,2.0,.6,'Lobby',`Lobby_North_${F.n}_${s<0?'W':'E'}`,{fixed:1,F_:F});
 O_(F1,'z',-9,-13.9,3.4,2.75,0,{k:'gap'});O_(F1,'z',-9,-9.7,1.3,2.1,0,{k:'door',id:'StaffPass_Door',z:'Corr1W',ry:-PI/2,sign:['STAFF ONLY','#28483a','#f3dfae'],dc:PINE,glassH:.5});O_(F1,'z',9,-9.7,1.96,2.6,0,{k:'gap'});
 door(F1,'z',-9,-4.3,'Baggage_Door','Baggage',-PI/2,{sign:['荷物預かり室'],dc:0x5a3320});O_(F1,'z',9,-4.2,2.2,2.5,0,{k:'gap'});
 door(F1,'x',-10.8,-20.4,'Kitchen_Door','Kitchen',0,{w:1.15,sign:['厨房'],steel:1,glassH:.5});/* 配膳カウンターの大きな開口と、扉のない2つの通路(出る側・戻る側)、食器の返却口 */O_(F1,'z',-19,-15.45,4.7,1.8,.86,{k:'pass'});O_(F1,'z',-19,-11.98,1.7,2.5,0,{k:'gap'});O_(FX,'z',-19,-20.2,1.7,2.5,0,{k:'gap'});O_(FX,'z',-19,-23.3,1.5,.85,.98,{k:'pass'});
 for(const x of[-16.6,-13.6,-10.6])win(FX,'x',-25,x,2.5,2.2,.75,'Restaurant','Restaurant_Window_'+Math.round(-x),{fixed:1,cur:0x7a2a24,open:.2});win(FX,'z',-EX,-19,2.2,.95,1.5,'Kitchen','Kitchen_Window_W',{fixed:1});
 door(F1,'x',-8.6,-18.6,'Office_Door','Office',PI,{sign:['支配人室'],dc:0x4c2a1b});win(F1,'x',-4.1,-18.2,2.4,1.5,.8,'Office','Office_Window',{cur:PINE});
 door(F1,'x',-8.6,-23.4,'Delivery_Inner','Delivery',PI,{w:1.15,sign:['搬入口'],steel:1});O_(F1,'x',-4.1,-23.5,2.4,2.4,0,{k:'shutter',z:'Delivery',id:'Delivery_Shutter'});
 for(const [x,id,z,l,c] of[[11.6,'Security_Door','Security','防災センター',0x4a5a52],[15.6,'Staff_Door','Staff','スタッフ休憩室',PINE],[19.6,'Locker_Door','Locker','従業員更衣室',PINE]])door(F1,'x',-10.8,x,id,z,0,{sign:[l],dc:c,...(z==='Security'?{steel:1,glassH:.5}:{})});
 O_(F1,'x',-10.8,23.6,2.0,2.5,0,{k:'gap'});O_(F1,'x',NZ,23.6,2.0,2.4,0,{k:'pair',z:'SkiExit',id:'SkiExit_Doors',label:'ゲレンデへの扉'});win(F1,'x',NZ,11.2,1.8,1.1,1.1,'Security','Security_Window');win(F1,'x',NZ,15.7,2.0,1.4,.85,'Staff','Staff_Window',{cur:0x8a3a2a});win(F1,'x',NZ,19.6,1.0,.7,1.6,'Locker','Locker_Window',{frost:1});
 door(F1,'x',-8.6,17.2,'WC_Door','WC',PI,{sign:['お手洗い','#28483a','#f3dfae'],dc:PINE});win(F1,'x',-4.1,17.8,1.4,.7,1.7,'WC','WC_Window',{frost:1});for(const x of[21.6,24.2])win(F1,'x',SZW,x,1.7,1.6,.75,'Corr1E','Corr1E_Window_'+Math.round(x),{cur:BORD});
 O_(F1,'z',EX,-9.7,1.8,2.5,0,{k:'pairz',z:'Passage',id:'Passage_Door_W',label:'渡り廊下の扉'});
 for(const s of[-1,1])win(F1,'x',-2.7,s*10.6,1.6,1.3,.95,s<0?'Baggage':'Bell',(s<0?'Baggage':'Bell')+'_Window',{});
 /* ---- 階段塔と昇降機 ---- */
 for(const F of[F0,F1,F2,F3,F4]){O_(F,'x',-8.6,-13.8,2.1,2.4,0,{k:'gap'});O_(F,'x',-8.6,LSX,1.3,2.2,0,{k:'lift'});if(F!==F0){O_(F,'x',-8.6,13.8,2.1,2.4,0,{k:'gap'});O_(F,'x',-8.6,LGX,1.2,2.2,0,{k:'lift'});for(const s of[-1,1])win(F,'x',-2.7,s*13.8,1.2,1.7,1.0,s<0?'StairS':'StairG',`Stair_Window_${F.n}_${s<0?'W':'E'}`,{fixed:1,F_:F})}}
 /* ---- 2・3階 ---- */
 for(const F of[F2,F3]){const n=F.n;for(const s of[-1,1])O_(F,'z',s*9,-9.7,1.96,2.6,0,{k:'gap'});
  for(const x of[-24.6,-22.4])win(F,'x',SZW,x,1.5,1.7,.7,`Corr${n}W`,`Corr${n}W_Window_${Math.round(-x)}`,{cur:n===2?BORD:PINE});for(const x of[17.2,20.4,23.6,26.9,30,33])win(F,'x',SZW,x,1.7,1.7,.7,`Corr${n}E`,`Corr${n}E_Window_${Math.round(x)}`,{cur:n===2?BORD:PINE});
  door(F,'x',-8.6,-16.8,`Linen${n}_Door`,'Linen'+n,PI,{sign:['リネン庫'],dc:0x5a6a5c});door(F,'x',-8.6,-19.6,`Clean${n}_Door`,'Clean'+n,PI,{sign:['清掃用具室'],dc:0x5a6a5c});win(F,'x',-4.1,-16.8,1.3,1.1,1.0,'Linen'+n,`Linen${n}_Window`);win(F,'x',-4.1,-19.6,1.1,.8,1.4,'Clean'+n,`Clean${n}_Window`,{frost:1});
  for(const x of n===2?[-6.4,6.4]:[-6.4,-2.4,2.4,6.4])win(F,'x',-.1,x,1.9,2.0,.55,'Lobby',`Gallery${n}_Window_${x<-4?1:x<0?2:x<4?3:4}`,{cur:n===2?BORD:PINE,F_:F})}
 for(const r of ROOMS_){O_(r.F,'x',NZ,roomBalX(r),2.7,2.45,0,{k:'balc'});O_(r.F,'x',NZ,roomWinX(r),r.F===F3?1.2:1.9,1.6,.8,{k:'room',r});if(r.F===F3)O_(r.F,'x',NZ,rX(r,1.55),1.8,1.35,.95,{k:'room',r,bath:1});O_(r.F,'x',-10.8,roomDoorX(r),1.16,2.15,0,{k:'rdoor'});if(r.no%100===1||r.no%100===5)O_(r.F,'z',r.x<0?-EX:EXX,r.F===F3?-16.75:-16.95,r.F===F3?1.9:1.2,r.F===F3?1.7:1.5,r.F===F3?.75:.85,{k:'rside'})}
 /* ---- 4階 ---- */
 for(const x of[-6.6,-2.75,2.75,6.6])O_(F4,'x',NZ,x,3.3,2.75,.0,{k:'deckglass',i:x});for(const s of[-1,1]){win(F4,'z',s*8.9,-14.6,2.6,1.7,.95,'Lounge4','Lounge4_Side_'+(s<0?'W':'E'),{fixed:1,cur:PINE});O_(F4,'z',s*8.9,-9.7,1.7,2.4,0,{k:'gap'})}
 win(F4,'x',-10.7,13.8,1.5,1.2,1.45,'Hall4E','Hall4E_Window',{cur:PINE});win(F4,'x',-10.7,-12,1.5,1.1,1.5,'Hall4W','Hall4W_Window');door(F4,'x',-6.5,-1.5,'Clock_Door','Clock',PI,{w:.86,sign:['時計塔 点検口','#d9b23c','#1d1a14'],dc:0x5a4632});
 /* ---- 地下 ---- */
 for(const [ax,c,a,id,z,ry,l,o] of[['x',-10.8,-13.2,'LaundryB_Door','LaundryB',0,'大型洗濯室',{w:1.2}],['x',-10.8,-21.7,'Storage_Door','Storage',0,'地下倉庫',{w:1.2}],['x',-8.6,-5,'Equip_Door','Equip',PI,'設備管理室',{glassH:.5}],['x',-8.6,3,'Gen_Door','Gen',PI,'発電機室',{}]])door(F0,ax,c,a,id,z,ry,{sign:['⚠ '.repeat(id==='Gen_Door'?1:0)+l,...(id==='Gen_Door'?['#d9b23c','#1d1a14']:[])],steel:1,...o});
 {const o=O_(F0,'x',-10.8,0,1.3,2.2,0,{k:'door',id:'Boiler_Door',z:'Boiler',ry:0,sign:['⚠ ボイラー室','#d9b23c','#1d1a14'],steel:1});OL.push({...o,F:FBB,k:'hole'})}
 /* ---- スパ ---- */
 O_(FS,'z',37.1,-9.7,1.8,2.4,0,{k:'pairz',z:'SpaHall',id:'Passage_Door_E',label:'スパの扉'});O_(FS,'x',-12,42.5,2.0,2.35,0,{k:'gap'});{const o=OL.at(-1);OL.push({...o,F:FP,k:'hole'})}door(FS,'z',45,-10,'Change_Door','Change',PI/2,{sign:['更衣室','#28483a','#f3dfae'],dc:0x6a4a2c});door(FS,'z',45,-6.2,'Massage_Door','Massage',PI/2,{sign:['MASSAGE','#5a3a24','#f3dfae'],dc:0x6a4a2c});
 door(FS,'x',-12,47.6,'Change_PoolDoor','Change',PI,{sign:['プール・温泉'],dc:0x6a4a2c,glassH:1.0});{const o=OL.at(-1);OL.push({...o,F:FP,k:'hole'})}
 door(FS,'z',50,-13.6,'Sauna_Door','Sauna',PI/2,{sign:['SAUNA','#8a3a20','#fff1d0'],dc:0xb07f4a,glassH:1.2});{const o=OL.at(-1);OL.push({...o,F:FP,c:49.9,k:'hole'})}O_(FS,'z',50,-16.9,1.8,2.3,0,{k:'gap'});{const o=OL.at(-1);OL.push({...o,F:FP,c:49.9,k:'hole'})}
 O_(FP,'z',49.9,-20.2,1.5,2.3,0,{k:'pairz',z:'PoolHall',id:'Onsen_Doors',label:'露天風呂の扉'});for(const x of[39.2,42.3,45.4,48.2])win(FP,'x',-21.4,x,x>48?2.2:2.7,3.6,.5,'PoolHall','PoolHall_Window_'+Math.round(x),{fixed:1});for(const z of[-19,-15.4])win(FP,'z',37.1,z,2.4,2.6,.9,'PoolHall','PoolHall_Side_'+Math.round(-z),{fixed:1});
 for(const x of[39.4,42.8])win(FS,'x',-4.6,x,2.2,1.7,.7,'SpaHall','SpaHall_Window_'+Math.round(x),{cur:0x7a8a6a});win(FS,'x',-4.6,48,1.8,1.3,1.0,'Massage','Massage_Window',{cur:0x8a6a4a,open:.8});win(FS,'z',53.9,-10,1.8,.7,1.8,'Change','Change_Window',{frost:1});win(FS,'z',53.9,-16.9,1.8,1.3,1.0,'ColdBath','ColdBath_Window',{fixed:1});
 /* ---- ロッジ ---- */
 O_(FL_,'x',-33.1,13,2.0,2.3,0,{k:'pair',z:'Lodge',id:'Lodge_Doors',label:'ロッジの扉'});O_(FL_,'x',-41.9,9.4,2.0,2.3,0,{k:'pair',z:'Lodge',id:'Lodge_SlopeDoors',label:'ゲレンデへの扉'});for(const x of[8.6,17.4])win(FL_,'x',-33.1,x,2.2,1.5,.8,'Lodge','Lodge_Window_'+Math.round(x),{cur:0x7a2a24});win(FL_,'x',-41.9,13.4,2.6,1.6,.75,'Lodge','Lodge_Window_N',{fixed:1});win(FL_,'z',6.1,-37.6,2.4,1.5,.8,'Lodge','Lodge_Window_W');door(FL_,'x',-38.4,17.6,'FirstAid_Door','FirstAid',0,{sign:['＋ 救護室','#f3efe4','#b3261a'],dc:0xd8d2c2});win(FL_,'z',19.9,-40.2,1.6,1.1,1.1,'FirstAid','FirstAid_Window',{});
}

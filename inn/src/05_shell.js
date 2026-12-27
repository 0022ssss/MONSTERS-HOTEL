/* ============================================================
   05 SHELL — INN の躯体(壁・床・階段・屋根)
   本館   x -16..16  z -17.2..0   2階建て(z -2.5..0 の2階はバルコニー)
   ロビー x  -6..6   z -8.5..1.5  z>-5 は屋根まで吹き抜け
   西棟   x -24..-16 z -17.2..-4.5 平屋(清掃・洗濯・設備)
   東棟   x  16..25  z -8.5..0    平屋(厨房・食品庫)
   ============================================================ */
const WT=6.3, RID_Y=10.6, XR=10.1;                       // 2階壁の上端 / 本屋根の棟 / 中央切妻の棟
const mainY=z=>WT+.5*Math.min(-z,z+17.2);                 // 本屋根の下地面
const crossY=x=>XR-.6*Math.abs(x);                        // 中央切妻の下地面
const g_env=G('Environment'),g_bld=G('Building'),g_f1=G('Floor_01'),g_f2=G('Floor_02'),g_st=G('Stairs'),g_roof=G('Roof'),g_fur=G('Furniture'),g_itm=G('InteractableItems'),g_lit=G('Lighting'),g_nav=G('Navigation');
g_bld.add(g_f1,g_f2,g_st,g_roof);root.add(g_env,g_bld,g_fur,g_itm,g_lit,g_nav);
/* ---- 区画:部屋ごとに 家具・小物 のグループを持ち、まとめて表示/非表示・管理できる ---- */
const zones={};let Z=null;
function zone_(k,label,box,F,extra={}){const par=G(k);(F.n===1?g_f1:g_f2).add(par);const f=G('F_'+k),i=G('I_'+k);g_fur.add(f);g_itm.add(i);zones[k]={k,label,box,F,shell:par,f,i,g:[f,i],hero:null,...extra};return zones[k]}
const inZone=k=>{Z=zones[k];setF(Z.F);return Z};
/* 置く。持てる小物は InteractableItems、それ以外は Furniture へ */
const P=(o,x,y,z,ry=0)=>{at(o,x,y,z,ry);(o.userData.item?.kind==='prop'?Z.i:Z.f).add(o);return o};
const PS=(o,x,y,z,ry=0)=>{at(o,x,y,z,ry);Z.shell.add(o);return o};
/* 仕上げ */
const SID=(f)=>f.n===1?{m:'siding',c:0xeadcb9,low:{m:'stone',c:0xb3a890,h:1.0}}:{m:'siding',c:0xeadcb9};
const TR=0x5a3c28, WD=0x7a4e2c, HONEY=0xa8713f;
const FIN={
 lobby:F=>({m:'damask',c:0xe6cf9c,low:{m:'wood',c:0x80502c,h:F.fy+1.15},trim:{base:0x4e2f1b,rail:true}}),
 hall:F=>({m:'damask',c:0xdfc894,low:{m:'wood',c:0x7a4a2a,h:F.fy+1.0},trim:{base:0x4e2f1b,crown:0x6b4328,rail:true}}),
 rest:F=>({m:'plaster',c:0xead9ae,low:{m:'wood',c:0x55705c,h:F.fy+1.0},trim:{base:0x4e2f1b,crown:0x6b4328,rail:true}}),
 office:F=>({m:'plaster',c:0xdcd3b4,low:{m:'wood',c:0x6d7a5a,h:F.fy+.95},trim:{base:0x4e2f1b,crown:0xefe6d0,rail:true}}),
 kitchen:F=>({m:'plaster',c:0xece7d6,low:{m:'tile',c:0xe6e8dc,h:F.fy+1.6},trim:{crown:0xefe6d0}}),
 back:F=>({m:'plaster',c:0xd6d0bc,low:{m:'plaster',c:0x9aa58c,h:F.fy+1.1},trim:{base:0x5b564c}}),
 plant:F=>({m:'concrete',c:0xbfb8a8}),
 lounge:F=>({m:'damask',c:0xd6d2b0,low:{m:'wood',c:0x7a4a2a,h:F.fy+1.0},trim:{base:0x4e2f1b,crown:0x6b4328,rail:true}})};
const op=(c,w,F,h=2.1,s=0)=>({a0:c-w/2,a1:c+w/2,y0:F.fy+s,y1:F.fy+s+h});
const dop=(c,F,w=.96,h=2.1)=>op(c,w,F,h,0), wop=(c,w,F,h=1.4,s=.75)=>op(c,w,F,h,s);
/* 内側の面だけを貼る(当たり判定は本体の壁が持つ)。at: 面の座標、s: 面の向き */
const face=(b,ax,a0,a1,c,y0,y1,ops,F,s)=>wall(b,ax,a0,a1,c,c,y0,y1,ops,s>0?F:null,s>0?null:F,{col:false,rev:null});
const slabCol=(x0,x1,y0,y1,z0,z1)=>addCol(x0,x1,y0,y1,z0,z1,'floor');
const fq=(b,m,c,x0,x1,z0,z1,y=FY)=>floorQ(b,m,c,x0,x1,z0,z1,y), cq=(b,c,x0,x1,z0,z1,m='plaster')=>b.quad(m,c,[x0,CEIL,z0],[x1,CEIL,z0],[x1,CEIL,z1],[x0,CEIL,z1]);
/* 梁(天井に沿わせる) */
const beams=(b,ax,list,a0,a1,o={})=>{const {w=.16,h=.18,c=0x6b4328,y=CEIL}=o;for(const p of list)ax==='x'?b.box('wood',c,[a1-a0,h,w],[(a0+a1)/2,y-h/2,p],{ch:.012,wear:.2}):b.box('wood',c,[w,h,a1-a0],[p,y-h/2,(a0+a1)/2],{ch:.012,wear:.2})};
const shadeAO=(name,list)=>{const a=new AO();for(const r of list)a.room(...r);return a.build(name)};
/* 開口の額縁(扉のない開口) */
const casing=(b,ax,a0,a1,c0,c1,y0,y1,col_=0x5e3a22)=>{const t=c1-c0,m=(c0+c1)/2;for(const s of[-1,1]){const z=m+s*(t/2+.012);const put=(a,y,w,h)=>ax==='x'?b.box('wood',col_,[w,h,.026],[a,y,z],{ch:.007,wear:.35}):b.box('wood',col_,[.026,h,w],[z,y,a],{ch:.007,wear:.35});put(a0-.05,(y0+y1)/2+.03,.12,y1-y0+.06);put(a1+.05,(y0+y1)/2+.03,.12,y1-y0+.06);put((a0+a1)/2,y1+.06,a1-a0+.26,.15)}};
/* 手すり(木製の挽物) */
function balustrade(b,ax,a0,a1,c,y,{h=.95,col:cc_=0x6b4328,hit=true,ends=true}={}){const L=a1-a0,pt=(a,yy)=>ax==='x'?[a,yy,c]:[c,yy,a],sz=(l,hh,t)=>ax==='x'?[l,hh,t]:[t,hh,l];
 b.box('wood',cc_,sz(L,.06,.09),pt((a0+a1)/2,y+h),{ch:.018,wear:.45}).box('wood',cc_,sz(L,.05,.06),pt((a0+a1)/2,y+.1),{ch:.01});
 const n=Math.max(1,Math.round(L/.145));for(let i=0;i<n;i++){const p=pt(a0+(i+.5)*L/n,y+.125);b.lathe('wood',cc_,[[.018,0],[.018,.06],[.011,.1],[.025,.27],[.02,.4],[.011,.5],[.014,.6],[.018,.63],[.018,h-.155]],p,7)}
 if(ends){const k=Math.max(1,Math.round(L/2.6));for(let i=0;i<=k;i++)b.box('wood',cc_,[.1,h+.1,.1],pt(a0+i*L/k,y+(h+.1)/2),{ch:.012,wear:.4}).sph('wood',cc_,.055,pt(a0+i*L/k,y+h+.14),[1,.9,1],10,7)}
 if(hit)ax==='x'?addCol(a0,a1,y,y+1.05,c-.05,c+.05,'rail'):addCol(c-.05,c+.05,y,y+1.05,a0,a1,'rail')}

/* ---------- 区画の定義 ---------- */
zone_('Lobby','メインロビー',[[-6,0,-8.5],[6,3.4,1.5]],F1);
zone_('Reception','フロント',[[-11,0,-8.5],[-6,3.4,0]],F1);
zone_('Office','事務室',[[-16,0,-8.5],[-11,3.4,0]],F1);
zone_('Restaurant','レストラン',[[6,0,-8.5],[16,3.4,0]],F1);
zone_('Kitchen','厨房',[[16,0,-8.5],[22,3.4,0]],F1);
zone_('Pantry','食品庫・搬入口',[[22,0,-8.5],[25,3.4,0]],F1);
zone_('Corridor1','1階 客室廊下',[[-24,0,-10.7],[16,3.4,-8.5]],F1);
zone_('Stairs','大階段',[[-2.5,0,-17.2],[2.5,6.3,-10.7]],F1);
zone_('Laundry','ランドリールーム',[[-20.5,0,-17.2],[-16,3.4,-10.7]],F1);
zone_('Electrical','設備管理室',[[-24,0,-17.2],[-20.5,3.4,-10.7]],F1);
zone_('Cleaning','清掃用具室',[[-24,0,-8.5],[-16,3.4,-4.5]],F1);
zone_('Lounge','2階ラウンジ',[[-10.5,3.4,-8.5],[6,6.4,-5]],F2);
zone_('LoungeW','2階ラウンジ 読書室',[[-10.5,3.4,-8.5],[-6,6.4,-2.5]],F2);
zone_('Linen','リネン室',[[-16,3.4,-8.5],[-10.5,6.4,-2.5]],F2);
zone_('Vending','自販機・休憩コーナー',[[6,3.4,-8.5],[16,6.4,-2.5]],F2);
zone_('Corridor2','2階 客室廊下',[[-16,3.4,-10.7],[16,6.4,-8.5]],F2);
/* 客室:[番号, 階, 西端x, 左右反転] 101-104 / 201-204 */
const RW=6.75, ROOMS_=[];
for(const F of[F1,F2])[[-16,true],[-9.25,false],[2.5,true],[9.25,false]].forEach(([x,m],i)=>{const no=F.n*100+i+1,k='Room'+no;ROOMS_.push({no,k,F,x,m});zone_(k,no+'号室',[[x,F.n===1?0:3.4,-17.2],[x+RW,F.n===1?3.4:6.4,-10.7]],F);const bx=m?[x+RW-2.6,x+RW]:[x,x+2.6];zone_(k+'_Bath',no+'号室 浴室',[[bx[0],F.n===1?0:3.4,-13.26],[bx[1],F.n===1?3.4:6.4,-10.7]],F,{bath:k});zones[k+'_Bath'].g=zones[k].g;zones[k+'_Bath'].f=zones[k].f;zones[k+'_Bath'].i=zones[k].i;zones[k+'_Bath'].shell=zones[k].shell});
const roomDoorX=r=>r.x+(r.m?RW-3.48:3.48), roomWinX=r=>r.x+(r.m?RW-3.5:3.5);

function buildShell(){
 const N_=(k)=>new B();
 /* ================= 外壁 ================= */
 const exS=[],b1=new B(),b2=new B();
 for(const F of[F1,F2]){setF(F);const b=F.n===1?b1:b2,ex=SID(F),y0=F.y0,y1=F.y1;
  /* 北:客室と階段室の窓 */
  for(const r of ROOMS_.filter(r=>r.F===F))wall(b,'x',r.x,r.x+RW,-17.2,-17,y0,y1,[wop(roomWinX(r),2.2,F,1.45,.75)],null,ex);
  /* 東西の妻側 */
  const eE=F.n===1?[dop(-9.6,F,1.0)]:[dop(-9.6,F,1.0)];
  wall(b,'z',-17.2,F.n===1?0:-2.5,15.8,16,y0,y1,F.n===1?[dop(-9.6,F,1.0),{...op(-5.2,2.6,F,1.0,1.08)},{...op(-7.55,1.15,F,2.15)}].sort((p,q)=>p.a0-q.a0):eE,ex,null);
  wall(b,'z',-17.2,F.n===1?0:-2.5,-16,-15.8,y0,y1,F.n===1?[op(-9.6,1.5,F,2.25)]:[wop(-15.1,1.3,F,1.45,.75),op(-9.6,1.1,F,1.45,.75)],null,ex)}
 /* 階段室の北壁(大窓は踊り場の高さ) */
 setF(F1);wall(b1,'x',-2.5,2.5,-17.2,-17,0,WT,[{a0:-1.3,a1:1.3,y0:3.0,y1:5.5}],null,SID(F1));
 /* 1階の正面 */
 wall(b1,'x',-16,-6.1,-.2,0,0,3.5,[wop(-13.5,2.4,F1),wop(-8.6,2.4,F1)],SID(F1),null);
 wall(b1,'x',6.1,16,-.2,0,0,3.5,[wop(8.0,2.2,F1,1.6,.55),wop(11.0,2.2,F1,1.6,.55),wop(14.0,2.2,F1,1.6,.55)],SID(F1),null);
 /* 2階の正面(バルコニー側) */
 setF(F2);wall(b2,'x',-16,-6.1,-2.7,-2.5,3.5,WT,[wop(-14.3,1.3,F2),wop(-12.0,1.3,F2),dop(-9.4,F2,1.0),wop(-7.4,1.5,F2)],SID(F2),null);
 wall(b2,'x',6.1,16,-2.7,-2.5,3.5,WT,[wop(7.7,1.6,F2),dop(9.9,F2,1.0),wop(12.2,1.8,F2),wop(14.6,1.6,F2)],SID(F2),null);
 /* ロビーの張り出し部 */
 setF(F1);const LS=SID(F1);
 for(const s of[-1,1]){const a=s<0?-6.1:5.9,c=a+.2;const P0=s>0?LS:null,N0=s>0?null:LS;wall(b1,'z',0,1.5,a,c,0,3.5,[],P0,N0);wall(b1,'z',-2.5,1.5,a,c,3.5,6.45,[],s>0?SID(F2):null,s>0?null:SID(F2),{})}
 wall(b1,'x',-6.1,6.1,1.3,1.5,0,4.9,[wop(-3.75,2.6,F1,1.75,.55),dop(0,F1,2.3,2.5),wop(3.75,2.6,F1,1.75,.55)],LS,null);
 const gw=[{a0:-3.0,a1:-1.4,y0:5.5,y1:7.55},{a0:-1.05,a1:1.05,y0:5.5,y1:8.0},{a0:1.4,a1:3.0,y0:5.5,y1:7.55}];
 wall(b1,'x',-3.2,3.2,1.3,1.5,4.9,8.05,gw,{m:'siding',c:0xeadcb9},null);
 /* 切妻の三角部分。外は板張り、内は羽目板 */
 for(const [m,c,z] of[['siding',0xeadcb9,1.45],['plank',0xa58a68,1.35]]){for(const s of[-1,1])b1.prism(m,c,[[3.2,4.9],[6.1,4.9],[6.1,6.42],[3.2,8.16]].map(([x,y])=>[s*x,y]).sort(()=>0).slice()[s>0?'slice':'reverse'](),.1,[0,0,z]);b1.prism(m,c,[[-3.2,8.05],[3.2,8.05],[3.2,8.16],[0,XR-.02],[-3.2,8.16]],.1,[0,0,z])}
 /* ロビー内側の壁紙 */
 const lf=FIN.lobby(F1),lu={m:'damask',c:0xe6cf9c};
 face(b1,'x',-5.9,5.9,1.3,FY,4.9,[wop(-3.75,2.6,F1,1.75,.55),dop(0,F1,2.3,2.5),wop(3.75,2.6,F1,1.75,.55)],lf,-1);
 face(b1,'x',-3.2,3.2,1.298,4.9,8.05,gw,{m:'plank',c:0xa58a68},-1);
 for(const s of[-1,1]){face(b1,'z',0,1.3,s*5.9,FY,3.5,[],lf,-s);face(b1,'z',-2.5,1.3,s*5.9,3.5,6.45,[],lu,-s)}
 /* 西棟・東棟 */
 const W=SID(F1);
 wall(b1,'x',-24,-16,-17.2,-17,0,3.4,[wop(-22.2,1.2,F1,.8,1.35),wop(-18.9,1.6,F1,1.1,1.05)],null,W);
 wall(b1,'z',-17.2,-4.5,-24,-23.8,0,3.4,[wop(-13.8,1.4,F1,.8,1.35),dop(-9.6,F1,1.0),wop(-6.5,1.4,F1,1.0,1.1)],null,W);
 wall(b1,'x',-24,-16,-4.7,-4.5,0,3.4,[wop(-21.6,1.5,F1,1.0,1.1),wop(-18.2,1.5,F1,1.0,1.1)],W,null);
 wall(b1,'x',16,25,-.2,0,0,3.4,[wop(17.9,1.7,F1,1.05,1.12),wop(20.3,1.7,F1,1.05,1.12)],W,null);
 wall(b1,'z',-8.5,0,24.8,25,0,3.4,[op(-4.9,1.9,F1,2.3)],W,null);
 wall(b1,'x',16,25,-8.5,-8.3,0,3.4,[wop(19.0,1.8,F1,1.05,1.12),dop(21.1,F1,1.0)],null,W);
 /* 1階の内側の面 */
 {const b=b1,k=FIN;const o1=k.office(F1),re=k.rest(F1),ki=k.kitchen(F1),ba=k.back(F1),pl_=k.plant(F1),h=k.hall(F1);
  face(b,'x',-15.8,-11.05,-.2,FY,CEIL,[wop(-13.5,2.4,F1)],o1,-1);face(b,'x',-10.95,-6.1,-.2,FY,CEIL,[wop(-8.6,2.4,F1)],lf,-1);face(b,'x',6.1,15.8,-.2,FY,CEIL,[wop(8.0,2.2,F1,1.6,.55),wop(11.0,2.2,F1,1.6,.55),wop(14.0,2.2,F1,1.6,.55)],re,-1);
  const wo=[op(-9.6,1.5,F1,2.25)];face(b,'z',-8.45,-.2,-15.8,FY,CEIL,[],o1,1);face(b,'z',-10.65,-8.55,-15.8,FY,CEIL,wo,h,1);face(b,'z',-17,-10.75,-16.015,FY,CEIL,[],ba,-1);face(b,'z',-10.65,-8.55,-16.015,FY,CEIL,wo,h,-1);face(b,'z',-8.45,-4.7,-16.015,FY,CEIL,[],ba,-1);
  const eo=[op(-5.2,2.6,F1,1.0,1.08),op(-7.55,1.15,F1,2.15)];face(b,'z',-8.45,-.2,15.8,FY,CEIL,eo,re,-1);face(b,'z',-10.65,-8.55,15.8,FY,CEIL,[dop(-9.6,F1,1)],h,-1);face(b,'z',-8.3,-.2,16.015,FY,CEIL,eo,ki,1);
  face(b,'x',-23.8,-20.55,-17,FY,CEIL,[wop(-22.2,1.2,F1,.8,1.35)],pl_,1);face(b,'x',-20.45,-16,-17,FY,CEIL,[wop(-18.9,1.6,F1,1.1,1.05)],ba,1);
  face(b,'z',-17,-10.75,-23.8,FY,CEIL,[wop(-13.8,1.4,F1,.8,1.35)],pl_,1);face(b,'z',-10.65,-8.55,-23.8,FY,CEIL,[dop(-9.6,F1,1)],h,1);face(b,'z',-8.45,-4.7,-23.8,FY,CEIL,[wop(-6.5,1.4,F1,1.0,1.1)],ba,1);
  face(b,'x',-23.8,-16,-4.7,FY,CEIL,[wop(-21.6,1.5,F1,1.0,1.1),wop(-18.2,1.5,F1,1.0,1.1)],ba,-1);
  const kw=[wop(17.9,1.7,F1,1.05,1.12),wop(20.3,1.7,F1,1.05,1.12)];face(b,'x',16,21.92,-.2,FY,CEIL,kw,ki,-1);face(b,'x',22.08,24.8,-.2,FY,CEIL,[],ba,-1);face(b,'x',16,21.92,-8.3,FY,CEIL,[wop(19.0,1.8,F1,1.05,1.12),dop(21.1,F1,1)],ki,1);face(b,'x',22.08,24.8,-8.3,FY,CEIL,[],ba,1);face(b,'z',-8.3,-.2,24.8,FY,CEIL,[op(-4.9,1.9,F1,2.3)],ba,-1);
  /* 内壁 */
  const rs=ROOMS_.filter(r=>r.F===F1);
  wall(b,'x',-24,-16,-10.775,-10.625,FY,CEIL,[dop(-22.2,F1,1.0),dop(-18.2,F1,1.0)],h,null);face(b,'x',-23.8,-20.55,-10.775,FY,CEIL,[dop(-22.2,F1,1)],pl_,-1);face(b,'x',-20.45,-16,-10.775,FY,CEIL,[dop(-18.2,F1,1)],ba,-1);
  wall(b,'x',-24,-16,-8.575,-8.425,FY,CEIL,[dop(-20,F1,1.0)],ba,h);
  wall(b,'z',-17,-10.75,-20.575,-20.425,FY,CEIL,[],ba,pl_);
  wall(b,'x',-15.8,-11,-8.575,-8.425,FY,CEIL,[dop(-13.3,F1)],o1,h);wall(b,'x',-11,-5.9,-8.575,-8.425,FY,CEIL,[dop(-8.4,F1)],lf,h);
  wall(b,'x',5.9,15.8,-8.575,-8.425,FY,CEIL,[dop(12.4,F1)],re,h);
  wall(b,'z',-8.45,-.2,-11.075,-10.925,FY,CEIL,[dop(-2.6,F1)],lf,o1);
  /* ロビーの両脇 */
  const cw=[op(-4.2,5.0,F1,2.45)],rw_=[op(-6.4,2.9,F1,2.45)];
  wall(b,'z',-8.45,0,-6.1,-5.9,FY,3.5,cw,lf,lf,{rev:{m:'wood',c:0x5e3a22}});wall(b,'z',-8.45,0,5.9,6.1,FY,3.5,rw_,re,lf,{rev:{m:'wood',c:0x5e3a22}});
  casing(b,'z',-6.7,-1.7,-6.1,-5.9,FY,FY+2.45);casing(b,'z',-7.85,-4.95,5.9,6.1,FY,FY+2.45);casing(b,'z',-10.35,-8.85,-16,-15.8,FY,FY+2.25);
  wall(b,'z',-8.3,-.2,21.925,22.075,FY,CEIL,[op(-3.4,1.1,F1,2.1)],ba,ki);
  /* 客室と廊下の境 */
  for(const r of rs)wall(b,'x',r.x,r.x+RW,-10.775,-10.625,FY,CEIL,[dop(roomDoorX(r),F1)],h,null);
  /* 床 */
  fq(b,'parquet',0x94693f,-5.9,5.9,-8.5,1.3);fq(b,'parquet',0x9a6638,-10.95,-6.1,-8.45,-.2);fq(b,'parquet',0x9a6638,-6.1,-5.9,-6.7,-1.7);fq(b,'carpet',0x6a6a52,-15.8,-11.05,-8.45,-.2);fq(b,'plank',0x94693f,5.9,15.8,-8.45,-.2);
  fq(b,'runner',0x6c2a26,-23.8,15.8,-10.65,-8.5);fq(b,'tile',0xcfc3ab,15.8,21.95,-8.3,-.2);fq(b,'concrete',0xb9b2a4,21.95,24.85,-8.3,-.2);fq(b,'check',0xd6cfb8,-20.5,-16,-17,-10.7);fq(b,'concrete',0xb2ab9c,-23.8,-20.5,-17,-10.7);fq(b,'check',0xd6cfb8,-23.8,-16,-8.5,-4.7);
  /* 天井 */
  cq(b,PAL.ceil,-15.8,-6.0,-8.5,-.2);cq(b,PAL.ceil,6.0,15.8,-8.5,-.2);cq(b,PAL.ceil,-23.8,15.8,-10.7,-8.5);cq(b,PAL.ceil,16,24.8,-8.3,-.2);cq(b,PAL.ceil,-23.8,-16,-17,-10.7);cq(b,PAL.ceil,-23.8,-16,-8.5,-4.7);cq(b,0xa58a68,-5.9,5.9,-8.5,-5,'plank');
  beams(b,'z',[-4.4,-2.2,0,2.2,4.4],-8.5,-5.05,{h:.16});beams(b,'x',[-2.0,-3.6,-5.2,-6.8],6.1,15.8,{h:.17,w:.15});beams(b,'x',[-2.2,-4.2,-6.2],-10.95,-6.1,{h:.14,w:.13})}
 /* 2階の内側 */
 {setF(F2);const b=b2,k=FIN,h=k.hall(F2),lo=k.lounge(F2),ba=k.back(F2);
  const wW=[wop(-14.3,1.3,F2),wop(-12.0,1.3,F2)],wL=[dop(-9.4,F2,1),wop(-7.4,1.5,F2)],wV=[wop(7.7,1.6,F2),dop(9.9,F2,1),wop(12.2,1.8,F2),wop(14.6,1.6,F2)];
  face(b,'x',-15.8,-10.575,-2.7,FY,CEIL,wW,ba,-1);face(b,'x',-10.425,-6.1,-2.7,FY,CEIL,wL,lo,-1);face(b,'x',6.1,15.8,-2.7,FY,CEIL,wV,lo,-1);
  face(b,'z',-8.45,-2.7,-15.8,FY,CEIL,[],ba,1);face(b,'z',-10.65,-8.55,-15.8,FY,CEIL,[op(-9.6,1.1,F2,1.45,.75)],h,1);face(b,'z',-8.45,-2.7,15.8,FY,CEIL,[],lo,-1);face(b,'z',-10.65,-8.55,15.8,FY,CEIL,[dop(-9.6,F2,1)],h,-1);
  wall(b,'x',-15.8,-10.5,-8.575,-8.425,FY,CEIL,[dop(-13.2,F2)],ba,h);wall(b,'x',-10.5,-6,-8.575,-8.425,FY,CEIL,[],lo,h);wall(b,'x',6,15.8,-8.575,-8.425,FY,CEIL,[op(8.6,3.0,F2,2.3)],lo,h,{rev:{m:'wood',c:0x5e3a22}});casing(b,'x',7.1,10.1,-8.575,-8.425,FY,FY+2.3);
  wall(b,'z',-8.45,-2.7,-10.575,-10.425,FY,CEIL,[],lo,ba);
  /* 吹き抜けの両脇。西は読書室へ開く */
  wall(b,'z',-8.45,-5,-6.1,-5.9,3.5,WT,[op(-6.75,2.6,F2,2.3)],{m:'damask',c:0xe6cf9c,low:lo.low,trim:lo.trim},lo,{rev:{m:'wood',c:0x5e3a22}});wall(b,'z',-5,-2.5,-6.1,-5.9,3.5,WT,[],{m:'damask',c:0xe6cf9c},lo);casing(b,'z',-8.05,-5.45,-6.1,-5.9,FY,FY+2.3);
  wall(b,'z',-8.45,-5,5.9,6.1,3.5,WT,[],lo,{m:'damask',c:0xe6cf9c,low:lo.low,trim:lo.trim});wall(b,'z',-5,-2.5,5.9,6.1,3.5,WT,[],lo,{m:'damask',c:0xe6cf9c});
  for(const r of ROOMS_.filter(r=>r.F===F2))wall(b,'x',r.x,r.x+RW,-10.775,-10.625,FY,CEIL,[dop(roomDoorX(r),F2)],h,null);
  fq(b,'plank',0x9a6638,-5.9,5.9,-8.5,-5);fq(b,'carpet',0x6b3a34,-10.45,-5.9,-8.45,-2.7);fq(b,'check',0xd6cfb8,-15.8,-10.5,-8.45,-2.7);fq(b,'check',0xcdbf9c,6.0,15.8,-8.5,-2.7);fq(b,'runner',0x6c2a26,-15.8,15.8,-10.7,-8.5);
  cq(b,PAL.ceil,-15.8,15.8,-10.7,-8.5);cq(b,PAL.ceil,-15.8,-6,-8.5,-2.7);cq(b,PAL.ceil,6,15.8,-8.5,-2.7);cq(b,0xa58a68,-5.9,5.9,-8.5,-5,'plank');beams(b,'z',[-4.4,-2.2,0,2.2,4.4],-8.5,-5.05,{h:.16});
  /* バルコニー */
  for(const s of[-1,1]){const x0=s<0?-16:6.1,x1=s<0?-6.1:16;b.box('plank',0x9a7850,[x1-x0,.06,2.52],[(x0+x1)/2,FY-.03,-1.24],{ch:0});b.box('wood',TR,[x1-x0,.3,.05],[(x0+x1)/2,3.36,.025],{ch:.006,wear:.3});balustrade(b,'x',x0+.06,x1-.06,-.08,FY,{col:TR});const ex=s*15.95;balustrade(b,'z',-2.45,-.12,ex,FY,{col:TR});
   for(let i=0;i<4;i++){const x=lerp(x0+.09,x1-.09,i/3);b.box('wood',0x7a5638,[.17,WT-FY+.02,.17],[x,(WT+FY)/2,-.08],{ch:.014,wear:.4});for(const e of[-1,1])if(!((i===0&&e<0)||(i===3&&e>0)))b.box('wood',0x7a5638,[.07,.6,.07],[x+e*.23,WT-.32,-.08],{r:[0,0,e*-.78],ch:.008,wear:.35});addCol(x-.09,x+.09,FY,WT,-.17,.01,'post')}
   b.box('wood',0x7a5638,[x1-x0,.24,.16],[(x0+x1)/2,WT-.1,-.08],{ch:.012,wear:.3});b.quad('plank',0xb08a5c,[x0,WT-.02,-2.6],[x1,WT-.02,-2.6],[x1,WT-.02,.0],[x0,WT-.02,.0])}
  /* 回廊の縁と手すり */
  b.box('wood',0x5e3a22,[11.8,.62,.16],[0,3.24,-4.98],{ch:.012,wear:.25}).box('wood',0x8a5a34,[11.8,.07,.2],[0,3.5,-4.98],{ch:.01,wear:.35});for(let i=0;i<9;i++)b.box('wood',0x8a5a34,[1.06,.3,.02],[-4.72+i*1.18,3.22,-4.89],{ch:.01,wear:.4,j:.07});balustrade(b,'x',-5.9,5.9,-4.98,FY,{})}
 /* 1階床のない回廊下の柱 */
 {const b=b1;for(const x of[-3.1,3.1])for(const z of[-5.0,-8.42]){b.box('wood',0x5e3a22,[.24,2.95,.24],[x,F1.fy+1.42,z],{ch:.016,wear:.35});b.box('stone',0xb3a890,[.42,.5,.42],[x,F1.fy+.25,z],{ch:.02}).box('wood',0x8a5a34,[.36,.07,.36],[x,F1.fy+2.78,z],{ch:.012,wear:.3});addCol(x-.2,x+.2,.3,3.05,z-.2,z+.2,'post');for(const e of[-1,1])b.box('wood',0x5e3a22,[.1,.75,.1],[x+e*.3,F1.fy+2.5,z],{r:[0,0,e*-.78],ch:.01,wear:.3})}
  b.box('wood',0x5e3a22,[11.8,.24,.22],[0,F1.ce-.12,-8.45],{ch:.012,wear:.25})}
 g_f1.add(b1.build('Shell_Floor01'));g_f2.add(b2.build('Shell_Floor02'));
 /* 部屋の隅の陰り */
 setF(F1);g_f1.add(shadeAO('CornerShade_01',[[-15.8,-11.075,-8.425,-.2],[-10.925,-6.1,-8.425,-.2],[6.1,15.8,-8.425,-.2],[16,21.925,-8.3,-.2],[22.075,24.8,-8.3,-.2],[-23.8,-20.575,-17,-10.775],[-20.425,-16,-17,-10.775],[-23.8,-16,-8.425,-4.7]]));
 setF(F2);g_f2.add(shadeAO('CornerShade_02',[[-15.8,-10.575,-8.425,-2.7],[-10.425,-6.1,-8.425,-2.7],[6.1,15.8,-8.425,-2.7]]));
 /* 床の当たり */
 slabCol(-24,25,-1,F1.fy,-17.2,0);slabCol(-6.1,6.1,-1,F1.fy,0,1.5);
 slabCol(-16,-2.5,3.1,3.5,-17.2,-10.7);slabCol(2.5,16,3.1,3.5,-17.2,-10.7);slabCol(-16,16,3.1,3.5,-10.7,-8.5);slabCol(-16,-6,3.1,3.5,-8.5,0);slabCol(6,16,3.1,3.5,-8.5,0);slabCol(-6,6,3.1,3.5,-8.5,-4.9);
 buildStairs();buildRoof();buildEntrance();buildOpenings();
}

/* ---------- 大階段:中央を9段上がり、踊り場から左右に分かれて2階へ ---------- */
function buildStairs(){inZone('Stairs');setF(F1);const b=new B(),y0=F1.fy,rise=3.2/18,tr=.29,zB=-11.55,zL=zB-8*tr;/* 踊り場の手前端 */const h=FIN.hall(F1);
 /* 側壁 */
 for(const s of[-1,1]){const lo={m:'damask',c:0xdfc894,low:{m:'wood',c:0x7a4a2a,h:F1.fy+1.0},trim:{base:0x4e2f1b,rail:true}};face(b,'z',-17,-10.62,s*2.42,y0,F2.ce,[],lo,-s);addCol(s*2.5-.08,s*2.5+.08,0,WT,-17.2,-10.62,'wall')}
 const nw=[{a0:-1.3,a1:1.3,y0:3.0,y1:5.5}];face(b,'x',-2.42,2.42,-17,y0,F2.ce,nw,{m:'damask',c:0xdfc894},1);
 b.quad('plaster',PAL.ceil,[-2.42,F2.ce,-17],[2.42,F2.ce,-17],[2.42,F2.ce,-10.7],[-2.42,F2.ce,-10.7]);
 for(const x of[-.8,.8])b.box('wood',0x6b4328,[.14,.16,6.3],[x,F2.ce-.08,-13.85],{ch:.012,wear:.2});
 fq(b,'runner',0x6c2a26,-2.42,2.42,-11.6,-10.6);
 const RED=0x6c2a26,step=(x0,x1,z0,z1,top,runner)=>{const cx=(x0+x1)/2,w=x1-x0,d=Math.abs(z1-z0),cz=(z0+z1)/2;b.box('wood',0x8a5630,[w,.045,d+.03],[cx,top-.0225,cz],{ch:.012,wear:.5});if(runner)b.box('runner',RED,[runner,.012,d+.036],[cx,top+.004,cz],{ch:0})};
 /* 中央 */
 for(let i=1;i<=9;i++){const top=y0+i*rise,z1=zB-(i-1)*tr,z0=i===9?zL-.0:zB-i*tr;if(i<9){step(-1.05,1.05,z0,z1,top,1.45);addCol(-1.1,1.1,0,top,z0,z1,'floor')}b.box('wood',0xe2d3ae,[2.1,rise,.02],[0,top-rise/2-.02,z1-.012],{ch:.002,j:.02}).box('runner',RED,[1.45,rise,.006],[0,top-rise/2-.01,z1+.002],{ch:0});b.cyl('metal',0xc49f58,.007,.007,1.5,[0,top-rise+.02,z1+.012],{seg:6,r:[0,0,PI/2]})}
 const yL=y0+9*rise;b.box('wood',0x8a5630,[4.84,.05,Math.abs(-17-zL)],[0,yL-.025,(-17+zL)/2],{ch:.01,wear:.3});b.box('runner',RED,[4.3,.012,1.1],[0,yL+.004,(-17+zL)/2],{ch:0});addCol(-2.5,2.5,0,yL,-17,zL,'floor');
 b.box('wood',0x7a4a2a,[4.84,yL-y0-.05,.05],[0,(yL+y0)/2-.03,zL-.03],{ch:.004});
 /* 左右 */
 for(const s of[-1,1]){const xa=s>0?1.2:-2.42,xb=s>0?2.42:-1.2,cx=(xa+xb)/2;for(let i=1;i<=9;i++){const top=yL+i*rise,z0=zL+(i-1)*tr,z1=i===9?-10.7:zL+i*tr;if(i<9){step(xa,xb,z0,z1,top,.86);addCol(xa,xb,0,top,z0,z1,'floor')}else{b.box('wood',0x8a5630,[xb-xa,.045,Math.abs(z1-z0)+.02],[cx,top-.0225,(z0+z1)/2],{ch:.01,wear:.3});b.box('runner',RED,[.86,.012,Math.abs(z1-z0)+.02],[cx,top+.004,(z0+z1)/2],{ch:0});addCol(xa,xb,0,top,z0,z1,'floor')}
   b.box('wood',0xe2d3ae,[xb-xa,rise,.02],[cx,top-rise/2-.02,z0+.012],{ch:.002,j:.02}).box('runner',RED,[.86,rise,.006],[cx,top-rise/2-.01,z0-.002],{ch:0}).cyl('metal',0xc49f58,.007,.007,.92,[cx,top-rise+.02,z0-.012],{seg:6,r:[0,0,PI/2]})}
  /* 側面の羽目板(階段下を塞ぐ)と物入れの扉 */
  const xi=s*1.2,prof=[[zL,y0],[-10.7,y0],[-10.7,F2.fy-.02],[zL+8*tr,F2.fy-.04],[zL,yL+rise-.04]];b.prism('wood',0x7a4a2a,(s>0?prof.map(p=>[p[0],p[1]]):prof.map(p=>[p[0],p[1]])).map(p=>[-p[0],p[1]]).reverse(),.06,[xi,0,0],{r:[0,PI/2]});
  b.box('wood',0x7a4a2a,[1.24,F2.fy-y0-.32,.05],[cx,(F2.fy+y0)/2-.16,-10.72],{ch:.004}).box('wood',0x8a5a34,[.98,1.9,.02],[cx,y0+1.03,-10.685],{ch:.012,wear:.35}).box('wood',0x9a6638,[.8,.72,.016],[cx,y0+1.5,-10.673],{ch:.012,wear:.35}).box('wood',0x9a6638,[.8,.72,.016],[cx,y0+.55,-10.673],{ch:.012,wear:.35}).sph('metal',0xc49f58,.022,[cx-s*.42,y0+1.03,-10.65],[1,1,1],8,6);addCol(cx-.62,cx+.62,0,3.4,-10.76,-10.68,'wall');
  /* 手すり */
  const rail=(x,za,ya,zb_,yb,hit=1)=>{b.rod('wood',0x5e3a22,[x,ya+.92,za],[x,yb+.92,zb_],.036,8);const n=Math.round(Math.abs(zb_-za)/.145);for(let i=0;i<=n;i++){const t=i/n,z=lerp(za,zb_,t),y=lerp(ya,yb,t);b.lathe('wood',0x6b4328,[[.016,0],[.016,.07],[.01,.12],[.022,.3],[.01,.52],[.015,.62],[.015,.9]],[x,y,z],6)}};
  rail(s*1.1,zB-.1,y0+rise,zL,yL+.0);rail(s*1.2,zL,yL+rise*.6,-10.72,F2.fy);
  for(let i=0;i<8;i++){const t=i/8,z=lerp(zB,zL,t);addCol(s*1.1-.04,s*1.1+.04,0,y0+(i+1)*rise+1.0,z,z-tr,'rail')}
  b.box('wood',0x5e3a22,[.15,1.25,.15],[s*1.1,y0+.62,zB+.02],{ch:.016,wear:.45}).lathe('wood',0x5e3a22,[[.05,0],[.075,.03],[.09,.1],[.06,.19],[0,.21]],[s*1.1,y0+1.25,zB+.02],14);addCol(s*1.1-.09,s*1.1+.09,0,1.6,zB-.07,zB+.11,'post');
  b.box('wood',0x5e3a22,[.13,1.2,.13],[s*1.15,yL+.6,zL],{ch:.014,wear:.4}).sph('wood',0x5e3a22,.075,[s*1.15,yL+1.26,zL],[1,.9,1],12,8);addCol(s*1.15-.07,s*1.15+.07,yL,yL+1.2,zL-.07,zL+.07,'post')}
 balustrade(b,'x',-1.2,1.2,-10.7,F2.fy,{});b.box('wood',0x5e3a22,[2.46,.4,.12],[0,3.3,-10.7],{ch:.01,wear:.25});
 b.box('wood',0x5e3a22,[5.0,.3,.17],[0,F1.ce-.02,-10.63],{ch:.012,wear:.25});for(const s of[-1,1])b.box('wood',0x5e3a22,[.14,2.75,.17],[s*2.42,F1.fy+1.37,-10.63],{ch:.012,wear:.3});
 g_st.add(b.build('Stairs_Grand'))}

/* ---------- 屋根 ---------- */
const RC=0x33483c;
function roofPlane(b,pts,yf,{t=.12,c=RC}={}){/* pts: 平面形 [x,z](凸多角形)。上面=こけら板, 下面=野地板 */
 const up=pts.map(([x,z])=>[x,yf(x,z)+t,z]),dn=pts.map(([x,z])=>[x,yf(x,z),z]);for(let i=1;i<pts.length-1;i++){const tri=(m,cl,A,Bq,C,s)=>{const u=new THREE.Vector3(...Bq).sub(new THREE.Vector3(...A)),v=new THREE.Vector3(...C).sub(new THREE.Vector3(...A)),n=u.cross(v).normalize();if(n.y*s<0){[Bq,C]=[C,Bq];n.negate()}b.tri(m,[...A,...Bq,...C],[n.x,n.y,n.z,n.x,n.y,n.z,n.x,n.y,n.z],col(cl))};tri('shingle',c,up[0],up[i],up[i+1],1);tri('woodraw',0x9a7a55,dn[0],dn[i],dn[i+1],-1)}}
const slopeBox=(b,m,c,w,h,A,Bq,o)=>{const a=new THREE.Vector3(...A),d=new THREE.Vector3(...Bq).sub(a),L=d.length(),ry=Math.atan2(d.x,d.z),rx=-Math.asin(d.y/L);b.push((A[0]+Bq[0])/2,(A[1]+Bq[1])/2,(A[2]+Bq[2])/2,ry,rx);b.box(m,c,[w,h,L],[0,0,0],o||{ch:.008,wear:.3});b.pop()};
const gutter=(b,a,c)=>{const v=new THREE.Vector3(...c).sub(new THREE.Vector3(...a)),L=v.length(),ry=-Math.atan2(v.z,v.x);b.push((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2,ry);b.box('rust',0x6f6a5e,[L,.012,.12],[0,-.05,0],{ch:0}).box('rust',0x6f6a5e,[L,.1,.01],[0,0,.055],{ch:0}).box('rust',0x6f6a5e,[L,.1,.01],[0,0,-.055],{ch:0});b.pop()};
const spout=(b,x,z,y,wx,wz)=>{b.pipe('rust',0x6f6a5e,[[x,y,z],[x,y-.2,z],[wx,y-.5,wz],[wx,.18,wz],[wx+(x-wx||.0)*.6,.08,wz+(z-wz||.0)*.6]],.042,8);for(const q of[.8,2.4,y-.8])if(q<y-.5)b.torus('rust',0x6f6a5e,.05,.009,[wx,q,wz],[PI/2],2*PI,8)};
function buildRoof(){const b=new B(),EX=16.75,zF=.75,zB=-17.95,rz=-8.6;const my=(x,z)=>mainY(z)+.02;
 /* 本屋根。南面は中央切妻との谷で切る */
 const vx=z=>(XR-mainY(z))/.6;
 for(const s of[-1,1])roofPlane(b,[[s*EX,zF],[s*vx(zF),zF],[0,-7.6],[0,rz],[s*EX,rz]],my);
 roofPlane(b,[[-EX,rz],[EX,rz],[EX,zB],[-EX,zB]],my);
 for(const e of[-1,1])b.box('shingle',RC,[2*EX,.05,.36],[0,RID_Y+.16,rz+e*.16],{r:[e*Math.atan(.5)],ch:0,j:0});
 /* 中央切妻 */
 const cy=(x,z)=>crossY(x)+.02;for(const s of[-1,1]){roofPlane(b,[[0,2.5],[s*7.0,2.5],[s*7.0,(XR-.6*7-WT)/-.5+0],[0,-7.6]],cy);
  slopeBox(b,'wood',TR,.05,.3,[0,XR+.04,2.52],[s*7.0,crossY(7)+.04,2.52]);b.box('wood',TR,[.05,.24,1.75],[s*7.02,crossY(7)+.0,1.62],{ch:.006,wear:.3});
  gutter(b,[s*7.1,crossY(7)-.02,.85],[s*7.1,crossY(7)-.02,2.5]);
  b.box('shingle',RC,[.36,.05,10.1],[s*.16,XR+.13,-2.55],{r:[0,0,-s*Math.atan(.6)],ch:0,j:0})}
 /* 軒の化粧トラス */
 for(const z of[2.32]){b.box('wood',0x7a5638,[8.2,.24,.18],[0,XR-2.62,z],{ch:.014,wear:.35}).box('wood',0x7a5638,[.2,2.4,.18],[0,XR-1.4,z],{ch:.014,wear:.35});for(const s of[-1,1]){slopeBox(b,'wood',0x7a5638,.18,.24,[0,XR-.16,z],[s*6.5,crossY(6.5)-.16,z]);slopeBox(b,'wood',0x7a5638,.14,.16,[s*.1,XR-2.45,z],[s*2.1,XR-1.45,z])}}
 for(const s of[-1,1])for(const x of[6.0,3.0]){slopeBox(b,'wood',0x7a5638,.12,.14,[s*x,crossY(x)-1.0,1.52],[s*x,crossY(x)-.16,2.32])}
 /* 母屋(外に見える垂木) */
 for(let i=0;i<21;i++){const x=-16.3+i*1.63;if(Math.abs(x)>7.2)slopeBox(b,'woodraw',0x86674a,.08,.13,[x,mainY(0)-.05,0],[x,mainY(.7)-.05,.7],{ch:.006});slopeBox(b,'woodraw',0x86674a,.08,.13,[x,mainY(-17.2)-.05,-17.2],[x,mainY(-17.9)-.05,-17.9],{ch:.006})}
 /* 鼻隠しと雨どい */
 for(const s of[-1,1]){const xi=vx(zF)+.05,x0=s*xi,x1=s*EX;b.box('wood',TR,[EX-xi,.24,.05],[(x0+x1)/2,mainY(zF)+.04,zF+.02],{ch:.006,wear:.3});gutter(b,[x0+s*.1,mainY(zF)+.0,zF+.11],[x1,mainY(zF)+.0,zF+.11]);
  slopeBox(b,'wood',TR,.05,.3,[x1,mainY(zF)+.04,zF],[x1,RID_Y+.08,rz]);slopeBox(b,'wood',TR,.05,.3,[x1,RID_Y+.08,rz],[x1,mainY(zB)+.04,zB]);
  spout(b,s*16.5,zF+.11,mainY(zF)-.02,s*16.12,.12);spout(b,s*16.5,zB-.11,mainY(zB)-.02,s*16.12,-17.3);
  /* 妻壁 */
  const X=s*16,tri=(m,c,p)=>{const pos=(s>0?p:[p[1],p[0],p[2]]).flat();b.tri(m,pos,[s,0,0,s,0,0,s,0,0],col(c))};tri('siding',0xeadcb9,[[X,WT,0],[X,WT,-17.2],[X,RID_Y+.02,-8.6]]);const back=(s<0?[[X-s*.2,WT,0],[X-s*.2,WT,-17.2],[X-s*.2,RID_Y,-8.6]]:[[X-s*.2,WT,-17.2],[X-s*.2,WT,0],[X-s*.2,RID_Y,-8.6]]).flat();b.tri('woodraw',back,[-s,0,0,-s,0,0,-s,0,0],col(0x9a7a55));
  b.box('wood',TR,[.05,.26,17.3],[X+s*.03,WT-.02,-8.6],{ch:.006,wear:.3});for(let i=0;i<7;i++){const z=-14.6+i*2,t=mainY(z);b.box('wood',TR,[.05,t-WT-.05,.13],[X+s*.02,(t+WT)/2,z],{ch:.006,wear:.3})}
  b.box('wood',TR,[.07,1.5,1.3],[X+s*.02,8.3,-8.6],{ch:.01}).box('gloss',0x23302f,[.02,1.2,1.0],[X+s*.055,8.3,-8.6],{ch:0});for(const e of[-1,0,1])b.box('wood',0xe8dfc8,[.03,1.24,.05],[X+s*.07,8.3,-8.6+e*.5],{ch:.004});b.box('wood',0xe8dfc8,[.03,.05,1.04],[X+s*.07,8.3,-8.6],{ch:.004})}
 b.box('wood',TR,[2*EX,.24,.05],[0,mainY(zB)+.04,zB-.02],{ch:.006,wear:.3});gutter(b,[-EX,mainY(zB),zB-.11],[EX,mainY(zB),zB-.11]);
 for(const x of[-5.8,5.8])spout(b,x,zB-.11,mainY(zB)-.02,x,-17.3);
 /* ドーマー窓 */
 for(const x of[-11.4,11.4]){const zf=-2.4,yb=mainY(zf),h=1.35,w=1.9,zi=-6.6;b.box('siding',0xeadcb9,[w,h+.6,.12],[x,yb+h/2-.2,zf],{ch:0,j:0});for(const s of[-1,1]){const X=x+s*w/2;const p=[[X,yb-.1,zf],[X,yb+h,zf],[X,yb+h,zf-2*h],[X,yb-.1,zf-.1]];b.quad('siding',0xeadcb9,...(s>0?[p[0],p[3],p[2],p[1]]:[p[0],p[1],p[2],p[3]]));}
  const dy=(X)=>yb+h+.62-Math.abs(X-x)*.55;for(const s of[-1,1]){roofPlane(b,[[x,zf+.4],[x+s*(w/2+.3),zf+.4],[x+s*(w/2+.3),zf-2.7],[x,zi-.4]],(X)=>dy(X),{t:.09});slopeBox(b,'wood',TR,.05,.18,[x,yb+h+.64,zf+.42],[x+s*(w/2+.3),dy(x+w/2+.3)+.02,zf+.42])}
  b.prism('siding',0xeadcb9,[[-w/2,0],[w/2,0],[0,.52]],.12,[x,yb+h,zf]);b.box('wood',TR,[1.3,1.15,.06],[x,yb+.72,zf+.07],{ch:.01,wear:.3}).box('gloss',0x23302f,[1.1,.95,.02],[x,yb+.72,zf+.1],{ch:0}).box('wood',0xe8dfc8,[.05,.97,.03],[x,yb+.72,zf+.11],{ch:.004}).box('wood',0xe8dfc8,[1.12,.05,.03],[x,yb+.72,zf+.11],{ch:.004})}
 /* 西棟・東棟(妻は南北) */
 const wing=(xm,hw,z0,z1,ey,sl,over)=>{const f=x=>ey+(hw-Math.abs(x-xm))*sl;for(const s of[-1,1]){if(over[s]===0)roofPlane(b,[[xm,z1+.55],[xm+s*hw,z1+.55],[xm+s*hw,z0-.55],[xm,z0-.55]],(x)=>f(x)+.02);else{roofPlane(b,[[xm,z1+.55],[xm+s*(hw+.55),z1+.55],[xm+s*(hw+.55),z0-.55],[xm,z0-.55]],(x)=>f(x)+.02);const xe=xm+s*(hw+.55);b.box('wood',TR,[.05,.2,z1-z0+1.1],[xe,f(xm+hw+.55)+.04,(z0+z1)/2],{ch:.006,wear:.3});gutter(b,[xe+s*.1,f(xm+hw+.55),z0-.5],[xe+s*.1,f(xm+hw+.55),z1+.5]);spout(b,xe+s*.1,z1-.3,f(xm+hw+.55)-.02,xm+s*(hw+.12),z1-.3)}
    for(const [z,e] of[[z1+.55,1],[z0-.55,-1]])slopeBox(b,'wood',TR,.05,.24,[xm,f(xm)+.06,z+e*.02],[xm+s*(hw+(over[s]===0?0:.55)),f(xm+hw+(over[s]===0?0:.55))+.06,z+e*.02])}
  b.box('shingle',RC,[.34,.05,z1-z0+1.1],[xm+.14,f(xm)+.16,(z0+z1)/2],{r:[0,0,-Math.atan(sl)],ch:0,j:0}).box('shingle',RC,[.34,.05,z1-z0+1.1],[xm-.14,f(xm)+.16,(z0+z1)/2],{r:[0,0,Math.atan(sl)],ch:0,j:0});
  for(const [z,s] of[[z1,1],[z0,-1]]){const p=[[xm-hw,ey,z],[xm+hw,ey,z],[xm,f(xm),z]];b.tri('siding',(s>0?p:[p[1],p[0],p[2]]).flat(),[0,0,s,0,0,s,0,0,s],col(0xeadcb9));b.box('wood',TR,[2*hw,.2,.05],[xm,ey+.02,z+s*.02],{ch:.006,wear:.3}).box('wood',TR,[.13,f(xm)-ey-.1,.05],[xm,(f(xm)+ey)/2,z+s*.02],{ch:.006});for(let i=0;i<5;i++)b.box('wood',0xcdbb93,[.5,.05,.05],[xm,ey+.55+i*.085,z+s*.05],{r:[s*.5],ch:.004});b.box('wood',TR,[.64,.58,.05],[xm,ey+.72,z+s*.012],{ch:.008})}};
 wing(-20,4,-17.2,-4.5,3.4,.5,{'-1':1,'1':0});wing(20.5,4.5,-8.5,0,3.4,.48,{'-1':0,'1':1});
 /* 階の境の胴差し・隅柱 */
 const band=(x0,x1,z)=>b.box('wood',TR,[x1-x0,.24,.05],[(x0+x1)/2,3.44,z],{ch:.006,wear:.3});band(-16,16,-17.225);
 for(const [x,z,h,y] of[[-16,-17.2,WT,0],[16,-17.2,WT,0],[-6.1,1.5,6.3,0],[6.1,1.5,6.3,0],[-16,0,3.4,0],[16,0,3.4,0],[-24,-17.2,3.4,0],[-24,-4.5,3.4,0],[25,0,3.4,0],[25,-8.5,3.4,0],[-16,-2.5,WT,3.5],[16,-2.5,WT,3.5],[-2.6,-17.2,WT,0],[2.6,-17.2,WT,0]])b.box('wood',TR,[.2,h-y,.2],[x,(h+y)/2,z],{ch:.012,wear:.35});
 for(const s of[-1,1])b.box('wood',TR,[.05,.24,17.2],[s*16.025,3.44,-8.6],{ch:.006,wear:.3});
 /* 正面切妻の化粧材 */
 b.box('wood',TR,[12.4,.26,.07],[0,4.98,1.53],{ch:.008,wear:.3});for(const x of[-4.6,-3.2,3.2,4.6])b.box('wood',TR,[.16,crossY(Math.abs(x))-5.1,.06],[x,(crossY(Math.abs(x))+4.98)/2-.05,1.525],{ch:.008,wear:.3});b.box('wood',TR,[6.4,.18,.06],[0,8.16,1.525],{ch:.008,wear:.3}).box('wood',TR,[.16,1.75,.06],[0,9.0,1.525],{ch:.008});
 /* 暖炉の煙突 */
 b.box('stone',0xb3a890,[1.5,5.6,1.0],[5.05,9.7,-2.6],{ch:.02,j:0}).box('concrete',0xa8a294,[1.72,.16,1.22],[5.05,12.55,-2.6],{ch:.03,wear:.3}).box('concrete',0x8f897c,[1.5,.12,1.0],[5.05,12.68,-2.6],{ch:.02});for(const e of[-1,1])b.cyl('matte',0x8c4a34,.17,.2,.5,[5.05+e*.36,12.95,-2.6],{seg:12}).cyl('matte',0x1a1512,.13,.13,.02,[5.05+e*.36,13.2,-2.6],{seg:12});
 /* 厨房の排気塔 */
 b.box('metal',0x9a9d92,[.6,1.5,.6],[18.6,5.6,-6.2],{ch:.02}).box('metal',0x7d8078,[.85,.1,.85],[18.6,6.42,-6.2],{ch:.02});
 const m=b.build('Roof_Main');m.userData.roof=true;g_roof.add(m);
 /* ロビーの船底天井(屋根の裏側) */
 {const c=new B();for(const s of[-1,1]){const y=x=>crossY(x)-.14;const p=[[0,y(0),-5.0],[0,y(0),1.32],[s*5.95,y(5.95),1.32],[s*5.95,y(5.95),-5.0]];const n=new THREE.Vector3(-s*.6,-1,0).normalize();const tri=[p[0],p[1],p[2],p[0],p[2],p[3]];const u=new THREE.Vector3(...p[1]).sub(new THREE.Vector3(...p[0])).cross(new THREE.Vector3(...p[2]).sub(new THREE.Vector3(...p[0])));const f=u.dot(n)>0?tri:[p[0],p[2],p[1],p[0],p[3],p[2]];c.tri('plank',f.flat(),Array(6).fill([n.x,n.y,n.z]).flat(),col(0xa58a68))}
  /* 奥の壁(回廊の天井から上) */c.prism('plank',0xa58a68,[[-5.95,F2.ce],[5.95,F2.ce],[5.95,crossY(5.95)-.1],[0,XR-.1],[-5.95,crossY(5.95)-.1]],.12,[0,0,-5.06]);c.box('wood',0x5e3a22,[11.9,.24,.2],[0,F2.ce+.06,-4.96],{ch:.012,wear:.25});
  /* 小屋組 */
  for(const z of[-3.9,-1.5,.85]){c.box('wood',0x6b4328,[11.8,.28,.2],[0,6.5,z],{ch:.016,wear:.25}).box('wood',0x6b4328,[.2,3.0,.18],[0,8.1,z],{ch:.014,wear:.25});for(const s of[-1,1]){slopeBox(c,'wood',0x6b4328,.2,.24,[0,XR-.32,z],[s*5.9,crossY(5.9)-.28,z]);slopeBox(c,'wood',0x6b4328,.14,.16,[s*.1,6.75,z],[s*2.9,crossY(2.9)-.36,z]);slopeBox(c,'wood',0x6b4328,.13,.16,[s*5.86,5.35,z],[s*4.7,6.4,z]);c.box('metal',0x4a463e,[.5,.34,.23],[s*5.6,6.5,z],{ch:.006})}c.box('metal',0x4a463e,[.4,.4,.23],[0,6.55,z],{ch:.006})}
  for(const s of[-1,1])for(const x of[1.6,3.4,5.1])c.box('wood',0x7a4e2c,[.12,.12,6.3],[s*x,crossY(x)-.2,-1.84],{ch:.01,wear:.2});c.box('wood',0x5e3a22,[.18,.2,6.3],[0,XR-.24,-1.84],{ch:.012});
  g_f2.add(c.build('Lobby_Vault'))}}

/* ---------- 玄関ポーチ・車寄せ ---------- */
function buildEntrance(){const b=new B();
 b.box('stone',0xa89e88,[9.2,.3,2.2],[0,.15,2.6],{ch:.02,j:0}).box('concrete',0xb9b3a4,[9.3,.05,2.3],[0,.285,2.62],{ch:.015,j:0}).box('concrete',0xb0aa9a,[9.6,.15,.42],[0,.075,3.9],{ch:.02,wear:.3,j:0});addCol(-4.65,4.65,-1,.31,1.5,3.77,'floor');addCol(-4.8,4.8,-1,.15,3.6,4.12,'floor');
 /* 車椅子・荷物カート用のスロープ */{const p=[[4.65,.3,1.65],[4.65,.3,3.1],[8.3,.02,3.1],[8.3,.02,1.65]];b.quad('concrete',0xb9b3a4,p[0],p[1],p[2],p[3]);b.box('stone',0xa89e88,[3.65,.3,.14],[6.45,.09,3.16],{r:[0,0,-.077],ch:.01,j:0});for(let i=0;i<12;i++)addCol(4.65+i*.305,4.65+(i+1)*.305,-1,.3-(i+.5)*.0235,1.5,3.1,'floor')}
 const zc=5.55,L=8.3,hw=4.9,ry=5.05,sl=.42,f=x=>ry-Math.abs(x)*sl;const pr_=(x,z)=>f(x);
 for(const s of[-1,1]){roofPlane(b,[[0,1.52],[s*hw,1.52],[s*hw,1.55+L],[0,1.55+L]],pr_);slopeBox(b,'wood',TR,.05,.28,[0,ry+.06,1.57+L],[s*hw,f(hw)+.06,1.57+L]);b.box('wood',TR,[.05,.2,L],[s*hw,f(hw)+.05,1.55+L/2],{ch:.006,wear:.3});gutter(b,[s*(hw+.1),f(hw),1.7],[s*(hw+.1),f(hw),1.5+L]);b.box('shingle',RC,[.34,.05,L],[s*.15,ry+.16,1.55+L/2],{r:[0,0,-s*Math.atan(sl)],ch:0,j:0});
  for(const z of[3.45,9.3]){const y0=z<4?.3:0;b.box('stone',0xb3a890,[.86,1.25,.86],[s*3.9,y0+.62,z],{ch:.025,j:0}).box('concrete',0xb9b3a4,[1.0,.1,1.0],[s*3.9,y0+1.29,z],{ch:.02,wear:.3});for(const e of[-1,1])for(const q of[-1,1])b.box('wood',0x7a5638,[.15,3.02-y0-1.3+.2,.15],[s*3.9+e*.17,(3.2+y0+1.3)/2,z+q*.17],{ch:.012,wear:.4});addCol(s*3.9-.45,s*3.9+.45,0,3.4,z-.45,z+.45,'pillar');b.box('wood',0x7a5638,[.62,.12,.62],[s*3.9,3.16,z],{ch:.012,wear:.35})}
  b.box('wood',0x7a5638,[.24,.3,L-.1],[s*3.9,3.3,1.55+L/2],{ch:.014,wear:.35})}
 for(const z of[3.45,6.4,9.3]){b.box('wood',0x7a5638,[9.0,.26,.2],[0,3.52,z],{ch:.014,wear:.35}).box('wood',0x7a5638,[.18,1.3,.18],[0,4.24,z],{ch:.012,wear:.3});for(const s of[-1,1]){slopeBox(b,'wood',0x7a5638,.16,.2,[0,ry-.12,z],[s*4.6,f(4.6)-.12,z]);slopeBox(b,'wood',0x7a5638,.12,.14,[s*.08,3.66,z],[s*1.7,f(1.7)-.22,z])}}
 const m=b.build('Porte_Cochere');m.userData.roof=true;g_bld.add(m);
 /* 看板 */
 const g=G('Sign_Entrance'),k=new B();k.box('wood',0x4e2f1b,[4.7,.86,.09],[0,0,0],{ch:.02,wear:.35}).box('metal',0xc49f58,[4.5,.03,.02],[0,.36,.05],{ch:.004}).box('metal',0xc49f58,[4.5,.03,.02],[0,-.36,.05],{ch:.004});for(const s of[-1,1])k.rod('metal',0x3a332a,[s*1.8,.43,0],[s*1.8,.62,0],.014);g.add(k.build('Sign_Entrance_Board'));const t=textPlane('Sign_Entrance_Face',4.3,.62,(q,w,h)=>{q.fillStyle='#4e2f1b';q.fillRect(0,0,w,h);for(let i=0;i<40;i++){q.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,220,170'},.05)`;q.fillRect(0,rnd()*h,w,rr(1,4))}q.textAlign='center';q.textBaseline='middle';q.fillStyle='#1d0f07';q.font=`${h*.6}px Limelight,Georgia,serif`;q.fillText('MONSTERS INN',w/2+4,h*.55+4);q.fillStyle='#e8c67a';q.fillText('MONSTERS INN',w/2,h*.55)},1024);t.position.z=.051;g.add(t);g.position.set(0,2.92,9.46);(typeof g_roof!=='undefined'?g_roof:g_bld).add(g);
 /* 花壇・ベンチ */
 return m}

/* ---------- 扉と窓 ---------- */
const DOORS=[];
const addDoor=(id,o,x,z,ry,zoneK,par)=>{const F=zones[zoneK].F;const d=doorUnit(id,o);at(d,x,F.fy,z,ry);zones[zoneK].shell.add(d);DOORS.push({id,leaf:d.userData.leaf,zones:o.zones||[],x,z,F:F.n});return d};
const pairDoors=(L,R)=>{const a=L.userData.leaf,c=R.userData.leaf;for(const l of[a,c])l.userData.act.use=()=>{const o=!l.userData.hinge.open;a.userData.toggle(o);c.userData.toggle(o,true)}};
const CURT=[];
function buildOpenings(){
 /* 窓:[id, 区画, x, z, 向き, 幅, 高さ, 腰高, カーテン色, 開き] */
 const win=(id,k,x,z,ry,w,h=1.4,s=.75,c,o={})=>{const F=zones[k].F;const u=windowUnit(id,{w,h,...(o.u||{})});at(u,x,F.fy+s,z,ry);zones[k].shell.add(u);if(c){const cu=curtains(id+'_Curtain',w+.14,h+.32,c,o.open??.32);const n=new THREE.Vector3(Math.sin(ry),0,Math.cos(ry)).multiplyScalar(-.2);at(cu,x+n.x,F.fy+s+h+.16,z+n.z,ry);zones[k].shell.add(cu);CURT.push(cu);u.userData.cur=cu}return u};
 win('Office_Window','Office',-13.5,-.1,0,2.4,1.4,.75,0x55684e);win('Reception_Window','Reception',-8.6,-.1,0,2.4,1.4,.75,0x7a2f2a);
 [8,11,14].forEach((x,i)=>win('Restaurant_Window_'+(i+1),'Restaurant',x,-.1,0,2.2,1.6,.55,0xb98a45));
 win('Lobby_Window_L','Lobby',-3.75,1.4,0,2.6,1.75,.55,0x7a2f2a);win('Lobby_Window_R','Lobby',3.75,1.4,0,2.6,1.75,.55,0x7a2f2a);
 for(const [i,x,w,h] of[[1,-2.2,1.6,2.05],[2,0,2.1,2.5],[3,2.2,1.6,2.05]]){const u=windowUnit('Lobby_HighWindow_'+i,{w,h,slideable:false});at(u,x,5.5,1.4,0);g_f2.add(u)}
 {const u=windowUnit('Stairs_Window',{w:2.6,h:2.5,slideable:false});at(u,0,3.0,-17.1,PI);g_st.add(u);const cu=curtains('Stairs_Window_Curtain',2.8,2.8,0x7a2f2a,.3);at(cu,0,5.68,-16.88,PI);g_st.add(cu)}
 win('Laundry_Window','Laundry',-18.9,-17.1,PI,1.6,1.1,1.05);win('Electrical_Window_N','Electrical',-22.2,-17.1,PI,1.2,.8,1.35,null,{u:{frost:true,slideable:false}});win('Electrical_Window_W','Electrical',-23.9,-13.8,-PI/2,1.4,.8,1.35,null,{u:{frost:true,slideable:false}});
 win('Cleaning_Window_W','Cleaning',-23.9,-6.5,-PI/2,1.4,1.0,1.1);win('Cleaning_Window_1','Cleaning',-21.6,-4.6,0,1.5,1.0,1.1);win('Cleaning_Window_2','Cleaning',-18.2,-4.6,0,1.5,1.0,1.1);
 win('Kitchen_Window_1','Kitchen',17.9,-.1,0,1.7,1.05,1.12);win('Kitchen_Window_2','Kitchen',20.3,-.1,0,1.7,1.05,1.12);win('Kitchen_Window_3','Kitchen',19.0,-8.4,PI,1.8,1.05,1.12);
 win('Corridor2_Window','Corridor2',-15.9,-9.6,-PI/2,1.1,1.45,.75,0x7a2f2a);
 win('Linen_Window_1','Linen',-14.3,-2.6,0,1.3);win('Linen_Window_2','Linen',-12.0,-2.6,0,1.3);win('Lounge_Window','LoungeW',-7.4,-2.6,0,1.5,1.4,.75,0x55684e);
 win('Vending_Window_1','Vending',7.7,-2.6,0,1.6,1.4,.75,0xb98a45);win('Vending_Window_2','Vending',12.2,-2.6,0,1.8,1.4,.75,0xb98a45);win('Vending_Window_3','Vending',14.6,-2.6,0,1.6,1.4,.75,0xb98a45);
 /* 扉 */
 const FR=0x5e3a22;
 {const o={w:1.15,h:2.5,t:.2,c:0x35584a,glassH:1.6,label:'正面玄関の扉',frame:TR};const L=addDoor('Entrance_Door_L',{...o,left:true,pair:1},-.575,1.4,0,'Lobby'),R=addDoor('Entrance_Door_R',{...o,left:false,pair:-1},.575,1.4,0,'Lobby');pairDoors(L,R)}
 const hd=(id,x,z,ry,k,sign,o={})=>addDoor(id,{w:.96,h:2.1,t:.15,c:0x6b4328,frame:FR,label:(sign||['扉'])[0]+'の扉',sign,...o},x,z,ry,k);
 hd('Office_Door',-13.3,-8.5,PI,'Office',['事務室']);hd('Reception_Door',-8.4,-8.5,PI,'Reception',['フロント  STAFF']);hd('Office_Inner_Door',-11,-2.6,PI/2,'Office',['事務室']);
 hd('Restaurant_Door',12.4,-8.5,PI,'Restaurant',['レストラン'],{c:0x55705c,glassH:1.1});
 hd('Laundry_Door',-18.2,-10.7,0,'Laundry',['ランドリー'],{w:1.0,c:0x6d7a6a,left:false});hd('Electrical_Door',-22.2,-10.7,0,'Electrical',['⚠ 設備管理室','#d9b23c','#1d1a14'],{w:1.0,c:0x7d8078,style:'steel'});hd('Cleaning_Door',-20,-8.5,PI,'Cleaning',['清掃用具室'],{w:1.0,c:0x6d7a6a});
 hd('Exit_West',-23.9,-9.6,-PI/2,'Corridor1',['非常口','#1f6a42','#e9ffe9'],{w:1.0,t:.2,c:0x5d6a5a,style:'steel',inward:false,frame:TR});hd('Exit_East',15.9,-9.6,PI/2,'Corridor1',['非常口','#1f6a42','#e9ffe9'],{w:1.0,t:.2,c:0x5d6a5a,style:'steel',inward:false,frame:TR});
 hd('Exit_East_2F',15.9,-9.6,PI/2,'Corridor2',['非常口','#1f6a42','#e9ffe9'],{w:1.0,t:.2,c:0x5d6a5a,style:'steel',inward:false,frame:TR});
 {const o={w:1.15,h:2.15,t:.2,c:0xa9a69a,style:'steel',glassH:.5,label:'厨房の扉',frame:FR,inward:false};hd('Kitchen_Door',15.9,-7.55,-PI/2,'Kitchen',['厨房'],o)}
 hd('Pantry_Door',22,-3.4,-PI/2,'Pantry',['食品庫'],{w:1.1,c:0xa9a69a,style:'steel'});hd('Kitchen_BackDoor',21.1,-8.4,PI,'Kitchen',['勝手口'],{w:1.0,t:.2,c:0x5d6a5a,style:'steel',inward:false,frame:TR});
 {const o={w:.95,h:2.3,t:.2,c:0x5d6a5a,style:'steel',label:'搬入口の扉',frame:TR,inward:false};const L=addDoor('Delivery_Door_L',{...o,left:true,pair:1},24.9,-4.425,PI/2,'Pantry'),R=addDoor('Delivery_Door_R',{...o,left:false,pair:-1},24.9,-5.375,PI/2,'Pantry');pairDoors(L,R)}
 hd('Linen_Door',-13.2,-8.5,PI,'Linen',['リネン室'],{c:0x6d7a6a});
 hd('Balcony_Door_W',-9.4,-2.6,0,'LoungeW',null,{w:1.0,t:.2,c:0x35584a,glassH:1.4,label:'バルコニーの扉',frame:TR,inward:true});hd('Balcony_Door_E',9.9,-2.6,0,'Vending',null,{w:1.0,t:.2,c:0x35584a,glassH:1.4,label:'バルコニーの扉',frame:TR,inward:true});
 for(const r of ROOMS_){const id=r.k+'_Door';addDoor(id,{w:.96,h:2.1,t:.15,c:[0x6b2a26,0x2f4f44][(r.no)%2],num:String(r.no),left:!r.m,label:r.no+'号室の扉',frame:FR,zones:[r.k]},roomDoorX(r),-10.7,0,r.k==='x'?r.k:r.k)}
}

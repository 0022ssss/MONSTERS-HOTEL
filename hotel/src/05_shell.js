/* ============================================================
   05 SHELL — ランク3 HOTEL の躯体(3階建て)
   北(-Z)=海とプール / 南(+Z)=車寄せと道路
   中央 x -7..7   z -17.2..0   1〜2階はロビー(吹き抜け)、3階は展望ラウンジ
   西棟 x -22..-7 z -17.2..-8.5 3階建て   1階はレストランと厨房
   東棟 x  7..22  z -17.2..-8.5 3階建て   1階は裏方の部屋
   前列 z -8.5..0 は1階だけ(屋上は平らな屋根)。従業員階段と昇降路は3階まで
   ============================================================ */
const g_env=G('Environment'),g_bld=G('Building'),g_f1=G('Floor_01'),g_f2=G('Floor_02'),g_f3=G('Floor_03'),g_st=G('Stairs'),g_roof=G('Roof'),g_fur=G('Furniture'),g_itm=G('InteractableItems'),g_lit=G('Lighting'),g_nav=G('Navigation');
const GF={1:g_f1,2:g_f2,3:g_f3};g_bld.add(g_f1,g_f2,g_f3,g_st,g_roof);root.add(g_env,g_bld,g_fur,g_itm,g_lit,g_nav);
const TR=0x6b3a26, REDW=0x7a4028, CREAM=0xebd4a4, TEAL=0x1f5a60, BRASS=0xc49f58, IVORY=0xf1ead8;
/* ---- 区画 ---- */
const zones={};let Z=null;
function zone_(k,label,box,F,extra={}){const par=G(k);GF[F.n].add(par);const f=G('F_'+k),i=G('I_'+k);g_fur.add(f);g_itm.add(i);zones[k]={k,label,box,F,shell:par,f,i,g:[f,i],hero:null,...extra};return zones[k]}
const inZone=k=>{Z=zones[k];setF(Z.F);return Z};
const P=(o,x,y,z,ry=0)=>{if(XF){[x,z]=xf(x,z);ry+=XF.ry}at(o,x,y,z,ry);(o.userData.item?.kind==='prop'?Z.i:Z.f).add(o);return o};
const PS=(o,x,y,z,ry=0)=>{at(o,x,y,z,ry);Z.shell.add(o);return o};
const slabCol=(x0,x1,y0,y1,z0,z1)=>addCol(x0,x1,y0,y1,z0,z1,'floor');
const fq=(b,m,c,x0,x1,z0,z1,y=FY)=>floorQ(b,m,c,x0,x1,z0,z1,y), cq=(b,c,x0,x1,z0,z1,m='plaster',y=CEIL)=>b.quad(m,c,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]);
const face=(b,ax,a0,a1,c,y0,y1,ops,F,s)=>wall(b,ax,a0,a1,c,c,y0,y1,ops,s>0?F:null,s>0?null:F,{col:false,rev:null});
const beams=(b,ax,list,a0,a1,o={})=>{const {w=.16,h=.18,c=REDW,y=CEIL,m='wood'}=o;for(const p of list)ax==='x'?b.box(m,c,[a1-a0,h,w],[(a0+a1)/2,y-h/2,p],{ch:.012,wear:.2}):b.box(m,c,[w,h,a1-a0],[p,y-h/2,(a0+a1)/2],{ch:.012,wear:.2})};
const shadeAO=(name,list)=>{const a=new AO();for(const r of list)a.room(...r);return a.build(name)};
const casing=(b,ax,a0,a1,c0,c1,y0,y1,col_=TR)=>{const t=c1-c0,m=(c0+c1)/2;for(const s of[-1,1]){const z=m+s*(t/2+.012);const put=(a,y,w,h)=>ax==='x'?b.box('wood',col_,[w,h,.026],[a,y,z],{ch:.007,wear:.35}):b.box('wood',col_,[.026,h,w],[z,y,a],{ch:.007,wear:.35});put(a0-.05,(y0+y1)/2+.03,.12,y1-y0+.06);put(a1+.05,(y0+y1)/2+.03,.12,y1-y0+.06);put((a0+a1)/2,y1+.06,a1-a0+.26,.15)}};
/* 真鍮と木の手すり(アールデコ風の扇と縦桟) */
function balustrade(b,ax,a0,a1,c,y,{h=.98,hit=true,ends=true}={}){const L=a1-a0;if(L<.05)return;const pt=(a,yy)=>ax==='x'?[a,yy,c]:[c,yy,a],sz=(l,hh,t)=>ax==='x'?[l,hh,t]:[t,hh,l];
 b.box('wood',REDW,sz(L,.06,.1),pt((a0+a1)/2,y+h),{ch:.02,wear:.45}).box('metal',BRASS,sz(L,.018,.035),pt((a0+a1)/2,y+h-.09),{ch:.004}).box('metal',BRASS,sz(L,.022,.035),pt((a0+a1)/2,y+.1),{ch:.004});
 const n=Math.max(1,Math.round(L/.13));for(let i=0;i<=n;i++)b.box('metal',i%5?0x3a4a48:BRASS,sz(.016,h-.2,.016),pt(a0+i*L/n,y+.1+(h-.2)/2),{ch:.003});
 for(let i=2;i<n;i+=5){const a=a0+(i+.5)*L/n;b.box('metal',BRASS,sz(.1,.1,.012),pt(a,y+.52),{r:ax==='x'?[0,0,PI/4]:[PI/4,0,0],ch:.004})}
 if(ends){const k=Math.max(1,Math.round(L/2.4));for(let i=0;i<=k;i++)b.box('wood',REDW,sz(.1,h+.08,.1),pt(a0+i*L/k,y+(h+.08)/2),{ch:.014,wear:.4}).sph('metal',BRASS,.05,pt(a0+i*L/k,y+h+.12),[1,1,1],10,7)}
 if(hit)ax==='x'?addCol(a0,a1,y,y+1.08,c-.05,c+.05,'rail'):addCol(c-.05,c+.05,y,y+1.08,a0,a1,'rail')}
/* ---- 仕上げ ---- */
const FIN={
 lobby:F=>({m:'damask',c:0xecd9ae,low:{m:'wood',c:0x874a2e,h:F.fy+1.1},trim:{base:0x4e2a1b,rail:true}}),
 hall2:F=>({m:'damask',c:0xe6d6ac,low:{m:'wood',c:0x3f6a68,h:F.fy+.95},trim:{base:0x4e2a1b,crown:IVORY,rail:true}}),
 hall3:F=>({m:'damask',c:0xe3cfa6,low:{m:'wood',c:0x7a4028,h:F.fy+.95},trim:{base:0x4e2a1b,crown:IVORY,rail:true}}),
 rest:F=>({m:'plaster',c:0xf0e2bd,low:{m:'wood',c:0x3f7a78,h:F.fy+.95},trim:{base:0x4e2a1b,crown:0x874a2e,rail:true}}),
 office:F=>({m:'damask',c:0xd9cca4,low:{m:'wood',c:0x6b3a26,h:F.fy+1.0},trim:{base:0x3e2216,crown:IVORY,rail:true}}),
 kitchen:F=>({m:'plaster',c:0xece7d6,low:{m:'tile',c:0xdfe8e0,h:F.fy+1.7},trim:{crown:IVORY}}),
 back:F=>({m:'plaster',c:0xdad3bd,low:{m:'plaster',c:0x7f9f98,h:F.fy+1.1},trim:{base:0x5b564c}}),
 plant:F=>({m:'concrete',c:0xbfb8a8}),
 wc:F=>({m:'plaster',c:0xf0e6cd,low:{m:'tile',c:0x9cc4bc,h:F.fy+1.4},trim:{crown:IVORY}}),
 shop:F=>({m:'plaster',c:0xf3e3bb,low:{m:'wood',c:0xb98a55,h:F.fy+.9},trim:{base:0x6b3a26,crown:IVORY,rail:true}}),
 lounge:F=>({m:'damask',c:0xd9dcc4,low:{m:'wood',c:0x2f5f62,h:F.fy+.95},trim:{base:0x4e2a1b,crown:0x874a2e,rail:true}})};
/* 外壁:クリーム色の塗り壁。1階は石張りの腰 */
const EXT=F=>F.n===1?{m:'plaster',c:CREAM,low:{m:'stone',c:0xb9a888,h:.95},weather:1}:{m:'plaster',c:CREAM};
/* ============================================================
   壁と開口の台帳。壁の芯(c)と厚み(t)を1度だけ登録し、両側の部屋の仕上げは同じ開口を参照する
   ============================================================ */
const WL=[],OL=[];
const W_=(F,ax,a0,a1,c,t=.15,ext=0)=>WL.push({F,ax,a0,a1,c,t,ext});
const O_=(F,ax,c,a,w,h=2.1,s=0,o={})=>{const q={F,ax,c,a0:a-w/2,a1:a+w/2,y0:F.fy+s,y1:F.fy+s+h,a,w,h,s,...o};OL.push(q);return q};
const opsOn=(F,ax,c,a0,a1)=>OL.filter(o=>o.F===F&&o.ax===ax&&Math.abs(o.c-c)<.02&&o.a0>=a0-.01&&o.a1<=a1+.01);
const wallAt=(F,ax,c,a0,a1)=>WL.find(w=>w.F===F&&w.ax===ax&&Math.abs(w.c-c)<.02&&w.a0<=a0+.35&&w.a1>=a1-.35);
/* 部屋の内側4面。box=壁芯の座標 [x0,x1,z0,z1] */
function roomIn(b,F,fin,[x0,x1,z0,z1],{skip='',floor,ceil=IVORY,ceilM='plaster',ao}={}){const S=fin?.(F),th=(ax,c,a0,a1)=>{const w=wallAt(F,ax,c,a0,a1);return w?w.t/2:0};
 const tn=th('x',z0,x0,x1),ts=th('x',z1,x0,x1),tw=th('z',x0,z0,z1),te=th('z',x1,z0,z1),X0=x0+tw,X1=x1-te,Z0=z0+tn,Z1=z1-ts;
 if(S){if(!skip.includes('n'))face(b,'x',X0,X1,Z0,F.fy,F.ce,opsOn(F,'x',z0,x0,x1),S,1);if(!skip.includes('s'))face(b,'x',X0,X1,Z1,F.fy,F.ce,opsOn(F,'x',z1,x0,x1),S,-1);if(!skip.includes('w'))face(b,'z',Z0,Z1,X0,F.fy,F.ce,opsOn(F,'z',x0,z0,z1),S,1);if(!skip.includes('e'))face(b,'z',Z0,Z1,X1,F.fy,F.ce,opsOn(F,'z',x1,z0,z1),S,-1)}
 if(floor)fq(b,floor[0],floor[1],x0,x1,z0,z1,F.fy);if(ceil)cq(b,ceil,X0,X1,Z0,Z1,ceilM,F.ce);return[X0,X1,Z0,Z1]}
/* ---------- 区画の定義 ---------- */
zone_('Lobby','メインロビー',[[-7,0,-17.2],[7,7.0,0]],F1);
zone_('Reception','フロント',[[-12,0,-8.5],[-7,3.6,0]],F1);
zone_('Office','支配人室',[[-18,0,-8.5],[-12,3.6,0]],F1);
zone_('StairS','従業員階段',[[-22,0,-8.5],[-18,10.3,0]],F1);
zone_('Corr1W','従業員通路',[[-22,0,-10.7],[-7,3.6,-8.5]],F1);
zone_('Corr1E','エレベーターホール',[[7,0,-10.7],[22,3.6,-8.5]],F1);
zone_('Restaurant','レストラン',[[-16.5,0,-17.2],[-7,3.6,-10.7]],F1);
zone_('Kitchen','厨房',[[-22,0,-17.2],[-16.5,3.6,-10.7]],F1);
zone_('Shop','売店',[[7,0,-5.7],[14,3.6,0]],F1);
zone_('WC','ロビートイレ',[[10.1,0,-8.5],[14,3.6,-5.7]],F1);
zone_('Cleaning','清掃用具室',[[14,0,-8.5],[18.2,3.6,0]],F1);
zone_('Laundry','洗濯室',[[7,0,-17.2],[12,3.6,-10.7]],F1);
zone_('Machine','設備管理室',[[12,0,-17.2],[16,3.6,-10.7]],F1);
zone_('Staff','従業員休憩室',[[16,0,-17.2],[22,3.6,-10.7]],F1);
zone_('Lift','エレベーター',[[7.3,0,-8.5],[9.9,10.3,-5.9]],F1);
zone_('Corr2W','2階 西廊下',[[-22,3.6,-10.7],[-7,7.0,-8.5]],F2);
zone_('Corr2E','2階 東廊下',[[7,3.6,-10.7],[22,7.0,-8.5]],F2);
zone_('Linen2','2階 リネン庫',[[-3.2,3.6,-4],[3.2,7.0,0]],F2);
zone_('Rest2','2階 休憩スペース',[[-7,3.6,-4],[-3.2,7.0,0]],F2);
zone_('Vend2','2階 自販機・製氷機',[[3.2,3.6,-4],[7,7.0,0]],F2);
zone_('Corr3','3階 廊下',[[-22,7.0,-10.7],[22,10.3,-8.5]],F3);
zone_('Lounge3','展望ラウンジ',[[-7,7.0,-17.2],[7,10.3,-10.7]],F3);
zone_('Linen3','3階 リネン庫',[[-7,7.0,-8.5],[0,10.3,-4]],F3);
zone_('Cart3','清掃カート置き場',[[0,7.0,-8.5],[7,10.3,-4]],F3);
const RW=7.5,ROOMS_=[];
for(const F of[F2,F3])[[-22,true],[-14.5,false],[7,true],[14.5,false]].forEach(([x,m],i)=>{const no=F.n*100+i+1,k='Room'+no;ROOMS_.push({no,k,F,x,m});const y0=F.y0-.1,y1=F.y1-.1;zone_(k,no+'号室',[[x,y0,-17.2],[x+RW,y1,-10.7]],F);const bw=F.n===3?3.1:2.6,bx=m?[x+RW-bw,x+RW]:[x,x+bw];zone_(k+'_Bath',no+'号室 浴室',[[bx[0],y0,-13.26],[bx[1],y1,-10.7]],F,{bath:k});for(const q of['g','f','i','shell'])zones[k+'_Bath'][q]=zones[k][q]});
const roomDoorX=r=>r.x+(r.m?RW-4.2:4.2), roomWinX=r=>r.x+(r.m?RW-3.9:3.9);

function registerWalls(){
 /* ---- 外周(芯は外面から .1 内側) ---- */
 const N=-17.1,S=-.1,E=21.9;
 for(const F of FLOORS){W_(F,'x',-22,-7,N,.2,-1);W_(F,'x',-7,7,N,.2,-1);W_(F,'x',7,22,N,.2,-1);W_(F,'z',-17.2,-8.5,E,.2,1);W_(F,'z',-17.2,-8.5,-E,.2,-1);W_(F,'z',-8.5,0,-E,.2,-1);W_(F,'x',-22,-18,S,.2,1)}
 W_(F1,'x',-18,-7,S,.2,1);W_(F1,'x',-7,7,S,.2,1);W_(F1,'x',7,18.2,S,.2,1);W_(F1,'z',-8.5,0,18.1,.2,1);W_(F1,'x',18.2,22,-8.6,.2,1);
 W_(F2,'x',-7,7,S,.2,1);for(const s of[-1,1])W_(F2,'z',-8.4,0,s*6.9,.2,s);W_(F3,'x',-7,7,-4.1,.2,1);for(const s of[-1,1])W_(F3,'z',-8.4,-4,s*6.9,.2,s);
 for(const F of[F2,F3]){W_(F,'x',-18,-7,-8.6,.2,1);W_(F,'x',7,22,-8.6,.2,1);W_(F,'z',-8.5,0,-18.1,.2,1)}
 /* ---- 1階の内壁 ---- */
 W_(F1,'z',-17.2,-10.7,-7,.2);W_(F1,'z',-10.7,-8.5,-7,.2);W_(F1,'z',-8.5,0,-7,.2);W_(F1,'z',-17.2,-10.7,7,.2);W_(F1,'z',-10.7,-8.5,7,.2);W_(F1,'z',-8.5,0,7,.2);
 W_(F1,'x',-22,-7,-10.7);W_(F1,'x',7,22,-10.7);W_(F1,'x',-22,-7,-8.5);W_(F1,'x',7,18.2,-8.5);
 W_(F1,'z',-8.5,0,-12);W_(F1,'z',-8.5,0,-18);W_(F1,'z',-17.2,-10.7,-16.5);W_(F1,'z',-17.2,-10.7,12);W_(F1,'z',-17.2,-10.7,16);W_(F1,'z',-8.5,0,14);W_(F1,'x',7,14,-5.7);W_(F1,'z',-8.5,-5.7,10.02,.16);
 /* ---- 2階・3階の内壁 ---- */
 for(const F of[F2,F3]){W_(F,'x',-22,-7,-10.7);W_(F,'x',7,22,-10.7)}
 W_(F2,'z',-10.7,-8.5,-7,.2);W_(F2,'z',-10.7,-8.5,7,.2);W_(F2,'z',-17.2,-10.7,-7,.2);W_(F2,'z',-17.2,-10.7,7,.2);W_(F2,'x',-3.2,3.2,-4);W_(F2,'z',-4,0,-3.2);W_(F2,'z',-4,0,3.2);
 W_(F3,'z',-17.2,-10.7,-7,.2);W_(F3,'z',-17.2,-10.7,7,.2);W_(F3,'x',-7,7,-10.7);W_(F3,'x',-7,7,-8.5);W_(F3,'z',-8.5,-4,0);
}
const SHX=8.6;/* 昇降路の中心 */
function registerOpenings(){
 /* 1階 */
 O_(F1,'x',-.1,0,3.4,2.55,0,{k:'auto'});for(const s of[-1,1])O_(F1,'x',-.1,s*4.55,2.6,1.9,.45,{k:'win',z:'Lobby',id:'Lobby_Front_'+(s<0?'L':'R'),cur:0x2f6a6a});
 O_(F1,'x',-.1,-9.5,2.4,1.45,.75,{k:'win',z:'Reception',id:'Reception_Window',cur:0x8a3f2c});O_(F1,'x',-.1,-15,2.6,1.45,.75,{k:'win',z:'Office',id:'Office_Window',cur:0x2f5f62});
 O_(F1,'x',-.1,8.9,2.4,1.9,.4,{k:'win',z:'Shop',id:'Shop_Window_1',fixed:1});O_(F1,'x',-.1,12.1,2.4,1.9,.4,{k:'win',z:'Shop',id:'Shop_Window_2',fixed:1});O_(F1,'x',-.1,16.1,1.6,.9,1.3,{k:'win',z:'Cleaning',id:'Cleaning_Window',frost:1});
 O_(F1,'z',-7,-4.2,5.0,2.45,0,{k:'gap'});O_(F1,'z',7,-3.0,3.2,2.45,0,{k:'gap'});O_(F1,'z',7,-9.6,1.8,2.45,0,{k:'gap'});O_(F1,'z',-7,-9.6,1.06,2.1,0,{k:'door',id:'StaffPass_Door',z:'Corr1W',ry:-PI/2,sign:['従業員専用','#2f5f62','#fff6e0'],dc:0x3f6a68,glassH:.5});O_(F1,'z',-7,-13.7,3.2,2.5,0,{k:'gap'});
 O_(F1,'x',-8.5,-8.4,.96,2.1,0,{k:'door',id:'Reception_Door',z:'Reception',ry:PI,sign:['フロント  STAFF']});O_(F1,'z',-12,-7.4,.96,2.1,0,{k:'door',id:'Office_Inner_Door',z:'Office',ry:PI/2,sign:['支配人室'],inward:true});O_(F1,'x',-8.5,-16.2,.96,2.1,0,{k:'door',id:'Office_Door',z:'Office',ry:PI,sign:['支配人室']});
 O_(F1,'x',-8.5,-20,1.7,2.3,0,{k:'gap'});O_(F1,'x',-10.7,-18.9,1.15,2.15,0,{k:'door',id:'Kitchen_Door',z:'Kitchen',ry:0,sign:['厨房'],steel:1,glassH:.5});O_(F1,'z',-16.5,-15.4,1.1,2.15,0,{k:'door',id:'Kitchen_ServeDoor',z:'Restaurant',ry:PI/2,sign:['配膳口'],steel:1,glassH:.5});O_(F1,'z',-16.5,-12.9,2.4,1.08,1.0,{k:'pass'});
 for(const [i,x] of[[1,-14.6],[3,-8.8]])O_(F1,'x',-17.1,x,2.3,2.0,.4,{k:'win',z:'Restaurant',id:'Restaurant_Window_'+i,cur:0xb98a45});O_(F1,'x',-17.1,-11.7,2.3,2.4,0,{k:'pair',z:'Restaurant',id:'Restaurant_TerraceDoor',label:'テラスの扉'});
 O_(F1,'x',-17.1,-19.3,2.0,1.05,1.12,{k:'win',z:'Kitchen',id:'Kitchen_Window'});O_(F1,'z',-21.9,-9.6,1.1,2.15,0,{k:'door',id:'Delivery_Door',z:'Corr1W',ry:-PI/2,sign:['搬入口'],steel:1,ext:1});O_(F1,'z',-21.9,-13.2,1.4,.9,1.4,{k:'win',z:'Kitchen',id:'Kitchen_Window_W'});
 O_(F1,'x',-8.5,12,.96,2.1,0,{k:'door',id:'WC_Door',z:'WC',ry:PI,sign:['お手洗い','#2f6a7a','#fff6e0'],dc:0x3f7a78});O_(F1,'x',-8.5,16,1.06,2.1,0,{k:'door',id:'Cleaning_Door',z:'Cleaning',ry:PI,sign:['清掃用具室'],dc:0x6d7a6a});
 O_(F1,'x',-10.7,9.5,1.0,2.1,0,{k:'door',id:'Laundry_Door',z:'Laundry',ry:0,sign:['洗濯室'],dc:0x6d7a6a});O_(F1,'x',-10.7,14,1.0,2.1,0,{k:'door',id:'Machine_Door',z:'Machine',ry:0,sign:['⚠ 設備管理室','#d9b23c','#1d1a14'],steel:1});O_(F1,'x',-10.7,18.4,.96,2.1,0,{k:'door',id:'Staff_Door',z:'Staff',ry:0,sign:['従業員休憩室'],dc:0x3f6a68});
 O_(F1,'x',-17.1,9.5,1.8,.95,1.25,{k:'win',z:'Laundry',id:'Laundry_Window'});O_(F1,'x',-17.1,12.75,.9,.7,1.6,{k:'win',z:'Machine',id:'Machine_Window',frost:1});O_(F1,'x',-17.1,17.7,1.0,2.1,0,{k:'door',id:'Pool_StaffDoor',z:'Staff',ry:PI,sign:['プールサイド'],ext:1,dc:0x2f6a6a,glassH:1.0});O_(F1,'x',-17.1,20.0,1.9,1.3,.85,{k:'win',z:'Staff',id:'Staff_Window',cur:0xb98a45});
 O_(F1,'z',21.9,-9.6,1.0,2.1,0,{k:'door',id:'Exit_East_1',z:'Corr1E',ry:PI/2,exit:1});O_(F1,'x',-8.6,20.1,1.9,1.4,.75,{k:'win',z:'Corr1E',id:'Corr1E_Window',cur:0x2f6a6a});
 O_(F1,'x',-8.5,SHX,1.2,2.15,0,{k:'lift'});
 /* 海側の大窓:3連。1階と2階を貫く */
 for(const x of[-3.25,0,3.25]){O_(F1,'x',-17.1,x,2.9,x?3.0:3.4,x?.4:0,{k:'tall'});O_(F2,'x',-17.1,x,2.9,2.7,0,{k:'tall'})}
 for(const s of[-1,1]){O_(F1,'x',-17.1,s*6.0,1.35,2.2,.4,{k:'win',z:'Lobby',id:'Lobby_Sea_'+(s<0?'L':'R'),fixed:1});O_(F2,'x',-17.1,s*6.0,1.35,2.0,.5,{k:'win',z:'Lobby',id:'Lobby_Sea2_'+(s<0?'L':'R'),fixed:1,F:F2})}
 /* 2階 */
 for(const x of[-15.4,-12.4,-9.4])O_(F2,'x',-8.6,x,1.7,1.5,.7,{k:'win',z:'Corr2W',id:'Corr2W_Window_'+Math.round(-x),cur:0x8a3f2c});for(const x of[12.0,15.2,18.4])O_(F2,'x',-8.6,x,1.7,1.5,.7,{k:'win',z:'Corr2E',id:'Corr2E_Window_'+Math.round(x),cur:0x8a3f2c});
 O_(F2,'z',-7,-9.6,1.8,2.45,0,{k:'gap'});O_(F2,'z',7,-9.6,1.8,2.45,0,{k:'gap'});O_(F2,'x',-8.6,-20,1.7,2.3,0,{k:'gap'});O_(F3,'x',-8.6,-20,1.7,2.3,0,{k:'gap'});
 O_(F2,'x',-4,0,1.06,2.1,0,{k:'door',id:'Linen2_Door',z:'Linen2',ry:PI,sign:['リネン庫'],dc:0x6d7a6a});
 O_(F2,'x',-.1,-5.05,2.2,1.5,.7,{k:'win',z:'Rest2',id:'Rest2_Window',cur:0x2f6a6a});O_(F2,'x',-.1,0,2.2,1.5,.7,{k:'win',z:'Linen2',id:'Linen2_Window'});O_(F2,'x',-.1,5.05,2.2,1.5,.7,{k:'win',z:'Vend2',id:'Vend2_Window',cur:0x2f6a6a});
 O_(F2,'z',21.9,-9.6,1.0,2.1,0,{k:'door',id:'Exit_East_2',z:'Corr2E',ry:PI/2,exit:1});O_(F3,'z',21.9,-9.6,1.0,2.1,0,{k:'door',id:'Exit_East_3',z:'Corr3',ry:PI/2,exit:1});
 for(const F of[F2,F3])O_(F,'x',-8.6,SHX,1.2,2.15,0,{k:'lift'});
 /* 3階 */
 for(const x of[-15.4,-12.4,-9.4,12.0,15.2,18.4])O_(F3,'x',-8.6,x,1.7,1.5,.7,{k:'win',z:'Corr3',id:'Corr3_Window_'+Math.round(Math.abs(x)*10)*Math.sign(x),cur:0x2f5f62});
 O_(F3,'x',-10.7,0,6.0,2.45,0,{k:'gap'});O_(F3,'x',-8.5,-3.4,1.06,2.1,0,{k:'door',id:'Linen3_Door',z:'Linen3',ry:PI,sign:['リネン庫'],dc:0x6d7a6a});O_(F3,'x',-8.5,3.4,1.2,2.1,0,{k:'gap'});
 O_(F3,'x',-4.1,-3.5,1.8,1.4,.75,{k:'win',z:'Linen3',id:'Linen3_Window'});O_(F3,'x',-4.1,3.5,1.8,1.4,.75,{k:'win',z:'Cart3',id:'Cart3_Window'});
 for(const x of[-4.6,0,4.6])O_(F3,'x',-17.1,x,3.6,2.15,.35,{k:'win',z:'Lounge3',id:'Lounge3_Window_'+(x<0?1:x?3:2),fixed:1,cur:0x2f5f62,open:.18});
 /* 従業員階段の窓 */
 for(const F of FLOORS)O_(F,'x',-.1,-20,1.4,1.4,.9,{k:'win',z:'StairS',id:'StairS_Window_'+F.n,frost:F.n===1});
 /* 客室 */
 for(const r of ROOMS_){r.F.n===2?O_(F2,'x',-17.1,roomWinX(r),2.4,1.7,.55,{k:'room'}):O_(F3,'x',-17.1,roomWinX(r),2.7,2.3,0,{k:'balc'});O_(r.F,'x',-10.7,roomDoorX(r),.96,2.1,0,{k:'rdoor'})}
 O_(F3,'z',21.9,-15.6,2.2,1.75,.5,{k:'side304'})
}
function buildShell(){registerWalls();registerOpenings();const B_={1:new B(),2:new B(),3:new B()};
 /* 壁の本体・当たり判定・開口の見込み */
 for(const w of WL){const ops=opsOn(w.F,w.ax,w.c,w.a0,w.a1),x=w.ext?EXT(w.F):null,c0=w.c-w.t/2,c1=w.c+w.t/2;setF(w.F);const plain=ops.filter(o=>o.k!=='tall');
  if(ops.some(o=>o.k==='tall')){wall(B_[w.F.n],w.ax,w.a0,w.a1,c0,c1,w.F.y0,w.F.y1,ops.map(o=>o.k==='tall'?{...o,y0:w.F.n===1?o.y0:w.F.y0,y1:w.F.n===1?w.F.y1:o.y1}:o),w.ext>0?x:null,w.ext<0?x:null,{rev:null})}
  else wall(B_[w.F.n],w.ax,w.a0,w.a1,c0,c1,w.F.y0,w.F.y1,ops,w.ext>0?x:null,w.ext<0?x:null,{rev:{m:'wood',c:w.ext?0xe6d8b6:TR}})}
 setF(F1);const b1=B_[1],b2=B_[2],b3=B_[3];
 /* ---- 1階の内装 ---- */
 const R1=(k,fin,box,o)=>{const r=roomIn(b1,F1,fin,box,o);zones[k].inn=r;return r};
 R1('Reception',FIN.lobby,[-12,-7,-8.5,-.1],{floor:['parquet',0x9a5f38]});R1('Office',FIN.office,[-18,-12,-8.5,-.1],{floor:['carpet',0x2f5a5a]});
 R1('Corr1W',FIN.back,[-21.9,-7,-10.7,-8.5],{floor:['check',0xcfd2bd]});R1('Corr1E',FIN.lobby,[7,21.9,-10.7,-8.5],{floor:['runner',0x7a3228],skip:'s'});
 {const S=FIN.lobby(F1);face(b1,'x',7.1,18.2,-8.575,F1.fy,F1.ce,opsOn(F1,'x',-8.5,7,18.2),S,-1);face(b1,'x',18.2,21.8,-8.7,F1.fy,F1.ce,opsOn(F1,'x',-8.6,18.2,22),S,-1);face(b1,'z',-8.7,-8.575,18.2,F1.fy,F1.ce,[],S,1);fq(b1,'runner',0x7a3228,18.2,21.9,-8.7,-8.5)}
 R1('Restaurant',FIN.rest,[-16.5,-7,-17.1,-10.7],{floor:['parquet',0xa8713f]});R1('Kitchen',FIN.kitchen,[-21.9,-16.5,-17.1,-10.7],{floor:['tile',0xcfc3ab]});
 R1('Shop',FIN.shop,[7,14,-5.7,-.1],{floor:['parquet',0xb07a48]});R1('WC',FIN.wc,[10.1,14,-8.5,-5.7],{floor:['tile',0xb9d0c8]});R1('Cleaning',FIN.back,[14,18.1,-8.5,-.1],{floor:['concrete',0xb9b2a4]});
 R1('Laundry',FIN.back,[7,12,-17.1,-10.7],{floor:['check',0xcfd6cc]});R1('Machine',FIN.plant,[12,16,-17.1,-10.7],{floor:['concrete',0xa9a294]});R1('Staff',FIN.back,[16,21.9,-17.1,-10.7],{floor:['plank',0x9a7048]});
 /* ロビー1階 */
 {const S=FIN.lobby(F1),N1=opsOn(F1,'x',-17.1,-7,7).map(o=>o.k==='tall'?{...o,y1:9}:o);
  face(b1,'x',-6.9,6.9,-.2,F1.fy,F1.ce,opsOn(F1,'x',-.1,-7,7),S,-1);face(b1,'z',-17,-.2,-6.9,F1.fy,F1.ce,opsOn(F1,'z',-7,-17.2,0),S,1);face(b1,'z',-17,-.2,6.9,F1.fy,F1.ce,opsOn(F1,'z',7,-17.2,0),S,-1);
  face(b1,'x',-6.9,-5,-17,F1.fy,F1.ce,opsOn(F1,'x',-17.1,-7,-5),S,1);face(b1,'x',5,6.9,-17,F1.fy,F1.ce,opsOn(F1,'x',-17.1,5,7),S,1);
  const up={m:'damask',c:0xecd9ae,low:S.low,trim:{base:S.trim.base,rail:true}};face(b1,'x',-5,5,-17,F1.fy,F2.fy,opsOn(F1,'x',-17.1,-5,5).map(o=>({...o,y1:F2.fy})),up,1);
  /* 床:磨いたタイルと中央の円形模様 */fq(b1,'tile',0xe9dcc0,-6.9,6.9,-17,-.1);lobbyFloor(b1);
  /* 回廊の下の天井 */for(const [x0,x1,z0,z1] of[[-6.9,-5,-17,-6.4],[5,6.9,-17,-6.4],[-6.9,6.9,-6.4,-.2]])cq(b1,IVORY,x0,x1,z0,z1)}
 /* ---- 2階 ---- */
 setF(F2);const R2=(k,fin,box,o)=>{zones[k].inn=roomIn(b2,F2,fin,box,o)};
 for(const s of[-1,1]){const k=s<0?'Corr2W':'Corr2E',bx=s<0?[-21.9,-7]:[7,21.9];R2(k,FIN.hall2,[...bx,-10.7,-8.6],{floor:['runner',0x2f5a5c]})}
 R2('Linen2',FIN.back,[-3.2,3.2,-4,-.1],{floor:['check',0xcfd2bd]});R2('Rest2',FIN.lounge,[-6.9,-3.2,-4,-.1],{floor:['carpet',0x7a3a2c],skip:'n'});R2('Vend2',FIN.lounge,[3.2,6.9,-4,-.1],{floor:['tile',0xd9cbb0],skip:'n'});
 {const S=FIN.lobby(F2),N=opsOn(F2,'x',-17.1,-7,7);S.trim={...S.trim,crown:IVORY};face(b2,'x',-6.9,-5,-17,F2.fy,F2.ce,N.filter(o=>o.a1<-5),S,1);face(b2,'x',5,6.9,-17,F2.fy,F2.ce,N.filter(o=>o.a0>5),S,1);face(b2,'x',-5,5,-17,F2.fy,F2.ce,N.filter(o=>o.k==='tall'),{m:'damask',c:0xecd9ae,trim:{crown:IVORY}},1);
  face(b2,'z',-17,-4,-6.9,F2.fy,F2.ce,opsOn(F2,'z',-7,-17.2,0),S,1);face(b2,'z',-17,-4,6.9,F2.fy,F2.ce,opsOn(F2,'z',7,-17.2,0),S,-1);face(b2,'x',-3.2,3.2,-4.075,F2.fy,F2.ce,opsOn(F2,'x',-4,-3.2,3.2),S,-1);
  for(const s of[-1,1])W2post(b2,s*3.2,-4);
  /* 回廊の床(絨毯)と縁 */for(const [x0,x1,z0,z1] of[[-6.9,-5,-17,-6.4],[5,6.9,-17,-6.4],[-6.9,6.9,-6.4,-4]])fq(b2,'runner',0x7a3228,x0,x1,z0,z1);
  galleryEdge(b2);lobbyCeiling(b2)}
 /* ---- 3階 ---- */
 setF(F3);const R3=(k,fin,box,o)=>{zones[k].inn=roomIn(b3,F3,fin,box,o)};
 {const S=FIN.hall3(F3);const x0=-21.8,x1=21.8;face(b3,'x',x0,x1,-10.625,F3.fy,F3.ce,opsOn(F3,'x',-10.7,-22,22),S,1);face(b3,'x',x0,-6.9,-8.7,F3.fy,F3.ce,opsOn(F3,'x',-8.6,-18,-7).concat(opsOn(F3,'x',-8.6,-22,-18)),S,-1);face(b3,'x',6.9,x1,-8.7,F3.fy,F3.ce,opsOn(F3,'x',-8.6,7,22),S,-1);face(b3,'x',-6.9,6.9,-8.575,F3.fy,F3.ce,opsOn(F3,'x',-8.5,-7,7),S,-1);for(const s of[-1,1])face(b3,'z',-8.7,-8.575,s*6.9,F3.fy,F3.ce,[],S,-s);
  face(b3,'z',-10.625,-8.7,x0,F3.fy,F3.ce,[],S,1);face(b3,'z',-10.625,-8.7,x1,F3.fy,F3.ce,opsOn(F3,'z',21.9,-17.2,-8.5),S,-1);fq(b3,'runner',0x6a2a2a,x0,x1,-10.7,-8.7);fq(b3,'runner',0x6a2a2a,-6.9,6.9,-8.7,-8.5);cq(b3,IVORY,x0,x1,-10.625,-8.7);cq(b3,IVORY,-6.9,6.9,-8.7,-8.575);zones.Corr3.inn=[x0,x1,-10.625,-8.7]}
 R3('Lounge3',FIN.lounge,[-7,7,-17.1,-10.7],{floor:['carpet',0x2f5a5c]});R3('Linen3',FIN.back,[-6.9,0,-8.5,-4.1],{floor:['check',0xcfd2bd]});R3('Cart3',FIN.back,[0,6.9,-8.5,-4.1],{floor:['check',0xcfd2bd]});
 /* 従業員階段の内側(3階分) */
 for(const F of FLOORS){setF(F);const b=B_[F.n],S={m:'plaster',c:0xd6d0ba,low:{m:'plaster',c:0x7f9f98,h:F.fy+1.1},trim:F.n===1?{base:0x5b564c}:undefined};const y1=F.n===3?F.ce:F.y1,z0=F.n===1?-8.425:-8.5;face(b,'x',-21.8,-18.2+(F.n===1?.125:0),-.2,F.fy,y1,opsOn(F,'x',-.1,-22,-18),S,-1);face(b,'x',-21.8,-18.075,z0,F.fy,y1,opsOn(F,'x',F.n===1?-8.5:-8.6,F.n===1?-22:-22,-18),S,1);face(b,'z',z0,-.2,-21.8,F.fy,y1,[],S,1);face(b,'z',z0,-.2,F.n===1?-18.075:-18.2,F.fy,y1,[],S,-1);if(F.n===3)cq(b,IVORY,-21.8,-18.2,-8.5,-.2,'plaster',F.ce)}
 setF(F1);fq(b1,'concrete',0xb2ab9c,-21.9,-18,-8.5,-.1,F1.fy);
 /* 壁の途切れ:従業員階段の口(2階と3階は壁芯 -8.6 が西棟の南壁を兼ねる) */
 for(const w of OL)if(w.k==='gap')casing(B_[w.F.n],w.ax,w.a0,w.a1,w.c-(wallAt(w.F,w.ax,w.c,w.a0,w.a1)?.t||.15)/2,w.c+(wallAt(w.F,w.ax,w.c,w.a0,w.a1)?.t||.15)/2,w.y0,w.y1);
 for(const F of FLOORS)GF[F.n].add(B_[F.n].build('Shell_Floor0'+F.n));
 for(const [k,F] of Object.entries({1:F1,2:F2,3:F3})){setF(F);const L=Object.values(zones).filter(z=>z.F===F&&z.inn).map(z=>z.inn);if(F.n===1)L.push([-6.9,6.9,-17,-.2]);if(F.n===2)L.push([-6.9,6.9,-17,-4.1,.5]);GF[F.n].add(shadeAO('CornerShade_0'+k,L))}
 /* ---- 床の当たり ---- */
 slabCol(-22,22,-.6,F1.fy,-17.2,-8.5);slabCol(-22,18.2,-.6,F1.fy,-8.5,0);
 for(const s of[-1,1]){const X=(a,c)=>s<0?[-c,-a]:[a,c];slabCol(...X(7,22),3.3,3.7,-17.2,-8.5);slabCol(...X(5,7),3.3,3.7,-17.2,-4)}
 slabCol(-7,7,3.3,3.7,-6.4,0);slabCol(-18,-7,3.45,3.7,-8.5,0);slabCol(9.9,18.2,3.45,3.7,-8.5,0);slabCol(7,9.9,3.45,3.7,-5.85,0);
 slabCol(-22,22,6.75,7.1,-17.2,-8.5);slabCol(-7,7,6.75,7.1,-8.5,0);slabCol(-22,22,10.1,10.35,-17.2,-8.5);slabCol(-7,7,10.1,10.35,-8.5,-4);
 buildGrandStairs();buildServiceStairs();buildRoofs();buildOpenings()}
function W2post(b,x,z){b.box('wood',TR,[.18,F2.ce-F2.fy,.18],[x,(F2.ce+F2.fy)/2,z],{ch:.014,wear:.3})}

/* ---------- ロビーの床:同心円と放射状の羅針盤模様 ---------- */
function lobbyFloor(b){const cx=0,cz=-9.2,y=F1.fy+.004,ring=(r0,r1,c,n=56,m='tile',a0=0,a1=2*PI,dy=0)=>{for(let i=0;i<n;i++){const p=a0+(a1-a0)*i/n,q=a0+(a1-a0)*(i+1)/n,v=(r,a)=>[cx+Math.sin(a)*r,y+dy,cz+Math.cos(a)*r];b.quad(m,c,v(r0,p),v(r1,p),v(r1,q),v(r0,q))}};
 ring(2.95,3.1,BRASS,64,'metal');ring(2.35,2.95,0x7a3a2a,56,'tile');ring(2.25,2.35,BRASS,64,'metal');ring(0,2.25,0xf4ead2,48,'tile');
 for(let i=0;i<16;i++){const a=i*PI/8,L=i%4===0?2.15:i%2===0?1.6:1.05,w=i%4===0?.3:.2,c=i%4===0?0x2a6a6c:i%2===0?0x7a3a2a:BRASS,t=(d,r)=>[cx+Math.sin(a+d)*r,y+.004+(3-(i%4===0?0:i%2===0?1:2))*.0012,cz+Math.cos(a+d)*r];const k=col(c),k2=k.clone().multiplyScalar(.62);b.tri(i%2?'metal':'satin',[...t(0,0),...t(-w,.42),...t(0,L),...t(0,0),...t(0,L),...t(-w,.42)],[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],k2);b.tri(i%2?'metal':'satin',[...t(0,0),...t(0,L),...t(w,.42),...t(0,0),...t(w,.42),...t(0,L)],[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],k)}
 ring(0,.2,BRASS,20,'metal',0,2*PI,.01);
 for(let i=0;i<12;i++){const a=(i+.5)*PI/6,r=2.65;const p=[[0,-.2],[.13,0],[0,.2],[-.13,0]].map(([u,v])=>[cx+Math.sin(a)*(r+v)+Math.cos(a)*u,y+.003,cz+Math.cos(a)*(r+v)-Math.sin(a)*u]);b.quad('tile',0xf4ead2,p[0],p[1],p[2],p[3])}
 /* 外周の帯と市松の留め石 */const Y=F1.fy+.003,bd=(x0,x1,z0,z1,c,m='tile')=>fq(b,m,c,x0,x1,z0,z1,Y);for(const [a,w,c,m] of[[.35,.22,0x7a3a2a,'tile'],[.62,.05,BRASS,'metal']]){const X=6.9-a,z0=-17+a,z1=-.2-a;bd(-X,X,z1-w,z1,c,m);bd(-X,X,z0,z0+w,c,m);bd(-X,-X+w,z0+w,z1-w,c,m);bd(X-w,X,z0+w,z1-w,c,m)}
 for(let x=-5.4;x<=5.41;x+=1.8)for(let z=-15.6;z<=-1.4;z+=1.8){if(Math.hypot(x-cx,z-cz)<3.4)continue;b.quad('tile',0x4f7f7c,[x-.13,Y,z],[x,Y,z+.13],[x+.13,Y,z],[x,Y,z-.13])}}
/* 回廊の縁:化粧梁・真鍮・手すり・持ち送りの柱 */
function galleryEdge(b){const y0=3.3,y1=3.7,fas=(ax,a0,a1,c,s)=>{const L=a1-a0,m=(a0+a1)/2,p=(y,d)=>ax==='x'?[m,y,c+s*d]:[c+s*d,y,m],sz=(h,t)=>ax==='x'?[L,h,t]:[t,h,L];b.box('wood',REDW,sz(.44,.1),p(3.48,-.02),{ch:.01,wear:.25}).box('metal',BRASS,sz(.03,.03),p(3.62,.045),{ch:.004}).box('metal',BRASS,sz(.03,.03),p(3.34,.045),{ch:.004}).box('wood',0x8a5230,sz(.05,.16),p(3.7,.01),{ch:.012,wear:.4});const n=Math.round(L/.75);for(let i=0;i<n;i++){const a=a0+(i+.5)*L/n;for(let k=0;k<3;k++){const w=.34-k*.1;b.box('wood',0x8a5230,ax==='x'?[w,.045,.02]:[.02,.045,w],ax==='x'?[a,3.4+k*.055,c+s*.045]:[c+s*.045,3.4+k*.055,a],{ch:.004})}}};
 fas('x',-5,5,-6.4,-1);balustrade(b,'x',-5,5,-6.36,F2.fy);
 for(const s of[-1,1]){fas('z',-17,-6.4,s*5,-s);/* 階段の踊り場につながる所だけ手すりを開ける */balustrade(b,'z',-13.45,-6.4,s*5.04,F2.fy);balustrade(b,'z',-17,-15.15,s*5.04,F2.fy)}
 /* 柱(アールデコの段付き柱頭) */
 for(const s of[-1,1])for(const z of[-6.4,-11.6,-16.75]){const x=s*5.02;const lv=(yb,yt,big)=>{b.box('satin',0xe6d8b8,[big?.62:.5,.34,big?.62:.5],[x,yb+.17,z],{ch:.03,j:0}).box('satin',0x2f5a5c,[big?.66:.53,.08,big?.66:.53],[x,yb+.04,z],{ch:.012,j:0}).box('metal',BRASS,[.44,.03,.44],[x,yb+.36,z],{ch:.006}).cyl('plaster',0xf1e6cc,.17,.185,yt-yb-1.0,[x,yb+.37+(yt-yb-1.0)/2,z],{seg:16});for(let k=0;k<4;k++)b.box(k%2?'metal':'plaster',k%2?BRASS:0xf1e6cc,[.36+k*.07,k%2?.025:.12,.36+k*.07],[x,yt-.6+k*.12,z],{ch:.008});for(let i=0;i<8;i++){const a=i*PI/4;b.box('plaster',0xe6d8b6,[.03,yt-yb-1.05,.03],[x+Math.cos(a)*.178,yb+.37+(yt-yb-1.0)/2,z+Math.sin(a)*.178],{ch:.006})}};lv(F1.fy,3.27,1);addCol(x-.26,x+.26,0,3.3,z-.26,z+.26,'pillar');lv(F2.fy,F2.ce,0);addCol(x-.22,x+.22,F2.fy,F2.ce,z-.22,z+.22,'pillar')}}
/* 吹き抜けの天井:格天井と中央の円形飾り */
function lobbyCeiling(b){const y=F2.ce;cq(b,0xf4ecd8,-6.9,6.9,-17,-4.075,'plaster',y);for(const x of[-5.0,-2.9,2.9,5.0])b.box('plaster',0xe9dcbc,[.24,.2,12.9],[x,y-.1,-10.55],{ch:.02});for(const z of[-6.4,-7.7,-10.9,-13.6,-16.0])for(const [a,c] of[[-6.9,6.9]])b.box('plaster',0xe9dcbc,[13.8,.17,.24],[0,y-.085,z],{ch:.02});
 for(const [r,h,c,m] of[[2.1,.24,0xe9dcbc,'plaster'],[1.75,.3,0xf4ecd8,'plaster'],[1.2,.34,BRASS,'metal'],[1.12,.36,0xe9dcbc,'plaster']])b.cyl(m,c,r,r+.05,h,[0,y-h/2,-9.2],{seg:40});for(let i=0;i<24;i++){const a=i*PI/12;b.box('metal',BRASS,[.03,.02,.42],[Math.sin(a)*1.95,y-.245,-9.2+Math.cos(a)*1.95],{r:[0,a,0],ch:.004})}
 for(const x of[-3.95,3.95])for(const z of[-7.05,-9.3,-12.25,-14.8]){b.box('metal',BRASS,[.5,.015,.5],[x,y-.012,z],{r:[0,PI/4,0],ch:.004}).box('plaster',0x3f7a78,[.36,.03,.36],[x,y-.02,z],{r:[0,PI/4,0],ch:.01})}
 for(const s of[-1,1]){b.box('plaster',0xe9dcbc,[.28,.2,12.9],[s*6.78,y-.1,-10.55],{ch:.03})}}

/* ---------- 段の部品 ---------- */
function flight(b,{x0,x1,z,dir,y0,n,rise,tr,m='wood',c=0x9a5a34,rc,runner,riser=0xe9dcc0,closed,top=true}){/* z:最初の蹴上げの位置 dir:進む向き(±1) */
 const cx=(x0+x1)/2,w=x1-x0;for(let i=1;i<=n;i++){const y=y0+i*rise,za=z+dir*(i-1)*tr,zb=z+dir*i*tr,last=i===n;b.box(m==='wood'?'wood':m,riser,[w-.02,rise,.02],[cx,y-rise/2-.02,za+dir*.012],{ch:.002,j:.02});if(runner)b.box('runner',rc,[runner,rise,.008],[cx,y-rise/2-.01,za-dir*.004],{ch:0}).cyl('metal',BRASS,.007,.007,runner+.08,[cx,y-rise+.02,za-dir*.016],{seg:6,r:[0,0,PI/2]});
  if(last)break;b.box(m,c,[w,.05,tr+.035],[cx,y-.025,(za+zb)/2-dir*.012],{ch:.012,wear:.45});if(runner)b.box('runner',rc,[runner,.012,tr+.04],[cx,y+.004,(za+zb)/2-dir*.012],{ch:0});addCol(x0,x1,closed?y0-.3:y-.34,y,Math.min(za,zb),Math.max(za,zb),'floor')}}
function railSlope(b,x,za,ya,zb_,yb,{h=.95,n,brass=true}={}){const L=Math.hypot(zb_-za,yb-ya);b.rod('wood',REDW,[x,ya+h,za],[x,yb+h,zb_],.042,8).rod('metal',BRASS,[x,ya+.12,za],[x,yb+.12,zb_],.013,6).rod('metal',BRASS,[x,ya+h-.1,za],[x,yb+h-.1,zb_],.01,6);const k=n||Math.round(L/.14);for(let i=0;i<=k;i++){const t=i/k,z=lerp(za,zb_,t),y=lerp(ya,yb,t);b.box('metal',i%4?0x3a4a48:BRASS,[.016,h-.2,.016],[x,y+.1+(h-.2)/2,z],{ch:.003})}}
/* ---------- 左右の大階段。海へ向かって上がり、2階の回廊へ ---------- */
function buildGrandStairs(){inZone('Lobby');setF(F1);const b=new B(),n=20,rise=3.4/20,tr=.28,zA=-8.2,zT=zA-19*tr/* -13.52 */;const RED=0x7a3228;
 for(const s of[-1,1]){const x0=s<0?-4.95:3.25,x1=s<0?-3.25:4.95,xi=s*3.25,xo=s*4.95;
  /* 扇形に広がる最初の2段 */for(let i=0;i<2;i++){const w=2.3-i*.3,d=.62-i*.28;const y=F1.fy+(i+1)*rise;b.box('satin',0xeadfc4,[w,rise,d+.02],[s*4.1,y-rise/2,zA+d/2-.0-.28],{ch:.03,j:0}).box('runner',RED,[1.25,.012,d+.02],[s*4.1,y+.004,zA+d/2-.28],{ch:0})}
  addCol(s*4.1-1.15,s*4.1+1.15,0,F1.fy+rise,zA-.28,zA+.34,'floor');
  flight(b,{x0,x1,z:zA,dir:-1,y0:F1.fy,n,rise,tr,rc:RED,runner:1.2,c:0x8a4a2a});
  /* 踊り場 */b.box('wood',0x8a4a2a,[1.7,.05,1.6],[s*4.1,F2.fy-.025,-14.32],{ch:.01,wear:.3}).box('runner',RED,[1.68,.012,1.56],[s*4.1,F2.fy+.004,-14.32],{ch:0}).box('plaster',IVORY,[1.7,.3,1.6],[s*4.1,F2.fy-.2,-14.32],{ch:.01});slabCol(x0,x1,3.3,3.7,-15.12,zT);
  balustrade(b,'x',x0,x1,-15.08,F2.fy);balustrade(b,'z',-15.08,zT,xi,F2.fy);b.box('wood',REDW,[1.7,.42,.08],[s*4.1,3.48,-15.12],{ch:.01}).box('metal',BRASS,[1.7,.03,.03],[s*4.1,3.62,-15.17],{ch:.004}).box('wood',REDW,[.08,.42,1.6],[xi-s*.0,3.48,-14.32],{ch:.01});
  /* 側桁と、階段下をふさぐ曲面の羽目板 */
  const yAt=z=>F1.fy+(zA-z)/tr*rise+rise;for(const x of[xi,xo]){const p=[[zA+.02,F1.fy],[zA+.02,F1.fy+.3],[zT,F2.fy+.02],[zT,F2.fy-.42],[zA-1.35,F1.fy]];b.prism('wood',REDW,p.map(q=>[-q[0],q[1]]),.07,[x,0,0],{r:[0,PI/2],bevel:.008})}
  {const y1=z=>yAt(z)-.42;const N=[0,-Math.cos(.55),Math.sin(.55)];b.quad('plaster',IVORY,[x0,y1(zA-1.1),zA-1.1],[x1,y1(zA-1.1),zA-1.1],[x1,F2.fy-.44,zT],[x0,F2.fy-.44,zT])}
  railSlope(b,xi,zA-.05,F1.fy+rise,zT,F2.fy);railSlope(b,xo,zA-.05,F1.fy+rise,zT,F2.fy);
  for(const x of[xi,xo]){for(let i=0;i<19;i++){const z=zA-i*tr;addCol(x-.05,x+.05,Math.max(0,F1.fy+(i+1)*rise-.4),F1.fy+(i+1)*rise+1.02,z-tr,z,'rail')}
   /* 親柱と灯り */b.box('satin',0xe6d8b8,[.3,.3,.3],[x,F1.fy+.15,zA+.12],{ch:.02,j:0}).box('wood',REDW,[.22,1.0,.22],[x,F1.fy+.7,zA+.12],{ch:.018,wear:.35}).box('metal',BRASS,[.25,.03,.25],[x,F1.fy+1.2,zA+.12],{ch:.006}).cyl('metal',BRASS,.05,.08,.12,[x,F1.fy+1.27,zA+.12],{seg:12});addCol(x-.14,x+.14,0,1.7,zA-.02,zA+.26,'post')}
  /* 階段の高い側の下は、奥行きのある飾り棚の壁 */addCol(x0,x1,0,2.2,zT-.0,zA-2.9,'under')}
 g_st.add(b.build('Stairs_Grand'));
 for(const s of[-1,1])for(const x of[3.25,4.95]){const m=emi('Newel_'+s+x,0xffdca8);m.userData.dark=.13;const o=new THREE.Mesh(new THREE.SphereGeometry(.105,16,12),m);o.name=`Newel_Globe_${s<0?'L':'R'}${x<4?1:2}`;o.position.set(s*x,F1.fy+1.43,zA+.12);o.castShadow=false;g_st.add(o);light(`Newel_${s<0?'L':'R'}${x<4?1:2}`,{circuit:'lobby',color:0xffcf98,intensity:1.3,radius:3.2,bounce:.03,box:LBX.Lobby,auto:()=>true,pos:v3([s*x,F1.fy+1.6,zA+.12]),glow:[m],halo:.4})}}
/* ---------- 従業員階段(折り返し、1〜3階) ---------- */
const ST={xE:[-19.95,-18.25],xW:[-21.75,-20.05],zL:-6.6,zM:-3.8,zE:-2.2};
function buildServiceStairs(){setF(F1);const b=new B(),rise=.17,tr=.28,c=0x8f948c;const mid=[];
 for(const [lo,hi] of[[F1,F2],[F2,F3]]){const ym=lo.fy+1.7;flight(b,{x0:ST.xE[0],x1:ST.xE[1],z:ST.zL,dir:1,y0:lo.fy,n:10,rise,tr,m:'concrete',c:0xa9a294,riser:0x9a9384});flight(b,{x0:ST.xW[0],x1:ST.xW[1],z:ST.zM-.28,dir:-1,y0:ym,n:10,rise,tr,m:'concrete',c:0xa9a294,riser:0x9a9384});
  b.box('concrete',0xa9a294,[3.6,.16,1.88],[-20,ym-.08,-3.14],{ch:.01});slabCol(-21.8,-18.2,ym-.3,ym,-4.08,-2.2);b.box('concrete',0xa9a294,[3.6,.2,1.9],[-20,hi.fy-.1,-7.55],{ch:.01});slabCol(-21.8,-18.2,hi.fy-.34,hi.fy,-8.5,ST.zL);
  /* 滑り止め */for(let i=1;i<10;i++)b.box('satin',0xc9a83a,[1.66,.004,.03],[-19.1,lo.fy+i*rise+.002,ST.zL+(i-1)*tr+.03],{ch:0}).box('satin',0xc9a83a,[1.66,.004,.03],[-20.9,ym+i*rise+.002,ST.zM-.28-(i-1)*tr-.03],{ch:0});
  const hr=(x,za,ya,zb_,yb)=>{b.rod('metal',0x3f6a68,[x,ya+.95,za],[x,yb+.95,zb_],.024,8).rod('metal',0x55605c,[x,ya+.5,za],[x,yb+.5,zb_],.012,6);for(let i=0;i<=3;i++){const t=i/3;b.rod('metal',0x55605c,[x,lerp(ya,yb,t)-.02,lerp(za,zb_,t)],[x,lerp(ya,yb,t)+.95,lerp(za,zb_,t)],.016,6)}};
  hr(ST.xE[0]+.03,ST.zL+.05,lo.fy+rise,ST.zM-.3,ym);hr(ST.xW[1]-.03,ST.zM-.3,ym+rise,ST.zL-.0,hi.fy);for(const [x0,za,ya] of[[-20.0,ST.zL,lo.fy]])for(let i=0;i<9;i++)addCol(-20.05,-19.93,lo.fy+(i+1)*rise-.2,lo.fy+(i+1)*rise+.98,ST.zL+i*tr,ST.zL+(i+1)*tr,'rail'),addCol(-20.07,-19.95,ym+(i+1)*rise-.2,ym+(i+1)*rise+.98,ST.zM-.28-(i+1)*tr,ST.zM-.28-i*tr,'rail');
  b.rod('metal',0x3f6a68,[-21.76,ym+.95,-2.22],[-18.24,ym+.95,-2.22],.024,8).rod('metal',0x55605c,[-21.76,ym+.5,-2.22],[-18.24,ym+.5,-2.22],.012,6);for(let i=0;i<=5;i++)b.rod('metal',0x55605c,[-21.7+i*.68,ym,-2.22],[-21.7+i*.68,ym+.95,-2.22],.015,6);addCol(-21.8,-18.2,ym,ym+1.05,-2.26,-2.18,'rail')}
 /* 最上階:下り口以外の手すり */const y=F3.fy;b.rod('metal',0x3f6a68,[-19.95,y+.95,-6.62],[-18.24,y+.95,-6.62],.024,8).rod('metal',0x55605c,[-19.95,y+.5,-6.62],[-18.24,y+.5,-6.62],.012,6);for(let i=0;i<=3;i++)b.rod('metal',0x55605c,[-19.95+i*.56,y,-6.62],[-19.95+i*.56,y+.95,-6.62],.015,6);addCol(-19.97,-18.2,y,y+1.05,-6.66,-6.58,'rail');
 /* 階数の大きな数字 */for(const F of FLOORS){const t=textPlane('StairS_No_'+F.n,.7,.7,(q,w,h)=>{q.fillStyle='#d6d0ba';q.fillRect(0,0,w,h);q.fillStyle='#3f6a68';q.textAlign='center';q.textBaseline='middle';q.font=`700 ${h*.95}px Limelight,Georgia,serif`;q.fillText(F.n+'F',w/2,h*.55,w*.95)});t.position.set(-18.21+(F.n===1?.13:0),F.fy+1.75,-7.6);t.rotation.y=-PI/2;g_st.add(t)}
 g_st.add(b.build('Stairs_Service'))}

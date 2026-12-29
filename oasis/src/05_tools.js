/* 05 TOOLS — 躯体を組むための部品(ランク4と共通の作り方) */
const g_env=G('Environment'),g_bld=G('Building'),g_st=G('Stairs'),g_roof=G('Roof'),g_fur=G('Furniture'),g_itm=G('InteractableItems'),g_nav=G('Navigation');for(const F of FALL){F.g=G('Floor_'+F.id);g_bld.add(F.g)}g_bld.add(g_st,g_roof);root.add(g_env,g_bld,g_fur,g_itm,g_nav);
const DW=0x3a2318,TR=0x4a2e1f,REDW=0x6a3c22,OAK=0x7a5236,HONEY=0xb07f4a,BRASS=0xc49f58,IVORY=0xefe4cc,STONE=0xa39d92,BORD=0x6e1f26,PINE=0x28483a,CREAM=0xe9dcc0,TEAL=0x3c4f48,SNOWC=0xe9eef5;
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
/* ---------- 段の部品 ---------- */
function flight(b,{x0,x1,z,dir,y0,n,rise,tr,m='wood',c=OAK,rc,runner,riser=0x6a4128,brass=true}){const cx=(x0+x1)/2,w=x1-x0;for(let i=1;i<=n;i++){const y=y0+i*rise,za=z+dir*(i-1)*tr,zb=z+dir*i*tr,last=i===n;b.box(m,riser,[w-.02,rise,.02],[cx,y-rise/2-.02,za+dir*.012],{ch:.002,j:.02});if(runner){b.box('runner',rc,[runner,rise,.008],[cx,y-rise/2-.01,za-dir*.004],{ch:0});if(brass)b.cyl('metal',BRASS,.007,.007,runner+.08,[cx,y-rise+.02,za-dir*.016],{seg:6,r:[0,0,PI/2]})}
  if(last)break;b.box(m,c,[w,.055,tr+.04],[cx,y-.027,(za+zb)/2-dir*.014],{ch:.014,wear:.5});if(runner)b.box('runner',rc,[runner,.012,tr+.045],[cx,y+.004,(za+zb)/2-dir*.014],{ch:0});addCol(x0,x1,y-.34,y,Math.min(za,zb),Math.max(za,zb),'floor')}}
function railSlope(b,x,za,ya,zb_,yb,{h=1.0,c=OAK,bal=1}={}){const L=Math.hypot(zb_-za,yb-ya);beam(b,[x,ya+h,za],[x,yb+h,zb_],.12,.08,c,{ch:.026,wear:.5});beam(b,[x,ya+.13,za],[x,yb+.13,zb_],.07,.06,DW);if(bal){const k=Math.round(L/.17);for(let i=0;i<=k;i++){const t=i/k,z=lerp(za,zb_,t),y=lerp(ya,yb,t);b.box('metal',i%5===2?BRASS:0x2b2826,[.018,h-.2,.018],[x,y+.12+(h-.2)/2,z],{ch:.003})}}}
/* 小さな四角いランタン(原点は底) */
function lantern(id,s=.2,c=0xffcf88,m=0x2b2826){const g=G(id),b=new B(),h=s*1.5;b.box('metal',m,[s+.03,.02,s+.03],[0,.01,0],{ch:.005}).box('metal',m,[s+.05,.025,s+.05],[0,h,0],{ch:.006}).cyl('metal',m,.015,s*.62,s*.42,[0,h+s*.22,0],{seg:4,r:[0,PI/4]}).torus('metal',m,.028,.006,[0,h+s*.5,0],[0,0,0],2*PI,10);for(const x of[-1,1])for(const z of[-1,1])b.box('metal',m,[.016,h,.016],[x*s/2,h/2,z*s/2],{ch:.002});for(const [x,z] of[[0,s/2],[0,-s/2],[s/2,0],[-s/2,0]])b.box('metal',m,[x?.008:.008,h,z?.008:.008],[x,h/2,z],{ch:0});g.add(b.build(id+'_Cage',{cast:false}));const e=emi(id,c);e.userData.dark=.13;const o=new THREE.Mesh(new THREE.CylinderGeometry(s*.16,s*.2,h*.62,8),e);o.position.y=h*.36;o.name=id+'_Flame';o.castShadow=false;g.add(o);g.userData.glow=[e];return g}
const DOORS=[],CURT=[],AUTO=[];
const addDoor=(id,o,x,z,ry,zoneK)=>{const F=o.F||zones[zoneK].F;const d=doorUnit(id,o);at(d,x,F.fy,z,ry);zones[zoneK].shell.add(d);DOORS.push({id,leaf:d.userData.leaf,x,z,F:F.n,k:zoneK});return d};
const pairDoors=(L,R)=>{const a=L.userData.leaf,c=R.userData.leaf;for(const l of[a,c])l.userData.act.use=()=>{const o=!l.userData.hinge.open;a.userData.toggle(o);c.userData.toggle(o,true)}};
const glassPane=(name,w,h,p,m=M.glass)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,.008),m);q.name=name;q.position.set(...p);q.userData.nocast=true;return q};
function glazing(id,w,h,nx,ny,{c=TR,t=.12,mul=.07}={}){const g=G(id),b=new B();for(const s of[-1,1])b.box('wood',c,[.12,h,t],[s*(w/2-.06),h/2,0],{ch:.014,wear:.3}).box('wood',c,[w,.12,t],[0,s<0?.06:h-.06,0],{ch:.014,wear:.3});for(let i=1;i<nx;i++)b.box('wood',c,[mul,h-.1,t*.75],[-w/2+i*w/nx,h/2,0],{ch:.01});for(let j=1;j<ny;j++)b.box('wood',c,[w-.1,mul,t*.75],[0,j*h/ny,0],{ch:.01});g.add(b.build(id+'_Frame'));g.add(glassPane(id+'_Glass',w-.12,h-.12,[0,h/2,0]));return g}

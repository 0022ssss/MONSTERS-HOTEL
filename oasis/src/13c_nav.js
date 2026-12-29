/* ============================================================
   13c NAV — 階ごとの歩ける床の地図・道さがし・歩く人の動き(扉・エレベーター・階段)
   ============================================================ */
const NC=.4,NAV={},NBD=n=>n===2?[-72,98,-62,80]:n===0?[-20,20,10,68]:n===1?[-24,42,-14,21]:[-24,24,-14,22];
const NIGN=/_Leaf$|_Panel$|_Door|DoorGlass|balcony|gate|liftdoor|cart|camel|liftroof|Buggy_|Offroad/;
const nBlock=(x,z,y,r)=>{for(const c of near_(x,z)){if(!c.on&&!NIGN.test(c.tag||'')||c.nonav||c.y1<=y+.34||c.y0>=y+1.6||NIGN.test(c.tag||'')||c.tag==='floor')continue;if(x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r)return true}return false};
function navOf(n){if(NAV[n])return NAV[n];const [X0,X1,Z0,Z1]=NBD(n),w=Math.round((X1-X0)/NC),h=Math.round((Z1-Z0)/NC),b=new Uint8Array(w*h),F=FLOORS[n],fy=n===0?RY:F.fy;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=X0+(i+.5)*NC,z=Z0+(j+.5)*NC;let y=fy;const inn=n!==2||x>INSIDE[0]&&x<INSIDE[1]&&z>INSIDE[2]&&z<INSIDE[3];if(!inn)y=Math.max(0,hgt(x,z));const g=Math.max(groundAt(x,z,y+.2),inn?-20:gnd(x,z,y));if(inn?Math.abs(g-fy)>(n===0?.8:.3):g<WY-.1||g>14)continue;if(!inn&&x<-36&&pondD(x,z)>.3&&g<.2)continue;if(nBlock(x,z,g,.22))continue;b[j*w+i]=1}
 /* 壁ぎわは通りにくく */for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;if(b[k]&&(!b[k-1]||!b[k+1]||!b[k-w]||!b[k+w]))b[k]=2}
 const N=w*h;return NAV[n]={n,X0,Z0,w,h,b,gs:new Float32Array(N),st:new Int32Array(N),pr:new Int32Array(N),sn:0}}
const nCell=(V,x,z)=>[Math.floor((x-V.X0)/NC),Math.floor((z-V.Z0)/NC)],nOk=(V,i,j)=>i>=0&&j>=0&&i<V.w&&j<V.h&&V.b[j*V.w+i]>0;
function nSnap(V,x,z,R_=6){const [a,b]=nCell(V,x,z);if(nOk(V,a,b))return[a,b];let r=null,bd=1e9;for(let j=-R_;j<=R_;j++)for(let i=-R_;i<=R_;i++)if(nOk(V,a+i,b+j)){const d=(V.X0+(a+i+.5)*NC-x)**2+(V.Z0+(b+j+.5)*NC-z)**2;if(d<bd){bd=d;r=[a+i,b+j]}}return r}
const nSee=(V,a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);for(let k=1;k<n;k++){const t=k/n,i=Math.round(lerp(a[0],b[0],t)),j=Math.round(lerp(a[1],b[1],t));if(!nOk(V,i,j)||V.b[j*V.w+i]===2&&k>2&&k<n-2)return false}return true};
/* 1つの階の中の道 */
function pathIn(n,x0,z0,x1,z1){const V=navOf(n),A=nSnap(V,x0,z0,8),Z_=nSnap(V,x1,z1,8);if(!A||!Z_)return null;const w=V.w,s=A[1]*w+A[0],e=Z_[1]*w+Z_[0];if(s===e)return[[x1,z1]];const sn=++V.sn,H=[],push=(k,f)=>{H.push([f,k]);let i=H.length-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=H[i][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return r};
 const hx=k=>{const dx=Math.abs(k%w-Z_[0]),dz=Math.abs((k/w|0)-Z_[1]);return(Math.max(dx,dz)+.41*Math.min(dx,dz))*1.15};V.gs[s]=0;V.st[s]=sn;V.pr[s]=-1;push(s,hx(s));let it=0,ok=false;const cl=new Set();while(H.length&&it++<60000){const k=pop()[1];if(k===e){ok=true;break}if(cl.has(k))continue;cl.add(k);const i=k%w,j=k/w|0;for(let d=0;d<8;d++){const di=[1,-1,0,0,1,1,-1,-1][d],dj=[0,0,1,-1,1,-1,1,-1][d];if(!nOk(V,i+di,j+dj)||d>3&&(!nOk(V,i+di,j)||!nOk(V,i,j+dj)))continue;const q=(j+dj)*w+i+di,g=V.gs[k]+(d>3?1.41:1)*(V.b[q]===2?1.8:1);if(V.st[q]===sn&&g>=V.gs[q])continue;V.st[q]=sn;V.gs[q]=g;V.pr[q]=k;push(q,g+hx(q))}}
 if(!ok)return null;let P_=[];for(let k=e;k>=0;k=V.pr[k])P_.push([k%w,k/w|0]);P_.reverse();const O=[P_[0]];let a=0;while(a<P_.length-1){let b=Math.min(P_.length-1,a+40);while(b>a+1&&!nSee(V,P_[a],P_[b]))b--;O.push(P_[b]);a=b}const R=O.slice(1).map(([i,j])=>[V.X0+(i+.5)*NC,V.Z0+(j+.5)*NC]);const [ei,ej]=nCell(V,x1,z1);if(ei===Z_[0]&&ej===Z_[1])R[R.length-1]=[x1,z1];return R}
/* 階段の折れ線:東西の階段塔・大階段・遺跡への階段 */
const stairPts=(n,up,east)=>{const A=east?4.69:-3.4,Bx=east?3.42:-4.69,U=[[A,-1.95],[A,-2.7],[A,-7.3],[Bx,-7.3],[Bx,-2.7],[Bx,-1.95]];return up?U:U.slice().reverse()};
/* 階をまたぐ道。how: 'lift'(客) 's'(従業員用) 'st'(階段) */
/* 階段の途中にいるときは、まず近い方の階へ出る */
function offStair(p){const F=k=>FLOORS[k].fy,X=p.x,Z=p.z;if(Math.abs(X)>2.7&&Math.abs(X)<5.4&&Z<-1.98&&Z>-8.3){let k=0;for(let i=1;i<=8;i++)if(p.y>=F(i)-.12)k=i;const h=p.y-F(k);if(k<1||h<.12&&Z>-2.6)return null;const e=X>0,U=stairPts(0,true,e),lo=Math.abs(X-U[0][0])<Math.abs(X-U[3][0]);if(lo||k>=8)return{n:k,p:[[U[1][0],U[1][1]],[U[0][0],U[0][1]],[U[0][0],-1.6]]};return{n:k+1,p:[[U[4][0],U[4][1]],[U[5][0],U[5][1]],[U[5][0],-1.6]]}}
 if(Math.abs(X+1.2)<1.6&&Z>12.2&&Z<23.6&&p.y<F(1)-.15&&p.y>RY+.15)return p.y>(F(1)+RY)/2?{n:1,p:[[-1.2,12.6],[-1.2,11.9]]}:{n:0,p:[[-1.2,23.4],[-1.2,24]]};
 if(Math.abs(X-3.65)<1.3&&Z>11.3&&Z<18.6&&p.y>F(2)+.15&&p.y<F(3)-.15)return p.y>(F(2)+F(3))/2?{n:3,p:[[3.65,11.6],[3.65,11]]}:{n:2,p:[[3.65,18.3],[3.65,18.8]]};return null}
function route(p,q,how='st'){const os=offStair(p);if(os){const e=os.p.at(-1),r=route({x:e[0],y:os.n===0?RY:FLOORS[os.n].fy,z:e[1]},q,how);return r&&[{t:'s',p:os.p},...r]}const a=floorOf(p.y,p.x,p.z),b=floorOf(q.y,q.x,q.z),L=[];let x=p.x,z=p.z,n=a;const walk=(X,Z)=>{const r=pathIn(n,x,z,X,Z);if(!r)return false;L.push({t:'w',p:r,n});x=X;z=Z;return true};
 const step=(to)=>{if(to===n)return true;/* 遺跡 */if(n===0){if(!walk(-1.2,23.9))return false;L.push({t:'s',p:[[-1.2,23.4],[-1.2,12.6],[-1.2,11.9]]});x=-1.2;z=11.9;n=1;return step(to)}if(to===0){if(!step(1)||!walk(-1.2,11.9))return false;L.push({t:'s',p:[[-1.2,12.6],[-1.2,23.4],[-1.2,24.0]]});x=-1.2;z=24;n=0;return true}
  if(how!=='st'&&!(how==='lift'&&(n<2||to<2))){const c=how==='s'?[LIFTS[2]]:[LIFTS[0],LIFTS[1]],l=c.sort((u,v)=>Math.abs(u.s.y-FLOORS[n].fy)-Math.abs(v.s.y-FLOORS[n].fy))[0];if(!walk(l.x,l.dz+1.0))return false;L.push({t:'l',l:LIFTS.indexOf(l),a:n,b:to});x=l.x;z=l.dz+1.0;n=to;return true}
  if(how!=='st'&&false)return false;
  if(n===2&&to===3&&z>8.5||n===3&&to===2&&z>8.5){const u=n===2;if(!walk(3.65,u?18.75:11.05))return false;L.push({t:'s',p:u?[[3.65,18.3],[3.65,11.6],[3.65,11.0]]:[[3.65,11.6],[3.65,18.3],[3.65,18.8]]});x=3.65;z=u?18.8:11;n=to;return true}
  const e=x>0,up=to>n,P0=stairPts(n,up,e);if(!walk(P0[0][0],P0[0][1])){return false}while(n!==to){L.push({t:'s',p:stairPts(n,up,e)});n+=up?1:-1}const Pz=stairPts(0,up,e).at(-1);x=Pz[0];z=Pz[1];return true};
 if(!step(b))return null;if(!walk(q.x,q.z))return null;return L}
/* ---------- 歩く人 g:{x,y,z,yaw,rt,ri,pi,sp}。着いたら true ---------- */
const agents=[];
function goTo(g,q,how){g.to={x:q.x,y:q.y,z:q.z,yaw:q.yaw};g.rt=route(g,q,how||g.how||'lift');g.ri=0;g.pi=0;g.stk=0;g.lft=0;if(!g.rt){g.nr=(g.nr||0)+1;g.rt=null;return false}return true}
const turnTo=(g,yaw,dt,k=9)=>{let d=yaw-g.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));g.yaw+=d*Math.min(1,dt*k)};
function walkStep(g,X,Z,dt,v,flat){const dx=X-g.x,dz=Z-g.z,d=Math.hypot(dx,dz);if(d<.12)return true;turnTo(g,Math.atan2(dx,dz),dt,8);const s=Math.min(d,v*dt);let ox=0,oz=0;if(!flat)for(const o of agents){if(o===g||o.hid||Math.abs(o.y-g.y)>1)continue;const ex=g.x-o.x,ez=g.z-o.z,e=ex*ex+ez*ez;if(e<.3&&e>1e-4){const q=Math.sqrt(e),f=(.55-q)*1.3;ox+=ex/q*f;oz+=ez/q*f;/* 右によける */ox+=dz/d*.35*f*2;oz-=dx/d*.35*f*2}}
 const px=g.x,pz=g.z;g.x+=dx/d*s+ox*dt*2.2;g.z+=dz/d*s+oz*dt*2.2;if((ox||oz)&&nBlock(g.x,g.z,g.y,.16)){g.x=px+dx/d*s;g.z=pz+dz/d*s}const y=gndY(g.x,g.z,g.y+.1);g.y+=clamp(y-g.y,-dt*4,dt*4);if(Math.abs(y-g.y)>1.2)g.y=y;g.sp=v;return false}
const doorNear=g=>{for(const d of DOORS)if(Math.abs(d.x-g.x)<1.3&&Math.abs(d.z-g.z)<1.3&&d.F===floorOf(g.y)){d.need=T;if(!d.leaf.userData.hinge.open&&d.leaf.userData.toggle){d.auto=1;fx('door',[d.x,g.y,d.z],DOORS.indexOf(d)+':1')}}};
FXP.door=(p,a)=>{const [i,o]=String(a).split(':');DOORS[+i]?.leaf.userData.toggle(o==='1')};
function doorsTick(){for(let i=0;i<DOORS.length;i++){const d=DOORS[i];if(!d.auto||!d.leaf.userData.hinge.open)continue;for(const a of actors)if(Math.abs(d.x-a.x)<1.4&&Math.abs(d.z-a.z)<1.4&&floorOf(a.y)===d.F)d.need=T;if(T-d.need>2.4){d.auto=0;fx('door',[d.x,FLOORS[d.F].fy,d.z],i+':0')}}}
function agentMove(g,dt,v=1.35){g.sp=0;if(!g.rt)return true;const L=g.rt[g.ri];if(!L){g.rt=null;if(g.to?.yaw!=null)g.fy_=g.to.yaw;return true}
 g.dn=(g.dn||0)-dt;if(g.dn<0){g.dn=.3;doorNear(g)}
 if(L.t==='l'){const l=LIFTS[L.l],in_={x:l.x+((g.id||'').length*.37%1-.5)*.8,z:l.dz-1.3-((g.x*7)%1+1)%1*.6};if(!g.lft){g.lft=1;g.lt=T;l.call(L.a)}
  if(g.lft===1){if(T-(g.lc||0)>1.2){g.lc=T;if(!(l.s.f===L.a&&l.s.st!=='move'))l.call(L.a)}turnTo(g,PI,dt);if(l.s.f===L.a&&l.s.d>.92&&l.s.st!=='move'&&agents.filter(o=>o.lin===L.l).length<6){g.lft=2;g.lin=L.l;l.s.t=Math.max(l.s.t,2.2)}else if(T-g.lt>34){/* 待ちすぎたら階段へ */const q=g.to;g.lft=0;g.rt=route(g,q,'st');g.ri=g.pi=0;return false}return false}
  if(g.lft===2){l.s.t=Math.max(l.s.t,.8);if(walkStep(g,in_.x,in_.z,dt,v,1)||g.z<l.dz-.9){g.lft=3;g.y=l.s.y;l.call(L.b)}return false}
  if(g.lft===3){g.y=l.s.y;turnTo(g,0,dt);if(l.s.st!=='move'&&l.s.f!==L.b&&T-(g.lc||0)>2){g.lc=T;l.call(L.b)}if(l.s.f===L.b&&l.s.d>.92&&l.s.st!=='move'){g.lft=4;l.s.t=Math.max(l.s.t,1.8)}return false}
  l.s.t=Math.max(l.s.t,.6);if(walkStep(g,l.x+(g.x-l.x)*.4,l.dz+.95,dt,v,1)||g.z>l.dz+.8){g.y=FLOORS[L.b].fy;g.lft=0;g.lin=undefined;g.ri++;g.pi=0}return false}
 const p=L.p[g.pi];if(!p){g.ri++;g.pi=0;return false}const px=g.x,pz=g.z;if(walkStep(g,p[0],p[1],dt,L.t==='s'?v*.8:v,L.t==='s'))g.pi++;
 /* 動けていないとき */const m=Math.hypot(g.x-px,g.z-pz);g.stk=m<v*dt*.25?(g.stk||0)+dt:Math.max(0,(g.stk||0)-dt);if(g.stk>2.4){g.stk=0;g.sk=(g.sk||0)+1;const q=g.to;if(g.sk%3===0&&L.p.length){g.x=p[0];g.z=p[1];g.y=gndY(g.x,g.z,g.y+.3);g.pi++}else{g.rt=route(g,q,g.how||'lift');g.ri=g.pi=0}}return false}
/* 操作する場所のすぐ近くで、立てる点 */
const standBy=(x,y,z,r=1.1)=>{const n=floorOf(y,x,z),V=navOf(n);let b=null,bd=1e9;for(let a=0;a<16;a++)for(const q of[r*.7,r,r*1.35]){const X=x+Math.sin(a*PI/8)*q,Z=z+Math.cos(a*PI/8)*q,c=nCell(V,X,Z);if(!nOk(V,...c))continue;const d=Math.abs(q-r)+(V.b[c[1]*V.w+c[0]]===2?.3:0);if(d<bd){bd=d;b={x:X,y:n===0?RY:n===2&&!(x>INSIDE[0]&&x<INSIDE[1]&&z>INSIDE[2]&&z<INSIDE[3])?hgt(X,Z):FLOORS[n].fy,z:Z,yaw:Math.atan2(x-X,z-Z)}}}return b||{x,y,z,yaw:0}};

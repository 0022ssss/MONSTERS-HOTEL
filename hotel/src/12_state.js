/* ============================================================
   12 STATE — ゲームの状態・部屋・2階対応の経路探索・汚れ
   S がすべての「正」。ホスト(またはソロ)だけが S を書き換える
   ============================================================ */
const RR=(a,b)=>a+(b-a)*Math.random(), RI=(a,b)=>Math.floor(RR(a,b+1)), PICK=a=>a[Math.floor(Math.random()*a.length)], CHANCE=p=>Math.random()<p;
/* 1ゲーム時間にかける現実の秒数。1日=13分(780秒) */
const HOURS=[[14,16,28],[16,20,43],[20,23,40],[23,29,19],[29,32,48],[32,35,42],[35,38,16]];
const hsec=h=>{for(const [a,b,s] of HOURS)if(h<b)return s;return 20};
let calm=1;
const FA=F1.fy,FB=F2.fy,FC=F3.fy,FYS=[FA,FB,FC];
const RN=[0,1,2,3,4,5,6,7];
const RXL=(i,v)=>{const r=ROOMS_[i];return r.m?r.x+RW-v:r.x+v};
const RID=i=>ROOMS_[i].k,RNO=i=>ROOMS_[i].no,RY=i=>ROOMS_[i].F.fy;
const TYPE=i=>RS[RNO(i)].t,LUX=i=>i>3,TOP=i=>RNO(i)===304;
const flr=y=>y>6.0?2:y>2.6?1:0,FN=y=>FYS[flr(y)],FLN=y=>(flr(y)+1)+'階';
/* 客室の中の決まった場所(反転前の横位置) */
const DV=4.2,BDV=i=>LUX(i)?3.16:2.66,LGV=5.7,LGZ=-12.35,DOORZ=-12.0;
const sameF=(a,b)=>Math.abs((a.y||0)-(b.y||0))<1.8;
const roomAt=(x,z,y)=>{if(z<-17.3||z>-10.68)return-1;for(let q=0;q<4;q++)if(x>ROOMS_[q].x&&x<ROOMS_[q].x+RW)return flr(y)<1?-1:q+(flr(y)-1)*4;return-1};
const roomOf=p=>roomAt(p.x,p.z,p.y||0);
const FYat=(x,z,y)=>Math.max(0,groundAt(x,z,y==null?FA:y));
/* 部屋の特徴。宿泊客の希望と突き合わせる */
const FEAT={quiet:{n:'静かな部屋',t:['静かな部屋がいいです。','エレベーターから離れた、落ち着ける部屋をお願いします。'],f:i=>i%4===0||i%4===3},first:{n:'2階の部屋',t:['できれば低い階をお願いします。','高い所が苦手で。2階の部屋はありますか？'],f:i=>i<4},view:{n:'海がよく見える部屋',t:['海がよく見える部屋はありますか？','バルコニーから海を眺めたいんです。'],f:i=>i>=4},twin:{n:'ベッドが2つの部屋',t:['ベッドが2つある部屋がいいです。'],f:i=>TYPE(i)==='twin'},lux:{n:'いちばん良い部屋',t:['一番良い部屋を頼むよ。'],f:i=>TOP(i)}};
const FEATOF=i=>['quiet','first','view','twin','lux'].filter(k=>FEAT[k].f(i));
const BASE=i=>({double:84,twin:92,king:138}[TYPE(i)]+(TOP(i)?52:0));
/* 時刻 h は営業日の開始(14:00)からの連続時刻。14→38 で1日 */
const S={v:1,day:1,h:14,money:600,power:true,rooms:[],items:{},guests:{},ghosts:{},cars:{},stock:{},upg:{},reviews:[],claims:{},doors:{},queue:[],carts:[],cook:{toast:[],pan:[null,null,null,null],coffee:[null,null]},buf:{},lift:null,
 rate:{clean:3.6,food:3.6,serve:3.6,equip:3.6,safe:3.6,pool:3.6},lampOff:{},sum:null,phone:null,today:{inc:0,out:0,guests:0,fled:0,ghosts:0,rev:[]},total:{ghosts:0,guests:0},dex:{},wsh:[{s:0,w:0},{s:0,w:0}],lin:{s:0,w:0},omens:[],ev:[],rush:0,rank:0,pool:{leaf:[],dirt:.04,filt:1},stat:{},vote:{},fast:0,seq:1};
const newRoom=()=>({st:'ready',guest:null,sheet:'clean',made:true,tw:1,stains:[],trash:0,lit:0,tv:0,bulb:true,tvok:true,ac:0,fallen:{}});
for(const i of RN)S.rooms.push(newRoom());
const hourOf=()=>S.h%24, uid=()=>S.seq++;
const stars=()=>{const r=S.rate;return clamp((r.clean+r.food+r.serve+r.equip+r.safe+(r.pool??3.6))/6,1,5)};
const UP=k=>S.upg[k]||0;

/* ---------- 在庫 ---------- */
const CAP=()=>{const f=[1,1.6,2.3,3][UP('fridge')];const q=n=>Math.round(n*f);return{towel:10,towel2:10,towel3:10,sheet:6,sheet2:7,sheet3:7,pillow:4,pillow2:4,pillow3:4,bag:6,bulb:3,bread:q(8),egg:q(6),bacon:q(6),batter:q(6),veg:q(5),juice:q(6),water:q(5),mug:6,saus:q(6),ham:q(8),patty:q(5),potato:q(6),fruit:q(4),ice:q(8),robe:4,amen:6,ptow:18,bar:12}};
Object.assign(S.stock,CAP());

/* ---------- 経路探索:床の高さつきの2層グリッド(1階と2階は階段でつながる) ---------- */
const NAV={s:.16,x0:-38.4,z0:-44.4,w:0,h:0,H:null,C:null};
NAV.w=Math.ceil(75/NAV.s);NAV.h=Math.ceil(83/NAV.s);NAV.n=NAV.w*NAV.h;
const NR=.2;
const stat=c=>c.on!==false&&!c.nonav&&!c.dyn&&!/_Leaf$|^(balcony|liftdoor|auto)/.test(c.tag||'');
const hitAt=(x,z,y,r,ok)=>{for(const c of near_(x,z)){if(!ok(c)||c.y1<=y+STEP||c.y0>=y+1.72)continue;const dx=x-clamp(x,c.x0,c.x1),dz=z-clamp(z,c.z0,c.z1);if(dx*dx+dz*dz<r*r)return true}return false};
function gAt(x,z,y){let g=Math.max(-3,hgt(x,z));for(const c of near_(x,z))if(stat(c)&&c.tag!=='tree'&&x>c.x0-.08&&x<c.x1+.08&&z>c.z0-.08&&z<c.z1+.08&&c.y1<=y+STEP&&c.y1>g)g=c.y1;return g}
/* 宿泊客に通ってほしくない場所(非常口・裏方) */
const STAFFZ=[[-22.2,-10.7,-7.05,-8.5],[-18.2,-8.5,-7.4,0],[-22.2,-8.5,-18,0],[-22.2,-17.2,-16.5,-10.7],[7,-17.2,22,-10.7],[14,-8.5,18.2,0],[-33,-30,-22.4,5]];
const PZN=[[POOL[0]-.02,POOL[2]-.02,POOL[1]+.02,POOL[3]+.02],[KID.x-2.35,KID.z-2.35,KID.x+2.35,KID.z+2.35],[7.35,-8.45,9.85,-5.9]];
function navBuild(){const {s,x0,z0,w,h,n}=NAV;NAV.H=new Float32Array(n*3).fill(-99);NAV.C=new Uint8Array(n*3);const q=[];const k0=Math.round((12-z0)/s)*w+Math.round((0-x0)/s);NAV.H[k0]=gAt(0,12,.13);q.push(k0);let head=0;const bad=new Set();
 while(head<q.length){const a=q[head++],L=(a/n)|0,k=a-L*n,X=k%w,Z=(k/w)|0,y=NAV.H[a];for(const [i,j] of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=X+i,zz=Z+j;if(xx<0||zz<0||xx>=w||zz>=h)continue;const kk=zz*w+xx,x=x0+xx*s,z=z0+zz*s;if(z<-43.4||PZN.some(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]))continue;const ny=gAt(x,z,y);if(ny<y-.42)continue;const m=flr(ny)*n+kk;if(NAV.H[m]>-90||bad.has(m))continue;if(hitAt(x,z,ny,NR,stat)){bad.add(m);continue}NAV.H[m]=ny;NAV.C[m]=hitAt(x,z,ny,.42,stat)?1:0;for(const b of STAFFZ)if(ny<2.6&&x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])NAV.C[m]|=2;if(x>21.9&&ny>.5||ny>2.6&&(x<-18&&z>-8.6||x>-3.2&&x<3.2&&z>-4&&ny<7||x>-7&&x<7&&z>-8.5&&ny>7))NAV.C[m]|=2;q.push(m)}}NAV.cells=q.length}
const nIdx=(x,z,y)=>{const i=Math.round((x-NAV.x0)/NAV.s),j=Math.round((z-NAV.z0)/NAV.s);return i<0||j<0||i>=NAV.w||j>=NAV.h?-1:flr(y||0)*NAV.n+j*NAV.w+i};
const nFree=(x,z,y)=>{const k=nIdx(x,z,y);return k>=0&&NAV.H[k]>-90&&Math.abs(NAV.H[k]-(y||0))<1.2};
const nHit=(x,z,y=FA,r=.11)=>hitAt(x,z,y,r,stat);
const nPos=k=>{const q=k%NAV.n;return[NAV.x0+(q%NAV.w)*NAV.s,NAV.z0+Math.floor(q/NAV.w)*NAV.s,NAV.H[k]]};
function nSnap(x,z,y,max=1.7){const k=nIdx(x,z,y);if(k>=0&&NAV.H[k]>-90&&Math.abs(NAV.H[k]-y)<1.2)return k;let best=-1,bd=1e9;const n=Math.ceil(max/NAV.s);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const X=x+i*NAV.s,Z=z+j*NAV.s,q=nIdx(X,Z,y);if(q<0||NAV.H[q]<-90||Math.abs(NAV.H[q]-y)>1.2)continue;const d=(i*i+j*j);if(d<bd){bd=d;best=q}}return best}
const nNear=(x,z,y)=>GD.some(d=>Math.hypot(d.x-x,d.z-z)<.9&&Math.abs(d.y-y)<1.2);
const nLine=(a,b,staff)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.08);let y=a[2];for(let i=0;i<=n;i++){const t=i/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),k=nIdx(x,z,y);if(k<0||NAV.H[k]<-90||Math.abs(NAV.H[k]-y)>STEP+.05)return false;if((NAV.C[k]&1)&&i>4&&i<n-4&&d>1.2&&!nNear(x,z,y))return false;y=NAV.H[k]}return Math.abs(y-b[2])<.4};
const _N2=NAV.n*3,_g=new Float32Array(_N2),_from=new Int32Array(_N2),_stamp=new Uint32Array(_N2),_shut=new Uint32Array(_N2);let _run=0;
/* 返り値 [[x,z,y],...]。staff=false なら裏方と非常口を避ける */
function findPath(ax,az,ay,bx,bz,by,staff=true){const a=nSnap(ax,az,ay),b=nSnap(bx,bz,by);if(a<0||b<0)return null;if(a===b)return[[bx,bz,by]];_run++;const {w,h,n,H,C}=NAV;const bk=b%n,tx=bk%w,tz=(bk/w)|0,tl=(b/n)|0;
 const hk=[],hf=[];const push=(k,f)=>{let i=hk.length;hk.push(k);hf.push(f);while(i){const p=(i-1)>>1;if(hf[p]<=f)break;hk[i]=hk[p];hf[i]=hf[p];i=p}hk[i]=k;hf[i]=f};
 const pop=()=>{const r=hk[0],k=hk.pop(),f=hf.pop();const n=hk.length;if(n){let i=0;for(;;){let q=2*i+1;if(q>=n)break;if(q+1<n&&hf[q+1]<hf[q])q++;if(hf[q]>=f)break;hk[i]=hk[q];hf[i]=hf[q];i=q}hk[i]=k;hf[i]=f}return r};
 const G2=(x,z)=>[Math.round((x-NAV.x0)/NAV.s),Math.round((z-NAV.z0)/NAV.s)],ST=[[...G2(-4.1,-11),0],[...G2(4.1,-11),0],[...G2(-20,-6),1]];const o=(x,z,X,Z)=>{const dx=Math.abs(x-X),dz=Math.abs(z-Z);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
 const HH=k=>{const l=(k/n)|0,q=k%n,x=q%w,z=(q/w)|0;if(l===tl)return o(x,z,tx,tz);let m=1e9;const hi=l>1||tl>1;for(const [X,Z,s3] of ST){if(hi&&!s3)continue;m=Math.min(m,o(x,z,X,Z)+o(X,Z,tx,tz)*.98)}return m};
 _g[a]=0;_stamp[a]=_run;_from[a]=-1;push(a,HH(a));let ok=false;
 while(hk.length){const k=pop();if(k===b){ok=true;break}if(_shut[k]===_run)continue;_shut[k]=_run;const l=(k/n)|0,q0=k-l*n,x=q0%w,z=(q0/w)|0,y=H[k];
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=w||Z>=h)continue;const q=Z*w+X;if(dx&&dz){const p1=l*n+z*w+X,p2=l*n+Z*w+x;if(Math.abs(H[p1]-y)>STEP||Math.abs(H[p2]-y)>STEP)continue}
   for(let m=Math.max(0,l-1);m<=Math.min(2,l+1);m++){const v=m*n+q;if(Math.abs(H[v]-y)>STEP+.02||_shut[v]===_run)continue;const nc=_g[k]+(dx&&dz?1.414:1)*(C[v]&1?1.9:1)+(!staff&&(C[v]&2)?9:0);if(_stamp[v]!==_run||nc<_g[v]){_g[v]=nc;_stamp[v]=_run;_from[v]=k;push(v,nc+HH(v))}}}}
 if(!ok)return null;const pts=[];for(let k=b;k>=0;k=_from[k])pts.push(nPos(k));pts.reverse();const out=[];let i=0;while(i<pts.length-1){let j=Math.min(pts.length-1,i+44);while(j>i+1&&!nLine(pts[i],pts[j]))j--;out.push(pts[j]);i=j}
 if(nFree(bx,bz,by))out[out.length-1]=[bx,bz,by];return out}
/* ---------- 通行に使う扉 ---------- */
const GD=[];
function doorsInit(){const add=(k,leafs,x,z,y,label)=>{GD.push({k,leafs,x,z,y,label});S.doors[k]=0};const by={};for(const d of DOORS)by[d.id]=d;
 add('lobbysea',[by.Lobby_SeaDoor_L.leaf,by.Lobby_SeaDoor_R.leaf],0,-17.1,FA,'テラスの扉');add('restsea',[by.Restaurant_TerraceDoor_L.leaf,by.Restaurant_TerraceDoor_R.leaf],-11.7,-17.1,FA,'テラスの扉');
 const NM={StaffPass_Door:'従業員用のドア',Office_Door:'支配人室のドア',Reception_Door:'受付のドア',Office_Inner_Door:'支配人室のドア',Kitchen_Door:'厨房のドア',Kitchen_ServeDoor:'配膳口のドア',Delivery_Door:'搬入口のドア',WC_Door:'トイレのドア',Cleaning_Door:'清掃用具室のドア',Laundry_Door:'洗濯室のドア',Machine_Door:'設備管理室のドア',Staff_Door:'休憩室のドア',Pool_StaffDoor:'プール側のドア',Linen2_Door:'リネン庫のドア',Linen3_Door:'リネン庫のドア',Exit_East_1:'非常口',Exit_East_2:'非常口',Exit_East_3:'非常口'};
 for(const k in NM)add(k,[by[k].leaf],by[k].x,by[k].z,FYS[by[k].F-1],NM[k]);
 for(const i of RN){add('r'+i,[by[RID(i)+'_Door'].leaf],RXL(i,DV),-10.7,RY(i),RNO(i)+'号室のドア');add('b'+i,[root.getObjectByName(RID(i)+'_BathDoor_Leaf')],RXL(i,BDV(i)),-12.44,RY(i),'浴室のドア');const b=ROOMS_[i].balc;if(b){const lf=root.getObjectByName(RID(i)+'_Balcony_SlidePane');lf.userData.hinge={get open(){return b.open}};lf.userData.toggle=v=>b.set(v===undefined?!b.open:v);add('v'+i,[lf],roomWinX(ROOMS_[i])-.7,-17.1,RY(i),'バルコニーの戸')}}}
const doorOf=k=>GD.find(d=>d.k===k);
/* 視線・手の届く判定:壁・床・閉じた扉をまたがない */
function blocked(ax,ay,az,bx,by,bz,pad=.1){const L=Math.hypot(bx-ax,by-ay,bz-az);const lv=y=>y>7.02?2:y>3.62?1:0;if(lv(ay)!==lv(by)){const inV=(x,z)=>Math.abs(x)<5&&z<-6.4,one=lv(ay)+lv(by)===1;if(!(one&&inV(ax,az)&&inV(bx,bz))&&!(one&&Math.abs(ax)<7&&Math.abs(bx)<7&&(inV(ax,az)||inV(bx,bz)))&&!(ax<-18&&bx<-18&&az>-8.6&&bz>-8.6))return true}for(let t=.12;t<L-pad;t+=.09){const k=t/L,x=lerp(ax,bx,k),y=lerp(ay,by,k),z=lerp(az,bz,k);for(const c of near_(x,z))if(c.on&&(c.tag==='wall'||c.tag==='party'||c.tag==='liftdoor'||/_Leaf$/.test(c.tag))&&x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1&&z>c.z0&&z<c.z1)return true}return false}
const areaOf=(x,z,y)=>zoneOf({x,y:(y||0)+1,z});
/* 動く当たり判定(駐車中の車・清掃カート)を格子へ出し入れする */
function dynCol(tag){const c=addCol(0,0,0,0,0,0,tag);c.dyn=true;c.on=false;c.cells=[];return c}
function dynSet(c,on,x0,x1,y0,y1,z0,z1){for(const a of c.cells){const i=a.indexOf(c);if(i>=0)a.splice(i,1)}c.cells=[];c.on=on;if(!on)return;Object.assign(c,{x0,x1,y0,y1,z0,z1});for(let i=Math.floor((x0-1)/CELL);i<=Math.floor((x1+1)/CELL);i++)for(let j=Math.floor((z0-1)/CELL);j<=Math.floor((z1+1)/CELL);j++){const k=i*1000+j;let a=GRID.get(k);if(!a)GRID.set(k,a=[]);a.push(c);c.cells.push(a)}}

/* ---------- 汚れ:8×8マスの板。道具が通ったマスだけ消える ---------- */
const STK={mud:{s:.62,c:'#6b4522',lab:'泥の足跡'},crumb:{s:.6,c:'#e0b060',lab:'食べこぼし'},spill:{s:.72,c:'#2a120a',lab:'飲みこぼし'},grime:{s:.66,c:'#5d6a22',lab:'水あか'},dust:{s:.66,c:'#a8a294',lab:'ほこり'},slime:{s:.7,c:'#4fae3a',lab:'スライムのあと'},soot:{s:.7,c:'#15121a',lab:'黒いすす'}};
const mkStain=(k,x,z)=>({id:uid(),k,x:+x.toFixed(2),z:+z.toFixed(2),r:+RR(0,6.28).toFixed(2),m:'ffffffffffffffff'});
const cellsOf=m=>{const o=new Uint8Array(64);for(let i=0;i<16;i++){const v=parseInt(m[i],16);for(let b=0;b<4;b++)o[i*4+b]=v>>b&1}return o};
const cellsTo=o=>{let s='';for(let i=0;i<16;i++)s+=(o[i*4]|o[i*4+1]<<1|o[i*4+2]<<2|o[i*4+3]<<3).toString(16);return s};
function wipe(r,x,z,rad,only){let n=0;for(let q=r.stains.length-1;q>=0;q--){const s=r.stains[q];if(only&&!only.includes(s.k))continue;const sz=STK[s.k].s;if(Math.hypot(s.x-x,s.z-z)>sz*.72+rad)continue;const o=cellsOf(s.m);let left=0,h=0;for(let i=0;i<64;i++){if(!o[i])continue;const u=((i%8)+.5)/8-.5,v=((i>>3)+.5)/8-.5;if(u*u+v*v>.25){o[i]=0;continue}const c=Math.cos(s.r),d=Math.sin(s.r),wx=s.x+(u*c+v*d)*sz,wz=s.z+(-u*d+v*c)*sz;if(Math.hypot(wx-x,wz-z)<rad){o[i]=0;h++}else left++}if(h){n+=h;s.m=cellsTo(o)}if(left<=22)r.stains.splice(q,1)}return n}
/* ---------- 客室が片付いたか ---------- */
const JUNK=/^(trash|utowel|shard|dsheet)$/;
const junkIn=i=>Object.values(S.items).filter(q=>JUNK.test(q.t)&&q.room===i&&!q.by&&!/^c\d:/.test(q.at||''));
const roomTodo=i=>{const r=S.rooms[i],o=[];if(r.sheet!=='clean')o.push(r.sheet==='dirty'?'シーツ交換':'シーツを敷く');else if(!r.made)o.push('ベッドを整える');if(!r.tw&&!r.guest)o.push('タオル補充');if(r.stains.length)o.push('床掃除'+r.stains.length);const n=junkIn(i).length;if(n)o.push('ゴミ・リネン'+n);const f=Object.values(r.fallen);if(f.includes(2))o.push('家具の修理');if(f.includes(1))o.push('家具を戻す');return o};

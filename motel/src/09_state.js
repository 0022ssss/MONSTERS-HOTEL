/* ============================================================
   09 STATE — ゲームの状態・経路探索・汚れ
   S がすべての「正」。ホスト(またはソロ)だけが S を書き換え、
   見た目は毎フレーム S から作る。通信時は S の写しを配る。
   ============================================================ */
const RR=(a,b)=>a+(b-a)*Math.random(), RI=(a,b)=>Math.floor(RR(a,b+1)), PICK=a=>a[Math.floor(Math.random()*a.length)], CHANCE=p=>Math.random()<p;
/* 1ゲーム時間にかける現実の秒数。忙しい時間帯は長め、準備や深夜は短め */
const HOURS=[[14,16,20],[16,20,38],[20,23,40],[23,29,24],[29,32,47],[32,35,39],[35,38,22]];
const hsec=h=>{for(const [a,b,s] of HOURS)if(h<b)return s;return 20};
let calm=1;                      // 時計の速さの倍率。1日=13分(780秒)で固定
const RN=[0,1,2,3];
const RXL=(i,x)=>i*ROOMW+(i%2?ROOMW-x:x);           // 客室ローカルx → ワールドx
const RID=i=>'Room'+(101+i), RNO=i=>101+i;
/* 時計:h は営業日の開始(14:00)からの連続時刻。14→38 で1日 */
const S={v:1,day:1,h:14,money:120,rank:0,dex:{},power:true,rooms:[],items:{},guests:{},ghosts:{},cars:{},stock:{},upg:{},reviews:[],claims:{},doors:{},queue:[],cook:{toast:[],pan:[null,null],coffee:null,pot:null,mw:null},
 rate:{clean:3.4,food:3.4,serve:3.4,equip:3.4,safe:3.4},lampOff:{},sum:null,phone:null,today:{inc:0,tips:0,guests:0,fled:0,ghosts:0,rev:[]},total:{ghosts:0,guests:0},wash:0,open:true,seq:1};
const newRoom=()=>({st:'ready',guest:null,sheet:'clean',made:true,stains:[],trash:0,lit:0,tv:0,bulb:true,tvok:true,fallen:{},res:null});
for(const i of RN)S.rooms.push(newRoom());
const hourOf=()=>S.h%24, uid=()=>S.seq++;
const stars=()=>{const r=S.rate;return clamp((r.clean+r.food+r.serve+r.equip+r.safe)/5,1,5)};
const occupied=()=>S.rooms.filter(r=>r.guest).length;

/* ---------- 在庫(棚・冷蔵庫・パン置き場) ---------- */
const CAP=()=>({bacon:S.upg.fridge?12:6,milk:S.upg.fridge?12:6,batter:6,tomato:6,fruit:5,bowl:4,towel:12,sheet:8,pillow:3,bag:4,bulb:2,bread:S.upg.fridge?16:8,egg:S.upg.fridge?16:8,water:S.upg.fridge?8:4,juice:S.upg.fridge?8:4,mug:6});
Object.assign(S.stock,CAP());

/* ---------- 経路探索(衝突データから格子を作る) ---------- */
const NAV={s:.15,x0:-26,z0:-17,w:0,h:0,g:null,c:null};
NAV.w=Math.ceil(52/NAV.s);NAV.h=Math.ceil(46/NAV.s);
const NR=.2;
function navBuild(){const {s,x0,z0,w,h}=NAV;NAV.g=new Uint8Array(w*h);NAV.c=new Uint8Array(w*h);NAV.b=[];
 const mark=(c,r,arr,v)=>{const a=Math.max(0,Math.ceil((c.x0-r-x0)/s)),b=Math.min(w-1,Math.floor((c.x1+r-x0)/s)),d=Math.max(0,Math.ceil((c.z0-r-z0)/s)),e=Math.min(h-1,Math.floor((c.z1+r-z0)/s));for(let j=d;j<=e;j++)for(let i=a;i<=b;i++){const X=x0+i*s,Z=z0+j*s,dx=X-clamp(X,c.x0,c.x1),dz=Z-clamp(Z,c.z0,c.z1);if(dx*dx+dz*dz<r*r)arr[j*w+i]=v}};
 for(const c of colliders){if(/_Leaf$/.test(c.tag||'')||c.nonav||c.y1<=FY+.34||c.y0>=1.8)continue;NAV.b.push(c);mark(c,.42,NAV.c,1);mark(c,NR,NAV.g,1)}
 /* 家具の裏など、たどり着けない小さな空きは通行不可にする */const seen=new Uint8Array(w*h),q=[nIdx(-9.7,8)];seen[q[0]]=1;while(q.length){const k=q.pop(),x=k%w,z=(k/w)|0;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(X<0||Z<0||X>=w||Z>=h)continue;const n=Z*w+X;if(!seen[n]&&!NAV.g[n]){seen[n]=1;q.push(n)}}}for(let i=0;i<w*h;i++)if(!seen[i])NAV.g[i]=1}
const nIdx=(x,z)=>{const i=Math.round((x-NAV.x0)/NAV.s),j=Math.round((z-NAV.z0)/NAV.s);return i<0||j<0||i>=NAV.w||j>=NAV.h?-1:j*NAV.w+i};
const nFree=(x,z)=>{const k=nIdx(x,z);return k>=0&&!NAV.g[k]};
/* 実際に体がめり込むか(計画用の余裕より小さい半径で判定) */const nHit=(x,z,r=.11)=>{for(const c of NAV.b){const dx=x-clamp(x,c.x0,c.x1),dz=z-clamp(z,c.z0,c.z1);if(dx*dx+dz*dz<r*r)return true}return false};
const nPos=k=>[NAV.x0+(k%NAV.w)*NAV.s,NAV.z0+Math.floor(k/NAV.w)*NAV.s];
function nSnap(x,z,max=1.6){const k=nIdx(x,z);if(k>=0&&!NAV.g[k])return k;let best=-1,bd=1e9;const n=Math.ceil(max/NAV.s);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const X=x+i*NAV.s,Z=z+j*NAV.s,q=nIdx(X,Z);if(q<0||NAV.g[q])continue;const [a,b]=nPos(q),d=(a-x)**2+(b-z)**2;if(d<bd){bd=d;best=q}}return best}
const nLine=(ax,az,bx,bz)=>{const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.08);for(let i=0;i<=n;i++){const t=i/n;const k=nIdx(lerp(ax,bx,t),lerp(az,bz,t));if(k<0||NAV.g[k]||(NAV.c[k]&&i>4&&i<n-4&&d>1.2&&!nNear(lerp(ax,bx,t),lerp(az,bz,t))))return false}return true};
/* 扉の近くは狭くて当然なので余裕判定を外す */
const nNear=(x,z)=>DOORS.some(d=>Math.hypot(d.x-x,d.z-z)<.9);
const _g=new Float32Array(NAV.w*NAV.h),_from=new Int32Array(NAV.w*NAV.h),_stamp=new Uint32Array(NAV.w*NAV.h),_shut=new Uint32Array(NAV.w*NAV.h);let _run=0;
function findPath(ax,az,bx,bz){const a=nSnap(ax,az),b=nSnap(bx,bz);if(a<0||b<0)return null;if(a===b)return[[bx,bz]];_run++;const {w,h,g,c}=NAV,tx=b%w,tz=Math.floor(b/w);
 const hk=[],hf=[];const push=(k,f)=>{let i=hk.length;hk.push(k);hf.push(f);while(i){const p=(i-1)>>1;if(hf[p]<=f)break;hk[i]=hk[p];hf[i]=hf[p];i=p}hk[i]=k;hf[i]=f};
 const pop=()=>{const r=hk[0],k=hk.pop(),f=hf.pop();const n=hk.length;if(n){let i=0;for(;;){let q=2*i+1;if(q>=n)break;if(q+1<n&&hf[q+1]<hf[q])q++;if(hf[q]>=f)break;hk[i]=hk[q];hf[i]=hf[q];i=q}hk[i]=k;hf[i]=f}return r};
 const H=k=>{const dx=Math.abs(k%w-tx),dz=Math.abs(Math.floor(k/w)-tz);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
 _g[a]=0;_stamp[a]=_run;_from[a]=-1;push(a,H(a));let ok=false;
 while(hk.length){const k=pop();if(k===b){ok=true;break}if(_shut[k]===_run)continue;_shut[k]=_run;const x=k%w,z=(k/w)|0;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=w||Z>=h)continue;const q=Z*w+X;if(g[q]||_shut[q]===_run)continue;if(dx&&dz&&(g[z*w+X]||g[Z*w+x]))continue;const nc=_g[k]+(dx&&dz?1.414:1)*(c[q]?1.9:1);if(_stamp[q]!==_run||nc<_g[q]){_g[q]=nc;_stamp[q]=_run;_from[q]=k;push(q,nc+H(q))}}}
 if(!ok)return null;const pts=[];for(let k=b;k>=0;k=_from[k])pts.push(nPos(k));pts.reverse();
 const out=[];let i=0;while(i<pts.length-1){let j=Math.min(pts.length-1,i+46);while(j>i+1&&!nLine(pts[i][0],pts[i][1],pts[j][0],pts[j][1]))j--;out.push(pts[j]);i=j}
 if(nFree(bx,bz))out[out.length-1]=[bx,bz];return out}
/* 通行に使う扉 */
const DOORS=[];
function doorsInit(){const add=(k,leafs,x,z,label)=>DOORS.push({k,leafs:leafs.map(n=>root.getObjectByName(n)),x,z,label});
 for(const i of RN){add('r'+i,[RID(i)+'_Door_Leaf'],RXL(i,.75),-.1,RNO(i)+'号室のドア');add('b'+i,[RID(i)+'_BathDoor_Leaf'],RXL(i,2.91),-7.26,'浴室のドア')}
 add('lobby',['Lobby_Door_L_Leaf','Lobby_Door_R_Leaf'],-9.7,-.1,'ロビーのドア');add('storage',['Storage_Door_Leaf'],-13.025,-5,'倉庫のドア');add('kitchen',['Kitchen_Door_Leaf'],-1.675,-5,'厨房のドア');add('elec',['Electrical_Door_Leaf'],-9.15,-8.3,'設備室のドア');add('back',['Kitchen_BackDoor_Leaf'],-1.22,-8.3,'裏口のドア');
 for(const d of DOORS)S.doors[d.k]=0}
const doorOf=k=>DOORS.find(d=>d.k===k);
/* 視線・手の届く判定:壁と閉じた扉をまたがない */
function blocked(ax,ay,az,bx,by,bz,pad=.1){const L=Math.hypot(bx-ax,by-ay,bz-az);for(let t=.12;t<L-pad;t+=.07){const k=t/L,x=lerp(ax,bx,k),y=lerp(ay,by,k),z=lerp(az,bz,k);for(const c of colliders)if(c.on&&(c.tag==='wall'||c.tag==='party'||/_Leaf$/.test(c.tag))&&x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1&&z>c.z0&&z<c.z1)return true}return false}
const roomAt=(x,z)=>x>0&&x<EAST&&z<0&&z>-DEPTH?Math.min(3,Math.floor(x/ROOMW)):-1;
const areaOf=(x,z)=>zoneOf({x,y:1,z});

/* ---------- 汚れ:8×8マスの板。道具が通ったマスだけ消える ---------- */
const STK={mud:{s:.62,c:'#6b4522',lab:'泥の足跡'},crumb:{s:.6,c:'#e0b060',lab:'食べこぼし'},spill:{s:.72,c:'#2a120a',lab:'飲みこぼし'},grime:{s:.66,c:'#5d6a22',lab:'水あか'},dust:{s:.66,c:'#a8a294',lab:'ほこり'},slime:{s:.7,c:'#4fae3a',lab:'スライムのあと'},soot:{s:.7,c:'#15121a',lab:'黒いすす'}};
const mkStain=(k,x,z)=>({id:uid(),k,x:+x.toFixed(2),z:+z.toFixed(2),r:+RR(0,6.28).toFixed(2),m:'ffffffffffffffff'});
const cellsOf=m=>{const o=new Uint8Array(64);for(let i=0;i<16;i++){const v=parseInt(m[i],16);for(let b=0;b<4;b++)o[i*4+b]=v>>b&1}return o};
const cellsTo=o=>{let s='';for(let i=0;i<16;i++)s+=(o[i*4]|o[i*4+1]<<1|o[i*4+2]<<2|o[i*4+3]<<3).toString(16);return s};
/* (x,z) を中心に半径 rad を拭く。消えたマス数を返す */
function wipe(r,x,z,rad,only){let n=0;for(let q=r.stains.length-1;q>=0;q--){const s=r.stains[q];if(only&&!only.includes(s.k))continue;const sz=STK[s.k].s;if(Math.hypot(s.x-x,s.z-z)>sz*.72+rad)continue;const o=cellsOf(s.m);let left=0,h=0;for(let i=0;i<64;i++){if(!o[i])continue;const u=((i%8)+.5)/8-.5,v=((i>>3)+.5)/8-.5;if(u*u+v*v>.25){o[i]=0;continue}const c=Math.cos(s.r),d=Math.sin(s.r),wx=s.x+(u*c+v*d)*sz,wz=s.z+(-u*d+v*c)*sz;if(Math.hypot(wx-x,wz-z)<rad){o[i]=0;h++}else left++}if(h){n+=h;s.m=cellsTo(o)}if(left<=22)r.stains.splice(q,1)}return n}

/* ---------- 客室が片付いたか ---------- */
const roomTodo=i=>{const r=S.rooms[i],o=[];if(r.sheet!=='clean')o.push(r.sheet==='dirty'?'シーツ交換':'シーツを敷く');else if(!r.made)o.push('ベッドを整える');if(r.stains.length)o.push('床掃除'+r.stains.length);const n=Object.values(S.items).filter(q=>(q.t==='trash'||q.t==='utowel'||q.t==='shard')&&q.room===i&&!q.by).length;if(n)o.push('ゴミ・タオル'+n);if(Object.keys(r.fallen).length)o.push('家具を戻す');return o};

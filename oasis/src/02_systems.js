/* ============================================================
   02 SYSTEMS — 衝突 / インタラクション / 照明器具 / 配電
   ============================================================ */
const root=G('RANK_05_OASIS');
/* ---------- 衝突(軸平行の箱) ---------- */
const colliders=[];
/* 組み立て中の座標変換(既存の部屋を別の向き・場所に置くとき) */
let XF=null;const xf=(x,z)=>{if(!XF)return[x,z];const a=x-XF.sx,b=z-XF.sz;return[XF.x+a*XF.c+b*XF.s,XF.z-a*XF.s+b*XF.c]};
const withT=(sx,sz,x,z,ry,fn)=>{const o=XF;XF={sx,sz,x,z,ry,c:Math.round(Math.cos(ry)*1e6)/1e6,s:Math.round(Math.sin(ry)*1e6)/1e6};try{fn()}finally{XF=o}};
const addCol=(x0,x1,y0,y1,z0,z1,tag)=>{if(XF){[x0,z0]=xf(x0,z0);[x1,z1]=xf(x1,z1)}const c={x0:Math.min(x0,x1),x1:Math.max(x0,x1),y0,y1,z0:Math.min(z0,z1),z1:Math.max(z0,z1),on:true,tag};colliders.push(c);return c};
const _b3=new THREE.Box3();
function boxOf(o){o.updateWorldMatrix(true,true);return _b3.setFromObject(o).clone()}
function setCol(c,b,s=0){c.x0=b.min.x+s;c.x1=b.max.x-s;c.y0=b.min.y;c.y1=b.max.y;c.z0=b.min.z+s;c.z1=b.max.z-s}
const late=[]; // ワールド配置完了後に実行
const solid=(o,shrink=.02)=>{late.push(()=>{const c=addCol(0,0,0,0,0,0,o.name);{const b=boxOf(o),w=Math.min(b.max.x-b.min.x,b.max.z-b.min.z);setCol(c,b,shrink+Math.min(.06,w*.1))}/* 角に引っかからないよう、見た目より少し小さく */o.userData.col=c;o.userData.colShrink=shrink});return o};

/* ---------- インタラクション ---------- */
const acts=[]; const tweens=[];
const tween=(dur,fn,end)=>tweens.push({t:0,dur,fn,end});
/* label: 文字列 or 関数 / use: 実行内容 */
const act=(o,label,use,extra={})=>{if(window.__noreg)return o;o.userData.act={label,use,...extra};acts.push(o);return o};
/* ゲーム側で参照する属性。移動・破損・修復・清掃用 */
const furn=(o,label,{hp=100,price=0,move=true}={})=>{o.userData.item={kind:'furniture',label,movable:move,hp,maxHp:hp,state:'ok',price};if(move)act(o,label,null,{grab:'move'});return o};
const item=(o,label,{hp=20}={})=>{o.userData.item={kind:'prop',label,movable:true,hp,maxHp:hp,state:'ok'};o.userData.small=true;act(o,label,null,{grab:'hold'});return o};
const sfx=(n,o,a)=>window.__sfx&&window.__sfx(n,o,a);
let shadowDirty=true;
/* 遠くの扉が動いただけなら、日差しの影だけをあとで描き直す。近くなら手元の灯りの影もすぐ描き直す */
let shadowSun=true;const shadowAt=o=>{shadowSun=true;const e=o.matrixWorld.elements,h=hero.position;if(Math.hypot(e[12]-h.x,(e[13]-h.y)*1.5,e[14]-h.z)<11)shadowNear=true};let shadowNear=false,sunAt_=-9;

/* 回転する扉。leaf はヒンジ位置が原点 */
function hinge(leaf,label,ang,{sound='door',col=false,dur=.55}={}){
 leaf.userData.hinge={ang,open:false};
 let c=null;
 if(col)late.push(()=>{const r=leaf.rotation.y;const A=boxOf(leaf);leaf.rotation.y=r+ang;const Bx=boxOf(leaf);leaf.rotation.y=r;leaf.updateWorldMatrix(true,true);c=addCol(0,0,0,0,0,0,leaf.name);const shut=()=>setCol(c,A),op=()=>setCol(c,Bx,.0);shut();leaf.userData.setCol=o=>{o?op():shut()};leaf.userData.colRef=c});
 const base=leaf.rotation.y;
 leaf.userData.toggle=(want,quiet)=>{const h=leaf.userData.hinge;if(want===h.open)return;h.open=!h.open;const a=leaf.rotation.y,b=base+(h.open?ang:0);if(!quiet)sfx(sound,leaf,h.open);if(c)c.on=false;
  tween(dur,k=>{leaf.rotation.y=lerp(a,b,sstep(0,1,k));shadowAt(leaf)},()=>{/* 開いた扉は通り道をふさがない */if(c){leaf.userData.setCol(h.open);c.on=!h.open}})};
 return act(leaf,()=>label+(leaf.userData.hinge.open?'を閉める':'を開ける'),()=>leaf.userData.toggle());
}
/* 直線移動(引き出し・引き違い窓) */
function slide(o,label,axis,dist,sound='drawer'){o.userData.slide={axis,dist,open:false};let base=null;/* 置いたあとの位置を基準にする */
 return act(o,()=>label+(o.userData.slide.open?'を閉める':'を開ける'),()=>{const s=o.userData.slide;base??=o.position[axis];s.open=!s.open;const a=o.position[axis],b=base+(s.open?dist:0);sfx(sound,o);tween(.4,k=>{o.position[axis]=lerp(a,b,sstep(0,1,k));shadowDirty=true})})}

/* ---------- 配電と照明器具 ---------- */
const power={main:true,circuits:{}};
const CIRCUIT={lobby:'1階 ロビー・カフェ・市場',food:'2階 レストラン・厨房',event:'2階 宴会場',rooms3:'3階 客室',rooms4:'4階 客室',rooms5:'5階 スイート',sky:'6階 プール・スパ・ラウンジ',roof:'屋上',base:'地下1階',ruin:'地下遺跡の松明',walk:'回廊・中庭のランタン',street:'外灯',sign:'館名・外壁の照明'};
for(const k in CIRCUIT)power.circuits[k]=true;
const lights=[], lightById={};
/* 1つの照明器具 = 1つのLightFixture。個別にON/OFF・故障・点滅を制御できる */
class LightFixture{
 constructor(id,o){Object.assign(this,{id,circuit:null,color:0xffc98a,intensity:6,radius:7,bounce:.06,box:null,ex:null,on:true,auto:null,broken:false,mode:'steady',glow:[],halo:0,hero:false,level:0,pos:new THREE.Vector3(),src:null,obj:null,_t:0,_v:1,gain:()=>1},o);
  this.c=new THREE.Color(this.color);lights.push(this);lightById[id]=this}
 powered(){return this.emer||!this.circuit||(power.main&&power.circuits[this.circuit])}
 wants(){return this.auto?this.auto():this.on}
 set(v){this.on=v;this.auto=null}
 toggle(){this.set(!this.wants())}
 flicker(dt){if(this.mode==='fire')return .87+.1*Math.sin(T*11+this.pos.x*3)+.05*Math.sin(T*23+this.pos.z*5);this._t-=dt;if(this._t<=0){
   if(this.mode==='flicker'){this._v=rnd()<.35?rr(.05,.4):rr(.75,1);this._t=rr(.03,.16)}
   else if(this.mode==='dying'){if(rnd()<.12){this._v=rr(.05,.5);this._t=rr(.03,.12)}else{this._v=rr(.88,1);this._t=rr(.1,1.3)}}
   else this._v=1}
  return this._v}
 update(dt){const gd=this.gf>T?1-this.gd*(.55+.45*Math.sin(T*3.1+this.pos.x)):1;const tgt=(this.powered()&&!this.broken&&this.wants())?gd*this.gain()*(this.mode==='steady'?1:this.flicker(dt)):0;
  this.level+=(tgt-this.level)*Math.min(1,dt*(this.mode==='steady'?14:40));if(this.level<.002)this.level=0;
  const dk=.03+.24*(window.__env?window.__env.day:0),sg=this.level+dk*9;if(this._l!==sg){this._l=sg;for(const g of this.glow){const b=g.userData.base,k=Math.min(1,this.level);if(g.userData.off)g.color.copy(g.userData.off).lerp(b,k);else g.color.copy(b).multiplyScalar(lerp(dk,1,k))}
   if(this.sprite){this.sprite.material.opacity=this.halo*this.level;this.sprite.visible=this.level>.004&&!this._off}}}
}
const isDusk=()=>window.__env?window.__env.night>.25:true;
const v3=a=>new THREE.Vector3(...a);
/* box:照らす範囲。省略すると屋外灯(屋内には届かない) */
function light(id,o){if(XF&&o.pos&&!o.world){const [x,z]=xf(o.pos.x,o.pos.z);o={...o,pos:v3([x,o.pos.y,z])}}const bx=o.box;if(bx&&o.bounce)o={...o,bounce:o.bounce*1.55};const L=new LightFixture(id,o);L.A=v3(bx?bx[0]:[-300,-5,-300]);L.Bx=v3(bx?bx[1]:[300,60,300]);L.out=!bx||!!o.outside;L.EA=v3(L.out?[0,-999,0]:[0,-99,0]);L.EB=v3([0,-98,0]);return L}
/* 壁スイッチ */
function wallSwitch(name,ids,label){const b=new B();b.box('satin',0xe9e2cf,[.075,.12,.008],[0,0,.004],{ch:.003});const plate=b.build(name,{cast:false});const k=new B();k.box('satin',0xf7f2e4,[.022,.04,.014],[0,0,0],{ch:.003});const key=k.build(name+'_Rocker',{cast:false});key.position.set(0,0,.01);key.rotation.x=.25;plate.add(key);
 plate.userData.small=true;
 return act(plate,()=>label+'の照明 '+(lightById[ids[0]]?.wants()?'OFF':'ON'),()=>{const v=!lightById[ids[0]].wants();ids.forEach(i=>lightById[i].set(v));key.rotation.x=v?.25:-.25;sfx('switch',plate)})}

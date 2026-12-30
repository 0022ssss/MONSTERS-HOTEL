/* ============================================================
   17d FLASH — 懐中電灯(F)をつけた瞬間のまぶしさ(ランク4の「ひるませる」を、砂漠の怪異に合わせた形)
   正面6.5m以内。同じ相手には5秒おき。退治の手順は飛ばせず、足止めや手がかりになる
   ============================================================ */
const FLE={/* 秒数、効き方、知らせ */
 mummy:[2.6,m=>{const g=S.guests[m.gst];if(g?.grab)m.t=Math.max(0,m.t-12);m.cd=Math.max(m.cd,3)},'マミーが目をおおった！　いまのうちに包帯を'],
 genie:[0,m=>{m.lit=1;m.cd=Math.max(m.cd,5)},'ジーニーの姿が、一瞬うかび上がった！'],
 sandman:[2.4,m=>{m.cd=Math.max(m.cd,3)},'サンドマンの動きが止まった！　水をかけよう'],
 scarab:[2.2,m=>{m.eat=0;m.cd=Math.max(m.cd,6)},'スカラベが光におどろいて、食べるのをやめた'],
 guardian:[4,m=>{m.cd=Math.max(m.cd,3)},'守護像が固まった！　目を離しても、少しのあいだ動けない'],
 mirage:[0,m=>{if(m.shown){m.stun=2.6;m.stunT=T+2.6;m.lit=Math.max(m.lit,1)}else m.lit=Math.max(m.lit,.45)},'姿が、陽炎のようにゆらいだ……'],
 carpet:[1.4,m=>{m.lit=1},'絨毯の闇が目をくらませている！　四すみを外そう'],
 cobra:[2.6,m=>{if(m.st==='charm')m.ch=Math.max(0,(m.ch||0)-.3);m.cd=Math.max(m.cd,4)},'コブラがひるんだ！　笛とつぼの用意を'],
 oasis:[2.4,m=>{m.cd=Math.max(m.cd,5)},'水面の光に、精霊がひるんだ！'],
 pharaoh:[0,m=>{m.cd=Math.max(m.cd,2.5)},'王の目がくらみ、呪いの手がゆるんだ'],
 ghost:[3.6,m=>{m.stunT=T+3.6},'おばけがひるんだ！　いまが好機'],
 slime:[1.6,m=>{m.stunT=T+1.6},'スライムが縮こまった！']};
function flashTick(){for(const a of actors){const on=!!a.torch;if(on&&a.fT0===false)a.flash=T;a.fT0=on;if(!(T-(a.flash??-9)<.3)||a.down>T||a.veh)continue;const [s,c]=fwd(a),cp=Math.cos(a.pitch||0),dx0=s*cp,dy0=Math.sin(a.pitch||0),dz0=c*cp;
 for(const id in S.mon){const m=S.mon[id],E_=FLE[m.k];if(!E_||m.st==='cap'||m.st==='jar'||(m.nf||0)>T)continue;const dx=m.x-a.x,dy=mMid(m)-a.y-1.5,dz=m.z-a.z,d=Math.hypot(dx,dy,dz)||1;if(d>6.5||Math.acos(clamp((dx*dx0+dy*dy0+dz*dz0)/d,-1,1))>.42+.3/d||wallBetween(a,m))continue;
  m.nf=T+5;m.fh=(m.fh||0)+1;if(E_[0])m.stun=Math.max(m.stun||0,E_[0]);E_[1](m);if(MON[m.k].open?.(m)&&E_[0])m.stunT=Math.max(m.stunT||0,T+E_[0]);fx('fhit',[m.x,mMid(m),m.z],m.id);say(a,E_[2],'good')}}
 for(const id in S.mon){const m=S.mon[id];m.sn=m.stun>0?1:0}}
const FHV={};FXP.fhit=(p,id)=>{burst(p,0xfff4d0,14);FHV[id]=T;if(AC){tone(1300,.12,.05,'triangle',700);nzz(0,.16,.12,'highpass',3200,5200,.8,.01)}const m=S.mon[id];if(m&&AC&&/mummy|guardian|cobra|ghost|pharaoh/.test(m.k))voice(230,140,.45,.12,FMT[2],.03,.04)};
/* ひるんでいる間の見た目:のけぞって震え、頭の上に星が回る */
const FSTAR_=(()=>{const g=new THREE.Group();for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.08),new THREE.MeshBasicMaterial({name:'FX_Star',color:0xffe48a}));m.raycast=()=>{};g.add(m)}g.visible=false;return g})();const FSV={};
function flashView(){for(const id in MV){const m=S.mon[id],v=MV[id];if(!m)continue;const on=(m.sn||m.stun>0)&&m.st!=='cap'&&v.g.visible,k=clamp(1-(T-(FHV[id]??-9))/.35);if(on||k>0)v.g.rotation.x=-.16*(on?1:k)-.22*k;else if(v.g.rotation.x&&m.k!=='carpet')v.g.rotation.x=0;if(on)v.g.rotation.y+=Math.sin(T*38)*.03;let s=FSV[id];if(on&&!s){s=FSV[id]=FSTAR_.clone();GV.add(s)}if(s){s.visible=on;if(on){s.position.set(v.x,v.y+MON[m.k].h*(m.mini?.62:1)+.22,v.z);s.children.forEach((q,i)=>{const a=T*4+i*2.1;q.position.set(Math.cos(a)*.24,Math.sin(T*6+i)*.03,Math.sin(a)*.24);q.rotation.y=T*5})}}}for(const id in FSV)if(!S.mon[id]){GV.remove(FSV[id]);delete FSV[id];delete FHV[id]}}

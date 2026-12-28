"""実際の移動処理(ダッシュ)で、両階段の往復・全階の廊下一周・壁ぞいを歩く"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from tl import *
JS=r"""()=>{const T=__test,pl=T.pl,F=T.FALL,out={stairs:[],ring:[],hug:[]};T.keys.ShiftLeft=true;const go=(L,lim=9)=>{for(const [x,z] of L){let t=0;T.keys.KeyW=true;while(Math.hypot(pl.x-x,pl.z-z)>.22&&t<lim){pl.yaw=Math.atan2(-(x-pl.x),-(z-pl.z));T.step(.02);t+=.02}if(t>=lim){T.keys.KeyW=false;return[x,z,+pl.x.toFixed(2),+pl.y.toFixed(2),+pl.z.toFixed(2)]}}T.keys.KeyW=false;return null};
for(const [n,a,b] of[['西',-6.24,-7.76],['東',7.76,6.24]]){put(a,F[0].fy,-2.6,0);let e=null;for(let i=0;i<8&&!e;i++){e=go([[a,-7.9],[b,-7.9],[b,-2.6],[a,-2.6]]);if(!e&&Math.abs(pl.y-F[i+1].fy)>.05)e=['高さ',i,pl.y]}if(!e)for(let i=8;i>0&&!e;i--){e=go([[b,-2.6],[b,-7.9],[a,-7.9],[a,-2.6]]);if(!e&&Math.abs(pl.y-F[i-1].fy)>.05)e=['下り高さ',i,pl.y]}out.stairs.push(n+(e?' × '+JSON.stringify(e):' B2↔屋上 往復○'))}
for(const f of F){if(f.n===0||f.n===8)continue;const w=f.n===4?11.6:10.6;let R=f.n===4||f.n===5?[[-w,-10.2],[w,-10.2],[w,10.2],[-w,10.2],[-w,0],[w,0],[w,-10.2]]:f.n===6?[[-w,-10.2],[w,-10.2],[w,10.2],[0,10.2],[w,10.2],[w,0],[-w,0],[-w,7]]:f.n===7?[[-w,-10.2],[w,-10.2],[w,0],[-w,0]]:[[-w,-10.2],[w,-10.2],[w,0],[-w,0],[-w,7]];const rr=(L)=>go(L,14);put(-w,f.fy,0,0);let e=rr(R);if(!e)e=rr(R.slice().reverse());out.ring.push(f.id+(e?' × '+JSON.stringify(e):' ○'));
 /* 壁に斜めに体を押しつけたまま進む */put(-7.6,f.fy,0,-Math.PI/2);for(const s of[-1,1]){put(s*-7.6,f.fy,0,0);pl.yaw=(s>0?-Math.PI/2:Math.PI/2)+.5*s;T.keys.KeyW=true;let t=0;while(t<14&&(s>0?pl.x<7.4:pl.x>-7.4)){pl.yaw=(s>0?-Math.PI/2:Math.PI/2)-(s>0?-.5:.5);T.step(.02);t+=.02}T.keys.KeyW=false;if(t>=14)out.hug.push(f.id+(s>0?'東へ':'西へ')+' '+pl.x.toFixed(1)+','+pl.z.toFixed(1))}}
T.keys.ShiftLeft=false;return out}"""
def f(pg,shot): print(json.dumps(pg.evaluate(JS),ensure_ascii=False))
if __name__=='__main__': run(f)

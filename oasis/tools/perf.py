"""重さ:場所ごとの描画回数・三角形・CPU時間・メモリ"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from tl import *
JS=r"""()=>{const T=__test,r=[];const all=[...T.JUMP,...T.ROOMS_.map(T.roomJump)];let mx=[0,0];const cpu=[];for(const j of all){T.jump(j);adv(.6);T.draw();const i=T.renderer.info;i.autoReset=false;i.reset();T.renderer.render(T.scene,T.cam);const c=i.render.calls,t=i.render.triangles;i.autoReset=true;const gl=T.renderer.getContext();const a=performance.now();for(let k=0;k<30;k++)T.step(.016);const s=(performance.now()-a)/30;cpu.push(s);r.push([j[0],c,Math.round(t/1000),+s.toFixed(2)])}r.sort((a,b)=>b[1]-a[1]);const t2=r.slice().sort((a,b)=>b[2]-a[2]);window.gc&&gc();return{top:r.slice(0,8),tri:t2.slice(0,6),avg:[r.reduce((a,b)=>a+b[1],0)/r.length|0,r.reduce((a,b)=>a+b[2],0)/r.length|0],cpu:+(cpu.reduce((a,b)=>a+b)/cpu.length).toFixed(2),mem:performance.memory.usedJSHeapSize/1e6|0,geo:T.renderer.info.memory}}"""
def f(pg,shot): print(json.dumps(pg.evaluate(JS),ensure_ascii=False))
if __name__=='__main__':
    for q in sys.argv[1:] or ['mid','low']:
        import time;t=time.time();run(f,q=q);print(q,round(time.time()-t),'s')

from tl import *
import sys
q=sys.argv[1] if len(sys.argv)>1 else 'mid'
P={'lobby':'see(0,.3,-2.2,0,.12)','gal3':'see(0,7.8,-3.2,0,-.2)','rest':'see(-10,.3,-12.4,1.15,-.06)','suite':'see(-19.4,7.8,-17.2,2.6,-.15)','lounge':'see(0,11.53,-7.6,0,-.02)','boiler':'see(2.4,-3.43,-11.6,.55,-.2)','pool':'see(42.5,.3,-12.6,0,-.1)','front':'see(-8,0,33,-.22,.2)','onsen':'see(51.8,.3,-22,-1.1,-.08)','slope':'see(3,0,-50,3.0,.18)','deck':'see(-4,11.53,-19.6,0,.12)','summit':'see(-20,46,-154,3.14,-.12)','lodge':'see(13,.3,-34.2,.2,.0)','air':'fly(-30,20,40,6,8,-8)'}
def f(pg,shot):
    print(pg.evaluate("()=>{let v=0;const s=new Set();let b=0;__test.scene.traverse(o=>{const g=o.geometry;if(!g||s.has(g))return;s.add(g);for(const k in g.attributes)b+=g.attributes[k].array.byteLength||0;if(g.index)b+=g.index.array.byteLength});return ['geomMB',Math.round(b/1e6),'geoms',s.size]}"))
    for n,c in P.items():
        r=pg.evaluate("(c)=>{const t=__test,R=t.renderer;eval(c);t.draw();R.info.autoReset=false;const k=()=>{R.info.reset();const a=performance.now();t.draw();R.getContext().finish();return[R.info.render.calls,Math.round(R.info.render.triangles/1000),Math.round(performance.now()-a)]};return[k(),k()]}",c);print(n,r[1])
run(f,q)

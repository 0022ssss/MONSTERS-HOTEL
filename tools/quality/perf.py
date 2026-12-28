"""変更前後の重さ。描画回数・三角形・1フレームのCPU時間・メモリ。GPUはソフトウェア描画なのでFPSは参考にしない"""
import sys,json;sys.path.insert(0,'/home/claude/q');import tl
SP={'1':[('ロビー',-9.7,-1,0),('厨房',-5,-6,0),('外観',-5,14,0),('客室',3,-1.5,0)],'2':[('ロビー',0,-1,0),('厨房',19,-3,0),('廊下',-10,-9.7,1.5),('外観',0,18,0)],'3':[('ロビー',0,-2,0),('厨房',-19,-12.6,.8),('廊下',12,-9.7,1.5),('外観',0,16,0)],'4':[('ロビー',0,-3,0),('厨房',-22,-19.6,0),('廊下',12,-9.7,1.5),('外観',0,14,0)]}
base='base' in sys.argv;out={}
for n in '1234':
    def f(pg,shot):
        for q in SP[n]:
            pg.evaluate("([x,z,y])=>{put(x,.35,z,y);adv(.6)}",[q[1],q[2],q[3]])
            r=pg.evaluate("""()=>{const t=__test,i=t.renderer.info;i.autoReset=false;t.draw();i.reset();t.draw();const c=i.render.calls,k=i.render.triangles;const a=[];for(let j=0;j<240;j++){const s=performance.now();t.step(.016);a.push(performance.now()-s)}a.sort((p,q)=>p-q);i.autoReset=true;return [c,Math.round(k/1000),+(a.reduce((p,q)=>p+q,0)/a.length).toFixed(2),+a[Math.floor(a.length*.99)].toFixed(2)]}""");out[n+q[0]]=r
        out[n+'物']=pg.evaluate("()=>{const m=__test.renderer.info.memory;window.gc&&gc();return [m.geometries,m.textures,Math.round(performance.memory.usedJSHeapSize/1048576),__test.renderer.info.programs.length]}")
    tl.run(f,n,q='mid',w=960,h=540,base=base,nb=3)
json.dump(out,open('/home/claude/q/perf_%s.json'%('base' if base else 'new'),'w'),ensure_ascii=False)
for k,v in out.items():print(k,v)

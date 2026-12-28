import sys;sys.path.insert(0,'/home/claude/q');import tl
n=sys.argv[1]
def f(pg,shot):
    for k in range(5):
        r=pg.evaluate("""(k)=>{const t=__test,S=t.S,ks=Object.keys(t.GH||{polter:1,shadow:1,spark:1,obake:1,slime:1});let e=0,c=0;for(let s=0;s<500;s++){try{for(let i=0;i<20;i++)t.step(.05);if(s%20===5&&Object.keys(S.ghosts).length<3){t.spawnGhost(ks[(s/20+k|0)%ks.length],s%4);c++}if(s%50===0)t.draw()}catch(x){e++;window.LE=String(x.stack).slice(0,300)}}window.gc&&gc();return [k,'例外',e,window.LE,'霊',c,'形状',t.renderer.info.memory.geometries,'画像',t.renderer.info.memory.textures,'MB',Math.round(performance.memory.usedJSHeapSize/1048576),'日',S.day,'物',Object.keys(S.items).length,'シーン',t.scene.children.length]}""",k);print(n,r,flush=True)
tl.run(f,n,q='low',w=320,h=200,nb=3,extra='window.__plan=1;')

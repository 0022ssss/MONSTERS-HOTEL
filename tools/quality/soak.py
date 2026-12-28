"""BOT3人で数日ぶん進め、例外・停止・NaNを見る。霊も次々に出す"""
import sys;sys.path.insert(0,'/home/claude/q');import tl
for n in sys.argv[1]:
    def f(pg,shot):
        r=pg.evaluate("""async(n)=>{const t=__test,S=t.S,out={err:[],cap:{},inc:0};const E0=console.error;const ks=Object.keys(t.GH||{polter:1,shadow:1,spark:1,obake:1,slime:1});let gi=0,seen=new Set();const K=['device','glight','mop','vacuum','key','tray','towel','coffee'];
          for(let s=0;s<1100;s++){try{for(let i=0;i<20;i++)t.step(.05);if(s%25===12&&Object.keys(S.ghosts).length<3){const k=ks[gi++%ks.length];try{t.spawnGhost(k,gi%4)}catch(e){}}
             for(const g of Object.values(S.ghosts)){if(![g.x,g.y,g.z,g.hp].every(isFinite))out.err.push('NaN '+g.k);if(g.st==='bye'&&!seen.has(g.id)){seen.add(g.id);const c=g.k+'/'+(g.cw||'?');out.cap[c]=(out.cap[c]||0)+1}}
             if(s%60===0){t.draw()}}catch(e){out.err.push(String(e.stack).slice(0,300));if(out.err.length>3)break}}
          const v=[];for(const i of Object.values(S.items))if(![i.x,i.y,i.z].every(isFinite))v.push(i.id+i.t);out.badItems=v;out.day=S.day;out.money=S.money;out.guests=S.total?.guests;out.mem=t.renderer.info.memory;out.dev=Object.values(S.items).filter(i=>i.t==='device').map(i=>i.d.c?.length||0);out.mb=Math.round(performance.memory.usedJSHeapSize/1048576);return out}""",n)
        print(n,r,flush=True)
    tl.run(f,n,q='low',w=320,h=200,nb=3,extra='window.__plan=1;')

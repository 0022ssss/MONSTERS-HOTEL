"""装置以外で祓ったときの消え方"""
import sys;sys.path.insert(0,'/home/claude/q');import tl
n=sys.argv[1];names=[]
def f(pg,shot):
    P={'1':(-9.7,-1.2,.35),'2':(0,-1,.35),'3':(0,-2,.35),'4':(0,-3,.35)}[n]
    pg.evaluate("([x,z,y])=>{put(x,y,z,0,-.12);adv(.5)}",P);pg.evaluate("()=>{give('glight');__test.pl.pitch=-.12}")
    for kw in sys.argv[2].split(','):
        k,w=kw.split(':')
        r=pg.evaluate("""([k,w])=>{const t=__test,p=t.pl;for(const id in t.S.ghosts)delete t.S.ghosts[id];const g=t.spawnGhost(k,0);window.G_=g;if(!g)return 'no';const y=p.y+(/shadow|lift|mimic|doppel|snowm|bellb|howl|chef|slime/.test(k)?0:k==='crawl'?2.7:1.25);Object.assign(g,{x:p.x,y,z:p.z-3,room:/frost|snowm|mirr|howl|bellb|chef/.test(k)?0:-1,st:/frost|snowm|mirr|howl|bellb|chef/.test(k)?g.st:k==='crawl'?'ceil':k==='polter'?'fly':'roam',cs:'roam',ct:0,cd:30,rv:1,op:1,hx:p.x,hz:p.z-3,hy:y,yaw:0});for(let i=0;i<6;i++){g.cs='roam';g.x=p.x;g.z=p.z-3;g.y=y;t.step(.0167)}g.x=p.x;g.z=p.z-3;g.y=y;g.cw=w;if(w==='trap')g.sealed=1;g.by=t.ME.id;g.hp=-1;return 1}""",[k,w])
        if r=='no':print(k,'出せない');continue
        for i,s in enumerate([3,18,18,24,36]):
            pg.evaluate("s=>{for(let i=0;i<s;i++)__test.step(.0167)}",s);shot(f'v{n}{k}{i}');names.append(f'v{n}{k}{i}')
        pg.evaluate("()=>adv(2.5)")
tl.run(f,n,w=560,h=400)
if names:tl.sheet(f'V{n}.png',names,10,.42)

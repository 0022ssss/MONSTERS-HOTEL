import sys;sys.path.insert(0,'/home/claude/q');import tl
n=sys.argv[1];K=sys.argv[2].split(',');wp=sys.argv[3] if len(sys.argv)>3 else 'device'
SP={'1':(-9.7,-1.2,.35,0),'2':(0,-1,.35,0),'3':(0,-2,.35,0),'4':(0,-3,.35,0)}[n]
for k in K:
    names=[]
    def f(pg,shot):
        pg.evaluate("([x,z,y])=>{put(x,y,z,0,0);adv(.5)}",SP[:3])
        pg.evaluate("w=>{give(w);__test.pl.pitch=0;adv(.6)}",wp);shot(f's{n}{k}0');names.append(f's{n}{k}0')
        r=pg.evaluate("""([k,wp])=>{const t=__test,p=t.pl;for(const id in t.S.ghosts)delete t.S.ghosts[id];const g=t.spawnGhost(k,0);window.G_=g;if(!g)return 'no';const y=p.y+(/shadow|lift|mimic|doppel|snowm|bellb|howl|chef|slime|crawl/.test(k)?0:1.25);Object.assign(g,{x:p.x+.1,y,z:p.z-2.7,room:-1,st:k==='polter'?'fly':'roam',cs:'stun',ct:30,cd:30,rv:1,op:1,hx:p.x,hz:p.z-2.7,hy:y,mark:1});
          window.keep=()=>{const g=window.G_;if(g.st!=='bye'){g.cs='stun';g.ct=30;g.cd=30}};window.go=(s)=>{for(let i=0;i<s;i++){keep();if(window.__use){t.setMouse(true);const v=t.XV[G_.id];if(G_.st!=='bye'){const c=t.cam.position,y=G_.y+(/shadow|lift|mimic|doppel|snowm/.test(k)?1.15:0);p.yaw=Math.atan2(-(G_.x-p.x),-(G_.z-p.z));p.pitch=Math.atan2(y-c.y,Math.hypot(G_.x-p.x,G_.z-p.z))}}t.step(.01667)}};go(20);return [g.hp,g.mx]}""",[k,wp]);print(k,r)
        if r=='no':return
        for i,s in enumerate([24,50,55]):
            pg.evaluate("s=>{window.__use=1;go(s)}",s);shot(f's{n}{k}{i+1}');names.append(f's{n}{k}{i+1}')
        print(pg.evaluate("()=>[G_.hp,G_.tg,G_.st,G_.by,__test.ME.heat]"))
        r=pg.evaluate("()=>{let i=0;while(G_.st!=='bye'&&i<900){__test.ME.heat=0;go(1);i++}return [i/60,G_.st,G_.cw]}");print('捕獲まで',r)
        for i,s in enumerate([4,9,7,8,40]):
            pg.evaluate("s=>go(s)",s);shot(f's{n}{k}c{i}');names.append(f's{n}{k}c{i}')
    tl.run(f,n,w=800,h=480)
    if names: tl.sheet(f'S{n}{k}.png',names,5,.5)

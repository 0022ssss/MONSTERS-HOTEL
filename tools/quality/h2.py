import sys;sys.path.insert(0,'/home/claude/q');import tl
n=sys.argv[1];names=[]
def f(pg,shot):
    P={'1':(-9.7,-1),'2':(0,-1),'3':(0,-2),'4':(0,-3)}[n]
    pg.evaluate("([x,z])=>put(x,.35,z,0,-.1)",P)
    L=pg.evaluate("()=>Object.keys(__test.IT)");print(len(L),L)
    D={'bag':"{n:4}",'suitcase':"{room:0,c:1}",'dsheet':"{tw:2}",'linen':"{s:2,w:3}",'platter':"{food:{}}",'trash':'{k:1}','lost':'{k:0}'}
    for t in L:
        if t in('key','trash','shard','ring') or (n=='4' and L.index(t)<51):continue
        try:
            pg.evaluate("([t,d])=>{give(t,eval('('+d+')'));__test.pl.pitch=-.1;adv(.3)}",[t,D.get(t,'{q:2}')]);shot(f'z{n}{t}');names.append(f'z{n}{t}')
        except Exception as e: print('NG',t,str(e)[:160]);pg.evaluate("()=>{const t=__test,M=t.ME;if(M.held){delete t.S.items[M.held];M.held=null}}")
tl.run(f,n,w=420,h=280);tl.sheet(f'Z{n}.png',names,10,.45)

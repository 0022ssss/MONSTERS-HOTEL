import sys;sys.path.insert(0,'/home/claude/q');import tl
b='base' in sys.argv;L=['key','mugE','tray','device','towel','suitcase','bacon','glight']
for n in sys.argv[1]:
    def f(pg,shot):
        P={'1':(-9.7,-1),'2':(0,-1),'3':(0,-2),'4':(0,-3)}[n]
        pg.evaluate("([x,z])=>put(x,.35,z,0,-.1)",P)
        for t in L:
            pg.evaluate("t=>give(t,t==='key'?{n:101}:t==='tray'?{food:{egg:2,coffee:2},f:[],items:['egg','coffee']}:t==='suitcase'?{room:0,c:1}:{})",t);shot(f'{"b" if b else "n"}{n}_{t}')
    tl.run(f,n,base=b,w=760,h=460);tl.sheet(f'h{n}.png',[f'{"b" if b else "n"}{n}_{t}' for t in L],4,.75)

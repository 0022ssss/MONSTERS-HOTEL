"""取る→持つ→置く、押す、引く の連続写真"""
import sys;sys.path.insert(0,'/home/claude/q');import tl
n=sys.argv[1];names=[]
def f(pg,shot):
    P={'1':(-9.7,-1),'2':(0,-1),'3':(0,-2),'4':(0,-3)}[n]
    pg.evaluate("([x,z])=>put(x,.35,z,0,-.1)",P)
    def seq(tag,js,ts):
        pg.evaluate(js);last=0
        for t in ts:
            pg.evaluate("s=>{for(let i=0;i<s;i++)__test.step(.01667)}",t-last);last=t;k=f'q{n}_{tag}_{t}';shot(k);names.append(k)
    for ty in sys.argv[2].split(','):
        # 目の前の床に置いてから取る
        pg.evaluate("""t=>{window.__ty=t;const T=__test,S=T.S;for(const k of['held','held2'])if(T.ME[k]){delete S.items[T.ME[k]];T.ME[k]=null}adv(.6);const p=T.pl,id='zt_'+t;S.items[id]={id,t,x:p.x+.12,y:p.y+1.0,z:p.z-.75,r:.4,at:null,room:null,d:t==='key'?{n:Object.values(S.items).find(q=>q.t==='key').d.n}:t==='suitcase'?{room:0,c:1}:{}};if(/suitcase|pillow|bag/.test(t))S.items[id].y=p.y;adv(.3);look(p.x+.12,S.items[id].y+.05,p.z-.75)}""",ty)
        seq(ty+'P',"t=>{const S=__test.S;const id='zt_'+window.__ty;__test.perform('item:'+id)}",[1,6,10,16,24,40])
        pg.evaluate("()=>{const p=__test.pl;look(p.x-.15,p.y+.6,p.z-1);adv(.4)}")
        seq(ty+'D',"()=>{const T=__test,p=T.pl;T.vm.reach=1;T.dropHere()}",[1,5,9,13,18,30])
    print(pg.evaluate("()=>__test.renderer.info.memory.geometries"))
tl.run(f,n,w=700,h=430);tl.sheet(f'q1_{n}.png',names,6,.45)

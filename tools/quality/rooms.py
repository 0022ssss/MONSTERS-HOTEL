import sys,json;sys.path.insert(0,'/home/claude/q');import tl
OLD=None
def old(pg,shot):
    global OLD
    pg.evaluate("()=>{__test.addBot?.();__test.ff(60);__test.S.rooms[2].st='dirty';__test.saveGame()}")
    OLD=pg.evaluate("()=>localStorage.getItem('mh_resort_save_v1')");print('旧セーブ',len(OLD),pg.evaluate("()=>[__test.S.rooms.length,Object.keys(__test.S.items).filter(k=>/^key/.test(k)).length]"))
def new(pg,shot):
    r=pg.evaluate(r"""()=>{const t=__test,S=t.S,o={rooms:S.rooms.length,keys:Object.keys(S.items).filter(k=>/^key/.test(k)).length,bad:[]};
     o.t=S.rooms.map((r,i)=>t.RNO(i));const F=[[-5,.3,-3.5]];
     for(let i=0;i<S.rooms.length;i++){for(const [n,v,z] of[['内',4.45,-12.1],['廊下',4.35,-9.7],['荷物',(t.ROOMS_[i].F===t.F3?6.15:5),-12.05]]){for(const st of[true,false]){const p=t.findPath(-3.8,-2.3,.3,t.RXL(i,v),z,t.RY(i),st);if(!p)o.bad.push([t.RNO(i),n,st])}}}
     const ks=[...new Set(t.IA.map(a=>a.k))].filter(k=>/:(8|9|10)$/.test(k)&&!/^(stock|pan|cs|top|table|bmp)/.test(k)),ko=k=>k.replace(/:(8|9|10)$/,(m,a)=>':'+(a==='10'?4:0));
     o.ia=ks.length;const base=new Set(t.IA.map(a=>a.k));o.miss=[...base].filter(k=>/^[a-z]+:0$/.test(k)).map(k=>k.split(':')[0]).filter(k=>!base.has(k+':8')&&['bed','tv','sw','grime','junk','towel','bath','win','ac','rst','lug','heat','tub','minib','bin','phone'].includes(k));
     for(const k of ks){const p=t.standOf(k);if(!p){o.bad.push([k,'nostand']);continue}const q=t.findPath(-3.8,-2.3,.3,p[0],p[1],p[2],true);if(!q)o.bad.push([k,'nopath',p])}
     o.gd=t.GD.filter(d=>/^[rbv](8|9|10)$/.test(d.k)).length;o.allk=[...new Set(ks.map(k=>k.split(':')[0]))];
     o.at=S.rooms.map((r,i)=>t.roomAt(t.RXL(i,5),-13,t.RY(i)));return o}""");print(json.dumps(r,ensure_ascii=False))
def load(pg,shot):
    print('旧→新',pg.evaluate(r"""(s)=>{const t=__test;return 0}""",''))
if __name__=='__main__':
    d=tl.DIR;tl.DIR='/tmp/base/dist/';tl.run(old,'4',nb=1);tl.DIR=d
    open('/tmp/old4.json','w').write(OLD);tl.run(new,'4',nb=0)

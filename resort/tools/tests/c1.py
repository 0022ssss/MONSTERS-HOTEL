from tl import *
import sys
KS=sys.argv[1:] or ['steak','stew','fondue','pizza','bpot','crois','waffle','choco','latte','pie','toast','egg','cake','burger','fries','salad','sand','ice','coffee','juice','bacon','saus']
def f(pg,shot):
    pg.evaluate("()=>{const t=__test;t.addBot(0);t.PLAN.ev.length=0;t.S.h=18.3;const g=t.newGuest({ty:'tour',name:'テスト',foot:1,lug:0,per:'mild',dinner:0});g.room=4;t.S.rooms[4].guest=g.id;t.S.rooms[4].st='occupied';g.key=1;window.G=g;const p=t.POINTS.seats.find(p=>p.id==='Dining_4_1_1');window.P=p}")
    for k in KS:
        r=pg.evaluate("""k=>{const t=__test,S=t.S,g=G;S.h=19;S.tks=[];for(const i of Object.values(S.items))if(i.t==='tray'&&i.at!=='home'){i.by=null;Object.assign(i,{d:{},at:null});}for(const a of t.actors){a.held=a.held2=null}
          Object.assign(g,{ph:'meal',seat:P.id,x:P.x,y:P.y,z:P.z,an:'sit',hid:0,panic:0,fear:0,order:k==='fondue'?['fondue','dips']:[k],osp:{steak:2,pizza:1,bpot:2},ask:0,oT:0,got:null,tb:[P.x,1.06,P.z+.5,0],req:null});g.co=(function*(){while(true)yield})();
          let n=0;while(!g.got&&n<1600){for(let i=0;i<1;i++){t.ff(.1)}n++;S.h=19}const it=S.items[g.trayId];const res={k,sec:+(n*.1).toFixed(0),got:g.got&&JSON.stringify(g.got),sp:it&&JSON.stringify(it.d.sp||0),mq:g.mqs,bad:g.mbad,cs:S.cook.cs.map((c,i)=>c&&t.CSN[i]+c.k+(c.n??'')).filter(Boolean).join()};if(!g.got)res.b=[t.actors[1].task,t.actors[1].held&&S.items[t.actors[1].held]?.t,t.actors[1].x.toFixed(1),t.actors[1].z.toFixed(1)].join();if(it){delete S.items[g.trayId];t.S.items[g.trayId]=it;it.d={};it.at=null;it.x=-19.13;it.z=-14.88;it.y=.8;it.by=null}g.order=null;g.got=null;return res}""",k)
        print(r)
run(f)

from tl import *
def f(pg,shot):
    # player-side: set scene with tickets and trays
    pg.evaluate("""()=>{const t=__test,S=t.S;t.PLAN.ev.length=0;S.h=19;const mk=(seat,order,osp,room,rs)=>{const g=t.newGuest({ty:'tour',name:'客'+room,foot:1,lug:0,per:'mild',dinner:0});g.room=room;S.rooms[room].guest=g.id;S.rooms[room].st='occupied';const p=t.POINTS.seats.find(p=>p.id===seat)||{x:0,y:.3,z:-10,yaw:0};Object.assign(g,{ph:rs?'stay':'meal',seat,x:p.x,y:p.y,z:p.z,yaw:p.yaw,an:'sit',hid:0,order,osp,ask:0,oT:0,inr:rs?1:0,req:rs?{k:'rs',t:0}:null});g.co=(function*(){while(true)yield})();return g};
     const a=mk('Dining_4_1_1',['steak','bpot','latte'],{steak:1,bpot:1},4),b=mk('Dining_Window_1_1',['fondue','dips','choco'],{},1),c=mk('x',['pizza','pie'],{pizza:2},3,1),d=mk('Dining_Long_1',['stew','salad','juice'],{},5);t.ff(1);
     const put=(n,food,sp)=>{const it=S.items['tray'+n];Object.assign(it,{x:t.PASS.x,y:t.PASS.y+.002,z:t.PASS.z-(n-1.5)*t.PASS.gap,r:Math.PI/2,at:'pass:'+n,d:{food,sp,tk:0}})};
     put(0,{steak:3,bpot:3,latte:3},{steak:{dn:1},bpot:{v:1}});put(1,{fondue:3,choco:3},{});put(2,{pizza:3},{pizza:{v:2,cut:1}});t.ff(1);
     S.cook.cs[0]={k:'steak',t:3,f:null};S.cook.cs[1]={k:'steak',t:7,f:4.6};S.cook.cs[2]={k:'steak',t:14,f:4.6};S.cook.cs[3]={k:'fries',t:8};S.cook.cs[5]={k:'waffle',t:6};S.cook.cs[6]={k:'pizza',t:7,v:1};S.cook.cs[7]={k:'pizza',t:9,v:0};S.cook.cs[8]={k:'pie',t:17,n:4,q:2};S.cook.cs[9]={k:'crois',t:9,n:4,q:null};S.cook.cs[10]={k:'latte',t:5};S.cook.cs[11]={k:'choco',t:6,m:1};S.cook.cs[12]={k:'fondue',t:6,c:1,m:1,sr:0,bq:0};S.cook.cs[13]={k:'stew',t:30,b:1,r:1,n:4};S.pz={k:'pizza',v:2}}""")
    S="()=>{see(%s)}"
    pg.evaluate(S%"-20.35,.3,-15.4,-1.57,-.22");shot('e1')
    pg.evaluate(S%"-19.95,.3,-14.3,-1.9,-.5");shot('e2')
    pg.evaluate(S%"-22.0,.3,-23.3,.35,-.6");shot('e3')
    pg.evaluate(S%"-21.4,.3,-23.2,-.3,-.45");shot('e4')
    pg.evaluate(S%"-24.4,.3,-22.9,.35,-.4");shot('e5')
    pg.evaluate(S%"-24.4,.3,-18.8,1.57,-.35");shot('e6')
    pg.evaluate(S%"-22.6,.3,-17.2,.0,-.55");shot('e7')
    pg.evaluate(S%"-22.3,.3,-20.8,.1,-.7");shot('e8')
    pg.evaluate(S%"-16.6,.3,-15.4,1.57,-.1");shot('e9')
    pg.evaluate(S%"-24.1,.3,-12.6,1.57,-.45");shot('e10')
    sheet('e.jpg',['e%d'%i for i in range(1,11)],2,.95)
run(f)

from tl import *
def f(pg,shot):
    pg.evaluate("""()=>{const t=__test,S=t.S;t.PLAN.ev.length=0;t.tutSeen.start=1;S.fac.ski=S.fac.spa=S.fac.lounge=1;S.h=16.2;S.spa.on='rose';
     window.G=[];for(let i=0;i<8;i++){const g=t.newGuest({ty:i%2?'vac':'tour'});G.push(g);g.room=i;S.rooms[i].guest=g.id;g.ph='stay';g.hid=0;g.sw=0;g.x=13;g.y=.3;g.z=-36;g.inr=0;g.key=1;delete S.cars[g.id]}
     window.wrap=(g,gen)=>{g.co=(function*(){yield* gen;g.done_=1;while(1)yield})()}}""")
    N=[]
    def sh(n,c,s=0):
        pg.evaluate("([c,s])=>{if(s)__test.ff(s);see(...c)}",[c,s]);shot(n);N.append(n)
    pg.evaluate("()=>{wrap(G[0],__test.skiTrip(G[0]));wrap(G[1],__test.skiTrip(G[1]))}")
    sh('a0',(13.6,.3,-40.6,3.1,-.1),9)
    r=pg.evaluate("""()=>{const t=__test,o=[];for(const g of [G[0],G[1]]){for(let k=0;k<60&&!g.rent;k++)t.ff(.5);if(!g.rent){o.push('norent');continue}g.rent={...g.rent,k:g===G[0]?'ski':'board',b:1,h:1,g:0,st:1};Object.assign(t.pl,{x:13.4,y:.3,z:-40.4,ground:true});const M=t.ME;t.step(.05);const A=(k)=>{const s=t.standOf(k);Object.assign(t.pl,{x:s[0],y:s[2],z:s[1]});t.step(.05);const p=t.promptOf(M,k);const r=t.doAct(M,k,3.6);o.push(k+':'+(p&&(p.e||p.why))+':'+r)};A('skr:'+g.rent.k+g.rent.s);A('skb:'+g.rent.s);A('skh');A('guest:'+g.id)}return o}""");print(r)
    sh('a1',(10.5,.3,-38.7,.9,-.05),5)
    for i in range(400):
        q=pg.evaluate("()=>{__test.ff(.5);return [G[0].an,G[1].an,G[0].x,G[0].y,G[0].z,G[0].done_]}")
        if q[0]=='chair' and 'a3' not in N and q[3]>8: 
            sh('a3',(q[2]+4,0,q[4]+4,0,0));pg.evaluate("p=>fly(p[0]+3.2,p[1]+1,p[2]+4.2,p[0],p[1]+1,p[2])",q[2:5]);shot('a3')
        if q[0]=='ski' and 'a4' not in N and -100<q[4]<-70: pg.evaluate("p=>fly(p[0]+2,p[1]+1.6,p[2]+5,p[0],p[1]+1,p[2])",q[2:5]);shot('a4');N.append('a4')
        if q[1]=='board' and 'a5' not in N:
            z=pg.evaluate("()=>[G[1].x,G[1].y,G[1].z]")
            if -100<z[2]<-70: pg.evaluate("p=>fly(p[0]+2,p[1]+1.6,p[2]+5,p[0],p[1]+1,p[2])",z);shot('a5');N.append('a5')
        if q[4]<-46 and q[0]=='stand' and 'a2' not in N: pg.evaluate("p=>fly(p[0]+3,p[1]+1.6,p[2]+3,p[0],p[1]+1,p[2])",q[2:5]);shot('a2');N.append('a2')
        if q[5]: break
    print(i,q,pg.evaluate("()=>JSON.stringify(__test.S.ski)"))
    pg.evaluate("()=>{const t=__test;t.setFree(false);const L=['out','out','jac','sauna','cold','pool'];L.forEach((k,i)=>{const g=G[i+2>7?i-4:i+2];Object.assign(g,{x:48,y:.3,z:-13.6,sw:1,an:'stand'});g.done_=0;wrap(g,t.bathe(g,k))})}")
    pg.evaluate("()=>__test.ff(17)")
    sh('b0',(52.6,.3,-23.2,-1.2,-.25));sh('b1',(49.6,.3,-15.6,.75,-.3));sh('b2',(50.9,.3,-14.2,-1.2,-.05));sh('b3',(46.3,.3,-14.0,1.2,-.15))
    print(pg.evaluate("()=>G.map(g=>[g.an,g.spk,g.x.toFixed(1),g.y.toFixed(1),g.z.toFixed(1)].join())"))
    pg.evaluate("()=>{const t=__test;G.slice(2,5).forEach(g=>{Object.assign(g,{x:0,y:11.52,z:-12,sw:0,an:'stand',spk:0,inw:0,done_:0});wrap(g,t.lounge(g))})}");sh('b4',(0,11.52,-11.5,0,-.1),14)
    pg.evaluate("()=>{const t=__test;G[5].sw=3;Object.assign(G[5],{x:.6,y:.14,z:4.6,an:'case',carry:1,spk:0,inw:0,yaw:0});wrap(G[5],(function*(){})());t.snowAdd(1,3)}");sh('b5',(0,.14,8.6,0,-.1),1)
    sheet('v3.jpg',['a0','a1','a2','a3','a4','a5','b0','b1','b2','b3','b4','b5'],3,.62)
run(f)

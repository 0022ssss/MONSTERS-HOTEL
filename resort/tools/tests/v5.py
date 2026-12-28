from tl import *
def f(pg,shot):
    E=lambda s,*a:pg.evaluate(s,*a)
    # 実際のキー操作で、入口→フロントの内側、入口→階段→2階
    print(E("""()=>{const t=__test,K=t.keys,o=[];t.PLAN.ev.length=0;for(const k of['start','shop','om'])t.tutSeen[k]=1;const go=(yaw,s)=>{t.pl.yaw=yaw;K.KeyW=true;for(let i=0;i<s/.05;i++)t.step(.05);K.KeyW=false;t.step(.05);o.push([t.pl.x.toFixed(1),t.pl.y.toFixed(1),t.pl.z.toFixed(1)].join())};
      Object.assign(t.pl,{x:0,y:.3,z:-4.7,vx:0,vz:0});go(Math.PI/2,2.8);go(Math.PI,1);o.push('|');Object.assign(t.pl,{x:0,y:.3,z:-2.5});go(0,1.35);go(Math.PI/2,2.05);go(0,2.2);go(Math.PI/2,.8);o.push('|');Object.assign(t.pl,{x:0,y:.3,z:-2.5});go(0,1.35);go(-Math.PI/2,2.05);go(0,2.2);go(-Math.PI/2,.8);return o.join(' ')}"""))
    n=[]
    def s(k): shot(k);n.append(k)
    E("()=>{const t=__test,S=t.S;S.h=21;S.day=6;t.setHour(21);for(const k in t.GH)S.dex[k]=k!=='lift'?1:0;S.dxn={frost:[3,2],chef:[1,1]};t.addBot(0);t.addBot(1);t.roleSet('b0','clean');t.roleSet('no','cook');adv(1)}")
    E("()=>{__test.actors.filter(a=>a.kind==='bot').forEach(b=>{b.cool=999;b.w.x=14;b.w.z=-15})}")
    E("()=>{const t=__test;t.spawnGhost('frost',4,{});t.S.rooms[4].frz=.8;t.S.rooms[4].lit=1;see(t.RXL(4,5.2),7.78,-11.7,.25,0);t.take(t.ME,t.S.items.heater1);t.setMouse(true);const g=Object.values(t.S.ghosts)[0];g.x=t.RXL(4,4);g.z=-15;adv(1.2)}");s('v0')
    E("()=>{const t=__test;t.setMouse(false);for(const id in t.S.ghosts)delete t.S.ghosts[id];const g=t.spawnGhost('mirr',0,{});adv(.3);see(g.x,4.04,g.z-1.5,Math.PI,0);adv(.4)}");s('v1')
    E("()=>{const t=__test;for(const id in t.S.ghosts)delete t.S.ghosts[id];const o=t.mkOmen('snowm',-1);o.i=2;o.x=-5.6;o.z=11.4;see(-2,.1,6.5,2.5,.02);adv(.4)}");s('v2')
    E("()=>{const t=__test,S=t.S;S.omens.length=0;t.placeTool(t.ME,t.heldOf(t.ME)||S.items.heater1);t.ME.held=null;t.take(t.ME,S.items.trap0);see(0,.3,-6.4,0,-.25);adv(.3)}");s('v3')
    E("()=>{const t=__test,S=t.S,m=t.ME;t.placeTool(m,S.items.trap0);const r=S.items.radio0;Object.assign(r,{x:.9,y:.3,z:-7.6,at:null});r.d={on:12};const g=t.spawnGhost('howl',-1,{ox:-3.5,oz:-9.5,oy:1.5});adv(1.6)}");s('v4')
    E("()=>{adv(4.5)}");print(E("()=>Object.values(__test.S.ghosts).map(g=>g.k+g.cs+g.hp.toFixed(1))"));s('v5')
    E("()=>{const t=__test,S=t.S;for(const id in S.ghosts)delete S.ghosts[id];const g=t.spawnGhost('snowm',-1,{ox:0,oz:-12});t.collapse(g);const c=t.itemsOf('core')[0];t.take(t.ME,c);see(0,.3,-14.2,0,-.05);adv(.6)}");print(E("()=>[__test.tgt,JSON.stringify(__test.promptOf(__test.ME,'hearth'))]"));s('v6')
    E("()=>{const t=__test;t.doAct(t.ME,'hearth');adv(.5)}");s('v7')
    E("()=>{const t=__test;for(const id in t.S.ghosts)delete t.S.ghosts[id];t.shopOpen_();document.querySelector('[data-s=dex]').click();document.querySelector('#shopL').scrollTop=0}");s('v8')
    E("()=>{const L=document.querySelector('#shopL');L.scrollTop=9999}");s('v9')
    E("()=>document.querySelector('[data-s=role]').click()");s('v10')
    E("()=>{document.querySelector('#shopL').scrollTop=9999}");s('v11')
    sheet('v.jpg',n,3,.62)
run(f)

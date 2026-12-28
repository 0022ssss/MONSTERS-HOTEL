import time
from tl import *
def f(pg,shot):
    pg.evaluate("()=>{const t=__test;t.PLAN.ev.length=0;t.renderer.info.autoReset=false;t.S.fac.ski=t.S.fac.spa=1}")
    print(pg.evaluate("()=>{const t=__test,o=[];for(const [n,...c] of [['lobby',0,.3,-3,0,0],['lodge',10,.3,-35,-1.2,0],['pool',46,.3,-13,.3,0],['onsen',52.6,.3,-23,-1.5,-.1],['spa',40,.3,-8,-2,0],['boiler',-4,-5.42,-14,-1,0],['back',23.6,.3,-19,0,0],['front',0,.14,6,3.14,0]]){see(...c);const i=t.renderer.info;t.draw();t.draw();t.draw();i.reset();t.draw();o.push(n+' '+i.render.calls+' '+(i.render.triangles/1000|0)+'k')}return o}"))
    print(pg.evaluate("()=>{const t=__test,S=t.S;S.fire=.33;S.boil.f=.44;S.fac.lounge=1;S.evN={d:2,e:['skic']};S.spa.tow=5;S.money=777;const a=JSON.stringify([S.fac,S.fire,S.boil.f,S.evN,S.spa.tow]);t.saveGame();S.fire=1;S.fac={};S.boil.f=1;S.evN=null;S.spa.tow=1;t.applySave(t.loadGame());const b=JSON.stringify([S.fac,S.fire,S.boil.f,S.evN,S.spa.tow]);t.planDay();return [a===b,a,b,S.evts]}"))
    import json
    T=pg.evaluate("()=>{const t=__test;const a=performance.now();for(let i=0;i<400;i++){t.ff(.05)}return (performance.now()-a)/400}");print('sim ms/step',round(T,3))
for q in ('mid',):
    print(q);t=time.time();run(f,q=q);print(round(time.time()-t),'s')

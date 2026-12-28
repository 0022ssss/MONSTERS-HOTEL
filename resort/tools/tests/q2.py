from tl import *
def f(pg,shot):
    for x in pg.evaluate("""()=>{const t=__test,S=t.S,o=[];t.PLAN.ev.length=0;S.fac.ski=S.fac.spa=1;S.fire=.1;S.boil.f=.1;t.snowAdd(1,2);S.spa.b.out.s=36;S.spa.sf=.1;S.spa.dirt.push({i:9,k:'scum',x:49.2,y:.3,z:-14.6,p:1},{i:8,k:'leaf',x:58,y:.17,z:-25,p:1});S.spa.tow=1;S.spa.used=7;S.spa.kind='yuzu';t.spawnItem('bathadd',41.55,1.38,-6,{k:'yuzu'});S.ski.ret=[{k:'ski',s:0,b:1,w:1}];
      for(const e of ['leak','freeze','press']){S.boil.err=e;for(const q of t.taskList()){if(e!=='leak'&&q.k!=='boil')continue;const g=t.guideOf(q,t.ME);o.push(q.tag+'|'+q.txt+' → '+g.title+' : '+g.st.join(' / ')+' ['+g.cur+'] '+(g.to||[]).map(v=>+v.toFixed(1)))}}return o}"""):print(x)
run(f,q='low')

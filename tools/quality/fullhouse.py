import sys,json;sys.path.insert(0,'/home/claude/q');import tl
s=open('/tmp/old4.json').read()
def f(pg,shot):
    print('旧セーブの続き',pg.evaluate("""()=>{const t=__test,S=t.S;t.ff(20);const k=Object.values(S.items).filter(i=>i.t==='key');return{rooms:S.rooms.length,ready:S.rooms.map(r=>r.st),keys:k.length,home:k.filter(i=>i.at==='home').length,pos:k.slice(-3).map(i=>[i.id,i.x,i.y,i.z,i.at]),h:S.h,g:Object.keys(S.guests).length,stock:[S.stock.towel2,S.stock.robe]}}"""))
tl.run(f,'4',extra="window.__beg={cont:true};window.__plan=1;localStorage.setItem('mh_resort_save_v1',%s);"%json.dumps(s))
def g(pg,shot):
    r=pg.evaluate("""()=>{const t=__test,S=t.S,o={err:[],days:[],stuck:{}};const last={};S.day=6;for(const k in S.rate)S.rate[k]=4.8;S.fac.spa=S.fac.ski=S.fac.lounge=S.fac.lunch=1;S.evN={d:6,e:['full']};let mxg=0,use={};t.planDay();o.n=S.nG;
     let d0=S.day;for(let s=0;s<2900;s++){try{for(let i=0;i<20;i++)t.step(.05)}catch(e){o.err.push(String(e.stack).slice(0,400));if(o.err.length>2)break}
      const gs=Object.values(S.guests);mxg=Math.max(mxg,gs.length);S.rooms.forEach((r,i)=>{if(r.guest&&!use[r.guest+i]){use[r.guest+i]=1;use['#'+t.RNO(i)]=(use['#'+t.RNO(i)]||0)+1}});
      for(const a of [...gs,...t.actors.filter(a=>a.kind==='bot')]){const w=a.w||a,x=w.x,z=w.z;if(![x,z].every(isFinite))o.err.push('NaN');}
      if(s%20===0)for(const g of gs){const k=g.id,p=last[k];if(p&&p.ph===g.ph&&/toroom|leave|out/.test(g.ph)&&Math.hypot(p.x-g.x,p.z-g.z)<.05&&!g.hid){p.n++;if(p.n===4)o.stuck[g.ph+' '+(g.room>=0?t.RNO(g.room):'-')+' '+[g.x,g.y,g.z].map(v=>v.toFixed(1))]=1}else last[k]={ph:g.ph,x:g.x,z:g.z,n:0}}
      if(S.day!==d0){o.days.push({d:d0,n:S.nG,fled:S.sum?.fled,g:S.sum?.guests,star:t.S.sum?.st,money:Math.round(S.money),mxg});d0=S.day;mxg=0;if(o.days.length>1)break}}
     o.use=Object.fromEntries(Object.entries(use).filter(([k])=>k[0]==='#'));o.stock=Object.fromEntries(['towel','towel2','towel3','sheet','sheet2','sheet3','bag','robe','amen','mug'].map(k=>[k,S.stock[k]]));o.sum=S.sum&&Object.keys(S.sum);o.mem=t.renderer.info.memory;return o}""");print(json.dumps(r,ensure_ascii=False))
tl.run(g,'4',q='low',w=320,h=200,nb=5,extra='window.__plan=1;')

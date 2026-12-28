from tl import *
def f(pg,shot):
    r=pg.evaluate("""()=>{const t=__test,S=t.S,out=[],ok=[];t.PLAN.ev.length=0;const V=new t.THREE.Vector3();
     const items={beef:'cs:0',potato:'cs:3',batter:'cs:5',rpizza:'cs:6',crois:'cs:8',mugE:['cs:10','cs:11','coffee:0'],fpot:'cs:12',cbeef:'cs:13',dough:'pz',veg:'chop',bpot:['top:0','top:1','top:2'],waffle:'top:3',tray:['pass:0','pass:1','pass:2','pass:3'],egg:'pan:0',bread:'toaster',key:'board',lost:'lostbox',mugE_:'sink'};
     const chk=(k,held)=>{S.doors.fridge=S.doors.freezer=1;const p=t.standOf(k);if(!p){out.push(k+' nostand');return}for(const i in S.items)if(S.items[i].by){S.items[i].by=null}t.ME.held=null;if(held){const it=t.spawnItem(held,0,0,0,held==='key'?{n:201}:{});it.by=t.ME.id;t.ME.held=it.id}
       const e=t.IA.find(q=>q.k===k);if(!e){out.push(k+' noIA');return}const o=Array.isArray(e.o)?e.o[0]:e.o;let c;const b=new t.THREE.Box3().setFromObject(o);c=b.getCenter(V).toArray();Object.assign(t.pl,{x:p[0],z:p[1],y:p[2],vx:0,vz:0,vy:0,ground:true});
       const pts=[c,o.getWorldPosition(new t.THREE.Vector3()).toArray()];let got=null;for(const q of pts){const dx=q[0]-p[0],dy=q[1]-(p[2]+1.62),dz=q[2]-p[1];t.pl.yaw=Math.atan2(-dx,-dz);t.pl.pitch=Math.atan2(dy,Math.hypot(dx,dz));t.pl.cy=null;t.step(.02);t.step(.02);got=t.findTarget();if(got===k)break}
       if(got!==k)out.push(k+(held?'+'+held:'')+' -> '+got+' prompt:'+JSON.stringify(t.promptOf(t.ME,k)));else ok.push(k);if(t.ME.held){delete S.items[t.ME.held];t.ME.held=null}};
     for(const k in items)for(const a of [].concat(items[k]))chk(a,k.replace('_',''));
     for(const k of ['phone','pc','ledger','cctv','reco','fridge','freezer','stock:beef','stock:cheese','stock:milk','stock:egg','stock:juice','stock:veg','stock:fruit','stock:potato','stock:dough','stock:crois','ice','stock:roots','stock:poti','stock:mush','stock:apple','stock:salami','stock:fpot','stock:batter','stock:bread','stock:mug','top:4','item:tray0','item:tray7','item:platter0','item:mop0','item:mop3','item:vacuum0','item:toolbox0','item:toolbox1','item:detector0','item:device1','item:glight0','item:salt0','item:seal0','item:key201','item:key304','stock:towel','stock:sheet','stock:pillow','stock:towel2','stock:sheet2','stock:pillow2','stock:towel3','stock:sheet3','stock:pillow3','stock:bag','stock:bulb','stock:robe','stock:amen','cart:0','cart:1','cart:2','washer:0','washer:3','lever','breaker','buf:coffee','buf:egg','buf:juice',...[0,1,2,3,4,5,6,7].flatMap(i=>['door:r'+i,'tv:'+i,'sw:'+i,'rack:'+i,'bulb:'+i,'ac:'+i,'noise:'+i,'bed:'+i,'rst:'+i])]){
       const i=+k.split(':')[1];if(/^rack/.test(k))S.rooms[i].tw=0;if(/^bulb/.test(k))S.rooms[i].bulb=false;if(/^ac:/.test(k))S.rooms[i].ac=1;if(/^bed/.test(k)){S.rooms[i].sheet='dirty'}if(k==='phone')S.phone={no:201,msg:'x'};if(k==='breaker')S.power=false;if(k==='lever'){S.power=true;}
       if(/^door:r|^sw:/.test(k)){const e=t.IA.find(q=>q.k===k);const o=[].concat(e.o)[0];const w=o.getWorldPosition(new t.THREE.Vector3());ok.push(k);continue}
       if(/^noise|^rst/.test(k)){const p=t.standOf(k);if(!p)out.push(k+' nostand');continue}
       chk(k,/^rack/.test(k)?'towel':/^bulb/.test(k)?'bulb':null)}
     return [out,ok.length]}""")
    print('\n'.join(r[0]),r[1])
run(f)

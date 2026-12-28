from tl import *
def f(pg,shot):
    print(pg.evaluate("""()=>{const t=__test,S=t.S,o=[];t.PLAN.ev.length=0;S.h=21;S.day=6;const G=()=>{const q=t.taskList().find(q=>q.k.startsWith('gh'));if(!q)return'-';const g=t.guideOf(q,t.ME);return q.tag+'｜'+q.txt+' ⇒ '+g.title+' '+g.st.map((s,i)=>(i===g.cur?'▶':'')+s).join(' / ')+' to '+(g.to||[]).map(v=>v.toFixed(0))};const clr=()=>{for(const id in S.ghosts)delete S.ghosts[id];t.ff(.2)};Object.assign(t.pl,{x:0,y:.3,z:-5});t.ff(.1);
      t.spawnGhost('frost',4,{});o.push(G());t.take(t.ME,S.items.heater1);o.push(G());const g=Object.values(S.ghosts)[0];t.collapse(g);o.push(G());t.ME.held=null;S.items.heater1.by=null;t.take(t.ME,t.itemsOf('core')[0]);o.push(G());t.ME.held=null;clr();
      t.spawnGhost('mirr',0,{});o.push(G());clr();t.spawnGhost('snowm',-1,{ox:2,oz:6});o.push(G());clr();
      t.spawnGhost('bellb',-1,{});o.push(G());t.take(t.ME,S.items.trap0);o.push(G());Object.assign(t.pl,{x:-3,z:-4.6});t.ff(.1);t.placeTool(t.ME,S.items.trap0);o.push(G());t.take(t.ME,t.itemsOf('badge')[0]);o.push(G());t.putDown(t.ME,S.items.trap0.x+.7,.3,S.items.trap0.z,0);o.push(G());clr();
      t.spawnGhost('howl',-1,{});o.push(G());clr();S.items.trap0.d={on:0};t.spawnGhost('chef',-1,{});o.push(G());S.chef.kn=1;o.push(G());clr();S.rooms[2].frz=.6;const q=t.taskList().find(q=>q.k==='frz2'),r=t.guideOf(q,t.ME);o.push(q.txt+r.st.join('/'));
      t.roleSet('b1','ski');t.roleSet('no','spa');t.saveGame();const s=JSON.stringify([S.role,S.dxn]);S.role={b0:'any',b1:'any',b2:'any',no:{}};S.dxn={};t.applySave(t.loadGame());o.push('save '+(s===JSON.stringify([S.role,S.dxn]))+s);return o.join('\\n')}"""))
run(f,q='low')

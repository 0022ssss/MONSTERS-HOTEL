import sys,json;sys.path.insert(0,'/home/claude/q');import tl
for n in '34':
    def f(pg,shot):
        print(n,pg.evaluate("()=>{adv(1);document.querySelector('#pause').hidden=false;return [document.querySelector('#plT').textContent,document.querySelector('#plL').textContent]}"))
        pg.evaluate("()=>new Promise(r=>setTimeout(r,60))");shot('p'+n);pg.evaluate("()=>{document.querySelector('#pause').hidden=true}")
        if n in '34':
            print(pg.evaluate("""(n)=>{const t=__test,S=t.S;document.querySelectorAll('.hud').forEach(e=>e.style.visibility='');const q=n==='4'?[-24.3,.3,-6.3]:[-23.3,.3,-8.2];for(let i=0;i<2;i++){S.items['zc'+i]={id:'zc'+i,t:'crate',x:q[0]+i*.6,y:q[1],z:q[2],r:0,by:null,at:null,room:null,d:{k:i}}}adv(1);const tk=t.taskList().find(k=>k.k==='crate');const a=t.guideOf(tk,t.ME);const p=t.standOf('item:zc0');put(p[0],p[2],p[1],0);look(q[0],.4,q[2]);const pr=t.tgt[1];const r=t.doAct(t.ME,'item:zc0');adv(1);const b=t.guideOf(tk,t.ME);const path=t.findPath(t.pl.x,t.pl.z,t.pl.y,...b.to);return{a:a.st[a.cur],pr,held:S.items[t.ME.held]?.t,b:b.st[b.cur],path:path?.length,nav:document.querySelector('#nav').innerText,cur:document.querySelector('#navL .c')?.textContent}}""",n))
            pg.evaluate("()=>{const t=__test;look(-20,1.6,-16);adv(1)}");shot('c'+n)
            print(pg.evaluate("""()=>{const t=__test,S=t.S,s=t.standOf('fridge'),m=t.scene.getObjectByName('FX_CrateMark').position;put(s[0],s[2],s[1],0);look(m.x,1.3,m.z);const p=JSON.stringify(t.tgt),pp=t.promptOf(t.ME,'fridge');t.doAct(t.ME,'fridge');adv(1);return[p,pp,t.ME.held,Object.values(S.items).filter(i=>i.t==='crate').length,t.scene.getObjectByName('FX_CrateMark').visible]}"""))
            pg.evaluate("()=>{const t=__test;t.S.items.zc1.by=null;const M=t.ME;M.held='zc1';t.S.items.zc1.by=M.id;const m=t.scene.getObjectByName('FX_CrateMark').position;adv(1);const s=t.standOf('fridge');put(s[0]+1.6,s[2],s[1]+.8,0);look(m.x,1.7,m.z);window.__fz=[t.promptOf(M,'freezer')];t.doAct(M,'freezer');adv(.5);window.__fz.push(M.held)}");print(pg.evaluate('window.__fz'));shot('d'+n)
    tl.run(f,n,w=1000,h=620,nb=1)
tl.sheet('F.png',['p1','p4','c3','c4','d3','d4'],2,.75)

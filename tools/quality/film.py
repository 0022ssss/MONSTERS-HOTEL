import sys,os,shutil,subprocess;sys.path.insert(0,'/home/claude/q');import tl
D='/home/claude/q/film/';shutil.rmtree(D,ignore_errors=True);os.makedirs(D);N=[0]
FR="""()=>{const t=__test;window.front=(nm,dist,ty,dx=0)=>{const o=typeof nm==='string'?t.scene.getObjectByName(nm):nm,V=t.THREE.Vector3;t.scene.updateMatrixWorld(true);const p=o.getWorldPosition(new V()),q=new V(0,0,1).transformDirection(o.matrixWorld);Object.assign(t.pl,{x:p.x+q.x*dist+q.z*dx,z:p.z+q.z*dist-q.x*dx,vx:0,vz:0,cy:null});adv(.3);look(p.x,p.y+ty,p.z);adv(.5)}}"""
def go(n,scs):
    def f(pg,shot):
        pg.evaluate(FR);pg.evaluate("()=>{document.querySelectorAll('body>*').forEach(e=>{if(e.tagName!=='CANVAS')e.style.visibility='hidden'})}")
        for name,setup,fr,per in scs:
            try:
                pg.evaluate(setup)
                for i in range(fr):
                    pg.evaluate("([i,p])=>{const t=__test;eval(p);t.step(.025);t.step(.025);t.draw()}",[i,per]);pg.screenshot(path=D+'%05d.jpg'%N[0],type='jpeg',quality=88);N[0]+=1
                print(name,N[0],flush=True)
            except Exception as e: print('NG',name,str(e)[:300])
    tl.run(f,n,w=720,h=406)
tug=lambda x,z,k,y:("()=>{const t=__test,p=t.pl;put(%s,.35,%s,0,0);give('device');const g=window.G_=t.spawnGhost('%s',0);Object.assign(g,{x:p.x,y:p.y+1.25,z:p.z-2.7,room:-1,st:'%s',cs:'stun',ct:30,cd:30,hx:p.x,hz:p.z-2.7,hy:p.y+1.25,mark:1})}"%(x,z,k,'fly' if k=='polter' else 'roam'))
aim="const p=t.pl,g=G_;if(g.st!=='bye'){g.cs='stun';g.ct=9;g.cd=9;const c=t.cam.position;p.yaw=Math.atan2(-(g.x-p.x),-(g.z-p.z));p.pitch=Math.atan2(g.y-c.y,Math.hypot(g.x-p.x,g.z-p.z));t.setMouse(i>8)}else if(i%7===0)0"
A=sys.argv[1] if len(sys.argv)>1 else 'all'
go('1',[('鍵を取る',"()=>{const t=__test,S=t.S,k=Object.values(S.items).filter(i=>i.t==='key')[1];put(k.x,.35,k.z+.75*(k.z<-4?1:1),0);look(k.x,k.y,k.z);window.K_=k.id}",34,"if(i===6)t.perform('item:'+K_)"),
 ('引っ張り合い',tug(-9.7,-1.2,'obake',0),86,aim),
 ('電子レンジ',"()=>{const t=__test;t.setMouse(false);give('cmilk',{});t.S.mwv=null;front('Kitchen_Microwave',.72,.12)}",92,"if(i===2)t.perform('mwd:0');if(i===10)t.perform('mwi:0');if(i===20)t.perform('mwd:0');if(i===29)t.perform('mws:0');if(i>42&&i<60){t.step(.1);t.step(.1)}if(i===72)t.perform('mwd:0');if(i===84)t.perform('mwi:0')")])
go('3',[('洗濯機',"()=>{const t=__test;const M=t.ME;if(M.held){delete t.S.items[M.held];M.held=null}t.S.wsh[0]={t:16,s:2,w:3};front('Laundry_Washer_1',1.15,.45)}",52,"if(i>20&&i<36)t.step(.1)"),
 ('コーヒー',"()=>{const t=__test;give('mugE',{});front('Kitchen_CoffeeMachine',.72,.2)}",56,"if(i===4)t.perform('coffee:0')"),
 ('引っ張り合い2',tug(0,-2,'polter',0),80,aim),
 ('トレー',"()=>{const t=__test;t.setMouse(false);put(0,.35,1.5,0,-.12);give('tray',{food:{egg:3,coffee:3,salad:3}});t.pl.pitch=-.12;t.keys.KeyW=true}",44,"t.pl.yaw=Math.sin(i*.09)*.35;t.pl.pitch=-.14")])
go('4',[('冷蔵庫',"()=>{const t=__test;t.keys.KeyW=false;front('Kitchen_Fridge',1.35,1.02);const M=t.ME;if(M.held){delete t.S.items[M.held];M.held=null}}",64,"if(i===4)t.perform('fridge');if(i===24)t.perform('stock:juice');if(i===46){t.perform('fridge')}"),
 ('ステーキ',"()=>{const t=__test,S=t.S;const k=['steak','beef'].find(k=>1);S.cook.pan[0]={t:0,k:'bacon',f:null};window.SK=1;const o=t.IA.find(e=>e.k==='pan:0').o,p=[].concat(o)[0].getWorldPosition(new t.THREE.Vector3()),c=t.standOf('pan:0');put(c[0],.35,c[1],0);look(p.x,p.y,p.z)}",50,"t.step(.1);t.step(.05)")])
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','20','-i',D+'%05d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-vf','scale=720:406:flags=lanczos','/home/claude/q/preview.mp4'.replace('406','406')]);print(os.path.getsize('/home/claude/q/preview.mp4'))

"""4人が同時に吸引する場面の見た目と重さ(BOT3人+自分)。前後比較用に、吸引前の値も取る"""
import sys;sys.path.insert(0,'/home/claude/q');import tl
for n in sys.argv[1]:
    def f(pg,shot):
        P={'1':(-9.7,-1.2),'2':(0,-1),'3':(0,-2),'4':(0,-3)}[n]
        pg.evaluate("([x,z])=>{put(x,.35,z,0,-.05);adv(.5)}",P)
        M="""()=>{const t=__test,i=t.renderer.info;i.autoReset=false;t.draw();i.reset();t.draw();const c=i.render.calls,k=Math.round(i.render.triangles/1000);const a=[];for(let j=0;j<120;j++){window.hold4&&hold4();const s=performance.now();t.step(.0167);a.push(performance.now()-s)}a.sort((p,q)=>p-q);i.autoReset=true;return {描画:c,三角形k:k,平均ms:+(a.reduce((p,q)=>p+q)/120).toFixed(2),遅い1パーセントms:+a[118].toFixed(1)}}"""
        r0=pg.evaluate(M)
        pg.evaluate("""([x,z])=>{const t=__test,S=t.S;give('device');const ks=['obake','polter','spark',t.GH?.drown?'drown':'obake'];const A=t.actors;window.G4=ks.map((k,i)=>{const g=t.spawnGhost(k,i%4);return g});A.forEach((a,i)=>{if(a!==t.ME){const id='d4'+i;S.items[id]={id,t:'device',x:0,y:0,z:0,r:0,at:null,room:null,d:{},by:a.id};for(const k of['held','held2'])if(a[k]){const q=S.items[a[k]];if(q)q.by=null;a[k]=null}a.held=id}});
          window.hold4=()=>{A.forEach((a,i)=>{const g=G4[i];if(!g||g.st==='bye')return;const gx=x-1.8+i*1.2,gz=z-3.2;if(!g.set){g.set=1;g.x=gx;g.z=gz}Object.assign(g,{y:1.55,room:-1,st:g.k==='polter'?'fly':'roam',cs:'stun',ct:9,cd:9,hy:1.55,hx:gx,hz:gz});g.hp=Math.max(g.hp,g.mx*.45);if(a!==t.ME){a.x=x-2+i*1.3;a.z=z-.9;a.y=.15;a.yaw=Math.atan2(-(g.x-a.x),-(g.z-a.z));a.pitch=0;a.use=true;a.oh=0;a.heat=0;a.task=null;a.co=null}else{t.setMouse(true);a.heat=0;t.pl.yaw=Math.atan2(-(g.x-t.pl.x),-(g.z-t.pl.z));t.pl.pitch=-.02}})}}""",P)
        pg.evaluate("()=>{for(let i=0;i<50;i++){hold4();__test.step(.0167)}}");r1=pg.evaluate(M);print(n,'通常',r0,'4人同時吸引',r1);
        pg.evaluate("()=>{const p=__test.pl;hold4();__test.setMouse(false);window.hold5=()=>{hold4();__test.setMouse(false)};Object.assign(p,{z:p.z+1.6,yaw:0,pitch:-.08,cy:null});for(let i=0;i<30;i++){hold4();__test.setMouse(false);p.yaw=.0;p.pitch=-.08;__test.step(.0167)}}");shot('f4'+n)
    tl.run(f,n,w=960,h=540,nb=3)

/* ---------- 雪山の環境音。すべてその場で合成する。
   風(低い唸りと高い笛)は屋外ほど大きく、暖炉・時計・ボイラー・湯・リフトは音源の場所から聞こえる ---------- */
Object.assign(SND,{
 ding(p){chime(988,.15,0,1.5);chime(784,.12,.42,1.8)},liftdoor(){nzz(0,.62,.1,'bandpass',380,620,.8,.12);steel(.05,.02,.5,.5);thud(.1,.6)},liftgo(){thud(.14);nzz(.04,.7,.09,'lowpass',140,260,.7,.25)},
 revolve(){nzz(0,.9,.07,'bandpass',420,300,.7,.3)},
 piano(f){const k=f||523;modal([[k,1.5,.8],[k*2.002,.9,.34],[k*3.01,.55,.16],[k*4.03,.3,.09]],.2,0,.0008);nzz(0,.012,.05,'bandpass',1600,1200,.8,.001)},
 crack(){const n=1+(Math.random()*3|0);for(let i=0;i<n;i++)nzz(i*qr(.03,.1),.018,qr(.05,.16),'bandpass',qr(1400,3800),900,1.2,.001)},
 tick(){nzz(0,.014,.05,'bandpass',2600,1900,3,.001);tone(1850,.02,.012,'sine',1500)},tock(){nzz(0,.016,.045,'bandpass',1900,1500,3,.001);tone(1400,.02,.012,'sine',1150)},
 drip(){const f=qr(900,1700);tone(f,.07,.05,'sine',f*1.7);tone(f*1.5,.05,.02,'sine',f*2.2,.03)},
 creak(){const f=qr(120,210);tone(f,qr(.25,.5),.018,'sawtooth',f*qr(.8,1.3));nzz(0,.3,.02,'bandpass',f*4,f*3,6,.08)},
 hiss_(){nzz(0,qr(.5,1.1),.05,'highpass',3600,2600,.6,.08)},pipe(){thud(.05,.3);tone(qr(180,320),.5,.016,'triangle',170)},
 bell_t(){for(const [f,d,v] of[[220,5,.16],[443,3.6,.1],[528,3,.07],[661,2.4,.05],[882,1.8,.03]])tone(f,d,v,'sine',f*.999)},
 ball(){tone(1900,.05,.09,'triangle',1500);nzz(0,.02,.08,'highpass',2600,2000,.8,.001)},dart(){thud(.08,.3);nzz(0,.05,.06,'bandpass',900,500,1,.001)},vinyl(){for(let i=0;i<5;i++)nzz(i*.12,.008,.03,'highpass',2400,2000,.8,.001)}});
let ambN=null;const AMB={fire:[],water:[],boiler:[],clock:[],lift:[],hum:[]};
function ambInit(){if(ambN||!AC)return;const mk=(buf,ty,f,q)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const F=AC.createBiquadFilter();F.type=ty;F.frequency.value=f;F.Q.value=q;const g=AC.createGain();g.gain.value=0;const p=panr();s.connect(F).connect(g).connect(p);p.connect(master);s.start(0,Math.random());return{g,F,p}},fl=(buf,ty,f,q)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const F=AC.createBiquadFilter();F.type=ty;F.frequency.value=f;F.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(F).connect(g).connect(master);s.start(0,Math.random());return{g,F}};
 ambN={w1:fl(amb.brown,'lowpass',260,.5),w2:fl(amb.white,'bandpass',520,1.6),w3:fl(amb.white,'bandpass',1250,5),fire:mk(amb.brown,'bandpass',420,.6),water:mk(amb.white,'bandpass',1500,.6),boiler:mk(amb.brown,'lowpass',150,1.1),lift:mk(amb.brown,'bandpass',230,2),hum:mk(amb.brown,'bandpass',120,3)}}
let crT=0,tkT=0,dpT=2,ckT=6,hsT=3,tk=0,chH=-1;
/* いる場所に応じて外の風がどれだけ聞こえるか */
const windIn=()=>!zone?1:/^(CorrB|Boiler|LaundryB|Storage|Equip|Gen)$/.test(zone)?.02:zone==='Passage'?.55:zone==='Clock'?.6:/^(Lounge4|Lodge|PoolHall)$/.test(zone)?.26:zone==='Lobby'?.13:.16;
function ambTick(dt,on){if(!AC)return;ambInit();const t=AC.currentTime,s=on?1:0,p=_p,w=WXS.wind,S=(n,v,c=.4)=>n.g.gain.setTargetAtTime(v,t,c),gust=.6+.4*Math.sin(T*.31)*Math.sin(T*.173+1),k=s*windIn();S(ambN.w1,k*(.05+.05*Math.min(w,6))*gust);S(ambN.w2,k*.011*Math.min(w,8)*gust);S(ambN.w3,k*.0045*Math.max(0,w-1.6)*Math.max(0,gust-.45));ambN.w2.F.frequency.setTargetAtTime(420+130*gust*Math.min(3,w*.4),t,.6);ambN.w3.F.frequency.setTargetAtTime(1000+500*gust,t,.6);
 const near=(L,R)=>{let b=null,bd=R;for(const q of L){if(q.on&&!q.on())continue;const dy=Math.abs(q.y-p.y),d=Math.hypot(q.x-p.x,dy*2.2,q.z-p.z)+(q.z_&&q.z_!==zone&&!(q.z_==='Lobby'&&zone==='Bell')?R*.45:0);if(d<bd){bd=d;b=q}}return b};const put=(n,L,R,v,vv)=>{const q=near(L,R);if(q)setP(n.p,q.x,q.y,q.z);S(n,q?s*v*(q.v||1)*(vv||1):0,.3);return q};
 const f=put(ambN.fire,AMB.fire,17,.42,.85+.3*Math.sin(T*2.1));if(f&&on&&(crT-=dt)<0){crT=qr(.12,.75);sfx('crack',[f.x,f.y,f.z])}
 put(ambN.water,AMB.water,20,.09,.85+.2*Math.sin(T*1.7));const b=put(ambN.boiler,AMB.boiler,24,.75,.9+.12*Math.sin(T*5.3));put(ambN.lift,AMB.lift,30,.3);put(ambN.hum,AMB.hum,9,.3);
 if(b&&on){if((dpT-=dt)<0){dpT=qr(1.2,4.5);sfx('drip',[p.x+qr(-5,5),p.y,p.z+qr(-3,3)])}if((hsT-=dt)<0){hsT=qr(5,13);sfx(Math.random()<.5?'hiss_':'pipe',[b.x,b.y,b.z])}}
 if((tkT-=dt)<0){tkT=1;const c=near(AMB.clock,9);tk^=1;if(c&&on)sfx(tk?'tick':'tock',[c.x,c.y,c.z])}
 if(on&&zone&&!/^(Boiler|Gen|Equip|Passage)$/.test(zone)&&(ckT-=dt)<0){ckT=qr(9,30)/(1+Math.min(1.5,w*.15));sfx('creak',[p.x+qr(-5,5),p.y+1.6,p.z+qr(-4,4)])}
 const h=Math.floor(hour);if(h!==chH){if(chH>=0&&on&&(h-chH+24)%24===1)sfx('bell_t',[0,Math.min(p.y+7,TWR.top),TWR.z]);chH=h}}

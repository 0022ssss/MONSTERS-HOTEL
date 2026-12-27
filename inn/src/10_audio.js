/* ============================================================
   07 AUDIO — すべて合成音(素材ファイルなし・オリジナル)。位置つき再生に対応
   ============================================================ */
let AC=null,master,amb={},OUT=null,VOL=.6;
function audioInit(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 master=AC.createGain();master.gain.value=VOL;const cp=AC.createDynamicsCompressor();master.connect(cp).connect(AC.destination);OUT=master;{const n=AC.sampleRate*2.4|0,ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}const cv=AC.createConvolver();cv.buffer=ir;const g=AC.createGain();g.gain.value=.5;amb.rev=AC.createGain();amb.rev.connect(cv).connect(g).connect(master)}
 const nb=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),d=nb.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6}amb.brown=nb;
 const wb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),w=wb.getChannelData(0);for(let i=0;i<w.length;i++)w[i]=Math.random()*2-1;amb.white=wb;
 const loop=(buf,type,f,q,g)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const F=AC.createBiquadFilter();F.type=type;F.frequency.value=f;F.Q.value=q;const G_=AC.createGain();G_.gain.value=g;s.connect(F).connect(G_).connect(master);s.start();return G_};
 amb.wind=loop(nb,'lowpass',420,.4,.0);amb.vac=loop(wb,'bandpass',900,.6,0);amb.beam=loop(wb,'bandpass',2600,3,0);
 amb.siz=[];for(let i=0;i<2;i++){const p=panr();const s=AC.createBufferSource();s.buffer=wb;s.loop=true;const F=AC.createBiquadFilter();F.type='highpass';F.frequency.value=3200;const g=AC.createGain();g.gain.value=0;s.connect(F).connect(g).connect(p);p.connect(master);s.start();amb.siz.push({p,g})}
 amb.eng=[];for(let i=0;i<2;i++){const p=panr();const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=52;const F=AC.createBiquadFilter();F.type='lowpass';F.frequency.value=260;const g=AC.createGain();g.gain.value=0;o.connect(F).connect(g).connect(p);p.connect(master);o.start();amb.eng.push({p,g,o})}
 amb.dr=AC.createGain();amb.dr.gain.value=0;amb.dr.connect(master);for(const [f,ty,v] of[[41,'sawtooth',.5],[43.6,'sawtooth',.4],[61.5,'triangle',.5],[87.3,'sine',.25]]){const o=AC.createOscillator(),g=AC.createGain(),F=AC.createBiquadFilter();F.type='lowpass';F.frequency.value=190;o.type=ty;o.frequency.value=f;g.gain.value=v;o.connect(F).connect(g).connect(amb.dr);o.start();const m=AC.createOscillator(),mg=AC.createGain();m.frequency.value=.07+f*.0013;mg.gain.value=v*.5;m.connect(mg).connect(g.gain);m.start()}
 amb.hum=(()=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.value=100;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=300;o.connect(f).connect(g).connect(master);g.gain.value=0;o.start();return g})();
 amb.vacm=(()=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.value=168;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=600;o.connect(f).connect(g).connect(master);g.gain.value=0;o.start();return g})();
 amb.cr=AC.createGain();amb.cr.gain.value=0;amb.cr.connect(master);for(const [f,r] of[[4300,.11],[4750,.137],[3900,.21]]){const o=AC.createOscillator(),g=AC.createGain(),m=AC.createOscillator(),mg=AC.createGain();o.frequency.value=f;m.type='square';m.frequency.value=1/r;mg.gain.value=.5;g.gain.value=.5;m.connect(mg).connect(g.gain);o.connect(g).connect(amb.cr);o.start();m.start()}
}
function panr(x=0,y=1,z=0){const p=AC.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=2.2;p.rolloffFactor=1.15;p.maxDistance=60;setP(p,x,y,z);return p}
const setP=(p,x,y,z)=>{if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z)};
function listener(p,f){if(!AC)return;const l=AC.listener;if(l.positionX){l.positionX.value=p.x;l.positionY.value=p.y;l.positionZ.value=p.z;l.forwardX.value=f.x;l.forwardY.value=f.y;l.forwardZ.value=f.z;l.upY.value=1;l.upZ.value=0}else{l.setPosition(p.x,p.y,p.z);l.setOrientation(f.x,f.y,f.z,0,1,0)}}
const env_=(g,t,a,p,d)=>{g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(f,d,v,type='sine',f2,at=0){const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env_(g,t,.004,v,d);o.connect(g).connect(OUT);o.start(t);o.stop(t+d+.05)}
function hiss(d,v,f,q=.7,type='bandpass',a=.01,at=0){const t=AC.currentTime+at,s=AC.createBufferSource(),F=AC.createBiquadFilter(),g=AC.createGain();s.buffer=amb.white;s.loop=true;F.type=type;F.frequency.value=f;F.Q.value=q;env_(g,t,a,v,d);s.connect(F).connect(g).connect(OUT);s.start(t,Math.random()*.8);s.stop(t+d+a+.05)}
const R01=()=>Math.random();
const SND={thump(){tone(92,.09,.5,'sine',52);hiss(.05,.3,380,.8,'lowpass');hiss(.09,.08,1500,.7,'bandpass',.01,.03)},storm(){hiss(.12,.5,1800);hiss(2.6,.5,240,.5,'lowpass',.05);tone(48,2.2,.35,'sawtooth',30)},done(){for(const [i,f] of[[0,523],[1,659],[2,784],[3,1046]])tone(f,.5,.13,'triangle',0,i*.075);hiss(.25,.05,6000,.7,'highpass',.01,.22)},whisper(){for(let i=0;i<9;i++)hiss(.1+R01()*.14,.13,1700+R01()*2200,3.5,'bandpass',.04,i*.17+R01()*.07)},
 breath(){hiss(.75,.3,520,1.6,'bandpass',.32);hiss(.9,.24,360,1.4,'bandpass',.24,1.05)},inhale(){hiss(.8,.38,900,1.2,'bandpass',.7);tone(95,.9,.18,'sawtooth',210)},
 growl(){for(let i=0;i<7;i++)tone(58+R01()*26,.16,.22,'sawtooth',44,i*.09);hiss(.7,.16,210,1.2,'lowpass',.1)},
 shriek(){for(const [f,g] of[[780,1650],[826,1490],[1170,2210],[1244,1980]])tone(f,.5,.11,'sawtooth',g);for(const f of[1650,1490,2210])tone(f,.75,.075,'sawtooth',f*.42,.4);hiss(1,.26,2700,.8,'bandpass',.03)},
 laugh(){for(let i=0;i<7;i++){tone(330-i*17,.13,.1,'sawtooth',250-i*13,i*.15);tone(338-i*17,.13,.08,'triangle',244-i*13,i*.15)}},
 slam(){tone(74,.3,.7,'sine',40);hiss(.12,.6,480,.7,'lowpass');hiss(.05,.4,1800)},heart(){tone(56,.13,.5,'sine',38);tone(50,.15,.4,'sine',34,.24)},
 hit(){tone(86,.24,.6,'sine',42);hiss(.14,.5,900,.6,'lowpass');hiss(.2,.2,2600)},counter(){tone(1320,.5,.16,'triangle');tone(1980,.5,.12,'triangle',0,.03);hiss(.12,.4,3600);tone(120,.3,.35,'sine',60)},
 whoosh(){hiss(.3,.26,900,1,'bandpass',.09)},spit(){hiss(.18,.35,700,1,'bandpass',.02);tone(240,.2,.18,'sine',90)},charge(){for(let i=0;i<11;i++)hiss(.03,.13+i*.028,2400+i*260,1,'bandpass',.002,i*.085);tone(110,1,.12,'sawtooth',660)},thunder(){hiss(.09,.7,2600);hiss(.6,.4,500,.5,'lowpass',.01,.03);tone(66,.5,.4,'sawtooth',36)},
 steam(){hiss(.9,.28,5200,.5,'highpass',.03)},sting(){for(const f of[311,330,466,494,932,988])tone(f,1.3,.055,'sawtooth',f*.97);hiss(.12,.4,1600);tone(49,1.1,.5,'sine',35)},
 sizzle(){hiss(1,.18,4600,.5,'highpass',.05)},flip(){hiss(.14,.16,900,1,'bandpass',.05);hiss(.7,.2,4600,.5,'highpass',.03,.42)},pour(){hiss(.8,.12,1500,1.4,'bandpass',.14)},chop(){for(let i=0;i<4;i++){hiss(.025,.4,1500,.8,'bandpass',.002,i*.13);tone(210,.04,.2,'sine',120,i*.13)}},door(){tone(170,.4,.06,'sawtooth',120);hiss(.3,.07,500);tone(90,.12,.28,'sine',0,.43);hiss(.05,.2,900,.7,'bandpass',.01,.43)},
 drawer(){hiss(.28,.09,700)},window(){hiss(.35,.1,1400)},switch(){hiss(.025,.35,2600);tone(1500,.02,.06,'square')},
 breaker(){hiss(.05,.6,900);tone(130,.12,.4,'square',60)},bell(){tone(2093,1.4,.22);tone(4210,.9,.08);tone(6320,.4,.04)},
 cloth(){hiss(.45,.12,1900,.5,'bandpass',.12)},sheet(){hiss(.55,.24,1300,.4,'bandpass',.18);hiss(.3,.18,2400,.5,'bandpass',.08,.55)},
 flush(){hiss(2.6,.3,700,.4,'lowpass',.3)},water(){hiss(1.8,.12,2400,.5,'highpass',.1)},
 coffee(){hiss(3.6,.1,900,2,'bandpass',.4);for(let i=0;i<14;i++)tone(200+R01()*180,.07,.06,'sine',0,.3+i*.25)},gas(){hiss(.5,.18,1500);tone(700,.03,.1,'square')},
 fridge(){hiss(.12,.2,300,.7,'lowpass');tone(70,.15,.2)},register(){tone(1800,.7,.1);hiss(.2,.12,1200)},dial(){tone(400,.35,.06);tone(450,.35,.06)},
 ring(){for(let i=0;i<2;i++)for(let k=0;k<9;k++){tone(1250,.05,.13,'triangle',0,i*.75+k*.055);tone(1560,.05,.1,'triangle',0,i*.75+k*.055+.027)}},
 vend(){tone(110,.2,.3,'square',70);hiss(.15,.35,500,.7,'bandpass',.01,.5)},washer(){for(let i=0;i<12;i++){tone(60,.2,.25,'sine',0,i*.3);hiss(.2,.07,400,.7,'bandpass',.01,i*.3)}},
 foot(){hiss(.05,.02,300+R01()*140,.8,'lowpass')},step(){hiss(.055,.075,320+R01()*160,.8,'lowpass')},pick(){hiss(.06,.14,1600);tone(520,.06,.05)},put(){hiss(.07,.2,600,.8,'lowpass');tone(150,.07,.16)},
 key(){for(let i=0;i<5;i++)tone(3200+R01()*2400,.12,.06,'triangle',0,i*.05+R01()*.02)},dish(){tone(2600,.18,.09,'triangle');tone(3900,.1,.05,'triangle',0,.03);hiss(.03,.12,3500)},
 cash(){tone(1760,.12,.12,'triangle');tone(2349,.4,.14,'triangle',0,.09);hiss(.06,.1,5000,1,'bandpass',.01,.02)},tip(){tone(2093,.1,.08,'triangle');tone(2637,.25,.09,'triangle',0,.07)},
 pop(){tone(1900,1,.18);tone(3800,.6,.06);hiss(.07,.35,800)},crack(){hiss(.05,.3,2600);hiss(.6,.14,4200,.6,'highpass',.05,.08)},burn(){for(let i=0;i<3;i++)tone(980,.14,.13,'square',0,i*.22)},
 ok(){tone(784,.12,.1,'triangle');tone(1047,.12,.1,'triangle',0,.1);tone(1319,.32,.12,'triangle',0,.2)},no(){tone(220,.16,.14,'square',180);tone(180,.2,.12,'square',140,.14)},
 bag(){hiss(.18,.2,3200,.5,'bandpass',.03);hiss(.12,.14,2200,.5,'bandpass',.03,.16)},dump(){tone(80,.35,.4,'sine',45);hiss(.3,.35,500,.6,'lowpass')},squeak(){tone(700+R01()*300,.09,.02,'sine',900);hiss(.16,.05,900)},
 fix(){for(let i=0;i<3;i++){hiss(.03,.25,2300,.7,'bandpass',.01,i*.14);tone(900+i*60,.04,.07,'square',0,i*.14)}},bulb(){tone(1500,.04,.05,'sine');tone(2200,.3,.05,'sine',0,.1)},
 topple(){tone(95,.18,.5,'sine',50);hiss(.16,.4,420,.7,'lowpass');hiss(.1,.2,900,.7,'bandpass',.01,.13)},shatter(){hiss(.25,.35,4200,.4,'highpass');for(let i=0;i<6;i++)tone(2400+R01()*3500,.12,.07,'triangle',0,R01()*.2)},
 zap(){for(let i=0;i<5;i++)hiss(.03,.4,3000+R01()*2500,1,'bandpass',.002,R01()*.3);tone(60,.3,.2,'sawtooth')},blackout(){tone(220,1.2,.3,'sawtooth',30);hiss(.1,.6,700)},powerup(){tone(40,1,.2,'sawtooth',120);hiss(.05,.4,1200)},
 scream(){tone(880,.75,.2,'sawtooth',520);tone(1320,.6,.1,'square',700);hiss(.6,.12,2200,.8)},gasp(){hiss(.35,.2,1700,.8,'bandpass',.12)},
 creak(){tone(210,1.1,.07,'sawtooth',330);tone(330,.7,.05,'sawtooth',200,1)},knock(){for(let i=0;i<3;i++){tone(120,.09,.45,'sine',70,i*.28);hiss(.03,.2,600,.7,'lowpass',.004,i*.28)}},
 moan(){for(const f of[196,233,294]){tone(f,2.2,.05,'sine',f*.82);}hiss(2,.04,500,2,'bandpass',.8)},giggle(){for(let i=0;i<6;i++)tone(900+(i%2)*260+R01()*80,.09,.07,'triangle',0,i*.1)},
 boo(){tone(300,.5,.16,'triangle',760);tone(450,.5,.08,'sine',1100)},shy(){tone(1200,.3,.07,'triangle',700);tone(900,.35,.06,'triangle',600,.18)},shade(){tone(70,1.6,.28,'sawtooth',42);hiss(1.4,.12,240,1,'lowpass',.4)},
 blob(){tone(160,.22,.28,'sine',340);tone(300,.16,.14,'sine',120,.16)},salt(){hiss(.22,.25,5200,.5,'highpass');tone(1400,.2,.05,'sine',2200)},spook(){tone(110,1.8,.08,'triangle',98);tone(116,1.8,.08,'triangle',104)},
 beep(){tone(1650,.05,.09,'square')},ping(){tone(1200,.1,.1,'square');tone(1800,.2,.1,'square',0,.1)},catch(){tone(300,.7,.2,'sawtooth',1900);hiss(.7,.25,1800,1,'bandpass',.4)},
 rest(){[523,659,784,1047,1319,1568].forEach((f,i)=>{tone(f,1.4,.07,'sine',0,i*.13);tone(f*2,.9,.025,'sine',0,i*.13)});hiss(1.6,.03,6000,.5,'highpass',.6)},
 talk(p){const b=p||180;for(let i=0;i<5;i++)tone(b*(1+R01()*.35),.075,.05,'triangle',b*(.9+R01()*.3),i*.09)},cardoor(){tone(85,.16,.4,'sine',55);hiss(.08,.25,500,.7,'lowpass')},horn(){tone(392,.3,.08,'square');tone(494,.3,.07,'square')},
 day(){[392,494,587,784].forEach((f,i)=>tone(f,.8,.08,'triangle',0,i*.16))},stamp(){tone(130,.1,.3,'sine',80);hiss(.04,.2,800)}};
/* 同じ音の重なりと、遠くの小さな物音は鳴らさない */
const lastS={};let ringP=null;window.__sfx=(n,o,arg)=>{if(!AC||!SND[n])return;{const t=AC.currentTime;if(t-(lastS[n]??-9)<({foot:.3,door:.35}[n]||.05))return;const v=o?.isObject3D?o.getWorldPosition(new THREE.Vector3()):Array.isArray(o)?{x:o[0],y:o[1],z:o[2]}:null,R={foot:5,take:7,set:7,lever:8,furnup:9,door:8,switch:8,put:7,pick:7,cloth:7,dish:8,drawer:7,fridge:7,water:8,bag:7,talk:9}[n];if(v&&R&&(Math.hypot(v.x-cam.position.x,v.z-cam.position.z)>R||Math.abs(v.y-cam.position.y)>2.6))return;lastS[n]=t}let p=null;if(o){if(o.isObject3D){const v=o.getWorldPosition(new THREE.Vector3());p=panr(v.x,v.y,v.z)}else if(Array.isArray(o))p=panr(...o)}
 const far=/^(whisper|breath|growl|shriek|laugh|slam|moan|spook|creak|knock|shade|scream|rest|thunder|sting|thump|storm)$/.test(n);if(p){p.connect(master);if(far)p.connect(amb.rev);OUT=p;if(n==='ring')ringP=p}else if(far){OUT=AC.createGain();OUT.connect(master);OUT.connect(amb.rev)}else OUT=master;try{SND[n](n==='foot'?o:arg)}catch(e){}OUT=master;if(p)setTimeout(()=>p.disconnect(),6000)};
window.__amb=amb;
/* 電話に出たら、鳴っている途中の音もその場で切る */
window.__ringOff=()=>{ringP?.disconnect();ringP=null};
/* 画面を離れている間は、鳴っている途中の音もすべて止める */
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
let AMB_ON=true;try{AMB_ON=localStorage.getItem('mh_amb')!=='0'}catch(e){}

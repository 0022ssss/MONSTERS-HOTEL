/* ============================================================
   SFX 2 — 効果音。素材(木・金属・陶器・ガラス・布・紙袋・水)の響きを組み合わせて作る
   ============================================================ */
const qr=(a,b)=>a+Math.random()*(b-a);
/* 物を叩いたときの響き:[周波数, 減衰(秒), 強さ] の重ね合わせ */
function modal(L,v,at=0,det=.03){const t0=AC.currentTime+at,k=1+qr(-det,det);for(const [f,d,g] of L){const o=AC.createOscillator(),G=AC.createGain();o.frequency.value=f*k;G.gain.setValueAtTime(0,t0);G.gain.linearRampToValueAtTime(v*g,t0+.0015);G.gain.exponentialRampToValueAtTime(.00008,t0+d);o.connect(G).connect(OUT);o.start(t0);o.stop(t0+d+.02)}}
/* 雑音:中心周波数を f0→f1 へ動かす */
function nzz(at,d,v,type,f0,f1=f0,q=.7,a=.01){const t=AC.currentTime+at,s=AC.createBufferSource(),F=AC.createBiquadFilter(),g=AC.createGain();s.buffer=amb.white;s.loop=true;F.type=type;F.Q.value=q;F.frequency.setValueAtTime(f0,t);F.frequency.exponentialRampToValueAtTime(f1,t+a+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);s.connect(F).connect(g).connect(OUT);s.start(t,Math.random()*.8);s.stop(t+a+d+.03)}
const grains=(n,len,v,f0,f1,q=2,at=0)=>{for(let i=0;i<n;i++)nzz(at+Math.pow(Math.random(),.8)*len,qr(.008,.03),v*qr(.35,1),'bandpass',qr(f0,f1),undefined,q,.002)};
const wood=(v,at=0,f=1)=>{modal([[128*f,.13,1],[271*f,.08,.55],[522*f,.045,.3],[960*f,.025,.15]],v,at);nzz(at,.02,v*.5,'bandpass',900*f,500*f,.8,.001)};
const thud=(v,at=0,f=1)=>{modal([[62*f,.16,1],[104*f,.1,.5]],v,at);nzz(at,.05,v*.45,'lowpass',420,180,.6,.002)};
const steel=(v,at=0,f=1,d=1)=>{modal([[812*f,.32*d,.7],[1523*f,.24*d,.55],[2380*f,.17*d,.4],[3710*f,.1*d,.25]],v,at);nzz(at,.012,v*.6,'highpass',3000,3000,.7,.001)};
const china=(v,at=0,f=1)=>{modal([[2090*f,.11,.7],[3420*f,.08,.5],[5210*f,.05,.3]],v,at,.05);nzz(at,.007,v*.7,'highpass',4200,4200,.7,.001)};
const glass=(v,at=0,f=1)=>modal([[2640*f,.34,.7],[4310*f,.2,.4],[6900*f,.1,.2]],v,at,.03);
const click=(v,at=0,f=1)=>{modal([[1850*f,.014,.6],[3300*f,.01,.5],[420*f,.02,.5]],v,at);nzz(at,.008,v,'highpass',2600*f,2600*f,.7,.001)};
const swish=(d,v,f0,f1,at=0)=>nzz(at,d*.65,v,'bandpass',f0,f1,.55,d*.35);
/* 金属の鈴・ベル(倍音がずれた響き) */
const chime=(f,v,at=0,d=1.6)=>modal([[f,d,.62],[f*2.76,d*.5,.3],[f*5.4,d*.24,.16],[f*8.93,d*.1,.07]],v,at,.001);
/* オルゴール風の知らせ音 */
const boxn=(m,v,at=0,d=.9)=>{const f=440*Math.pow(2,(m-69)/12);modal([[f,d,.8],[f*3.01,d*.3,.2],[f*6.1,d*.1,.07]],v,at,0)};
/* 声:声帯の音を口の形(フォルマント)で響かせる */
function voice(f0,f1,d,v,fm,at=0,noise=0){const t=AC.currentTime+at,g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.22);g.gain.setValueAtTime(v,t+d*.55);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(OUT);const src=[];const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=qr(4.5,6.5);lg.gain.value=f0*.018;l.connect(lg).connect(o.frequency);src.push(o,l);const mix=AC.createGain();const og=AC.createGain();og.gain.value=1-noise*.8;o.connect(og).connect(mix);if(noise){const s=AC.createBufferSource(),ng=AC.createGain();s.buffer=amb.white;s.loop=true;ng.gain.value=noise*.9;s.connect(ng).connect(mix);src.push(s)}for(const [f,q,a] of fm){const F=AC.createBiquadFilter(),G=AC.createGain();F.type='bandpass';F.frequency.value=f;F.Q.value=q;G.gain.value=a;mix.connect(F).connect(G).connect(g)}for(const s of src){s.start(t);s.stop(t+d+.03)}}
const FMT=[[[720,7,1.6],[1240,9,.9],[2600,10,.3]],[[390,7,1.6],[2050,10,.7],[2800,10,.25]],[[520,7,1.6],[950,9,.9],[2450,10,.25]],[[330,7,1.5],[760,9,.8],[2300,10,.2]]];
/* きしみ:細かい引っかかりの連続を、木の胴に響かせる */
const creakN=(n,r0,r1,v,f,at=0)=>{let t=at;for(let i=0;i<n;i++){const k=i/n;modal([[f*(1+k*.18),.03,.8],[f*2.3*(1+k*.1),.018,.45],[f*4.1,.01,.2]],v*(.55+.45*Math.sin(k*PI)),t,.03);t+=lerp(r0,r1,k)*qr(.8,1.25)}};
const STEPS={
 wood(v){modal([[104,.09,1],[212,.06,.6],[430,.03,.25]],v*1.5,0,.08);nzz(.0,.028,v*.7,'bandpass',qr(700,1000),500,.7,.003);if(Math.random()<.07)creakN(5,.02,.03,v*.16,qr(260,340),.05)},
 carpet(v){thud(v*.55,0,qr(.9,1.15));nzz(.01,.07,v*.38,'bandpass',620,380,.5,.015)},
 tile(v){modal([[410,.03,.6],[1180,.022,.45],[2350,.014,.25]],v,0,.08);thud(v*.6);nzz(0,.012,v*.55,'highpass',2400,2400,.7,.001)},
 stone(v){thud(v*.7);nzz(0,.045,v*.75,'bandpass',qr(900,1300),700,.7,.002);nzz(.03,.05,v*.22,'highpass',2600,2600,.6,.01)},
 gravel(v){thud(v*.5);grains(9,.11,v*.75,1500,5200,1.6)},
 grass(v){nzz(0,.09,v*.6,'bandpass',qr(1500,2100),900,.5,.025);grains(4,.08,v*.25,2500,6000,2)}};
/* 雪:ぎゅっ、ぎゅっと締まる音 */
STEPS.snow=v=>{thud(v*.35,0,.8);nzz(0,.13,v*1.15,'bandpass',qr(1500,2300),qr(800,1100),.8,.035);grains(9,.13,v*.5,1800,4200,2);nzz(.09,.06,v*.4,'bandpass',qr(2600,3400),1800,1.5,.02)};
STEPS.metal=v=>{modal([[240,.1,.6],[610,.07,.5],[1420,.04,.3]],v*1.3,0,.06);nzz(0,.02,v*.5,'highpass',2600,2400,.8,.001)};
STEPS.water=v=>{nzz(0,.24,v*1.3,'bandpass',900,420,.6,.03);grains(6,.2,v*.6,900,2600,2)};
const surfAt=(z,p)=>{if(!z)return null;if(z==='PoolHall'&&pl.y<.1||z==='Onsen')return'water';if(z==='Boiler'&&p&&p.y>-3.2)return'metal';return/_Bath|Kitchen|Pantry|Laundry|WC|Locker|Clean|PoolHall|ColdBath|Change|FirstAid/.test(z)?'tile':/^Room2|Corr[23]|Office|Baggage|Security|LiftG|Massage/.test(z)?'carpet':/Boiler|Storage|Equip|Gen|CorrB|StairS|Delivery|SkiExit|SpaHall/.test(z)?'stone':z==='LiftS'?'metal':z==='Lobby'?(p&&p.y>3.5||p&&Math.abs(p.x)<4.6&&p.z<-7?'wood':'stone'):'wood'};
const surfOut=(x,z)=>{if(x>ONS.x0&&x<ONS.x1&&z>ONS.z0&&z<ONS.z1)return onsE(x,z)<1?'water':'stone';if(Math.abs(x)<5.2&&z>0&&z<7)return'stone';if(z<-17.9&&z>-21.1&&pl.y>3)return'wood';return onPave(x,z)?'gravel':'snow'};
const stepSurf=o=>{const p=o?{x:o[0],y:o[1]+.6,z:o[2]}:{x:pl.x,y:pl.y+.6,z:pl.z},z=zoneOf(p);return surfAt(z,p)||surfOut(p.x,p.z)};
/* 持つ物・置く物ごとの音 */
const KIND=t=>/^key/.test(t)?'key':/towel|sheet|pillow|linen/.test(t)?'cloth':/tray|toolbox|vacuum/.test(t)?'metal':/coffee|mug|milk|bowl|soup/.test(t)?'china':/water|juice|bulb/.test(t)?'glass':/bag|trash/.test(t)?'bag':/mop/.test(t)?'pole':/suitcase/.test(t)?'case':/device|glight|detector/.test(t)?'gear':/salt/.test(t)?'salt':/shard/.test(t)?'shard':'food';
const TAKE={key(){SND.key()},cloth(){swish(.26,.1,700,1700)},metal(){steel(.07,0,.8,.7);wood(.07,.05,1.4)},china(){china(.13);china(.06,.07,1.12)},glass(){glass(.07);nzz(0,.03,.1,'bandpass',1800,1200)},bag(){SND.bag()},pole(){wood(.16,0,1.7);wood(.07,.09,2)},case(){wood(.09,0,.9);click(.09,.09,.8);swish(.18,.06,500,900,.04)},gear(){click(.12);modal([[620,.05,1],[930,.07,.6]],.05,.09,0)},salt(){grains(8,.12,.1,4000,8000,2);glass(.04)},shard(){SND.shardp()},food(){nzz(0,.05,.13,'bandpass',900,500,.6,.008);wood(.04,.01,1.9)}};
const SET={key(){SND.key();wood(.08,.03,1.7)},cloth(){swish(.2,.09,1300,600);thud(.09,.13)},metal(){wood(.15);steel(.09,.012,.75,.8);steel(.035,.08,.9,.5)},china(){china(.16,0,.9);wood(.12)},glass(){glass(.08,0,.9);wood(.12)},bag(){SND.bag();thud(.12,.12)},pole(){wood(.18,0,1.3);wood(.1,.11,1.5)},case(){thud(.32);wood(.13,.02,.8);click(.06,.08,.7)},gear(){wood(.15,0,1.2);click(.09,.03,.8)},salt(){wood(.1,0,1.5);grains(5,.08,.07,4000,8000,2,.02)},shard(){SND.shardp()},food(){wood(.12,0,1.5);nzz(0,.04,.09,'bandpass',700,400,.6,.005)}};
Object.assign(SND,{
 step(){STEPS[stepSurf()](.085)},foot(p){STEPS[stepSurf(p)](.03)},shardp(){china(.1,0,1.5);glass(.05,.03,1.4);china(.06,.08,1.8)},
 take(t){TAKE[KIND(t||'')]()},set(t){SET[KIND(t||'')]()},pick(){TAKE.food()},put(){SET.food()},dish(){china(.13);china(.08,.06,1.18);steel(.03,.03,1.3,.4)},
 key(){for(let i=0;i<6;i++)modal([[qr(3100,4100),.09,.6],[qr(5200,7400),.06,.4]],.05,i*qr(.03,.05),.02)},
 cloth(){swish(.3,.12,800,1900);swish(.26,.08,1700,900,.2)},
 sheet(){nzz(0,.3,.2,'bandpass',260,900,.5,.13);swish(.5,.15,1800,700,.24);swish(.34,.07,1200,2200,.62);thud(.07,.44)},
 bed(){swish(.34,.12,700,1500);thud(.12,.2,.9);thud(.1,.46,1);swish(.4,.1,1600,800,.5)},
 squeak(){const f=Math.random()<.5;nzz(0,.24,.095,'bandpass',f?520:1250,f?1250:520,.8,.12);grains(3,.22,.03,1800,3600,3,.05)},
 bag(){grains(13,.26,.17,2400,7200,1.4);nzz(0,.16,.05,'highpass',3500,5200,.6,.05)},
 dump(){thud(.4);modal([[88,.55,1],[147,.42,.6],[263,.3,.45],[518,.18,.25]],.22,.05);grains(8,.2,.12,2000,5000,1.5);modal([[210,.4,.8],[437,.3,.5],[905,.2,.35]],.2,.62);nzz(.62,.05,.25,'bandpass',900,500)},
 door(open){if(open===false){creakN(5,.04,.03,.02,qr(300,380));nzz(0,.2,.03,'lowpass',500,300,.5,.08);wood(.24,.24,.8);thud(.27,.24);click(.14,.28,.7);return}click(.14,0,.8);click(.08,.07,.65);creakN(11,.036,.026,.034,qr(290,380),.1);nzz(.1,.34,.035,'lowpass',420,300,.5,.12)},
 window(){nzz(0,.34,.09,'bandpass',900,1500,1.1,.08);wood(.15,.36,1.2);glass(.02,.37,.7)},drawer(){nzz(0,.26,.1,'bandpass',480,760,1,.07);wood(.17,.29,1.1);china(.03,.3,.8)},
 fridge(){nzz(0,.06,.16,'lowpass',500,200,.7,.008);thud(.16,.02);glass(.03,.09,.8);glass(.025,.15,.95);nzz(.05,.3,.03,'lowpass',240,200)},
 switch(){click(.17);click(.07,.03,.75)},breaker(){thud(.42);steel(.16,.01,.55,1.1);click(.2,0,.6);nzz(.05,.12,.16,'highpass',3500,2500,.7,.002)},
 powerup(){for(const [f,g] of[[50,1],[100,.7],[150,.35]]){tone(f*.5,1.1,.13*g,'triangle',f)}click(.14,.15,.6);click(.1,.32,.7);nzz(.1,.8,.03,'bandpass',300,900,1,.4)},
 blackout(){thud(.3);click(.2,0,.55);tone(118,1.3,.17,'triangle',26);tone(236,1,.06,'triangle',52);nzz(0,.9,.06,'lowpass',900,120,.6,.02)},
 bell(){chime(1568,.24,0,2);nzz(0,.01,.2,'highpass',4000)},ping(){chime(1175,.1,0,1)},
 ring(){for(let i=0;i<24;i++){const t=i*.042;modal([[i%2?1058:1332,.1,.6],[(i%2?1058:1332)*2.71,.06,.3],[(i%2?1058:1332)*5.1,.03,.12]],.075,t,.004)}modal([[1058,.5,.5],[1332,.5,.5]],.06,1.02,0)},
 phoneup(){click(.16,0,.7);wood(.13,.02,1.5);click(.1,.12);for(let i=0;i<7;i++)voice(qr(170,230),qr(150,210),qr(.07,.12),.035,[[900,5,1.4],[1800,6,1]],.3+i*.12)},
 flush(){nzz(0,.07,.2,'lowpass',700,300);nzz(.05,2.3,.2,'bandpass',900,260,.6,.35);for(let i=0;i<9;i++)tone(qr(110,240),.12,.06,'sine',qr(80,150),1.1+i*.11);nzz(2.1,1.1,.05,'highpass',3000,5000,.6,.3)},
 water(){nzz(0,1.5,.09,'bandpass',2100,2900,.5,.12);nzz(0,1.5,.05,'lowpass',520,420,.6,.15);for(let i=0;i<13;i++)tone(qr(420,980),.05,.018,'sine',qr(700,1500),.1+Math.random()*1.4)},
 pour(){nzz(0,1,.09,'bandpass',520,1650,2.4,.1);for(let i=0;i<11;i++)tone(qr(380,620)+i*35,.05,.03,'sine',qr(700,900)+i*45,.05+i*.085)},
 coffee(){click(.12);nzz(.15,.9,.05,'highpass',3200,4500,.6,.3);for(let i=0;i<19;i++){const t=.5+i*qr(.15,.19);tone(qr(300,520),.06,.045,'sine',qr(180,260),t);nzz(t,.03,.03,'bandpass',1700,900,2,.004)}nzz(3.3,.6,.07,'highpass',2600,5200,.6,.05)},
 sizzle(){nzz(0,.25,.16,'highpass',3000,4200,.5,.03);nzz(.1,1.1,.09,'bandpass',4600,3800,.5,.1);grains(26,1.2,.13,2500,8000,3)},
 crack(){china(.1,0,.6);nzz(0,.02,.22,'bandpass',2600,1900,1,.001);china(.07,.13,.7);tone(150,.1,.13,'sine',90,.3);nzz(.34,.8,.12,'highpass',3200,4200,.5,.05);grains(16,.8,.1,2500,7500,3,.36)},
 flip(){steel(.05,0,1.1,.3);nzz(0,.13,.09,'bandpass',2400,3600,2,.03);swish(.2,.05,600,1200,.14);nzz(.42,.03,.2,'bandpass',800,500,.6,.002);nzz(.43,.8,.13,'highpass',3000,4200,.5,.02);grains(16,.7,.1,2500,7500,3,.45)},
 chop(){for(let i=0;i<5;i++){const t=i*.16+qr(0,.02);wood(.21,t,1.35);nzz(t,.012,.14,'highpass',4200,3500,.7,.001);nzz(t-.0+.004,.03,.09,'bandpass',1500,900,1,.004)}},
 gas(){for(let i=0;i<4;i++)click(.13,i*.085,1.25);nzz(.36,.22,.2,'lowpass',260,700,.6,.03);nzz(.4,.5,.04,'bandpass',900,700,.7,.06)},
 lever(){click(.12,0,.8);nzz(0,.09,.09,'bandpass',900,1500,1.6,.02);steel(.06,.1,.9,.5);thud(.14,.1)},pop(){steel(.14,0,1,.6);wood(.12,0,1.4);thud(.1);chime(1760,.09,.03,.9)},
 mwon(){tone(1975,.09,.05,'sine');tone(1975,.09,.05,'sine',0,.15);thud(.12,.28);for(const f of[100,200,300])tone(f,1.6,.02,'triangle',f,.35)},
 tvon(){click(.18,0,.6);thud(.13);tone(9200,.5,.008,'sine',11200,.05);nzz(.06,.35,.05,'highpass',2200,4800,.5,.04)},
 burn(){for(let i=0;i<2;i++)tone(1480,.16,.05,'triangle',0,i*.3);nzz(0,.9,.07,'highpass',3600,2600,.5,.05);grains(12,.8,.09,1800,5000,2)},
 washer(){click(.17,0,.6);nzz(.1,1.1,.07,'bandpass',900,1500,.7,.2);for(let i=0;i<7;i++){thud(.17,.9+i*.42,qr(.85,1));swish(.3,.05,500,900,.95+i*.42)}},
 vend(){click(.15);thud(.17,.3);wood(.1,.38,.8);steel(.14,.62,.7,.6);thud(.24,.63);steel(.06,.75,.85,.4)},gasp(){voice(260,390,.38,.11,FMT[0],0,.85)},
 cash(){steel(.07,0,1.2,.4);wood(.13,.02,1.2);nzz(.02,.16,.08,'bandpass',600,900,1,.03);chime(2093,.13,.14,1.1);for(let i=0;i<4;i++)modal([[qr(4200,5200),.07,.6],[qr(6400,8200),.05,.4]],.04,.24+i*.05)},
 register(){SND.cash()},tip(){for(let i=0;i<4;i++){modal([[qr(3900,4700),.13,.6],[qr(6100,7900),.08,.4]],.05,i*.07+qr(0,.02));}wood(.05,.02,1.8)},
 stamp(){nzz(0,.03,.08,'bandpass',2500,1800);wood(.24,.05,.9);thud(.16,.05)},bulb(){for(let i=0;i<3;i++)nzz(i*.17,.09,.035,'bandpass',2600,3500,7,.03);glass(.06,.52);boxn(84,.05,.6,.7)},
 fix(){for(let i=0;i<5;i++)click(.1,i*.06,1.1);for(let i=0;i<2;i++){steel(.09,.42+i*.2,1.2,.35);wood(.07,.42+i*.2,1.4)}},
 topple(){creakN(4,.03,.025,.05,250);thud(.4,.12);wood(.36,.12,.7);wood(.2,.25,.95);wood(.1,.35,1.15);china(.05,.3)},furnup(){nzz(0,.26,.12,'bandpass',300,420,1.6,.06);wood(.2,.3,.85);thud(.18,.3);wood(.08,.4,1)},
 shatter(){nzz(0,.09,.32,'highpass',3000,5000,.6,.001);for(let i=0;i<13;i++)modal([[qr(2400,6800),qr(.06,.2),1]],.055,Math.pow(Math.random(),1.6)*.5)},
 cardoor(){thud(.36);modal([[96,.13,1],[188,.08,.5]],.2);click(.1,.02,.6);nzz(0,.09,.12,'lowpass',900,300)},horn(){for(const f of[349,440]){tone(f,.36,.05,'sawtooth',f*.995);tone(f*2,.3,.015,'square')}},
 ok(){boxn(79,.075,0,.8);boxn(86,.06,.11,1)},done(){for(const [i,m] of[[0,74],[1,79],[2,83],[3,86]])boxn(m,.075,i*.095,1.1);chime(2349,.03,.4,1.4)},no(){wood(.17,0,1.1);wood(.15,.16,.9)},
 day(){for(const [i,m] of[[0,71],[1,67],[2,69],[3,62]]){const f=440*Math.pow(2,(m-69)/12);modal([[f,1.9,.7],[f*2.01,1.1,.3],[f*2.99,.7,.18],[f*4.2,.35,.1]],.1,i*.42,0)}},
 talk(p){const b=p||180,n=4+(Math.random()*3|0);let t=0;for(let i=0;i<n;i++){const d=qr(.09,.17),k=1+qr(-.08,.14)-i*.02;voice(b*k,b*k*qr(.88,1.02),d,.075,PICK(FMT),t,.08);t+=d*qr(.8,1.05)}},
 scream(){voice(620,900,.28,.2,FMT[0]);voice(900,520,.75,.22,FMT[0],.22,.15)},
 laugh(){for(let i=0;i<7;i++)voice(250-i*13,205-i*11,.13,.17,FMT[i%2?0:2],i*.17,.22);nzz(0,1.2,.03,'bandpass',900,500,1,.4)},giggle(){for(let i=0;i<7;i++)voice(520+(i%2)*70,470+(i%2)*50,.085,.085,FMT[1],i*.105,.12)},
 moan(){voice(165,118,2.1,.15,FMT[3],0,.28);voice(168,112,2.3,.09,FMT[2],.12,.4)},
 whisper(){for(let i=0;i<9;i++){const f=PICK([1500,2100,2900,3600]);nzz(i*.16+qr(0,.06),qr(.07,.16),.095,'bandpass',f,f*qr(.75,1.2),4,.03)}},
 breath(){nzz(0,.8,.17,'bandpass',420,1050,1.5,.42);nzz(1.05,1,.15,'bandpass',900,300,1.3,.2);voice(74,62,.9,.06,FMT[3],1.1,.7)},inhale(){nzz(0,.9,.24,'bandpass',380,1700,1.6,.75);voice(90,150,.95,.08,FMT[3],0,.75)},
 growl(){for(let i=0;i<10;i++)voice(qr(48,66),qr(40,52),.12,.24,FMT[3],i*.075,.35);nzz(0,.8,.09,'lowpass',260,140)},
 shriek(){voice(520,1250,.42,.2,FMT[0],0,.3);voice(1180,430,.85,.19,FMT[1],.36,.38);nzz(0,1.1,.11,'bandpass',2300,3400,1.2,.05);for(const f of[1480,1571])tone(f,.7,.03,'sawtooth',f*.6,.2)},
 slam(){thud(.7);wood(.45,0,.62);nzz(0,.09,.4,'lowpass',900,220,.6,.001);for(let i=0;i<4;i++)wood(.09/(i+1),.12+i*.05,1.1);click(.12,.03,.6)},
 knock(){for(let i=0;i<3;i++){const t=i*.34;wood(.42,t,.82);modal([[92,.12,1]],.25,t)}},creak(){creakN(34,.075,.022,.1,qr(215,270));creakN(12,.03,.07,.05,qr(240,300),1.75)},
 shade(){tone(62,1.8,.22,'sine',38);nzz(0,1.5,.1,'lowpass',420,110,1.5,.6);voice(80,58,1.6,.07,FMT[3],.1,.85)},spook(){for(const f of[98,103.8])tone(f,2.2,.07,'triangle',f*.94);nzz(0,1.9,.03,'bandpass',500,900,3,.9)},
 blob(){nzz(0,.16,.17,'lowpass',380,1300,5,.05);tone(130,.2,.22,'sine',310);tone(330,.15,.11,'sine',100,.13);nzz(.18,.1,.09,'lowpass',1500,300,4,.01)},spit(){nzz(0,.13,.24,'bandpass',500,1900,1.4,.02);tone(260,.18,.13,'sine',95)},
 salt(){grains(22,.2,.17,4500,9500,2);nzz(0,.14,.07,'highpass',5200,7000,.6,.02)},
 beep(){modal([[1100,.045,.8],[2200,.02,.3]],.1,0,0);nzz(0,.004,.16,'highpass',3000,3000,.7,.0005)},
 catch(){nzz(0,.85,.2,'bandpass',420,3400,1.6,.25);tone(120,.85,.13,'triangle',980);thud(.26,.86);click(.18,.88,.7)},
 rest(){[62,69,74,78,81,86].forEach((m,i)=>boxn(m+12,.055,i*.17,2.2));for(const m of[62,69,74,78])voice(440*Math.pow(2,(m-69)/12),440*Math.pow(2,(m-69)/12),2.6,.028,FMT[2],.1,.12);nzz(.4,2.2,.016,'highpass',6000,9000,.5,1)},
 steam(){nzz(0,1,.17,'highpass',3600,6000,.5,.05);tone(2700,.7,.012,'sine',2300)},heart(){modal([[54,.2,1],[82,.09,.35]],.42);modal([[48,.22,1],[74,.09,.3]],.32,.25)}
});
window.__SND=SND;window.__STEPS=STEPS;
/* 音ごとの大きさをそろえる */
{/*__GAIN*/const G={ring:1.8,key:1.7,giggle:2.6,laugh:1.8,growl:2,squeak:1.7,pour:2.2,gasp:2.6,talk:1.6,whisper:1.7,breath:1.6,inhale:1.5,moan:1.6,ok:1.4,tip:1.4,bag:1.4,cloth:1.4,pick:1.4,creak:1.4,vend:.7,register:.6,topple:.75,pop:.6,lever:.6,dish:.6,coffee:.7};for(const n in G){const f=SND[n];if(f)SND[n]=a=>{const o=OUT,g=AC.createGain();g.gain.value=G[n];g.connect(o);OUT=g;try{f(a)}finally{OUT=o}}}}

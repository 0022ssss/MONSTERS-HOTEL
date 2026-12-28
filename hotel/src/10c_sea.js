/* ---------- 海辺の環境音:寄せて返す波・海鳥・虫・噴水・プールの水音・汽笛 ---------- */
Object.assign(SND,{
 ding(){chime(988,.16,0,1.5);chime(784,.13,.42,1.8)},
 liftdoor(){nzz(0,.62,.1,'bandpass',380,620,.8,.12);steel(.05,.02,.5,.5);thud(.1,.6)},
 liftgo(){thud(.14);nzz(.04,.7,.09,'lowpass',140,260,.7,.25)},
 slidedoor(){nzz(0,.5,.09,'bandpass',700,1100,.7,.1);click(.05,.02,.7)},
 piano(f){const k=f||523;modal([[k,1.5,.8],[k*2.002,.9,.34],[k*3.01,.55,.16],[k*4.03,.3,.09]],.2,0,.0008);nzz(0,.012,.05,'bandpass',1600,1200,.8,.001)},
 dryer(){nzz(0,1.6,.12,'bandpass',900,1300,.6,.2);tone(210,1.5,.02,'sawtooth',230)},
 gull(){const n=2+(Math.random()*3|0);for(let i=0;i<n;i++){const t=i*qr(.24,.34),v=.05*(1-i*.12);tone(qr(1500,1750),.2,v,'triangle',qr(950,1100),t);tone(qr(3000,3400),.14,v*.3,'sine',2000,t)}},
 horn(){for(const f of[98,131])tone(f,2.6,.05,'sawtooth',f*.985)},
 splash(){nzz(0,.5,.2,'bandpass',1500,500,.5,.02);grains(12,.5,.14,900,3200,1.4,.05)}});
let seaN=null,gullT=5,hornT=60;
function seaInit(){if(seaN||!AC)return;const mk=(buf,ty,f,q)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const F=AC.createBiquadFilter();F.type=ty;F.frequency.value=f;F.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(F).connect(g).connect(master);s.start(0,Math.random());return{g,F}};seaN={low:mk(amb.brown,'lowpass',300,.4),w1:mk(amb.white,'bandpass',620,.45),w2:mk(amb.white,'bandpass',1500,.5),hiss:mk(amb.white,'highpass',3600,.5),ft:mk(amb.white,'bandpass',2300,.7),pool:mk(amb.brown,'bandpass',900,1.2)}}
function seaAmb(s,inn,t){if(!AC)return;seaInit();const p=_p,dS=Math.max(0,p.z+44),out=inn?(/Lobby|Restaurant|Lounge3/.test(zone||'')?.3:/^Room|Staff|Kitchen/.test(zone||'')?.2:.07):1,k=s*out*clamp(1-dS/95,.12,1)**1.4,late=E.hour<4.6?.6:1,sw=(q,o)=>Math.pow(.5+.5*Math.sin(T*.55+o),q);
 const S=(n,v,c=.25)=>n.g.gain.setTargetAtTime(v,t,c);S(seaN.low,k*.3*late*(.5+.5*sw(1,0)));S(seaN.w1,k*.05*late*(.2+sw(2,.4)));S(seaN.w2,k*.032*late*(.1+sw(4,.9)));S(seaN.hiss,k*.014*late*sw(6,1.7)*clamp(1-dS/40));
 const df=Math.hypot(p.x,p.z-14.6);S(seaN.ft,s*(inn?0:.05)*clamp(1-df/14)**2);const dp=Math.hypot(Math.max(0,Math.abs(p.x)-7),Math.max(0,Math.abs(p.z+27)-4));S(seaN.pool,s*(inn?0:.05)*clamp(1-dp/9)*(.6+.4*Math.sin(T*2.1)));
 if((gullT-=.016)<0){gullT=qr(5,15);if(s&&E.day>.3&&!inn)window.__sfx('gull',[p.x+qr(-18,18),8,p.z-qr(4,20)])}if((hornT-=.016)<0){hornT=qr(90,200);if(s&&E.night>.6)window.__sfx('horn',[-40,2,-90])}}

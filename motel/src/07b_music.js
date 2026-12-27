/* ============================================================
   MUSIC — BGM。音源ファイルは使わず、その場で演奏する(オリジナル曲)
   昼:のんびりしたラウンジ曲 / 夕方:同じ曲をゆっくり / 夜:オルゴール / 霊が近い:不穏な弦
   ============================================================ */
let BGV=.5;try{BGV=+(localStorage.getItem('mh_bgm')??.5)}catch(e){}
const MUS={bus:null,m:{},cur:null,next:0,i:0,calm:0};
const mf=n=>440*Math.pow(2,(n-69)/12);
/* 音色 */
function mNote(kind,n,t,d,v,out){const A=AC,o=A.createOscillator(),g=A.createGain(),F=A.createBiquadFilter(),f=mf(n);F.type='lowpass';o.frequency.value=f;o.connect(F).connect(g).connect(out);const G=g.gain;G.setValueAtTime(.0001,t);let end=t+d;
 if(kind==='ep'){o.type='triangle';F.frequency.setValueAtTime(1900,t);F.frequency.exponentialRampToValueAtTime(700,t+.5);G.linearRampToValueAtTime(v,t+.012);G.exponentialRampToValueAtTime(v*.32,t+Math.max(.25,d*.7));end=t+d+.35;const b=A.createOscillator(),bg=A.createGain();b.frequency.value=f*4;bg.gain.setValueAtTime(v*.16,t);bg.gain.exponentialRampToValueAtTime(.0001,t+.22);b.connect(bg).connect(out);b.start(t);b.stop(t+.25)}
 else if(kind==='bass'){o.type='triangle';F.frequency.value=420;G.linearRampToValueAtTime(v,t+.015);G.exponentialRampToValueAtTime(v*.35,t+d*.8);end=t+d+.08}
 else if(kind==='box'){o.type='sine';F.frequency.value=6000;G.linearRampToValueAtTime(v,t+.004);end=t+2.4;const b=A.createOscillator(),bg=A.createGain();b.frequency.value=f*3.01;bg.gain.setValueAtTime(v*.22,t);bg.gain.exponentialRampToValueAtTime(.0001,t+.5);b.connect(bg).connect(out);b.start(t);b.stop(t+.55)}
 else if(kind==='lead'){o.type='sine';F.frequency.value=3200;G.linearRampToValueAtTime(v,t+.03);G.setValueAtTime(v,t+d*.6);end=t+d+.25;const l=A.createOscillator(),lg=A.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.006,t+.4);l.connect(lg).connect(o.frequency);l.start(t);l.stop(end+.05);const b=A.createOscillator(),bg=A.createGain();b.type='triangle';b.frequency.value=f*2;bg.gain.setValueAtTime(.0001,t);bg.gain.linearRampToValueAtTime(v*.18,t+.03);bg.gain.exponentialRampToValueAtTime(.0001,end);b.connect(bg).connect(out);b.start(t);b.stop(end+.05)}
 else{/* pad / str */o.type='sawtooth';const s=kind==='str';F.frequency.value=s?1500:480;F.Q.value=.6;G.linearRampToValueAtTime(v,t+(s?.5:1.1));G.setValueAtTime(v,t+Math.max(1.1,d-.6));end=t+d+.9;const b=A.createOscillator();b.type='sawtooth';b.frequency.value=f*1.006;b.connect(F);b.start(t);b.stop(end+.05);if(s){const l=A.createOscillator(),lg=A.createGain();l.frequency.value=7.5;lg.gain.value=v*.45;l.connect(lg).connect(G);l.start(t);l.stop(end+.05)}}
 G.exponentialRampToValueAtTime(.0001,end);o.start(t);o.stop(end+.05)}
function mBrush(t,v,out,hi){const s=AC.createBufferSource(),F=AC.createBiquadFilter(),g=AC.createGain();s.buffer=amb.white;F.type=hi?'highpass':'bandpass';F.frequency.value=hi?7000:2600;F.Q.value=.6;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+(hi?.05:.16));s.connect(F).connect(g).connect(out);s.start(t,Math.random()*.7);s.stop(t+.2)}
/* モーテルの曲:ト長調・4拍子。c=[ベース, 和音], m=[音, 位置(8分), 長さ] */
const SONG={bpm:84,n:8,nk:0,form:[['A',1],['A',0],['B',1],['A',2],['B',0]],
 A:{c:[[43,[59,62,64,67]],[40,[59,62,64,67]],[45,[60,64,67]],[38,[60,64,66]],[43,[59,62,64,67]],[40,[56,62,64]],[45,[60,64,67]],[43,[59,62,64]]],
  m:[[[74,0,3],[71,3,1],[74,4,2],[76,6,2]],[[71,0,4],[67,5,1],[69,6,2]],[[72,0,3],[71,3,1],[69,4,2],[64,6,2]],[[66,0,4],[69,4,2],[72,6,2]],[[71,0,3],[74,3,1],[79,4,4]],[[76,0,2],[74,2,2],[71,4,2],[68,6,2]],[[69,0,2],[72,2,2],[71,4,1],[69,5,1],[66,6,2]],[[67,0,6]]]},
 B:{c:[[48,[59,64,67]],[48,[57,63,67]],[47,[57,62,66]],[40,[56,62,64]],[45,[60,64,67]],[38,[60,64,66]],[43,[59,62,64]],[38,[60,64,66]]],
  m:[[[76,0,4],[79,4,4]],[[75,0,4],[72,4,4]],[[74,0,3],[71,3,1],[69,4,4]],[[71,0,2],[68,2,2],[71,4,2],[74,6,2]],[[72,0,6],[71,6,1],[69,7,1]],[[66,0,2],[69,2,2],[72,4,4]],[[71,0,6]],[[69,4,2],[66,6,2]]]}};
const NIGHT=[[57,64,69,71,72],[53,60,65,69,76],[50,57,62,65,71],[52,59,64,68,69]];
/* 1小節ぶんを予約して、その長さ(秒)を返す */
function mBar(mood,i,t,out){const R=Math.random;
 if(mood==='night'){const c=NIGHT[i%4].map(n=>n+SONG.nk),b=1.05;mNote('pad',c[0],t,b*4,.028,out);mNote('pad',c[1],t,b*4,.02,out);const pat=[[0,3],[1,2],[2,4],[3,1]];for(const [k,q] of pat)if(R()<(k===0?1:.62))mNote('box',c[q]+12,t+k*b+(R()-.5)*.03,1,.05,out);if(i%4===3&&R()<.7)mNote('box',c[4]+24,t+b*3.5,1,.026,out);return b*4}
 if(mood==='ghost'){const b=.62,r=SONG.nk+45;mNote('str',r+24+(i%2),t,b*4,.017,out);mNote('str',r+25+(i%2),t,b*4,.013,out);for(let k=0;k<4;k++){if(k!==2||R()<.5)mNote('bass',r-12+[0,0,1,-1][k]*(i%2),t+k*b,.3,.13,out);mBrush(t+k*b+b/2,.012,out,1)}if(R()<.35)mNote('box',r+36+[0,1,6][RI(0,2)],t+b*RI(0,3),1,.035,out);return b*4}
 const eve=mood==='eve',b=60/(SONG.bpm*(eve?.82:1)),e=b/2,sw=k=>(k%2?.12*b:0),N=SONG.n,L=SONG.form.length*8,pos=i%L,sec=SONG.form[Math.floor(pos/8)],S_=SONG[sec[0]],[bass,ch]=S_.c[pos%8],lead=sec[1],out2=out;
 const hits=N===8?[[0,3],[3,2],[6,2]]:[[0,2],[2,2],[4,2]];hits.forEach(([k,l],q)=>{if(N===6&&q===0)return;if(eve&&q===2)return;for(const n of ch)mNote('ep',n,t+k*e+sw(k)+R()*.012,l*e*(eve?1.6:.9),(q?.02:.026)*(eve?.85:1),out2)});
 mNote('bass',bass,t,e*(N===8?3:4),.085,out);if(N===8)mNote('bass',bass+(R()<.5?7:12),t+4*e,e*3,.06,out);else if(R()<.4)mNote('bass',bass+7,t+4*e,e*1.6,.06,out);
 if(!eve){for(let k=0;k<N;k++)if(k%2===0)mBrush(t+k*e,k%4===2?.02:.008,out,k%4!==2);else if(R()<.6)mBrush(t+k*e+sw(k),.006,out,1)}
 if(lead)for(const [n,k,l] of S_.m[pos%8])mNote(lead===2?'box':'lead',n+(lead===2?12:0),t+k*e+sw(k)+R()*.01,l*e*.92,(lead===2?.034:.042)*(eve?.8:1),out);
 return N*e}
const moodNow=()=>{if(!started)return'day';if(drd>.3)MUS.calm=5;if(MUS.calm>0)return'ghost';const h=((S.h%24)+24)%24;return h>=6&&h<17.5?'day':h>=17.5&&h<22?'eve':'night'};
function musicTick(dt=.016,ahead=.5){if(!AC||!amb.white)return;const now=AC.currentTime;if(!MUS.bus){MUS.bus=AC.createGain();MUS.bus.gain.value=BGV*2.2;MUS.bus.connect(master);const w=AC.createGain();w.gain.value=.35;MUS.bus.connect(w).connect(amb.rev)}
 if(drd<.1)MUS.calm=Math.max(0,MUS.calm-dt);const md=BGV>0?moodNow():null;
 if(md!==MUS.cur){if(MUS.cur)MUS.m[MUS.cur].gain.setTargetAtTime(0,now,md==='ghost'?.25:.7);if(md){const g=MUS.m[md]||(MUS.m[md]=AC.createGain());if(!g.on){g.on=1;g.gain.value=0;g.connect(MUS.bus)}g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(1,now,md==='ghost'?.3:.9);MUS.next=now+(md==='ghost'?.2:1.4);MUS.i=0}MUS.cur=md}
 if(!md||paused)return;if(MUS.next<now-.05)MUS.next=now+.12;let g=0;while(MUS.next<now+ahead&&g++<400)MUS.next+=mBar(md,MUS.i++,MUS.next,MUS.m[md])}
addEventListener('pointerdown',()=>{audioInit();if(AC?.state==='suspended'&&!document.hidden)AC.resume()},{once:true});
window.__musicTick=musicTick;

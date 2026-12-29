/* ============================================================
   16c LIFE — 客の種類・朝食ビュッフェ・覆面調査員
   ============================================================ */
/* 種類ごとの料金・過ごし方(数字は選ばれやすさ)・見た目 */
const TY={tour:{n:'観光客',m:1,pub:.6,a:{pub:4,swim:2,shop:3,bar:1},l:[2,3,4,9,12,14,7]},biz:{n:'ビジネス客',m:1.05,pub:.32,a:{pub:5,bar:2,shop:1},l:[0,11,16,17]},rich:{n:'富裕層',m:1.3,pub:.5,a:{pub:3,bar:3,swim:2,shop:2},l:[1,6,10,20,18]},vac:{n:'バカンス客',m:1.12,pub:.72,a:{swim:5,bar:3,pub:2,shop:1},l:[8,14,15,9]},vip:{n:'VIP',m:2,pub:.5,a:{pub:3,bar:3,swim:2,shop:1},l:[18,19]}};
LOOKS.push({w:'shirt',top:0xd8643a,bot:0xe0cfa0,hs:'short',hc:2,short:1,hat:'sun',hatC:0xe6d6a0,shade:1,s:1.02,fat:1.08,stripe:0xf6dc9a},
 {w:'dress',top:0x3fa0a0,bot:0x3fa0a0,hs:'pony',hc:5,skirt:1,hat:'sun',hatC:0xf0e0b4,shade:1,s:.97,fat:.9,lip:1,bag:'hand'},
 {w:'suit',top:0x3a3a44,in:0xf0e8da,tie:0x3a3a44,bot:0x2f2f38,hs:'bun',hc:3,glass:1,skirt:1,lip:1,s:.97,fat:.92,bag:'brief',watch:1},
 {w:'suit',top:0x2f3f5a,in:0xf4efe2,tie:0xc09a3a,bot:0x28344a,hs:'side',hc:3,s:1.04,fat:1.0,bag:'brief',watch:1},
 {w:'suit',top:0xe9e2cf,in:0x2a2420,tie:0xd8b04a,bot:0xe2dac4,hs:'side',hc:4,mus:1,hat:'fedora',hatC:0xf0e8d4,s:1.05,fat:1.1,shade:1,watch:1},
 {w:'dress',top:0x7a1424,bot:0x7a1424,hs:'bun',hc:0,skirt:1,s:1.0,fat:.88,lip:1,pearl:1,scarf:0xd8b04a,bag:'hand'},
 {w:'cardigan',top:0x54243a,in:0xf2e2c4,bot:0x3a2430,hs:'curl',hc:4,skirt:1,glass:1,lip:1,s:.95,fat:1.15,old:1,pearl:1,bag:'hand'});
const TM=(g,k)=>(g.per==='rich'?k:1)*(g.ty==='vip'?1.8:1)*(S.evt('tips')?1.5:1);
const lookFor=ty=>{const used=Object.values(S.guests).map(g=>g.look%LOOKS.length),l=TY[ty].l,f=l.filter(i=>!used.includes(i));return PICK(f.length?f:l)+LOOKS.length*(ty==='vip'?0:RI(0,2))};
/* 水着:帽子と荷物を置き、素足になる */
const SWC=[0xe0503a,0x2f7d9a,0xe0a83a,0x3f8a5a,0x7a3a6a,0x20507a];
const swimLook=(o,n)=>({skin:o.skin,hair:o.hair,hs:o.hs,hc:o.hc,lip:o.lip,s:o.s,fat:o.fat,old:o.old,beard:o.beard,mus:o.mus,glass:o.glass,w:'swim',sw:1,short:1,top:o.lip?SWC[n%6]:o.skin,bot:SWC[(n*5+1)%6]});
/* いまの時間と好みから、次にすることを選ぶ */
function* activity(g){const h=hourOf(),a=TY[g.ty||'tour'].a,o=[];for(const k in a){if(k==='swim'&&(!poolOpen()||h<8.5||h>19||g.used.pool>1||S.h>g.outAt-1.4||swimmers().length>3))continue;if(k==='bar'&&(!poolOpen()||h<9||h>20))continue;if(k==='shop'&&(g.shp||h<8.5||h>20.5))continue;for(let i=0;i<a[k];i++)o.push(k)}
 const k=PICK(o)||'pub';if(k==='swim'){yield* swim(g);return 1}if(g.sw)yield* changeTo(g,0);if(g.panic)return 1;if(g.inr)yield* leaveRoom(g);if(k==='bar'){yield* barSeat(g);return 1}if(k==='shop'){g.shp=1;yield* shopping(g);return 1}yield* pubSpot(g);return 0}

/* ---------- 朝食ビュッフェ ---------- */
const POPW={toast:3,egg:3,bacon:3,saus:2,cake:2,fruit:2};
function bufWant(g){const m=BMENU(),f=m.filter(k=>POPW[k]),o=[],n=g.per==='glut'?4:CHANCE(.45)?3:2;while(o.length<Math.min(n,f.length)){const w=[];for(const k of f)if(!o.includes(k))for(let i=0;i<POPW[k];i++)w.push(k);o.push(PICK(w))}o.sort((a,b)=>BUF[a].x-BUF[b].x);o.push(PICK(['coffee','juice','coffee']));return o}
const TB=p=>[p.x+Math.sin(p.yaw)*.46,FA+.757,p.z+Math.cos(p.yaw)*.46,p.yaw];
function* buffet(g){yield* standUp(g);if(g.sw)yield* changeTo(g,0);if(g.inr)yield* leaveRoom(g);g.ph='meal';const got={};let miss=0,lack=[];for(const k0 of bufWant(g)){let k=k0;const st=()=>[BUF[k].x,-12.0];
  if(!(yield* walk(g,...st(),FA,{yaw:0,an:Object.keys(got).length?'tray':undefined})))continue;if(g.panic)return;
  let w=0;if(!bufN(k)){say(g,`${DISH[k].n}、もうないみたいですね……。`);S.stat.lack=k;while(!bufN(k)&&w<11&&!g.panic&&bufOpen())w+=yield}if(g.panic)return;
  if(!bufN(k)){miss++;lack.push(k);const alt=BMENU().find(q=>bufN(q)&&!got[q]&&!!POPW[q]===!!POPW[k]);if(!alt)continue;k=alt;yield* walk(g,...st(),FA,{yaw:0,an:'tray'});if(!bufN(k))continue}
  got[k]=bufQ(k);S.buf[k].n--;g.arm=T+.7;g.trf=Object.keys(got);fx('dish',at3(g.x,g.z-0,FA+1));yield* wait(1.1)}
 const n=Object.keys(got).length;if(!n){g.trf=null;g.ate=1;g.ph='stay';g.sat.food=1.4;g.ev.push('nofood');rate('food',1.4,.12);say(g,'朝食が何もないなんて……。');return}
 const used=Object.values(S.guests).filter(q=>q!==g&&/^Restaurant/.test(q.seat||'')).map(q=>q.seat);let c=FSEAT.filter(p=>!used.includes(p.id));const fr=c.filter(p=>!used.some(u=>u.slice(0,18)===p.id.slice(0,18)));if(fr.length)c=fr;const p=PICK(c);if(p){g.seat=p.id;const q=seatStand(p)||[p.x,p.z];yield* walk(g,q[0],q[1],FA,{an:'tray'});if(g.panic){g.trf=null;return}g.trf=null;g.tb=servedAt(TB(p));const it=spawn('tray',g.tb[0],g.tb[1],g.tb[2],{food:{...got}},{r:g.tb[3],at:'table:'+p.id});fx('dish',at3(g.x,g.z,FA+1));g.seat=p.id;yield* sitOn(g,p.x,p.z,FA,p.yaw,'eat');
  const v=Object.values(got),q3=v.reduce((a,b)=>a+b,0)/v.length,cold=Object.entries(got).some(([k,q])=>q<2&&!/juice|fruit|coffee/.test(k));g.sat.food=clamp(2.25+q3*.9-miss*.5+(UP('warm')?.1:0),1,5);if(cold)g.ev.push('cold');else if(miss>1)g.ev.push('bufout');else if(q3>2.6&&!miss)g.ev.push('buf');say(g,cold?'……冷めていますね。':miss?'もう少し種類が残っていると嬉しいです。':q3>2.6?PICK(['出来たてでおいしい！','種類が多くて迷いました。']):'いただきます。');rate('food',g.sat.food,.13);money(Object.keys(got).reduce((a,k)=>a+Math.round(DISH[k].p*.55),0),atA(g),'food');
  yield* wait(RR(9,13));if(S.items[it.id]&&!it.by)it.d={dirty:1,mug:got.coffee?1:0};yield* standUp(g)}g.trf=null;g.ate=1;g.ph='stay'}
/* ---------- 覆面調査員の結果 ---------- */
function inspResult(g,st){const q=g.sat,R=[['清潔さ',q.clean],['接客',q.serve],['朝食・食事',q.food],['設備',q.equip],['安全性',q.safe],['プール',q.pool??poolQ()]],s=v=>'★'.repeat(Math.round(clamp(v,1,5)))+'☆'.repeat(5-Math.round(clamp(v,1,5)));const bonus=st>=5?380:st>=4?220:0;if(bonus)money(bonus,[-6.6,1.4,-3.9],'審査');for(const [k,i] of[['clean',0],['serve',1],['food',2],['equip',3],['safe',4],['pool',5]])rate(k,R[i][1],.1);fx('!insp',null,[g.name,R.map(([n,v])=>n+'　'+s(v)).join('\n'),bonus]);note(st>=4?`${g.name}様は覆面調査員だった！ 総合 ★${st}`:`${g.name}様は覆面調査員だった……。総合 ★${st}`,st>=4?'good':'bad')}

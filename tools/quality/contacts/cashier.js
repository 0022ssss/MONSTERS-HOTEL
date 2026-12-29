const g=t.newGuest();Object.assign(g,{x:ME.x+.5,z:ME.z,hid:0,ph:'pay',room:0,y:ME.y});S.queue=[g.id];
const total=S.total.guests,m=S.money;
const first=t.doAct(ME,'guest:'+g.id),p=S.money;
let dup=0;for(let i=1;i<8;i++)if(t.doAct(ME,'guest:'+g.id))dup++;
t.settle(g,null);
const r=[first,p>m,dup,S.money-p,S.total.guests-total];
if(t.trait){g.ph='stay';g.buy=31;g.it_='test';for(let i=0;i<8;i++)t.doAct(ME,'guest:'+g.id);r.push(S.money-p)}
return r

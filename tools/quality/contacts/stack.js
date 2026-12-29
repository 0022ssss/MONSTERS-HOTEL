const i=S.items.tray0,b=S.items.tray1;
const a={...ME,held:null,held2:null,cart:null},start=i.y;
t.take(a,i);const y=b.y;t.goHome(t.release(a));return [start,y,b.y]

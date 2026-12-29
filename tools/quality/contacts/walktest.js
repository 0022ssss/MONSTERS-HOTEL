const old=[pl.x,pl.z];
const key=(code,d)=>document.body.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{bubbles:true,code}));
key('KeyW',1);adv(.68);key('ShiftLeft',1);adv(.24);key('Space',1);adv(.18);let h=pl.y;key('Space',0);key('ShiftLeft',0);key('KeyW',0);adv(.78);return [+Math.hypot(pl.x-old[0],pl.z-old[1]).toFixed(2),+(h-pl.y).toFixed(3),pl.ground]

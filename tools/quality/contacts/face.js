let a=[];for(let n=0;n<6;n++){let o=t.human(t.guestLook(n)),J=o.userData.J;for(let st of ['stand','walk','lie','sit','eat','cower']){J.hx=2;J.hy=-3;t.animHuman(o,st,2,.8,0);const g={sg:4,mim:false,an:st};if(t.trait)t.trait(g,o,J);const {x,y,z}=J.head.rotation;if(!Number.isFinite(x+y+z)||Math.abs(x)>.501||Math.abs(y)>.721||z!==0)a.push([st,x,y,z]);}}
let normal=0;if(t.IS)for(let j=0;j<1000;j++)if(t.IS()&4)normal++;
return [a.length,normal,a.slice(0,2)]

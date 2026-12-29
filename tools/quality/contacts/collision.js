const a=colliders.filter(c=>c.tag==='floor'&&c.on).sort((a,b)=>b.y1-a.y1);const test=[],ceil=[];
for(let c of a){for(const d of [.5,.2,.8]){const x=c.x0+(c.x1-c.x0)*d,z=c.z0+(c.z1-c.z0)*.5;
 Object.assign(pl,{x,z,y:c.y1+.04,vy:-12,vx:0,vz:0,ground:false});t.resolve();if(Math.abs(pl.x-x)+Math.abs(pl.z-z)>.01)continue;move(.05);test.push([x,c.y1,z,pl.y]);break}if(test.length>20)break}
return test.map(p=>p.map(x=>+x.toFixed(2)))

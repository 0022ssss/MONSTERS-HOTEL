let c={x0:pl.x-1,x1:pl.x+1,z0:pl.z-1,z1:pl.z+1,y0:pl.y+1.81,y1:pl.y+1.91,on:true,tag:'floor'};
let cs=t.near?t.near(pl.x,pl.z):colliders;cs.push(c);let y=pl.y;pl.ground=false;pl.vy=4.1;move(.05);cs.pop();return [+(pl.y-y).toFixed(3),pl.vy]

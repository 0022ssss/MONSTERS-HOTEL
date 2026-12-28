from tl import *
JS=r"""()=>{const t=__test,R=.22,ST=.34,S=.15;
 for(const d of t.DOORS){const l=d.leaf;l.userData.toggle(true,true)}
 for(const r of t.ROOMS_)r.balc&&r.balc.set(true);t.root.getObjectByName('Lounge4_Deck_2_SlidePane').userData.act.use();t.root.getObjectByName('Lounge4_Deck_3_SlidePane').userData.act.use();t.root.getObjectByName('Delivery_Shutter_Curtain').userData.act.use();adv(2);
 t.root.updateMatrixWorld(true);
 const free=(x,z,y)=>{for(const c of t.near(x,z)){if(!c.on||c.y1<=y+ST||c.y0>=y+1.72||/_Leaf$/.test(c.tag))continue;const cx=Math.max(c.x0,Math.min(x,c.x1)),cz=Math.max(c.z0,Math.min(z,c.z1));if((x-cx)**2+(z-cz)**2<R*R)return false}return true};
 const gr=(x,z,y)=>{let g=t.groundAt(x,z,y);if(!t.inHole(x,z)||g<-8)g=Math.max(g,t.hgt(x,z));return g};
 const seen=new Set(),Q=[[0,13,.0]],hit={},key=(i,j,y)=>i+','+j+','+Math.round(y*1.6);const push=(x,z,y)=>{const i=Math.round(x/S),j=Math.round(z/S),k=key(i,j,y);if(seen.has(k))return;seen.add(k);Q.push([i*S,j*S,y])};Q.length=0;push(0,13,0);let n=0;
 while(n<Q.length&&n<900000){const [x,z,y]=Q[n++];const k=t.zoneOf({x,y:y+1.6,z})||t.placeName({x,y:y+1.6,z},null);(hit[k]=hit[k]||{n:0,y0:99,y1:-99}).n++;hit[k].y0=Math.min(hit[k].y0,y);hit[k].y1=Math.max(hit[k].y1,y);
  for(const [a,b] of[[S,0],[-S,0],[0,S],[0,-S]]){const X=x+a,Z=z+b;if(X<-34||X>66||Z>26||Z<-60)continue;const g=gr(X,Z,y);if(g<y-.5||g>y+ST)continue;if(!free(X,Z,g))continue;push(X,Z,g)}}
 const hi={};for(const [x,z,y] of Q){if(y>.6&&t.placeName({x,y:y+1.6,z},t.zoneOf({x,y:y+1.6,z}))==='前庭'){const k=Math.round(x)+','+Math.round(z)+','+y.toFixed(1);hi[k]=1}}window.HI=Object.keys(hi).slice(0,40);const miss=Object.keys(t.zones).filter(k=>!hit[k]&&!/^Lift/.test(k));return{n,miss,hit:Object.fromEntries(Object.entries(hit).map(([k,v])=>[k,[v.n,+v.y0.toFixed(2),+v.y1.toFixed(2)]]))}}"""
def f(pg,shot):
    r=pg.evaluate(JS);print(r['n'],'MISS',r['miss']);print({k:v for k,v in r['hit'].items() if v[0]<200});print(pg.evaluate('HI'))
run(f)

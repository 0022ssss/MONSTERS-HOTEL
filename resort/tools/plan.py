from tl import *
from PIL import Image,ImageDraw,ImageFont
# 階の平面図: python3 plan.py out.png y x0 x1 z0 z1 [R]   白=通れる 橙=幅が足りない 赤系=物
JS=r"""([y,x0,x1,z0,z1])=>{const t=__test;for(const d of t.DOORS)d.leaf.userData.toggle(true,true);t.root.traverse(o=>{if(/_BathDoor_Leaf$/.test(o.name))o.userData.toggle(true,true)});for(const r of t.ROOMS_)r.balc&&r.balc.set(true);adv(2);t.root.updateMatrixWorld(true);
const cs=t.colliders.filter(c=>c.on&&c.y1>y+.34&&c.y0<y+1.72&&c.x1>x0&&c.x0<x1&&c.z1>z0&&c.z0<z1&&!(c.tag==='floor'&&c.y1<y+.75)).map(c=>[c.x0,c.x1,c.z0,c.z1,c.tag||(c.o&&c.o.name)||'?']);
const Z=Object.keys(t.zones).map(k=>{const b=t.zones[k].box||t.zones[k].b;return[k,JSON.stringify(b||null)]});return[cs,Z]}"""
def f(pg,shot):
    a=sys.argv;y,x0,x1,z0,z1=[float(v) for v in a[2:7]];R=float(a[7]) if len(a)>7 else .45
    cs,Z=pg.evaluate(JS,[y,x0,x1,z0,z1]);S=int(a[8]) if len(a)>8 else 60
    W,H=int((x1-x0)*S),int((z1-z0)*S);im=Image.new('RGB',(W,H),'#ffc98a');d=ImageDraw.Draw(im)
    import cv2,numpy as np
    m=np.zeros((H,W),np.uint8)
    for c in cs: cv2.rectangle(m,(int((c[0]-x0)*S),int((c[2]-z0)*S)),(int((c[1]-x0)*S),int((c[3]-z0)*S)),255,-1)
    dt=cv2.distanceTransform(255-m,cv2.DIST_L2,5)/S
    ar=np.array(im);ok=(dt>=R).astype(np.uint8);k=int(R*S);el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,2*k+1));op=cv2.dilate(ok,el);ar[op>0]=(255,255,255);im=Image.fromarray(ar);d=ImageDraw.Draw(im)
    F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
    for c in cs:
        w=c[4] in('wall','glass','balcony','rail','pillar','hearth')
        d.rectangle([(c[0]-x0)*S,(c[2]-z0)*S,(c[1]-x0)*S,(c[3]-z0)*S],fill='#555' if w else '#e8a0a0',outline='#333')
        if not w:
            n=c[4].split('_');d.text(((c[0]-x0)*S+1,(c[2]-z0)*S),('_'.join(n[1:]) or c[4])[:14],fill='#000',font=F)
    for v in range(int(x0),int(x1)+1): d.text(((v-x0)*S,0),str(v),fill='#00f',font=F)
    for v in range(int(z0),int(z1)+1): d.text((0,(v-z0)*S),str(v),fill='#00f',font=F)
    im.save('/home/claude/resort/s/'+a[1])
run(f)

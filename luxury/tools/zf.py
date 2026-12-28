"""面のちらつき(同じ場所に重なった面)を、わずかに視点をずらした2枚の差で探す"""
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from tl import *
import io
from PIL import Image,ImageChops
import numpy as np
def f(pg,shot):
    V=pg.evaluate("()=>[...__test.JUMP,...__test.ROOMS_.map(__test.roomJump)].map((j,i)=>i)")
    pg.evaluate("()=>{__test.setTime(19.5);window.JJ=[...__test.JUMP,...__test.ROOMS_.map(__test.roomJump)];window.pic=(i,d,yo)=>{const t=__test;if(!d){t.jump(JJ[i]);t.pl.yaw+=yo;adv(.8)}t.cam.position.x+=d;t.cam.position.y+=d*.7;t.cam.updateMatrixWorld();t.renderer.render(t.scene,t.cam);return t.renderer.domElement.toDataURL('image/png')};__test.renderer.shadowMap.autoUpdate=false}")
    import base64
    im=lambda s:np.asarray(Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGB')).astype(int)
    for yo in(0,2.6):
        for i in V:
            a=im(pg.evaluate("([i,y])=>pic(i,0,y)",[i,yo]));b=im(pg.evaluate("i=>pic(i,.0012,0)",i));d=np.abs(a-b).max(2)>42;d[:0]=0;n=d.sum()
            # 密集している所だけ数える
            k=d[:d.shape[0]//20*20,:d.shape[1]//20*20].reshape(d.shape[0]//20,20,-1,20).sum((1,3));m=(k>70)
            if m.sum()>0:
                y,x=np.argwhere(k==k.max())[0];print(pg.evaluate("i=>JJ[i][0]",i),yo,int(n),'cells',int(m.sum()),'at',int(x*20+10),int(y*20+10));Image.fromarray(a.astype('uint8')).save(OUT+'zf_%d_%d.png'%(i,int(yo)))
run(f,w=900,h=520)

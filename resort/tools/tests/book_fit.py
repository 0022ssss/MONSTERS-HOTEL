import sys;sys.path.insert(0,'/home/claude/bk');import tl
F={'1':'index.html','2':'inn-standalone.html','3':'hotel-standalone.html','4':'resort-standalone.html'}
for n in '1234':
    tl.PAGE='/home/claude/monsters-hotel/dist/'+F[n]
    def f(pg,shot):
        for w,h in((1100,640),(1920,1000),(390,780),(360,640),(820,1100),(740,340)):
            pg.set_viewport_size({'width':w,'height':h})
            r=pg.evaluate("""()=>{const b=__test.book,bad=[],A=Element.prototype.animate;Element.prototype.animate=null;for(const k of['ops','cook']){b(k);const one=b.st().one;for(let i=0;i<=b.BK[k].tp.length;i++)for(const s of one?[0,1]:[0]){b.go(i,s);for(const e of document.querySelectorAll('#book .in')){const no=e.querySelector('.no');const d=e.scrollHeight-e.clientHeight;if(d>8)bad.push(k+' '+(i?b.BK[k].tp[i-1].id:'目次')+(one?s:'')+' '+d)}}b.close()}Element.prototype.animate=A;return bad}""")
            print(n,w,h,r)
    tl.run(f,q='low',w=1100,h=640)

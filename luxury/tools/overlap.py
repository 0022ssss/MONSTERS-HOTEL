"""家具・品物どうしの重なりと、壁へのめり込みを調べる(まとめる前の形で測る)"""
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from tl import *
X=r"""window.__chkNeed=1;"""
JS=r"""()=>window.__ov"""
def f(pg,shot):
    r=pg.evaluate(JS)
    print(len(r['pair']),'pairs');[print(' ',x) for x in r['pair'][:140]]
    print(len(r['wall']),'walls');[print(' ',x) for x in r['wall'][:90]]
    print(len(r['float']),'float');[print(' ',x) for x in r['float'][:60]]
if __name__=='__main__': run(f,extra=X)

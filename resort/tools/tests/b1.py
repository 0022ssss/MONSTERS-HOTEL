from tl import *
def f(pg,shot):
    print(pg.evaluate("()=>({err:window.__err,cells:__test.NAV.cells,ia:__test.IA.length})"))
    pg.evaluate("()=>{adv(1);}");shot('b1')
    print(pg.evaluate("()=>JSON.stringify(__test.taskList().map(t=>t.txt))"))
run(f)

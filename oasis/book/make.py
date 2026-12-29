"""ランク1〜4の本(shared/90_book.js)の仕組みを、そのままランク5で使う。元のファイルは変えない。"""
import re,os,base64,sys
D=os.path.dirname(os.path.abspath(__file__))
def make():
    s=open(D+'/../../shared/90_book.js').read();art=open(D+'/art.js').read();txt=open(D+'/text.js').read()
    def sub(a,b,n=1):
        nonlocal s
        assert s.count(a)>=1,('90_book.js の形が変わりました',a[:60]);s=s.replace(a,b) if n<0 else s.replace(a,b,n)
    i=s.index('const opsBook=');j=s.index('return show})();')+len('return show})();');s=s[i:j]
    a=s.index('/* ---------- 運用書の中身');b=s.index("const h=(t,c,x,...k)=>");s=s[:a]+art+txt+s[b:]
    sub('BOOK_STAGE','5')
    k0=s.index('function lead(k){');k1=s.index('const cancelAnimationFrame=');s=s[:k0]+"function lead(k){close();const t=tasks().find(t=>t.id===k);if(t){guide={id:k,t};gdT=0;gToast('案内：'+t.n)}}\n"+s[k1:]
    # 見出しが7つのとき、右の札を詰める
    sub('${17+j*13.2}','${17+j*(B().gn.length>6?11.7:13.2)}');sub("b.style.setProperty('--c',B().gc[j]);","b.style.setProperty('--c',B().gc[j]);if(!one&&B().gn.length>6)b.style.height='calc(var(--h)*11.1)';")
    sub('/6.4)','/7.4)')
    sub('N<48?2.75:2.5','N<48?2.75:2.32')
    # 盛り付けた絵は湯気を出さない
    sub('/^(juice|ice|salad|fruitp|sand)$/','/juice|^(lemonade|mocktail|hummus|pistaice|pistachoco|datechoco|mangoparfait|fruitplate|cheesecake|baklava|cocopudding|shawarma)$/')
    return s,art+txt+s
def font(all_):
    from fontTools import subset
    ch=''.join(sorted(set(all_)));o=subset.Options();o.flavor='woff2';o.layout_features=['*'];f=subset.load_font(os.environ.get('YOMOGI','/tmp/yom/x/package/400Regular/Yomogi_400Regular.ttf'),o);cm=f.getBestCmap();miss=[c for c in ch if ord(c)>0x2000 and ord(c) not in cm];q=subset.Subsetter(o);q.populate(text=ch);q.subset(f);subset.save_font(f,D+'/yomogi-oasis.woff2',o);print('font',os.path.getsize(D+'/yomogi-oasis.woff2'),'無い字:',''.join(miss))
def book(extra=''):
    s,t=make();return (s+'\nif(window.__test)window.__test.book=opsBook;').replace('/*__YOMOGI__*/',base64.b64encode(open(D+'/yomogi-oasis.woff2','rb').read()).decode())
if __name__=='__main__':
    s,t=make();import glob;font(t+''.join(open(f).read() for f in [D+'/../src/'+n for n in('14b_models.js','05a_plan.js','15a_guest.js','18a_task.js','18b_tour.js')]))

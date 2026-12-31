"""src をまとめて dist/ に出力する。使い方: python3 build.py"""
import base64, glob, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.makedirs('dist', exist_ok=True)

STAGE = {'motel': 1, 'inn': 2, 'hotel': 3, 'resort': 4}

STAGE = {'motel': '1', 'inn': '2', 'hotel': '3', 'resort': '4'}


def order(game):
    """共通の 60〜69 は、動かない物をまとめる *_batch.js の直前に入れる(まとめて描けるように)"""
    fs = sorted(glob.glob(f'{game}/src/[0-9]*.js'))
    i = next(i for i, f in enumerate(fs) if f.endswith('z_batch.js'))
    return fs[:i] + sorted(glob.glob('shared/[67]*.js')) + fs[i:]


def shared(game):
    """どの建物でも使う部分(本・セーブ・到着)。手書き文字のフォントもここで埋め込む"""
    font = base64.b64encode(open('shared/yomogi-subset.woff2', 'rb').read()).decode()
    js = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob('shared/[89]*.js')))
    return js.replace('/*__YOMOGI__*/', font).replace('BOOK_STAGE', str(STAGE[game]))

def page(game):
    js = ''.join(open(f, encoding='utf-8').read() + '\n' for f in order(game)).replace('BOOK_STAGE', STAGE[game]) + shared(game)
    template = open(f'{game}/src/index.tpl.html', encoding='utf-8').read()
    template = template.replace('/*__LOAD_STYLE__*/', open('shared/loading.css', encoding='utf-8').read())
    return template.replace('/*__DIR__*/', open('motel/src/director.js', encoding='utf-8').read() + '\n' + open('shared/home.js', encoding='utf-8').read()).replace('/*__SRC__*/', js)

def write(name, text):
    open(f'dist/{name}', 'w', encoding='utf-8').write(text)

write('index.html', page('motel'))
# ランクアップしたときに、同じページの中で読み込むファイル(建物ごとに .html と .js)
for game in ('inn', 'hotel', 'resort'):
    text = page(game)
    write(f'{game}-standalone.html', text)
    m = re.search(r'<script type="module">\n(.*)</script></body></html>', text, re.S)
    write(f'{game}.js', m.group(1))
    write(f'{game}.html', text[:m.start()] + '</body></html>')
# ランク5は oasis/build.sh が作った1枚(単体の確認版にもなる)を、同じように2つに分ける
text = open('oasis/dist/index.html', encoding='utf-8').read()
m = re.search(r'<script type="module">\n(.*)</script></body></html>', text, re.S)
write('oasis.js', m.group(1))
# 直接開かれたときは、確認用の入口へ案内する(ゲームから読み込むときは、この印は外される)
write('oasis.html', text[:m.start()] + "<script>location.replace('/?stage=oasis')</script></body></html>")
print('dist/ を更新しました')

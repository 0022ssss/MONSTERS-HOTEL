"""src をまとめて dist/ に出力する。使い方: python3 build.py"""
import glob, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.makedirs('dist', exist_ok=True)

def page(game):
    js = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(f'{game}/src/[0-9]*.js')))
    return open(f'{game}/src/index.tpl.html', encoding='utf-8').read().replace('/*__DIR__*/', open('motel/src/director.js', encoding='utf-8').read()).replace('/*__SRC__*/', js)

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
print('dist/ を更新しました')

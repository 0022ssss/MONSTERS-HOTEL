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
inn = page('inn')
write('inn-standalone.html', inn)
# モーテルからランクアップしたときに、同じページの中で読み込む2ファイル
m = re.search(r'<script type="module">\n(.*)</script></body></html>', inn, re.S)
write('inn.js', m.group(1))
write('inn.html', inn[:m.start()] + '</body></html>')
print('dist/ を更新しました')

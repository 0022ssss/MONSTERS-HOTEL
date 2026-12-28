"""手書き文字(Yomogi, SIL OFL)から、本で使う字だけを取り出す。
使い方: python3 shared/make_font.py Yomogi-Regular.ttf   (要 fonttools, brotli)
本の文章を直して字が増えたときだけ実行する"""
import glob, os, subprocess, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s = open('90_book.js', encoding='utf-8').read()
# 業務の一覧から出る地名など、画面に出うる言葉も入れる
import re
for f in glob.glob('../*/src/1[5-8]*.js'):
    for q in open(f, encoding='utf-8'):
        if re.search(r"add\('|\.wh=|FTAG|FLN|omPlace|const RQ|SPB|SNA", q): s += ''.join(re.findall(r"['`][^'`]*['`]", q))
s += ''.join(chr(c) for r in ((0x20, 0x7f), (0x3041, 0x3097), (0x30a1, 0x30ff)) for c in range(*r)) + '…・「」、。！？（）　〜ー＊'
open('/tmp/_ch.txt', 'w', encoding='utf-8').write(''.join(sorted(set(s))))
subprocess.run(['pyftsubset', sys.argv[1], '--text-file=/tmp/_ch.txt', '--flavor=woff2', '--output-file=yomogi-subset.woff2', '--layout-features='], check=True)
print(os.path.getsize('yomogi-subset.woff2'), 'bytes')

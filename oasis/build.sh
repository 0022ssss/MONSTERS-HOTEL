#!/bin/bash
# RANK 5 ステージの単独プレビューを組み立てる(ランク1〜4のファイルには触れない)
# 本の文字を増やしたときは python3 book/make.py で字体を作り直す
cd "$(dirname "$0")"; mkdir -p dist; python3 - <<'P'
import glob,sys
sys.path.insert(0,'book');sys.dont_write_bytecode=True
from make import book
fs=sorted(glob.glob('src/*.js'));L=[]
for f in fs:
    if f.endswith('18d_pc.js'): L.append(open('../resort/src/10b_music.js').read())
    if f.split('/')[-1]>'20' and book: L.append(book());book=None
    L.append(open(f).read())
s=''.join(x+'\n' for x in L)
open('dist/index.html','w').write(open('index.tpl.html').read().replace('/*__HOME__*/',open('../shared/home.js').read()).replace('/*__SRC__*/',s))
open('dist/_check.mjs','w').write("import * as THREE from 'three';\n"+s)
P
node --check dist/_check.mjs && ls -la dist/index.html | awk '{print $5}'

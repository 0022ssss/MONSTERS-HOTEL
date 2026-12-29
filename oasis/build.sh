#!/bin/bash
# RANK 5 ステージの単独プレビューを組み立てる(ランク1〜4のファイルには触れない)
cd "$(dirname "$0")"; mkdir -p dist; python3 - <<'P'
import glob
fs=sorted(glob.glob('src/*.js'))
s=''.join(open(f).read()+'\n' for f in fs)
open('dist/index.html','w').write(open('index.tpl.html').read().replace('/*__SRC__*/',s))
open('dist/_check.mjs','w').write("import * as THREE from 'three';\n"+s)
P
node --check dist/_check.mjs && ls -la dist/index.html | awk '{print $5}'

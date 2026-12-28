#!/bin/bash
# RANK 4 MONSTERS RESORT を1枚のHTMLに組み立てる(ランク1〜3のファイルには触れない)
cd "$(dirname "$0")"; mkdir -p dist; python3 - <<'P'
import glob
F=sorted(glob.glob('src/*.js'),key=lambda f:f.split('/')[-1]);i=next(i for i,f in enumerate(F) if f.endswith('z_batch.js'));F=F[:i]+sorted(glob.glob('../shared/[67]*.js'))+F[i:]
s=''.join(open(f).read()+'\n' for f in F)
import base64
R='../shared/'
s+=''.join(open(f).read()+'\n' for f in sorted(glob.glob(R+'[89]*.js'))).replace('/*__YOMOGI__*/',base64.b64encode(open(R+'yomogi-subset.woff2','rb').read()).decode()).replace('BOOK_STAGE','4')
open('dist/index.html','w').write(open('src/index.tpl.html').read().replace('/*__SRC__*/',s))
open('dist/_check.mjs','w').write("import * as THREE from 'three';\n"+s)
P
node --check dist/_check.mjs && rm dist/_check.mjs && wc -c dist/index.html

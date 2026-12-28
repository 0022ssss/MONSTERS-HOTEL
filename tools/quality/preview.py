"""確認用プレビュー版を preview/ に作る。dist と同じ中身に、タイトル画面で建物を選べる帯だけを足す(公開版には入らない)"""
import os,shutil
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));D='/home/claude/q/preview/';shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
for f in ['inn.html','inn.js','hotel.html','hotel.js','resort.html','resort.js']:shutil.copy('dist/'+f,D+f)
t=open('dist/index.html',encoding='utf-8').read()
bar='''<style>#pvbar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;align-items:center;background:#17130fe8;color:#f3e6c8;padding:10px 14px;border-radius:12px;font:14px/1.4 sans-serif;max-width:94vw}#pvbar button{font:inherit;color:inherit;background:#3a2c1f;border:1px solid #8a6a44;border-radius:8px;padding:8px 12px;min-height:40px;cursor:pointer}#pvbar button[aria-pressed=true]{background:#8a3a2c}body[data-mode=play] #pvbar{display:none}</style>
<script>addEventListener('DOMContentLoaded',()=>{const b=document.createElement('div');b.id='pvbar';let s='1';try{s=localStorage.getItem('mh_stage')||'1'}catch(e){}b.append('確認版：建物を選ぶ');['モーテル','宿屋','ホテル','リゾート'].forEach((n,i)=>{const q=document.createElement('button');q.textContent=n;q.setAttribute('aria-pressed',String(i+1)===s);q.onclick=()=>{try{localStorage.setItem('mh_stage',String(i+1))}catch(e){}location.reload()};b.append(q)});document.body.append(b)})</script>'''
i=t.index('</head>');open(D+'index.html','w',encoding='utf-8').write(t[:i]+bar+t[i:])
print({f:os.path.getsize(D+f) for f in sorted(os.listdir(D))})

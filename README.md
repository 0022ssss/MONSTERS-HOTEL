# MONSTERS HOTEL

森の中の小さなモーテルを経営しながら、夜に現れる霊を祓う、一人称視点の3Dブラウザゲーム（three.js）。
モーテルで評価★4.2以上と$1,200を用意すると、2階建ての宿屋「MONSTERS INN」へランクアップできます。

| 場所 | 内容 |
|---|---|
| `motel/src` | ランク1 モーテル |
| `inn/src` | ランク2 宿屋 |
| `build.py` | `src` をまとめて `dist` を作る |
| `dist/index.html` | ゲーム本体（モーテルから開始） |
| `dist/inn.html` `dist/inn.js` | ランクアップ後に読み込む宿屋 |
| `dist/inn-standalone.html` | 宿屋だけで遊ぶ単独版 |

## 動かし方

```
python3 build.py
python3 -m http.server -d dist
```

ブラウザで http://localhost:8000 を開きます。`index.html` を直接開くと、宿屋への移動が動きません。

友達との協力プレーは Claude のアーティファクトの機能を使っているため、Claude 上のページでだけ動きます。

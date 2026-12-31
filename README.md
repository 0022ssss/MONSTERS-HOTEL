# MONSTERS HOTEL

森の中の小さなモーテルを経営しながら、夜に現れる霊を祓う、一人称視点の3Dブラウザゲーム（three.js）。
モーテルで評価★4.2以上と$1,200を用意すると、2階建ての宿屋「MONSTERS INN」へ、
宿屋で評価★4.3以上と$2,500を用意すると、海辺の3階建て「MONSTERS HOTEL」へランクアップできます。

| 場所 | 内容 |
|---|---|
| `motel/src` | ランク1 モーテル |
| `inn/src` | ランク2 宿屋 |
| `hotel/src` | ランク3 海辺の3階建てホテル |
| `resort/src` | ランク4 雪山の4階建てリゾート |
| `server.cjs` `render.yaml` | 協力プレー用サーバーと設定 |
| `build.py` | `src` をまとめて `dist` を作る |
| `dist/index.html` | ゲーム本体（モーテルから開始） |
| `dist/inn.html` `dist/inn.js` | ランクアップ後に読み込む宿屋 |
| `dist/hotel.html` `dist/hotel.js` | ランク3へ移るときに読み込むホテル |
| `dist/resort.html` `dist/resort.js` | ランク4へ移るときに読み込むリゾート |
| `dist/oasis.html` `dist/oasis.js` | ランク5へ移るときに読み込む宮殿 |
| `dist/inn-standalone.html` `dist/hotel-standalone.html` | その建物だけで遊ぶ単独版 |

## 動かし方

```
python3 build.py
python3 -m http.server -d dist
```

ブラウザで http://localhost:8000 を開きます。`index.html` を直接開くと、宿屋への移動が動きません。

ランクアップすると、モーテルの前の道を西へ歩いて宿屋へ行けます（宿屋からは東へ歩くと戻れます）。

ランク3へは、宿屋のフロントのパソコンから向かいます。ホテルのパソコンから、前の建物へいつでも戻れます。費用がかかるのは最初の1回だけです。

ランク4「MONSTERS RESORT」へは、ホテルの評価★4.4以上と$5,000で、同じくパソコンから向かいます。
ランク5「MONSTERS OASIS」へは、リゾートの評価★4.5以上と$10,000で、同じくパソコンから向かいます。

`?stage=hotel` でランク3、`?stage=resort` でランク4、`?stage=oasis` でランク5を直接始められます（動作確認用。通常の記録とは別に保存されます）。

`python3 -m http.server` では1人とBOTだけで遊べます。友達との協力プレーには、下のサーバーか Claude 上のページを使います。

## 協力プレー用サーバー（Render）

`server.cjs` が `dist` を配信し、友達同士の通信を中継します。`render.yaml` が Render の設定です。

```
npm ci
npm start
```

`src` を変えたら `python3 build.py` で `dist` を作り直してからコミットします。サーバーは `dist` の通信部分を読み替えて使うため、`src/*_net.js` を変えたときは協力プレーも確かめてください。

## 運用書と調理書

フロントの「運用書」と厨房の「調理書」は、`shared/90_book.js` の1ファイルで4つの建物すべてに入ります（`build.py` が各ページの最後に足します）。
建物ごとに載せるページは、`TP`（運用書）と `RC`（調理書）の中で分けています。
文章を直して新しい漢字が増えたときは、`python3 shared/make_font.py Yomogi-Regular.ttf` で手書き文字を作り直します。
手書き文字は Yomogi（SIL Open Font License 1.1）です。

## セーブ

`shared/91_save.js` が、客・部屋・持ち物・料理・霊・設備の途中の状態をまるごと保存します（20秒ごと、ポーズしたとき、画面を離れるとき、建物を移るとき）。
客は `ph`（いまの段階）から動きを作り直します。客の新しい行動を足したら、`resume()` にも再開のしかたを足してください。
協力プレーは最大6人（BOTを含めて6人）。セーブはホストの端末に残ります。
ランク4も `resort/src` を直接編集します。
ランク5は `oasis/src` を編集し、`bash oasis/build.sh` のあとに `python3 build.py` を実行します（`oasis/dist/index.html` は、確認用メニューの付いた単体版です）。

ホーム画面は全ランク共通で、`shared/home.js` にあります（絵・看板・各ステージのボタンへの受け渡し）。

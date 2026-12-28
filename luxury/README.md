# RANK 5 — MONSTERS LUXURY(ステージのみ)

都会の欧風・アールデコ高級ホテル。地上6階・地下2階・屋上、客室15室。
この段階では建物・家具・設備・街・移動だけを実装し、宿泊客・経営・怪奇は入れていない。
ランク1〜4の build.py / dist / サーバーからは参照していないので、そちらの読み込みは増えない。

- 組み立て: `bash build.sh` → `dist/index.html`(1ファイルで動く)
- 区画と壁の台帳: `src/05a_plan.js` 躯体: `05b` 扉と窓・外装: `05c` 昇降機: `05d`
- 客室: `07` 廊下とリネン室: `08` 1階: `08a` 2階: `08b` 6階と屋上: `08c` 地下: `08d` 街と天気: `09b`
- 料理39種×4つの姿: `06f`(`LUXURY.food.make(id, state)`)
- 次の段階のための入り口: `window.LUXURY`(`places` 固定ID・階・操作位置 / `slots` / `points` / `next` 怪奇の候補地点・存在しない7階・配膳用小型EV・リネン回収)

## 検査(Playwright + three.js が必要)
`tools/check.py` 到達・ベッド両側・台車の通り道・廊下の幅 / `overlap.py` 重なり / `walk.py` 階段と廊下を実際に走る /
`play.py` 昇降機・移動時間・品物が取れるか / `hands.py` トレー・鍵・台車 / `zf.py` 面のちらつき / `perf.py` 描画回数とメモリ

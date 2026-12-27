# 狙撃訓練場（`sogeki/`）

射撃台に座ったまま、100〜800 m の的を撃つ訓練のゲーム。Quest 3 のブラウザ（WebXR）、スマホ、PC で遊ぶ。公開先は https://pomesukelab.github.io/matoate/sogeki/ 。組み立ては不要で、`sogeki/` のファイルをそのまま直す。

**弾の落ち方、風、弾の速さは、すべてゲーム用の架空の数値。実在の弾道の数値や射撃教本の数値は入れない**（ユーザーの了解済み。「それっぽければいい」）。数値は `main.js` の「調整する値」にある。

| ファイル | 内容 |
|---|---|
| `sogeki/main.js` | 課程、採点、弾、スコープ、スマホ・PC・VR の操作 |
| `sogeki/world.js` | 地形、空、草木、射撃台、旗、的 |
| `sogeki/rifle.js` | 銃の形（架空の銃） |
| `sogeki/sound.js` | 音（計算で作る）と教官の声（ブラウザの読み上げ、英語） |
| `sogeki/three.min.js` | three.js 0.188.0（MIT）を esbuild で 1 つにした物 |
| `sogeki-dev/bake.py` | 地面や木の絵を作る → `sogeki/tex/` |

試験（最後の行の「エラー」が空なら通過）：

```bash
cd sogeki-dev
node t.mjs play.mjs                 # 全課程を最後まで通す。全部の距離で当たるか
node t.mjs touch.mjs 390 844        # 指の操作（縦）。引数なしで横、PC=1 でマウス
VR=1 IWER=…/iwer.min.js node t.mjs vr.mjs 1100 620   # VR（iwer 2.10.0 の build/iwer.min.js）
```

2026-12-27 時点の描画の量：スマホの普通の画面で約 30 万面、VR でスコープをのぞくと約 86 万面（両目とスコープの合計）。実機での速さは未確認。

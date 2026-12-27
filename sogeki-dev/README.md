# 狙撃訓練場（`sogeki/`）

射撃台に座ったまま、100〜800 m の的を撃つ訓練のゲーム。Quest 3 のブラウザ（WebXR）、スマホ、PC で遊ぶ。公開先は https://pomesukelab.github.io/matoate/sogeki/ 。組み立ては不要で、`sogeki/` のファイルをそのまま直す。

**弾の落ち方、風、弾の速さは、すべてゲーム用の架空の数値。実在の弾道の数値や射撃教本の数値は入れない**（ユーザーの了解済み。「それっぽければいい」）。数値は `main.js` の「調整する値」にある。

| ファイル | 内容 |
|---|---|
| `sogeki/main.js` | 課程、採点、弾、スコープ、スマホ・PC・VR の操作 |
| `sogeki/world.js` | 地形、空、草木、射撃台、旗、的 |
| `sogeki/rifle.js` | 銃の形（架空の銃） |
| `sogeki/arms.js` | 腕（骨組み、指の形、ひじの位置）と、止めてある偵察車。模型は宇宙防衛軍の物の写し（`sogeki/m/`、`tex/arm_*`）。手袋は SteamVR（BSD 3-Clause、`m/LICENSE-glove.txt`）|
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

重さは、公開の前に前の版と `node t.mjs weight.mjs` で比べる（同じ環境で続けて動かす）。2026-12-27 の値：普通の画面 35 万面・502ms、スコープ 30 万面・251ms（GPU のない環境。最初の版は 554ms と 254ms）。VR でスコープをのぞくと約 100 万面（両目とスコープの合計）。実機での速さは未確認。

- 地面の絵は、近くは真上から、遠くは「目から見た角度」で貼る（`world.js` の `mk`）。撃つ人の目が動かない前提。目の位置 `EYE` を変えるときは、ここも合う
- 遠くの草木は、目の方を向いた 1 枚の板。空の雲は宇宙防衛軍の雲の絵（`sky_clear`、`sky_dusk`）
- 視点は、なぞった方へ向く（右へなぞると右、上へなぞると上）。ユーザーの指定。逆にしない

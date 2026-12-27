# 部屋で的当て

60 秒で何点取れるかを競う的当てゲーム。Meta Quest 3 のブラウザでは、自分の部屋に的が浮かびます（WebXR）。スマホや PC では画面をタップして遊びます。「球を投げる」と「銃で撃つ」（コルク銃）を選べます。

- 遊ぶ：https://pomesukelab.github.io/matoate/
- Quest 3：「部屋で遊ぶ」を押し、球は、指でつまむか引き金を引いて出し、振って離すと飛びます。銃は、狙ってつまむか引き金を引きます。遊び方は、中で「銃に変更」「球に変更」の的に当てても切り替わります。周りに物や人がいない場所で、座って遊んでください
- 作り：`index.html` 1 ファイル。描画は three.js 0.187.0（jsDelivr から読み込み）
- 投げやすさは `index.html` の「調整する値」で変えられます

Quest 3 のエミュレーターで動作を確認しています。実機では未検証です。

## 宇宙防衛軍（VR・スマホ）

もう 1 つのゲーム。遊ぶ：https://pomesukelab.github.io/matoate/uchuu/ 。元のファイルは `uchuu-dev/`、作り方と決まりごとは `CLAUDE.md` にあります。

## 狙撃訓練場（VR・スマホ・PC）

射撃台から 100〜800 m の的をねらう訓練のゲーム。遊ぶ：https://pomesukelab.github.io/matoate/sogeki/ 。弾の数値はゲーム用の架空の物です。説明は `sogeki-dev/README.md`。

# 作業メモ（宇宙防衛軍）

## いまの状態（作業を終えるたびに、ここを書き直す）

**進行中の作業はない。**車両 3 台（偵察車、8 輪装甲車、ロケット砲車）をゲームに入れて公開した（12/27 18 時台、pub20）。これからの変更は、このプロジェクトで行う。

**VR の爆発で一瞬止まる件**を直した（12/27、pub21）。原因と直し方は下の記録。実機で止まらなくなったかは未確認。

**スマホの計算**を軽くした（12/27、pub22）。見た目と遊びは変えていない。この環境での測定で、`wt.mjs` の 3 場面が 15.0〜15.6 → 11.0〜11.5ms、`wp.mjs` の 4 場面の平均（各 2 回）が 13.6 → 10.5ms。描画の回数と三角形は、場面のばらつきの範囲で同じ。iPhone の実機で軽く感じるかは未確認。

**別のゲーム**：狙撃訓練場（`sogeki/`、2026-12-27 追加）は宇宙防衛軍と別物。メモは `sogeki-dev/README.md`。

**残っている課題**
- 実機の返事を待っている：Quest 3 の fps・計算 ms・画素 %（左手の表示）と酔い、二人プレイが実際につながるか（この環境からは PeerJS の外部サーバーを試せない）
- 車両 3 台は、エミュレーターでの確認だけ。実機で見てもらうこと：席の高さと目の位置（VR）、運転の手ごたえ、ロケットの狙いやすさ、スマホの重さ
- Quest の GPU に置く絵が約 900MB → 1000MB に増えた（測り方は `t/x15.mjs`・`t/x16.mjs` を `t2m.mjs` で動かす）。落ちるようなら、車両と戦車の絵を ASTC にするか小さくする

**環境の確認（2026-12-27、クラウドの新しい作業場所）**：`setup.sh` は約 10 秒で終わり、公開中と同じ物ができた。u7・s5・c3 は最後まで動いた。
- `test2.mjs` の「errs」に出る `net::ERR_FAILED` は、試験がわざと止めている文字の形（Google Fonts）とタイトルの絵（`art/key.jpg`）の分。ゲームの不具合ではない
- c3 の「切断」は、1.5 秒後にはもう「つながっている」と出る。切れてすぐ直ったのか、切れていないのかは、この試験では見分けられない
- 許可の一覧にない通信先：`0.peerjs.com` と TURN（二人プレイの外部サーバー）、`pomesukelab.github.io`（公開ページ）、`cdnjs.cloudflare.com`・`cdn.jsdelivr.net`（試験は手元の写しを使うので困らない）
- 模型を作る道具（bpy など）は入っていない。使うときに `setup.sh model`（この場所では未確認）

**自作の作業場所の名前**：下の記録に出てくる `asset/…`、`t/…` は `uchuu-dev/asset`、`uchuu-dev/game/t`。`/home/claude/net/quick` などの細かい試験は入れていない

## 記録（2026-12-27）
- 03:18 v1 公開済み（7177fe2, Pages success）。以後は t/index.html を作って pub.sh → commit → push
- 追加済み（未公開）: 箱どうしの当たり判定の高速化(part_phys)、three の束の色の不具合修正、崩れる建物の見た目(vwCut)、煙の NaN 修正、流れの計算で作った爆発と煙(part_fx, asset/fx)
- 残り案: 夜の街灯の光だまり・窓明かり(vrEm)、葉の色、道路の四角い継ぎはぎ、漂う粒、計算時間の削減(行列の更新・押し出し)、戦車の踏みつぶし確認、隊員の面数、天気ごとの確認(2,3,15,17,20,21,23,24)
- 04時台: 爆発(part_fx)・街灯の光だまりと光のにじみ・窓明かり・葉と芝の色・路面の絵の解像度 済み（未公開）。次は計算時間の削減 → 通し試験 → v2 公開
- 04:25 計算時間の削減（頂点設定の使い回し、物の押し出し、組み合わせ探し）、戦車と隊員の距離別の細かさ。pub2.html で通し試験 → v2 公開
- 04:42 v2 公開（c7460cb）。次: 画素の計算の重さを測って軽くする（perf.mjs）、長時間の自動操縦、残りの見た目
- 05:16 格納庫の作戦室（part_hangar, asset/hangar）、非常階段を 26 か所に間引き。bot2（描画なしの長時間）を pub4.html で実行中。よければ v3 公開
- 05:32 v3 公開（格納庫の作戦室、階段 26 か所、タイトル画面での先読み vrPre）。通し試験 u7/next/maps(1,8,14)/pubtest OK、bot2（作戦2 を EASY で勝利、エラーなし）
- 06:32 v4 公開：窓（part_win.js, 画素ごとに壁の厚み・枠・カーテン・部屋）、店の中（3 層の絵 shops.webp、rooms.jpg。asset/rooms/build.py で作る。Q=1 で約 2 分）、植樹桝。home の窓は wnMats で並べた家にも適用。試験 shop.mjs（ML,N,D,A,VT）
- 06:50 part_grass.js：足もとの芝（gsBuild/gsFrame, 地面の絵から判定）、生け垣の面（asset/rooms/hedge.py → hdg_c/n.jpg）、玄関ドアの色。試験 grass.mjs / hedge.mjs / sol.mjs（隊員の近接）。次: v5 公開 → 隊員の服、空、戦車の確認
- 07:01 v5 公開（芝・生け垣・ドア）
- 07:32 空の雲：立体の雲を C で計算（asset/sky/cloud.c → pack.py → fp/x/sky_{clear,cloudy,dusk,night}.jpg。R=日の当たり/1.7 G=空の明るさ B=濃さ）。vrSky が天気に合わせて読み、4096×1024 の空の絵に焼く。隊員の服：camo.jpg/cloth.jpg（asset/rooms/camo.py）、triplanar の改造（patch.py）。次: v6 公開
- 07:59 v6 公開（雲・隊員の服・草を森と川辺へ・山の陰影・起伏地面の距離別の細かさ vwTerr（森 83 万→53 万面）・針葉樹）。次: 洞窟の明るさ、戦車の確認、長時間の自動操縦
- 08:25 part_hole.js（弾の跡：壁の欠け・ガラスのひび。asset/rooms/decal.py → dec.webp/dec_n.jpg。窓は vdhGlass で探す）、洞窟の明るさと入口の光、川辺の草の色。試験 hole.mjs（ANY=1 で家）/ cave.mjs / tkcr.mjs（踏みつぶし・HILL=1 坂）/ tkspd.mjs。次: v7 公開
- 08:32 v7 公開
- 09:35 part_warm.js：出撃の読み込みの終わり 3 コマで、途中で初めて出る物（敵の近い形・煙と火・薬きょう・弾の跡・がれき・ほかの武器・稲妻）を大きさ 0 で描いて計算式を作っておく（VR.warm、VWU）。試験 prog2.mjs / prog3.mjs（全武器・全敵）で途中の新規 0 個。upl.mjs＝GPU へ送る量、mem.mjs＝メモリの内わけ。がれきの質感 vrRub（割れた面・鉄筋・ひび）。VR では形の配列を捨てない（MOB の onUpload）。戦車の音：小さいスピーカー用に倍音を足した（/tmp/snd/run.mjs で書き出して spec.py で測定）
- 09:35 v8 公開
- 09:47 v8 の確認終わり（leak.mjs：作戦を 6 回始めて GPU の絵が 1 回あたり約 5MB 増える程度、JS は一定）。報告して終了。次は実機の数字（fps・計算・画素%）を聞いて調整
- 10:40 スマホで開いたときのスクロール・文字選択・拡大を止めた（的当てと uchuu の両方）。試験は /home/claude/phone（root/root2/uchuu/lists/play.mjs）
- 11:58 v9 公開：戦車の機銃（B で切り替え。part_tank の mg*、asset/work/tank.py mgun → TKM）、左腕の肩とひじの誤りを直した（FXV[5] の使い回しと左右の符号）、壊れた戦車の残がい。試験 mg/mg2/mgf/arm.mjs。二人プレイは Claude の room 機能だけなので GitHub Pages では動かない
- 12:20 機銃を握る手を直して公開（mgGrip。指の角度は /tmp/fist.py の計算：握り半径 17mm の円に各指が接する角度）

## 12/27 午後：二人プレイ（Quest＝部屋を作る側、スマホ＝参加）
- 部品 part_net.js（PeerJS の接続部 p2pJoin、途中参加 coRejoin ほか）、patch_net.py（本体の NET まわりの置換）。patch.py の最後で読み込む
- 試験：t/coop.mjs（手元の PeerServer、2 台分）。c3=通し c4=入口の絵 c5=相方の絵 c6=地図 7 種の一致・勝ち・メニュー。/home/claude/net/quick/q.mjs は接続部だけ
- 街を同じにするため、二人プレイではスマホ側も VR 用の非常階段（vstAll）を使う。LITE2 では階段なし
- 公開 be70d2c（同じ戦場まで）。次は同じ戦車に 2 人
- 14:23 公開 07973d1（pub16.html）：同じ戦車に 2 人（part_crew / part_tank の銃座 2 つ）、スマホの一人称の銃の向き、かつぐ武器の位置、爆風の動き（part_tumble.js・patch_tum.py。相方の画面は届いた向きの間を一定の速さでつなぐ）。試験 c3/c7/c10/c14・u7・pubtest 通過
- 未着手：戦車のそばの爆発で新しい計算式が 3 つ作られる件、TKM を vrPre の先読みへ。実機と外部の仲介サーバーは未確認
- 14:51 公開 af53006（pub17）：スマホの一人称で歩くときの手の揺れ（patch_fpv.py）、スマホの戦車の一人称（part_crew の coFpv）、スマホ一人でも VTank
- 15:13 公開 0788180（pub18）：「スマホ版がめちゃくちゃ重い」への対応。物理は全機種で vrPhys（cannon の reset と sortList が毎コマ 28ms だった）、part_phone.js（隊員・車の粗い形）、戦車はスマホでは LOD1/2。計測は t/wt.mjs（描画の数）t/wp.mjs（関数ごとの時間）t/wq.mjs（物ごとの面の数）。残り：updateMatrixWorld 4ms
- 車両の模型：/home/claude/asset/work の vehlib.py（道具と車輪 VHW）, scout.py（SCB）, apc.py（APH, APT）。下見は pvv.py、作るのは mkw.py
- 15:45 公開（pub19）：スマホの一人称は腕だけ（part_phone の phArm。影は見えない全身の形 sk.sh に落とさせる）、戦車ではクロスヘアなし・輪だけ（coBar。VR は主砲のとき白い点を出さない）
- 16:00 車両の模型 3 台できた（ゲームには未実装。ユーザーの指示「実装せずにまずは作って」）：偵察車 SCB、8輪装甲車 APH+APT、ロケット砲車 MLH+MLT、車輪 VHW、機銃は TKM を共用。形 scout.py / apc.py / mlrs.py / vehlib.py → mkw.py → bake_veh.py → out/veh。組み立て /home/claude/veh/veh_build.js（VDEF に席・車輪・機銃の場所）。街での試し撮り t/vshot.mjs + vs4.mjs。回して見る見本ページ veh/page（claude.ai のアーティファクト「宇宙防衛軍の車両模型」。本人だけに見える。試験は veh/vt.mjs）
- 18:10 公開（pub20）：車両 3 台をゲームに入れた。`part_veh.js`（設定 VKD、読み込み vkLoad、組み立て VCar、置き場所 vkSpawn、運転 vkDrive、武器 vkFire）、`patch_veh.py`、`part_crew.js`（席と車両番号 h,g,hv,gv。別々の車両に乗れる）。模型は `veh_lod.mjs`（距離別の粗い形を先に作る）と `veh_tex.py`（絵を縮める）で `fp/veh/v_*`（Quest）と `fp/veh/p/v_*`（スマホ）にする
- 軽くするために：止まっている車両は部品をまとめて描く（VCar.park、vkJoin）、使っていない機銃は全車両分をまとめて 1〜2 回で描く（vkRest）、スマホでは街の隠れている物の位置の計算を省く（part_phone の phWorld。1.2 万個のうち見えている 2 千個だけ）。前の版と比べて、スマホの計算は 15.0 → 11.7ms、描画は 786 → 802 回（この環境での値）
- 試験：x1（スマホ 1 人で 4 台）、x3（VR で 3 台。絵は w_*.png）、x10（地図ごとの置き場所）、x17（乗る・撃つ間に新しい計算式が作られないか）、c15（同じ車両に二人、別々の車両）、c17（撃った弾が相方に見えるか。LATE=1 で途中参加）
- 12/27 夜（pub21）：VR で、戦車のそばの爆発などで一瞬止まる件。計算式（シェーダー）や形を、操作中に初めて作っていた物が 4 つあった。(1) 戦車と車両：読み込みが `VR.warm` の 3 コマに遅れると、初めて描くコマで計算式 2 個と絵 91MB の転送が重なる。(2) 爆発で折れた街灯や標識（`breakBk` の scrap）：計算式と、距離別の粗い形の計算。(3) 焼けた車（`burntMat`）。(4) レーダーの三角の印（`VRhd`）
- 直し方（`part_warm.js`）：読み込み画面のまま、車両がそろい絵を送り終わるまで待つ（`vwmCars`。最初の重いコマのあと 8 秒かつ 200 コマで打ち切り、二人プレイは 3 秒）。待つ間は 1 人のときだけゲームの時間をほぼ止める。車両は向きに関係なく 1 回描く。折れた物と焼けた車は `vwmBreak` で先に作る。打ち切ったときも、VR では絵を 1 枚ずつ送り終えてから車両を出す（`vkReady`）
- 試験 `x18.mjs`：コマごとに、作った計算式と GPU へ送った量を出す（`K=` 車両、`ML=` 地図）。「計算式の合計」が 0 なら通過。新しい物を足したら、これで操作中に作られないかを見る
- 12/27 夜（pub22）：スマホの計算を軽くした。「残り 4ms」と書いてあった位置の計算は、pub20 の時点で約 1.2ms まで減っていて、描画の準備と隊員の手のほうが重かった。直したのは次の 4 つで、どれも答えは前と同じ
  - 街の物の位置（`part_phone.js` の phWorld・phStill）：動いていない物は、場所・向き・大きさが前のコマと同じかを見るだけ。画面に入るかの球もおぼえておく。描くときは、見えている物だけの一覧（PH.vis）をたどる（描く間だけ `worldGroup.children` を差し替える。**描く途中で worldGroup に物を足さないこと**）
  - 骨：何も付いていない骨には vrND の印を付け、描く物を集めるときに飛ばす（phBone）
  - 隊員の指と腰（`patch.py` の curl と rotLite）：指 1 節ごとに手と腕の骨を全部計算し直していたのをやめた
  - three（`patch_three2.py` の終わりのほう）：頂点の列の版の確かめ、頂点の設定の確かめ（形の版 vrV。スマホだけ）、同じ材質を束と 1 個で交互に使うときの計算式の選び直し（毎コマ約 58 回）を省いた。VR にも効く
- 直したあとの確かめ：`NODRAW=1 node soloph_run.mjs ./phchk.mjs`（省いた位置が、全部計算し直した答えと同じか）、`./phdraw.mjs`（描いた物の並びが同じか）、`node skchk.cjs 前の版.html index.html`（骨の答え）。違いが全部 0 なら通過
- `wt.mjs`・`wp.mjs` で前の版と比べるとき、three も変えたなら、`前の版.three.js`（前の `three-vr.min.js`）を `前の版.html` のとなりに置く。置かないと、前の版も今の three で測ってしまう
- three を作り直す手順：`python3 patch_three2.py` → `uchuu-dev/node_modules/.bin/esbuild tv/three-vr.js --minify > tv/three-vr.min.js`

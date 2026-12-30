# 宇宙防衛軍（VR・スマホ）と、部屋で的当て

このリポジトリには、ブラウザで遊ぶゲームが 3 つ入っている。`main` に入れると、GitHub Pages で数分後に公開される。

| 場所 | 中身 | 公開先 |
|---|---|---|
| `uchuu/` | **宇宙防衛軍**の公開用の一式（作られた物。直接は直さない） | https://pomesukelab.github.io/matoate/uchuu/ |
| `uchuu-dev/` | 宇宙防衛軍の**元のファイル**と道具と試験。直すのはここ | — |
| `index.html` | 部屋で的当て（1 ファイル。そのまま直す） | https://pomesukelab.github.io/matoate/ |
| `sogeki/` | 狙撃訓練場（そのまま直す。説明と試験は `sogeki-dev/README.md`） | https://pomesukelab.github.io/matoate/sogeki/ |

宇宙防衛軍は、地球防衛軍風の 3D シューティング。Quest 3 のブラウザ（WebXR）では VR、iPhone や PC では普通の画面で遊ぶ。二人プレイは、Quest・スマホ・PC のどれかで部屋を作り、もう一人はスマホか PC で参加する。

## はじめに読む

1. このファイル
2. `uchuu-dev/NOTES.md`：作業の記録。先頭の「いまの状態」に、進行中の作業と残っている課題がある

作業を終えるときは `NOTES.md` の「いまの状態」と記録を更新する。

## 作り方

```bash
bash uchuu-dev/setup.sh          # 新しい作業場所で 1 回だけ。約 1 分
cd /home/claude/uvr2             # = uchuu-dev/game（setup.sh がつなぐ）
python3 patch.py && node chk.js  # 組み立て → t/index.html、構文の確認
```

`game/index.html` は元になった「写実版」（15MB）。**これは変更しない。**`patch.py` が、写実版への置き換え `r(元,新)` と `part_*.js` の連結で `t/index.html` を作る。置き換えの元の文字列が見つからないと、その場で止まる。

| ファイル | 内容 |
|---|---|
| `patch.py`、`patch_net.py`、`patch_tum.py`、`patch_fpv.py`、`patch_veh.py` | 写実版への置き換え（全体、二人プレイ、爆風、一人称、車両）|
| `part_a.js`、`part_b.js`、`part_c.js`、`part_d.js` | VR の表示、作戦室の画面、手とボタンの入力、毎コマの流れ。**VR で小さく描いた絵（照準器の中など）は、`vrPic`（`part_c.js`）の材質で貼る**（ふつうの材質だと、色の変換が 2 回かかって白っぽくなる）|
| `part_rad.js`、`patch_rad.py` | VR のレーダー。頭に固定なので、顔を向けても近づかない。だから、目を少し動かすだけで読める所（正面から右上へ 18 度、直径 18 度、目から 1.25m）に、大きく置く。場所と大きさは `VRR`（設定「レーダーの大きさ」の 3 つ）、板の上の印は、下の `part_radar.js`。頭に付ける表示は `VRhd` に入れる（three は `VR.cam` を左目に合わせるので、`VR.cam` に直接付けると左へ寄る。`vrEyes` が両目のまん中に直す）。作戦中の案内の板は、左の体力の板とレーダーの間に入る幅 `VRMW` まで。**頭に付く表示を足したり動かしたりしたら、`t/radar.mjs` で、両目とも重ならないか確かめる** |
| `part_radar.js`（つなぎ方は `patch_rad.py`） | レーダーの印（スマホ・PC・VR で同じ）。形で見分ける：敵は赤い丸（いちばん上）、隊員と相方は丸、待っている分隊は輪、**物資は小さな四角（いちばん下。大きさは `RDB`。敵の点より大きくしない）**、乗れる車両は上から見た形で車体の向き付き（`RDS`。相方が乗ると黄色、自分が乗るとまん中）、支援の飛行機・置いた銃・ヘリもその形、非常階段（VR だけ）は 3 本の線。大きさは、256 の絵での数字。スマホは毎コマ描くので、動かない板と輪は絵の後ろに 1 回だけ置き（VR の板は `part_rad.js`）、小さな丸は四角を重ねて描き、作戦の範囲の赤い線は近いときだけ描く（`rdEdge`）。**レーダーに出す物を足したら、ここの `rdMarks` に足し、印の見かた（VR の一時停止の画面の `rdLegend`、題字の「装備・操作方法」は `patch_rad.py`）も直す。車両を足したら、`RDS` に形を足す（無いと装甲車の形になる）** |
| `part_fp.js`、`part_fpg.js` | 一人称の銃と手 |
| `part_aim.js`、`patch_aim.py` | VR で銃を目の前に持ってくると、照準器が目に合う（銃の場所だけを寄せる。弾の飛ぶ向きは手のまま）。ロケット砲とミサイルの照準器の中の景色 |
| `part_toss.js`、`patch_toss.py` | VR で、トリガーを引いたまま腕を振って手榴弾を投げる（発煙筒、地雷、自動の銃も）。落ちる所の点線、壁でのはね返り（スマホにも効く） |
| `part_lit.js`、`lit_chunk.js`、`part_env.js` | VR 用の軽い光、空、煙 |
| `part_fx.js` | 爆発の炎と煙（`XP`、`xfBoom`）、建物が崩れるときの砂ぼこり（`xfFall`）。どちらも VR とスマホの両方。絵の作り方は、流れの計算 `asset/fx/boom.c` → `pack.py`（VR）、`pack_p.py`（スマホ）。絵は四角ではなく、コマごとに絵がちょうど入る大きさの八角形に貼る（何も無いふちを描かない）。**絵を作り直したら `python3 asset/fx/fuchi.py` で、ふちが切れていないか確かめる（いっしょに出る「火の板の明るさ」は、`XF_VS` の数字と比べる）。**スマホと PC では、ひとつ前のコマの奥行きの絵（すき間の影の計算が残す物）を読んで、壁や地面に近い所をぼかす（`xpDepth`。場面を描く直前に渡す。ほかの板にも使える）。絵を 1 コマだけ描いて撮ると、ぼかす所がずれるので、2 回描いてから撮る（`kill.mjs` はそうしてある） |
| `part_world.js`、`part_cull.js`、`part_win.js`、`part_grass.js`、`part_hole.js`、`part_hangar.js` | 街の描画、間引き、窓、草、弾の跡、格納庫の作戦室。**VR の隊員は、見えている間は毎コマ動かす（`vrAnim`。休ませるのは、見えていないときと 40m より遠いときだけ）。休ませるコマに、銃・向き・場所のどれかだけを替えない（体と銃がずれて、震えて見える）** |
| `part_stair.js`、`patch_stair.py` | 登れる階段。建物の非常階段（VR でもスマホでも同じ鉄の階段。屋上の壁に出口が開く）、高架道路、歩道橋、神社の石段 |
| `part_far.js`、`patch_far.py` | 遊べる範囲の外の景色（街の続き、山、海、渓谷のがけ、煙、地平線）。絵の作り方は `asset/far/`。山の森は、斜面を横から見た絵（`fp/x/mori.webp`）を、見る人のまわりの円に立てて貼る（`farHillMat`）。**sRGB の絵は、読むだけで線形の色になる（three の改造）。`fLin` を重ねると真っ黒に近くなる**。**`FAR_LIT` は、しぶきや粉じんの頂点の計算にも入るので、`texture2DLodEXT` など画素だけで使える物は入れない（塀の外の影は `FAR_SH` に分けてある）** |
| `part_sea.js`、`patch_sea.py` | 港の海と渓谷の川の波。形は動かさず、波の絵（計算で作る。つなぎ目なし）で面の傾きだけを変える。映りは、スマホと PC はひとつ前のコマの画面、VR は空の色。港の海の上は `seaAt(x)`（弾は水面でしぶきを上げ、弾の跡・こげ跡・しみは残さない） |
| `part_cld.js`、`patch_cld.py` | 流れる雲の影。街・森・遠い景色・VR が同じ式（`cldS`）を読む。計算側の同じ式は `cldAt`（光のすじと鳥が使う） |
| `part_refl.js`、`patch_refl.py` | スマホと PC の近くの窓に、向かいのビルや家が映る（上から見た街の地図の上で、折り返した視線をたどる） |
| `part_sig.js` | 色が変わる信号（車用と歩行者用。46 秒で一回り。時計の時刻から決める） |
| `part_bird.js` | 鳥。近づくか銃声で飛び立つハト、空を回るカラス・ウミネコ・トビ、木から飛び出すスズメ。描画は全部で 1 回。二人プレイでも自分の画面だけの物 |
| `part_amb.js`、`patch_amb.py` | 地図と天気ごとの環境音（風、川、波、葉ずれ、雨、鳥、虫、遠くの音）。音は `fp/x/amb.bin`（全部、計算で作った音。作り方は `asset/snd/kankyo_snd.py`）。撃つと鳥の声がやみ、しばらくすると戻る。作戦 26 は、群れが来ると虫もふくろうも黙る。**作戦を足したら、その地図と天気の組の音を `ambPlan` で確かめる** |
| `patch_post.py` | スマホと PC の画面の仕上げ（すき間の影、にじみ、光のすじ）を軽くする直し。`patch.py` のいちばん後で動かす |
| `part_town.js`、`patch_town.py` | スマホと PC の街の描き方（動かない形をまとめる、同じ形の物を見えている分だけ描く）、電柱 |
| `part_sign.js`、`patch_sign.py` | 街の看板、標識、バス停、検問所など、スマホと PC の窓と店の奥。看板の絵の作り方は `asset/town/signs.mjs` |
| `part_house.js`、`part_yard.js`、`patch_house.py` | 住宅地の家 9 種類、庭 5 種類と畑、学校の校庭。絵の作り方は `asset/town/house.py`・`yard.py` |
| `part_ground.js`、`patch_ground.py` | スマホと PC の足もとの地面（細かなもよう）と、夜・夕方・雨の街灯と店の明かり。絵の作り方は `asset/town/ground.py` |
| `part_leaf.js`、`patch_leaf.py` | 木の葉と枝ぶり、生け垣、草の株、しだ、葦、花。絵の作り方は `asset/leaf/leaf.py`（約 3 分）。木の形を変えたら、遠い景色の木の絵も作り直す（`asset/far/trees.mjs` → `trees.py`）|
| `part_port.js`、`patch_port.py` | 港のコンテナ、倉庫、置き場の地面と線。絵の作り方は `asset/port/` |
| `part_bld.js`、`patch_bld.py` | 遠くのビルの外壁と、近くのビルに足す柱・ひさし・玄関・屋上の設備。絵の作り方は `asset/town/fac.py` |
| `part_land.js`、`patch_land.py` | 電波塔・ホテル・ドームの足もと（入口、看板、窓の奥）。看板の絵の作り方は `asset/town/land.mjs` |
| `part_shrine.js`、`patch_shrine.py` | 神社（拝殿、鳥居、こま犬、手水舎など）と給水塔 |
| `part_car.js`、`part_cardat.js`、`part_trkdat.js`、`patch_car.py` | 止まっている車（乗用車、コンパクト、ミニバン、SUV、バン、軽、軽トラ、トラック 3 種類、バス。タクシー・パトカー・救急車は、同じ形に屋根の灯りや帯を足す）。形と絵の作り方は `asset/town/cars.py`・`trucks.py`。車種の割合は `CARK`・`CARKM` |
| `part_sky.js`、`patch_sky.py` | スマホと PC の空。空の色は天気が決まったとき 1 回だけ小さな絵に描き、雲は立体のまま計算しておいた絵（VR と同じ `fp/x/sky_*.jpg`）を貼る。絵の作り方は `asset/sky/make.sh`（1 枚 1〜2 分） |
| `part_hwy.js`、`patch_hwy.py` | 高架道路の橋脚・けた・裏側。絵の作り方は `asset/town/hwy.py`。当たり判定の見えない箱は前のまま |
| `part_kowa.js`、`part_kohw.js`、`part_kowb.js`、`patch_kowa.py` | 高架道路、神社、電波塔、ホテル、ドーム、給水塔、港のクレーンと照明塔、アーケード、歩道橋が壊れるしくみ。`part_kowa.js` が共通の計算（割る `koGeo`、割れ口 `koCaps`、落とす `koSim`、当たり判定 `koMap`、毎コマ `koStep`、セーブ `koSave`・`koLoad`）、`part_kohw.js` が高架道路（28m ごとの区間）、`part_kowb.js` がほかの物。1 つずつ `koUnit({ty 種類, hp, src 形, bx 当たりの箱, bb 爆発が当たる箱, kd 材料, plan 壊し方,…})` で登録する。`plan` は「かたまり `C`、つなぎ目 `J`、支えが外れるまで留める角 `H`、割れ目の木 `T`」を返す（書き方は、ほかの物の `plan` をまねる）。落ち方は、足し算・掛け算・平方根と、場所から決まる種の乱数だけで計算するので（落とす計算 `koSim` には、端末ごとに答えが変わりうる `Math.sin` や `Math.random` を使わない）、セーブと二人プレイの合図 `ko` は、番号と壊れた向き `par` だけを送れば、どの端末でも同じ形になる。壊れるのは、ふつうの建物と同じで、爆発、車両の体当たり、女王・歩行兵器・カブトムシの突進（銃の弾では壊れない）。壊れる物の一覧は `KO().L`（並びの順番も同じ）、建物の箱には `b.ko` が付き、`hp` は `Infinity` のまま（`damageBuilding` は `koHit` へ回る）。ビルの中を通るアーケード（`inb`）は、そのビルといっしょにつぶれる。**街に大きな物を足したら、`koUnit` で登録する（しないと、いくら撃っても壊れない）。長い計算は `function*` で書いて `KO().B` の列に入れる（1 回で動かすと、壊れた瞬間に止まる）。Quest で壊れた物に使う材質は、出撃のときに `koLay` が用意する（無いと真っ黒になる）。止まった残骸は `koMatoAdd` が近くの物どうし 1 つの形にまとめる（ふつうの建物の がれきも）。だから、くずれ終わった建物の `b.rubble` は印だけの `KO_NB` になり、形としては使えない。残骸の当たり判定は、がれきと同じ高さの地図 `AtP` に、下のすきま（天井 `lo`、床 `g0`）を足した物：倒れた鉄骨や、かたむいた道の下は、歩いて通れて、弾も通る（誘導ミサイルの道は `koNv`）。車両が残骸へ急に乗り上げて跳ねないように、`koUp` が速さを落とす。Quest では、`VW.live0` と `CULL.live` が同じ一覧のことがあるので、描く物を足すときは `koCast`・`koLive` を使う（両方に入れると、2 回描く）。スマホと PC で、こわす前の形をまとめるのは 128m の区画ごと（`patch_kowa.py`。街の全部で 1 つにすると、遠くの高架の影まで毎コマ描く）** |
| `part_road.js`、`patch_road.py` | 道の上の印（「止まれ」、速度、矢印、ひし形）と、マンホール・側溝のふた・直したアスファルト。1 枚の絵と 1 つの材質で置く。絵の作り方は `asset/town/road.py` |
| `part_wet.js`、`patch_wet.py` | 雨の日の、ぬれた道。スマホと PC はひとつ前のコマの画面を、VR は街で撮った映りの絵を映す |
| `part_room.js`、`patch_room.py` | スマホと PC の窓の奥の部屋（壁・天井・床・カーテン）と、夜の窓の明かり。家ごと、部屋ごとに変わる |
| `part_under.js` | 森と渓谷の下草（笹、しだ、茂み、野の花、背の高い草）と、街の歩道の植えこみ（つつじ、りゅうのひげ）。カメラのまわりだけに生やす。当たり判定も影もない |
| `patch_grass.py` | 足もとの草（`part_grass.js`。前は VR だけ）を、スマホと PC でも描く。画質「低」のスマホでは描かない |
| `part_fkg.js`、`patch_fkg.py` | スマホと PC で、ふつうの影の絵が届かない遠く（約 50m から先）の、建物・木・山の影。「高さ H より下が日かげ」の地図を、作戦の始めと、建物がこわれたあとに 1 回だけ作る |
| `patch_tone.py`、`patch_env.py` | 日かげの明るさ、夕方のはね返りの光、夜のヘッドランプの強さ。スマホで使わない計算をやめる直し |
| `part_rub.js`、`patch_rub.py` | こわれた建物のがれき、飛び散るかけら。絵の作り方は `asset/town/rubble.py` |
| `part_petal.js`、`patch_petal.py` | 散る花びらと落ち葉、木の下に積もった分、街路樹をビルや店から離す計算（`trFit`）、歩道の植えこみの帯 |
| `patch_wind.py`、`patch_tex.py` | 風でゆれる木と草（頂点の計算だけ）、道の絵の重複をなくす |
| `part_nat.js`、`patch_nat.py` | 森と渓谷の中（岩、地面、川、野営地、葦）。絵の作り方は `asset/nat/` |
| `part_cave.js`、`patch_cave.py` | 前の地底（岩の壁、作業灯、水晶、巣。頂点ごとの光を先に計算する）。いちばん奥の壁の形（`cvEndD`）は、弾とカメラの当たりにも使う。いまの作戦 13・14・15 は下の `part_cw.js` で、こちらは、読めなかったとき、前の版で作った途中のセーブ、前の版の相方と遊ぶときに使う |
| `part_cw.js`、`part_cwg.js`、`patch_cw.py` | 地下の作戦 13・14・15。奥へ進むほど深くなり、前の作戦の終わりの場所が、次の作戦の始まりの場所。作戦ごとに、もとの道 1 本と、それと同じくらい広い分かれ道が 3 本（先でもとの道へもどる。細い枝道を増やさない）。形と明かりは、前もって計算した `uchuu/fp/cv/c13.bin`〜`c15.bin`（作り方と、変えるときの決まりは `asset/cave/README.md`、音は `asset/snd/chika_snd.py`）。`part_cw.js` は読み込みと描き方（見える区画だけを描く。8m のますごとの表 `D.see` から、`cwMieru` が選ぶ、材質、もやの色 `CWE`、灯り、音、火の粉）、`part_cwg.js` は当たり判定、敵と隊員の道案内、群れの待つ場所 `CWS`、誘導ミサイルの道（`cwTun`。物と物のすきまを `cwFre`、天井の高さを `cwRoom` で調べ、低い物は `cwDuck` でくぐる）、レーダーの岩の壁の線（`cwRadar`）。人の歩き方もここ：急な坂と段は上がれず、すべり下りる（`cwSteep`）、岩や柱や箱に当たって進めないときは、歩く向きだけを曲げて横を通る（`cwTurn`・`cwFind`。**見ている向きと狙いは変えない**）、頭の上の岩でカメラを下げる（`cwHead`）。人の歩ける所は、道すじの式ではなく、見えている岩の形から決めてある（`asset/cave/coll.h`）。セーブには、新しい地底の印 `cw` が付く。**地底に描く形には `userData.cw` を付ける（無いと、VR の「動かない形をまとめる」計算が丸ごと写して、二重に描く。付けた物は、始めに見えていなくても、VR の描く物の一覧 `CULL.live` に入る）。奥で初めて見える材質は、出撃の用意の間（`VR.warm`）に 1 回描く（描かないと、そこで一瞬止まる）。足したら `t/chikavr.mjs`。公開したあとに道すじを動かすと、途中のセーブの場所がずれる** |
| `part_cwl.js` | 新しい地底の生き物と動く物：コウモリ（居場所 `CWLB`。近づくか銃声で飛び立つ）、水の中の光る魚、天井のしずくと波紋、溶岩の湯気（`CWLS`）、爆発で天井から落ちる砂と小石。描画は 1 種類 1 回ずつで、当たり判定・セーブ・二人プレイの合図はない。足もとの種類の表 `CWGR`（道の番号、始まり、終わり、種類）と `cwSurf` もここ：**地底の床の種類を変えたら、`CWGR` も直す**（足音と、着弾の粉じんが変わる）。場所は「道の番号と、始まりからの長さ」で決める（`cwlAt`） |
| `part_tank.js`、`part_veh.js`、`part_crew.js` | 戦車と機銃、ほかの車両 3 台（設定は `VKD`）、二人乗りと車両の視点。偵察車の運転席に座らせておく隊員の形は `asset/hito/unten.py`。**点の色（`color`）は sRGB のまま渡す**（写実版の式が線形にする。先に直すと 2 回かかって、まっ黒になる） |
| `part_en.js` | 敵 8 種類の模型（`uchuu/fp/en`）。読み込み、脚・触角・大あご・羽の動き（頂点の計算）、距離別の細かさ、影。Quest の銃の照準器と砲手のモニターに映っている敵は、拡大の分だけ近くにいるものとして、細かい形を選ぶ（`enZoom`。増える三角形に上限がある） |
| `part_act.js`、`patch_act.py` | 敵の身ぶり（攻撃の構えと反動、撃たれたときの揺れ、倒れ方）。足を地面に付けたまま、体・頭・前脚・腹を動かす。攻撃の間合いと威力は変えない。弾で倒した瞬間は、体が後ろへ軽く跳ね、落ちた所でくずれる（`actHop`、高さと速さは `HOP`。強い弾ほど高い。火と冷気、女王、ロボットは跳ねない。歩行兵器の倒れ方は `part_mech.js`） |
| `part_mech.js`、`patch_mech.py` | 歩行兵器（二足のロボット。`e.type==='robot'`）の手ごたえと大爆発。弾を模型の面に当て直して（`mchRay`）、その場所に光・火花・こげ跡を出し、上半身を押す（`mchHit`）。耐久力が約 1 割へるごとに装甲板（`MCHP` の 10 枚）が 1 枚外れ、半分で黒い煙、2 割 5 分で火（`mchLive`）。倒すと、小さな爆発が続いてから大爆発（`mchDie` → `mchBoom`）、残った胴は 20 秒ほど燃える（`mchWreck`）。スマホと PC では、向こう側の見えない火と砂の板は作らない（`MCRA`）。**見た目は残りの耐久力から決めるので、セーブと二人プレイの合図は要らない。大爆発に傷は付けない。**板の場所 `MCHP` と、弾が当たる球 `MCHS`（腕、頭、脚、足）は模型の寸法。**模型か、`part_en.js` の姿の計算（`enPose`）を変えたら、`mchFwd`・`mchLeg` も同じ式に直し、`t/mechpt.mjs` で確かめる。**ロボットの `e.gone` は、下の 4 つが手足、その上の 10 個が板（`1<<(番号+3)`）の「かくす」印。体の暗さ `A.dm` は、0〜1 が黒さ、2 を足すと目と明かりが消える |
| `part_sq.js`、`patch_sq.py` | 隊員・三人称の自分・相方の体の動き（撃つ構えと反動、弾の入れかえ、足の踏みかえ、アリにくわえられる、飛ばされて転がる、倒れる、起き上がる）。見た目だけで、当たりと強さには関わらない（撃つのは、銃が敵の方へ向いてから）。二人プレイでは、相方の画面でも同じ計算で動く。身ぶり（敵を指さす、「待て」、手招き、耳の無線など）は、無線の声が出る瞬間に始まる。手の動きは `GQS`、どの台詞でどの身ぶりかは `GM`（`LINES` の並びのまま）、会話の言葉は `GTX`、作戦 26 の台詞は `GMN`。**台詞を足したら、`GM` にも足す**（無い台詞は、うなずいて話すだけになる） |
| `part_hito.js`、`patch_hito.py` | 人（自分・隊員・相方）の体、服、装備、顔。骨組みと動き（`part_sq.js`）は前のまま、形と絵（`uchuu/fp/hito`）だけを着せる。だれがどの顔・体つき・背の高さかは `HTW`・`HTN`、近くの人が話すときのあごの動きは `htFace`。距離別の形は 5 段とも作ってある。読めないときは前の兵士のまま。作り方と決まりは `asset/hito/README.md` |
| `part_evo.js`、`patch_evo.py` | 敵の声、足が地面に付く瞬間（足音そのものは `part_ashi.js`）、弾の当たる音、自分の弾の入れかえと傷の音、大きい敵の足もとの土ぼこり。音は `uchuu/fp/en/snd.bin`（全部計算で作った物。作り方は `asset/snd/teki_snd.py`、約 15 秒）。敵の種類と声の表は `EVK`、土ぼこりは `EVU`。**敵の種類を足したら、`EVK` にも足す**（無い種類は、前からの声になる） |
| `part_ashi.js` | 足回りの音：戦車の履帯とエンジン、ほかの車両、人の足音（足もとの種類は `asSurf`）、着地、敵の足音。音は `uchuu/fp/x/ashi.bin`（だれでも使える録音 CC0 の粒と計算。作り方は `asset/snd/ashi_snd.py`、約 11 秒、もとの録音の出どころは `asset/snd/cc0/README.md`）。読めないうちと、読めなかったときは、前の音（`part_tank.js` の `tkSound`、`part_evo.js` の `foot_`）で鳴る。履帯は左右 1 本ずつ、速さごとの 4 つの音のとなり合う 2 つを混ぜる（`asMix`）。**地面の種類や、歩ける物を足したら、`asSurf` にも足す。録音を足すときは CC0 だけにして、`cc0/README.md` に書く。車両を足したら `ASK` に、足音のある敵を足したら `ASG` にも足す（無い種類は、足音が鳴らない）。低い音が中心の音を足したら、名前を `ASH` に入れる（使う記憶が半分になる）** |
| `part_gare.js`、`patch_gare.py` | 建物が崩れる音（`grFall`）、飛び散ったかけらが地面に当たった瞬間の音（`grHit`）、爆発のあとに降る土と砂利（`grBoom`）。爆発の音（`boom0`・`boom1`）の終わりに入っていた軽い小石の音は、読みこむときに消す（`grClean`）。音は `uchuu/fp/x/gare.bin`（録音 CC0 の粒と計算。作り方は `asset/snd/gare_snd.py`、約 20 秒）。崩れる音は、建物の種類 `ruKind` ごとに、ビル `kz`、木の家 `ki`、倉庫とコンテナ `ks`。かけらは材料（`d.pl`）ごとに、塊 `kc`、大きな板 `kd`、木 `kw`、かわら `kt`、鉄板 `kp`。大きさは `GRK`。その街にある種類の分だけを読みほどく。**建物が沈む時間（`updateBuildings` の `T=2.6`）を変えたら、`gare_snd.py` の `T0` と `grFall` の 2.6 も合わせる。軽くて高い音（2.5kHz より上だけの短い粒）と、響きの長い音を足さない** |
| `part_arms.js`、`part_air.js`、`patch_air.py` | あとから足した武器 11 種類（`part_arms.js`）と、支援要請 6 種類（空爆、砲撃、機銃掃射、ガンシップ、巡航ミサイル、衛星レーザー。`part_air.js`）。武器の一覧と数字、つなぎ方は `patch_air.py`。模型の作り方は下、音と無線の声は `asset/snd/` |
| `part_trc.js`、`patch_trc.py` | 弾の見え方。銃の種類ごとの表は `TRL`（光る弾、冷めて赤くなる粒、火の玉、空気の輪、煙）、全体の大きさと光の強さは `TRP`（スマホと PC）と `TRV`（VR）。何にも当たらずに射程の端で終わる弾（`SNIPES` の `end:true`）は、終わりの 2 割で小さく暗くなって消える。味方、相方、車両の機銃も同じ仕組みで、描画は 1 回。**銃の種類を足したら、`TRL` にも足す**（無い種類は、ふつうの光る弾になる）。銃口の火と、撃った瞬間に地面を照らす光の強さも `patch_trc.py` |
| `part_range.js`、`patch_range.py` | 武器の射程。画面に出る「射程」が、本当に届く限界（銃の弾はそこで消え、ロケットとミサイルはそこで破裂する）。射程の中では、離れても威力は下がらない（端で弱くする形も試したが、見通しのよい作戦が前よりむずかしくなった）。武器ごとの数字は `patch_range.py` の `RNG_T`、車両の武器は `RGV`。照準の先の敵が射程の外なら、照準の印が薄くなる（`rgAim`。スマホと PC）。誘導ミサイルの射程は、狙いを付けられる距離でもある。**銃を足したら、射程は `RNG_T` のほかの銃と並べて決める**。気づいているのに止まったままの敵を無くす直しも、ここにある：自分の真上の屋上や屋根（6m より高い所。`rgUp`）に来た敵が、いちばん近いふちから飛び下りる（`rgEdge`、`rgDive`）、壁に飛びついたクモが登りきる |
| `part_sight.js`、`patch_sight.py` | 車両の照準。砲や機銃がいま向いている所に、小さな印を 1 つだけ出す（`sgMark`。砲は四すみのかぎ印と点、機銃は短い線と点。Quest は同じ形を細い板で作る `sgGeo`）。機銃の席でズームすると、銃に付いた鉄の輪（`mg`）になる。主な武器の席でズームしたときは `part_gnr.js`。装填の進み、弾切れ、当たった合図も、この印に出す。砲と機銃の向きは、視線（VR は手）の向きと決まった距離 `SGD` だけで決め、敵や建物には寄せない（`sgWant`）。印は、銃の線の上の決まった距離に置いて動かさず、弾が、印の所に見えている物へ飛ぶ（`sgShot`）。車体が揺れても、向きは空中で動かさない（`sgHold`） |
| `part_gnr.js` | 車両の武器をのぞいたとき（戦車・装甲車・ロケット砲車の主な武器の席でズーム）の、いまの戦車の砲手の画面風の目盛りと眺め。カメラは砲身の線の上、砲口のすぐ先（ロケット砲車は車体の上 9m）。かぎ印と十字 `gnrMarks`、上の方位の帯 `gnrTape`、下の車体と砲の向き・距離・撃てるか `gnrBar`（射程 `RGV` の外をのぞくと「射程外」）、拡大の強さは `GNV`。Quest では使わない |
| `part_mon.js`、`patch_mon.py` | Quest の車両の、砲手のモニター。戦車・装甲車・ロケット砲車の主な武器の席にいる間だけ、右下に出る（機銃の席と偵察車には出ない）。戦車と装甲車は砲の先を 2.5 倍、ロケット砲車は落ちる所を上から映す（後ろの建物にかくれるときは真上から）。**まん中は、いつも「目から見て、印の所に見えている物」＝弾の行く所**（目と印を結ぶ線の上の、砲口のすぐ先から映す。砲口から映すと、近い敵で 1m ほどずれる）。印・方位・距離・撃てるかの表示は、`part_gnr.js` と同じ形（言葉と色 `GNST` は共通）で、1 枚の材質（`MONS`）で重ねる。映すのは、見ているとき 2 コマに 1 回、目のはしで 5 コマに 1 回、見えないとき 0 回、コマ数が落ちるとその半分（`monN`）。映すコマは、動く物の影を前のコマのままにする（`VL.skip`）。頭の表示（レーダーなど）より手前に見せる（`MONZ`）。スマホと PC では動かない |
| `part_hm.js`、`patch_noaim.py` | 弾が当たる広さ。自分が狙って撃つ弾（手持ちの銃、車両の砲と機銃、稲妻、ロケットの狙う所）は、見えている体の形に当たったときだけ「当たり」（`rayAim`）。隊員、自動の銃、ガンシップ、爆発は、前からの玉（`rayWorld`）。**敵の動きの計算（`part_en.js` の `enPose`）を変えたら、`hmPose` も同じに変える。自分が狙って撃つ武器を足すときは、`rayAim` を使う** |
| `part_nerai.js`、`patch_nerai.py` | ロケット弾、てき弾、戦車の砲弾を、照準の所へ飛ばす。三人称の照準の線は、筒の先より約 2.9m 高い所を通るので、照準の先の物が近いほど、上向きに撃つ。だから、照準の先で数えるのは、**その弾が本当に当たる物だけ**（`nrHit`）：木、街灯、塀など（`bk`）、死がい、飛び散っているかけらは、弾が通りぬけるので数えない（`HM.rk`）。頭のすぐ上の軒も数えない。飛び出す向きは `nrDir`（インフェルノのように落ちる弾は、狙った所をちょうど通る弧。てき弾は、上へ 4.6 度まで）。森・渓谷・地下道の地面までの長さは `nrGnd`（自分と相方が狙う線だけ。隊員、自動の銃、ガンシップの線は、前の式のまま）。照準を合わせた敵 `r.fe` には、当たりの玉からはみ出した脚や触角でも当たる（`nrFoe`）。建物のかどやうすい板を、1 回の動きで通りこさない（`nrBox`・`nrSlab`。ロックした敵を追う弾だけは前のまま）。向きを敵へ寄せる物ではない（自動エイムは入れない）。**ロケットのように飛ぶ武器を足したら、狙いは `nrHit`、向きは `nrDir` を使う。弾が通りぬける物を足したら、`HM.rk` で数えないようにする** |
| `part_lock.js`、`patch_lock.py` | 誘導ミサイルのロックオン（ハンター、マルチロック、スカイフォール、ロケット砲車）。照準のまん中に入れ続けた敵にロックし、撃った弾はその敵だけを追う。ロックなしは、まっすぐ（ロケット砲車は照準の先）へ飛ぶ。壁の向こうの敵にもロックできる：照準の近く（約 11 度）にいる、見えていない敵の所に、小さな ◇ を出す（`LK.H`）。見えている敵を先に選ぶ。秒・範囲・数の表は `LKT`、ロックできる距離は武器の `range`。**武器に `home:true` を付けると、ロックオン式になる**（まん中の輪は、印と重なって見えなくなるので出さない）。印は、スマホと PC では HTML の小さな絵、Quest では板（`lkNear` で奥行きを 1.4m にして、手もとの銃には隠れるように描く）。相方へは、合図 `rk` の 11 番目から後ろに、追う敵の番号を足して送る |
| `part_nav.js`、`patch_nav.py` | 誘導ミサイルが、壁をよけて飛ぶ道すじ。撃ったとき（`nvGo`）と、飛んでいる途中で敵がかくれたとき（`nvFly`）に、街を 4m のますに区切った中でいちばん短い道を探し（`nvFind`）、曲がり角の手前で速さを落としながら飛ぶ（`nvSteer`）。低い建物は上をこえ、高いビルは横をまわる。地底は、道のまん中の点の表（`nvTab`、地図ができたときに作る）を使う。見えている敵への飛び方は、前のまま。真上に上がる物（スカイフォール）は `nvUp`（ひさしや橋の下では外へ傾ける。上がれなければ、ふつうのミサイル）と `nvRise`、ロケット砲車は、いつもの弧が建物に当たるときだけ `nvCar`。相方の画面では、同じ計算で同じ道を飛ぶ（合図 `rk` の 16 番目で、もとの速さを送る）。**`buildings`・`SLABS`・`props`・がれき・地形のほかに、弾が当たる物を足したら、`nvRay` と `nvCol` にも足す** |
| `part_hit.js`、`patch_hit.py` | 機銃・機関砲・戦車砲・ロケット砲の発射の煙（`mgSmoke`、`mgWisp`、`cannonSmoke`、`tankSmoke`、`backBlast`）と、爆発の光の強さ。**煙は砲口の左右へ流し、照準の先に残さない** |
| `part_rut.js`、`patch_rut.py` | 地下道の上を通る大通りをあける（`vtDip`）、車両が通った所の草と笹を倒す（`vtFlat`）、車両の走った跡（履帯とタイヤ。舗装の上は薄く、土の上は濃く。1 つの形に輪のように書くので描画は 1 回、古い所から消える。セーブには入れない）と、走ったときの砂ぼこり、水しぶき（雨の日と川の中）、排気 |
| `part_vlamp.js` | 夕方・夜・雨の作戦で、人が乗っている車両だけに点く前照灯と尾灯（ブレーキで尾灯が明るくなる）。にじみと光の筋を 1 回で描く。道は照らさない。つなぎ方は `patch_rut.py` |
| `part_spl.js`、`patch_spl.py` | 弾が敵に当たったときのしぶき（`bleed`。体液の色は `SBC`）、倒した瞬間の大きなしぶき（`bleed` の `big`。種類 4、色は `SBK`）、体が落ちた瞬間のはね（`sbLand`）と、地面と壁に残るしみ（`stFloor`、`stWall`、`stRest`）。**敵の種類を足したら、`SBC` にも足す**（無い種類はアリの色になる）。しみの絵の作り方は `asset/fx/stain.py` |
| `part_dust.js`、`patch_dust.py` | 弾が壁・道・土・鉄・木・水に当たった所の粉じんと破片。材質の表は `DUC`、物の名前と材質の対応は `DU_BK`（**街に置く物を足したら、鉄でない物はここにも足す**）。粉じんの絵は、流れの計算 `asset/fx/jet.c` → `pack_j.py`。火花（`sparks`）を光の筋で描くのもここ（`skInit`） |
| `part_acid.js`、`patch_acid.py` | 敵が飛ばす物の見た目（酸、ハチの針、ドローンの光線、ロボットの砲弾、クモの糸 `WBM`）と、落ちた所、虫が地面から出るときの土けむり（`acDig`）。当たりと速さは変えていない |
| `part_kami.js`、`patch_kami.py` | 近くの敵と、人が乗っている車両：アリの噛みつき、クモの牙、カブトムシの体当たり、ロボットの踏みつけで、装甲が減る。クモの糸も車体に張りつく（`kmWeb`）。敵は、車両のまん中ではなく、車体の箱のいちばん近い所をねらい、中へは入らない（立つ所は `KMD`）。傷の量は `KMB`、難しさの差は `kmD`。火花・音・車体のゆれは、動きの番号（`part_act.js` の `A.c`）から出す（`kmBeat`）ので、相方の画面でも出る。だれも乗っていない車両は、前のまま、ねらわれず、すり抜ける。走って敵をひく強さも前のまま。車両が建物のそばにあるとき：屋上や屋根にいて高さが合わない敵は、離れて待たずに近づき続ける（待つと、ふちで止まって下りて来ない）、壁と車両のすきまに入った敵は、壁を登らず、壁にそって外へ出る（`kmWall`、`e.kb`）。**近くで攻撃する敵の種類を足したら、`KMD`・`KMC` にも足す**（無い種類は、まん中をねらって車体の中へ入りこむ）。音は `iron_*`（`asset/snd/teki_snd.py`） |
| `part_rkt.js`、`patch_rkt.py` | ロケット、ミサイル、ロケット砲車、巡航ミサイルの煙の筋と噴射の炎、砲弾とてき弾の光の尾。飛んだ道すじを区切って、板 1 枚ずつで描く（描画は全部で 1 回）。`rockets` に入れた物には自動で付く（`smoke:false` で煙なし）。ほかの物に付けるときは `RKT.x.push([{pos,vel,spd},大きさ,秒,濃さ])` を毎コマ |
| `part_flame.js`、`patch_flame.py` | 火炎放射器、燃えている敵、燃える床、こわれて燃える車と車両（`flWreck`：炎と黒い煙）の炎。同じ動きの白い冷気（ブリザード。`cd`）。絵の作り方は、流れの計算 `asset/fx/flame.c` → `pack_f.py` |
| `part_fire.js`、`patch_fire.py` | 火炎系の武器（火炎放射器、インフェルノ、ドラゴン、衛星レーザー）と、燃えている敵の、大きな炎。描画は全部で 1 回。その場で燃え続ける炎（`fgGround`。粒を出し続けずに、同じ板を燃やし続ける）と、飛んでいく火の雲（`fgPut({k:1,…})`）の 2 種類。手前の炎でほとんど見えない炎は描かず、描く広さの合計にも上限がある（`fgHide`）。**板を途中で切るときは、ふちをぼかす（まっすぐな線が見える）。傾いている板（火の雲）は切らない**。火炎放射器で燃えた地面が敵を焼くのは `fgHot`（撃った側だけが計算する）、インフェルノの火の海は `zoneStep`（半径は武器の `r2`）。スマホと PC は、ひとつ前のコマの奥行き（`rtA`）を読んで、地面や体との境目をぼかす。描く順は、爆発の火と煙（4）のあとの 4.1。燃える車などの小さい炎は `part_flame.js`。**大きな炎を足すときは、粒をたくさん出さずに `fgGround` を使う**。絵（`fp/x/kaen.webp`）の作り方は、流れの計算 `asset/fx/kaen.c` → `pack_k.py` |
| `part_full.js`、`patch_full.py` | 画面いっぱい。iPhone の Safari は、まん中を上へなぞるとバーが消え、そのあとは固定する（文書だけを長くして、バーが出ている間だけ、上へなぞる指を Safari に渡す）。PC と Android は「全画面」のボタン（iPad は、指を下へ動かすと全画面が必ず終わる決まりなので、出さない）。**画面の部品を足すときは `position:fixed` で作る（`absolute` で body に置くと、長い文書の下へ行く）。高さは `vh` ではなく `dvh`（`vh` はバーが消えたときの高さ）。横向きで押す物は、上の端の 24px と下の端の 21px に置かない（`--st`・`--sb` を使う）** |
| `patch_view.py` | スマホと PC の画面の縦横の比、カメラの近さと広さ、計算のこわれた点を光らせない直し |
| `part_ally.js`、`patch_ally.py` | 隊員は、こちらに気づいていない敵を撃たず、離れて銃を向けて待つ（撃ち始めるのは自分か相方）。敵の群れと、無線の入れ違い（作戦 10・12・13・15 の `MISSIONS` の `src`）も、ここで直す |
| `part_net.js`、`patch_link.py` | 二人プレイの通信（PeerJS。中継は無い）。「VPN ごしに遊ぶ」、どこで止まったかの文、位置の合図だけを送る 2 本目の線（`p2pFast`。落ちても待たない）、切れたあとのつなぎ直し（`again`）、別のアプリに切りかえている間の待ち方、「番号を送る」、許可のあとも家の中の住所が隠れたままの端末の呼び直し（`p2pHold`）、相方の印を操作ボタンからどける計算（`mmIn`）。**合図の中身を変えるときは、前の版の相手とも遊べるようにする**（足すだけにし、無くても動くように）|
| `part_save.js`、`patch_save.py` | 作戦の途中のセーブ（自動と手動）と「続きから」。街は種から作り直し、変わった所だけをブラウザに保存する。スマホで画面の中身（WebGL）が消えたとき、保存してページを開き直すのも、このファイルの最後（`glBack`） |
| `patch_won.py` | 敵を全部たおしたあとに力尽きても、作戦は成功のまま。勝ちが決まったかは `isWon()`（最後の群れまで倒した。作戦 26 は `G.cleared` だけで決める）。勝ったあとは倒れたまま、終わりの無線を最後まで聞いて「作戦成功」になる（二人プレイで二人とも倒れたとき、倒れている間に相方が抜けたときも）。**`endGame(false)` を呼ぶ所を足すときは、`isWon()` も見る** |
| `patch_free.py` | 出撃と帰還をくり返しても、前の街と隊員の形が残らないようにする。**街の形を控え（`Map` など）に入れるときは、街を捨てたら控えも消えるようにする** |
| `part_sync.js`、`patch_sync.py` | 記録とセーブをほかの端末へ引き継ぐ（4 桁の番号で 2 台をつなぎ、記録を合わせる。通信は二人プレイと同じ PeerJS） |
| `part_nushi.js`、`part_nufx.js`、`part_nuwire.js`、`part_heli.js`、`part_m26.js`、`part_story.js`、`patch_nushi.py` | 作戦 26「山の灯り」と山の主（ヌシ）：体と動き、見せ場（鳥、岩、足あと）、送電鉄塔と電線、回収ヘリ、作戦の流れ、話のつながり（15・21・25 番のあとの地震、9 番の無線の言いかえ `op_8_1.mp3`）。模型・声・音の作り方と、変えるときの決まりは `asset/nushi/README.md`。**26 番の途中で変わる物を足したら `m26Save`・`m26Load` にも足す（途中から加わる相方にも、同じ物で伝わる）。作戦は必ず後ろに足す**（クリア記録は作戦の番号で残る） |
| `part_atari.js`、`patch_atari.py` | 当たり判定を、見えている形に合わせる。人（自分、隊員、相方）は、がれき、飛び散ったかけら、倒れた木、車、庭、公園、生け垣、道ばたの物、岩、家と目印の建物の足もとに、「高さの地図」（`AtP`。形を真上から見た、ます目ごとの高さ）で乗り、ぶつかる（`atMan`）。弾、ロケット、手榴弾、カメラは、がれきの面と、家・岩・目印の建物・クレーン・歩道橋・地底の岩の三角形（`AtS`）に当たる。敵と車両は、前からの箱と、ならしたがれきの高さ（`atRough`）のまま。**街に物を足したら：こわれる物（`BK`）は、形から自動で付く。まとめて置く飾りは、`AT_DE` に名前とますの大きさを足す（無い物は素通りになる）。地底は `atCv`。`buildings` の並びの順番は変えない（二人プレイとセーブが番号で使う）。建物の `b.sp` は店の印。高さを返す計算は、物が無い所では 0 ではなく -1e9 を返す（地底、くぼ地、地下道の地面は 0 より低い）。弾とカメラは、近くの建物だけを調べる（24m 角の一覧 `ATB`・`BG`。街を作り終えた所で 1 回だけ作る）。物理計算の箱に覚える値を足すときは、`PHYS.addBody` の所（`patch_atari.py`）で、はじめに全部作る（あとから足すと、箱ごとに形が変わって、計算が遅くなる）**。歩くときのカメラと狙いの始まりも、ここ：`camOff.dist` は、壁に押されたいまのカメラの本当の近さ（弾の計算は、この 0.9 倍から始める）、離れたい距離は `camOff.w`、ロケット弾の筒の先がふさがっているときに撃つ場所をずらすのは `atMz` |
| `part_phys.js`、`part_enemy.js`、`part_tumble.js`、`part_warm.js`、`part_phone.js` | 物理計算（地下道のある街は地面が箱なので、がれきの山に体を乗せる面 `RUBP` を別に置く。乗るのは、倒れた敵とちぎれた体だけ）、敵の前の描画（`part_en.js` の模型を読めないときに使う）、飛ばされた敵の動き、出撃前の用意、スマホを軽くする |
| `tv/three-vr.js` | three.js r128 を VR 用に改造した物。`patch_three2.py` で作り、esbuild で `three-vr.min.js` にする（`node_modules/.bin/esbuild tv/three-vr.js --minify > tv/three-vr.min.js`）。使われなくなった形と束の、描くための控えを自分で捨てる（`lostGeometries`、`lostInstances`） |

**作戦の途中で変わる物を足したら、セーブにも足す。**`part_save.js` の `svSnap`（保存）と、`svState` か `svWorld`（再開）。支援要請と置く武器は `armSave`・`armLoad`。街を作る計算では、`Math.random` ではなく `RND$` を使う（種から同じ街を作り直すため）。VR かどうかで街を変えるときは、`VR.on` ではなく `svIron()` を使う。

模型と絵は `uchuu/fp/` にできあがった物がある。作り直すときだけ `setup.sh model` を実行し、`asset/work` で `python3 mkw.py <ファイル> <関数…>`（形）→ `python3 bake_veh.py <名前…>`（色と影の焼き付け、1 つ 1〜4 分）。車両 3 台は、そのあと `node veh_lod.mjs`（距離別の粗い形）と `python3 veh_tex.py`（絵を縮める）で、ゲームが読む `v_*` にする。戦車は `bake_tank.py`、銃は `bake.py`。下見は `pvv.py`。敵の虫は `python3 bugs.py ANT QUEEN SPIDER WASP BEETLE WING`（1 つ 30 秒。Blender はいらない。`mesh` を付けると形だけ書き直す）、ドローンとロボットは `python3 mkw.py mechs drone robot` → `python3 bake_mech.py DRONE ROBOT`、下見は `enview.mjs`。あとから足した銃は `python3 guns2.py <名前…>`（形）→ `python3 bake2.py out <名前…>`（焼き付け）→ 照準器だけは `python3 screens.py GS MS EL`（画面に絵を描く）→ `node arms_lod.mjs gun <名前…>` → `python3 arms_tex.py gun <名前…>`（スマホ用の軽い形と絵、`fp/p/`）。飛行機、爆弾、自動の銃は `python3 mkw.py air bomber striker gunship cruise bomb sentry` → `python3 bake_air.py <名前…>` → `node arms_lod.mjs air <名前…>` → `python3 arms_tex.py air <名前…>`（ゲームが読む `fp/air/a_*`）。`asset/work/out` は `uchuu/fp` そのものなので、焼き直すと公開用の絵が変わる。

## 試験

エミュレーターで動かす（GPU なし、1 秒に数コマ）。**同時に 1 本だけ**動かす。`cd /home/claude/uvr2/t` で実行し、最後の行の「エラー」が空なら通過。前の版のページ（`t/前の版.html`）と地下の作戦をくらべるときは、その版の `uchuu/fp/cv/c13.bin`〜`c15.bin` を `t/前の版.cv/` に置く（そのページだけが、そこから読む）。

| 確かめること | コマンド |
|---|---|
| VR の入る・出撃・一時停止・終わる・入り直す | `node test2.mjs ./u7.mjs` |
| VR の戦車と機銃 | `node test2.mjs ./mg.mjs` |
| VR のレーダー、体力と弾数の板、案内の文字が、両目とも重ならないか。敵のいる向きに点が出るか、設定で大きさが変わるか、印の大きさ・場所・向き（VR の頭に付く表示、レーダーの印を変えたとき） | `NODRAW=1 SEED=7 W=480 H=320 node test2.mjs ./radar.mjs`（約 50 秒。「全部 OK」なら通過）。撮るのは `SHOT=1 K=stand,msg,toast,size,ads,lefty,tanka,mlrsa SEED=7 W=480 H=320 node test2.mjs ./radar.mjs`（`PAGE=前の版.html O=前` で前の版。左半分が左目） |
| スマホと PC のレーダーの印：物資が敵の点より小さいか、車両が正しい場所と向きに出るか、遠い車両がかくれないか、1 回描く重さ（レーダーの印、車両を変えたとき） | `NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./radarph.mjs`（約 15 秒。`UA=pc` で PC、`ML=` で地図）、二人プレイ（相方の点、相方が乗った車両、相方が呼んだ支援）は `HOST=ph DRAW=none node coop.mjs ./radarnet.mjs`（`HOST=ph` なしも）。「全部 OK」なら通過。撮るのは `SHOT=1 FULL=1 K=near,mid,far,tank LAZY=1 SEED=7 SAME=1 DSF=2 node soloph_run.mjs ./radarph.mjs`（`PAGE=前の版.html O=前` で前の版） |
| VR で銃を構えると照準器が目に合うか（銃の模型を足したとき、直したとき） | `W=480 H=320 node test2.mjs ./aim.mjs`（`L=1` で左利き、`K=HR,ST` で選ぶ。最後の行の NG が 0 なら通過）|
| VR で手榴弾を投げる（振った向きと強さ、壁、取り消し、投げて置く物） | `W=480 H=320 node test2.mjs ./toss.mjs`（`L=1` で左利き、`K=振る,壁` で選ぶ。NG が 0 なら通過）。二人プレイで同じ所へ飛ぶかは `node coop.mjs ./tossnet.mjs`（「全部 OK」なら通過）|
| スマホ 1 人（戦車、一人称） | `node soloph.mjs && NODRAW=1 node soloph_run.mjs ./s5.mjs` |
| スマホ 1 人で車両 4 台（乗る、走る、撃つ、席替え） | `NODRAW=1 node soloph_run.mjs ./x1.mjs`、地図ごとの置き場所は `./x10.mjs` |
| VR の爆発で止まらないか（操作中に計算式が作られない） | `W=480 H=320 K=tank,scout node test2.mjs ./x18.mjs`（「計算式の合計」が 0 なら通過）|
| 建物が崩れるときに止まらないか（ビル、家、倉庫、コンテナ） | スマホ `ML=1 NODRAW=1 node soloph_run.mjs ./x20.mjs`、VR `ML=1 W=480 H=320 node test2.mjs ./x20.mjs`（`ML=0` 住宅地、`7` 港。「計算式の合計」が 0 なら通過。スマホの住宅地は、敵の模型の分で 2 まで出る）|
| VR で車両 3 台 | `node test2.mjs ./x3.mjs`（`K=scout,apc,mlrs`。絵は `w_*.png`）|
| 二人プレイの通し | `node coop.mjs ./c3.mjs`、地図ごとは `./c6.mjs` |
| スマホ同士の二人プレイ（部屋を作る側もスマホ） | 二人プレイの試験の前に `HOST=ph` を付ける（`HOST=ph node coop.mjs ./c3.mjs` など、どれでも）。通信や二人プレイの進行を変えたら、付けたものと付けないものの両方で動かす |
| 二人プレイで、抜ける、読み直す、別のアプリへ切りかえる、一時停止中に入る、番号を送る | `HOST=ph EXB=1 node coop.mjs ./cobye.mjs`、`HOST=ph` で `./phbg.mjs`、`./phpau.mjs`、`./cosend.mjs`（「全部 OK」「全部 ○」なら通過）。前の版の相手との組み合わせは `PAGE=index.html PAGE2=前の版.html node coop.mjs ./c12.mjs`（`PAGE2` が参加する側。入れかえてもう 1 回）。three.js を変えたあとは、前の版の three を `t/前の版.three.js` に置く |
| 二人プレイを、でたらめな操作で長く遊ぶ（歩く、撃つ、244 種の武器、乗り降り、倒れる、回線が切れる、抜けてまた入る）。2 台の戦場がそろっているか | `HOST=ph DRAW=none ML=1,7 SEC=120 SEED=1 node coop.mjs ./corand.mjs`（`ML` は作戦、`SEED` を変えると別の動き。「全部 OK」なら通過） |
| マイクを許可しても家の中の住所が隠れたままの端末、相方の印とボタンの重なり、画面の中身（WebGL）が消えたとき、位置を送る速い線がこわれたとき | `HOST=ph DRAW=none` で `./cohold.mjs`、`./comark.mjs`、`./gllost.mjs`、`./coheal.mjs`（「全部 ○」なら通過） |
| 何回も続けて出撃して、残る物が増えないか（街、隊員、敵の形や、形の控えを足したとき） | スマホ `HOST=ph DRAW=none K=9 MS=1,0,5 node coop.mjs ./many.mjs`（`K` は地図の数の 3 倍。`DUO=1` で二人）、VR `W=480 H=320 K=4 node test2.mjs ./many.mjs`（「OK」なら通過） |
| 離れた回線の二人プレイ（自宅と、外から VPN） | root で `ON=ab vpn/run.sh full vpn`（つながるか）、`ON=ab vpn/run.sh full cut`（作戦の途中で 5・15・25 秒切れて、もどるか）、`ON=ab LAT="60 25 1" vpn/run.sh full far`（悪い電波でなめらかか）。`SW=1` で外のスマホが部屋を作る |
| 二人プレイの画面の絵、部屋を作る側のスマホの重さと通信の量 | `HOST=ph node coop.mjs ./coui.mjs`（`BW=390 BH=844` で縦）、VR の作戦室は `node coop.mjs ./uivr.mjs`、重さは `HOST=ph node coop.mjs ./cowt.mjs` |
| 同じ車両に二人、別々の車両 | `node coop.mjs ./c7.mjs`（戦車）、`./c15.mjs`（ほかの 3 台）、`./c17.mjs`（弾が相方に見えるか）、`./c18.mjs`（弾が相方の画面でも同じ所まで飛ぶか。ほかの試験と同時に動かさない）、自動操縦は `./c10.mjs` |
| 敵の攻撃で、乗っている車両の装甲が減るか、どのくらい減るか（敵、車両、傷を変えたとき） | スマホ `NODRAW=1 LAZY=1 SEED=7 DI=1 SEC=20 K=tank,scout T=ant,acid,queen,spider,web,wasp,beetle,drone,robot D=front,side,back node soloph_run.mjs ./kami.mjs`（残りは `K=apc,mlrs`。「減り 0」が無ければ通過。クモの糸 `web` は、車体の低い偵察車の前からだと、20 秒では 1 本も当たらないことがある：`SEC=120` で見る。`N=8` で囲まれたとき、`V=8` で走りながら、`DI=0,1,2,3,4` で難しさ、`PAGE=前の版.html`）、VR `W=480 H=320 NODRAW=1 K=tank,scout node test2.mjs ./kamivr.mjs`、二人 `HOST=ph DRAW=none K=tank W=B node coop.mjs ./kaminet.mjs`（`W=A,B,AB` で乗る人。`HOST=ph` なしも。`PAGE2=前の版.html` で前の版の相手）、こわれたとき・降りたとき・走って振りほどいたとき `NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./kamidie.mjs`。あとの 3 つは「全部 OK」なら通過。走って敵をひく強さは `./kamir.mjs`（前の版と比べる）、噛みつく所の絵は `./kamip.mjs` |
| 足した武器と支援要請を、スマホで 1 つずつ使って撮る | `LAZY=1 W=KB0,EL0 node soloph_run.mjs ./a2.mjs`（支援）、`./a3.mjs`（銃など。`FPV=1` で一人称）。絵は `/tmp/sh/` |
| 弾の見え方を、1 コマずつ続けて撮る（銃を足したとき、光を変えたとき） | スマホ `LAZY=1 W=HR0,LS0 T0=.0 N=6 node soloph_run.mjs ./trc.mjs`（`FPV=1` で一人称、`ZOOM=1` で狙う、`ML=23` で夜。バルカンは `T0=1`。`VAR=` で、同じ街のまま光の強さを変えて撮り比べる。`SEED=7 SAME=1 PAGE=前の版.html` で、前の版と、同じ街・同じ弾の場所で見くらべる。VR の `trcv.mjs` も同じ）、VR `GN=HR0,LS0 N=5 T0=.02 node test2.mjs ./trcv.mjs`、銃の種類の見本を並べる `KS=HR,HN,LS V=back,side node soloph_run.mjs ./trl.mjs`。絵は `/tmp/sh/` |
| 武器が、画面の「射程」の所まで本当に届き、その先へは届かないか（武器を足したとき、射程や弾の速さを変えたとき） | `node range.mjs`（約 25 秒。`W=HR,SP` で種類、`LVS=0,99` で強さ、`PAGE=../前の版.html` で前の版を測る。「全部 OK」なら通過） |
| 作戦を自動の操作で遊ばせて、最後まで進むか、前の版より難しくなっていないか（射程、威力、敵の強さや動きを変えたとき） | `ML=0,5 SEEDS=1,2 LO=HR+ST/BS+HN node rgplay.mjs`（`LO` は持つ 2 つの種類。その作戦のころに手に入る強さになる。`PAGE=../前の版.html` で前の版。1 つの作戦に 20〜120 秒。描かずに進めるので、4 本まで同時に動かせる。人より下手なので、前の版との差だけを見る） |
| 気づいた敵が、建物の上や壁で止まったままにならないか（敵の動き、当たり判定、街の建物を変えたとき） | `ML=1,5,7 N=8 node perch.mjs`（`K=屋上` で、壁ぎわに立った自分の真上から下りて来るか、`K=壁` で、建物の向こうから来るか。家の屋根は `ML=0 H=6 HM=9 K=屋上`。`PAGE=../前の版.html` で前の版。「全部 OK」なら通過） |
| 車両をビルや家のそばに止めたとき、屋上の敵が下りて来て噛みつくか、壁と車両のすきまの敵が止まったり跳ね続けたりしないか（車両、敵の動き、当たり判定を変えたとき） | `NODRAW=1 LAZY=1 SEED=7 ML=1 K=tank T=ant,spider,beetle node soloph_run.mjs ./kamiwall.mjs`（`ML=0 H=4 HM=9 FREE=0` で家、`PL=屋上 NB=20` で屋上だけたくさん、`PAGE=前の版.html`。「全部 OK」なら通過） |
| 二人プレイで、相方の弾が同じ見え方と向きで見えるか | `node coop.mjs ./trcnet.mjs`（「全部 OK」なら通過）|
| iPhone の Safari のバーをまねて、上へなぞると消えるか、そのあと戻らないか、一覧・視点・ボタンがこれまでどおり動くか（指の操作、画面の部品、画面の大きさを変えたとき） | `NODRAW=1 LAZY=1 node full.mjs`（`K=menu,edge,play,never,port` で場面を選ぶ）、PC の「全画面」のボタンは `K=pc` を付ける。「全部 ○」なら通過 |
| 画面に、とびぬけて明るい点（白い玉になって光る）が出ていないか、どの物が描いているか | `LAZY=1 DSF=2 W=HR0 N=60 node soloph_run.mjs ./flash.mjs`（「明るすぎる点が出たコマ」。計算のこわれた点は、出ても画面ではまわりの色で埋まる）|
| スマホと PC の画面を、場面ごとに撮る（カメラの近さや広さを変えたとき） | `LAZY=1 ST=walk,zoom,fpv,tank,mg,scout,apc,mlrs node soloph_run.mjs ./view.mjs`（`BW=390 BH=844` で縦向き、`BW=1280 BH=720` で PC の形、`N=5` で撃ちながら）。カメラの数字を同じ街で比べるのは `./cam.mjs`、題字の画面は `./ttl.mjs` |
| しぶき、粉じん、炎、酸を、1 コマずつ続けて撮る（それぞれの部品を変えたとき、敵や材質を足したとき） | 敵に当たったしぶきと、地面と壁のしみ `LAZY=1 FO=ant,spider M=hit TS=.05,.12,.3 node soloph_run.mjs ./spl.mjs`（`M=kill` でたおす、`M=wall` で壁のしみ）、VR `FO=ant node test2.mjs ./splv.mjs`、壁や道 `LAZY=1 K=wall,road node soloph_run.mjs ./imp.mjs`（`C=road,wall,soil` で材質の見本）、酸 `LAZY=1 T=ant node soloph_run.mjs ./acid.mjs`（`SAMPLE=1` で、針、光線、砲弾の見本）。使い方は各ファイルの先頭 |
| 火炎系の武器の炎を、場面ごとに撮る（炎、火炎系の武器を変えたとき） | スマホ `LAZY=1 SEED=7 SAME=1 K=jet,gnd,wall,np,db,burn node soloph_run.mjs ./honoo.mjs`（敵へ噴く、地面をなめる、壁へ噴く、インフェルノ、ドラゴン、燃えている敵。`FPV=1` で一人称、`ML=23` で夜、`CAM=side` で横から、`FPS=30 SEC=3` で動画用、`PAGE=前の版.html`。`NODRAW=1 AR=1` で、炎の数と描く広さ）、VR `SEED=7 SAME=1 GN=FL0,NP0 N=4 EV=36 T0=.6 PT=-.12 NONPC=1 W=1200 H=700 node test2.mjs ./trcv.mjs`。絵は `/tmp/sh/` |
| 燃えた地面と火の海が、決めた広さの中の敵だけを焼くか（火炎系の武器の数字、炎を変えたとき） | `NODRAW=1 LAZY=1 node soloph_run.mjs ./yake.mjs`、二人 `HOST=ph DRAW=none node coop.mjs ./yakenet.mjs`（`HOST=ph` なしも。`PAGE2=前の版.html` で前の版の相手）。「全部 OK」なら通過 |
| 作戦を始まりから終わりまで遊んだときの、効果（火、煙、しぶき、弾）を描く重さを、前の版と比べる（効果を足したとき、変えたとき） | `FX=3 ML=22,23,24 SEEDS=1,2 LO=HR+ST node rgplay.mjs`（ゲームの 3 秒ごとに 1 枚描いて測る。1 つの作戦に 1〜2 分。`PAGE=前の版.html`。**この試験は 1 本だけで動かす**。「全部の平均」と「重い 1 割」を見る。同じ版でも、回ごとに 1〜3 割ちがうので、3 回ずつより多く） |
| 爆発、しぶき、火炎放射器、粉じんの重さを、前の版と比べる | `K=boom,volley,mg,rob,fire,gnd,np,wall,fall,kill,mech N=1 node wfx.mjs 前の版.html index.html`（描く側は効果だけ、計算は 1 コマ全体。`gnd` は地面を焼く、`np` はインフェルノ、`mech` は歩行兵器の大爆発、`mech3` は 3 体続けて。`V=1` で描く物ごと。`FPV=0,1 ONE=1` で、三人称と一人称の全部の場面を、ページを 1 回開くだけで続けて測る（版を 1 つずつ。約 2 分）。ほかの重い作業を止めてから） |
| 車両の照準、機銃や砲の煙を撮る（車両、照準、煙、しぶきを変えたとき） | スマホ `SEED=7 LAZY=1 K=tank,scout,apc,mlrs S=a,b FO=ant FD=30 node soloph_run.mjs ./vph.mjs`（`S=a` が主な武器、`b` が機銃。`F=1 N=4 EV=6 T0=1` で撃ちながら続けて、`REL=1` で撃ち終わったあと、`ZM=1` でズーム、`FP=1` で一人称、`ML=23` で夜）、VR `SEED=7 W=960 H=520 K=tank S=a F=1 N=4 FO=ant node test2.mjs ./vveh.mjs`（`W=2400 H=1300` で Quest に近い細かさ）。`PAGE=前の版.html` で前の版。絵は `/tmp/sh/` |
| 車両の武器をのぞいたとき、まん中に見えている所へ弾が行くか、のぞく・やめる・降りるで画面が残らないか（車両、照準、カメラを変えたとき） | `NODRAW=1 LAZY=1 node soloph_run.mjs ./gnr.mjs`（`K=tank,apc,mlrs` で選ぶ、`FP=1` で一人称の設定、`UA=pc` で PC。「全部 ○」なら通過）。のぞいている間の重さは `RIDE=tank,mlrs SEAT=a ZM=1 CALM=1` を付けた `wab.mjs` |
| Quest の砲手のモニター：出る席と出ない席、まん中と弾の行く所が合っているか、ロケット砲車の上からの眺めが建物にさえぎられないか、「射撃可・装填中・弾切れ・射程外」、映す回数、計算式が作られないか（モニター、車両の席、砲の向き、Quest の描き方を変えたとき） | `NODRAW=1 W=480 H=320 SEED=7 node test2.mjs ./monv.mjs`（約 1 分。`ML=5` で高いビルの街。「全部 OK」なら通過）。絵は `vveh.mjs` の `S=a`（`HP=-.4 HW=-.36` で、顔をモニターへ向ける） |
| ロックオンの決まり：合わせた敵だけか、かかる時間、外れる・隠れる・切れる、ロックなしはまっすぐか、まとめてロック、ロケット砲車、印が残らないか（誘導する武器、敵の当たりの形、照準、カメラを変えたとき） | スマホ `NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./lock.mjs`（`UA=pc` で PC、`FP=1` で一人称、`K=壁` で壁の向こうの敵だけ、`K=地形 ML=1` で見通しの計算。`ML` は 9・10・12 も）、VR `W=480 H=320 SEED=7 node test2.mjs ./lockv.mjs`（計算式が作られないことも見る）、二人 `DRAW=none node coop.mjs ./locknet.mjs`（`HOST=ph` も。`PAGE2=前の版.html` で前の版の相手）。「全部 OK」なら通過 |
| 誘導ミサイルが、壁の向こうの敵に、壁をよけて届くか（街の作り方、建物、橋、当たり判定、誘導ミサイルの速さや曲がり方を変えたとき） | `W=HM0,MX0,VM0,car N=250 ML=1 NODRAW=1 LAZY=1 node soloph_run.mjs ./navhit.mjs`（`ML` は 1 つずつ：`0`・`1`・`5`・`7`・`9`・`10`・`12`。1 つ約 1 分。`MV=1 T=ant,wasp` で動く敵、`SD=` で別の場所、`V=1` で届かなかった例、`KO=1` で建物の 3 割と、壊れる大きな物を全部こわしてから。99% より上なら通過。地下の作戦 13・14・15 は `ML=12`・`13`・`14` で、97.5% より上なら通過。`WIDE=1` で、敵の歩けない所にも的を置く）。撮るのは `LAZY=1 SEED=7 SAME=1 DSF=2 ML=1 WL=2 G=HM0,MX0 node soloph_run.mjs ./navshot.mjs`（`LIST=1` で壁の一覧、`AIR=1` で上から、`MOV=1` で動画のコマ）、VR は `K=wall NICE=1 SEED=7 W=1600 H=900 node test2.mjs ./lockvshot.mjs` |
| ロックの印と、弾が追う所が、見えている敵の体に重なっているか（敵の模型、当たりの玉 `enSph`、敵の動きを変えたとき） | `LAZY=1 BW=760 BH=460 SEED=7 node soloph_run.mjs ./lkfit.mjs`（`T=ant,queen` で種類、`D=14,40,90` で距離。「全部 ○」なら通過） |
| 誘導ミサイルが動く敵に当たる割合と、ロックの計算の重さ。印の絵と動画 | `NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./lockhit.mjs`（`PAGE=前の版.html` で前の版）、`./lockcost.mjs`（敵 80 体で 0.1ms まで）、指に近い動きでロックするまでの秒 `./lockhuman.mjs`（`CR=14` で敵が固まっているとき。約 1 秒まで）。絵は `LAZY=1 SEED=7 DSF=2 K=hm,mx,vm,car,carz node soloph_run.mjs ./lockshot.mjs`（`BW=390 BH=844` で縦）、VR `SEED=7 W=1600 H=900 node test2.mjs ./lockvshot.mjs`、動画のコマは `./lockmov.mjs` |
| 自動エイムが無いか：何も無い所を狙って当たらないか、敵が前に来ても狙いと印が動かないか（銃、車両、照準、敵の当たりを変えたとき、狙って撃つ武器を足したとき） | スマホ `NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./noaim.mjs`（`FP=1` で一人称、`UA=pc` で PC、`K=foot,veh,drive`・`V=tank`・`W=HR0,LG0` で選ぶ）、Quest `NODRAW=1 W=480 H=320 SEED=7 node test2.mjs ./noaimvr.mjs`。「全部 ○」なら通過 |
| 弾が当たる所が、見えている敵の体と合っているか（敵の模型、`enPose`、`part_hm.js` を変えたとき） | `LAZY=1 BW=760 BH=460 SEED=7 node soloph_run.mjs ./hitfit.mjs`（`T=ant,spider` で種類、`OV=1` で、当たる所を赤く重ねた絵。「全部 ○」なら通過）|
| 車両が通れない大通りがないか（道、壁、街の作り方を変えたとき） | `ML=0,1,5,7 SEEDS=1,2 NODRAW=1 node soloph_run.mjs ./roads.mjs`（「NG 0」なら通過。地下道に突き当たる細い道は、もともと行き止まり） |
| 車両が走っているところを撮る（走った跡、砂ぼこりを変えたとき） | スマホ `SEED=7 LAZY=1 ML=1 K=tank,scout,apc,mlrs node soloph_run.mjs ./drive.mjs`（`ML=9 POS=0,20` で森、`WX=rain` で雨、`ML=10 RIV=20 YAW=1.5708 N=120` で川を渡る）、VR `SEED=7 W=960 H=520 ML=9 POS=0,20 K=tank node test2.mjs ./drivev.mjs`。絵は `/tmp/sh/` |
| 武器を選ぶ画面と図鑑を撮る | `LAZY=1 NODRAW=1 LO=KB0,BK0/NP0,EL0 node soloph_run.mjs ./wsel.mjs`（持つ 2 つの組を `/` で区切る）|
| 最後の群れを倒したあと、「MISSION CLEAR」の字と勝利の曲が 1 回だけ出て、作戦の成功も 1 回だけ進むか（群れの流れや、画面の字を変えたとき） | `NODRAW=1 LAZY=1 node soloph_run.mjs ./clear.mjs`（「全部 OK」なら通過）|
| 敵を全部たおしたあとの自爆で、作戦失敗にならないか。たおし切る前の自爆は、失敗のままか（傷、倒れ方、作戦の終わり方を変えたとき） | スマホ `NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./jibaku.mjs`（`FP=1` で一人称、`UA=pc` で PC、`K=字,相打ち` で選ぶ）、二人 `HOST=ph DRAW=none SEED=7 node coop.mjs ./jibakunet.mjs`（`HOST=ph` なしも。`PAGE2=前の版.html` で前の版の相手）、VR `NODRAW=1 SEED=7 W=480 H=320 node test2.mjs ./jibakuvr.mjs`（結果の画面と作戦室で手が見えるかも。絵は `NODRAW` なしで `SHOT=1`）。「全部 OK」なら通過 |
| 支援要請の決まり（前からのセーブに加わる、待ち時間、地下では呼べない、作戦中の保存と復元） | `NODRAW=1 LAZY=1 node soloph_run.mjs ./a4.mjs`（「全部 OK」なら通過）|
| 足した武器と支援を使っている間の、スマホの重さ | `NODRAW=1 LAZY=1 W=MX0,BK0,KB0 node soloph_run.mjs ./a5.mjs`（前からある武器と並べて比べる）|
| 足した武器と支援要請を VR で使って、止まらないか（計算式が作られない） | `W=480 H=320 WP=BK0+VC0,GS0+RG0 node test2.mjs ./x21.mjs`（出撃ごとに持つ 2 つ。「計算式の合計」が 0 なら通過。`SHOT=1 SH=/tmp/sh/` で絵）|
| 足した武器と支援要請が、二人プレイの相方にも見えるか、傷が入るか | `node coop.mjs ./c19.mjs`（`W=KB0,BK0 SIDE=AB` で選ぶ。街は `SEED=1` に決めてある。「全部 OK」なら通過）|
| セーブと「続きから」（保存 → 開き直し → 再開で、敵も街も元どおりか） | スマホ `ML=1 node sv_rt.mjs`（`RIDE=scout` で車両に乗る）、VR `node sv_vr.mjs`（`RIDE=tank` で、砲手のモニターがもどるかも）、二人 `DRAW=none node coop.mjs ./sv_co.mjs`、VR で再開してから構える・投げる `node sv_hold.mjs`、困る場面 `node sv_edge.mjs`、街を全部こわした `ML=1 node sv_all.mjs`。最後が「全部 ○」なら通過 |
| ほかの端末への引き継ぎ | 2 台の記録がそろうか、切れたとき、おかしなデータ `node sv_sync.mjs`。Quest の途中からスマホで続け、また戻す `ML=1 node sv_move.mjs`（`FROM=ph` でスマホから）。画面の絵は `V=phl node sv_syui.mjs` |
| 街の階段を全部、下から歩いて登り、屋上や床に入れるか、下りられるか、通り道に物がないか（街の作り方、ビル、階段、木を変えたとき） | スマホ `ML=0,1 SEEDS=1,2 NODRAW=1 node soloph_run.mjs ./stairs.mjs`（地図は `0` 住宅地、`1` 都市、`5` 高層、`7` 港）、PC は `UA=pc` を付ける、VR `ML=0,5 SEED=3 W=480 H=320 node test2.mjs ./stairs.mjs`。「NG 0」なら通過 |
| 体が物に埋もれないか、足もとの高さ、見えない壁（街の作り方、物の形、建物、がれき、岩を変えたとき） | `ML=0,1,5,7,9,10,12 NODRAW=1 LAZY=1 node soloph_run.mjs ./atari.mjs`（地図の全部を測る。`BOX=-150,10,-150,10` で一部だけ、`BROKE=1` で建物と、壊れる大きな物（高架道路や塔など）を全部こわしてから、`UA=pc` で PC、VR は `W=480 H=320 NODRAW=1 ML=0 node test2.mjs ./atari.mjs`）。「体 合計」の目安は、種 1 で、住宅地 630、都市 120、高層 90、港 70、森 20、渓谷 15、地底 10m² |
| はさまって出られない所がないか（同じとき） | `ML=0,1,5,7,9,10,12 N=3000 NODRAW=1 LAZY=1 node soloph_run.mjs ./atout.mjs`（地下は `ML=12`・`13`・`14` を 1 つずつ。`BROKE=.5` で、建物と大きな物の半分をこわしてから。「出られない」が 0 なら通過。都市と港の種 1 に、ビルとビルの間の .6m のすきまが 1 か所ずつ、前からある。歩いては入れない） |
| がれきの上を走って、引っかからないか（がれき、かけら、人の動きを変えたとき） | `ML=0,1,7 NODRAW=1 LAZY=1 node soloph_run.mjs ./atrun.mjs`（「止めた物」に、がれきがほとんど無ければ通過。`KO=1` は、落ちた高架や塔の残骸へまっすぐ走る：道路の床や鉄骨の横では止まってよい） |
| 隊員が、物に引っかからずについて来られるか、強さが前の版と同じか（隊員の動き、当たり判定、街に置く物を変えたとき） | `ML=0,1,5,7 node follow.mjs`、`ML=0,7 SEEDS=1,2,3 node fight.mjs`（どちらも `PAGE=前の版.html` と比べる。`KO=1 A=2 node follow.mjs` は、落ちた高架道路をまたいで行ったり来たり） |
| 弾とカメラが「近くの建物だけ」を調べる計算が、全部調べたときと同じ答えか（建物の足し方、`rayBox` を変えたとき） | `node atgrid.mjs`（`BROKE=.5` で建物の半分をこわしてから。「違い 0」なら通過） |
| 飛ぶ物（ロケット、戦車の砲弾、てき弾、手榴弾、敵の酸と光線）が、何も無い所で破裂しないか。地底、くぼ地、川、地下道など、地面が 0 より低い所も撃つ（当たり判定、地面の高さ、飛ぶ物を変えたとき） | `ML=0,1,5,7,9,10,12 NODRAW=1 LAZY=1 node soloph_run.mjs ./atfly.mjs`（`BROKE=.5` で建物の半分をこわしてから。「全部 OK」なら通過） |
| がれきの上を走っている間と、建物が次々に崩れている間の、スマホの計算の重さ | `ML=0,1 N=12 node wrub.mjs 前の版.html index.html`（順番を入れかえてもう 1 回。`PROF=1` で関数ごと。ほかの重い作業を止めてから） |
| 狙った所と、弾の行き先が合っているか：見えている的へ撃ったロケット弾が目の前で破裂しないか、目の前に見えている敵を弾が素通りしないか（歩く狙い、カメラ、撃つ場所、街の形を変えたとき） | `ML=0,1,5,7,9,10,12,13,14 N=700 NODRAW=1 LAZY=1 node soloph_run.mjs ./atmz.mjs`（`ZM=1` でのぞいて、`FP=1` で一人称、`V=1` で例を出す。「全部 OK」なら通過） |
| ロケットランチャー、インフェルノ、てき弾が、狙いより上へ飛んでいかないか。見えている敵に当たるか。地面までの長さが合っているか（飛ぶ武器の狙い、カメラ、筒の場所、街に置く物、地面の形、敵の当たりを変えたとき） | スマホ `ML=0,1,5,7,9,10,12 NODRAW=1 LAZY=1 node soloph_run.mjs ./nerai.mjs`（`ML` は 2 つくらいずつ、1 分。`UA=pc` で PC、`FP=1` で一人称、`ZM=1` でのぞいて、`V=1` で例、`PAGE=../前の版.html` で前の版）、Quest `ML=0 NODRAW=1 W=480 H=320 node test2.mjs ./neraivr.mjs`、戦車の砲 `ML=0,9 NODRAW=1 LAZY=1 node soloph_run.mjs ./neraitk.mjs`。「全部 OK」なら通過。撮るのは `./neraishot.mjs`（使い方はファイルの頭） |
| 壁ぎわのカメラ：岩や建物の中に入らないか、照準に見えている壁を弾がすり抜けないか、見まわしたときに 1 コマで跳ばないか（同じとき） | `NODRAW=1 LAZY=1 node soloph_run.mjs ./atcam.mjs`（`ML=`、`ZM=1`、`SEED=`、`V=1`。「全部 OK」なら通過） |
| 壊れる大きな物（高架道路、神社、塔、クレーン、歩道橋など。`part_kowa.js`）を、いろいろな向きで壊す：全部落ちきって止まるか、数がこわれないか、宙に浮いた残りが無いか、ほかの建物に入りこまないか、1 回の計算の長さ（壊し方 `plan`、街の大きな物を変えたとき） | `NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./kowa.mjs`（`ML` は `0`・`1`・`5`・`7`。`K=tower,hall` で種類、`N=3` で向きの数、`V=1` で 1 回ごと、`UA=pc`。1 つの街に 1〜2 分。「全部 OK」なら通過） |
| 同じ物を壊してからセーブ →「続きから」で、形、当たり判定、傷、つぶれた木と車が同じか | `ML=0,1,5,7 node kosave.mjs`（`K=pc` で PC。最後が「全部 ○」なら通過） |
| 同じ物が、二人の画面で同じ形に壊れるか。途中で抜けて入り直しても同じか | `HOST=ph DRAW=none ML=1 node coop.mjs ./konet.mjs`（`HOST=ph` なしも。`PAGE=index.html PAGE2=前の版.html` と、その逆で、前の版の相手。「全部 OK」なら通過） |
| 同じ物が壊れた瞬間に止まらないか（計算式が作られない）、Quest で消えたり、2 回描いたりしないか | VR `NODRAW=1 ML=1 W=480 H=320 SEED=7 node test2.mjs ./kopg.mjs`、スマホ `NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./kopg.mjs`（`UA=pc` で PC、`K=tower,hall` で種類、`SHOT=1` で壊れる途中の絵 `t/ko_種類_0〜4.png`。「全部 OK」なら通過） |
| 止まった残骸をまとめて描く計算で、消えた形や残った形が無いか、ビルの中のアーケードがいっしょにつぶれるか（`koMato`、がれきの形、VR の描く物の一覧を変えたとき） | スマホ `NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./komato.mjs`（`UA=pc` で PC）、VR `NODRAW=1 W=480 H=320 SEED=7 ML=1 node test2.mjs ./komato.mjs`（「全部 OK」なら通過） |
| 車両 4 台で、落ちた高架道路をのりこえられるか、跳ね上がらないか（残骸の形、車両の動きを変えたとき） | `NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./koveh.mjs`（`ML=5`・`7` も。`SHOT=1` で絵、`BLD=1` で、くらべるために、ふつうの建物の がれき。「全部 OK」なら通過） |
| 二人プレイで、がれきの上の相方と隊員の足もとが合っているか | `HOST=ph DRAW=none node coop.mjs ./atnet.mjs`（`HOST=ph` なしも。「全部 OK」なら通過） |
| がれきや庭の物の上に立った所、がれきの上の敵を撮る | `LAZY=1 ML=1 K=rub,foe node soloph_run.mjs ./atshot.mjs`（`K=pt PT="x,z,0,0"` で好きな所。`PAGE=前の版.html O=o` で前の版。使い方はファイルの頭） |
| 前の版で作った途中のセーブを、新しい版で再開できるか（街の作り方を変えたとき） | `ML=0,1,5,7 node sv_old.mjs 前の版.html index.html`。最後が「全部 ○」なら通過 |
| 同じ種から、どの端末でも同じ街ができるか（街の作り方を変えたとき） | `node sv_seed.mjs`、`MAPS=city,port node sv_dev.mjs`（引き継ぎの「違い」が「なし」なら通過） |
| 公開する一式で起動するか（`pub.sh` のあと） | Quest `node pubtest.mjs`、PC `FLAT=pc node pubtest.mjs`、iPhone `FLAT=ph node pubtest.mjs`（題字から出撃まで、ページのボタンで進む。**3 つとも動かす**。1 つずつ。`M=13` で、その作戦から始める：地下を変えたときは `M=13`〜`15` も）|
| スマホの描画の量を前の版と比べる | `SEED=7 node wt.mjs 前の版.html index.html`（`SEED` で同じ街になる。`M=0` で作戦）|
| スマホの計算時間の内わけ | `SEED=7 node wp.mjs 前の版.html index.html`（あとに書いた版が重く出やすいので、順番を入れかえてもう 1 回）|
| スマホの重さの小さな差（2 つの版を交互に測る） | `M=作戦 N=5 node wab.mjs 前の版.html index.html`（計算だけ。`RIDE=tank,mlrs SEAT=b CALM=1` で、車両の機銃を撃ち続けている間。`SEAT=a` は主な武器。`ED=9` を足すと噛まれている間、`DRV=1 ED=-14` を足すと追われて走る間）。`DRAW=1` を付けると、描く側の時間（三角形と画素の重さの目安。比の誤差は ±3〜4%）|
| スマホの重さの小さな差を、いくつかの街で平均する（1 つの街だけだと、同じ重さでも 1 割ずれることがある） | `python3 wabs.py 前の版.html index.html 作戦番号`（街 4 通り。「差」が「±」の 2 倍より小さければ同じ重さ） |
| スマホの描く側の時間を、描く物ごとに比べる（どの物が重くなったか） | `M=1,5 N=2 node wdraw.mjs 前の版.html index.html`（版ごとに別のブラウザで開き、遠くの粗い形ができてから測る。くり返しのずれは 1〜2%。`wab.mjs` の `DRAW=1` は、同じ版どうしでも 3〜10% ずれることがある。地下は `AT=.05,.3,.6,.95` を付けて、道の途中ごとに測る。`wt.mjs` も同じ）|
| 地下の作戦を、人のように歩きまわって、見えない壁、引っかかり、出られない所、足の埋もれが無いか（`asset/cave/coll.h`、`part_cwg.js` の人の歩き方、`part_atari.js` を変えたとき） | `ML=12 K=進む,壁,足 NW=600 DROP=2.4 NODRAW=1 LAZY=1 node soloph_run.mjs ./chikahito.mjs`、`ML=12 K=迷う NM=10000 …`（`13`・`14` も 1 つずつ。各 1〜2 分。`UA=pc` で PC。`PAGE=前の版.html` で前の版。その版の `c13.bin`〜`c15.bin` を `t/前の版.cv/` に置く。目安は、`進む` 1,200 回で手前で止まるのが 20 回まで、`壁` 600 回で「前」と「横」が合わせて 15 回まで、`迷う` の「出られない」が 0、`足` で岩に触れるのが .1% まで） |
| 地下の作戦 13・14・15：弾と岩の面がずれていないか、12 本の道を始めから終わりまで歩けるか、敵の道案内、群れの待つ場所（`asset/cave`、`part_cwg.js`、人の動きを変えたとき） | `ML=12,13,14 NODRAW=1 LAZY=1 node soloph_run.mjs ./chika.mjs`（`UA=pc` で PC。「全部 OK」なら通過） |
| 同じ作戦で、Quest の描く物の一覧からもれた岩が無いか、奥で一瞬止まらないか（計算式が作られない）、描く量（地底の形・材質・生き物を足したとき、VR の描き方 `part_world.js` を変えたとき） | VR `W=480 H=320 ML=12 node test2.mjs ./chikavr.mjs`（`13`・`14` も 1 つずつ。各 1〜2 分）、スマホ `LAZY=1 ML=12 node soloph_run.mjs ./chikavr.mjs`（`UA=pc` で PC）。「全部 OK」なら通過 |
| 同じ作戦の、コウモリ・光る魚・湯気・落ちる砂が動くか、敵が暗さにまぎれないか、炎と爆発と煙が明るすぎないか（`part_cwl.js`、もやと灯り `CWE`、敵の色、炎や煙を変えたとき） | `ML=12,13,14 LAZY=1 node soloph_run.mjs ./chikaiki.mjs`（「全部 OK」なら通過）、`ML=12 LAZY=1 node soloph_run.mjs ./chikadark.mjs`（`13`・`14` も。はっきり違う点が 45% より多ければ ○）、`ML=12 AT=0,60/2,90 K=fl,np,boom,mg LAZY=1 node soloph_run.mjs ./chikahi.mjs`（絵を見る。`AT` は「道の番号,始まりからの m」） |
| 同じ作戦を二人で：2 台が同じ地底に入るか、途中から加われるか、相方のページが前の版のとき（`part_cw.js`、通信、セーブを変えたとき） | `HOST=ph DRAW=none node coop.mjs ./chikanet.mjs`（`HOST=ph` なしも。`PAGE=index.html PAGE2=前の版.html` と、その逆で、前の版の相手。「全部 OK」なら通過） |
| 同じ作戦の形が、遅い回線で届くとき：読んだ割合が出るか、待つ間に別の作戦を選べるか、途中で止まったら前の洞くつで始まるか（`part_cw.js` の読み込みを変えたとき） | `node chikaload.mjs`（約 3 分。`K=slow,pick,stop` で選ぶ。「全部 OK」なら通過） |
| 同じ作戦で、かくれた所を描かない計算が、見えている物まで消していないか。環境音が場所ごとに鳴るか | `ML=12 N=40 LAZY=1 node soloph_run.mjs ./chikacull.mjs`（`13`・`14` も。`N=0 NODRAW=1` で、絵を描かずに、線だけで 2,500 か所を調べる。約 1 分）、`ML=12 NODRAW=1 LAZY=1 node soloph_run.mjs ./chikaoto.mjs`（「全部 OK」なら通過） |
| 群れがまだ気づいていない作戦（6・10・13・14・15・20）で、隊員が先に撃ったり近づいたりして起こさないか、自分が撃つと隊員も撃つか（隊員の動き、敵の気づき方、武器を変えたとき） | `SEC=45 A=0,1,2,3 D=38 ML=5,9 node aware.mjs`（残りは `ML=12,13`・`ML=14,19`、2 つ目からの波は `W=1,2`、前の版は `PAGE=前の版.html`）。最後が「全部 ○」なら通過 |
| 同じことを、二人プレイで（相方が撃つまで待つか） | `DRAW=none node coop.mjs ./awnet.mjs`（「全部 OK」なら通過）|
| 敵が 80 体いるときのスマホの重さ | `NE=80 node wt.mjs 前の版.html index.html`。小さな差は `NE=80 M=1 N=9 node wab.mjs 前の版.html index.html`（`DRAW=1` で描く側、`PROF=1` で関数ごと） |
| 街・森・地下を、好きな場所から撮る（作戦ごとに 13 か所。場所は `mapviews.json` に足す） | `MODE=ph ML=0,9 TS=7 node mapshot.mjs`（`MODE=vr` で VR、`pc` で PC。`PAGE=前の版.html` で前の版、`ONLY=a00,a20` で場所、`LS=hf.q:low` で画質「低」）。絵は `/tmp/sh/` |
| 敵の見た目を、街の中で 1 匹ずつ撮る | `T=ant,spider V=front,side node eg.mjs 名前`（`PAGE=前の版.html` で前の版、`VR=1` で VR の光）|
| 敵の動きの連続写真（攻撃、ひるみ、倒れ方） | `T=ant A=atk SEED=7 ML=7 AT=80,-25,1.2 CLR=48 node mv.mjs 名前`（`A=atk,hold,jump,stomp,hit,die,blast`、`PAGE=前の版.html`） |
| 敵を倒した瞬間の、体の跳ね方、しぶき、しみの連続写真（倒れ方、しぶき、銃の強さを変えたとき） | `LAZY=1 ML=1 SEED=7 REPL='R?R.seed:(Math.random()*1e9)\|0=>R?R.seed:7' T=ant,spider F=4 node soloph_run.mjs ./kill.mjs`（`F` は弾の強さ：隊員 3、小銃 4、散弾銃 6、狙撃銃 12。`W=HR0 HP=3` で本物の銃、`CAM=1.57,.1,17,2.4,46` で横から、`FPS=30 SEC=2` で動画用、`PAGE=前の版.html`）。倒れ方の割合、跳ねた高さ、止まるまでの秒数は、`NODRAW=1 STAT=16` を足す（約 20 秒）。`RUB=1` で、ビルをこわして、がれきの山の上で倒す。`FPV=1` で一人称。歩行兵器は `T=robot FD=30 PT=.06 TS=.2,.8,1.3,1.5,1.7,2,2.5,4,6`（1.16 秒で大爆発） |
| 歩行兵器の、弾が当たる面と、画面に見えている形が合っているか（模型、動き、`part_mech.js` を変えたとき） | `LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./mechpt.mjs`（「全部 OK」なら通過。約 1 分）、撃たれたときの体の揺れ（度）は `NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./mechjolt.mjs`、ちぎれた手足が立ったままや宙で固まらないかは `NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./mechlimb.mjs`（`ML=22` で港。「OK」なら通過。約 15 秒） |
| 歩行兵器を撃って、倒して、燃えている間に止まらないか（計算式が作られない） | スマホ `NODRAW=1 node soloph_run.mjs ./mechpg.mjs`（`UA=pc` で PC）、VR `NODRAW=1 W=480 H=320 node test2.mjs ./mechpg.mjs`。撃つ・倒す・大爆発のあとが 0 なら通過（「現れる」では、弾の光や影の分が 1〜3 出ることがある） |
| 二人プレイで、敵の動きが相方の画面にも出るか（`part_act.js` を変えたとき） | `node coop.mjs ./mvnet.mjs`（「違う種類の数」が 0 なら通過）|
| 隊員の動きの連続写真（隊員、銃を変えたとき） | `AT=-75,-70,4.95 A=fire,reload,turn,grab,knock,die WP=ar,sg,sr,rl FW=1 node sq.mjs 名前`（`WHO=me` で三人称の自分、`PAGE=前の版.html`、カメラは `CAM=`。使い方はファイルの頭）|
| 隊員の身ぶりと会話の連続写真（台詞、身ぶり、隊員の動きを変えたとき） | `L=q_tidle_A_3,q_tidle_S_4 N=12 DT=.7 node ges.mjs 名前`（`L` は無線の声の番号。`AIM=1` で敵がいるとき、`ANG=1` で腕の向きと敵の向きの数字も出す）。二人プレイの両方の画面に出るかは `HOST=ph node coop.mjs ./gesnet.mjs`（「全部 OK」なら通過）|
| 人の見た目を、いろいろな向きと動きで何回も撮る（人の形や絵を変えたとき） | スマホ `node live.mjs` を開いたままにして `asset/hito/toru.py` で撮る（使い方は `toru.py` の頭）、VR `W=960 H=700 SEED=7 node test2.mjs ./hitov.mjs`。重さは `SQUAD=1 CALM=1 M=1 node wab.mjs 前の版.html index.html`（隊員を前に並べたまま測る） |
| VR で、隊員が震えたり、がたついたりして見えないか（隊員の動き、間引き、銃の向き、隊員の移動を変えたとき） | `NODRAW=1 SEED=7 W=480 H=320 node test2.mjs ./gata.mjs`（約 40 秒。`K=立つ,走る,見回す,戦う,乗る,がれき,飛ぶ` で場面、`HZ=36` でコマ数が落ちたとき、`ML=0` で地図、`V=5` で大きく動いた所の前後のコマ、`PAGE=../前の版.html` で前の版。「全部 OK」なら通過） |
| 隊員の体や敵が、1 コマだけ飛んでいないか（隊員・敵の動き、敵の移動を変えたとき） | `ML=7 node pop.mjs`（`ML=1` で都市。約 50 秒。目安はファイルの頭。`V=1` で飛びの前後の数字も出す）|
| 敵の声・足音が動きと合っているか（敵の動き、音を変えたとき） | `LOG=1 NOV=1 T=ant,wasp node evmov.mjs x.mp4`（鳴った音の時刻と名前だけ）、`node evmov.mjs 出力.mp4` で 8 種類の音つきの動画（約 6 分）、`PLAY=14 STEM=1` で撃ち合う場面（新しい音と前からの音を別々の WAV にも出す）。1 体だけを撃って倒す音つきの動画は `PLAY=10.5 PT=robot EHP=40 STAY=1 SOLO=1 CALM=1 DIST=26 AT=auto`（`EHP` は倒れるまでの弾の数） |
| 足音と車両の音が、足もとの種類と歩数に合い、降りる・終わる・もどるで残らず消えるか（歩き方、車両、地面、音を変えたとき） | スマホ `NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./ashi.mjs`（`ML` は `0`・`9`・`10`・`12`〜`14` も、`UA=pc` で PC、`NAI=1 REPL='fp/x/ashi.bin=>fp/x/nai.bin'` で音のファイルが無いとき。1 つ約 40 秒）、VR `NODRAW=1 SEED=7 W=480 H=320 node test2.mjs ./ashivr.mjs`、二人 `HOST=ph DRAW=none node coop.mjs ./ashinet.mjs`（`HOST=ph` なしも。`PAGE=index.html PAGE2=前の版.html` で前の版の相手）。「全部 OK」なら通過 |
| 建物が崩れる音と瓦礫が落ちる音が、建物の種類と、地面に当たる瞬間に合っているか、爆発の音に軽い小石の音が残っていないか（建物のこわれ方、かけら、爆発、音を変えたとき） | スマホ `NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./gare.mjs`（`ML` は `0`・`7`・`12` も、`UA=pc` で PC、`NAI=1 REPL='fp/x/gare.bin=>fp/x/nai.bin'` で音のファイルが無いとき。1 つ約 20 秒）、二人 `HOST=ph DRAW=none node coop.mjs ./garenet.mjs`（`HOST=ph` なしも。`PAGE=index.html PAGE2=前の版.html` で前の版の相手）。「全部 OK」なら通過 |
| ゲームの音を、絵とずれずに録る（音を変えたとき、前の版と聞きくらべる動画を作るとき） | `K=tank S="2:0,0;5:0,1;2:.6,1" node okuon.mjs /tmp/x.mp4`（`.wav` なら音だけ。`K=scout`・`foot` など、`S` は「秒:横,縦」、`ONLY`・`MUTE` で音を選ぶ、`BG=battle` で曲も、`JS="1:damageBuilding(TB,1e9)"` で決めた秒にゲームの式を動かす、`PAGE=前の版.html`。使い方はファイルの頭）。録った音は `python3 asset/snd/kiku.py 絵.png 音.wav` で、周波数の絵、大きさ、音の種類の点数が出る |
| 作戦 26 を始まりから終わりまで、自動で 2 回続けて遊ぶ（山の主、`part_m26.js` を変えたとき） | `ML=25 LAZY=1 NODRAW=1 node soloph_run.mjs ./m26.mjs`（「全部 ○」なら通過。`A=save` で 7 か所のセーブと「続きから」、`NODRAW` なしの `A=wt DSF=2` で重さ、`A=shot` で場面ごとの絵）、VR で途中で止まらないか `W=480 H=320 node test2.mjs ./m26vr.mjs`（「計算式の合計」が 0 なら通過）|
| 作戦 26 の二人プレイ | 最後までそろうか `DRAW=none node coop.mjs ./nu26net.mjs`（約 4 分）、相方が途中から加わる `K=2,3,4,5,sv DRAW=none node coop.mjs ./nu26join.mjs`（番号は場面、`sv` は「続きから」）。どちらも `HOST=ph` を付けた物も。「全部 OK」なら通過。相方のページが前の版のとき `PAGE=index.html PAGE2=前の版.html DRAW=none node coop.mjs ./nu26old.mjs` |
| スマホの街で、見える物を描き落としていないか（`part_town.js` を変えたとき） | `NODRAW=1 node soloph_run.mjs ./twchk.mjs`（「落とした」「残る」「違い」が全部 0 なら通過。`ML=0,7` で地図）|
| スマホで省いた計算の答えが正しいか（`part_phone.js` や three を変えたとき） | `NODRAW=1 node soloph_run.mjs ./phchk.mjs` と `./phdraw.mjs`（違いが全部 0 なら通過）|

絵を撮るには `X.shot('名前')`（VR・スマホ 1 人）や `C.shot(C.A,'名前')`（二人）。`t/名前.png` を自分で開いて確かめる。スマホの画面の文字を、実機と同じ字体で撮るときは `FONT=1`（ふだんは、字体の読み込みを止めている）。描画なしで速く動かすときは `NODRAW=1`（VR の `test2.mjs` でも使える）、二人のときは `DRAW=none|vr|ph`。

## 公開

1. 上の試験を通す
2. `./pub.sh` で `uchuu/` に写す → `cd t && node pubtest.mjs && FLAT=pc node pubtest.mjs && FLAT=ph node pubtest.mjs`（PC だけは、ページを開いた瞬間に街を作り始めるので、ほかの 2 つが動いても止まることがある）
3. `uchuu/` と `uchuu-dev/` をいっしょにコミットして `main` に入れる
4. `gh api "repos/pomesukelab/matoate/actions/runs?per_page=1"` で、公開の成功を確かめる

実機での確認は、公開したページをユーザーが Quest 3 と iPhone で開いて行う。スマホと PC では、前の作戦をクリアするまで次が選べないので、見てほしい作戦があるときは `…/uchuu/#m26` のように番号を付けたリンクを渡す（その回だけ選べる。VR の作戦室では、どの作戦も選べる）。

## 守ること

ユーザーが決めたことと、直してほしいと言われたこと。変えるときは先に聞く。

- **スマホ版を重くしない。**公開の前に、前の版と `wt.mjs`・`wp.mjs` で比べる。目安は、`wt.mjs` の「出撃直後」で、描画 800 回、三角形 165 万（影も含む）、計算 12ms（この環境での値。±10% は場面のばらつき）
- 一人称で見えるのは、腕と武器だけ（胸や脚は出さない）。歩くときの手の揺れは小さく
- 人の顔は、ある程度覆い、目は見せない（「顔はある程度覆ってください 人すぎても嫌なので」「サングラスなどで目が見えないように」）。自分も隊員も相方も、全員が、鼻から首までの布のマスクと、色の濃いサングラスかゴーグルをかける。素顔や目を見せる向きに直さない
- 車両では、歩くときのクロスヘアを出さない。三人称では、砲や機銃が今向いている所に、小さな印を 1 つだけ出す（画面で 26 点ほどのかぎ印と点）。大きくしない（「大きすぎます」「三人称視点なのでそういったものは必要ありません」）、点だけにもどさない（「砲のクロスヘアがショボいです」と言われ、見本 3 つから「②かぎ印とデジタル画面」が選ばれた）。武器ごとの照準の形は、武器をのぞいているときだけ：いまの戦車の砲手の画面風で、明るい線のかぎ印、方位、距離、撃てるかの表示。まわりを黒くかくさない（「照準は実際の戦車風がいいです」「黒い縁は不要」）
- Quest の車両の席には、砲の先を拡大して映すモニターを、戦車・装甲車・ロケット砲車の 3 台とも付ける（見本を見て「3 台とも付ける」が選ばれた）。右下の小さな画面で、照準の形はスマホと同じ「かぎ印とデジタル画面」。まわりを黒くかくさない
- 自動エイムを入れない。歩くとき、のぞいているとき、車両、機銃の席のどれも（「自動エイムは不要です」「まだオートエイムが有効になっています」「機銃もあります」）。視線、銃の向き、印、弾を、敵や建物へ寄せない。弾が当たる広さを、見えている体より大きくしない。敵を追う武器（誘導ミサイル、センチネル、ガンシップ）は、武器の性能なので残す
- ロケットランチャー、インフェルノ、てき弾、戦車の砲は、照準の所へ飛ばす。照準の先にある、弾が通りぬける物（木、街灯など）に向けて撃たない（「ロケットランチャーやインフェルノなどの武器を使用しているとき、急に狙いより上に発射するようになることがあります」と言われて直した）
- 誘導ミサイルは、ロックオン式にする（「誘導ミサイルはロックオン式にして」）。撃っただけで自動で追わせない。ロックするのは、敵に照準を合わせ続けたときだけで、照準・カメラ・砲は、ロックしても敵に寄せない。壁の向こうの敵にもロックできるようにする（「ロックオンは壁越しにもできるようにしてください」）。弾は壁を通りぬけず、よけて届く
- 車両に乗っていても、近くの敵の攻撃（噛みつき、体当たり、踏みつけ）で装甲が減る（「噛みつきで車両の耐久が減らないのもおかしいです」）
- 瓦礫、崩れる建物、爆発の音に、軽い小石や金属のような「カランカラン」という音を入れない（「瓦礫の音がカランカランおかしいです」「落ちる音です」と言われて、コンクリートの重い音に作り直した）
- 機銃や砲の煙としぶきで、狙っている所を見えなくしない（「機銃の煙も見にくいのでもっとリアルに」）
- 敵を全部たおしたあとに自爆しても、作戦は成功のまま（「クリア後に自爆すると失敗になってしまいます」と言われて直した）
- 火炎系の武器の炎は、地面まで包む、とても大きな炎にする（「火炎系の武器も炎が小さいです。地面など非常に大きな炎に包まれるようにしてください」）。燃える広さも炎に合わせる（「燃える広さも広げる」が選ばれた：インフェルノの火の海は半径 10m、火炎放射器で燃えた地面も敵を焼く）。小さくしない
- 武器の射程は、武器の種類に合わせて差を付ける。画面の「射程」より先へは届かせない（「武器の射程が長く感じます 武器に合わせて変えて」と言われて直した。前は、出ている数字の 2.2 倍まで届いていた）
- 弾は、飛ぶ所がある程度見えるようにする。線ではなく、曳光弾のような光の点で。見え方は銃によって変える。**光らせすぎない**（まわりへにじむ光を大きくすると「光りすぎ」と言われた）。**光の粒も尾も小さく**（そのあと「球の軌道がまだ大きいです」「曳光のことです」と言われて、粒を約半分、尾を半分以下にした。大きくしない。通り道に、煙の列や長い線を残さない）
- スマホで歩いているときのカメラは、人が小さく見えないように近くに置く（「人が小さすぎる気がします。もうちょっとズームしてください」と言われて近づけた。遠くへ戻さない）
- VR のレーダーや体力の表示は、画面に固定する。レーダーは、目を少し動かすだけで読める所に、大きく置く（「VRでレーダーか遠く見にくいです」と言われ、「レーダーが遠くて見にくい」と読んで、直径を 1.4 倍にし、まん中へ近づけた。小さくしたり、はしへもどしたりしない。大きさは設定で選べる）
- レーダーのアイテムの印は、敵の点より小さくする（「レーダーのアイテム表示が大きすぎて見えにくいです」と言われて、広さを敵の点の半分くらいの、ぬった四角にした。中のあいた大きな四角にもどさない）。乗れる車両も、レーダーに出す（「また車両なども表示できるようにしてください」）。スマホ・PC・VR とも
- VR の手榴弾は、武器に選んだときだけ投げる。トリガーを引いたまま振り、離すと飛ぶ（胸などからいつでも取り出す仕組みは入れない）
- スマホの画面は、スクロール、拡大、文字の選択をさせない（iPhone の Safari のバーが出ている間に、上へなぞったときだけは別。文書だけが送られ、画面の物は動かない）
- iPhone では、ホーム画面に追加しなくても画面いっぱいで遊べるようにする（「全画面表示はできますか」「ホームに追加しない方法は」）
- 建物に登るのは、壁ではなく非常階段で
- 高架道路、神社、塔、クレーンなど、大きな物も壊れるようにする（「高速道路などの高架も壊れるようにして、神社なども」）。壊れない大きな物を足さない
- 爆発で敵が不自然にひっくり返らないようにする。車両には重さを感じる動きを付ける
- 操作ボタンは、視点を動かす指の邪魔にならない所に置く
- 二人プレイに、「合図」（集まれ・助けてなど）のボタンは足さない（案を見せて、「足さない」が選ばれた）
- 遊ぶのは無料。クレジットの表記は消さない（MBROLA の声 jp1・jp3 は無料で配る物に限って使える。手袋は SteamVR の BSD 3-Clause、meshoptimizer と PeerJS と three.js は MIT）
- 「写実版」のアーティファクト（claude.ai）は変更しない
- パスワードや鍵をコミットしない。このリポジトリは公開で、メモも誰でも読める

## 報告のしかた

日本語で短く。できたこと、見てほしい所、次の候補を書く。推測と、確かめたことを分ける。Quest 3 と iPhone の実機でしか分からないことは「未確認」と書く。

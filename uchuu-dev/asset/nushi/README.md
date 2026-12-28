# 山の主（ヌシ）と、作戦 26「山の灯り」

高さ約 130m の四つ足の生き物。背中は森で、体じゅうの目が家の灯りに見える。26 番では戦わない。目を覚ます所に立ち会い、踏まれないように、回収ヘリまで下がる。
名前、話、見た目は全部自前。ゲームにはまだ入れていない（`patch.py` の最後に 1 行足すと入る。下の「組み込む」）。

## ファイル

| ファイル | 内容 |
|---|---|
| `kit.py`、`body.py`、`sculpt.py`、`mesh.py`、`bake.py`、`dress.py`、`art.py` | 模型を作る道具。距離の関数で体の形を決め、面にして、岩と苔の肌を焼き付け、木・苔・目を植える |
| `face.py`、`view.py` | 形の下見（粘土の色、焼いた絵） |
| `heli.py`、`bake_heli.py`、`heli.sh` | 回収ヘリの模型 |
| `voice.py`、`voice/*.json` | 無線の声 30 個（前からいる 7 人の声にそろえる）。`voice/new.json` が新しい台詞、`voice/lines.json` が覚えるのに使う前からの台詞、`voice/fix.json` が前からの台詞の言いかえ |
| `voice/op_8_1.mp3` | 9 番の「航空部隊は全滅した」を言いかえた声（空爆を呼べるいまと合わないため）。`patch_nushi.py` が、埋め込んである前の声と差しかえる |
| `snd.py` | 足音、ほえる声、息、地鳴り、ヘリ、鳥、電線の音。声もまとめて `snd.bin` にする。**新しい音は表の後ろに足す**（乱数の順番が変わると、前の音も変わる） |
| `art26.py`、`art/` | 作戦を選ぶ画面の絵と、一覧の小さな絵（5 列 x 7 行。33 番まで入る） |
| `part_nushi.js` | 山の主の描画と動き（骨 30 本、足の置き場所、4 段の細かさ、森、苔、目、頭の鳥居） |
| `part_heli.js` | 回収ヘリの動き |
| `part_nufx.js` | 見せ場：飛び立つ鳥、岩と土、土けむり、足あと |
| `part_nuwire.js` | 背中とふもとの送電鉄塔、張って切れる電線 |
| `part_m26.js` | 作戦 26 の流れ、虫の出し方、目じるし、二人プレイ、セーブ |
| `part_story.js` | 話のつながり。15・21・25 番を終えたあとの短い地震（26 番で山が起き上がるときと同じ地鳴り） |
| `patch_nushi.py` | 写実版への置き換えと、上の部品のつなぎ。話のつながり（はじめの文、25 番の終わりの文、21 番で崩れた塔を 22 番から先で消す）と、勝ったときの「MISSION CLEAR」が 2 回に 1 回しか出なかった誤りの直しも、ここ |
| `nu26net.mjs` | 二人プレイで最後まで通す試験 |

## 作り直す

```bash
python3 art.py && python3 mesh.py && python3 bake.py 2048 && python3 dress.py                       # 模型と絵（/tmp/story/nu/ に出る。約 1 分半）
python3 mesh.py && python3 bake.py 2048 && python3 dress.py 前のnushi.bin                          # 形を少し直すとき（木と垂れ苔の場所を引き継ぐ）
python3 face.py 絵.jpg .6 fqs                                                                    # 顔の形だけを、粘土の色で下見する（10 秒）
bash heli.sh 作業の場所 出力の場所                                                                # ヘリ（Blender 入りの Python）
python3 voice.py index.html 覚える && python3 voice.py index.html 作る 声の場所                      # 声（Open JTalk と WORLD）
python3 voice.py index.html 直す voice                                                            # 前からの台詞の言いかえ（voice/fix.json）
python3 snd.py snd.bin 声の場所                                                                   # 音をまとめる
python3 art26.py 元の絵.jpg ../../../uchuu/art art                                                # 作戦の絵
```

できた物の控えは、プロジェクトのファイル `nushi/data/nushi_data.tar` にある（`uchuu/` で開くと、そのまま読む場所に入る。絵を 1 枚ずつ置くと、共有の場所で印が書き足されて大きくなるので、まとめてある）。ゲームが読む場所は `fp/nu/`（スマホの絵は `fp/nu/p/`）と `fp/air/a_HELI*`。

## 組み込む

1. `patch.py` の書き出しの直前に `exec(open('patch_nushi.py',encoding='utf-8').read())` を足し、`part_*.js`・`patch_nushi.py`・`voice/op_8_1.mp3` を `game/` に写す
2. `tar xf nushi_data.tar -C uchuu`（`fp/nu/` と `fp/air/a_HELI*`）、`art/m26.jpg`・`art/thumbs2.jpg` を `uchuu/art/` へ
3. `asset/work/arms_lod.mjs` の表に `HELI:[1,.40,.14]` を足す（`heli.sh` の中と同じ）
4. 試験を通す。二人プレイは `DRAW=none node coop.mjs ./nu26net.mjs`（`HOST=ph` でスマホ同士）

## 変えるときに守ること

- 顔の決めごと：岩のひさしの下から、二つの目が前を向く（`body.py` の `EYES` の 2 番目）。横の大きい目は横を向く。近くで見る頭の目は、ひとみが見えるように光を弱めている（`part_nushi.js` の目の `mix(.15,1.,…)`）。鼻の穴の場所を変えたら、`part_m26.js` の `m26Mist`（白い息の出る所）も合わせる
- 頭の鳥居は `NU_TR`、背中の鉄塔は `NW_P` で、体の座標に置いている。体の形を大きく変えたら、置き直す
- 頭の目は、いつもそろって閉じる（片方だけだと、ウインクに見える）。見つめ合いの終わりの、ゆっくり 2 回のまばたきは、29 番の「返事」の前ぶれ
- 足あとは、地面の絵（`NXG.D`）、下草（`UND`）、動かない茂み（`nfxFlat`）の 3 つを、いっしょに変える
- 26 番の途中で変わる物を足したら、`m26Save`・`m26Load` にも足す。起き上がる所の途中のセーブは、起き上がりの初めから始まる
- 続けて揺らすときは `stqShake(強さ, dt)` を使う（`G.shake` は 1 秒に 1.4 ずつ消えるので、そのまま書くと、画面の速さで強さが変わる）
- 作戦は必ず後ろに足す（クリア記録は作戦の番号で残る）
- 撃つ相手ではないので、山の主に体力は付けない。弾は表面ではじける
- 夜の光は弱く、ふつうの色の土けむりは黒く沈む。`nfxDust` を使う
- 虫の数は `part_m26.js` の `M26H`（逃げる群れ）・`M26R`（撤退の道）・`M26Z`（回収地点）。変えたら `patch_nushi.py` の表（作戦を選ぶ画面の数）も合わせる
- 難しさの目安（自動操縦で、同じ装備。1 分あたりに受ける傷）：NORMAL は 26 番が 50〜150、22 番が 20〜35、24・25 番が 160〜230。HARD は 26 番が 690、24 番が 1430

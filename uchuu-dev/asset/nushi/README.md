# 山の主（ヌシ）と、作戦 26「山の灯り」

高さ約 130m の四つ足の生き物。背中は森で、体じゅうの目が家の灯りに見える。26 番では戦わない。目を覚ます所に立ち会い、踏まれないように、回収ヘリまで下がる。
名前、話、見た目は全部自前。ゲームにはまだ入れていない（`patch.py` の最後に 1 行足すと入る。下の「組み込む」）。

## ファイル

| ファイル | 内容 |
|---|---|
| `kit.py`、`body.py`、`sculpt.py`、`mesh.py`、`bake.py`、`dress.py`、`art.py` | 模型を作る道具。距離の関数で体の形を決め、面にして、岩と苔の肌を焼き付け、木・苔・目を植える |
| `heli.py`、`bake_heli.py`、`heli.sh` | 回収ヘリの模型 |
| `voice.py`、`voice/*.json` | 無線の声 30 個（前からいる 7 人の声にそろえる）。`voice/new.json` が新しい台詞、`voice/lines.json` が覚えるのに使う前からの台詞 |
| `snd.py` | 足音、ほえる声、息、地鳴り、ヘリ、鳥、電線の音。声もまとめて `snd.bin` にする。**新しい音は表の後ろに足す**（乱数の順番が変わると、前の音も変わる） |
| `art26.py`、`art/` | 作戦を選ぶ画面の絵と、一覧の小さな絵（5 列 x 7 行。33 番まで入る） |
| `part_nushi.js` | 山の主の描画と動き（骨 30 本、足の置き場所、4 段の細かさ、森、苔、目、頭の鳥居） |
| `part_heli.js` | 回収ヘリの動き |
| `part_nufx.js` | 見せ場：飛び立つ鳥、岩と土、土けむり、足あと |
| `part_nuwire.js` | 背中とふもとの送電鉄塔、張って切れる電線 |
| `part_m26.js` | 作戦 26 の流れ、虫の出し方、目じるし、二人プレイ、セーブ |
| `patch_nushi.py` | 写実版への置き換えと、上の部品のつなぎ |
| `nu26net.mjs` | 二人プレイで最後まで通す試験 |

## 作り直す

```bash
python3 sculpt.py && python3 mesh.py && python3 bake.py 2048 && python3 dress.py && python3 art.py   # 模型と絵（/tmp/story/nu/ に出る）
bash heli.sh 作業の場所 出力の場所                                                                # ヘリ（Blender 入りの Python）
python3 voice.py index.html 覚える && python3 voice.py index.html 作る 声の場所                      # 声（Open JTalk と WORLD）
python3 snd.py snd.bin 声の場所                                                                   # 音をまとめる
python3 art26.py 元の絵.jpg ../../../uchuu/art art                                                # 作戦の絵
```

できた物の控えは、プロジェクトのファイル `nushi/data/` にある。ゲームが読む場所は `fp/nu/`（スマホの絵は `fp/nu/p/`）と `fp/air/a_HELI*`。

## 組み込む

1. `patch.py` の書き出しの直前に `exec(open('patch_nushi.py',encoding='utf-8').read())` を足し、`part_*.js` と `patch_nushi.py` を `game/` に写す
2. `uchuu/fp/nu/`、`uchuu/fp/air/a_HELI*`、`uchuu/art/m26.jpg`、`uchuu/art/thumbs2.jpg` を足す
3. `asset/work/arms_lod.mjs` の表に `HELI:[1,.40,.14]` を足す（`heli.sh` の中と同じ）
4. 試験を通す。二人プレイは `DRAW=none node coop.mjs ./nu26net.mjs`（`HOST=ph` でスマホ同士）

## 変えるときに守ること

- 26 番の途中で変わる物を足したら、`m26Save`・`m26Load` にも足す。起き上がる所の途中のセーブは、起き上がりの初めから始まる
- 作戦は必ず後ろに足す（クリア記録は作戦の番号で残る）
- 撃つ相手ではないので、山の主に体力は付けない。弾は表面ではじける
- 夜の光は弱く、ふつうの色の土けむりは黒く沈む。`nfxDust` を使う
- 虫の数は `part_m26.js` の `M26H`（逃げる群れ）・`M26R`（撤退の道）・`M26Z`（回収地点）。変えたら `patch_nushi.py` の表（作戦を選ぶ画面の数）も合わせる
- 難しさの目安（自動操縦で、同じ装備。1 分あたりに受ける傷）：NORMAL は 26 番が 50〜150、22 番が 20〜35、24・25 番が 160〜230。HARD は 26 番が 690、24 番が 1430

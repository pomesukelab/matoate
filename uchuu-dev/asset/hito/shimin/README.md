# 避難する人（市民）の形

作戦 31 から出てくる、歩いて避難する人たち。ゲームが読むのは `uchuu/fp/hito/shimin.bin`（約 100KB。絵は使わず、色は点ごと）。動かす式は `game/part_shimin.js`。

もとは、隊員の体と顔（`uchuu/fp/hito/fuku.bin`・`kao.bin`。作り方は 1 つ上の `README.md`）。そこから、上着・ズボン・くつ・手・頭を取り出して、ふだん着にし、髪、ぼうし、フード、コートのすそ、かばん、ベビーカーを足す。

```bash
cd uchuu-dev/asset/hito/shimin
python3 comp.py     # 服の部品を分ける → cid.npy
python3 base.py     # 上着・ズボン・くつ・手を取り出し、穴を埋めて、腕を下ろした姿勢にする → base.npz
python3 shimin.py   # 形、陰、距離別の細かさ（3 段）→ shimin.bin（約 1 分。v4.jpg・v5.jpg が下見）
cp shimin.bin ../../../../uchuu/fp/hito/
```

- numpy・scipy・pillow と、`setup.sh` が入れる meshoptimizer（`game/t/meshopt.js`）、C のコンパイラを使う。`ao.c`（陰）と `ras.c`（下見の絵）は、はじめて使うときに自動で作る
- 人の決まり：顔は布のマスクで覆い、目もとは前髪・ぼうし・フード・色めがねのかげにする（素顔と目を見せない。本人の希望）
- 手は `hand.py` で下見できる

#!/bin/bash
# 回収ヘリの模型を作る。asset/work の道具を、別の場所に写して使う（公開用の uchuu/fp には、確かめてから手で写す）
#   使い方：Blender の入った Python（setup.sh model の仮想環境）で  bash heli.sh 作業の場所 出力の場所
set -e; D=$(cd "$(dirname "$0")" && pwd); W=$1; O=$2; mkdir -p $W/geo $O/air; cp $D/../work/*.py $D/../work/*.c $D/../work/*.mjs $W/; cp $D/heli.py $D/bake_heli.py $W/; cd $W
[ -e bakelib.so ] || gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC bakelib.c -o bakelib.so -lm
sed -i "s/SENTRY:\[1,.45,.18\]}/SENTRY:[1,.45,.18],HELI:[1,.40,.14]}/" arms_lod.mjs; grep -q 'HELI:' arms_lod.mjs
sed -i "s/CV=CV,AO=AO,tx=tx/CV=CV,AO=AO,Em=Em,tx=tx/" bake_veh.py; grep -q 'Em=Em' bake_veh.py
python3 mkw.py heli heli; python3 bake_heli.py $O/air; OUT=$O/ node arms_lod.mjs air HELI; OUT=$O/ python3 arms_tex.py air HELI; ls -la $O/air

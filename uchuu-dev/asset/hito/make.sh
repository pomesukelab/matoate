#!/bin/bash
# 人の形と絵を作り直して、ゲームが読む場所（uchuu/fp/hito）へ入れる。先に README.md の「用意」を済ませる
#   bash make.sh kao    顔・マスク・めがねだけ（約 1 分）
#   bash make.sh soubi  装備と、服の焼き付け（布の計算はそのまま。約 1 分半）
#   bash make.sh all    服の布の計算から全部（約 3 分）
set -e; cd "$(dirname "$0")"; W=/home/claude/hito; NM="azuma saeki marco lin me g1 g2 g3"; mkdir -p $W/out/p
[ -e $W/cloth.so ] || gcc -O3 -march=native -ffast-math -shared -fPIC cloth.c -o $W/cloth.so -lm
[ -e $W/bakelib.so ] || gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC ../work/bakelib.c -o $W/bakelib.so -lm
par(){ local f=$1 n=0 p=(); shift; for k in "$@"; do python3 $f $k & p+=($!); n=$((n+1)); [ $((n%4)) = 0 ] && { for q in "${p[@]}"; do wait $q; done; p=(); }; done; for q in "${p[@]}"; do wait $q; done; }
if [ "$1" = all ]; then par wear.py jacket pants; par fin.py jacket pants; fi
if [ "$1" = all ] || [ "$1" = soubi ]; then python3 gear.py; par "" limb.py lid.py; python3 low.py; python3 bake_h.py 2048; fi
if [ "$1" = all ] || [ "$1" = kao ]; then par face.py $NM; par men.py $NM; fi
python3 kao.py; python3 out.py; D=../../../uchuu/fp/hito; mkdir -p $D/p; cp $W/out/{fuku,kao}.bin $W/out/{fuku,kao}_{c,n}.jpg $D/; cp $W/out/p/*.jpg $D/p/; python3 unten.py; python3 ana.py; ls -la $D $D/p

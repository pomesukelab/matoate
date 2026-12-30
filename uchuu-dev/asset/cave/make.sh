#!/bin/bash
# 地下ステージの形と明かりを作り直して、ゲームの読む形にする
#   bash make.sh 13 14 15        仕上げ（4 コアで、3 つ合わせて約 3 分）
#   DRAFT=1 bash make.sh 14      下書き（明かりが少しざらつく。1 つ約 20 秒）
#   bash make.sh pack 14         前に作った .raw を、縮め直すだけ（約 20 秒）
#   bash make.sh view 14 名前:s,左右,高さ,見る先の s,左右,高さ[,画角] …   下見の絵（CI=1 なら、s は道の点の番号）
set -e
D=$(cd "$(dirname "$0")" && pwd);T=${T:-/tmp/chika};OUT=$D/../../../uchuu/fp/cv;mkdir -p "$T" "$OUT"
[ -d "$T/node_modules/meshoptimizer" ] || (cd "$T" && npm i --silent --no-fund --no-audit meshoptimizer@1.3.0 >/dev/null)
export NM=$T/node_modules/
if [ "$1" = pack ];then shift;for M in "$@";do node "$D/pack.mjs" "$T/r$M.raw" "$OUT/c$M.bin";done;exit;fi
gcc -O3 -march=native -ffast-math -fopenmp -w "$D/cave.c" -o "$T/cave" -lm
if [ "$1" = view ];then M=$2;shift 2;cd "$T";./cave "$M" 1.4 "$T/v$M" "$@" 2>&1|tail -1;for v in "$@";do n=$T/v${M}_${v%%:*};python3 -c "from PIL import Image;import sys;Image.open(sys.argv[1]).save(sys.argv[2])" "$n.ppm" "$n.png"&&echo "$n.png";done;exit;fi
if [ -n "$DRAFT" ];then export RAYS=${RAYS:-16} BN=${BN:-2};else export RAYS=${RAYS:-192} BN=${BN:-3} SHQ=${SHQ:-4};fi # RAYS はね返りの線の数、BN はね返りの回数、SHQ 影の細かさ
export FULL=1;cd "$T";for M in "$@";do ./cave "$M" 1.4 "r$M.raw" 2>"b$M.log";node "$D/pack.mjs" "r$M.raw" "$OUT/c$M.bin"|tail -1;done

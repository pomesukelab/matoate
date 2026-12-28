#!/bin/bash
# 空の雲の絵（uchuu/fp/x/sky_*.jpg）を作り直す：bash make.sh [clear cloudy over rain]   1 枚 30〜60 秒（4 コア）
# 横 4096 が 1 周、縦 512 が天頂から地平線（縦は v=1-(仰角/90度)^(2/3)）。スマホ・PC（part_sky.js）と VR（part_cull.js の VSK）が同じ絵を読む
# 設定：種類 雲の割合 雲の底の高さ 雲の上の高さ(km) 濃さ かたまりの大きさ こぶの大きさ ふちの削れ すじ雲｜太陽の高さ（度）｜乱数の種
# 種は pick.py で選んだ（どの向きにも雲があり、太陽が隠れない）。並べて見るのは strip.py。夕方と夜の絵（sky_dusk・sky_night）は前からの物
set -e;cd "$(dirname "$0")";O=${OUT:-../../../uchuu/fp/x};T=${TMPDIR:-/tmp}/sky;W=${W:-4096};H=${H:-512};SS=${SS:-2};mkdir -p $T;gcc -O3 -march=native -ffast-math -fopenmp cloud.c -lm -o $T/cloud
c(){ read -r x y z <<< "$(python3 -c "import math;e=math.radians($3);print(-math.cos(e)*.8944272,math.sin(e),-math.cos(e)*.4472136)")";(cd $T;./cloud $W $H $2 $x $y $z $4 $1.raw $SS 2>&1|tail -1); }
for n in ${@:-clear cloudy over rain};do case $n in
 clear) c clear "0 .24 .9 1.7 22 1.4 1.0 .42 .38" 52 87;python3 pack.py $T/clear.raw $W $H $O/sky_clear.jpg 86 .22;;
 cloudy) c cloudy "0 .28 .7 1.5 24 1.1 .9 .42 .3" 42 227;python3 pack.py $T/cloudy.raw $W $H $O/sky_cloudy.jpg 86 .22;;
 over|rain) [ -f $T/up.raw ]||c up "1 1.0 2.6 3.6 3 12 7 .4 0" 45 21 # 上の、うすく一様な層
  if [ $n = over ];then c lo "0 .46 .9 1.7 18 2.2 1.4 .42 0" 45 94;python3 over.py $T/lo.raw $T/up.raw $W $H $O/sky_over.jpg ".10 .43 .30 .12 .58 .22 16" 88
  else c lr "0 .42 .9 1.7 20 2.0 1.3 .45 0" 45 23;python3 over.py $T/lr.raw $T/up.raw $W $H $O/sky_rain.jpg ".035 .30 .34 .05 .46 .18 22" 88;fi;;
esac;done

#!/bin/bash
# クラウドの作業場所で、ゲームを組み立てて試験できるようにする。新しい場所では最初に 1 回だけ実行する。
#   bash uchuu-dev/setup.sh          組み立てと試験だけ（約 1 分）
#   bash uchuu-dev/setup.sh model    模型や絵を作る道具も入れる（Blender の部品 420MB など）
# 試験や道具の中では、昔の作業場所の名前（/home/claude/uvr2 など）をそのまま使っているので、そこへつなぐ。
set -e
D=$(cd "$(dirname "$0")" && pwd); PUB=$(cd "$D/../uchuu" && pwd); H=/home/claude; mkdir -p $H
link(){ if [ -e "$2" ] && [ ! -L "$2" ]; then echo "すでにあるので、つながない: $2"; else ln -sfn "$1" "$2"; fi; }
link "$D/game" $H/uvr2; link "$D/asset" $H/asset; link "$D/veh" $H/veh; link "$(cd "$D/.." && pwd)" $H/matoate-repo
mkdir -p $H/net; link "$D/node_modules" $H/net/node_modules
# できあがった模型と絵は uchuu/fp にある物を使う（模型を焼き直すと、そこへ直接書く）
mkdir -p "$PUB/fp/veh/p" "$D/asset/work/geo"; link "$PUB/fp" "$D/asset/work/out"; link "$PUB/fp" "$D/game/t/fp"; link "$PUB/fp/veh" "$D/game/t/fp_veh"; link "$PUB/art" "$D/game/art"
cd "$D"; [ -d node_modules/iwer ] || npm install --no-audit --no-fund
link "$D/node_modules" "$D/game/t/node_modules"; link "$D/node_modules" "$D/game/tv/node_modules"; cp node_modules/peerjs/dist/peerjs.min.js game/t/peerjs.min.js
# 試験は Playwright と、画面なしの Chrome（ソフトの描画）で動かす。用意されていない場所では、入っている Chrome を使う形で補う
if [ ! -d /opt/npm-tools/node_modules/playwright ]; then
  [ -d node_modules/playwright-core ] || npm install --no-save --no-audit --no-fund playwright-core@1.63.0
  mkdir -p /opt/npm-tools/node_modules/playwright; cat > /opt/npm-tools/node_modules/playwright/index.js <<J
const p=require('$D/node_modules/playwright-core'),c=p.chromium,l=c.launch.bind(c);
c.launch=o=>l({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',...o});module.exports=p;
J
fi
if [ "$1" = model ]; then
  pip install --break-system-packages -q bpy==5.3.1 xatlas embreex opencv-python-headless numpy pillow scipy trimesh fonttools
  fc-list | grep -qi 'NotoSansCJK' || (apt-get update -qq; apt-get install -y -qq fonts-noto-cjk) >/dev/null 2>&1 || echo '文字の形（fonts-noto-cjk）が入らない：銃や発煙筒に日本語の名札を焼くときだけ要る'
  (cd asset/work && gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC bakelib.c -o bakelib.so -lm)
  (cd asset/fx && gcc -O3 -march=native -ffast-math -fopenmp boom.c -o boom -lm); (cd asset/sky && gcc -O3 -march=native -ffast-math -fopenmp cloud.c -o cloud -lm)
fi
cd "$D/game" && python3 patch.py && node chk.js && (cmp -s t/index.html "$PUB/index.html" && echo "公開中のゲームと同じ物ができました" || echo "公開中のゲームとは違う物ができました（変更の途中なら正常）")

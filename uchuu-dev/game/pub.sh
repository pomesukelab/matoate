#!/bin/bash
# 公開用の一式を matoate の uchuu/ へ写す（ここで main に入れると、数分で公開ページに出る）
set -e
R=/home/claude/matoate-repo/uchuu; S=/home/claude/asset/work/out; cd /home/claude/uvr2
mkdir -p $R/fp/w $R/fp/tank/p $R/fp/veh/p $R/fp/en/p $R/fp/x $R/fp/p $R/fp/air $R/art
cp t/index.html $R/index.html
{ echo '/* three.js r128 (c) 2010-2021 three.js authors, MIT License https://github.com/mrdoob/three.js/blob/dev/LICENSE — VR 用に一部を改造 */'; cat tv/three-vr.min.js; } > $R/three-vr.min.js
{ echo '/* meshoptimizer (c) 2016-2026 Arseny Kapoulkine, MIT License https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md */'; cat t/meshopt.js; } > $R/meshopt.js
{ echo '/* PeerJS 1.5.5 (c) 2015 Michelle Bu and Eric Zhang, MIT License https://github.com/peers/peerjs/blob/master/LICENSE — webrtc-adapter (c) The WebRTC project authors, The adapter.js project authors, BSD-3-Clause を含む */'; cat /home/claude/net/node_modules/peerjs/dist/peerjs.min.js; } > $R/peerjs.min.js
if [ "$(readlink -f $S)" != "$(readlink -f $R/fp)" ]; then # 模型と絵の置き場が別のときだけ写す（setup.sh の後は同じ場所）
  for d in . w p air tank tank/p veh veh/p en en/p x; do for f in $S/$d/*.jpg $S/$d/*.bin $S/$d/*.webp; do case "$d/$(basename $f)" in veh/v_*|veh/p/v_*|veh/man_driver.bin|air/a_*|air/snd.bin|air/voice.bin) ;; veh*|air*) continue;; esac; [ -f "$f" ] && { cmp -s $f $R/fp/$d/$(basename $f) || cp $f $R/fp/$d/; }; done; done # veh は縮めた v_*、air は縮めた a_* と音だけ（焼き付けの元の絵は写さない）
fi
[ "$(readlink -f art)" = "$(readlink -f $R/art)" ] || cp art/*.jpg $R/art/
cd $R/.. && git add -A uchuu && git status --short uchuu | head -60 && du -sh uchuu

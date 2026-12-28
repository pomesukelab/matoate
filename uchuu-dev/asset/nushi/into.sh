#!/bin/bash
# 作戦 26 をゲームに入れる。何度動かしても同じ結果になる
#   bash uchuu-dev/asset/nushi/into.sh nushi_data.tar          部品、模型と絵、試験の道具を置いて、組み立てる（公開用の uchuu/index.html はまだ変えない。それは pub.sh）
set -e
N=$(cd "$(dirname "$0")" && pwd); D=$(cd "$N/../.." && pwd); U=$(cd "$D/../uchuu" && pwd); G=$D/game; T=$1
# 1 部品。art/ と voice/ の元のファイル、模型を作る道具は、ここ（asset/nushi）に残す
for f in part_nushi.js part_heli.js part_nufx.js part_nuwire.js part_m26.js part_story.js patch_nushi.py; do cp "$N/$f" "$G/$f"; done; cp "$N/voice/op_8_1.mp3" "$G/op_8_1.mp3"
cp "$N/m26.mjs" "$N/m26vr.mjs" "$N/nu26net.mjs" "$N/nu26old.mjs" "$G/t/"
python3 - "$G/patch.py" "$D/asset/work/arms_lod.mjs" <<'P'
import sys
f=sys.argv[1]; s=open(f,encoding='utf-8').read(); a="exec(open('patch_spl.py',encoding='utf-8').read())"; b="exec(open('patch_nushi.py',encoding='utf-8').read()) # 山の主と作戦 26\n" # しぶき・粉じん・酸・ロケット・炎の 5 本より前
assert s.count(a)==1
if b not in s: open(f,'w',encoding='utf-8').write(s.replace(a,b+a)); print('patch.py に 1 行足した')
f=sys.argv[2]; s=open(f,encoding='utf-8').read()
if 'HELI:' not in s:
    a='SENTRY:['; assert s.count(a)==1; open(f,'w',encoding='utf-8').write(s.replace(a,'HELI:[1,.40,.14],'+a)); print('arms_lod.mjs にヘリを足した')
P
# 2 模型、絵、音（できあがった物）
if [ -n "$T" ]; then tar tf "$T" | grep -v '^fp/\(nu/\|air/a_HELI\)' && { echo '思わない場所のファイルが入っている'; exit 1; }; tar xf "$T" -C "$U"; fi
for f in fp/nu/nushi.bin fp/nu/snd.bin fp/nu/nu_c.jpg fp/nu/p/nu_c.jpg fp/air/a_HELI.bin; do [ -s "$U/$f" ] || { echo "足りない: $f"; exit 1; }; done
cp "$N/art/m26.jpg" "$N/art/thumbs2.jpg" "$U/art/"
cd "$G" && python3 patch.py && node chk.js && ls -la t/index.html

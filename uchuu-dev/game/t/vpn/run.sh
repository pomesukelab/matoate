#!/bin/bash
# 回線のまね（net.sh）を作り、その中で二人プレイの試験を動かして、片づける（root で。ほかの試験と同時に動かさない）
#   ON=ab vpn/run.sh full vpn                … つながるか。ON＝「VPN ごしに遊ぶ」を ON にする側（a＝部屋を作る側、b＝参加する側）、SW=1 で外の 1 台が部屋を作る
#   ON=ab LAT="60 25 1" vpn/run.sh full far  … 悪い電波で、相方と敵がなめらかに動くか
#   K=長い NS=home vpn/run.sh none ../phbg    … 部屋を作ったスマホが留守の間、通信も止まるとき
cd "$(dirname "$0")/.." || exit 1; ./vpn/net.sh up "$1"; T=/tmp/vpn-test; A=$T/chrome-home.sh; B=$T/chrome-away.sh; [ "$SW" = 1 ] && { A=$T/chrome-away.sh; B=$T/chrome-home.sh; }
echo "ON=${ON:-なし} 部屋を作る側=$([ "$SW" = 1 ] && echo 外 || echo 自宅)"
NOSERVER=1 HIDE=1 HOST=ph DRAW=none STUN=stun:192.0.2.10:3478 EXA=$A EXB=$B timeout "${TMO:-200}" node coop.mjs "./vpn/$2.mjs"; ./vpn/net.sh down

#!/bin/bash
# 手元に「自宅＋VPN」と同じ形の回線を作る（root。ip が無ければ apt-get install -y iproute2）
#   net.sh up full  … 外の 1 台は、通信を全部 自宅の VPN に通す
#   net.sh up split … 自宅あての通信だけを VPN に通す
#   LAT="60 25 1" net.sh up full … VPN の線を、携帯の電波なみに悪くする（片道の遅れ ms、ゆらぎ ms、落とす割合 %。あとに 電波の切れ目の間隔 秒、長さ ms）
#   net.sh up none  … VPN なし（携帯の回線と自宅。どちらも、ふつうの NAT）
#   net.sh up sym   … VPN なしで、携帯の NAT が相手ごとに番号を変える（直接はつながらない）
#   net.sh down     … 片づける
# 自宅のスマホ 192.168.1.23、VPN のスマホ 10.8.0.2、サーバー（引き合わせ 9000、STUN 3478）192.0.2.10
N="inet rt home away cell"; D=$(cd "$(dirname "$0")"; pwd); T=/tmp/vpn-test; mkdir -p $T
down(){ [ -f $T/pids ] && kill $(cat $T/pids) 2>/dev/null; rm -f $T/pids; for n in $N; do ip netns del $n 2>/dev/null; done; true; }
ln2(){ ip link add $2 netns $1 type veth peer name $4 netns $3; }
ad(){ ip netns exec $1 ip addr add $3 dev $2; ip netns exec $1 ip link set $2 up; }
x(){ local n=$1; shift; ip netns exec $n "$@"; }
[ "$1" = down ] && { down; exit; }
M=${2:-full}; down; for n in $N; do ip netns add $n; x $n ip link set lo up; done
ln2 inet i-rt rt wan; ad inet i-rt 203.0.113.1/24; x inet ip addr add 192.0.2.10/32 dev lo; ad rt wan 203.0.113.2/24; x rt ip route add default via 203.0.113.1
ln2 inet i-cell cell wan; ad inet i-cell 198.51.100.1/24; ad cell wan 198.51.100.2/24; x cell ip route add default via 198.51.100.1
ln2 rt lan home wlan0; ad rt lan 192.168.1.1/24; ad home wlan0 192.168.1.23/24; x home ip route add default via 192.168.1.1
ln2 cell c-aw away pdp0; ad cell c-aw 100.64.0.1/24; ad away pdp0 100.64.0.5/24
for n in inet rt cell; do x $n sysctl -qw net.ipv4.ip_forward=1; done
# 自宅のルーターと携帯会社の NAT。外から始まる通信は通さず、自宅の外側の住所あての折り返しもしない
x rt iptables -t nat -A POSTROUTING -o wan -j MASQUERADE; x cell iptables -t nat -A POSTROUTING -o wan -j MASQUERADE $([ $M = sym ] && echo --random-fully)
for n in rt cell; do x $n iptables -A FORWARD -i wan -m conntrack --ctstate NEW -j DROP; x $n iptables -A INPUT -i wan -m conntrack --ctstate NEW -j DROP; done
x away ip route add default via 100.64.0.1
if [ $M = full ] || [ $M = split ]; then
  if [ -n "$LAT" ]; then python3 $D/wan.py $LAT > $T/wan.log 2>&1 & echo $! >> $T/pids; for i in 1 2 3 4 5 6 7 8 9 10; do grep -q ok $T/wan.log 2>/dev/null && break; sleep .2; done
  else ln2 rt vpn away tun0; ad rt vpn 10.8.0.1/24; ad away tun0 10.8.0.2/24; fi
  if [ $M = full ]; then x away ip link set pdp0 down; x away ip route add default via 10.8.0.1; else x away ip route add 192.168.1.0/24 via 10.8.0.1; fi; fi
x inet node $D/srv.cjs server > $T/srv.log 2>&1 & echo $! >> $T/pids
for n in home away; do x $n node $D/srv.cjs forward > $T/fwd-$n.log 2>&1 & echo $! >> $T/pids
  printf '#!/bin/bash\nexec ip netns exec %s %s "$@"\n' $n "$(readlink -f /opt/pw-browsers/chromium)" > $T/chrome-$n.sh; chmod +x $T/chrome-$n.sh; done
sleep 1; echo "回線 $M $LAT"

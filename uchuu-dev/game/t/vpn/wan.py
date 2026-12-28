#!/usr/bin/env python3
# VPN の線のまね（net.sh から使う）。rt の vpn と away の tun0 を作り、間の通信を遅らせ、ときどき落とす
#   wan.py 片道の遅れ(ms) ゆらぎ(ms) 落とす割合(%) [電波の切れ目の間隔(秒) 長さ(ms)]
import collections, fcntl, os, random, select, struct, subprocess, sys, time
A = [float(x) for x in sys.argv[1:]] + [0] * 5
D, J, L, G, H = A[0] / 1000, A[1] / 1000, A[2] / 100, A[3], A[4] / 1000


def tun(ns, name, ip):
    me = os.open('/proc/self/ns/net', os.O_RDONLY)
    os.setns(os.open('/run/netns/' + ns, os.O_RDONLY), os.CLONE_NEWNET)
    t = os.open('/dev/net/tun', os.O_RDWR | os.O_NONBLOCK)
    fcntl.ioctl(t, 0x400454CA, struct.pack('16sH', name.encode(), 0x1001))  # IFF_TUN | IFF_NO_PI
    subprocess.run(['ip', 'addr', 'add', ip, 'dev', name], check=True)
    subprocess.run(['ip', 'link', 'set', name, 'mtu', '1420', 'up'], check=True)
    os.setns(me, os.CLONE_NEWNET)
    return t


T = [tun('rt', 'vpn', '10.8.0.1/24'), tun('away', 'tun0', '10.8.0.2/24')]
Q = {t: collections.deque() for t in T}  # 出口ごとの、送り出す時刻と中身。順番は入れかわらない
last = {t: 0.0 for t in T}
print('ok', flush=True)
while True:
    now = time.monotonic()
    due = [q[0][0] for q in Q.values() if q]
    r, _, _ = select.select(T, [], [], max(0, min(due) - now) if due else 1)
    now = time.monotonic()
    for t in r:
        o = T[1 - T.index(t)]
        while True:
            try:
                p = os.read(t, 2048)
            except BlockingIOError:
                break
            if random.random() < L:
                continue
            at = now + D + random.random() * J
            if G and now % G < H:  # 電波の切れ目：この間に来た物は、切れ目の終わりまで待つ
                at += H - now % G
            at = last[o] = max(last[o], at)
            Q[o].append((at, p))
    now = time.monotonic()
    for o, q in Q.items():
        while q and q[0][0] <= now:
            try:
                os.write(o, q.popleft()[1])
            except OSError:
                pass

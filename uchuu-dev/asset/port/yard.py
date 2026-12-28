# 港のコンテナ置き場の地面（part_port.js が使う）。24m 四方で上下左右につながる絵。使い方: python3 yard.py → uchuu/fp/x/yard.webp（1024×1024）
# コンクリートの板（6m）、目地、ひび、タイヤのあと、油のしみ。白線は置き場の並びに合わせて、別の形で重ねる（mark.py）
import os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
N=1536; T=24.; K=N/T; r=np.random.default_rng(12); yy, xx=(np.mgrid[0:N, 0:N].astype(np.float32)+.5)/K
def noise(s, sx=None): n=gaussian_filter(r.standard_normal((N, N)).astype(np.float32), (s, sx or s), mode='wrap'); return n/n.std()
def wrap(d): return (d+T/2)%T-T/2                 # つながる向きの差
n0, n1, n2, n3=noise(150), noise(38), noise(9), noise(2.2)
c=np.full((N, N, 3), (.272, .262, .243), np.float32); v=1+.045*n0+.050*n1+.035*n2+.045*n3
sl=r.normal(1, .055, (4, 4)); v*=sl[(yy//6).astype(int)%4, (xx//6).astype(int)%4]                             # 板ごとの色
sp=noise(1.0); v*=1+.10*(sp>2.0)-.12*(sp<-2.0)
J=np.minimum(np.abs((xx+3)%6-3), np.abs((yy+3)%6-3)); w=.013+.006*np.clip(n2, -1, 1.5); jo=np.clip(1-(J-w)/.012, 0, 1); v*=1-.55*jo; v*=1+.07*np.exp(-J/.10)-.07*np.exp(-J/.6)*(n1>0)    # 目地と、そのまわり
def line(px, py, wd, k, soft=.6):                 # 折れ線（ひび、タイヤのあと）
    global v
    a=np.zeros((N, N), np.float32)
    for x, y in zip(px, py): a[int(y*K)%N, int(x*K)%N]=1
    g=gaussian_filter(a, wd*K*soft, mode='wrap'); g/=g.max()+1e-9; return g
def walk(x, y, a, n, st, tw):
    X=[]; Y=[]
    for _ in range(n): a+=r.normal(0, tw); x+=np.cos(a)*st; y+=np.sin(a)*st; X.append(x); Y.append(y)
    return X, Y
for i in range(9):                                # ひび。3 本は黒い樹脂でうめてある
    X, Y=walk(r.uniform(0, T), r.uniform(0, T), r.uniform(0, 6.3), int(r.uniform(120, 420)), .012, .16); g=line(X, Y, .012, 1)
    if i<3: g=np.clip(line(X, Y, .045, 1)*2.2, 0, 1); v=v*(1-.62*g*np.clip(.9+.2*n2, 0, 1))
    else: v*=1-.50*np.clip(g*1.5, 0, 1)
for i in range(7):                                # タイヤのあと：2 本ずつ。横か縦に、ゆるく曲がって端までつながる
    ph, am, o, f=r.uniform(0, 6.3), r.uniform(.2, 1.6), r.uniform(0, T), r.integers(1, 3); a, b=(xx, yy) if i%3 else (yy, xx); m=o+am*np.sin(a*2*np.pi/T*f+ph)
    for s in (-.92, .92):
        for q in (-.17, .17): d=np.abs(wrap(b-m-s-q)); v*=1-(.13+.09*(i%2))*np.exp(-(d/.105)**4)*np.clip(.65+.40*n1+.25*n2, 0, 1)
def blob(x, y, R, k, ir=.45):                     # 油のしみ：ふちが不ぞろい
    global v
    d=np.hypot(wrap(xx-x), wrap(yy-y)*r.uniform(.7, 1.4))/R+ir*.5*n1+.12*n2; v*=1-k*np.clip(1.15-d, 0, 1)**.8*(d<1.15)
for _ in range(9): blob(r.uniform(0, T), r.uniform(0, T), r.uniform(.12, .55), r.uniform(.25, .5))
for _ in range(60): blob(r.uniform(0, T), r.uniform(0, T), r.uniform(.02, .07), r.uniform(.3, .6), .1)
c*=np.clip(v, .15, 1.7)[..., None]
c*=(1+.03*noise(.8))[..., None]; c=np.clip(c, 0, 1); s=N//512; o=np.where(c<=.0031308, c*12.92, 1.055*c**(1/2.4)-.055)
im=Image.fromarray((o*255+.5).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS); print('平均', c.mean((0, 1)).round(3))
D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/x/yard.webp'); im.save(D, quality=80, method=6); print(D, os.path.getsize(D)//1024, 'KB')

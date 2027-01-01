# 作戦 33 の貨物船の、船室の壁と煙突の下の壁の絵（part_m33.js の m33Kabe が使う）。使い方: python3 fune.py → uchuu/fp/nu/fune.webp（1024×1024）
# 置き場所（1024 の画素。上が 0）：左 x 0〜560 が船室の横の壁（7 階分。1 階 116 画素＝2.9m、下の段が 1 階。横 560 画素＝壁の長さいっぱい）、
#   右上 x 576〜912・y 0〜432 が煙突の下の横の壁（10.5×13.5m）、右中 x 576〜914・y 444〜824 が煙突の下の後ろの壁（12×13.5m）、下の 2 段 y 832〜928・928〜1024 が船室の前の壁 1 階分（27m）を 2 種類
# 窓の黒いガラスは、ゲームの形のまま。ここでは、窓枠、戸、換気口、鉄板のつぎ目、さびの流れ、すすだけを描く。文字と記号は作り物
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, gaussian_filter1d
S=3; N=1024; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/nu/fune.webp')
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def noise(r, h, w, sy, sx): n=gaussian_filter(r.standard_normal((h, w)).astype(np.float32), (sy, sx), mode='reflect'); return n/(n.std()+1e-9)
class Wall:
    """1 枚の壁。w, h は m、px は 1m の画素（縮めたあと）。y は下から"""
    def __init__(s, w, h, pw, ph, seed, base=(.735, .74, .71)):
        s.w, s.h=pw*S, ph*S; s.W, s.H=w, h; s.kx, s.ky=s.w/w, s.h/h; s.r=np.random.default_rng(seed); s.c=np.empty((s.h, s.w, 3), np.float32); s.c[:]=base
        s.x=(np.arange(s.w)+.5)/s.kx; s.y=((s.h-np.arange(s.h)-.5)/s.ky)[:, None]
    def X(s, x): return int(round(np.clip(x, 0, s.W)*s.kx))
    def Y(s, y): return int(round(np.clip(s.H-y, 0, s.H)*s.ky))
    def box(s, x0, y0, x1, y1): return slice(s.Y(y1), s.Y(y0)), slice(s.X(x0), s.X(x1))
    def mul(s, x0, y0, x1, y1, k): s.c[s.box(x0, y0, x1, y1)]*=k
    def fill(s, x0, y0, x1, y1, c, a=1.): q=s.box(x0, y0, x1, y1); s.c[q]=s.c[q]*(1-a)+np.float32(c)*a
    def mask(s, f): i=Image.new('L', (s.w, s.h), 0); f(ImageDraw.Draw(i)); return np.asarray(i, np.float32)/255
    def blend(s, a, c): a=np.clip(a, 0, 1)[..., None]; s.c=s.c*(1-a)+np.float32(c)*a
    def rr(s, x0, y0, x1, y1, rad, blur=0.):   # 角の丸い四角の、0〜1 の絵
        a=s.mask(lambda d: d.rounded_rectangle([x0*s.kx, (s.H-y1)*s.ky, x1*s.kx, (s.H-y0)*s.ky], rad*s.kx, fill=255)); return gaussian_filter(a, blur*s.kx) if blur else a
    def raised(s, x0, y0, x1, y1, rad, c, d=.05, k=1.):   # 壁から出ている板：下と右へ影、上と左のふちが明るい
        sh=s.rr(x0+d*.6, y0-d*1.6, x1+d*1.6, y1-d*.4, rad, d*.7); s.c*=(1-.42*k*sh)[..., None]; a=s.rr(x0, y0, x1, y1, rad); s.blend(a, c)
        i=s.rr(x0+.02, y0, x1, y1-.02, rad); s.c*=(1+.16*k*np.clip(a-i, 0, 1))[..., None]; i=s.rr(x0, y0+.03, x1-.02, y1, rad); s.c*=(1-.24*k*np.clip(a-i, 0, 1))[..., None]
    def rust(s, a, c=(.36, .20, .11)): a=np.clip(a, 0, 1)[..., None]; s.c=s.c*(1-a)+np.float32(c)*(.7+.42*s.c)*a
    def drip(s, x, y, l, u, k):                            # (x, y) から下へ流れたさび
        g=np.exp(-((s.x-x-.014*np.sin(s.y*7+x*3))/u)**2)*np.clip(1-(y-s.y)/l, 0, 1)**1.5*(s.y<y); s.rust(g*k)
    def spot(s, x, y, u, k): s.rust(np.exp(-(((s.x-x)/u)**2+((s.y-y)/u)**2))*k)
    def seams(s, xs, ys):
        for x in xs: s.c*=(1-.10*np.exp(-np.abs(s.x-x)/.012)+.05*np.exp(-np.abs(s.x-x-.03)/.014))[None, :, None]
        for y in ys: s.c*=(1-.10*np.exp(-np.abs(s.y-y)/.012)+.05*np.exp(-np.abs(s.y-y-.03)/.014))[..., None]
    def age(s, k=1., top=0., soot=0.):                     # むら、上から流れる黒ずみ、ふちのさび、すす
        r=s.r; n1=noise(r, s.h, s.w, 50, 70); n2=noise(r, s.h, s.w, 6, 6); n3=noise(r, s.h, s.w, 1.5, 1.5); s.c*=(1+.030*n1+.014*n2+.010*n3)[..., None]
        st=gaussian_filter1d(r.standard_normal(s.w).astype(np.float32), 7); st/=st.std(); s2=gaussian_filter1d(r.standard_normal(s.w).astype(np.float32), 2.2); s2/=s2.std()
        dy=np.clip(s.H-top-s.y, 0, 99); s.c*=(1-.17*k*np.clip(st*.55+s2*.7-.2, 0, 1.5)*np.exp(-dy*.85))[..., None]*np.float32([1, 1, 1])
        s.c*=(1-.13*k*np.exp(-s.y/.20)*(.75+.25*np.clip(n1, -1, 1)))[..., None]; s.rust(np.clip((n2*.6+n3*.4+np.exp(-s.y/.05)*1.4-1.7)*1.1, 0, 1)*.7*k)
        if soot: s.c*=(1-soot*np.clip((s.y-s.H*.35)/(s.H*.65), 0, 1)**1.6*(.8+.2*np.clip(n1, -1, 1)))[..., None]
    def out(s): return np.asarray(Image.fromarray((np.clip(s.c, 0, 1)*255+.5).astype(np.uint8)).resize((s.w//S, s.h//S), Image.LANCZOS), np.float32)/255
def window(w, x, y, a=1.15, b=1.2):
    w.raised(x-a/2-.13, y-b/2-.13, x+a/2+.13, y+b/2+.13, .16, (.66, .67, .645), .035); w.blend(w.rr(x-a/2-.02, y-b/2-.02, x+a/2+.02, y+b/2+.02, .10), (.10, .11, .12))
    for q in (-1, 1):
        if w.r.random()<.62: w.drip(x+q*(a/2+.06), y-b/2-.10, w.r.uniform(.25, .9), w.r.uniform(.018, .04), w.r.uniform(.25, .7))
def door(w, x, y0=.18, c=(.60, .62, .585), a=.84, b=1.9):   # 防水の鉄の戸。まわりの留め金、取っ手、上の庇
    w.raised(x-a/2-.10, y0-.05, x+a/2+.10, y0+b+.10, .20, (.63, .64, .615), .04); w.raised(x-a/2, y0+.04, x+a/2, y0+b, .16, c, .03)
    for yy in (.35, 1.0, 1.65):
        for q in (-1, 1): w.raised(x+q*(a/2-.02)-.05, y0+yy-.03, x+q*(a/2-.02)+.05, y0+yy+.03, .01, (.34, .35, .35), .02)
    w.blend(w.rr(x-.16, y0+1.25, x+.16, y0+1.57, .16), (.11, .12, .13)); w.raised(x+.18, y0+.92, x+.30, y0+1.0, .01, (.25, .25, .25), .02); w.raised(x-a/2-.16, y0+b+.16, x+a/2+.16, y0+b+.22, .01, (.50, .51, .49), .05)
    w.fill(x-a/2, 0, x+a/2, y0-.02, (.42, .43, .41), .55)
def louver(w, x0, y0, x1, y1, n):
    w.raised(x0-.07, y0-.07, x1+.07, y1+.07, .02, (.60, .61, .59), .04); w.fill(x0, y0, x1, y1, (.20, .205, .205)); h=(y1-y0)/n
    for i in range(n): w.fill(x0+.02, y0+h*(i+.45), x1-.02, y0+h*(i+.92), (.56, .57, .55)); w.fill(x0+.02, y0+h*(i+.38), x1-.02, y0+h*(i+.46), (.33, .34, .33))
    for _ in range(3): w.drip(w.r.uniform(x0, x1), y0-.05, w.r.uniform(.4, 1.5), w.r.uniform(.02, .05), w.r.uniform(.3, .75))
def pipe(w, x, y0, y1, u=.055, c=(.64, .645, .62)): w.raised(x-u, y0, x+u, y1, .01, c, .06); [w.raised(x-u-.05, yy-.03, x+u+.05, yy+.03, .01, (.45, .46, .45), .02) for yy in np.arange(y0+.35, y1, 1.15)]
def text(w, t, x, y, m, c, k=.9, sx=1.):
    f=ImageFont.truetype(FB, int(m/.73*w.ky)); i=Image.new('L', (w.w, w.h), 0); d=ImageDraw.Draw(i); b=d.textbbox((0, 0), t, font=f); q=Image.new('L', (b[2]-b[0]+4, b[3]-b[1]+4), 0); ImageDraw.Draw(q).text((2-b[0], 2-b[1]), t, font=f, fill=255); q=q.resize((int(q.width*sx), q.height)); i.paste(q, (int(x*w.kx-q.width/2), int((w.H-y)*w.ky-q.height)))
    a=np.asarray(i, np.float32)/255; n=noise(w.r, w.h, w.w, 2, 2); w.blend(a*k*np.clip(1.15-.25*np.clip(n-.6, 0, 2), 0, 1), c)
A=np.full((N, N, 3), .6, np.float32)
def put(w, x, y): o=w.out(); A[y:y+o.shape[0], x:x+o.shape[1]]=o
# ---- 横の壁。1 階ずつ（階 k の壁の長さは、5・6 階だけ 12.4m）。窓は 4 つ：はしから 2m、あとは同じ間
for k in range(7):
    L=12.4 if k>4 else 14.; w=Wall(L, 2.9, 560, 116, 300+k); w.seams(np.arange(1.2, L, 2.4), [1.32]); W_=[2+m*(L-4)/3 for m in range(4)]
    d=(W_[1]+W_[2])/2 if k%2==0 else (W_[0]+W_[1])/2; door(w, d)
    for x in W_: window(w, x, 1.4)
    v=(W_[2]+W_[3])/2; louver(w, v-.42, 1.75, v+.42, 2.25, 5) if k%2 else None; pipe(w, .42, 0, 2.9); pipe(w, .62, 0, 2.9, .035)
    if k%2==0: # 消火器の箱と浮き輪
        w.raised(v-.62, .75, v-.18, 1.45, .03, (.62, .12, .09), .05); q=w.rr(v+.18, .78, v+.86, 1.46, .34); i=w.rr(v+.35, .95, v+.69, 1.29, .17); w.c*=(1-.35*w.rr(v+.24, .70, v+.94, 1.40, .34, .05))[..., None]; w.blend(np.clip(q-i, 0, 1), (.82, .30, .09)); [w.blend(np.clip(q-i, 0, 1)*w.mask(lambda D: D.rectangle([x0*w.kx, (w.H-y1)*w.ky, x1*w.kx, (w.H-y0)*w.ky], fill=255)), (.86, .86, .83)) for x0, y0, x1, y1 in ((v+.46, .7, v+.58, 1.5), (v+.1, 1.06, v+.9, 1.18))]
    w.age(1., .25); w.c*=(1-.38*np.exp(-np.clip(2.66-w.y, 0, 9)/.20)*(w.y<2.66))[..., None]; w.fill(0, 2.65, L, 2.9, (.40, .41, .405)) # 上の階の床の影
    for _ in range(5): w.drip(w.r.uniform(.2, L-.2), 2.64, w.r.uniform(.3, 1.3), w.r.uniform(.02, .05), w.r.uniform(.2, .65))
    put(w, 0, 812-116*(k+1))
# ---- 煙突の下：横と後ろ
w=Wall(10.5, 13.5, 336, 432, 320); w.seams(np.arange(1.3, 10.5, 2.6), np.arange(2.2, 13.5, 2.25)); louver(w, 1.0, 8.6, 4.2, 11.2, 13); louver(w, 5.6, 8.6, 9.2, 11.2, 13); louver(w, 6.2, 4.2, 9.0, 5.8, 8); door(w, 2.4); window(w, 4.4, 1.5, .5, .5); window(w, 2.4, 6.0, .5, .5); window(w, 4.0, 6.0, .5, .5); [pipe(w, x, 0, 13.5, u) for x, u in ((.45, .09), (.75, .05), (9.95, .12))]; w.age(1.15, 0, .30); put(w, 576, 0)
w=Wall(12., 13.5, 338, 380, 321); w.seams(np.arange(1.5, 12, 2.9), np.arange(2.2, 13.5, 2.25)); louver(w, 1.2, 9.2, 4.6, 11.6, 12); louver(w, 7.4, 9.2, 10.8, 11.6, 12); door(w, 3.2); door(w, 8.8); louver(w, 5.0, 4.6, 7.0, 6.2, 8); [window(w, x, 5.4, .5, .5) for x in (2.2, 9.8)]; [pipe(w, x, 0, 13.5, u) for x, u in ((.5, .10), (11.5, .10), (11.2, .05))]; text(w, 'NO SMOKING', 6, 7.1, .9, (.48, .09, .07), .85); w.age(1.15, 0, .30); put(w, 576, 444)
# ---- 前の壁、1 階分を 2 種類。窓は 10 個：はしから 1.7m、あとは同じ間
for v in range(2):
    w=Wall(27., 2.65, 1024, 96, 330+v); w.seams(np.arange(1.5, 27, 2.55), [1.3]); W_=[1.7+m*(27-3.4)/9 for m in range(10)]
    for x in W_: window(w, x, 1.4)
    for i in ((1, 7) if v else (4,)): x=(W_[i]+W_[i+1])/2; louver(w, x-.4, .5, x+.4, 1.1, 6)
    w.age(1., .05); w.c*=(1-.38*np.exp(-np.clip(2.65-w.y, 0, 9)/.20))[..., None]
    for _ in range(9): w.drip(w.r.uniform(.2, 26.8), 2.62, w.r.uniform(.3, 1.3), w.r.uniform(.02, .05), w.r.uniform(.2, .65))
    put(w, 0, 832+96*v)
im=Image.fromarray((np.clip(A, 0, 1)*255+.5).astype(np.uint8)); os.makedirs(os.path.dirname(OUT), exist_ok=True); im.save(OUT, quality=84, method=6); print(OUT, os.path.getsize(OUT)>>10, 'KB')

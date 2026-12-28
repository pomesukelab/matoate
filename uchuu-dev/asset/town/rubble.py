#!/usr/bin/env python3
"""がれきの絵（fp/x/rub.webp）を作る。  使い方: python3 rubble.py [出力先 [番号…]]（約 5 秒。出力先を省くと uchuu/fp/x/rub.webp。番号を付けると、その絵だけ下見）。part_rub.js が使う
1 枚 512×512 の絵を 9 枚。上 3 段が色、下 3 段が面の向き（赤＝右、緑＝下）。どれも、くり返して並べられる
 0 打ちっぱなしのコンクリート（2.0m） 1 割れた面。中の砂利が見える（1.0m） 2 くだけた がれきの山（3.2m） 3 外壁のタイル。はがれた所あり（1.4m）
 4 木の板（1.6m） 5 くずれた家の山。かわら、板、壁土（3.2m） 6 波板の鉄板。さび（1.6m） 7 天井の板と石こうボード（1.8m） 8 かわら屋根。割れ、ずれ（1.8m）
"""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as ND
N = 1024                                             # 2 倍で描いて、最後に半分に縮める
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)

def noise(seed, lo, hi, p=1.0):
    """くり返せる雑音。lo〜hi は、絵の中に何回くり返すか。p が大きいほど、なめらか。平均 0、ばらつき 1"""
    r = np.random.default_rng(seed); f = np.fft.rfft2(r.standard_normal((N, N)))
    ky = np.fft.fftfreq(N)[:, None]*N; kx = np.fft.rfftfreq(N)[None, :]*N; k = np.hypot(ky, kx)
    f *= np.where((k >= lo) & (k <= hi), np.maximum(k, 1)**-p, 0); a = np.fft.irfft2(f, s=(N, N)); return ((a-a.mean())/a.std()).astype(np.float32)
def stretch(seed, ax, lo, hi, w, p=1.0):
    """片方の向きに長い雑音（木目、すじ）"""
    r = np.random.default_rng(seed); f = np.fft.rfft2(r.standard_normal((N, N)))
    ky = np.abs(np.fft.fftfreq(N)[:, None]*N); kx = np.fft.rfftfreq(N)[None, :]*N; a, b = (kx, ky) if ax else (ky, kx)
    f *= np.where((a >= lo) & (a <= hi), np.maximum(a, 1)**-p, 0)*np.exp(-(b/w)**2); a = np.fft.irfft2(f, s=(N, N)); return ((a-a.mean())/a.std()).astype(np.float32)
def blur(a, s): return ND.gaussian_filter(a, s, mode='wrap')
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def mix(a, b, t): return a+(b-a)*(t[..., None] if a.ndim == 3 and t.ndim == 2 else t)
def ao(H, k=1.0, S=((2, .9), (5, .8), (12, .7), (28, .6))):
    """くぼみの暗さ。H は画素の単位の高さ"""
    o = np.ones_like(H)
    for s, w in S: o *= 1-w*np.clip((blur(H, s)-H)/(s*1.1)*k, 0, .85)
    return o
def normal(H, k=1.0):
    gx = (np.roll(H, -1, 1)-np.roll(H, 1, 1))*.5*k; gy = (np.roll(H, -1, 0)-np.roll(H, 1, 0))*.5*k; q = 1/np.sqrt(1+gx*gx+gy*gy)
    return np.stack([-gx*q, -gy*q], -1)
class Heap:
    """かたまりを 1 つずつ、下から積む"""
    def __init__(s, seed, col): s.H = np.zeros((N, N), np.float32); s.C = np.empty((N, N, 3), np.float32); s.C[:] = col; s.r = np.random.default_rng(seed); s.id = np.zeros((N, N), np.float32)
    def put(s, cx, cy, R, f, col, sink=.35, tex=.0):
        """f(x,y) → 高さ（中は正、外は負）。x,y は中心からの画素"""
        R = int(np.ceil(R)); iy = (np.arange(-R, R+1)+int(cy)) % N; ix = (np.arange(-R, R+1)+int(cx)) % N; Y, X = np.mgrid[-R:R+1, -R:R+1].astype(np.float32)
        h = f(X, Y); m = h > 0
        if not m.any(): return
        g = np.ix_(iy, ix); B = s.H[g]; b = np.quantile(B[m], .7)-sink*float(h.max()); z = b+h; w = m & (z > B)
        if w.sum() < 2: return
        B[w] = z[w]; s.H[g] = B; c = s.C[g]; c[w] = np.asarray(col, np.float32); s.C[g] = c; q = s.id[g]; q[w] = s.r.random(); s.id[g] = q
    def chunk(s, cx, cy, R, col, flat=.5, tall=.55, sink=.35, asp=1.0):
        """割れたかたまり：まわりを何枚かの平面で切った形。上の面は少し傾く"""
        r = s.r; n = r.integers(4, 8); a = (np.arange(n)+r.uniform(-.38, .38, n))/n*6.283; d = R*(.55+.40*r.random(n)); e = r.uniform(.9, 3.2, n); t = r.uniform(-.32, .32, 2)*(1-flat*.6); top = R*tall*r.uniform(.5, 1.1); ro = r.random()*3.14; ca, sa = np.cos(ro), np.sin(ro)
        def f(X, Y):
            x = (X*ca+Y*sa)/asp; y = -X*sa+Y*ca; h = top+x*t[0]+y*t[1]
            for k in range(n): h = np.minimum(h, (d[k]-(x*np.cos(a[k])+y*np.sin(a[k])))*e[k])
            return np.minimum(h, (R-np.hypot(x, y))*2.5)
        s.put(cx, cy, R*max(asp, 1)*1.05, f, col, sink)
    def bar(s, cx, cy, L, W, col, hgt, ro=None, bend=0., sink=.15, round_=True):
        """細長い物：鉄筋、板、角材"""
        r = s.r; ro = r.random()*6.283 if ro is None else ro; ca, sa = np.cos(ro), np.sin(ro); tl = r.uniform(-.12, .12)
        def f(X, Y):
            x = X*ca+Y*sa; y = -X*sa+Y*ca-bend*(X*ca+Y*sa)**2/L; e = W/2-np.abs(y); h = np.where((e > 0) & (np.abs(x) < L/2), (np.sqrt(np.maximum(W*W/4-y*y, 0))*2*hgt/W if round_ else np.minimum(hgt, e*2.5))+x*tl+abs(tl)*L/2+.01, -1); return h
        s.put(cx, cy, L/2+2, f, col, sink)
def lin(c): return np.asarray(c, np.float32)
GREY = lin([.355, .340, .315])                       # 色はどれも光の量（ガンマなし）

def crack(seed, n, L, wid):
    """ひびの線。1＝ひびの中"""
    r = np.random.default_rng(seed); M = np.zeros((N, N), np.float32)
    def walk(x, y, a, l, w):
        while l > 0:
            for o in range(-int(w+1), int(w+2)):
                for q in range(-int(w+1), int(w+2)):
                    k = max(0., 1-max(0., np.hypot(o, q)-w*.5)); X, Y = int(x+o) % N, int(y+q) % N; M[Y, X] = max(M[Y, X], k)
            a += r.normal(0, .16); x += np.cos(a); y += np.sin(a); l -= 1
            if r.random() < .004: a += r.choice([-1, 1])*r.uniform(.4, 1.0)
            if r.random() < .003 and l > 60: walk(x, y, a+r.choice([-1, 1])*r.uniform(.5, 1.2), l*.45, w*.7)
    for _ in range(n): walk(r.random()*N, r.random()*N, r.random()*6.283, L*r.uniform(.5, 1.2), wid*r.uniform(.6, 1.2))
    return M

def L0():
    a, b, c, f = noise(1, 1, 7, 1.0), noise(2, 6, 60, 1.0), noise(3, 60, 300, .6), noise(4, 200, 512, 0); H = b*.25+c*.18; r = np.random.default_rng(5)
    bub = np.zeros((N, N), np.float32)
    for _ in range(900):                              # 気泡のあな
        x, y, q = r.integers(0, N), r.integers(0, N), abs(r.normal(0, 1.1))+.7; R = int(q+2); Y, X = np.mgrid[-R:R+1, -R:R+1]; g = np.ix_((y+Y[:, 0]) % N, (x+X[0]) % N); bub[g] = np.maximum(bub[g], np.clip(q-np.hypot(X, Y)+.5, 0, 1))
    cr = crack(6, 7, 620, 1.1); j = np.zeros((N, N), np.float32)
    for k in (0, 512): j = np.maximum(j, np.clip(2.2-np.abs((yy-k+512) % N-512), 0, 1)*.7); 
    for k in (0,): j = np.maximum(j, np.clip(2.2-np.abs((xx-k+512) % N-512), 0, 1)*.7)
    pc = np.zeros((N, N), np.float32); 
    for px in (150, 410, 662, 922):
        for py in (128, 384, 640, 896): d = np.hypot(xx-px, yy-py); pc = np.maximum(pc, np.clip(7.5-d, 0, 1))
    chip = ss(1.55, 1.75, noise(7, 5, 70, .9)); H = H-bub*2.2-cr*3-j*1.6-pc*5-chip*(5+c*1.5); C = np.empty((N, N, 3), np.float32); L = 1+.10*a+.07*b+.05*c+.03*f; C[:] = GREY*1.12; C *= L[..., None]
    st = ss(.3, 1.8, stretch(8, 1, 2, 60, 2.2, .5)); C = C*(1-.22*st[..., None]); C = mix(C, C*lin([1.10, .98, .80]), ss(.6, 1.6, noise(9, 2, 9))*.6)
    C = mix(C, lin([.30, .27, .235])*(1+.25*c[..., None]), chip*.85); C *= (1-.62*np.maximum(cr, bub*.8))[..., None]*(1-.35*j[..., None])*(1-.55*pc[..., None]); return H, C, 1.0
def agg(seed, n0, H, C, rad, k=1.0):
    """砂利の粒を、すき間なくならべる"""
    r = np.random.default_rng(seed); P = Heap(seed+1, [0, 0, 0]); P.H[:] = H; P.C[:] = C
    T = [[.30, .29, .28], [.22, .215, .21], [.40, .385, .35], [.25, .20, .165], [.33, .33, .345], [.16, .16, .165], [.46, .43, .38]]
    for i in range(n0):
        R = rad(r); c = lin(T[r.integers(0, len(T))])*r.uniform(.8, 1.15); x, y = r.integers(0, N), r.integers(0, N)
        if r.random() < .16:                          # 粒が抜けたあと
            q = P.r; Rr = int(R*.9); Y, X = np.mgrid[-Rr:Rr+1, -Rr:Rr+1]; g = np.ix_((y+Y[:, 0]) % N, (x+X[0]) % N); d = np.hypot(X, Y)/max(Rr, 1); B = P.H[g]; B -= np.clip(1-d*d, 0, 1)*R*.55; P.H[g] = B
        else: P.chunk(x, y, R, c, flat=.2, tall=.55*k, sink=.55, asp=r.uniform(1, 1.45))
    return P.H, P.C
def L1():
    a, b, c, f = noise(11, 1, 6, 1.2), noise(12, 5, 50, 1.1), noise(13, 40, 260, .7), noise(14, 200, 512, 0); H = a*9+b*5+c*1.6; C = np.empty((N, N, 3), np.float32); C[:] = lin([.375, .350, .310]); C *= (1+.10*b+.10*c+.05*f)[..., None]
    H, C = agg(15, 2300, H, C, lambda r: r.choice([6, 9, 13, 17], p=[.42, .32, .18, .08])*r.uniform(.8, 1.2)); H = H+f*.25
    d = ss(-.2, 1.2, noise(16, 3, 30, .8)); C = mix(C, lin([.40, .375, .335])*(1+.08*f[..., None]), d*.38); return H, C, .85
def heap(seed, big, S, extra=None, tone=1.0):
    r = np.random.default_rng(seed); a, c, f = noise(seed+1, 1, 6, 1.2), noise(seed+2, 30, 300, .7), noise(seed+3, 200, 512, 0); P = Heap(seed+4, GREY*.92*tone); P.H[:] = a*7+c*1.2
    def col():
        u = r.random()
        if u < .70: return GREY*r.uniform(.72, 1.32)*lin([1+r.normal(0, .02), 1, 1+r.normal(0, .03)])*tone
        if u < .80: return lin([.52, .50, .47])*r.uniform(.85, 1.15)                    # しっくい、白いタイル
        if u < .87: return lin([.30, .155, .10])*r.uniform(.8, 1.2)                     # れんが
        if u < .93: return lin([.17, .165, .16])*r.uniform(.8, 1.2)                     # アスファルト、ぬれた所
        return lin([.33, .27, .19])*r.uniform(.8, 1.2)                                  # 土
    for n, r0, r1, fl in big:
        for _ in range(n): P.chunk(r.integers(0, N), r.integers(0, N), r.uniform(r0, r1)*S, col(), flat=fl, tall=r.uniform(.40, .85), sink=r.uniform(.10, .45), asp=r.uniform(1, 1.9))
        if extra: extra(P, r, r0*S)
    return P, c, f
def finish(P, c, f, dust=.45):
    H = P.H; n = normal(blur(H, .7)); nz = np.sqrt(np.clip(1-(n**2).sum(-1), 0, 1)); C = P.C*(1+.09*c+.07*f)[..., None]
    d = ss(.62, .97, nz)*ss(-1.2, 1.0, noise(77, 3, 24, .9))*dust; C = mix(C, lin([.43, .405, .36])*(1+.05*f[..., None]), d); return H+f*.2+c*.35, C, .9
def L2():
    def ex(P, r, R):
        for _ in range(9): P.bar(r.integers(0, N), r.integers(0, N), r.uniform(60, 230), r.uniform(3.4, 5.5), lin([.13, .070, .042])*r.uniform(.7, 1.3), 4, bend=r.uniform(-.5, .5), sink=.1)          # 鉄筋
        for _ in range(4): P.bar(r.integers(0, N), r.integers(0, N), r.uniform(50, 150), r.uniform(8, 18), lin([.30, .215, .135])*r.uniform(.7, 1.3), 5, round_=False)                               # 木ぎれ
    P, c, f = heap(20, [(2600, .03, .10, .1), (420, .12, .26, .3), (60, .55, 1.05, .6), (230, .24, .5, .4), (700, .08, .2, .2), (900, .03, .07, .1)], 82, ex); return finish(P, c, f)
def L3():
    a, b, c, f = noise(31, 1, 8, 1.), noise(32, 6, 60, 1.), noise(33, 60, 300, .5), noise(34, 220, 512, 0); r = np.random.default_rng(35); nx, ny = 6, 20; pw, ph = N/nx, N/ny
    row = np.floor(yy/ph); u = (xx/pw+.5*(row % 2)) % nx; col = np.floor(u); fx = np.minimum(u-col, 1-(u-col))*pw; v = yy/ph-row; fy = np.minimum(v, 1-v)*ph; e = np.minimum(fx, fy); T = r.random((ny, nx)); t = T[row.astype(int), col.astype(int)]
    m = noise(36, 2, 9, 1.1); M = np.zeros((ny, nx), np.float32)
    for j in range(ny):
        for i in range(nx): M[j, i] = m[(row == j) & (col == i)].mean()
    off = (M[row.astype(int), col.astype(int)]+(T[row.astype(int), col.astype(int)]-.5)*.7) > .95; on = (~off)*ss(2.0, 4.0, e); H = on*6+ss(4, 9, e)*(~off)*.8+c*.12; comb = np.sin(xx/N*6.283*85)*(e > 5); H = np.where(off, -3+comb*1.3+c*.8+b*.6, H); cr = crack(37, 5, 500, 1.0); H -= cr*3
    C = np.empty((N, N, 3), np.float32); C[:] = lin([.40, .40, .40]); C *= (.86+.26*t+.05*a+.03*c)[..., None]; g = lin([.29, .28, .26])*(1+.08*c[..., None]); C = np.where((on > .5)[..., None], C, g); C = np.where(off[..., None], lin([.36, .345, .315])*(1+.10*b+.09*c+.07*comb*.6)[..., None], C)
    C *= (1-.6*cr)[..., None]; C = mix(C, lin([.40, .37, .33]), ss(.2, 1.9, noise(38, 2, 20, 1.))*.4); return H, C, 1.0
def wood(seed, n):
    """たてに長い板 n 枚"""
    r = np.random.default_rng(seed); pw = N/n; i = np.floor(xx/pw).astype(int) % n; e = np.minimum(xx % pw, pw-xx % pw); g = stretch(seed+1, 1, 30, 420, 3.0, .5); w = stretch(seed+2, 1, 6, 60, 2.0, .8); sh = r.integers(0, N, n); G = g.copy(); W = w.copy()
    for k in range(n): q = i == k; G[q] = np.roll(g, sh[k], 0)[q]; W[q] = np.roll(w, sh[k], 0)[q]
    t = r.random(n)[i]; C = np.empty((N, N, 3), np.float32); C[:] = lin([.300, .205, .125]); C *= (.78+.42*t+.10*W+.09*G)[..., None]; grey = r.random(n)[i] < .35; C = np.where(grey[..., None], C.mean(-1, keepdims=True)*lin([1.04, 1, .93]), C); return G, C, e, i
def L4():
    G, C, e, i = wood(40, 11); f = noise(47, 200, 512, 0); gap = 1-ss(1.2, 3.2, e); H = G*.35-gap*7+ss(3, 9, e)*1.0; r = np.random.default_rng(48); br = noise(49, 3, 40, 1.)
    for _ in range(26):                               # 節
        x, y, R = r.integers(0, N), r.integers(0, N), r.uniform(5, 12); d = np.hypot((xx-x+512) % N-512, ((yy-y+512) % N-512)*.7); C = mix(C, lin([.085, .050, .030]), np.clip(1-(d/R)**2, 0, 1)*.85); H -= np.clip(1-d/R, 0, 1)*1.2
    C *= (1-.72*gap)[..., None]; C = mix(C, lin([.38, .355, .31]), ss(.0, 1.8, br)*.42); return H, C*(1+.04*f)[..., None], 1.0
def L5():
    def ex(P, r, R):
        big = R > 14
        for _ in range(46 if big else 30):            # かわら（波の形の板）
            x, y, ro = r.integers(0, N), r.integers(0, N), r.random()*6.283; ca, sa = np.cos(ro), np.sin(ro); w, h = r.uniform(26, 44), r.uniform(18, 44); tl = r.uniform(-.25, .25, 2); cut = r.uniform(-.9, .9); c0 = r.uniform(.3, 1.); K = lin([.105, .108, .115])*r.uniform(.7, 1.5) if r.random() < .8 else lin([.27, .125, .075])*r.uniform(.8, 1.2)
            def fn(X, Y): u = X*ca+Y*sa; v = -X*sa+Y*ca; ed = np.minimum(np.minimum(w-np.abs(u), h-np.abs(v)), h*c0-u*cut*.7-v); return np.where(ed > 0, np.minimum(ed*3, 5+7*np.cos(u/w*4.2+.6)+7)+u*tl[0]+v*tl[1]+6, -1)
            P.put(x, y, 62, fn, K, .25)
        for _ in range(15 if big else 11):            # 板と角材
            c = lin([.315, .215, .130])*r.uniform(.55, 1.25); c = c if r.random() < .7 else lin([.25, .235, .21])*r.uniform(.7, 1.3); P.bar(r.integers(0, N), r.integers(0, N), r.uniform(120, 420), r.uniform(10, 34), c, r.uniform(5, 14), round_=False, sink=.1)
        for _ in range(5): P.chunk(r.integers(0, N), r.integers(0, N), r.uniform(20, 46), lin([.52, .50, .46])*r.uniform(.8, 1.1), flat=.95, tall=.16, sink=.1)       # 石こうボード
    P, c, f = heap(50, [(16, .4, .8, .7), (110, .2, .45, .5), (700, .08, .2, .3), (3000, .025, .07, .1)], 82, ex, .94); s = stretch(59, 1, 20, 300, 6, .5); return finish(P, c, f, .30)
def L6():
    b, c, f = noise(61, 2, 12, 1.1), noise(62, 40, 260, .6), noise(63, 200, 512, 0); n = 16; u = (xx/N*n) % 1; h = np.interp(u, [0, .12, .42, .54, 1.], [0, 1, 1, 0, 0]); H = h*13+b*5+c*.15; cr = crack(64, 3, 400, 1.2); C = np.empty((N, N, 3), np.float32); C[:] = lin([.42, .42, .42]); C *= (1+.05*b+.03*c)[..., None]
    ru = ss(.75, 1.5, noise(65, 3, 70, .9)+.35*(u > .54)); C = mix(C, lin([.200, .092, .042])*(1+.25*c+.1*f)[..., None], ru*.9); st = ss(.5, 2., stretch(66, 1, 20, 300, 5, .5)); C *= (1-.22*st)[..., None]; C = mix(C, lin([.40, .375, .33]), ss(.4, 1.8, noise(67, 2, 18, 1.))*.35)
    for y in (100, 612): d = np.hypot((xx % 64)-46, yy-y); C = mix(C, lin([.12, .10, .09]), np.clip(4.5-d, 0, 1)*.8); H += np.clip(4.5-d, 0, 1)*2
    return H, C, 1.0
def L7():
    a, b, c, f = noise(71, 1, 8, 1.), noise(72, 6, 60, 1.), noise(73, 60, 300, .5), noise(74, 200, 512, 0); r = np.random.default_rng(75); H = c*.12; p = N/4; e = np.minimum(np.minimum(xx % p, p-xx % p)*2, np.minimum(yy % (2*p), 2*p-yy % (2*p))*1.0); g = 1-ss(1.5, 3.5, e)
    pit = ss(1.25, 1.6, noise(76, 40, 130, .2)); H = H-pit*2.4-g*4; C = np.empty((N, N, 3), np.float32); C[:] = lin([.60, .585, .55]); i = (np.floor(xx/p)+7*np.floor(yy/(2*p))).astype(int); t = r.random(64)[i]; C *= (.86+.18*t+.04*b)[..., None]; C *= (1-.42*pit)[..., None]*(1-.5*g[..., None])
    tear = ss(1.0, 1.12, noise(78, 3, 50, 1.)); C = mix(C, lin([.40, .335, .25])*(1+.10*b+.08*c)[..., None], tear*.9); H -= tear*2.5; wt = ss(1.0, 2.2, noise(79, 2, 12, 1.)); C = mix(C, C*lin([.80, .66, .46]), wt*.7); C = mix(C, lin([.42, .39, .345]), ss(.2, 1.9, noise(80, 2, 20, 1.))*.4); return H, C, 1.0

def L8():
    a, c, f = noise(91, 1, 8, 1.), noise(92, 40, 260, .6), noise(93, 200, 512, 0); r = np.random.default_rng(94); nx, ny = 7, 8; pw, ph = N/nx, N/ny; H = np.zeros((N, N), np.float32); C = np.empty((N, N, 3), np.float32); C[:] = lin([.16, .125, .085]); H[:] = -10
    for j in range(ny):                               # 下の段の上に、上の段がかぶさる（絵の上がむねの側）
        for i in range(nx):
            if r.random() < .10: continue             # 落ちた所。下の板が見える
            sl = r.random() < .16; x0, y0 = i*pw+(r.normal(0, 9) if sl else r.normal(0, 1.2)), j*ph+(r.uniform(4, 34) if sl else r.normal(0, 1.5)); an = r.normal(0, .06) if sl else r.normal(0, .006); X = (xx-x0+N/2) % N-N/2; Y = (yy-y0+N/2) % N-N/2; u = X*np.cos(an)+Y*np.sin(an); v = -X*np.sin(an)+Y*np.cos(an)
            cut = v-ph*1.22+(np.abs(u-pw*r.uniform(.2, .9))*r.uniform(-.5, .5) if r.random() < .12 else 0); m = (u > 1) & (u < pw*1.06) & (v > 0) & (cut < 0); q = u/pw; h = np.where(q < .72, 9*np.sin((q/.72)*3.1416+3.1416)+9, 13*np.sin((q-.72)/.34*3.1416)+9)+v*.085+(ny-0)*0; e = np.minimum(np.minimum(u, pw*1.06-u), -cut); h = h-np.clip(4-e, 0, 4)*1.1
            w = m & (h > H-2 if sl else m); H = np.where(w, h, H); C[w] = (lin([.120, .122, .128])*r.uniform(.72, 1.35)*(1+.10*c[w]+.05*f[w])[..., None])
    C = mix(C, lin([.36, .335, .29]), ss(.3, 2.0, noise(95, 2, 24, 1.))*.42); C = mix(C, C*lin([1.15, 1.0, .82]), ss(.8, 1.8, noise(96, 6, 60, 1.))*.6); return H, C, 1.0
def make(k):
    H, C, na = globals()['L%d' % k](); A = ao(H, na); C = np.clip(C*A[..., None], 0, 1); n = normal(H, 1.0); h2 = lambda a: a.reshape(N//2, 2, N//2, 2, -1).mean((1, 3)); C, n = h2(C), h2(n); s = np.where(C < .0031308, C*12.92, 1.055*np.power(np.maximum(C, 1e-6), 1/2.4)-.055)
    m = np.clip(n*.5+.5, 0, 1); q = np.concatenate([m, m.mean(-1, keepdims=True)], -1); return (s*255+.5).astype(np.uint8), (q*255+.5).astype(np.uint8), C.mean()
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/x/rub.webp'); ks = [int(a) for a in sys.argv[2:]] or list(range(9)); from multiprocessing import Pool
    with Pool(2) as p: R = p.map(make, ks)
    S = N//2; w = 3 if len(ks) > 2 else len(ks); h = (len(ks)+w-1)//w; im = np.zeros((h*2*S, w*S, 3), np.uint8)
    for i, (c, n, L) in enumerate(R): y, x = divmod(i, w); im[y*S:y*S+S, x*S:x*S+S] = c; im[(h+y)*S:(h+y)*S+S, x*S:x*S+S] = n; print(ks[i], '平均の明るさ %.3f' % L)
    I = Image.fromarray(im); I.save(out, **({'quality': 64, 'method': 6} if out.endswith('webp') else {}))

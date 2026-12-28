# 遠くのビルの外壁の絵（part_bld.js が使う）。使い方: python3 fac.py [出力先]（約 20 秒）→ uchuu/fp/x/fac.webp（2048×2560）
# 上の 2048×2048 が色：1024×512 の絵を 8 枚（2 列 × 4 段）。下の 2048×512 が「ガラスの割合」：その 8 枚を半分の大きさで（4 列 × 2 段）
#  0 帯の窓（事務所。1.6m ごとに 16px）  1 ガラスの壁（1.6m ごとに 16px）  2 ベランダ・壁の手すり（3.6m ごとに 64px）  3 ベランダ・ガラスの手すり
#  4 窓 1.3×1.6m（2.6m ごとに 32px）  5 窓 1.6×1.5m  6 帯：1 階の店 3 段、玄関、設備の階の羽板、つぎ目のある壁、階段の窓、通用口  7 屋上 2 種類（32m 四方ずつ）
# 1 枚は 8 階分（1 階 64px）。壁は灰色で描き、ゲームの中で近くのビルの壁と同じ色に染める。窓の大きさと並びは、近くの形（REALB.make）と同じ寸法
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter
S=2; W, H=1024, 512; r=np.random.default_rng(11); JP='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'; u=lambda a, b: float(r.uniform(a, b)); pick=lambda L: L[int(r.integers(len(L)))]
G=lambda v: (int(np.clip(v, 0, 1)**(1/2.2)*255+.5),)*3                                        # 明るさ（光の量）→ 色
def C(a, b, c): return tuple(int(np.clip(v, 0, 1)**(1/2.2)*255+.5) for v in (a, b, c))
class Lay:
    def __init__(s, wall): s.c=Image.new('RGB', (W*S, H*S), G(wall)); s.m=Image.new('L', (W*S, H*S), 0); s.d=ImageDraw.Draw(s.c); s.k=ImageDraw.Draw(s.m); s.sh=Image.new('L', (W*S, H*S), 255); s.q=ImageDraw.Draw(s.sh)
    def box(s, x0, y0, x1, y1, col, g=0):                                                     # g=ガラスの割合
        b=(round(x0*S), round(y0*S), max(round(x0*S), round(x1*S)-1), max(round(y0*S), round(y1*S)-1)); s.d.rectangle(b, fill=col if isinstance(col, tuple) else G(col)); s.k.rectangle(b, fill=int(g*255))
    def shade(s, x0, y0, x1, y1, v): s.q.rectangle((round(x0*S), round(y0*S), max(round(x0*S), round(x1*S)-1), max(round(y0*S), round(y1*S)-1)), fill=int(v*255))
    def out(s, wear=1.):
        c=np.asarray(s.c, np.float32)/255; q=np.asarray(s.sh.filter(ImageFilter.GaussianBlur(S*.7)), np.float32)/255; c=c*q[..., None]
        n=lambda a, b: (lambda f: f/f.std())(gaussian_filter(r.standard_normal((H*S, W*S)).astype(np.float32), (a*S, b*S), mode='wrap'))
        g=np.asarray(s.m, np.float32)/255; w=(1-g)*wear; t=1-w*(.035*np.clip(n(30, .8), -1, 2.5)+.03*n(12, 12)+.02*n(.6, .6)); c=np.clip(c*t[..., None], 0, 1)
        f=lambda a, z: np.asarray(Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8)).resize(z, Image.LANCZOS)); return f(c, (W, H)), f(g, (W//2, H//2))
DK=lambda: u(.030, .060)                                                                       # 窓の中（昼は暗い）
def glass(): v=DK(); return C(v*.86, v*.98, v*1.12)
def curtain(): v=u(.18, .38); a=pick([(1, .95, .82), (.80, .90, 1), (1, .84, .74), (.98, .98, .94), (.90, .96, .84)]); return C(v*a[0], v*a[1], v*a[2])
def office():
    L=Lay(.80)
    for f in range(8):
        y=f*64; a, b=y+13.3, y+47.8; L.box(0, a, W, b, glass(), 1)
        for z in range(0, 64, 4):                                                              # 4 枠ごとに、ブラインドの高さが変わる
            q=r.random(); x=z*16
            if q<.46: L.box(x, a, x+64, a+(b-a)*u(.12, .80), u(.13, .22), 1)
            elif q<.58: L.box(x, a+4, x+64, a+5.5, .55, 1)                                        # 天井の明かり
            for k in range(4):
                if r.random()<.16: L.box(x+k*16, a, x+k*16+16, b, glass(), 1)
        for k in range(64): L.box(k*16-.6, a, k*16+.6, b, .34)
        L.box(0, a-.8, W, a+.4, .30); L.box(0, b-.6, W, b+.9, .62); L.shade(0, a, W, a+3.4, .45)
        for k in range(0, 64, 2): L.box(k*16-.25, b+1, k*16+.25, y+64, .52); L.box(k*16-.25, y, k*16+.25, a-1, .52)
        L.box(0, y+63.4, W, y+64, .50)
    return L.out()
def curt():
    L=Lay(.10)
    for f in range(8):
        y=f*64; base=u(.075, .125)
        for k in range(64):
            v=base*u(.93, 1.07); L.box(k*16, y, k*16+16, y+64, C(v*.72, v*.96, v*1.18), 1)
            if k%4==0 and r.random()<.42: L.shade(k*16, y+11, k*16+64, y+11+50*u(.1, .7), 1); L.box(k*16, y+11, k*16+64, y+11+50*u(.1, .6), C(base*1.9, base*2.05, base*2.1), 1)
        L.box(0, y, W, y+10, C(base*.55, base*.70, base*.85), 1)                                    # 床のところの暗いガラス
        for k in range(64): L.box(k*16-.45, y, k*16+.45, y+64, .30)
        L.box(0, y-.9, W, y+.9, .36); L.box(0, y+10, W, y+10.8, .26)
    return L.out(.3)
def balc(gl):
    L=Lay(.80)
    for f in range(8):
        y=f*64; Y=lambda m: y+64-m/3.1*64
        for k in range(16):
            x=k*64; X=lambda m: x+m/3.6*64; L.box(x, y, x+64, y+64, .52); L.box(X(.35), Y(2.1), X(3.25), Y(0), glass(), 1)
            if r.random()<.62:
                c=curtain()
                if r.random()<.5: L.box(X(.35), Y(2.1), X(u(.8, 1.5)), Y(0), c, 1); L.box(X(u(2.2, 2.9)), Y(2.1), X(3.25), Y(0), c, 1)
                else: L.box(X(.35), Y(2.1), X(3.25), Y(0), c, 1)
            L.box(X(1.76), Y(2.1), X(1.84), Y(0), .32); L.box(X(.35), Y(2.14), X(3.25), Y(2.06), .32)
            if r.random()<.30:                                                                   # 洗濯物
                z=u(.5, 1.3)
                for t in range(int(u(3, 6))): L.box(X(z+t*.36), Y(1.95), X(z+t*.36+.26), Y(u(1.05, 1.35)), curtain())
            if gl:
                L.box(X(.05), Y(1.07), X(3.55), Y(.12), C(.17, .23, .22), .55)
                if r.random()<.6: z=u(.5, 2.2); L.box(X(z), Y(.72), X(z+.8), Y(.12), C(.30, .33, .32), .3); L.box(X(z+.15), Y(.62), X(z+.5), Y(.24), .10, .3)
                for t in range(1, 3): L.box(X(t*1.2-.02), Y(1.07), X(t*1.2+.02), Y(.1), .42)
                L.box(x, Y(1.16), x+64, Y(1.06), .46); L.box(x, Y(.10), x+64, Y(-.02), .74)
            else: L.box(x, Y(1.07), x+64, Y(0), .80); L.box(x, Y(1.10), x+64, Y(1.02), .92); L.shade(x, Y(.05), x+64, Y(0), .72)
            L.box(X(-.08), y, X(.08), Y(1.10), .62)
        L.box(0, y, W, Y(2.92), .80); L.shade(0, Y(2.92), W, Y(2.25), .42); L.shade(0, Y(2.25), W, Y(1.75), .72)
    return L.out(.8)
def punch(ww, wh, sill, bars):
    L=Lay(.80)
    for f in range(8):
        y=f*64; Y=lambda m: y+64-m/3.1*64
        for k in range(32):
            x=k*32; a=(2.6-ww)/2; X=lambda m: x+m/2.6*32; x0, x1, y0, y1=X(a), X(a+ww), Y(sill+wh), Y(sill); L.box(x0, y0, x1, y1, glass(), 1); q=r.random()
            if q<.34: c=curtain(); L.box(x0, y0, x0+(x1-x0)*u(.2, .36), y1, c, 1); L.box(x1-(x1-x0)*u(.2, .36), y0, x1, y1, c, 1)
            elif q<.50: L.box(x0, y0, x1, y1, curtain(), 1)
            elif q<.64: L.box(x0, y0, x1, y0+(y1-y0)*u(.2, .8), u(.36, .5), 1)
            m=(x0+x1)/2; L.box(m-.5, y0, m+.5, y1, .34); L.shade(x0, y0, x1, y0+2.6, .42); L.shade(x0, y0, x0+1.4, y1, .60)
            L.box(x0-.6, y0-.6, x1+.6, y0+.3, .30); L.box(x0-.7, y0, x0+.3, y1, .34); L.box(x1-.3, y0, x1+.7, y1, .40); L.box(x0-1.2, y1-.4, x1+1.2, y1+1.2, .92); L.shade(x0-1, y1+1.2, x1+1, y1+2.8, .72)
            if bars and r.random()<.5:
                L.box(x0, Y(sill+.95), x1, Y(sill+.90), .22)
                for t in range(6): L.box(x0+(x1-x0)*(t+.5)/6-.25, Y(sill+.95), x0+(x1-x0)*(t+.5)/6+.25, y1, .22)
            if r.random()<.13: z=x1+1.5; L.box(z, Y(1.35), z+6.5, Y(.72), .70); L.box(z+1, Y(1.27), z+4.6, Y(.82), .16); L.shade(z, Y(.72), z+7, Y(.58), .6)      # 室外機
            for t in (x0-.2, x1+.2):                                                             # 窓の下の雨だれ
                if r.random()<.45: L.shade(t-.4, y1+1, t+.5, y1+u(6, 16), u(.80, .92))
        L.box(0, y+63.5, W, y+64, .66)
    return L.out(1.2)
SHOP=[('コンビニ みなと', (.10, .42, .24), 1), ('ラーメン 一番星', (.62, .06, .04), 0), ('薬 くすりの森', (.05, .30, .60), 1), ('居酒屋 とり吉', (.12, .06, .03), 0), ('不動産 青葉', (.10, .34, .20), 1), ('珈琲 ルミエール', (.16, .09, .05), 0), ('クリーニング 白波', (.12, .40, .66), 1), ('書店 文林堂', (.40, .10, .06), 0),
      ('牛丼 丸十', (.70, .30, .03), 1), ('歯科 さくら', (.86, .86, .84), 2), ('花 フローラ', (.55, .14, .30), 0), ('銀行 日東', (.03, .12, .34), 1), ('カラオケ 銀河', (.30, .04, .42), 0), ('整骨院 あおぞら', (.14, .44, .30), 1), ('文具 みやこ', (.72, .62, .10), 2), ('焼肉 大将', (.42, .03, .02), 0)]
def strips():
    L=Lay(.62); yy=lambda n, m: n*64+64-m/4.4*64                                               # m：地面からの高さ
    for n in range(3):
        for k in range(8):
            x=k*128; t, c, w=SHOP[(n*5+k*3)%16]; Y=lambda m: yy(n, m); L.box(x, n*64, x+128, n*64+64, .55); L.box(x, Y(4.4), x+128, Y(3.35), C(*c))
            ft=ImageFont.truetype(JP, int(11*S)); b=ft.getbbox(t); L.d.text((x*S+(128*S-b[2])/2, Y(4.24)*S), t, font=ft, fill=(250, 250, 246) if w<2 else (40, 60, 52))
            L.box(x+8, Y(3.35), x+120, Y(0), C(.20, .17, .13), .35); L.box(x+8, Y(3.3), x+120, Y(3.0), C(.62, .56, .44), .35)
            for q in range(26): z=x+9+u(0, 104); h=u(.5, 2.0); L.box(z, Y(h+u(.2, .6)), z+u(3, 8), Y(h), C(u(.1, .7), u(.1, .6), u(.08, .5)), .3)
            L.box(x+8, Y(.4), x+120, Y(0), .30)
            for q in range(1, 5): L.box(x+8+q*22.4-.5, Y(3.35), x+8+q*22.4+.5, Y(0), .40)
            L.shade(x+8, Y(3.35), x+120, Y(2.95), .55)
            if r.random()<.4: L.box(x+6, Y(3.30), x+122, Y(2.55), C(*pick([(.5, .05, .04), (.05, .16, .40), (.06, .30, .14), (.55, .40, .05)]))); [L.box(x+6+q*14.5, Y(3.30), x+13+q*14.5, Y(2.55), .85) for q in range(8)] if r.random()<.5 else 0
            if r.random()<.14: L.box(x+8, Y(3.35), x+120, Y(0), .34); [L.box(x+8, Y(q*.12), x+120, Y(q*.12-.03), .22) for q in range(1, 28)]                   # シャッター
    n=3; Y=lambda m: yy(3, m)                                                                      # 事務所の 1 階：大きいガラスと玄関
    L.box(0, Y(4.4), W, Y(0), .72)
    for k in range(16):
        x=k*64
        if k%8==4: L.box(x, Y(3.6), x+64, Y(0), C(.10, .09, .08), .6); L.box(x+4, Y(3.0), x+60, Y(0), C(.34, .29, .20), .6); L.box(x-6, Y(3.75), x+70, Y(3.4), .85); L.shade(x-6, Y(3.4), x+70, Y(3.0), .5); [L.box(x+4+q*14-.5, Y(3.0), x+4+q*14+.5, Y(0), .45) for q in range(5)]
        else: L.box(x+5, Y(3.7), x+59, Y(.35), C(.07, .08, .085), .9); L.box(x+5, Y(3.4), x+59, Y(3.28), .5, .5); [L.box(x+5+q*18-.5, Y(3.7), x+5+q*18+.5, Y(.35), .36) for q in range(4)]; L.shade(x+5, Y(3.7), x+59, Y(3.35), .5)
    L.box(0, Y(.35), W, Y(0), .34)
    n=4; y=n*64; L.box(0, y, W, y+64, .20)                                                            # 羽板（設備の階）
    for q in range(16): L.box(0, y+q*4, W, y+q*4+1.8, .36); L.box(0, y+q*4+1.8, W, y+q*4+2.4, .10)
    for k in range(0, 1024, 48): L.box(k-1.2, y, k+1.2, y+64, .34)
    n=5; y=n*64; L.box(0, y, W, y+64, .80); [L.box(0, y+q*32, W, y+q*32+.6, .60) for q in range(2)]; [L.box(k-.3, y, k+.3, y+64, .60) for k in range(0, 1024, 32)]        # つぎ目のある壁
    n=6; y=n*64; L.box(0, y, W, y+64, .80)                                                            # 階段の窓（細長い）、1 階分
    for k in range(16): x=k*64; L.box(x+27, y+14, x+37, y+46, C(.05, .06, .066), 1); L.box(x+26, y+13, x+38, y+14, .3); L.box(x+26, y+46, x+38, y+47.4, .9); L.box(x+27, y+29.6, x+37, y+30.4, .34)
    L.box(0, y+63.4, W, y+64, .62)
    n=7; Y=lambda m: yy(7, m); L.box(0, Y(4.4), W, Y(0), .70)                                               # 通用口、換気口、車の入口
    for k in range(8):
        x=k*128; L.box(x+16, Y(2.1), x+30, Y(0), .26); L.box(x+44, Y(3.2), x+62, Y(2.4), .22); [L.box(x+44, Y(3.2-q*.13), x+62, Y(3.14-q*.13), .4) for q in range(6)]
        if k%3==1: L.box(x+70, Y(3.0), x+118, Y(0), .035); L.box(x+66, Y(3.35), x+122, Y(3.0), C(.62, .46, .04))
    L.box(0, Y(.5), W, Y(0), .46); return L.out(1.)
def roofs():
    L=Lay(.30); a=np.zeros((H*S, W*S, 3), np.float32); n=lambda s: (lambda f: f/f.std())(gaussian_filter(r.standard_normal((H*S, 512*S)).astype(np.float32), s*S, mode='wrap'))
    for i, col in enumerate(((.265, .258, .243), (.120, .185, .150))):
        v=1+.07*n(1.2)+.10*n(22)+.06*n(5)-.10*np.clip(n(9)-.9, 0, 1.5); a[:, i*512*S:(i+1)*512*S]=np.float32(col)*v[..., None]
    for i in range(2):
        for k in range(0, 512, 64 if i==0 else 16):                                              # 目地、シートのつぎ目
            w=S if i==0 else S//2; a[:, (i*512+k)*S:(i*512+k)*S+w]*=.72; a[(k%512)*S:(k%512)*S+w, i*512*S:(i+1)*512*S]*=.72 if i==0 else 1
    L.c=Image.fromarray((np.clip(a, 0, 1)**(1/2.2)*255).astype(np.uint8)); L.d=ImageDraw.Draw(L.c)
    return L.out(0)
if __name__=='__main__':
    T=[office(), curt(), balc(0), balc(1), punch(1.3, 1.6, .9, 0), punch(1.6, 1.5, .9, 1), strips(), roofs()]; o=np.zeros((2560, 2048, 3), np.uint8)
    for k, (c, g) in enumerate(T): o[k//2*512:k//2*512+512, k%2*1024:k%2*1024+1024]=c; o[2048+k//4*256:2048+k//4*256+256, k%4*512:k%4*512+512]=g[..., None]
    D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/x/fac.webp'); Image.fromarray(o).save(D, quality=84, method=6); print(D, os.path.getsize(D)//1024, 'KB')

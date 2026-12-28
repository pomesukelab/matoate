# 高架道路の柱・梁・けた・床の裏の絵（part_hwy.js が使う）。使い方: python3 hwy.py [出力先]（約 10 秒）→ uchuu/fp/x/hwy.webp（1024×1024）
# 置き場所（左上から、画素）：
#   柱の正面 3.0×5.2m 0,0〜384,666  柱の横 2.4×5.2m 384,0〜691,666
#   右の列 691〜1024：床の裏 8×4m 0〜200、梁の正面（右半分 7.3×2m）200〜320、梁の下と端 320〜400、根元の縁石 400〜466、札 466〜666
#   けたの横 8×1.5m 0,666〜1024,810  けたの下（半分の幅）8×0.65m 810〜874  道の外側の面 8×1.85m 874〜1024
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter
S=2; r=np.random.default_rng(23); JP='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'; u=lambda a, b: float(r.uniform(a, b))
def nz(h, w, a, b): f=gaussian_filter(r.standard_normal((h, w)).astype(np.float32), (a, b), mode='wrap'); return f/f.std()
def mix(c, col, k): return c+(np.float32(col)-c)*np.clip(k, 0, 1)[..., None]
class Conc:
    # コンクリートの面：w×h（m）を W×H 画素で描く
    def __init__(s, w, h, W, H, base=(.605, .59, .555), joint=1.8, panel=.9, pcon=True, stain=1., y0=0.):
        s.w, s.h=w, h; s.W, s.H=W*S, H*S; s.kx, s.ky=s.W/w, s.H/h; k=s.ky; h_, w_=s.H, s.W
        c=np.ones((h_, w_, 3), np.float32)*np.float32(base); yy=(np.arange(h_)/k)[:, None]; xx=(np.arange(w_)/s.kx)[None, :]
        c*=(1+.030*nz(h_, w_, .30*k, .30*s.kx)+.022*nz(h_, w_, .05*k, .05*s.kx)+.020*nz(h_, w_, .9, .9)+.016*nz(h_, w_, .5*k, .02*s.kx))[..., None]
        if joint:                                                                                 # 型枠のつぎ目：板ごとに少し色が違い、合わせ目に線
            ph=np.floor((h-yy+y0)/joint).astype(int); pw=np.floor(xx/panel).astype(int); T=r.uniform(-.028, .028, (64, 64)); c*=(1+T[ph%64, pw%64])[..., None]
            for q in np.arange(joint-(y0%joint), h, joint): s.line(c, 0, h-q, w, .010, .30)
            for q in np.arange(panel, w-.05, panel): s.vline(c, q, .006, .16)
        s.c=c
        if pcon: s.pc(joint or 1.8, panel, y0)
        n=int(h_*w_/2600); py=r.integers(0, h_, n); px=r.integers(0, w_, n); c[py, px]*=.72                  # 小さな気泡の穴
        if stain: s.streak(int(5*w*stain), .5, 4.2, .030, .13, (.30, .285, .255), .30); s.streak(int(2.2*w*stain), .3, 1.6, .012, .04, (.80, .79, .75), .30); s.streak(int(3*w*stain), .2, 1.2, .01, .03, (.22, .20, .17), .38)
    def line(s, c, x, y, w, t, a): i=int(y*s.ky); n=max(1, round(t*s.ky)); c[max(0, i):i+n]*=1-a; c[i+n:i+n+max(1, n//2)]*=1+a*.35
    def vline(s, c, x, t, a): i=int(x*s.kx); n=max(1, round(t*s.kx)); c[:, max(0, i):i+n]*=1-a
    def pc(s, joint, panel, y0):                                                                  # 型枠をとめた穴のあと
        im=Image.new('L', (s.W, s.H), 0); d=ImageDraw.Draw(im); R=.021
        for y in np.arange(.45-(y0%.9), s.h, .9):
            for x in np.arange(.225, s.w, .45):
                a, b=x*s.kx, (s.h-y)*s.ky; d.ellipse((a-R*s.kx, b-R*s.ky, a+R*s.kx, b+R*s.ky), fill=int(u(70, 150)))
        m=np.asarray(im.filter(ImageFilter.GaussianBlur(.6*S)), np.float32)/255; s.c[:]=mix(s.c, (.36, .35, .33), m)
    def streak(s, n, l0, l1, w0, w1, col, a):                                                      # 上から流れた水のあと
        A=np.zeros((s.H, s.W), np.float32); g=.55+.45*np.clip(nz(s.H, s.W, .35*s.ky, .8), -1, 1.4)
        for _ in range(n):
            x=u(0, s.w)*s.kx; L=u(l0, l1)*s.ky; w=u(w0, w1)*s.kx; k=u(.3, 1); t=np.arange(s.H)/L; e=np.clip(1-t, 0, 1)**.8*k; xs=np.arange(s.W); f=np.exp(-((xs-x)/w)**2*1.6)
            A=np.maximum(A, e[:, None]*f[None, :])
        s.c[:]=mix(s.c, col, A*g*a*1.6)
    def foot(s, hgt=.7, k=.55):                                                                   # 根元のはね土とこけ
        y=(s.h-np.arange(s.H)/s.ky)[:, None]; n=nz(s.H, s.W, .10*s.ky, .14*s.kx); m=np.clip(1-y/(hgt*np.clip(1+.32*n, .3, 2)), 0, 1)**.8; s.c[:]=mix(s.c, (.27, .245, .20), m*k); g=np.clip(1-y/(.30*np.clip(1+.5*n, .2, 2.2)), 0, 1)*np.clip(nz(s.H, s.W, .05*s.ky, .07*s.kx)*.6+.35, 0, 1); s.c[:]=mix(s.c, (.27, .31, .16), g*.6)
    def ao(s, top=0, d=.6, bot=0, db=.6):
        y=(np.arange(s.H)/s.ky)[:, None]; k=np.ones((s.H, 1), np.float32)
        if top: k*=1-top*np.clip(1-y/d, 0, 1)**1.5
        if bot: k*=1-bot*np.clip(1-(s.h-y)/db, 0, 1)**1.5
        s.c*=k[..., None]
    def edge(s, k=.10):                                                                           # 角は、すれて少し明るい
        x=np.minimum(np.arange(s.W), np.arange(s.W)[::-1])/s.kx; s.c*=(1+k*np.exp(-x/.02))[None, :, None]
    def paste(s, im, x, y, w, h, a=1.):
        W, H=round(w*s.kx), round(h*s.ky); i=np.asarray(im.convert('RGBA').resize((W, H), Image.LANCZOS), np.float32)/255; X, Y=round(x*s.kx), round((s.h-y-h)*s.ky); q=s.c[Y:Y+H, X:X+W]; q[:]=q+(i[..., :3]-q)*(i[..., 3:]*a)
    def out(s, W, H): return Image.fromarray((np.clip(s.c, 0, 1)*255+.5).astype(np.uint8)).resize((W, H), Image.LANCZOS)
def zebra(W, H, wm, hm):                                                                          # 黄と黒のしま（反射シート）。こすれて、はげた所がある
    yy, xx=np.mgrid[0:H, 0:W]; x=xx/W*wm; y=yy/H*hm; t=((x+y)/.42)%1; e=.42*W/wm; k=np.clip((np.abs(t-.5)-.25)*e+.5, 0, 1); c=np.float32((.90, .66, .07))*(1-k)[..., None]+np.float32((.085, .085, .09))*k[..., None]
    c*=(1+.03*nz(H, W, 14, 14)+.02*nz(H, W, .8, .8))[..., None]; a=np.ones((H, W), np.float32)
    for _ in range(26):                                                                           # 車がこすった傷
        yy0=u(.05, .95)*H; x0=u(-.1, .9)*W; L=u(.05, .5)*W; t0=u(.6, 2.6)*S/2; f=np.exp(-((yy-yy0-(xx-x0)*u(-.03, .03))/t0)**2)*np.clip((xx-x0)/12, 0, 1)*np.clip((x0+L-xx)/12, 0, 1); c=mix(c, (.55, .54, .51), f*u(.3, .9))
    n=nz(H, W, 5, 7)+.6*nz(H, W, 1.5, 1.5); a*=np.clip((2.35-n)*2, 0, 1); d=np.minimum(np.minimum(xx, W-1-xx), np.minimum(yy, H-1-yy)); c*=(1-.35*np.exp(-d/2.))[..., None]; c=mix(c, (.33, .31, .27), np.clip(1-(H-yy)/H*3.5, 0, 1)*.45)
    return Image.fromarray((np.clip(np.dstack([c, a]), 0, 1)*255).astype(np.uint8), 'RGBA')
def font(z): return ImageFont.truetype(JP, z)
def sign(w, h, bg, draw, r_=6):                                                                   # 札（4 倍で描く）
    im=Image.new('RGBA', (w*4, h*4), (0, 0, 0, 0)); d=ImageDraw.Draw(im); d.rounded_rectangle((0, 0, w*4-1, h*4-1), r_*2, fill=bg); draw(d, w*4, h*4); return im
def ctext(d, x, y, t, f, col): b=d.textbbox((0, 0), t, font=f); d.text((x-(b[0]+b[2])/2, y-(b[1]+b[3])/2), t, font=f, fill=col)
def noposter():
    def dr(d, W, H):
        d.rectangle((6, 6, W-7, H-7), outline=(178, 30, 28), width=6); f=font(int(W*.46))
        for i, t in enumerate('貼紙禁止'): ctext(d, W/2, H*(.17+.215*i), t, f, (178, 30, 28))
    return sign(40, 84, (236, 234, 226, 255), dr)
def height():
    def dr(d, W, H):
        d.ellipse((4, 4, W-5, H-5), fill=(244, 243, 238), outline=(196, 26, 30), width=int(W*.11)); ctext(d, W/2, H*.47, '4.7m', font(int(W*.27)), (20, 32, 92)); d.polygon([(W*.41, H*.17), (W*.59, H*.17), (W*.5, H*.29)], fill=(20, 32, 92)); d.polygon([(W*.41, H*.80), (W*.59, H*.80), (W*.5, H*.68)], fill=(20, 32, 92))
    return sign(80, 80, (0, 0, 0, 0), dr)
def plate(n):
    def dr(d, W, H): d.rectangle((5, 5, W-6, H-6), outline=(40, 44, 50), width=4); ctext(d, W/2, H*.5, n, font(int(H*.62)), (26, 28, 34))
    return sign(66, 34, (232, 232, 226, 255), dr, 3)
def steel(w, h, W, H, base):                                                                      # 塗った鉄
    W*=S; H*=S; c=np.ones((H, W, 3), np.float32)*np.float32(base); c*=(1+.022*nz(H, W, 14, 40)+.016*nz(H, W, 40, 2)+.010*nz(H, W, .8, .8))[..., None]; return c, W/w, H/h
def rust(c, x, y, L, w, a, kx, ky): # さびの流れ
    H, W=c.shape[:2]; yy, xx=np.mgrid[0:H, 0:W]; t=(yy/ky-y)/L; f=np.where(t>=0, np.clip(1-t, 0, 1)**.8, 0)*np.exp(-((xx/kx-x)/w)**2); c[:]=mix(c, (.36, .20, .10), f*a)
def girder():
    c, kx, ky=steel(8, 1.5, 1024, 144, (.545, .600, .595)); H, W=c.shape[:2]; y=(np.arange(H)/ky)[:, None]; c*=(1-.42*np.clip(1-y/.55, 0, 1)**1.4)[..., None]                       # 床のかげ
    def v(x, t, k): i=int(x*kx); n=max(1, round(t*kx)); c[:, i:i+n]*=k
    def h(q, t, k): i=int(q*ky); n=max(1, round(t*ky)); c[i:i+n]*=k
    for x in np.arange(.66, 8, 1.333): v(x-.030, .030, 1.13); v(x, .012, 1.05); v(x+.012, .075, .72); v(x+.087, .05, .90)        # 縦の補強の板と、その影
    h(.44, .018, 1.12); h(.458, .035, .74)                                                         # 横の補強
    h(1.40, .10, 1.10); h(1.385, .016, .66); h(1.488, .012, .7)                                      # 下のつば
    d=Image.new('L', (W, H), 0); q=ImageDraw.Draw(d); x0=3.72                                         # つなぎの板とボルト
    i0, i1=int(x0*kx), int((x0+.56)*kx); c[int(.06*ky):int(1.38*ky), i0:i1]*=1.05; c[int(.06*ky):int(1.38*ky), i1:i1+3]*=.62; c[int(.06*ky):int(1.38*ky), i0:i0+2]*=1.12
    for gx in (.06, .15, .24, .32, .41, .50):
        for gy in np.arange(.12, 1.36, .095): a, b=(x0+gx)*kx, gy*ky; q.ellipse((a-.016*kx, b-.016*ky, a+.016*kx, b+.016*ky), fill=255)
    m=np.asarray(d, np.float32)/255; sh=np.roll(np.roll(m, 2, 0), 2, 1); c*=(1-.40*np.clip(sh-m, 0, 1))[..., None]; c*=(1+.12*m)[..., None]
    for _ in range(11): rust(c, .66+1.333*int(r.integers(0, 6))+u(-.03, .08), u(.4, 1.3), u(.12, .5), u(.006, .02), u(.25, .6), kx, ky)
    for _ in range(14): rust(c, u(0, 8), 1.385, .115, u(.02, .12), u(.3, .7), kx, ky)
    im=Image.fromarray((np.clip(c, 0, 1)*255).astype(np.uint8)); p=ImageDraw.Draw(im); f=font(int(.085*ky)); t=['塗装  令和 2 年 11 月', '下塗  変性エポキシ', '上塗  ふっ素樹脂', '施工  みどり橋梁塗装']; bx, by=5.36*kx, .66*ky
    for i, s in enumerate(t): p.text((bx, by+i*.115*ky), s, font=f, fill=(238, 240, 236))
    return im.resize((1024, 144), Image.LANCZOS)
def gbot():
    c, kx, ky=steel(8, .65, 1024, 64, (.40, .445, .445)); H, W=c.shape[:2]; y=(np.arange(H)/ky)[:, None]; c*=(1-.18*np.clip(1-y/.2, 0, 1))[..., None]
    for x in np.arange(.66, 8, 1.333): i=int(x*kx); c[:, i:i+3]*=.86
    d=Image.new('L', (W, H), 0); q=ImageDraw.Draw(d); i0, i1=int(3.62*kx), int(4.38*kx); c[int(.04*ky):, i0:i1]*=1.08; c[int(.04*ky):, i1:i1+3]*=.6; c[int(.04*ky):, i0-2:i0]*=.7
    for gx in np.arange(.06, .74, .088):
        for gy in np.arange(.10, .65, .095): a, b=(3.62+gx)*kx, gy*ky; q.ellipse((a-.017*kx, b-.017*ky, a+.017*kx, b+.017*ky), fill=255)
    m=np.asarray(d, np.float32)/255; c*=(1-.35*np.clip(np.roll(np.roll(m, 2, 0), 2, 1)-m, 0, 1))[..., None]; c=mix(c, (.33, .20, .11), np.clip(nz(H, W, 5, 26)-1.75, 0, 1)*.55); c[-3:]*=.75
    return Image.fromarray((np.clip(c, 0, 1)*255).astype(np.uint8)).resize((1024, 64), Image.LANCZOS)
def under():                                                                                      # 床の裏：型枠のつぎ目、しみ、ひびの直し、炭素の布で補強した所
    f=Conc(8, 4, 333, 200, (.50, .49, .465), 1., 2., False, 0); c=f.c; n=nz(f.H, f.W, .22*f.ky, .22*f.kx); c[:]=mix(c, (.30, .28, .24), np.clip(n-.9, 0, 1)*.55); c[:]=mix(c, (.76, .75, .71), np.clip(nz(f.H, f.W, .05*f.ky, .16*f.kx)-1.9, 0, 1)*.35)
    for x in (1.0, 5.0): a, b=int(x*f.kx), int((x+.5)*f.kx); c[:, a:b]*=.80
    return f.out(333, 200)
def cap():                                                                                        # 梁の正面（真ん中〜右はし）
    f=Conc(7.3, 2., 333, 120, joint=1.0, panel=1.8, pcon=False, stain=2.2); f.ao(top=.42, d=.45); return f.out(333, 120)
def capb(): f=Conc(7.3, 2.6, 333, 80, (.53, .515, .485), 1.3, 1.8, False, .4); return f.out(333, 80)
def curb():                                                                                       # 根元：上は土と草のまじった砂利、下の 1/3 は縁石の横
    f=Conc(3.2, .66, 333, 66, (.62, .61, .585), 0, 1, False, 0); H=f.H; k=int(H*.62); c=f.c; n=nz(H, f.W, 3, 3); q=np.float32((.40, .37, .31))*(1+.12*n+.10*nz(H, f.W, .8, .8))[..., None]; q=mix(q, (.27, .33, .15), np.clip(nz(H, f.W, 7, 9)-.35, 0, 1)*1.2); c[:k]=q[:k]; c[k-2:k]*=.6
    for x in np.arange(.6, 3.2, .6): c[k:, int(x*f.kx):int(x*f.kx)+3]*=.6
    c[k:]*=(1-.45*np.linspace(0, 1, H-k)**2)[:, None, None]; return f.out(333, 66)
def fascia():                                                                                     # 道の外側：下 0.8m は床のはし、上 1.05m は壁高欄。水切りの黒いすじ
    f=Conc(8, 1.85, 1024, 150, (.64, .625, .59), 0, 2., False, 0); c=f.c; i=int(1.05*f.ky); c[i:i+3]*=.62; c[i+3:i+6]*=1.08; c[:4]*=1.10
    for x in (0., 4.): f.vline(c, x+.004, .022, .55)
    f.streak(46, .25, 1.6, .012, .06, (.22, .205, .18), .42); f.ao(bot=.18, db=.25); return f.out(1024, 150)
def signs():                                                                                      # 札：番号 10 枚（5×2）、貼紙禁止、高さの制限、雨どいの色、ゴムの支え
    im=Image.new('RGB', (333, 200), (150, 146, 138)); 
    for i in range(10): p=plate(f'高 {212+i}').resize((66, 34), Image.LANCZOS); im.paste(p, (i%5*66+1, i//5*36), p)
    p=noposter().resize((52, 110), Image.LANCZOS); im.paste(p, (2, 80), p); im.paste((150, 146, 138), (60, 76, 172, 188)); p=height().resize((108, 108), Image.LANCZOS); im.paste(p, (62, 78), p)
    q=np.zeros((120, 40, 3), np.float32); x=(np.arange(40)+.5)/40*2-1; l=.40+.42*np.sqrt(np.clip(1-(x+.25)**2/1.6, 0, 1)); q[:]=l[None, :, None]*np.float32((.93, .95, .94)); q*=(1+.04*nz(120, 40, 12, 1))[..., None]
    for y in (28, 88): q[y:y+7]*=.62
    im.paste(Image.fromarray((np.clip(q, 0, 1)*255).astype(np.uint8)), (180, 78)); im.paste((34, 34, 36), (226, 78, 268, 198)); im.paste((196, 198, 196), (274, 78, 333, 200)); return im
def main():
    a=Conc(3., 5.2, 384, 666, y0=0); a.foot(); a.ao(top=.30, d=.7); a.edge(); a.paste(zebra(384*S, 166*S, 3., 1.3), 0, .34, 3., 1.3); a.paste(noposter(), 1.70, 2.02, .30, .63); a.streak(7, .3, 1.4, .01, .03, (.24, .22, .19), .5)
    b=Conc(2.4, 5.2, 307, 666, y0=0); b.foot(); b.ao(top=.30, d=.7); b.edge()
    o=Image.new('RGB', (1024, 1024)); o.paste(a.out(384, 666), (0, 0)); o.paste(b.out(307, 666), (384, 0)); o.paste(under(), (691, 0)); o.paste(cap(), (691, 200)); o.paste(capb(), (691, 320)); o.paste(curb(), (691, 400)); o.paste(signs(), (691, 466)); o.paste(girder(), (0, 666)); o.paste(gbot(), (0, 810)); o.paste(fascia(), (0, 874)); return o
if __name__=='__main__':
    D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/x/hwy.webp'); main().save(D, quality=86, method=6); print(D, os.path.getsize(D)//1024, 'KB')

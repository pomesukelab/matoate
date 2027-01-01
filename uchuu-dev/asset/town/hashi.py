# 谷にかかる鉄の橋と、その両はしの道、トンネルの口の絵（part_m34.js が使う）。使い方: python3 hashi.py [出力先]（約 15 秒）→ uchuu/fp/nu/hashi.webp（1024×1024）
# 置き場所（左上から、画素）：
#   道の上 10.24×10.24m 0,0〜512,512（横が道の幅、縦は道にそって、くり返せる）　コンクリートの壁 6.4×6.4m 0,512〜512,1024
#   けたの横 8×1.5m 512,0〜1024,96　アーチの横 8×1.5m 96〜192　アーチの上下 8×0.9m 192〜240　細い鉄の棒 8×0.5m 240〜272　床の裏 8×3.75m 272〜512
#   トンネルの中の壁 8×4m 512,512〜1024,768　札と箱 512,768〜1024,1024
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from hwy import S, Conc, nz, mix, u, r, font, ctext, sign, steel, rust
RED=(.545, .215, .155)                                                                            # 色あせた朱色
def red(w, h, W, H, k=1.):
    c, kx, ky=steel(w, h, W, H, tuple(v*k for v in RED)); h_, w_=c.shape[:2]
    c[:]=mix(c, (.66, .36, .29), np.clip(nz(h_, w_, 16, 30)*.5+.1, 0, 1)*.42)                       # 日に焼けて、白っぽくなった所
    c[:]=mix(c, (.33, .13, .095), np.clip(nz(h_, w_, 10, 22)-.9, 0, 1)*.5)
    return c, kx, ky
def spots(c, n, kx, ky, w, h, a=1.):                                                              # 塗装がはがれて、さびが出た所
    H, W=c.shape[:2]; m=np.clip(nz(H, W, 2.2, 3.2)*.9+nz(H, W, 9, 13)*1.3-2.55, 0, 1); c[:]=mix(c, (.235, .125, .075), m*.95*a); e=np.clip(nz(H, W, .9, .9)*.5+.5, 0, 1); c[:]=mix(c, (.42, .22, .11), m*e*.55*a)
    for _ in range(n): rust(c, u(0, w), u(0, h*.8), u(.15, .9), u(.008, .05), u(.25, .7)*a, kx, ky)
def rivets(c, P, kx, ky, R=.020):                                                                  # びょう：左上が明るく、右下に影
    H, W=c.shape[:2]; d=Image.new('L', (W, H), 0); q=ImageDraw.Draw(d)
    for x, y in P:
        for o in (-W, 0, W): a, b=x*kx+o, y*ky; q.ellipse((a-R*kx, b-R*ky, a+R*kx, b+R*ky), fill=255)
    m=np.asarray(d, np.float32)/255; lo=np.clip(np.roll(np.roll(m, 2, 0), 2, 1)-m, 0, 1); hi=np.clip(m-np.roll(np.roll(m, 1, 0), 1, 1), 0, 1); c*=(1-.48*lo)[..., None]; c*=(1+.06*m+.42*hi)[..., None]
def lines(c, kx, ky):
    def v(x, t, k): i=int(x*kx); c[:, i:i+max(1, round(t*kx))]*=k
    def h(y, t, k): i=int(y*ky); c[i:i+max(1, round(t*ky))]*=k
    return v, h
def out(c, W, H): return Image.fromarray((np.clip(c, 0, 1)*255+.5).astype(np.uint8)).resize((W, H), Image.LANCZOS)
def girder():
    c, kx, ky=red(8, 1.5, 512, 96); H, W=c.shape[:2]; y=(np.arange(H)/ky)[:, None]; v, h=lines(c, kx, ky); c*=(1-.38*np.clip(1-y/.5, 0, 1)**1.4)[..., None]
    for x in np.arange(.5, 8, 1.): v(x-.03, .03, 1.16); v(x, .07, .66); v(x+.07, .05, .88)
    h(.10, .02, 1.14); h(.12, .03, .72); h(1.36, .02, .70); h(1.38, .12, 1.10)
    rivets(c, [(x, yy) for x in np.arange(.05, 8, .10) for yy in (.06, 1.44)]+[(x+.10, yy) for x in np.arange(.5, 8, 1.) for yy in np.arange(.2, 1.34, .11)], kx, ky); spots(c, 26, kx, ky, 8, 1.5)
    for _ in range(22): rust(c, u(0, 8), 1.34, .15, u(.02, .14), u(.3, .8), kx, ky)
    return out(c, 512, 96)
def rib():
    c, kx, ky=red(8, 1.5, 512, 96, 1.04); H, W=c.shape[:2]; y=(np.arange(H)/ky)[:, None]; v, h=lines(c, kx, ky); c*=(1-.30*np.clip((y-.9)/.6, 0, 1)**1.4)[..., None]
    h(.20, .02, .70); h(.18, .02, 1.14); h(1.28, .02, 1.14); h(1.30, .02, .70)
    for x in (0., 4.): i0, i1=int(x*kx), int((x+.72)*kx); c[:, i0:i1]*=1.05; c[:, i1:i1+4]*=.6; c[:, i0:i0+3]*=1.15                                       # つぎ目の板
    rivets(c, [(x, yy) for x in np.arange(.05, 8, .10) for yy in (.06, .14, 1.36, 1.44)]+[(x0+gx, yy) for x0 in (0., 4.) for gx in (.06, .16, .26, .46, .56, .66) for yy in np.arange(.28, 1.26, .10)], kx, ky); spots(c, 20, kx, ky, 8, 1.5); return out(c, 512, 96)
def flange():
    c, kx, ky=red(8, .9, 512, 48, .92); rivets(c, [(x, yy) for x in np.arange(.06, 8, .12) for yy in (.08, .82)], kx, ky, .022); spots(c, 14, kx, ky, 8, .9); H, W=c.shape[:2]; c[:]=mix(c, (.30, .27, .21), np.clip(nz(H, W, 6, 24)*.5+.1, 0, 1)*.30); return out(c, 512, 48)
def bar():
    c, kx, ky=red(8, .5, 512, 32, 1.05); H, W=c.shape[:2]; y=np.linspace(0, 1, H)[:, None]; c*=(1.16-.46*y)[..., None]; spots(c, 16, kx, ky, 8, .5, .8); return out(c, 512, 32)
def under():                                                                                      # 床の裏：ぬれたしみと、白い石灰のあと
    f=Conc(8, 3.75, 512, 240, (.47, .46, .43), 0, 2., False, 0); c=f.c; n=nz(f.H, f.W, .22*f.ky, .22*f.kx); c[:]=mix(c, (.25, .235, .20), np.clip(n-.5, 0, 1)*.62); c[:]=mix(c, (.72, .71, .67), np.clip(nz(f.H, f.W, .05*f.ky, .16*f.kx)-1.7, 0, 1)*.5)
    for x in np.arange(0, 8, 2.): a=int(x*f.kx); c[:, a:a+int(.30*f.kx)]=c[:, a:a+int(.30*f.kx)]*0+np.float32(RED)*.62; c[:, a+int(.30*f.kx):a+int(.52*f.kx)]*=.66
    return f.out(512, 240)
def road():                                                                                       # 道の上。古い舗装：細かい石、ひびの直し、はげた白い線、はしは土とこけ
    N=512*S; k=N/10.24; yy, xx=np.mgrid[0:N, 0:N]/k; c=np.ones((N, N, 3), np.float32)*np.float32((.300, .292, .285))
    c*=(1+.10*nz(N, N, 26, 26)+.055*nz(N, N, 7, 7)+.085*nz(N, N, .8, .8))[..., None]; s=nz(N, N, 1.0, 1.0); c[:]=mix(c, (.50, .49, .47), np.clip(s-1.9, 0, 1)*.8); c[:]=mix(c, (.12, .12, .12), np.clip(-s-1.9, 0, 1)*.7)
    for l in (3.32, 6.92):                                                                         # 車の通ったあと
        for w in (-.85, .85): c*=(1-.15*np.exp(-((xx-l-w)/.33)**2))[..., None]
        c*=(1-.10*np.exp(-((xx-l)/.30)**2)*(.6+.4*np.clip(nz(N, N, 40, 6), -1, 1)))[..., None]
    im=Image.new('L', (N, N), 0); d=ImageDraw.Draw(im)                                             # ひび：黒い直し
    for _ in range(10):
        x, y=u(1, 9.2)*k, u(0, 10.24)*k; a=u(0, 6.28); P=[(x, y)]
        for _ in range(int(u(10, 34))): a+=u(-.55, .55); x+=np.cos(a)*.17*k; y+=np.sin(a)*.17*k; P.append((x, y))
        for o in (-N, 0, N): d.line([(p, q+o) for p, q in P], fill=255, width=int(u(2, 5)))
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(.9)), np.float32)/255; c[:]=mix(c, (.085, .085, .09), m*.72)
    for x0, y0, w, h in ((1.9, 2.1, 1.7, 2.6), (6.0, 6.6, 2.2, 1.5), (5.3, .6, 1.1, 1.2)):                 # 四角く直した所
        e=.05; q=np.clip((xx-x0)/e, 0, 1)*np.clip((x0+w-xx)/e, 0, 1)*np.clip((yy-y0)/e, 0, 1)*np.clip((y0+h-yy)/e, 0, 1); c*=(1-.20*q)[..., None]; g=q*(1-np.clip((xx-x0)/.06-1, 0, 1)*np.clip((x0+w-xx)/.06-1, 0, 1)*np.clip((yy-y0)/.06-1, 0, 1)*np.clip((y0+h-yy)/.06-1, 0, 1)); c*=(1-.45*g)[..., None]
    wear=np.clip(1.15+.62*nz(N, N, 5, 5)+.5*nz(N, N, 1.1, 1.1), 0, 1)
    for x, a in ((1.40, 1), (8.84, 1)): c[:]=mix(c, (.80, .79, .75), np.clip((.075-np.abs(xx-x))*k*.7, 0, 1)*wear*.80)
    c[:]=mix(c, (.80, .62, .22), np.clip((.075-np.abs(xx-5.12))*k*.7, 0, 1)*wear*.74)
    b=np.minimum(xx, 10.24-xx); n=nz(N, N, 9, 9); q=np.clip(1-(b-.02)/(.55+.34*n), 0, 1); c[:]=mix(c, np.float32((.30, .265, .205)), q*.9); c[:]=mix(c, (.20, .25, .11), np.clip(q*1.5-.5, 0, 1)*np.clip(nz(N, N, 5, 8)*.9+.25, 0, 1)*.85)
    for _ in range(150):                                                                          # 落ち葉
        x, y=(u(0, 1.3) if u(0, 1)<.7 else u(1.3, 5.1)), u(0, 10.24); x=x if u(0, 1)<.5 else 10.24-x; i, j=int(x*k), int(y*k); a, b_=int(u(2, 5)), int(u(2, 4)); c[j:j+b_, i:i+a]=c[j:j+b_, i:i+a]*.3+np.float32((u(.34, .55), u(.24, .36), u(.09, .15)))*.7
    return out(c, 512, 512)
def wall():
    a=Conc(6.4, 6.4, 512, 512, (.53, .515, .475), 1.8, 1.8, True, 1.5); a.foot(1.0, .6); a.ao(top=.16, d=.5); a.streak(40, .8, 4.5, .02, .12, (.19, .18, .155), .42); a.c[:]=mix(a.c, (.25, .30, .15), np.clip(nz(a.H, a.W, .5*a.ky, .16*a.kx)-.9, 0, 1)*.55); return a.out(512, 512)
def lining():                                                                                     # トンネルの中：すすけた壁、はしからはしまでの電線の棚、ひびの直し
    a=Conc(8, 4, 512, 256, (.40, .385, .35), 0, 4., False, 1.4); c=a.c; y=(np.arange(a.H)/a.ky)[:, None]; c*=(.50+.50*np.clip(y/3.0, 0, 1)**.8)[..., None]; a.streak(26, .6, 3.2, .02, .10, (.13, .12, .105), .6); a.streak(8, .5, 2., .01, .05, (.60, .59, .55), .35)
    for x in (2., 6.): a.vline(c, x, .03, .5)
    i=int(1.15*a.ky); c[i:i+int(.05*a.ky)]*=.45; c[i+int(.05*a.ky):i+int(.12*a.ky)]=np.float32((.10, .10, .10)); return a.out(512, 256)
def signs():
    im=Image.new('RGB', (512, 256), (92, 86, 78))
    def bronze(t, w, h):
        def dr(d, W, H): d.rectangle((6, 6, W-7, H-7), outline=(196, 178, 128), width=5); ctext(d, W/2, H/2, t, font(int(H*.52)), (214, 198, 150))
        return sign(w, h, (58, 50, 38, 255), dr, 2).resize((w, h), Image.LANCZOS)
    im.paste(bronze('かわたれ橋', 200, 52), (2, 2)); im.paste(bronze('かわたれ隧道', 240, 52), (206, 2))
    def lim(d, W, H): d.ellipse((4, 4, W-5, H-5), fill=(244, 243, 238), outline=(196, 26, 30), width=int(W*.11)); ctext(d, W/2, H*.5, '20t', font(int(W*.36)), (20, 32, 92))
    p=sign(92, 92, (0, 0, 0, 0), lim).resize((92, 92), Image.LANCZOS); im.paste(p, (2, 60), p)
    def ped(d, W, H): d.rectangle((5, 5, W-6, H-6), outline=(40, 44, 50), width=4); ctext(d, W/2, H*.30, '爆破準備中', font(int(H*.26)), (190, 30, 26)); ctext(d, W/2, H*.68, '許可なく触れるな', font(int(H*.17)), (30, 32, 38))
    im.paste(sign(170, 92, (236, 232, 218, 255), ped, 3).resize((170, 92), Image.LANCZOS).convert('RGB'), (98, 60))
    a=np.zeros((92, 236, 3), np.float32); a[:]=(.30, .315, .225); a*=(1+.10*nz(92, 236, 3, 3)+.05*nz(92, 236, .8, .8))[..., None]                       # 爆薬の包み（くすんだ緑の布に、黒いテープ）
    for x in (36, 112, 190): a[:, x:x+16]=np.float32((.07, .07, .075))*(1+.2*nz(92, 16, 2, 2))[..., None]
    for y in (30, 62): a[y:y+2]*=.6
    im.paste(Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)), (272, 60))
    yy, xx=np.mgrid[0:98, 0:508]; t=((xx+yy)/34)%1; z=np.where((t<.5)[..., None], np.float32((.90, .64, .07)), np.float32((.08, .08, .085)))*(1+.05*nz(98, 508, 3, 3))[..., None]; im.paste(Image.fromarray((np.clip(z, 0, 1)*255).astype(np.uint8)), (2, 156)); return im
def main():
    o=Image.new('RGB', (1024, 1024)); o.paste(road(), (0, 0)); o.paste(wall(), (0, 512)); o.paste(girder(), (512, 0)); o.paste(rib(), (512, 96)); o.paste(flange(), (512, 192)); o.paste(bar(), (512, 240)); o.paste(under(), (512, 272)); o.paste(lining(), (512, 512)); o.paste(signs(), (512, 768)); return o
if __name__=='__main__':
    D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/nu/hashi.webp'); main().save(D, quality=84, method=6); print(D, os.path.getsize(D)//1024, 'KB')

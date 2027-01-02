# 北の門の絵（part_m37.js が使う）。使い方: python3 mon.py [出力先]（約 10 秒）→ uchuu/fp/nu/mon.webp（1024×1024）
# 置き場所（左上から、画素。64 画素で 1m）：
#   扉 8×6.75m が 2 枚：左 0,0〜512,432（「避難路」）　右 512,0〜1024,432（「北 7」）
#   けた 8×1m 0,432〜512,496　細い鉄 8×0.5m 512,432〜1024,464　手すり（黄） 8×0.5m 512,464〜1024,496
#   通路の床（あみ目の鉄板） 8×2m 0,496〜512,624　しま鋼板 8×2m 512,496〜1024,624
#   コンクリート 6.25×6.25m 0,624〜400,1024　札 400,624〜1024,1024
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from hwy import S, Conc, nz, mix, u, r, font, ctext, sign, steel, rust
from hashi import rivets, lines, out
GR=(.285, .315, .300)                                                                              # くすんだ緑ねずみ
def paint(w, h, W, H, k=1., base=GR):
    c, kx, ky=steel(w, h, W, H, tuple(v*k for v in base)); h_, w_=c.shape[:2]
    c[:]=mix(c, (.42, .44, .42), np.clip(nz(h_, w_, 18, 34)*.5+.05, 0, 1)*.34); c[:]=mix(c, (.15, .165, .155), np.clip(nz(h_, w_, 9, 26)-.8, 0, 1)*.5); return c, kx, ky
def chips(c, n, kx, ky, w, h, a=1.):                                                               # はがれた塗装と、さび
    H, W=c.shape[:2]; m=np.clip(nz(H, W, 2.0, 3.0)*.9+nz(H, W, 9, 13)*1.3-2.7, 0, 1); c[:]=mix(c, (.235, .135, .08), m*.9*a)
    for _ in range(n): rust(c, u(0, w), u(0, h*.85), u(.2, 1.3), u(.008, .05), u(.2, .6)*a, kx, ky)
def stencil(c, t, x, y, z, col, kx, ky, a=.86):                                                    # 型ぬきの字（ところどころ、かすれる）
    H, W=c.shape[:2]; im=Image.new('L', (W, H), 0); d=ImageDraw.Draw(im); ctext(d, x*kx, y*ky, t, font(int(z*ky)), 255); m=np.asarray(im, np.float32)/255
    for g in (.33, .67): i=int((y+(g-.5)*z*.9)*ky); m[i:i+max(2, int(z*.022*ky))]*=.0
    m*=np.clip(1.25+.7*nz(H, W, 1.1, 1.1)+.4*nz(H, W, 7, 9), 0, 1); c[:]=mix(c, col, m*a)
def leaf(k):
    w, h=8, 6.75; c, kx, ky=paint(w, h, 512, 432); H, W=c.shape[:2]; v, hl=lines(c, kx, ky); yy, xx=np.mgrid[0:H, 0:W]; X=xx/kx; Y=yy/ky
    for y in np.arange(0, 6.75, 1.125):                                                             # 横の板のつぎ目と、山形の補強
        hl(max(0, y-.02), .02, 1.2); hl(y, .045, .48); hl(y+.045, .03, 1.10)
        b=y+.56; q=np.clip(1-np.abs(Y-b)/.13, 0, 1); c*=(1+.22*np.clip((b-Y)/.13, -1, 1)*(q>0)*np.minimum(1, q*3))[..., None]; c*=(1-.34*np.exp(-((Y-b-.17)/.05)**2))[..., None]
    for x in np.arange(0, 8, 2.): v(x, .05, .52); v(x+.05, .03, 1.16)
    rivets(c, [(x, y+o) for x in np.arange(.14, 8, .25) for y in np.arange(0, 6.75, 1.125) for o in (.10, 1.03)], kx, ky, .022)
    WH=(.74, .735, .69)
    if k==0: stencil(c, '避難路', 3.9, 2.25, 1.55, WH, kx, ky); stencil(c, '北口  NORTH GATE', 3.9, 3.95, .62, WH, kx, ky, .8)
    else: stencil(c, '7', 2.5, 2.6, 2.7, WH, kx, ky); stencil(c, '第 7 市街地', 5.5, 1.9, .55, WH, kx, ky, .8); stencil(c, '門扉ニ触レルナ', 5.5, 2.75, .42, (.72, .30, .20), kx, ky, .8)
    z=np.clip((Y-5.72)/.02, 0, 1)*np.clip((6.42-Y)/.02, 0, 1); s=np.where(((X+Y)/.52)%1<.5, 1., 0.)[..., None]; col=np.float32((.80, .57, .08))*s+np.float32((.07, .07, .075))*(1-s); wr=np.clip(1.15+.55*nz(H, W, 4, 5)+.4*nz(H, W, 1, 1), 0, 1); c[:]=c*(1-(z*wr*.88)[..., None])+col*(z*wr*.88)[..., None]
    c*=(1-.44*np.clip((Y-5.9)/.85, 0, 1)**1.5)[..., None]; c[:]=mix(c, (.27, .235, .18), np.clip((Y-5.6)/1.1, 0, 1)*np.clip(nz(H, W, 10, 22)*.5+.55, 0, 1)*.55)                       # 下は、はねた泥
    chips(c, 34, kx, ky, w, h)
    for _ in range(26):                                                                            # 引っかききず
        x, y, a, L=u(0, 8), u(1.2, 6.3), u(-.5, .5), u(.15, .9); im=Image.new('L', (W, H), 0); ImageDraw.Draw(im).line([(x*kx, y*ky), ((x+np.cos(a)*L)*kx, (y+np.sin(a)*L)*ky)], fill=255, width=int(u(1, 3))); c[:]=mix(c, (.55, .55, .52), np.asarray(im, np.float32)/255*.5)
    return out(c, 512, 432)
def web():
    c, kx, ky=paint(8, 1, 512, 64, .95); H, W=c.shape[:2]; v, h=lines(c, kx, ky); Y=(np.arange(H)/ky)[:, None]; c*=(1-.34*np.clip(1-Y/.4, 0, 1)**1.4)[..., None]
    for x in np.arange(.5, 8, 1.): v(x-.03, .03, 1.16); v(x, .06, .64)
    h(.09, .02, 1.14); h(.11, .03, .72); h(.88, .02, .70); h(.90, .10, 1.10); rivets(c, [(x, y) for x in np.arange(.06, 8, .125) for y in (.05, .95)], kx, ky); chips(c, 18, kx, ky, 8, 1); return out(c, 512, 64)
def bar(y=0):
    c, kx, ky=paint(8, .5, 512, 32, 1.05, (.62, .47, .10) if y else GR); H, W=c.shape[:2]; c*=(1.18-.5*np.linspace(0, 1, H)[:, None])[..., None]; chips(c, 12, kx, ky, 8, .5, .8); return out(c, 512, 32)
def grate():                                                                                      # あみ目の床：下が暗くすけて見える
    w, h=8, 2; kx=ky=64*S; H, W=128*S, 512*S; yy, xx=np.mgrid[0:H, 0:W]; c=np.ones((H, W, 3), np.float32)*np.float32((.035, .038, .040)); a=(xx%(ky*.125)<ky*.028)|(yy%(ky*.0625)<ky*.020); g=np.float32((.33, .35, .345))*(1+.16*nz(H, W, 12, 20)+.1*nz(H, W, .8, .8))[..., None]; c=np.where(a[..., None], g, c)
    for x in (0, 2, 4, 6): i=int(x*kx); c[:, i:i+int(.06*kx)]=np.float32((.25, .27, .265))
    wr=np.exp(-((yy/ky-1)/.5)**2); c*=(1+.30*wr)[..., None]; c[:]=mix(c, (.26, .16, .10), np.clip(nz(H, W, 5, 8)-1.3, 0, 1)*.6*(c.mean(2)>.1)); return out(c, 512, 128)
def check():                                                                                      # しま鋼板（階段の段と踊り場）
    w, h=8, 2; c, kx, ky=paint(8, 2, 512, 128, 1.1, (.34, .35, .345)); H, W=c.shape[:2]; yy, xx=np.mgrid[0:H, 0:W]; p=.085; i=np.floor(xx/kx/p).astype(int); j=np.floor(yy/ky/p).astype(int); fx=xx/kx/p-i-.5; fy=yy/ky/p-j-.5; s=np.where((i+j)%2==0, 1, -1); a=(fx+s*fy)*.707; b=(fx-s*fy)*.707; m=np.clip(1-(np.abs(a)/.44)**4-(np.abs(b)/.13)**2, 0, 1)
    c*=(1+.55*np.clip(m*2, 0, 1)*np.clip(.5-fy*1.4, -.3, 1))[..., None]; c*=(1+.22*np.exp(-((yy/ky-1)/.45)**2))[..., None]; c[:]=mix(c, (.22, .19, .145), np.clip(nz(H, W, 8, 12)*.6+.1, 0, 1)*.4); chips(c, 8, kx, ky, 8, 2, .7); return out(c, 512, 128)
def wall():
    a=Conc(6.25, 6.25, 400, 400, (.50, .49, .46), 1.6, 1.6, True, 1.2); a.foot(.9, .55); a.ao(top=.14, d=.4); a.streak(30, .6, 3.5, .02, .11, (.19, .18, .16), .42); return a.out(400, 400)
def signs():
    im=Image.new('RGB', (624, 400), (38, 42, 41))
    def big(d, W, H):
        d.rectangle((8, 8, W-9, H-9), outline=(232, 238, 230), width=6); d.text((34, H*.14), '避難路', font=font(int(H*.60)), fill=(240, 244, 238)); ctext(d, W*.53, H*.36, '北口', font(int(H*.44)), (240, 244, 238)); ctext(d, W*.53, H*.74, 'NORTH EXIT', font(int(H*.17)), (220, 230, 220))
        x=W*.80; y=H*.5; d.polygon([(x-58, y+22), (x+22, y+22), (x+22, y+60), (x+112, y), (x+22, y-60), (x+22, y-22), (x-58, y-22)], fill=(240, 244, 238))
    im.paste(sign(620, 96, (12, 92, 56, 255), big, 4).resize((620, 96), Image.LANCZOS).convert('RGB'), (2, 2))
    yy, xx=np.mgrid[0:44, 0:620]; t=((xx+yy)/30)%1; z=np.where((t<.5)[..., None], np.float32((.86, .61, .08)), np.float32((.08, .08, .085)))*(1+.06*nz(44, 620, 3, 3))[..., None]; im.paste(Image.fromarray((np.clip(z, 0, 1)*255).astype(np.uint8)), (2, 102))
    def note(t, sub, col, big_=.20):
        def dr(d, W, H):
            d.rectangle((6, 6, W-7, H-7), outline=(60, 62, 62), width=3); n=len(t)
            for i, q in enumerate(t): ctext(d, W/2, H*(.17+i*.62/max(1, n-.0)+.06), q, font(int(min(W/(len(q)+.6), H*big_))), col)
            ctext(d, W/2, H*.90, sub, font(int(H*.065)), (60, 62, 64))
        return sign(150, 200, (226, 223, 208, 255), dr, 3).resize((150, 200), Image.LANCZOS).convert('RGB')
    im.paste(note(['午前零時', '閉門'], '第 7 市街地 守備隊', (176, 26, 22), .24), (2, 150)); im.paste(note(['走らない', '押さない', '声を出さない'], '灯りは足もとだけに', (26, 34, 44), .18), (156, 150)); im.paste(note(['家族の名前を', 'ここに'], '伝言板', (26, 60, 44), .16), (310, 150))
    def bl(d, W, H):                                                                               # 伝言のはり紙
        for _ in range(26):
            x, y, w, h=u(0, W*.86), u(0, H*.84), u(W*.12, W*.22), u(H*.10, H*.19); g=int(u(196, 240)); d.rectangle((x, y, x+w, y+h), fill=(g, g-3, int(g*.90)), outline=(120, 118, 108))
            for k in range(int(u(2, 5))): yy_=y+h*(.2+k*.18); d.line((x+w*.1, yy_, x+w*u(.5, .9), yy_), fill=(70, 72, 80), width=3)
    im.paste(sign(158, 200, (92, 74, 52, 255), bl, 2).resize((158, 200), Image.LANCZOS).convert('RGB'), (464, 150))
    a=np.zeros((44, 620, 3), np.float32); a[:]=(.155, .165, .12); a*=(1+.10*nz(44, 620, 3, 3))[..., None]                                       # 弾の箱：くすんだ緑の鉄、黄色い字
    im.paste(Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)), (2, 354)); d=ImageDraw.Draw(im)
    for x in range(8, 620, 124): d.text((x+6, 360), '弾 5.56', font=font(26), fill=(196, 160, 48))
    return im
def main():
    o=Image.new('RGB', (1024, 1024)); o.paste(leaf(0), (0, 0)); o.paste(leaf(1), (512, 0)); o.paste(web(), (0, 432)); o.paste(bar(), (512, 432)); o.paste(bar(1), (512, 464)); o.paste(grate(), (0, 496)); o.paste(check(), (512, 496)); o.paste(wall(), (0, 624)); o.paste(signs(), (400, 624)); return o
if __name__=='__main__':
    D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/nu/mon.webp'); main().save(D, quality=84, method=6); print(D, os.path.getsize(D)//1024, 'KB')

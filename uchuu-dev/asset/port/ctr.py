# 港のコンテナの絵（part_port.js が使う）。使い方: python3 ctr.py → uchuu/fp/x/ctr.webp（1024×2048。上半分が色、下半分が「コンテナの色で染める割合」）
# 上から 4 段が横の面（12.2m×2.59m、会社のちがう 4 種類）、5 段目が とびら 3 種類・前の面・屋根。右はしの帯は、角の金具と枠の無地
# 会社の名前と記号は全部作り物。波板のでこぼこの光は、ゲームの中で計算する。ここでは、みぞの奥の暗さだけを描く
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, gaussian_filter1d
S=3; PX=78.8; H=204; W=961; P=.278              # 細かく描いて縮める倍率、1m の画素、横の面の大きさ、波板の 1 山（m）
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FC='/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'
def font(m, f=FB): return ImageFont.truetype(f if os.path.exists(f) else FB, max(4, int(round(m*PX*S))))
def noise(r, h, w, sy, sx): n=gaussian_filter(r.standard_normal((h, w)).astype(np.float32), (sy, sx), mode='wrap'); return n/(n.std()+1e-9)
def corr(x):                                     # 波板のみぞ：外側の平ら 1.0、斜面、奥の平ら 0。t は 0〜1 の位置
    t=(x/P)%1; return np.interp(t, [0, .25, .5, .75, 1], [1, 1, 0, 0, 1])
class Sheet:
    """1 枚の面。c 色（0〜1、sRGB）、m 染める割合。長さは m、y は下から"""
    def __init__(s, w, h, seed):
        s.w, s.h=int(round(w*S)), int(round(h*S)); s.r=np.random.default_rng(seed); s.c=np.full((s.h, s.w, 3), .86, np.float32); s.m=np.ones((s.h, s.w), np.float32)
        s.x=(np.arange(s.w)+.5)/S/PX; s.y=((s.h-np.arange(s.h)-.5)/S/PX)[:, None]; s.W=w/PX; s.H=h/PX
    def box(s, x0, y0, x1, y1): return slice(max(0, int(round(s.h-y1*PX*S))), max(0, int(round(s.h-y0*PX*S)))), slice(max(0, int(round(x0*PX*S))), max(0, int(round(x1*PX*S))))
    def fill(s, x0, y0, x1, y1, c, m=0., a=1.):
        q=s.box(x0, y0, x1, y1); s.c[q]=s.c[q]*(1-a)+np.float32(c)*a; s.m[q]=s.m[q]*(1-a)+m*a
    def mul(s, x0, y0, x1, y1, k): s.c[s.box(x0, y0, x1, y1)]*=k
    def paint(s, img, c, m=0., k=1.):             # PIL の白黒の絵を、色 c で重ねる
        a=(np.asarray(img, np.float32)/255*k)[..., None]; s.c=s.c*(1-a)+np.float32(c)*a; s.m=s.m*(1-a[..., 0])+m*a[..., 0]
    def canvas(s): i=Image.new('L', (s.w, s.h), 0); return i, ImageDraw.Draw(i)
    def text(s, d, x, y, t, m, f=FB, fill=255, sx=1.):  # x 左、y 文字の下、m 文字の高さ
        ft=font(m/.73, f); b=d.textbbox((0, 0), t, font=ft); im=Image.new('L', (b[2]-b[0]+4, b[3]-b[1]+4), 0); ImageDraw.Draw(im).text((2-b[0], 2-b[1]), t, font=ft, fill=fill)
        if sx!=1: im=im.resize((int(im.width*sx), im.height), Image.LANCZOS)
        d._image.paste(im, (int(x*PX*S), int(s.h-y*PX*S-im.height)), im); return im.width/PX/S
    def rust(s, a, c=(.40, .23, .13)): a=np.clip(a, 0, 1)[..., None]; s.c=s.c*(1-a)+np.float32(c)*(.75+.35*s.c)*a; s.m*=1-.92*a[..., 0]
    def wear(s, top=.11, bot=.17, k=1.):          # よごれ：むら、上から流れる黒ずみ、下のふちと枠のさび、こすれ
        r=s.r; h, w=s.h, s.w; n1=noise(r, h, w, 40, 60); n2=noise(r, h, w, 5, 5); n3=noise(r, h, w, 1.6, 1.6)
        s.c*=(1+.030*n1+.016*n2+.012*n3)[..., None]
        st=gaussian_filter1d(r.standard_normal(w).astype(np.float32), 5); st/=st.std(); st2=gaussian_filter1d(r.standard_normal(w).astype(np.float32), 1.7); st2/=st2.std()
        dy=np.clip((s.H-top-s.y)/s.H, 0, 1); run=np.clip(st*.6+st2*.6-.35, 0, 2)*np.exp(-dy*2.6)*(dy>0); s.c*=(1-.20*k*np.clip(run, 0, 1.4))[..., None]
        s.c*=(1-.16*k*np.exp(-np.clip(s.y-bot, 0, 9)/.22)*(.7+.3*n1.clip(-1, 1)))[..., None]                       # 地面からのはね
        e=np.exp(-np.abs(s.y-bot*.55)/.055)+.45*np.exp(-np.abs(s.H-top-s.y)/.030); s.rust(np.clip((n2*.55+n3*.45+e*1.15-1.55)*1.3, 0, 1)*.80*k)
        for _ in range(int(12*s.W/12.2*k)+2):                                                                          # さびが流れたあと
            x=r.uniform(.05, s.W-.05); y=r.uniform(s.H*.35, s.H-.05); l=r.uniform(.25, 1.1); u=r.uniform(.007, .020); g=np.exp(-((s.x-x-.012*np.sin(s.y*9+x))/u)**2)*np.clip(1-(y-s.y)/l, 0, 1)**1.6*(s.y<y); s.rust(g*r.uniform(.25, .60)*k)
            s.rust(np.exp(-(((s.x-x)/(u*2.2))**2+((s.y-y)/(u*2.0))**2))*r.uniform(.2, .7)*k)
        for _ in range(int(9*s.W/12.2*k)+1):                                                                           # こすれ
            x=r.uniform(0, s.W); y=r.uniform(.15, s.H*.8); l=r.uniform(.3, 1.8); g=np.exp(-((s.y-y-(s.x-x)*r.uniform(-.06, .06))/r.uniform(.004, .012))**2)*((s.x>x)&(s.x<x+l))*np.clip(.6+.5*noise(r, 1, w, 1, 9)[0], 0, 1)
            s.c=s.c*(1-.5*g[..., None])+np.float32(.62)*g[..., None]*.5; s.rust(g*.35)
    def dent(s, n, k=.10):                        # へこみ：明るい側と暗い側
        for _ in range(n):
            x=s.r.uniform(.4, s.W-.4); y=s.r.uniform(.4, s.H-.4); u=s.r.uniform(.12, .40); v=s.r.uniform(.10, .30); X=(s.x-x)/u; Y=(s.y-y)/v; g=np.exp(-(X*X+Y*Y)); s.c*=(1+k*s.r.uniform(.5, 1.2)*(-Y*1.2+X*.4)*g*1.6)[..., None]
    def out(s):
        c=np.clip(s.c, 0, 1); c=c.reshape(s.h//S, S, s.w//S, S, 3).mean((1, 3)); m=np.clip(s.m, 0, 1).reshape(s.h//S, S, s.w//S, S).mean((1, 3)); return c, m
WHT=(.93, .93, .90); DK=(.10, .10, .11)
def code(r, own): return f"{own} {r.integers(100000, 999999)} {r.integers(0, 9)}"
def casting(s, x, y):                             # 角の金具：長い穴
    s.fill(x, y, x+.178, y+.118, (.60, .59, .57), .55); i, d=s.canvas(); X=lambda v: v*PX*S; d.ellipse((X(x+.052), s.h-X(y+.088), X(x+.126), s.h-X(y+.034)), fill=255); s.paint(i, (.03, .03, .035)); s.mul(x, y, x+.178, y+.010, .6)
def corrugate(s, x0, x1, y0, y1):
    q=s.box(x0, y0, x1, y1); a=corr(s.x[q[1]]-x0); ed=np.exp(-((((s.x[q[1]]-x0)/P)%1-.01)/.018)**2)+np.exp(-((((s.x[q[1]]-x0)/P)%1-.245)/.018)**2)
    s.c[q]*=((.74+.26*a)*(1+.05*ed))[None, :, None]; s.c[q]*=(1-.30*np.exp(-np.clip(y1-s.y[q[0]], 0, 9)/.05))[..., None]; s.c[q]*=(1-.18*np.exp(-np.clip(s.y[q[0]]-y0, 0, 9)/.03))[..., None]
def side(seed, own, logo):
    s=Sheet(W, H, seed); r=s.r; corrugate(s, .16, s.W-.16, .17, s.H-.11); s.mul(.150, .17, .163, s.H-.11, .55); s.mul(s.W-.163, .17, s.W-.150, s.H-.11, .55)
    q=s.box(.16, .17, s.W-.16, s.H-.11); g=np.ones_like(s.c[..., 0]); g[q]=(.80+.20*corr(s.x[q[1]]-.16))[None]          # 文字も、波板のみぞで少し暗くなる
    for _ in range(r.integers(1, 4)):                                                                                     # ぬり直したあと
        x=r.uniform(.3, s.W-1.6); y=r.uniform(.2, 1.3); u=r.uniform(.3, 1.2); v=r.uniform(.4, 1.0); k=r.uniform(.86, 1.10); s.mul(x, y, x+u, y+v, k)
    i, d=s.canvas(); logo(s, d); a=np.asarray(i, np.float32)/255; wr=np.clip(.90+.10*noise(r, s.h, s.w, 3, 3)-.55*np.clip(noise(r, s.h, s.w, 2.2, 9)-1.9, 0, 1), 0, 1); i=Image.fromarray((a*wr*255).astype(np.uint8)); s.paint(i, WHT); s.c*=np.where(a[..., None]>.3, g[..., None], 1)
    i, d=s.canvas(); t=code(r, own); s.text(d, s.W-1.62, s.H-.36, t, .098, FC); s.text(d, s.W-.72, s.H-.53, '45G1', .098, FC); s.text(d, .24, .24, 'MAX. GROSS 30,480 KG', .034, FC); s.paint(i, WHT, 0, .92)
    for x in (.18, s.W-.18-.36):                                                                                          # 背の高い箱の、黄と黒の印
        q=s.box(x, s.H-.085, x+.36, s.H-.030); z=((s.x[q[1]]+s.y[q[0]])/.045)%1<.5; s.c[q]=np.where(z[..., None], np.float32((.88, .70, .10)), np.float32(DK)); s.m[q]=0
    s.dent(r.integers(3, 7)); s.wear()
    for x in (0, s.W-.178):
        for y in (0, s.H-.118): casting(s, x, y)
    return s.out()
def door(seed, own):
    s=Sheet(192, H, seed); r=s.r; w=s.W; X=lambda v: v*PX*S; Yp=lambda y: s.h-y*PX*S
    s.mul(0, 0, w, .15, .92); s.mul(.11, .15, w-.11, s.H-.11, .95)
    for x0, x1 in ((.12, w/2-.012), (w/2+.012, w-.12)):                                                                  # とびら 2 枚。浅い みぞ 3 本ずつ
        u=(x1-x0)
        for k in range(3): a=x0+u*(.10+.30*k); s.mul(a, .27, a+u*.20, s.H-.23, .86); s.mul(a, .27, a+.012, s.H-.23, .80); s.mul(a+u*.20-.012, .27, a+u*.20, s.H-.23, 1.10)
        for a, b, c, d_ in ((x0-.010, .16, x0+.006, s.H-.12), (x1-.006, .16, x1+.010, s.H-.12), (x0, .155, x1, .172), (x0, s.H-.127, x1, s.H-.11)): s.fill(a, b, c, d_, (.05, .05, .055), 0)  # ゴムのふち
    i, d=s.canvas(); t=code(r, own).split(' '); s.text(d, w/2+.15, s.H-.31, t[0]+' '+t[1], .085, FC); s.text(d, w/2+.52, s.H-.44, t[2]+'  45G1', .070, FC)
    for k, (a, b) in enumerate((('MAX.GROSS', '30,480 KG'), ('', '67,200 LB'), ('TARE', '3,880 KG'), ('', '8,550 LB'), ('NET', '26,600 KG'), ('', '58,650 LB'), ('CU.CAP.', '76.4 CU.M'))): s.text(d, w/2+.28, s.H-.66-k*.062, a, .036, FC); s.text(d, w/2+.62, s.H-.66-k*.062, b, .036, FC)
    s.paint(i, WHT, 0, .92)
    s.fill(.30, .62, .50, .80, (.62, .62, .60), .1); s.mul(.30, .62, .50, .635, .6)                                         # 銘板
    if seed%2: s.fill(.72, .58, .86, .72, (.80, .62, .12), 0); s.fill(.20, 1.62, .36, 1.78, (.75, .16, .12), 0)
    for y in (.32, .98, 1.62, 2.26):                                                                                       # ちょうつがい
        for x in (.045, w-.185): s.fill(x, y-.055, x+.14, y+.055, (.70, .69, .66), .75); s.mul(x, y-.055, x+.14, y-.035, .5); s.mul(x+.06, y-.05, x+.075, y+.05, .45)
    s.dent(2, .06); s.wear(.11, .15, .9)
    for x in (.46, .93, w-.93, w-.46):                                                                                     # かんぬきの棒、受け、取っ手
        s.mul(x+.018, .15, x+.045, s.H-.11, .55); s.fill(x-.018, .10, x+.018, s.H-.06, (.72, .72, .70), .25); s.mul(x-.018, .10, x-.010, s.H-.06, 1.22); s.mul(x+.009, .10, x+.018, s.H-.06, .62)
        for y in (.13, .42, 1.36, 2.02, s.H-.13): s.fill(x-.048, y-.032, x+.048, y+.032, (.60, .60, .58), .5); s.mul(x-.048, y-.032, x+.048, y-.020, .45); s.mul(x-.048, y+.022, x+.048, y+.032, 1.18)
    for x in (.46, w-.93): s.fill(x, 1.10, x+.40, 1.135, (.70, .70, .68), .2); s.mul(x, 1.085, x+.40, 1.10, .45); s.fill(x+.34, 1.05, x+.42, 1.18, (.52, .52, .50), .3)
    for x in (.93, w-.46): s.fill(x-.40, .98, x, 1.015, (.70, .70, .68), .2); s.mul(x-.40, .965, x, .98, .45); s.fill(x-.42, .93, x-.34, 1.06, (.52, .52, .50), .3)
    for x in (0, s.W-.178):
        for y in (0, s.H-.118): casting(s, x, y)
    return s.out()
def front(seed, own):
    s=Sheet(192, H, seed); corrugate(s, .16, s.W-.16, .17, s.H-.11); i, d=s.canvas(); s.text(d, s.W-1.55, s.H-.36, code(s.r, own), .092, FC); s.paint(i, WHT, 0, .9); s.dent(3); s.wear()
    for x in (0, s.W-.178):
        for y in (0, s.H-.118): casting(s, x, y)
    return s.out()
def roof(seed):
    s=Sheet(192, H, seed); r=s.r; s.c*=.90; n=noise(r, s.h, s.w, 30, 8); s.c*=(1+.05*n)[..., None]; s.c*=(1-.10*np.clip(noise(r, s.h, s.w, 14, 14)-.6, 0, 1.5))[..., None]
    s.rust(np.clip((noise(r, s.h, s.w, 9, 4)*.6+noise(r, s.h, s.w, 2, 2)*.4-1.35)*1.4, 0, 1)*.75); s.mul(0, 0, s.W, .05, .8); s.mul(0, s.H-.05, s.W, s.H, .8); return s.out()
def lg_kaiyo(s, d): x=.95; x+=s.text(d, x, .62, 'KAIYO', 1.18, FB, 255, 1.02)+.45; s.text(d, x+.05, .64, 'LINE', .46, FB); d.rectangle((x*PX*S, s.h-1.36*PX*S, (x+1.55)*PX*S, s.h-1.24*PX*S), fill=255)
def lg_hoshi(s, d):                               # 星と波
    X=lambda v: v*PX*S; cx, cy=2.0, 1.38; R=.74
    d.ellipse((X(cx-R), s.h-X(cy+R), X(cx+R), s.h-X(cy-R)), fill=255); p=[]
    for k in range(10): a=np.pi/2+k*np.pi/5; q=.60 if k%2==0 else .25; p.append((X(cx+np.cos(a)*q), s.h-X(cy+.02+np.sin(a)*q)))
    d.polygon(p, fill=0); s.text(d, 3.15, 1.22, 'HOSHINAMI', .62, FB, 255, .98); s.text(d, 3.18, .74, 'CONTAINER  SERVICE', .27, FB)
def lg_seiryu(s, d):                              # ななめの帯
    X=lambda v: v*PX*S
    for k in range(3): x=1.0+k*.42; d.polygon([(X(x), s.h-X(.42)), (X(x+.25), s.h-X(.42)), (X(x+1.25), s.h-X(2.2)), (X(x+1.0), s.h-X(2.2))], fill=255)
    s.text(d, 3.75, .92, 'SEIRYU', .84, FB, 255, 1.05); s.text(d, 3.80, .56, 'S H I P P I N G', .21, FB)
def lg_plain(s, d): s.text(d, .55, s.H-.62, 'M.T.C.', .30, FB); s.text(d, .56, s.H-.80, 'MINATO TANK & CONTAINER', .085, FC)
if __name__=='__main__':
    C=np.full((1024, 1024, 3), .8, np.float32); M=np.ones((1024, 1024), np.float32)
    def put(x, y, a): c, m=a; C[y:y+c.shape[0], x:x+c.shape[1]]=c; M[y:y+c.shape[0], x:x+c.shape[1]]=m
    for k, (own, lg) in enumerate((('KYLU', lg_kaiyo), ('HNMU', lg_hoshi), ('SRYU', lg_seiryu), ('MTCU', lg_plain))): put(0, k*H, side(11+k, own, lg))
    for k, own in enumerate(('KYLU', 'HNMU', 'MTCU')): put(k*192, 4*H, door(31+k, own))
    put(3*192, 4*H, front(41, 'SRYU')); put(4*192, 4*H, roof(43)); C[:, W+1:]=.80; C[H*4:H*5, 961:]=.80; C[1020:]=.5
    # 右はしの帯：上から 角の金具、枠、ゴム、つや消しの金属
    r=np.random.default_rng(5); C[0:200, 965:]=(.60, .59, .57); M[0:200, 965:]=.55; C[200:400, 965:]=.80; C[400:500, 965:]=.06; M[400:500, 965:]=0; C[500:600, 965:]=(.72, .72, .70); M[500:600, 965:]=.25; C[:816, 965:]*=1+.03*r.standard_normal((816, 59, 1)).astype(np.float32)
    o=np.concatenate([C, np.repeat(M[..., None], 3, 2)], 0); im=Image.fromarray((np.clip(o, 0, 1)*255+.5).astype(np.uint8))
    D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/x/ctr.webp'); im.save(D, quality=84, method=6); print(D, os.path.getsize(D)//1024, 'KB')

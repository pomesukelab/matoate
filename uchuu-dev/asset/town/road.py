# 道の上の絵（part_road.js が使う）。使い方: python3 road.py [出力先]（約 6 秒）→ uchuu/fp/x/road.webp（1024×2048。上半分が色、下半分が抜き）
# 1m は約 64〜180 画素。置き場所は AT（左, 上, 幅, 高さ）。part_road.js の RDA と同じ
#   白と黄の文字と矢印、マンホール 3 種類、消火栓のふた、仕切弁、側溝のふた、直したアスファルト 3 種類、ひび、自転車の通る所の印
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter
S=4; r=np.random.default_rng(77); JG='/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'; u=lambda a, b: float(r.uniform(a, b))
AT=dict(tomare=(0, 0, 144, 512), n50=(144, 0, 128, 320), n40=(272, 0, 128, 320), n30=(400, 0, 128, 320), sl=(528, 0, 96, 320), rt=(624, 0, 96, 320), st=(720, 0, 96, 320), dia=(816, 0, 96, 320), grate=(912, 0, 64, 140), v0=(976, 0, 48, 48), v1=(976, 48, 48, 48), hyd=(912, 188, 112, 96),
  m0=(144, 320, 128, 128), m1=(272, 320, 128, 128), m2=(400, 320, 128, 128), bike=(528, 320, 128, 192), chev=(656, 320, 128, 128), sch=(784, 320, 240, 192), p0=(0, 512, 256, 256), p1=(256, 512, 256, 256), p2=(512, 512, 256, 256), ck=(768, 512, 256, 256), white=(0, 768, 512, 32), yel=(0, 800, 512, 32))
W0=(.885, .87, .835); Y0=(.90, .69, .24); C=np.zeros((1024, 1024, 3), np.float32); A=np.zeros((1024, 1024), np.float32)
def nz(h, w, a, b=None): f=gaussian_filter(r.standard_normal((h, w)).astype(np.float32), (a, a if b is None else b), mode='wrap'); return f/f.std()
def put(k, col, a, bg=None):                                                                     # col 色（h,w,3）、a 抜き（0〜1）
    x, y, w, h=AT[k]; C[y:y+h, x:x+w]=col; A[y+1:y+h-1, x+1:x+w-1]=a[1:h-1, 1:w-1]
def small(im, w, h): return np.asarray(im.resize((w, h), Image.LANCZOS), np.float32)/255
def paint(k, base, draw, wear=1.):                                                               # 塗った文字：はげ、タイヤのよごれ、ひび
    _, _, w, h=AT[k]; im=Image.new('L', (w*S, h*S), 0); draw(ImageDraw.Draw(im), w*S, h*S); m=small(im, w, h); n=nz(h, w, 9)+.75*nz(h, w, 2.2)+.55*nz(h, w, .8); hole=np.clip((n-1.95/wear)*1.6, 0, 1); a=np.clip(m-hole*.9, 0, 1)
    c=np.ones((h, w, 3), np.float32)*np.float32(base); c*=(1+.045*nz(h, w, 7)+.03*nz(h, w, 14, 1.2)+.02*nz(h, w, .7))[..., None]; c*=(1-.22*np.clip(nz(h, w, 5)*.6+.1, 0, 1))[..., None]; put(k, np.clip(c, 0, 1), a)
def glyph(d, t, f, box, col=255, F=None):                                                                 # 文字を、枠いっぱいに引きのばして描く
    x0, y0, x1, y1=box; q=ImageFont.truetype(F or JG, 400); b=q.getbbox(t); g=Image.new('L', (b[2]-b[0]+60, b[3]-b[1]+60), 0); ImageDraw.Draw(g).text((30-b[0], 30-b[1]), t, font=q, fill=255, stroke_width=f, stroke_fill=255); bb=g.getbbox(); g=g.crop(bb).resize((round(x1-x0), round(y1-y0)), Image.LANCZOS); d._image.paste(col, (round(x0), round(y0)), g)
def tomare(d, W, H): [glyph(d, t, 9, (W*.05, H*(.012+.338*i), W*.95, H*(.012+.338*i+.298))) for i, t in enumerate('止まれ')]
def num(t): return lambda d, W, H: [glyph(d, c, 10, (W*(.03+.50*i), H*.01, W*(.03+.50*i+.44), H*.99), 255, JG.replace('ipafont-gothic/ipag.ttf', 'ipafont-gothic/ipagp.ttf')) for i, c in enumerate(t)]
def sch(d, W, H): glyph(d, 'スクール', 7, (W*.02, H*.02, W*.98, H*.46)); glyph(d, 'ゾーン', 7, (W*.10, H*.54, W*.90, H*.98))
def arS(d, W, H): d.polygon([(W*.5, H*.01), (W*.86, H*.36), (W*.60, H*.36), (W*.60, H*.99), (W*.40, H*.99), (W*.40, H*.36), (W*.14, H*.36)], fill=255)
def arSL(d, W, H):                                                                                # 直進と左折（左側通行の、外側の車線）
    d.polygon([(W*.66, H*.01), (W*.98, H*.30), (W*.76, H*.30), (W*.76, H*.99), (W*.56, H*.99), (W*.56, H*.30), (W*.34, H*.30)], fill=255)
    d.polygon([(W*.60, H*.60), (W*.60, H*.70), (W*.36, H*.62), (W*.36, H*.73), (W*.01, H*.50), (W*.36, H*.38), (W*.36, H*.50)], fill=255)
def arR(d, W, H):
    d.polygon([(W*.16, H*.99), (W*.16, H*.42), (W*.60, H*.27), (W*.60, H*.14), (W*.99, H*.33), (W*.60, H*.52), (W*.60, H*.40), (W*.36, H*.49), (W*.36, H*.99)], fill=255)
def dia(d, W, H): d.polygon([(W*.5, 0), (W, H*.5), (W*.5, H), (0, H*.5)], fill=255); d.polygon([(W*.5, H*.115), (W*.77, H*.5), (W*.5, H*.885), (W*.23, H*.5)], fill=0)
def bike(d, W, H):                                                                                # 自転車（前が上）
    t=int(W*.055); R=W*.235; a, b=(W*.27, H*.70), (W*.73, H*.70)
    for c in (a, b): d.ellipse((c[0]-R, c[1]-R, c[0]+R, c[1]+R), outline=255, width=t)
    L=lambda *p: d.line([(W*x, H*y) for x, y in p], fill=255, width=t, joint='curve'); L((.27, .70), (.42, .42), (.66, .42), (.50, .70), (.27, .70)); L((.50, .70), (.385, .345)); L((.73, .70), (.625, .315), (.76, .30)); L((.30, .335), (.47, .335))
def lid(k, seed, rust):                                                                           # マンホールのふた：枠、すべり止めのもよう、鍵の穴
    _, _, w, h=AT[k]; Z=w*S; im=Image.new('L', (Z, Z), 0); d=ImageDraw.Draw(im); c=Z/2; R=Z*.492; circ=lambda q, v, wd=0: d.ellipse((c-q, c-q, c+q, c+q), fill=v) if not wd else d.ellipse((c-q, c-q, c+q, c+q), outline=v, width=wd)
    circ(R, 120); circ(R*.93, 60); circ(R*.90, 118); circ(R*.86, 84)
    if seed==0:                                                                                   # 花のもよう
        for i in range(10):
            a=i/10*6.283; [d.ellipse((c+np.cos(a)*R*q-R*e, c+np.sin(a)*R*q-R*e, c+np.cos(a)*R*q+R*e, c+np.sin(a)*R*q+R*e), outline=150, width=int(R*.045)) for q, e in ((.64, .165), (.30, .12))]
        circ(R*.12, 150); circ(R*.46, 146, int(R*.03))
    elif seed==1:                                                                                  # 六角の並び
        q=R*.165
        for i in range(-6, 7):
            for j in range(-6, 7):
                x, y=c+(i+.5*(j&1))*q*1.02, c+j*q*.90
                if np.hypot(x-c, y-c)<R*.76: d.regular_polygon((x, y, q*.44), 6, 30, fill=146)
    else:                                                                                          # 放射と輪
        for i in range(24): a=i/24*6.283; d.line((c+np.cos(a)*R*.30, c+np.sin(a)*R*.30, c+np.cos(a)*R*.80, c+np.sin(a)*R*.80), fill=148, width=int(R*.05))
        for q in (.28, .55, .82): circ(R*q, 146, int(R*.045))
        circ(R*.24, 110); glyph(d, '下', 6, (c-R*.13, c-R*.13, c+R*.13, c+R*.13), 160)
    for s in (-1, 1): d.rounded_rectangle((c+s*R*.72-R*.05, c-R*.09, c+s*R*.72+R*.05, c+R*.09), int(R*.04), fill=16)
    b=np.asarray(im, np.float32)/255; hi=np.asarray(im.filter(ImageFilter.GaussianBlur(S*.6)), np.float32)/255; rel=(np.roll(hi, (-S//2, -S//2), (0, 1))-np.roll(hi, (S//2, S//2), (0, 1)))*1.3; v=np.clip(.10+b*.36+rel, .02, 1)
    v=small(Image.fromarray((v*255).astype(np.uint8)), w, h); n=nz(h, w, 6); col=v[..., None]*np.float32((1.0, .97, .93)); k1=np.clip(n*.35+rust, 0, .75)[..., None]; col=col*(1-k1)+(v[..., None]*np.float32((1.30, .86, .56)))*k1; m=Image.new('L', (Z, Z), 0); ImageDraw.Draw(m).ellipse((c-R, c-R, c+R, c+R), fill=255); put(k, np.clip(col, 0, 1), small(m, w, h))
def hyd():                                                                                        # 消火栓：黄色い枠
    _, _, w, h=AT['hyd']; W, H=w*S, h*S; im=Image.new('RGB', (W, H), (226, 178, 58)); d=ImageDraw.Draw(im); e=int(W*.11); d.rectangle((e, e, W-e, H-e), fill=(58, 55, 52)); d.rectangle((e, e, W-e, H-e), outline=(22, 21, 20), width=S)
    for y in range(e+3*S, H-e-2*S, 5*S): 
        for x in range(e+3*S, W-e-2*S, 5*S): d.rectangle((x, y, x+2*S, y+2*S), fill=(84, 80, 75))
    d.rectangle((W*.24, H*.36, W*.76, H*.64), fill=(58, 55, 52)); g=Image.new('L', (W, H), 0); glyph(ImageDraw.Draw(g), '消火栓', 5, (W*.27, H*.39, W*.73, H*.61)); im.paste((214, 176, 74), (0, 0), g)
    c=small(im, w, h); n=nz(h, w, 3)+.7*nz(h, w, .9); c=c*(1+.05*nz(h, w, 2))[..., None]; k=np.clip((n-1.5)*1.2, 0, 1)[..., None]*.8; put('hyd', np.clip(c*(1-k)+np.float32((.30, .29, .29))*k, 0, 1), np.ones((h, w), np.float32))
def valve(k, sq):
    _, _, w, h=AT[k]; Z=w*S; im=Image.new('L', (Z, Z), 0); m=Image.new('L', (Z, Z), 0); d, q=ImageDraw.Draw(im), ImageDraw.Draw(m); f=(lambda D, e, v: D.rounded_rectangle((e, e, Z-e, Z-e), 6, fill=v)) if sq else (lambda D, e, v: D.ellipse((e, e, Z-e, Z-e), fill=v))
    f(d, 0, 104); f(d, Z*.07, 40); f(d, Z*.10, 88); f(q, 2, 255); glyph(d, '仕' if sq else '止', 8, (Z*.32, Z*.32, Z*.68, Z*.68), 138); v=small(im, w, h); put(k, np.clip(v[..., None]*np.float32((.98, .97, .96))*(1+.10*nz(h, w, 2))[..., None], 0, 1), small(m, w, h))
def grate():
    _, _, w, h=AT['grate']; W, H=w*S, h*S; im=Image.new('L', (W, H), 118); d=ImageDraw.Draw(im); d.rectangle((W*.05, H*.025, W*.95, H*.975), fill=92)
    y=H*.055
    while y<H*.94: d.rounded_rectangle((W*.13, y, W*.87, y+H*.021), 6, fill=10); y+=H*.0405
    d.rectangle((W*.47, H*.03, W*.53, H*.97), fill=92); v=small(im, w, h); n=nz(h, w, 5); c=v[..., None]*np.float32((1., .985, .95)); k=np.clip(n*.4+.05, 0, .6)[..., None]; c=c*(1-k)+v[..., None]*np.float32((1.25, .90, .62))*k; put('grate', np.clip(c, 0, 1), np.ones((h, w), np.float32))
def asph(h, w, lum):                                                                              # アスファルトの粒
    c=np.ones((h, w, 3), np.float32)*np.float32((lum*1.01, lum, lum*1.03)); g=nz(h, w, .62); c*=(1+.10*g+.05*nz(h, w, 10)+.04*nz(h, w, 28))[..., None]; k=np.clip(g-1.9, 0, 1)[..., None]; return np.clip(c*(1-k)+np.float32((.52, .51, .50))*k, 0, 1)
def patch(k, lum, kind):                                                                          # 切って埋め直した所：まっすぐな切り口、黒い目地
    _, _, w, h=AT[k]; c=asph(h, w, lum); yy, xx=np.mgrid[0:h, 0:w].astype(np.float32); wob=lambda n: gaussian_filter(r.standard_normal(n).astype(np.float32), 9)*9; e=6.
    lft, rgt=e+wob(h)[:, None], w-1-e+wob(h)[:, None]; top, bot=e+wob(w)[None, :], h-1-e+wob(w)[None, :]
    if kind==1: top=np.where(xx<w*.42, h*.34+wob(w)[None, :], top)                                    # かぎ形
    dd=np.minimum(np.minimum(xx-lft, rgt-xx), np.minimum(yy-top, bot-yy)); 
    if kind==1: dd=np.where((xx<w*.5)&(yy>h*.2), np.minimum(np.minimum(xx-lft, bot-yy), np.minimum(rgt-xx, np.where(xx<w*.42, yy-top, 1e3))), dd); q=np.where((yy<h*.34)&(xx>=w*.42), xx-w*.42, 1e3); dd=np.minimum(dd, q)
    a=(dd>0).astype(np.float32); s=np.exp(-((dd-1.6)/1.5)**2); c=c*(1-.62*s)[..., None]; c*=(1-.10*np.clip(1-dd/26, 0, 1))[..., None]
    if kind==2:                                                                                   # 横断して掘った跡：真ん中に、もう 1 本のつぎ目
        s=np.exp(-((xx-w*.52-wob(h)[:, None])/1.3)**2); c*=(1-.55*s)[..., None]; c*=np.where(xx>w*.52, 1.10, 1.)[..., None]
    put(k, np.clip(c, 0, 1), a)
def crack():                                                                                      # 亀の甲のひび
    _, _, w, h=AT['ck']; n=70; P=np.stack([r.uniform(-20, w+20, n), r.uniform(-20, h+20, n)], 1); yy, xx=np.mgrid[0:h, 0:w]; wx, wy=xx+3.2*nz(h, w, 5), yy+3.2*nz(h, w, 5); D=np.sort(np.stack([np.hypot(wx-p[0], wy-p[1]) for p in P], 0), 0)[:2]; e=D[1]-D[0]
    m=np.clip(1.25-np.hypot(xx/w-.5, yy/h-.5)*2.3+.20*nz(h, w, 14), 0, 1); t=2.6*m; a=np.clip((t-e)*1.2+.3, 0, 1)*(m>.12); c=np.ones((h, w, 3), np.float32)*np.float32((.115, .112, .11)); put('ck', c, a)
def strip(k, col): _, _, w, h=AT[k]; n=nz(h, w, 5)+.7*nz(h, w, 1.6)+.5*nz(h, w, .7); a=np.clip(1-(n-1.75)*1.6, 0, 1); c=np.ones((h, w, 3), np.float32)*np.float32(col); c*=(1+.05*nz(h, w, 9)+.03*nz(h, w, 1))[..., None]; put(k, np.clip(c, 0, 1), a)
def main():
    paint('tomare', W0, tomare); paint('n50', Y0, num('50')); paint('n40', Y0, num('40')); paint('n30', Y0, num('30')); paint('sl', W0, arSL); paint('rt', W0, arR); paint('st', W0, arS); paint('dia', W0, dia); paint('sch', W0, sch, .95)
    paint('bike', W0, bike, .9); x, y, w, h=AT['chev']; im=Image.new('RGB', (w*S, h*S), (0, 0, 0)); m=Image.new('L', im.size, 0); ch=lambda e: [(e*w*S, (.52-e*.4)*h*S+e*h*S*.9*.44), (w*S*.5, e*h*S*.85), ((1-e)*w*S, (.52-e*.4)*h*S+e*h*S*.9*.44), ((1-e)*w*S, h*S*(1-e*1.1)), (w*S*.5, h*S*(.50-e*.55)), (e*w*S, h*S*(1-e*1.1))]
    ImageDraw.Draw(m).polygon(ch(.0), fill=255); ImageDraw.Draw(im).polygon(ch(.0), fill=(226, 222, 213)); ImageDraw.Draw(im).polygon(ch(.10), fill=(36, 92, 168)); c, a=small(im, w, h), small(m, w, h); n=nz(h, w, 7)+.7*nz(h, w, 2)+.5*nz(h, w, .8); put('chev', np.clip(np.where(a[..., None]>.05, c/np.maximum(a[..., None], .05), (.88, .87, .83))*(1+.05*nz(h, w, 5))[..., None], 0, 1), np.clip(a-np.clip((n-1.9)*1.6, 0, 1), 0, 1))
    lid('m0', 0, .10); lid('m1', 1, .02); lid('m2', 2, .12); hyd(); valve('v0', False); valve('v1', True); grate(); patch('p0', .250, 0); patch('p1', .225, 1); patch('p2', .262, 2); crack(); strip('white', W0); strip('yel', Y0)
    o=np.zeros((2048, 1024, 3), np.uint8); B=C.copy(); q=np.zeros((1024, 1024), bool)
    for x, y, w, h in AT.values(): q[y:y+h, x:x+w]=True
    B[~q]=(.3, .3, .3); o[:1024]=(np.clip(B, 0, 1)*255+.5).astype(np.uint8); o[1024:]=(np.clip(A, 0, 1)*255+.5).astype(np.uint8)[..., None]; return Image.fromarray(o)
if __name__=='__main__':
    D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/x/road.webp'); main().save(D, quality=86, method=6); print(D, os.path.getsize(D)//1024, 'KB')

# 港の倉庫の部品の絵（part_port.js の ptShed が使う）。使い方: python3 shed.py → uchuu/fp/x/shed.webp（1024×1024）
# 上から：シャッター 3 種類（閉・閉・開）と右はしに通用口・換気口／番号と注意書き／会社の看板／明かり窓の帯／折板の屋根／軒のとい／黄と黒の帯／腰のコンクリート。帯は横につながる
# 会社の名前は全部作り物
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter
S=2; N=1024*S; r=np.random.default_rng(8); JP='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'; EN='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
im=Image.new('RGB', (N, N), (150, 150, 148)); d=ImageDraw.Draw(im); F=lambda f, s: ImageFont.truetype(f, int(s*S))
def R(x0, y0, x1, y1, c, w=0, o=None): d.rectangle((x0*S, y0*S, x1*S-1, y1*S-1), fill=c, outline=o, width=int(w*S))
def T(cx, cy, t, s, c, f=JP, b=0): ft=F(f, s); d.text((cx*S, cy*S), t, font=ft, fill=c, anchor='mm', stroke_width=int(b*S), stroke_fill=c)
def noise(h, w, sy, sx): n=gaussian_filter(r.standard_normal((h, w)).astype(np.float32), (sy, sx), mode='wrap'); return n/n.std()
def mod(x0, y0, x1, y1, k):                       # 明るさの絵 k を掛ける
    global im, d
    a=np.asarray(im).copy(); q=a[y0*S:y1*S, x0*S:x1*S].astype(np.float32)*k[..., None]; a[y0*S:y1*S, x0*S:x1*S]=np.clip(q, 0, 255).astype(np.uint8); im=Image.fromarray(a); d=ImageDraw.Draw(im)
def tint(x0, y0, x1, y1, m, c):
    global im, d
    a=np.asarray(im).copy(); q=a[y0*S:y1*S, x0*S:x1*S].astype(np.float32); m=np.clip(m, 0, 1)[..., None]; a[y0*S:y1*S, x0*S:x1*S]=(q*(1-m)+np.float32(c)*m).astype(np.uint8); im=Image.fromarray(a); d=ImageDraw.Draw(im)
def dirt(x0, y0, x1, y1, k=1., rust=.5):          # 流れるよごれ、下のはね、さび
    h, w=(y1-y0)*S, (x1-x0)*S; y=np.linspace(0, 1, h)[:, None]; st=noise(1, w, .1, 3)[0]; st2=noise(1, w, .1, 11)[0]
    mod(x0, y0, x1, y1, (1+.03*noise(h, w, 20, 20)+.02*noise(h, w, 2, 2))*(1-.13*k*np.clip(st*.7+st2*.5, 0, 2)*np.exp(-y*1.7))*(1-.22*k*np.exp(-(1-y)*9)))
    tint(x0, y0, x1, y1, np.clip(noise(h, w, 5, 2.5)*.5+noise(h, w, 1.4, 1.4)*.5+.9*np.exp(-(1-y)*22)-1.75, 0, .7)*rust*1.4, (112, 66, 38))
def slats(x0, y0, x1, y1, base, n=68):            # シャッターの横のすじ
    R(x0, y0, x1, y1, base); h=(y1-y0)*S; t=(np.arange(h)/h*n)%1; k=np.interp(t, [0, .12, .5, .85, 1], [.62, 1.06, 1.03, .92, .62]); mod(x0, y0, x1, y1, np.repeat(k[:, None].astype(np.float32), (x1-x0)*S, 1))
# ---- シャッター（5.2m 四方、320 画素）
slats(0, 0, 320, 320, (168, 172, 174)); dirt(0, 0, 320, 320, 1.1, .8); R(0, 304, 320, 313, (92, 94, 96)); mod(0, 313, 320, 320, np.full((14, 640), .3, np.float32))
slats(320, 0, 640, 320, (112, 138, 150)); T(480, 118, 'シャッター前', 30, (236, 236, 228), JP, 1); T(480, 166, '駐車禁止', 48, (236, 236, 228), JP, 1.5); dirt(320, 0, 640, 320, 1.0, .6); R(320, 304, 640, 313, (92, 94, 96)); mod(320, 313, 640, 320, np.full((14, 640), .3, np.float32))
# 開いたシャッターの中：奥の壁、棚、荷物、天井の明かり
X=640; R(X, 0, X+320, 320, (30, 31, 33)); d.polygon([(p[0]*S, p[1]*S) for p in ((X, 320), (X+320, 320), (X+238, 214), (X+82, 214))], fill=(74, 72, 68)); R(X+82, 66, X+238, 214, (58, 60, 62)); d.polygon([(p[0]*S, p[1]*S) for p in ((X, 0), (X+320, 0), (X+238, 66), (X+82, 66))], fill=(24, 25, 27))
for k in range(4): y=14+k*14; w=60-k*9; R(X+160-w, y, X+160+w, y+4-k*.6, (238, 240, 232))
for sd in (0, 1):                                  # 両がわの棚
    for a in range(5):
        x0=X+6+a*17 if sd==0 else X+314-a*17-17; z=1-a*.13; hh=250*z
        for b in range(4): yb=300-a*18-b*58*z; c=[(136, 104, 70), (150, 122, 84), (84, 104, 122), (160, 150, 132)][r.integers(4)]; R(x0+1, yb-44*z, x0+15, yb, tuple(int(v*(.95-.13*a)) for v in c)); R(x0, yb, x0+17, yb+3, (178, 92, 40) if a<3 else (120, 66, 34))
for k, (x, y, w, h, c) in enumerate(((112, 160, 34, 52, (146, 112, 74)), (150, 150, 40, 62, (128, 98, 66)), (194, 168, 30, 44, (92, 112, 128)), (96, 226, 46, 34, (150, 118, 78)))): R(X+x, y, X+x+w, y+h, c); R(X+x, y+h*.45, X+x+w, y+h*.5, tuple(int(v*.7) for v in c)); R(X+x-1, y+h, X+x+w+1, y+h+5, (110, 84, 56))
im2=im.crop((X*S, 0, (X+320)*S, 320*S)); a=np.asarray(im2).astype(np.float32); a=gaussian_filter(a, (2.2, 2.2, 0)); yy, xx=np.mgrid[0:a.shape[0], 0:a.shape[1]]; g=.62+.55*np.exp(-(((xx/a.shape[1]-.5)/.42)**2+((yy/a.shape[0]-.32)/.6)**2)); im.paste(Image.fromarray(np.clip(a*g[..., None], 0, 255).astype(np.uint8)), (X*S, 0)); d=ImageDraw.Draw(im)
slats(X, 0, X+320, 40, (168, 172, 174), 9); R(X, 36, X+320, 42, (84, 86, 88))                                        # 巻き残し
# ---- 通用口、換気口
R(960, 0, 1024, 150, (126, 134, 138)); R(964, 4, 1020, 150, (150, 158, 160)); R(976, 22, 1008, 62, (52, 62, 70)); R(1010, 76, 1015, 90, (206, 206, 200)); T(992, 12, '通用口', 11, (40, 44, 48)); dirt(960, 0, 1024, 150, .8, .6)
R(960, 160, 1024, 224, (138, 142, 144))
for k in range(9): R(964, 165+k*6.4, 1020, 165+k*6.4+3.2, (66, 68, 70)); R(964, 165+k*6.4+3.2, 1020, 165+k*6.4+4.4, (190, 192, 192))
R(960, 230, 1024, 320, (206, 208, 206))
# ---- 番号
for k in range(8): x=k*64; R(x, 320, x+64, 384, (28, 74, 132)); R(x+3, 323, x+61, 381, (238, 239, 235)); T(x+32, 353, str(k+1), 50, (24, 62, 118), EN)
# ---- 注意書き
def sign(k, bg, fg, a, b, s1=24, s2=14): x=512+k*128; R(x, 320, x+128, 384, fg if bg==(240, 240, 236) else bg); R(x+3, 323, x+125, 381, bg); T(x+64, 344, a, s1, fg, JP, .6); T(x+64, 369, b, s2, fg, JP)
sign(0, (240, 240, 236), (176, 34, 30), '立入禁止', '関係者以外'); sign(1, (232, 190, 40), (24, 24, 24), '構内徐行', '制限 10 km/h'); sign(2, (186, 36, 30), (244, 244, 240), '火気厳禁', 'NO SMOKING'); sign(3, (232, 190, 40), (24, 24, 24), 'フォーク注意', '安全確認よし！', 19)
# ---- 会社の看板
def board(x, bg, fg, mark, a, b, c):
    R(x, 384, x+512, 512, bg); R(x, 384, x+512, 388, fg); R(x, 508, x+512, 512, fg); mark(x+66, 448); T(x+300, 432, a, 58, fg, JP, 1.2); T(x+300, 484, b, 22, fg, JP); T(x+470, 400, c, 11, fg, EN)
def star(cx, cy): d.ellipse(((cx-44)*S, (cy-44)*S, (cx+44)*S, (cy+44)*S), fill=(24, 62, 118)); d.polygon([((cx+np.cos(np.pi/2+k*np.pi/5)*(36 if k%2==0 else 15))*S, (cy-np.sin(np.pi/2+k*np.pi/5)*(36 if k%2==0 else 15))*S) for k in range(10)], fill=(240, 240, 236))
def bands(cx, cy):
    for k in range(3): x=cx-46+k*28; d.polygon([(x*S, (cy+42)*S), ((x+16)*S, (cy+42)*S), ((x+44)*S, (cy-42)*S), ((x+28)*S, (cy-42)*S)], fill=(240, 240, 236))
board(0, (238, 239, 235), (24, 62, 118), star, '星波物流', '第三倉庫  港湾事業部', ''); board(512, (20, 92, 96), (240, 240, 236), bands, '青竜海運', '中央ふ頭  上屋', '')
dirt(0, 384, 512, 512, .8, .35); dirt(512, 384, 1024, 512, .8, .3)
# ---- 明かり窓の帯（16m）：半分すける波板
R(0, 512, 1024, 576, (196, 206, 206)); w=1024*S; x=np.arange(w)/w; k=(.90+.10*np.cos(x*2*np.pi*128))*(1+.05*noise(1, w, .1, 30)[0]); mod(0, 512, 1024, 576, np.repeat(k[None].astype(np.float32), 64*S, 0)); dirt(0, 512, 1024, 576, .9, .1)
for k in range(16): R(k*64-1.5, 512, k*64+1.5, 576, (118, 122, 124))
R(0, 512, 1024, 515, (110, 114, 116)); R(0, 573, 1024, 576, (110, 114, 116))
# ---- 折板の屋根（10m で山 20）
R(0, 576, 1024, 704, (150, 160, 166)); t=(x*20)%1; k=np.interp(t, [0, .10, .22, .50, .62, .72, 1], [.98, 1.16, 1.12, 1.10, .60, .66, .94]); mod(0, 576, 1024, 704, np.repeat(k[None].astype(np.float32), 128*S, 0)); h=128*S
mod(0, 576, 1024, 704, 1+.05*noise(h, w, 30, 8)+.04*noise(h, w, 4, 4)); tint(0, 576, 1024, 704, np.clip(noise(h, w, 26, 5)*.6+noise(h, w, 3, 3)*.4-1.25, 0, .6), (116, 74, 48))
# ---- 軒のとい（16m）
R(0, 704, 1024, 768, (176, 182, 184)); y=np.linspace(0, 1, 64*S)[:, None]; mod(0, 704, 1024, 768, np.repeat(np.interp(y, [0, .06, .10, .5, .9, .96, 1], [1.2, 1.2, .8, 1.0, .82, .7, .5]).astype(np.float32), w, 1)); dirt(0, 704, 1024, 768, .8, .6)
for k in range(8): R(k*128, 704, k*128+2, 768, (110, 114, 116))
# ---- 黄と黒の帯（4m）
R(0, 768, 1024, 832, (224, 178, 36))
for k in range(-1, 17): d.polygon([(k*64*S, 832*S), ((k+.5)*64*S, 832*S), ((k+1.5)*64*S, 768*S), ((k+1)*64*S, 768*S)], fill=(26, 26, 27))
dirt(0, 768, 1024, 832, .7, .5)
# ---- 腰のコンクリート（16m）
R(0, 832, 1024, 896, (150, 147, 140)); h=64*S; mod(0, 832, 1024, 896, 1+.06*noise(h, w, 14, 24)+.04*noise(h, w, 2, 2)); dirt(0, 832, 1024, 896, 1.5, .35)
for k in range(4): R(k*256, 832, k*256+1.5, 896, (92, 90, 86))
# ---- 無地：鉄骨の灰色、黒いゴム、ペンキの黄
R(0, 896, 256, 1024, (142, 146, 148)); R(256, 896, 512, 1024, (32, 32, 33)); R(512, 896, 768, 1024, (222, 178, 40)); R(768, 896, 1024, 1024, (206, 208, 206))
im=im.resize((1024, 1024), Image.LANCZOS); D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/x/shed.webp'); im.save(D, quality=84, method=6); print(D, os.path.getsize(D)//1024, 'KB')

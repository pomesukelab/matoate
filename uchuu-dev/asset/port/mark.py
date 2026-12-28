# 港の地面にぬった線と文字（part_port.js の ptMarks が使う）。使い方: python3 mark.py → uchuu/fp/x/mark.webp（512×1024。上半分が色、下半分がぬってある割合）
# 上から：白線、黄線、クレーンのレール、黄色のしま（この 4 本は 8m で横につながる）、数字と A・B、徐行・矢印・とまれ
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter
S=3; W=512*S; r=np.random.default_rng(3); JP='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'; EN='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
C=Image.new('RGB', (W, W), (206, 206, 200)); A=Image.new('L', (W, W), 0); c=ImageDraw.Draw(C); a=ImageDraw.Draw(A)
def noise(s): n=gaussian_filter(r.standard_normal((W, W)).astype(np.float32), s, mode='wrap'); return n/n.std()
def box(x0, y0, x1, y1, col, al=255): c.rectangle((x0*S, y0*S, x1*S-1, y1*S-1), fill=col); a.rectangle((x0*S, y0*S, x1*S-1, y1*S-1), fill=al)
def text(cx, cy, t, h, f, sx=1.):
    ft=ImageFont.truetype(f, int(h*S)); b=ft.getbbox(t); m=Image.new('L', (b[2]-b[0]+4, b[3]-b[1]+4), 0); ImageDraw.Draw(m).text((2-b[0], 2-b[1]), t, font=ft, fill=255, stroke_width=S if f==JP else 0, stroke_fill=255); m=m.resize((int(m.width*sx), m.height), Image.LANCZOS); A.paste(m, (int(cx*S-m.width/2), int(cy*S-m.height/2)), m)
YL=(214, 164, 44); box(0, 3, 512, 29, (206, 206, 200)); c.rectangle((0, 32*S, W, 64*S), fill=YL); box(0, 35, 512, 61, YL)
box(0, 66, 512, 126, (92, 90, 86)); box(0, 82, 512, 112, (52, 50, 48)); box(0, 90, 512, 104, (126, 122, 116)); box(0, 94, 512, 99, (188, 186, 182))                      # レール：コンクリートのみぞの中の鉄
c.rectangle((0, 128*S, W, 192*S), fill=YL)
for k in range(-1, 9): a.polygon([(k*64*S, 190*S), ((k+.42)*64*S, 190*S), ((k+1.42)*64*S, 130*S), ((k+1)*64*S, 130*S)], fill=255)
for k, t in enumerate('0123456789AB'): text(k*42.6+21, 224, t, 60, EN, .92)
text(128, 320, '徐行', 116, JP, 1.0)
a.polygon([(x*S, y*S) for x, y in ((300, 262), (344, 318), (314, 318), (314, 380), (286, 380), (286, 318), (256, 318))], fill=255); text(440, 320, '止', 116, JP)
n=np.clip((noise(3)*.40+noise(14)*.45+noise(1.3)*.25+1.15)*1.7, 0, 1); m=np.asarray(A, np.float32)/255; keep=np.where((np.arange(W)//S>=64)&(np.arange(W)//S<128), 1., 0)[:, None]; m=m*np.maximum(n, keep)*.94
q=np.asarray(C, np.float32)*(1+.05*noise(2))[..., None]; o=np.concatenate([q, np.repeat(m[..., None]*255, 3, 2)], 0); D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../uchuu/fp/x/mark.webp')
Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).resize((512, 1024), Image.LANCZOS).save(D, quality=84, method=6); print(D, os.path.getsize(D)//1024, 'KB')

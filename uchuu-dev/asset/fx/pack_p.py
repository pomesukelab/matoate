# スマホと PC 用の爆発の絵：VR 用の fx_a.webp と fx_b.jpg を 1 コマ 192px に縮め、透け具合を色の成分へ移す（すける絵は、iPhone で色がくずれることがあるため）
#   fxp_a.webp：右・上・左 からの光　fxp_b.webp：火・すけ具合・手前からの光
import sys,os
from PIL import Image
X=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x/');c=int(sys.argv[1]) if len(sys.argv)>1 else 192;q=int(sys.argv[2]) if len(sys.argv)>2 else 84
a=Image.open(X+'fx_a.webp').convert('RGBA');b=Image.open(X+'fx_b.jpg').convert('RGB');n=a.width//8
def small(m):  # 1 コマずつ縮める（となりのコマの色が混ざらないように）
    o=Image.new(m.mode,(8*c,6*c))
    for i in range(48):x,y=i%8,i//8;o.paste(m.crop((x*n,y*n,(x+1)*n,(y+1)*n)).resize((c,c),Image.LANCZOS),(x*c,y*c))
    return o
R,L,T,A=[small(k) for k in a.split()];F,_,H=[small(k) for k in b.split()]
Image.merge('RGB',(R,T,L)).save(X+'fxp_a.webp',quality=q,method=6);Image.merge('RGB',(H,A,F)).save(X+'fxp_b.webp',quality=q,method=6)
for f in ('fxp_a.webp','fxp_b.webp'):print(f,os.path.getsize(X+f))

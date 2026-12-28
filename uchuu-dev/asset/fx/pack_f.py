# flame.c の 3 つの炎を 1 枚に並べる（8×4 コマ、1 コマ 128×192、くり返し 32 コマ）→ uchuu/fp/x/flame.webp
#   赤＝幅の広い炎（くり返し）　緑＝細い炎（くり返し）　青＝飛んでいく火のかたまり（1 回）。値は火の強さだけ（色は part_flame.js で付ける）
# 使い方（いま入れてある絵の作り方。約 1 分）:
#   gcc -O3 -march=native -fopenmp -ffast-math flame.c -o /tmp/flame -lm
#   /tmp/flame 0 11 40 20 .030 .50 .45 /tmp/f0.raw; /tmp/flame 0 12 40 15 .026 .55 .6 /tmp/f1.raw; /tmp/flame 1 4 32 20 .026 .22 1.2 /tmp/f2.raw
#   python3 pack_f.py /tmp/f0.raw /tmp/f1.raw /tmp/f2.raw
import numpy as np,sys,os
from PIL import Image
W,H,N=128,192,32;X=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x/');C=[]
for k,p in enumerate(sys.argv[1:4]):
    a=np.fromfile(p,np.float32).reshape(-1,H,W)
    if len(a)>=N+8:  # くり返しのつなぎ目：はじめの 8 コマへ、続きの 8 コマから少しずつ移る
        for i in range(8):t=i/8;a[i]=a[N+i]*(1-t)+a[i]*t
    e=1-np.exp(-a[:N]/7)
    y=np.arange(H)[None,:,None];x=np.arange(W)[None,None,:];s=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
    e*=s(1,9,x)*s(1,9,W-1-x)*s(1,8,y)*(s(1,34,H-1-y) if k<2 else s(1,9,H-1-y))  # 切り口をぼかす
    C.append(e)
o=np.zeros((4*H,8*W,3),np.float32)
for k in range(3):
    for i in range(N):o[i//8*H:(i//8+1)*H,i%8*W:(i%8+1)*W,k]=C[k][i]
im=Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8));im.save(X+'flame.webp',quality=int(os.environ.get('Q',80)),method=6);print(im.size,os.path.getsize(X+'flame.webp'))

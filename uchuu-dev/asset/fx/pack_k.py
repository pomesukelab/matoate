# kaen.c の 2 つの炎を 1 枚に並べる（8×8 コマ、1 コマ 256×256）→ uchuu/fp/x/kaen.webp
#   上の 4 段＝地面の炎（くり返し 32 コマ）　下の 4 段＝飛んでいく火の雲（1 回、28 コマ。残りの 4 マスは空き）
#   緑＝火の明るさ×すけ具合　赤＝すけ具合　青＝緑と同じ（縮めるときに、細かい火のもようがぼけないように。ゲームでは使わない）。色は part_fire.js で付ける
# 使い方（いま入れてある絵の作り方。約 5 分）:
#   gcc -O3 -march=native -fopenmp -ffast-math kaen.c -o /tmp/kaen -lm
#   /tmp/kaen 0 8 40 /tmp/k0.raw r0=66 burn=.0205 bu=.68 so=.03 sf=.035 ks=.06 kf=.15 tn=1.0 ep=.75 warm=52
#   /tmp/kaen 1 21 28 /tmp/k1.raw r0=42 burn=.018 ex=.30 tn=2.6 so=.03 sf=.045 ks=.07 kf=.12 bu=.22 vi=11 cr=1 ep=.8
#   python3 pack_k.py /tmp/k0.raw /tmp/k1.raw
import numpy as np,sys,os
from PIL import Image
R,N,M=256,32,28;X=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x/kaen.webp')
s=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));y=np.arange(R)[None,:,None];x=np.arange(R)[None,None,:];h=1-(y+.5)/R
g=np.fromfile(sys.argv[1],np.float32).reshape(-1,R,R,2).copy()
for i in range(8):t=i/8;g[i]=g[N+i]*(1-t)+g[i]*t  # くり返しのつなぎ目：はじめの 8 コマへ、続きの 8 コマから少しずつ移る
g=g[:N];b=np.fromfile(sys.argv[2],np.float32).reshape(-1,R,R,2)[:M].copy();o=np.zeros((8*R,8*R,3),np.float32)
def put(q,r0,mf,ms):  # mf：炎を残す所　ms：すすを残す所
    E,A=q[...,0],q[...,1];f=np.minimum(A,E*1.7);S=A-f;E=E*mf;A=f*mf+S*ms
    for i in range(len(q)):yy,xx=(r0+i//8)*R,i%8*R;o[yy:yy+R,xx:xx+R,1]=o[yy:yy+R,xx:xx+R,2]=E[i];o[yy:yy+R,xx:xx+R,0]=A[i]
e=s(1,14,x)*s(1,14,R-1-x);xe=np.minimum(x,R-1-x);dg=lambda a,b:s(0,.30,xe/a+y/b-1)  # dg：板の切り落とした角（part_fire.js の形）にかからないように、ななめにぼかす
e=e*dg(59,72);put(g,0,e*s(2,42,y)*s(0,4,R-1-y),e*s(1,34,x)*s(1,34,R-1-x)*s(2,70,y)*s(.10,.40,h))
e=e*s(0,.30,xe/31+(R-1-y)/36-1);put(b,4,e*s(1,14,y)*s(1,14,R-1-y),e*s(1,24,x)*s(1,24,R-1-x)*s(1,24,y)*s(1,24,R-1-y))
im=Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8));im.save(X,quality=int(os.environ.get('Q',84)),method=6);print(im.size,os.path.getsize(X))

# jet.c の絵を 1 枚に並べる（8×6 コマ、1 コマ 96×96）→ uchuu/fp/x/jet.webp
#   段は上から、壁の粉（横、正面）、壁の粉その 2（横、正面）、土（横）、土その 2（横）。赤＝すけ具合、緑＝左右の傾き、青＝上下の傾き（色と光は part_dust.js で付ける）
# 使い方（いま入れてある絵の作り方。約 10 秒）:
#   gcc -O3 -march=native -fopenmp -ffast-math jet.c -o /tmp/jet -lm
#   /tmp/jet 3 80 64 12 0 /tmp/ja.raw; /tmp/jet 9 80 54 13 0 /tmp/jb.raw; /tmp/jet 5 60 26 14.5 .10 /tmp/jc.raw; /tmp/jet 8 60 34 14 .14 /tmp/jd.raw
#   python3 pack_j.py /tmp/ja.raw /tmp/jb.raw /tmp/jc.raw /tmp/jd.raw
import numpy as np,sys,os
from PIL import Image
R=96;X=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x/');rows=[]
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));y=np.arange(R)[None,:,None];x=np.arange(R)[None,None,:]
for k,p in enumerate(sys.argv[1:5]):
    a=np.fromfile(p,np.float32).reshape(8,2,R,R,3)
    for v in range(2 if k<2 else 1):
        q=a[:,v];al=1-np.exp(-q[...,0]*.42);al*=sm(0,6,x)*sm(0,6,R-1-x)*sm(0,6,y)*(sm(0,6,R-1-y) if v else 1);n=np.clip(q[...,1:],-1,1)*.5*sm(.02,.16,al)[...,None]+.5
        rows.append(np.concatenate(list(np.concatenate([al[...,None],n],-1)),1))
im=Image.fromarray((np.clip(np.concatenate(rows,0),0,1)*255+.5).astype(np.uint8));im.save(X+'jet.webp',quality=int(os.environ.get('Q',84)),method=6);print(im.size,os.path.getsize(X+'jet.webp'))

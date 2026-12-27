# 爆発 36 コマ＋煙 12 コマを 8×6 の 1 枚に並べ、明るさの向きごとに色の成分へ入れる
import numpy as np,sys,os
from PIL import Image
from scipy import ndimage as nd
R=256
def load(p,ix):
    a=np.fromfile(p,np.float32);n=a.size//(R*R*8);a=a[:n*R*R*8].reshape(n,R,R,8);return a[ix]
A=load(sys.argv[1],list(range(36)));B=load(sys.argv[2],[3,6,9,12,15,18,21,24,27,30,33,36])
F=np.concatenate([A,B]);W,H=8*R,6*R;P=np.zeros((H,W,4),np.float32);Q=np.zeros((H,W,3),np.float32)
for i in range(48):
    f=F[i].copy();al=f[...,7];m=al>.02
    # ふちの外へ明るさを延ばす（縮小したときに黒いふちが出ないように）
    idx=nd.distance_transform_edt(~m,return_distances=False,return_indices=True) if m.any() else None
    if idx is not None:
        for c in range(7):f[...,c]=f[...,c][idx[0],idx[1]]
    y,x=(i//8)*R,(i%8)*R
    # 右 左 上 ／ 前 後と下の平均 火
    P[y:y+R,x:x+R]=np.stack([f[...,0],f[...,1],f[...,2],al],-1)
    Q[y:y+R,x:x+R]=np.stack([f[...,4],(f[...,5]+f[...,3])*.5,np.sqrt(np.clip(f[...,6],0,1))],-1)
print(P.max(axis=(0,1)),Q.max(axis=(0,1)))
out='/home/claude/asset/work/out/x';os.makedirs(out,exist_ok=True)
Image.fromarray((np.clip(P,0,1)*255+.5).astype(np.uint8),'RGBA').save(out+'/fx_a.webp',quality=86,method=6,alpha_quality=90,exact=True)
Image.fromarray((np.clip(Q,0,1)*255+.5).astype(np.uint8)).save(out+'/fx_b.jpg',quality=87,subsampling=0)
print(os.path.getsize(out+'/fx_a.webp'),os.path.getsize(out+'/fx_b.jpg'))

import sys,numpy as np,os
from PIL import Image
W,H=int(sys.argv[2]),int(sys.argv[3]); A=np.fromfile(sys.argv[1],np.float32).reshape(H,W,3); a=A[...,2:]; m=np.maximum(a,1e-3); c=np.concatenate([A[...,:1]/m/1.7,A[...,1:2]/m],-1); k=(a>.02).astype(np.float32)
# 雲のない所へ、まわりの値をにじませる
s=c*k; w=k.copy(); import cv2
for r in(3,9,27,81):
    S=cv2.blur(np.concatenate([s,s,s],1),(r,r))[:,W:2*W]; N=cv2.blur(np.concatenate([w,w,w],1),(r,r))[:,W:2*W]; N=N if N.ndim==3 else N[...,None]; f=(w<.5)&(N>.02); s=np.where(f,S/np.maximum(N,1e-4),s); w=np.where(f,1,w)
s=np.where(w<.5,np.array([.45,.7]),s); im=np.concatenate([np.clip(s,0,1),np.clip(a,0,1)],-1); Image.fromarray((im*255+.5).astype(np.uint8)).save(sys.argv[4],quality=int(sys.argv[5]) if len(sys.argv)>5 else 86,subsampling=0); print(sys.argv[4],os.path.getsize(sys.argv[4])//1024,'KB 平均',im.mean((0,1)).round(3),'最大',s.max().round(2))

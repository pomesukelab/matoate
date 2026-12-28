# 曇りと雨の空：低い雲の層を、上の一様な雲の層に重ねて 1 枚にする
# python3 over.py 低い層.raw 上の層.raw W H 出力.jpg "低R 低G0 低G1 上R 上G0 上G1 もやの上の端(度)" [画質]
import sys,os,numpy as np
from PIL import Image
l,u,W,H,o,k=sys.argv[1:7];W=int(W);H=int(H);k=[float(v) for v in k.split()];q=int(sys.argv[7]) if len(sys.argv)>7 else 88
L=np.fromfile(l,np.float32).reshape(H,W,3);U=np.fromfile(u,np.float32).reshape(H,W,3)
def un(A):a=np.maximum(A[...,2:],1e-3);return A[...,:1]/a,A[...,1:2]/a,A[...,2:]
r,g,a=un(L);R,G,B=un(U);v=(np.arange(H)+.5)/H;el=90*(1-v)**1.5 # 仰角
B=np.maximum(B,np.clip((el-1.2)/7,0,1)[:,None,None]**.8) # 上の層は、地平線の近くまで続く
r=np.minimum(r,3)*k[0];g=k[1]+k[2]*np.clip(g,0,1.2);R=np.minimum(R,3)*k[3];G=k[4]+k[5]*np.clip(G,0,1.2)
# 地平線の近くは、もやの色（空の下の絵）に溶けこませる
hz=np.clip((el-.8)/k[6],0,1)[:,None,None]**.75
A=1-(1-a)*(1-B);c0=(r*a+R*B*(1-a))/np.maximum(A,1e-3);c1=(g*a+G*B*(1-a))/np.maximum(A,1e-3)
A=A*hz;im=np.clip(np.concatenate([c0,c1,A],-1),0,1);w=np.cos(np.radians(el))[:,None]*np.ones((1,W));m=lambda x:float((x[...,0]*w).sum()/w.sum())
Image.fromarray((im*255+.5).astype(np.uint8)).save(o,quality=q,subsampling=0);print(o,os.path.getsize(o)//1024,'KB','平均 R %.3f G %.3f B %.3f'%(m(c0),m(c1),m(A)),'範囲 G',np.percentile(c1,[2,50,98]).round(2),'R',np.percentile(c0,[2,50,98]).round(2))

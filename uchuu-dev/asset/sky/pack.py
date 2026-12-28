# 雲の計算結果（cloud の .raw）を、ゲームが読む絵にする。R＝日の当たり/1.7、G＝空の明るさの当たり、B＝濃さ
# python3 pack2.py 入力.raw W H 出力.jpg [画質] [雲の底へ足す地面の照り返し]
import sys,os,numpy as np
from PIL import Image
f,W,H,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];q=int(sys.argv[5]) if len(sys.argv)>5 else 88;lift=float(sys.argv[6]) if len(sys.argv)>6 else 0
A=np.fromfile(f,np.float32).reshape(H,W,3);a=A[...,2:];m=np.maximum(a,1e-3);c=np.concatenate([A[...,:1]/m/1.7,A[...,1:2]/m],-1);k=(a>.02).astype(np.float32)
def box(x,r): # 横は 1 周つながる
    h=r//2;x=np.concatenate([x[:,-h-1:],x,x[:,:h]],1);s=np.cumsum(x,1);x=(s[:,r:]-s[:,:-r])/r;x=np.concatenate([np.repeat(x[:1],h+1,0),x,np.repeat(x[-1:],h,0)],0);s=np.cumsum(x,0);return (s[r:]-s[:-r])/r
s=c*k;w=k.copy() # 雲のない所へ、まわりの値をにじませる（ふちが黒くならないように）
for r in(3,9,27,81):S=box(s.astype(np.float64),r);N=box(w.astype(np.float64),r);t=(w<.5)&(N>.02);s=np.where(t,S/np.maximum(N,1e-4),s);w=np.where(t,1,w)
s=np.where(w<.5,np.array([.45,.7]),s);s[...,1]=lift+(1-lift)*s[...,1]
im=np.concatenate([np.clip(s,0,1),np.clip(a,0,1)],-1);Image.fromarray((im*255+.5).astype(np.uint8)).save(o,quality=q,subsampling=0);print(o,os.path.getsize(o)//1024,'KB 平均',im.mean((0,1)).round(3))

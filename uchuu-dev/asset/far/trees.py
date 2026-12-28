# trees.mjs の下書きを、縁をなじませて縮め、uchuu/fp/x に webp で書く
import numpy as np,sys
from PIL import Image
D='/tmp/w/tree/' if len(sys.argv)<2 else sys.argv[1]; O='/home/claude/asset/work/out/x/' if len(sys.argv)<3 else sys.argv[2]
def rd(n): return np.frombuffer(open(D+n+'.raw','rb').read(),np.uint8).reshape(1024,1024,4)[::-1].astype(np.float32)/255
def down(a,k,cov):   # 形のある画素だけで平均する
    h,w=a.shape[:2]; c=cov.reshape(h//k,k,w//k,k); s=c.sum((1,3)); q=(a*cov[...,None]).reshape(h//k,k,w//k,k,-1).sum((1,3))/np.maximum(s,1e-6)[...,None]; return q,s/(k*k)
def dilate(rgb,m,n):
    rgb=rgb.copy(); m=m.copy()
    for _ in range(n):
        s=np.zeros_like(rgb); w=np.zeros(m.shape,np.float32)
        for dy in (-1,0,1):
            for dx in (-1,0,1):
                mm=np.roll(m,(dy,dx),(0,1)); s+=np.roll(rgb,(dy,dx),(0,1))*mm[...,None]; w+=mm
        f=(m==0)&(w>0); rgb[f]=s[f]/w[f][...,None]; m[f]=1
    rgb[m==0]=rgb[m>0].mean(0); return rgb
G=3.2 # 明るさは暗い所に固まるので、持ち上げて書く（読む側で割る）
at=np.zeros((512,1024,4),np.float32)
for i in range(8):
    a=rd(f't{i}'); q,c=down(a[...,:3],4,(a[...,3]>.5).astype(np.float32)); q=dilate(q,(c>.06).astype(np.float32),24); y,x=i//4*256,i%4*256
    c[:2]=0;c[:,:2]=0;c[:,-2:]=0
    k=c>.5; q[...,0]=np.clip(q[...,0]*np.sqrt(.19/((np.clip(q[...,0]*G,0,1)[k]**2).mean())),0,1) # 木の種類ごとの明るさをそろえる（色は、ゲームの側で付ける）
    at[y:y+256,x:x+256,:3]=q; at[y:y+256,x:x+256,3]=np.clip(c*1.25,0,1)
at[...,0]=np.clip(at[...,0]*G,0,1); b=at[...,0]; print('明るさ',b[at[...,3]>.5].mean())
Image.fromarray((at*255+.5).astype(np.uint8),'RGBA').save(O+'trees.webp',quality=82,method=6,exact=True,alpha_quality=90)
a=rd('canopy'); q,c=down(a,2,(a[...,3]>.2).astype(np.float32)); g=c[...,None]; q=np.where(g>0,q,0); base=np.array([.12,.5,.5,.6],np.float32); q=q*g+base*(1-g); q[...,0]=np.clip(q[...,0]*G,0,1); q[...,3]=np.clip(q[...,3],.4,1)
Image.fromarray((q*255+.5).astype(np.uint8),'RGBA').save(O+'canopy.webp',quality=70,method=6,exact=True,alpha_quality=60)
Image.fromarray((at[...,:3]*at[...,3:]*255).astype(np.uint8)).save(D+'a.png'); Image.fromarray((q[...,:3]*255).astype(np.uint8)).save(D+'c.png')

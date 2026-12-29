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
import os
G=3.2 # 明るさは暗い所に固まるので、持ち上げて書く（読む側で割る）
if os.path.exists(D+'t7.raw'):
    at=np.zeros((512,1024,4),np.float32)
    for i in range(8):
        a=rd(f't{i}'); q,c=down(a[...,:3],4,(a[...,3]>.5).astype(np.float32)); q=dilate(q,(c>.06).astype(np.float32),24); y,x=i//4*256,i%4*256
        c[:2]=0;c[:,:2]=0;c[:,-2:]=0
        k=c>.5; q[...,0]=np.clip(q[...,0]*np.sqrt(.19/((np.clip(q[...,0]*G,0,1)[k]**2).mean())),0,1) # 木の種類ごとの明るさをそろえる（色は、ゲームの側で付ける）
        at[y:y+256,x:x+256,:3]=q; at[y:y+256,x:x+256,3]=np.clip(c*1.25,0,1)
    at[...,0]=np.clip(at[...,0]*G,0,1); b=at[...,0]; print('明るさ',b[at[...,3]>.5].mean())
    Image.fromarray((at*255+.5).astype(np.uint8),'RGBA').save(O+'trees.webp',quality=82,method=6,exact=True,alpha_quality=90)
    Image.fromarray((at[...,:3]*at[...,3:]*255).astype(np.uint8)).save(D+'a.png')
def blur(a,r):   # 端がつながる、ぼかし
    k=np.exp(-.5*(np.arange(-3*r,3*r+1)/r)**2); k/=k.sum(); f=np.fft.rfft2(a); n=a.shape[0]; K=np.zeros(n); K[np.arange(-3*r,3*r+1)%n]=k; g=np.fft.rfft2(np.outer(K,K)); return np.fft.irfft2(f*g,a.shape).astype(np.float32)
def forest(n,top):   # 種類ごとの明るさをそろえ、くぼみ（木と木のあいだ、枝の下）を暗くして書く
    a=rd(n); d=rd(n+'_d'); m=(a[...,3]>.2).astype(np.float32); h=np.where(m>0,(np.round(d[...,0]*255)+d[...,1])/255*32-8,-2.).astype(np.float32); co=a[...,3]<.75
    b=a[...,0]; P=1024/48
    for k in (co,~co): w=k&(m>0); b[w]=np.clip(b[w]/np.sqrt((b[w]**2).mean()),.45,1.7)
    p1=h-blur(h,int(1.1*P)); p2=h-blur(h,int(.28*P)); ao=np.clip(.62+p1*(.20 if top else .17),.10,1.12)*np.clip(.92+p2*.34,.45,1.15); b=b**.55*ao   # 葉の細かいざらつきは弱め、木の丸みの明暗を強める
    a=np.concatenate([b[...,None],a[...,1:]],-1); q,c=down(a,2,m); g=c[...,None]; base=np.array([.10,.5,.5,.6],np.float32); q=np.where(g>0,q,0)*g+base*(1-g); q[...,0]=np.clip(q[...,0]*.62,0,1); q[...,3]=np.clip(q[...,3],.4,1); print(n,'明るさ',q[...,0].mean(),q[...,0].std(),'針葉樹',co[m>0].mean()); return q
q=np.concatenate([forest('canopy',True),forest('slope',False)],1)
Image.fromarray((q*255+.5).astype(np.uint8),'RGBA').save(O+'mori.webp',quality=72,method=6,exact=True,alpha_quality=60)
Image.fromarray((q[...,:3]*255).astype(np.uint8)).save(D+'c.png'); Image.fromarray((q[...,0]*255).astype(np.uint8)).save(D+'c0.png')

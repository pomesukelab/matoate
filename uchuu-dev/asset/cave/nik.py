#!/usr/bin/env python3
# 巣の壁の絵（つながる 512 角）を作る。python3 nik.py 出力の入れ物   → nik.webp
# 赤・緑は面の傾き、青は明るさ（.18 より暗い所は、穴の奥：ゲームが、そこを内側から光らせる）。筋の流れは、穴をよけて曲がる向きの場にそって、雑音を引きのばす
import sys,os,numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image
M=1024;N=512;out=sys.argv[1];rng=np.random.default_rng(5)
yy,xx=np.mgrid[0:M,0:M].astype(np.float32)/M;fx=np.fft.fftfreq(M)*M
def noise(lo,hi,b):
    f=np.sqrt(fx[None]**2+fx[:,None]**2);w=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**b,0);v=np.fft.ifft2(np.fft.fft2(rng.standard_normal((M,M)))*w).real;return ((v-v.mean())/v.std()).astype(np.float32)
S=lambda a,x,y:map_coordinates(a,[(y*M)%M,(x*M)%M],order=1,mode='wrap')
# 穴：大きい物から順に、重ならないように置く
H=[]
for r0,n in ((.052,2),(.034,4),(.020,7)): # 多すぎると気味が悪いので、まばらに
    for _ in range(4000):
        if n==0:break
        x,y=rng.random(2);r=r0*rng.uniform(.8,1.2)
        if all(np.hypot((x-a+.5)%1-.5,(y-b+.5)%1-.5)>(r+c)*2.6 for a,b,c,_ in H):H.append((x,y,r,rng.random()));n-=1
# 流れの向き：ゆるい渦に、穴のまわりを回る向きを足す
p=noise(1,4,1.6);ux=(np.roll(p,-1,0)-np.roll(p,1,0));uy=-(np.roll(p,-1,1)-np.roll(p,1,1));k=np.sqrt((ux*ux+uy*uy).mean());ux=ux/k*.55;uy=uy/k*.55+.75
D=np.full((M,M),9.,np.float32);rim=np.zeros((M,M),np.float32);dep=np.zeros((M,M),np.float32);wob=noise(3,20,1.1)*.10
for x,y,r,q in H:
    dx=(xx-x+.5)%1-.5;dy=(yy-y+.5)%1-.5;dy2=dy*(.42+.16*q);d=np.sqrt(dx*dx+dy2*dy2)/r*(1+wob);w=np.exp(-np.clip(d-1,0,9)**2*1.6);s=np.where(dx*1.>0,1,-1);tx,ty=-dy2/r/np.maximum(d,.2),dx/r/np.maximum(d,.2);ty2=np.abs(ty);tx2=tx*np.sign(ty+1e-9)
    ux=ux*(1-w)+tx2*w;uy=uy*(1-w)+ty2*w;D=np.minimum(D,d);rim=np.maximum(rim,np.exp(-((d-1.18)/.30)**2)*min(1,r/.04)**.5);dep=np.maximum(dep,np.clip((1.02-d)*1.5,0,1)*min(1,r/.03)**.4)
l=np.sqrt(ux*ux+uy*uy)+1e-6;ux/=l;uy/=l
def lic(a,L,n=26):
    t=a.copy()
    for sg in (1,-1):
        x,y=xx.copy(),yy.copy()
        for i in range(n):
            vx,vy=S(ux,x,y),S(uy,x,y);x=x+sg*vx*L/n;y=y+sg*vy*L/n;t+=S(a,x,y)
    return t/(2*n+1)
f1=lic(noise(9,60,.6),.075);f1=(f1-f1.mean())/f1.std();f2=lic(noise(34,220,.4),.035);f2=(f2-f2.mean())/f2.std();big=noise(2,9,1.2)
rd=1-np.abs(np.tanh(f1*.9));h=.0100*np.tanh(f1*.75)+.0042*rd**2+.0026*np.tanh(f2)+.006*big+rim*.012-dep*.030+.0007*noise(60,400,.5)
h=gaussian_filter(h,1.,mode='wrap')*.62;G=lambda s:gaussian_filter(h,s,mode='wrap')
ao=1+np.clip((h-G(6))*95,-.40,.30)+np.clip((h-G(22))*42,-.42,.32)
ao=ao*(1-.92*np.clip(dep*1.25,0,1)**.8)*(1+.07*noise(4,40,1.))
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*M;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*M;l=np.sqrt(gx*gx+gy*gy+1);print('傾き',np.sqrt((gx*gx+gy*gy).mean()),'明るさ',ao.mean(),np.percentile(ao,[2,25,50,75,98]).round(2),'穴',(ao<.3).mean())
b=np.clip(ao*.56,.0,1);a=np.stack([(-gx/l*.5+.5)*255,(-gy/l*.5+.5)*255,b*255],-1).clip(0,255).astype(np.uint8);Image.fromarray(a).resize((N,N),Image.BOX).save(out+'/nik.webp',quality=82,method=6);print(os.path.getsize(out+'/nik.webp'))
if len(sys.argv)>2:
    L=np.array([-.55,-.62,.55]);L/=np.linalg.norm(L);n=np.stack([-gx/l,-gy/l,1/l],-1);s=np.clip(n@L,0,1)*b*2.;hv=np.array([0,0,1.])+L;hv/=np.linalg.norm(hv);sp=np.clip(n@hv,0,1)**40*.5*b
    C=np.stack([s*.62+sp,s*.26+sp*.9,s*.16+sp*.8],-1);gl=np.clip((.20-b)/.20,0,1)[...,None];C=C+gl*np.array([.9,.30,.05]);im=Image.fromarray((np.clip(C,0,1)**(1/2.2)*255).astype(np.uint8));r=Image.new('RGB',(1536,768));r.paste(im.resize((768,768)),(0,0));r.paste(im.crop((0,0,512,512)).resize((768,768)),(768,0));r.save(sys.argv[2],quality=90)

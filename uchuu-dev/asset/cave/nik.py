#!/usr/bin/env python3
# 巣の壁の絵（つながる 512 角）を作る。python3 nik.py 出力の入れ物 [下見.jpg]   → nik.webp（約 30 秒）
# 赤・緑は面の傾き、青は明るさ（.18 より暗い所は、すじの間の奥と穴：ゲームが、そこを内側から光らせる）
# ぬれた樹脂の太いすじ（丸い管）を、ゆるい渦の向きにそって何本も重ね、間に細いすじを渡す。木目に見えないように、細かい平行な線は入れない
import sys,os,numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image
M=1024;N=512;out=sys.argv[1];rng=np.random.default_rng(11)
yy,xx=np.mgrid[0:M,0:M].astype(np.float32)/M;fx=np.fft.fftfreq(M)*M
def noise(lo,hi,b):
    f=np.sqrt(fx[None]**2+fx[:,None]**2);w=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**b,0);v=np.fft.ifft2(np.fft.fft2(rng.standard_normal((M,M)))*w).real;return ((v-v.mean())/v.std()).astype(np.float32)
S=lambda a,x,y:map_coordinates(a,[(y*M)%M,(x*M)%M],order=1,mode='wrap')
# 穴：大きい物から順に、重ならないように置く
H=[]
for r0,n in ((.060,2),(.038,3),(.022,4)): # 多すぎると気味が悪いので、まばらに
    for _ in range(4000):
        if n==0:break
        x,y=rng.random(2);r=r0*rng.uniform(.8,1.2)
        if all(np.hypot((x-a+.5)%1-.5,(y-b+.5)%1-.5)>(r+c)*2.6 for a,b,c,_ in H):H.append((x,y,r,rng.random()));n-=1
# 流れの向き：ゆるい渦に、穴のまわりをよける向きを足す
p=noise(1,3,1.4);ux=(np.roll(p,-1,0)-np.roll(p,1,0));uy=-(np.roll(p,-1,1)-np.roll(p,1,1));k=np.sqrt((ux*ux+uy*uy).mean());ux=ux/k*.62;uy=uy/k*.62+.62
D=np.full((M,M),9.,np.float32);wob=noise(3,14,1.2)*.10
for x,y,r,q in H:
    dx=(xx-x+.5)%1-.5;dy=((yy-y+.5)%1-.5)*(.50+.22*q);d=np.sqrt(dx*dx+dy*dy)/r*(1+wob);w=np.exp(-np.clip(d-1,0,9)**2*1.3);s=np.where(dx>0,1.,-1.);tx=-dy/r/np.maximum(d,.2)*s;ty=np.abs(dx)/r/np.maximum(d,.2)
    ux=ux*(1-w)+tx*w;uy=uy*(1-w)+ty*w;D=np.minimum(D,d)
l=np.sqrt(ux*ux+uy*uy)+1e-6;ux/=l;uy/=l
Z=np.full((M,M),-.030,np.float32)+.006*noise(2,9,1.2)
def tubes(n,ra,rb,L,z0,z1,turn): # n 本、太さ ra〜rb、長さ L、高さ z0〜z1、流れから turn だけそれる
    st=.0016;m=int(L/st);x=rng.random(n);y=rng.random(n);rr=ra*(rb/ra)**rng.random(n);an=rng.normal(0,turn,n);zz=rng.uniform(z0,z1,n);ph=rng.random(n)*9;X=np.empty((m,n),np.float32);Y=X.copy();vx,vy=S(ux,x,y),S(uy,x,y)
    for i in range(m):
        X[i]=x;Y[i]=y;a=an*np.cos(i*st*5+ph);wx,wy=S(ux,x,y),S(uy,x,y);f=np.where(wx*vx+wy*vy<0,-1,1);vx=vx*.93+wx*f*.07;vy=vy*.93+wy*f*.07;q=np.hypot(vx,vy)+1e-6;vx/=q;vy/=q;x=x+(vx*np.cos(a)-vy*np.sin(a))*st;y=y+(vx*np.sin(a)+vy*np.cos(a))*st
    for j in np.argsort(zz):
        i=0.
        while i<m:
            t=i/m;r=rr[j]*(.30+.70*np.sin(np.pi*min(1,t*1.02))**.45)*(1+.16*np.sin(t*L*46+ph[j])+.08*np.sin(t*L*103+ph[j]*3));k=int(i);cx,cy=X[k,j]*M,Y[k,j]*M;R=int(r*M*1.25)+2;ax=np.arange(int(cx)-R,int(cx)+R+1);ay=np.arange(int(cy)-R,int(cy)+R+1);d2=((ax[None]-cx)**2+(ay[:,None]-cy)**2)/M/M;h=zz[j]+np.sqrt(np.maximum(0,r*r-d2))*.95-r*.35;h=np.where(d2<r*r,h,-9);I=np.ix_(ay%M,ax%M);Z[I]=np.maximum(Z[I],h);i+=max(1,r/st*.16)
tubes(40,.015,.030,1.10,-.026,.012,.34);tubes(54,.007,.013,.80,-.008,.018,.60);tubes(60,.0030,.0055,.40,.004,.020,1.05)
# 穴：ふちは、すじを押し広げた厚い輪。中は深く落ちこむ
rim=np.exp(-((D-1.22)/.24)**2);Z=np.where(D<2.2,np.maximum(Z,-.010+.034*rim+.03*wob*rim),Z);Z=Z-.075*np.clip((1.04-D)*2.2,0,1)
Z=gaussian_filter(Z,1.5,mode='wrap')+.00010*noise(60,300,.4)+.0007*noise(10,44,1.);h=Z*.56;G=lambda s:gaussian_filter(h,s,mode='wrap')
ao=1+np.clip((h-G(6))*92,-.40,.26)+np.clip((h-G(22))*46,-.34,.36);ao=ao*(1-.93*np.clip((1.02-D)*2.0,0,1)**.7)*(1+.06*noise(4,40,1.))
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*M;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*M;l=np.sqrt(gx*gx+gy*gy+1);print('傾き',np.sqrt((gx*gx+gy*gy).mean()),'明るさ',ao.mean(),np.percentile(ao,[2,25,50,75,98]).round(2),'穴',(ao<.3).mean())
b=np.clip(ao*.56,.0,1);a=np.stack([(-gx/l*.5+.5)*255,(-gy/l*.5+.5)*255,b*255],-1).clip(0,255).astype(np.uint8);Image.fromarray(a).resize((N,N),Image.BOX).save(out+'/nik.webp',quality=82,method=6);print(os.path.getsize(out+'/nik.webp'))
if len(sys.argv)>2:
    L=np.array([-.55,-.62,.55]);L/=np.linalg.norm(L);n=np.stack([-gx/l,-gy/l,1/l],-1);s=np.clip(n@L,0,1)*b*2.;hv=np.array([0,0,1.])+L;hv/=np.linalg.norm(hv);sp=np.clip(n@hv,0,1)**40*.5*b
    C=np.stack([s*.62+sp,s*.26+sp*.9,s*.16+sp*.8],-1);gl=np.clip((.20-b)/.20,0,1)[...,None];C=C+gl*np.array([.9,.30,.05]);im=Image.fromarray((np.clip(C,0,1)**(1/2.2)*255).astype(np.uint8));r=Image.new('RGB',(1536,768));r.paste(im.resize((768,768)),(0,0));r.paste(im.crop((0,0,512,512)).resize((768,768)),(768,0));r.save(sys.argv[2],quality=90)

#!/usr/bin/env python3
# 地下の岩の絵（つながる 1024 角）を作る。python3 iwa.py 出力の入れ物   → iwa.webp
# 赤・緑は面の傾き、青は明るさ（くぼみと割れ目は暗く、出っぱった角は明るい）。岩肌は、割れてできた平らな面の集まり：点ごとに傾いた面を置き、いちばん高い面だけを残す
import sys,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image
N=1024;out=sys.argv[1] if len(sys.argv)>1 else '.';rng=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 12)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
fx=np.fft.fftfreq(N)*N
def noise(lo,hi,b,ax=1.,ay=1.):
    f=np.sqrt((fx[None]*ax)**2+(fx[:,None]*ay)**2);w=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**b,0)
    v=np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))*w).real;return ((v-v.mean())/v.std()).astype(np.float32)
def warp(a,dx,dy,o=1):return map_coordinates(a,[(yy*N+dy)%N,(xx*N+dx)%N],order=o,mode='wrap')
# n 個の点。面の傾き sl、段の高さ st（点の間かくに対する割合）、横長さ wd。返すのは高さ（1＝絵の一辺）と、割れ目までの近さ、面の番号
def facets(n,sl,st,wd,k=7):
    c=1/np.sqrt(n);p=rng.random((n,2));r=int(np.ceil(np.sqrt(wd)*2))/2 # 横に wd 倍のばした所で、いちばん近い点を探す
    s=np.array([np.sqrt(wd),1/np.sqrt(wd)]);P=np.concatenate([p+[i,j] for i in (-1,0,1) for j in (-1,0,1)])*s;t=cKDTree(P)
    q=np.stack([yy.ravel(),xx.ravel()],1)*s;d,i=t.query(q,k=k);d=d.astype(np.float32);g=rng.normal(0,sl,(n,2)).astype(np.float32);a=(rng.random(n).astype(np.float32)-.5)*st*c
    dv=(q[:,None,:]-P[i]).astype(np.float32);j=i%n;z=a[j]+dv[...,0]*g[j,0]+dv[...,1]*g[j,1]-(d*d)*(.55/c);o=np.sort(z,1);b=np.argmax(z,1);return o[:,-1].reshape(N,N),((o[:,-1]-o[:,-2])/c).reshape(N,N),(np.take_along_axis(j,b[:,None],1)[:,0].reshape(N,N)*.6180339)%1
w1x,w1y=noise(2,26,1.5)*9,noise(2,26,1.5)*9
hA,eA,iA=facets(17,.30,.9,1.8);hB,eB,iB=facets(95,.50,.8,1.7);hC,eC,iC=facets(620,.55,.8,1.4);hD,eD,iD=facets(3600,.55,.7,1.2)
W=lambda a:warp(a,w1x,w1y)
hA,eA,hB,eB,hC,eC,hD,eD=[W(a) for a in (hA,eA,hB,eB,hC,eC,hD,eD)];tA=warp(iA.astype(np.float32),w1x,w1y,0);tB=warp(iB.astype(np.float32),w1x,w1y,0)
mk=np.clip(.62+.55*noise(2,9,1.),0,1);mk2=np.clip(.55+.6*noise(3,14,.9),0,1) # 割れ方が細かい所と、なめらかな所
fin=noise(60,460,.75);mid=noise(8,60,1.1)
cA=np.exp(-(eA/.035)**2)*np.clip(.55+.6*noise(2,10,1.),0,1);cB=np.exp(-(eB/.045)**2)*np.clip(.18+.6*noise(3,16,1.),0,1)
h=hA*.95+hB*.95*(.45+.55*mk)+hC*.85*mk*mk2+hD*.55*mk2*mk+mid*.0016+fin*.00042*(.5+mk2)-cA*.016-cB*.0075
h=gaussian_filter(h,.7,mode='wrap')*.29
G=lambda s:gaussian_filter(h,s,mode='wrap')
ao=1+np.clip((h-G(4))*70,-.40,.22)+np.clip((h-G(16))*34,-.38,.24)+np.clip((h-G(52))*17,-.30,.20)
ao=ao*(1-.50*cA)*(1-.34*cB)*(1+(tA-.5)*.16+(tB-.5)*.20)*(1+.05*noise(80,500,.4)+.07*noise(4,40,1.))
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*N;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*N;l=np.sqrt(gx*gx+gy*gy+1);print('傾き',np.sqrt((gx*gx+gy*gy).mean()),'明るさ',ao.mean(),ao.std(),np.percentile(ao,[2,25,50,75,98]).round(2))
b=np.clip(ao/ao.mean()*.56,0.02,1)
a=np.stack([(-gx/l*.5+.5)*255,(-gy/l*.5+.5)*255,b*255],-1).clip(0,255).astype(np.uint8);Image.fromarray(a).save(out+'/iwa.webp',quality=80,method=6)
import os;print(os.path.getsize(out+'/iwa.webp'))
if len(sys.argv)>3: # 下見：斜めの光
    L=np.array([-.55,-.62,.55]);L/=np.linalg.norm(L);n=np.stack([-gx/l,-gy/l,1/l],-1);s=np.clip(n@L,0,1)*b*2.2;S=np.stack([s*1.0,s*.95,s*.88],-1);im=Image.fromarray((np.clip(S,0,1)**(1/2.2)*255).astype(np.uint8));r=Image.new('RGB',(1536,768));r.paste(im.resize((768,768)),(0,0));r.paste(im.crop((0,0,512,512)).resize((768,768)),(768,0));r.save(sys.argv[3],quality=90)

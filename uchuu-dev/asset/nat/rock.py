# 岩の絵（つながる 1024 角）と、その凹凸の絵を作る。使い方: python3 rock.py 出力の入れ物
# 出力: rock.webp（色は平方根で保存）、rock_n.webp（向きの絵。青は使わず、窪みの暗さを入れる）
import sys,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image
N=1024;out=sys.argv[1] if len(sys.argv)>1 else '.';rng=np.random.default_rng(71)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
fx=np.fft.fftfreq(N)*N;fr=np.sqrt(fx[None]**2+fx[:,None]**2)
def noise(lo,hi,b,ax=1.,ay=1.):   # lo〜hi 回くり返す波だけの雑音（端がつながる）
    f=np.sqrt((fx[None]*ax)**2+(fx[:,None]*ay)**2);w=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**b,0)
    v=np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))*w).real;return ((v-v.mean())/v.std()).astype(np.float32)
def warp(a,dx,dy):return map_coordinates(a,[(yy*N+dy)%N,(xx*N+dx)%N],order=1,mode='wrap')
def cells(n):   # 割れ目：点までの近さの 1 番目と 2 番目の差
    p=rng.random((n,2));t=cKDTree(p,boxsize=1.);d,i=t.query(np.stack([yy.ravel(),xx.ravel()],1).astype(np.float64)%1.,k=2);return ((d[:,1]-d[:,0]).reshape(N,N)*np.sqrt(n)).astype(np.float32),(i[:,0].reshape(N,N)*.618033)%1
wx,wy=noise(2,40,1.3)*13,noise(2,40,1.3)*13
c1,i1=cells(26);c1=warp(c1,wx,wy);i1=map_coordinates(i1.astype(np.float32),[(yy*N+wy)%N,(xx*N+wx)%N],order=0,mode='wrap')
c2,i2=cells(190);c2=warp(c2,wx*.6,wy*.6);i2=map_coordinates(i2.astype(np.float32),[(yy*N+wy*.6)%N,(xx*N+wx*.6)%N],order=0,mode='wrap')
big=noise(1,10,1.);mid=noise(6,70,1.05);fine=noise(40,360,.7);gr=noise(150,512,.2)
crack1=np.exp(-(c1/.045)**2)*np.clip(.6+.5*noise(3,18,1),0,1);crack2=np.exp(-(c2/.05)**2)*np.clip(.15+.55*noise(3,24,1),0,1)
# 高さ：割れた面ごとに少し段と傾きが付く
h=(i1-.5)*.55+(i2-.5)*.22+mid*.16+fine*.055-crack1*.8-crack2*.35
h=gaussian_filter(h,.8,mode='wrap')
# 色
v=.215*(1+.10*big+.13*mid+.10*fine+.09*gr+(i1-.5)*.30+(i2-.5)*.14);v=np.clip(v,.03,.6)*(1-.72*crack1)*(1-.45*crack2)
hue=noise(2,14,1.1);rgb=np.stack([v*(1.05+.05*hue),v*(1.0+.01*hue),v*(.925-.05*hue)],-1)
pit=np.clip((noise(60,300,.3)-1.9)*1.6,0,1);rgb*=(1-.45*pit)[...,None]
# 地衣：ふちのはっきりした、うすい灰緑と、少しの黄土
def spots(n,lo,hi,seed):
    r=np.random.default_rng(seed);m=np.zeros((N,N),np.float32);jag=noise(12,120,.9)*.16
    for _ in range(n):
        cx,cy,R=r.random(),r.random(),r.uniform(lo,hi);dx=np.abs(xx-cx);dy=np.abs(yy-cy);d=np.hypot(np.minimum(dx,1-dx),np.minimum(dy,1-dy))/R*(1+jag)
        e=np.clip((1-d)*7,0,1);m=np.maximum(m,e*np.where(d<.62,.62,1.))
    return m
L1=spots(34,.008,.045,3)*np.clip(.75+.3*fine,0,1);L2=spots(12,.006,.024,4)*np.clip(.75+.3*fine,0,1)
for L,c in ((L1,(.40,.41,.33)),(L2,(.42,.30,.10))):rgb=rgb*(1-L[...,None]*.62)+np.array(c)*(L*.62)[...,None]
rgb=np.clip(rgb*(1+.10*gr[...,None]*.6),0.004,1).astype(np.float32)
print('平均の明るさ',rgb.mean((0,1)).round(3))
Image.fromarray((np.sqrt(rgb)*255+.5).astype(np.uint8)).save(out+'/rock.webp',quality=78,method=6)
h=h+L1*.05
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5;k=6.5
nx,ny,nz=-gx*k,-gy*k,np.ones_like(h);l=np.sqrt(nx*nx+ny*ny+1);ao=np.clip(1+(h-gaussian_filter(h,14,mode='wrap'))*.9,.25,1)
Image.fromarray(np.stack([(nx/l*.5+.5)*255,(ny/l*.5+.5)*255,ao*255],-1).clip(0,255).astype(np.uint8)).resize((512,512),Image.BOX).save(out+'/rock_n.webp',quality=84,method=6)

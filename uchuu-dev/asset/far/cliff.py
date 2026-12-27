# がけの岩の絵（26m 四方、くり返せる）→ uchuu/fp/x/cliff.webp
# R 明るさ、G 左右の向き、B 上下の向き、A くぼみ（暗い所ほど 0）
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
S=1024; R=np.random.RandomState(12); O='/home/claude/asset/work/out/x/'
yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/S
def noise(f,seed,ax=1.):  # くり返せる、なめらかな雑音
    r=np.random.RandomState(seed); F=np.fft.fft2(r.randn(S,S)); ky=np.fft.fftfreq(S)*S; kx=np.fft.fftfreq(S)*S; k=np.hypot(kx[None]*ax,ky[:,None]); F*=np.exp(-(k/f)**2)*(k>0); a=np.fft.ifft2(F).real; return ((a-a.mean())/a.std()).astype(np.float32)
def fbm(f,seed,o=5,ax=1.):
    a=0;w=1;t=0
    for i in range(o): a=a+noise(f*2**i,seed+i,ax)*w;t+=w*w;w*=.55
    return a/np.sqrt(t)
def cells(nx,ny,seed,wx,wy):  # 割れた岩のかたまり：かたまりごとに高さと傾きがちがう
    r=np.random.RandomState(seed); gx,gy=np.meshgrid(np.arange(nx),np.arange(ny)); p=np.stack([((gx+.5*(gy%2)+r.uniform(-.42,.42,gx.shape))/nx)%1,((gy+r.uniform(-.38,.38,gy.shape)+.5)/ny)%1],-1).reshape(-1,2)
    asp=np.array([nx/ny if ny>nx else 1.,1.]); X=(xx+wx)%1; Y=(yy+wy)%1; sx=ny/nx if False else 1.
    k=np.array([1.,ny/nx]); q=np.stack([X.ravel(),Y.ravel()*k[1]],-1); P=p*k; t=cKDTree(P%np.array([1.,k[1]]),boxsize=[1.,k[1]]); d,i=t.query(q%np.array([1.,k[1]]),k=2,workers=-1)
    e=((d[:,1]-d[:,0])*nx).reshape(S,S); i0=i[:,0]; dx=q[:,0]-P[i0,0]; dx-=np.round(dx); dy=q[:,1]-P[i0,1]; dy-=np.round(dy/k[1])*k[1]
    n=len(P); hh=r.uniform(-1,1,n); gx=r.normal(0,1,n); gy=r.normal(0,1,n); h=(hh[i0]+(gx[i0]*dx+gy[i0]*dy)*nx*.9).reshape(S,S).astype(np.float32); return h,e.astype(np.float32),hh[i0].reshape(S,S).astype(np.float32)
w1=fbm(5,1)*.012; w2=fbm(6,20)*.010
h1,e1,c1=cells(5,9,3,w1,w2); h2,e2,c2=cells(13,22,4,w1*.8+noise(30,40)*.0018,w2); h3,e3,c3=cells(34,48,5,w1*.5,w2+noise(60,41)*.001)
crack=lambda e,w:1-np.clip(e/w,0,1)
# 地層：厚さのちがう層が、段になって出たり引っこんだりする
ly=(yy+fbm(3,60,3)*.010)%1; ed=np.sort(R.uniform(0,1,11)); st=np.zeros((S,S),np.float32)
for i,a in enumerate(ed):
    b=ed[(i+1)%len(ed)]+(1 if i==len(ed)-1 else 0); u=(ly-a)%1; th=b-a; m=u<th; st[m]=(R.uniform(-1,1)+(.9*(u[m]/th)))  # 層の下ほど張り出す
st=gf(st,1.2,mode='wrap')
H=st*.55+h1*.62+h2*.27+h3*.10+fbm(24,80,5)*.10-crack(e1,.10)*.75-crack(e2,.12)*.32-crack(e3,.16)*.10
Hs=gf(H,.8,mode='wrap'); gx=(np.roll(Hs,-1,1)-np.roll(Hs,1,1)); gy=(np.roll(Hs,-1,0)-np.roll(Hs,1,0)); K=7.5
nx=-gx*K; ny=gy*K; l=np.sqrt(nx*nx+ny*ny+1); nx/=l; ny/=l
cav=np.clip(.80+(H-gf(H,14,mode='wrap'))*.75,0,1)*np.clip(.86+(H-gf(H,44,mode='wrap'))*.30,0,1)*(1-crack(e1,.07)*.6)*(1-crack(e2,.09)*.45)
lum=np.clip(.50+c1*.05+c2*.09+c3*.07+fbm(60,90,4)*.075+st*.05-crack(e2,.10)*.12,0.05,1)
o=np.stack([lum,nx*.5+.5,ny*.5+.5,np.clip(cav,.08,1)],-1); Image.fromarray((o*255+.5).astype(np.uint8),'RGBA').save(O+'cliff.webp',quality=58,method=6,exact=True,alpha_quality=55)
sh=np.clip(nx*-.45+ny*.55+np.sqrt(np.clip(1-nx*nx-ny*ny,0,1))*.7,0,1)*lum*cav*1.9; Image.fromarray((np.clip(sh,0,1)*255).astype(np.uint8)).save('/tmp/w/tree/cliff.png')
import os; print(os.path.getsize(O+'cliff.webp')//1024,'KB')

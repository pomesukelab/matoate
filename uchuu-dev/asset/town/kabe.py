# 円の壁（part_zen.js）の樹脂の面：縦に流れて固まった筋と、その間に張った、うすい膜。赤緑＝でこぼこの向き、青＝膜のうすさ（光の通りやすさ）
# 使い方：python3 kabe.py ../../../uchuu/fp/nu/kabe.webp   1024×1024、左右も上下もつながる。1 枚が 6.4m 四方
import sys,numpy as np
from PIL import Image
S=1024
yy,xx=np.mgrid[0:S,0:S]/S
def grad(seed,nx,ny):
    r=np.random.RandomState(seed);a=r.rand(ny,nx)*2*np.pi;return np.cos(a),np.sin(a)
def perlin(u,v,nx,ny,seed): # 一回りが nx×ny の、つながるノイズ
    gx,gy=grad(seed,nx,ny);X=u*nx;Y=v*ny;i=np.floor(X).astype(int);j=np.floor(Y).astype(int);fx=X-i;fy=Y-j
    sx=fx*fx*fx*(fx*(fx*6-15)+10);sy=fy*fy*fy*(fy*(fy*6-15)+10)
    def d(a,b):
        ii=(i+a)%nx;jj=(j+b)%ny;return gx[jj,ii]*(fx-a)+gy[jj,ii]*(fy-b)
    n0=d(0,0)*(1-sx)+d(1,0)*sx;n1=d(0,1)*(1-sx)+d(1,1)*sx;return (n0*(1-sy)+n1*sy)*1.5
def fbm(u,v,nx,ny,seed,o=4,g=.5):
    s=0;a=1;t=0
    for k in range(o):s=s+a*perlin(u,v,nx<<k,ny<<k,seed+k*17);t+=a;a*=g
    return s/t
def worley(u,v,nx,ny,seed): # いちばん近い点と、2 番目に近い点までの遠さ（縦長のますで）
    r=np.random.RandomState(seed);P=r.rand(ny,nx,2)*.86+.07;X=u*nx;Y=v*ny;i=np.floor(X).astype(int);j=np.floor(Y).astype(int);f1=np.full(u.shape,9.);f2=np.full(u.shape,9.);idv=np.zeros(u.shape)
    H=r.rand(ny,nx)
    for a in (-1,0,1):
        for b in (-1,0,1):
            ii=(i+a)%nx;jj=(j+b)%ny;dx=i+a+P[jj,ii,0]-X;dy=j+b+P[jj,ii,1]-Y;d=np.hypot(dx,dy*.82);m=d<f1;f2=np.where(m,f1,np.minimum(f2,d));idv=np.where(m,H[jj,ii],idv);f1=np.where(m,d,f1)
    return f1,f2,idv
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# 下へ流れるゆがみ
wx=fbm(xx,yy,3,2,1)*.085+fbm(xx,yy,9,5,5)*.022;wy=fbm(xx,yy,4,3,9)*.10
u=(xx+wx)%1;v=(yy+wy)%1
# 膜のます：大きい物（縦長）と、その中の小さい物
f1,f2,c1=worley(u,v,8,2,21);e1=f2-f1
g1,g2,c2=worley((u+wx*.6)%1,(v+wy*.5)%1,19,6,33);e2=g2-g1
q=e1+.05*fbm(xx,yy,24,6,40);w=.07+.13*ss(-.25,.35,fbm(xx,yy,5,2,44));rope=np.sqrt(np.clip(1-(q/w)**2,0,1)) # 太い筋（丸い。所によって太さがちがう）
net=np.sqrt(np.clip(1-(e2/.075)**2,0,1))*ss(.06,.30,e1+.05) # 細い網
drip=np.clip(fbm(u,v,34,3,52,3)*1.5+.15,0,1)**2 # 縦の細かな流れ
pore=(1-ss(.03,.13,g1))*(c2>.80) # ところどころの穴
h=.62*rope*(.5+4*w)+.17*net*(1-rope)-.25*ss(.0,.6,e1)+.16*drip*(.4+rope)+.05*fbm(xx,yy,16,12,60,5)-.30*pore-.22*ss(.0,.5,f1)*0
# 光の通りやすさ：膜のまん中がいちばん。ますごとに、厚さがちがう
th=(1-rope)*ss(.0,.45,q-w*.7)*(1-.8*net)*(.42+.58*c1)*(.62+.38*c2)*(1-.35*drip)
th=th*(.78+.5*fbm(xx,yy,5,4,70,3))+.10*pore
th=np.clip(th,0,1);th=th/np.percentile(th,99.3)
gy,gx=np.gradient(np.pad(h,4,mode='wrap'));gx=gx[4:-4,4:-4];gy=gy[4:-4,4:-4]
k=12.;nx=-gx*k;ny=-gy*k;l=np.sqrt(nx*nx+ny*ny+1);nx/=l;ny/=l
o=np.stack([nx*.5+.5,ny*.5+.5,np.clip(th,0,1)],-1);im=Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8));im.save(sys.argv[1],quality=88,method=6)
if len(sys.argv)>2: # 下見：膜の光と、斜めからの光
    L=np.clip(nx*.5+ny*-.45+np.sqrt(np.clip(1-nx*nx-ny*ny,0,1))*.72,0,1);b=np.stack([L*.34+th**2*.55,L*.36+th**2*.85,L*.38+th**2*.98],-1)
    b=np.concatenate([b,b],1);Image.fromarray((np.clip(b,0,1)**.8*255).astype(np.uint8)).resize((1400,700)).save(sys.argv[2],quality=90)

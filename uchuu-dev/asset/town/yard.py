# 住宅地の庭の絵（part_yard.js）。横 6.4m でくり返す帯を縦に 4 本（それぞれ高さ 1.6m）：砂利、無地のコンクリート、土、葉
# 色は形の側（頂点の色）で付けるので、ここは明るい灰色のもようだけを描く。使い方: python3 yard.py → uchuu/fp/x/gy.webp
import numpy as np, os
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
W=512; H=128; PX=W/6.4
def noise(h,w,sy,sx,seed):                       # 横につながる、なめらかなむら（-1〜1）
    r=np.random.default_rng(seed); g=r.standard_normal((max(2,int(np.ceil(h/sy))+2),max(2,int(round(w/sx))))); g=np.concatenate([g,g[:,:2]],1)
    y=np.arange(h)/sy; x=np.arange(w)/w*(g.shape[1]-2); yi=y.astype(int); xi=x.astype(int); fy=(y-yi)[:,None]; fx=(x-xi)[None]
    fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx); a=g[yi][:,xi]*(1-fx)+g[yi][:,xi+1]*fx; b=g[yi+1][:,xi]*(1-fx)+g[yi+1][:,xi+1]*fx
    return np.clip((a*(1-fy)+b*fy)*.6,-1,1)
def stones(n,seed,gap):                          # 上下左右につながる小石
    r=np.random.default_rng(seed); p=np.column_stack([r.uniform(0,H,n),r.uniform(0,W,n)]); q=np.concatenate([p+[a,b] for a in (-H,0,H) for b in (-W,0,W)]); t=cKDTree(q)
    yy,xx=np.mgrid[0:H,0:W]; d,i=t.query(np.column_stack([yy.ravel()+.5,xx.ravel()+.5]),k=2); e=(d[:,1]-d[:,0]).reshape(H,W); i=i[:,0].reshape(H,W)%n
    v=r.normal(.74,.10,n)[i]; dy=(yy+.5-q[:,0].reshape(9,n)[4][i]); dy=(dy+H/2)%H-H/2
    return v*(1-.10*np.clip(dy/5,-1,1))*(gap+(1-gap)*np.clip(e/1.5,0,1))
out=np.zeros((512,W))
g=stones(6400,3,.60); out[0:128]=g*(1+.06*noise(H,W,40,60,4))                                              # 1 砂利
r=np.random.default_rng(7); out[128:256]=.86+.020*r.standard_normal((H,W))+.030*noise(H,W,30,45,8)+.015*noise(H,W,5,6,9)   # 2 コンクリート
q=.62+.13*noise(H,W,16,20,13)+.10*noise(H,W,5,6,14)+.07*noise(H,W,2.2,2.4,15)+.03*np.random.default_rng(16).standard_normal((H,W)); e=stones(900,12,.0); out[256:384]=np.where(e>.86,.92,q)*np.where(noise(H,W,4,5,17)<-.55,.80,1)   # 3 土
K=3; im=Image.new('L',(W*K*2,H*K*2),40); d=ImageDraw.Draw(im); r=np.random.default_rng(21); n=5200                 # 4 葉：暗い下から明るい上へ重ねる
for k in range(n):
    t=k/n; x,y=r.uniform(0,W),r.uniform(0,H); a=r.uniform(0,2*np.pi); l=r.uniform(3.0,5.6); w=l*r.uniform(.34,.5); v=int(np.clip(58+150*t**1.25+r.normal(0,20),30,250)); c,z=np.cos(a),np.sin(a)
    for ox in (0,W) if x<W else (0,):
        for oy in (0,H):
            P=[((x+ox+c*u*l-z*q*w)*K,(y+oy+z*u*l+c*q*w)*K) for u,q in ((-1,0),(-.3,1),(.4,.8),(1,0),(.4,-.8),(-.3,-1))]; d.polygon(P,fill=v)
            d.line([P[0],P[3]],fill=max(20,v-34),width=2)
a=np.asarray(im,np.float64)/255; L=a[H*K//2:H*K//2+H*K,W*K//2:W*K//2+W*K].reshape(H,K,W,K).mean((1,3)); out[384:512]=np.clip(L*1.12,0,1)
im=Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8)).convert('RGB'); D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x/gy.webp'); im.save(D,quality=84,method=6); print(os.path.getsize(D)//1024,'KB',out.reshape(4,-1).mean(1).round(2))

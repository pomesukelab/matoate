# 住宅地の家の絵（part_house.js）。横 6.4m でくり返す帯を縦に 6 本：サイディング、塗り壁、瓦、スレート、タイル、太陽電池
# 色は形の側（頂点の色）で付けるので、ここは明るい灰色のもようだけを描く。使い方: python3 house.py → uchuu/fp/x/hs.webp
import numpy as np, os
from PIL import Image
W=1024; rng=np.random.default_rng(11); PX=W/6.4
def noise(h,w,sy,sx,seed):                       # 横につながる、なめらかなむら（-1〜1）
    r=np.random.default_rng(seed); g=r.standard_normal((max(2,int(np.ceil(h/sy))+2),max(2,int(round(w/sx))))); g=np.concatenate([g,g[:,:2]],1)
    y=np.arange(h)/sy; x=np.arange(w)/w*(g.shape[1]-2); yi=y.astype(int); xi=x.astype(int); fy=(y-yi)[:,None]; fx=(x-xi)[None]
    fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx); a=g[yi][:,xi]*(1-fx)+g[yi][:,xi+1]*fx; b=g[yi+1][:,xi]*(1-fx)+g[yi+1][:,xi+1]*fx
    return np.clip((a*(1-fy)+b*fy)*.6,-1,1)
out=np.ones((1024,W,3),np.float64)
def put(y0,L,tint=(1,1,1)): out[y0:y0+L.shape[0]]=np.clip(L,0,1)[...,None]*np.array(tint)
# 1 サイディング：高さ 2.9m に 16 枚。板の下に影、上に細い光、3.2m ごとに縦の継ぎ目
H=320; y=np.arange(H)[:,None]; x=np.arange(W)[None]; L=np.full((H,W),.90); p=y%20
L+=.035*(1-p/19.); L=np.where(p>=18,L*.70,L); L=np.where(p==17,L*.90,L); L=np.where(p==0,L*1.05,L)
b=np.random.default_rng(3).normal(0,.012,(16,2)); L*=1+np.repeat(np.repeat(b,20,0),512,1)
for s in (0,512): L[:,s:s+2]*=.74; L[:,s+2:s+3]*=1.03
L*=1+.030*noise(H,W,90,120,5)+.012*noise(H,W,3,40,6); L*=1-.09*np.clip((y-262)/58,0,1)**1.5*(.6+.4*noise(H,W,60,30,8)); put(0,L)
# 2 塗り壁：細かいざらつき
H=160; L=.885+.018*np.random.default_rng(9).standard_normal((H,W))+.020*noise(H,W,2.2,2.2,10)+.030*noise(H,W,60,90,12); put(320,L)
# 3 瓦：8 段 × 0.28m、横 24 枚。まん中が山、右のふちが谷、段の下に影
H=256; tw=W/24; y=np.arange(H)[:,None]; r=y//32; q=(y%32)/32.; t=((x/tw)%1); c=(x//tw).astype(int)
prof=.80+.17*np.sin(np.clip(t/.78,0,1)*np.pi)**.8; prof=np.where(t>.78,.56+.20*np.abs((t-.89)/.11),prof)
L=np.repeat(prof,H,0)*(1.03-.10*q); L=np.where(q>.88,L*.50,L); L=np.where((q>.80)&(q<=.88),L*1.12,L); L=np.where(q<.10,L*.74,L)
v=np.random.default_rng(21).normal(0,.045,(8,25)); L*=1+v[r[:,0]][:,c[0]]; L*=1+.05*noise(H,W,40,60,22); put(480,L)
# 4 スレート：8 段 × 0.2m。縦の切れ目は段ごとにばらばら
H=128; L=np.full((H,W),.80); g=np.random.default_rng(31)
for k in range(8):
    cut=np.sort(g.uniform(0,W,26).astype(int)); e=np.concatenate([[0],cut,[W]])
    for a,bb in zip(e[:-1],e[1:]): L[k*16:k*16+16,a:bb]*=1+g.normal(0,.05); 
    for a in cut: L[k*16:k*16+14,a:a+1]*=.70
    L[k*16+14:k*16+16]*=.58; L[k*16]*=1.10
L*=1+.05*noise(H,W,30,40,33)+.03*np.random.default_rng(34).standard_normal((H,W)); put(736,L)
# 5 タイル：横 0.2m × 高さ 0.071m（14 段で 1m）、目地
H=96; L=np.full((H,W),.62); g=np.random.default_rng(41); bh=H/14
for k in range(14):
    y0=int(round(k*bh)); y1=int(round((k+1)*bh))-1; o=16 if k%2 else 0
    for i in range(32):
        a=(i*32+o)%W; s=.86+g.normal(0,.055); L[y0:y1,a:a+30]=s
        if a+30>W: L[y0:y1,0:a+30-W]=s
L*=1+.03*np.random.default_rng(42).standard_normal((H,W)); put(864,L)
# 6 太陽電池：縦 1m、横 1.6m の板。こい紺に、細い線と、銀のふち
H=64; y=np.arange(H)[:,None]; S=np.zeros((H,W,3)); S[:]=np.array([20,30,58])/255.
cx=(x%256); cell=((cx%25.6)<1)|((y%10.7)<1); S[np.broadcast_to(cell,(H,W))]=np.array([62,76,108])/255.
S*=1+.10*noise(H,W,20,25.6,51)[...,None]; e=(cx<4)|(cx>=252)|(y<3)|(y>=61); S[np.broadcast_to(e,(H,W))]=np.array([168,172,178])/255.; out[960:1024]=S
im=Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8)); D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x/hs.webp'); im.save(D,quality=86,method=6); print(os.path.getsize(D)//1024,'KB')

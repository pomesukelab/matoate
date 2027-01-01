# 作戦 32 の糸の絵（全部計算）：python3 ito32.py 出す所（省くと uchuu/fp/nu）
#   ito.jpg  まゆと糸の綱に巻きついた繊維。くり返して貼れる 512。R・G＝面の傾き、B＝糸の厚さ（0 はすきま）
#   maku.jpg 坑道をふさぐ糸の幕 1024。R＝こさ（すけ具合）、G＝糸の明るさ、B＝重なりのむら
import sys,os,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter
O=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/nu')
def ito():
    R=np.random.RandomState(32);S=2048;im=Image.new('F',(S,S),0.0);d=ImageDraw.Draw(im)
    # 下から上へ巻き重ねる。向きは、ほとんど横（体のまわり）で、左右に 14 度ずつ傾いた 2 組
    n=3400
    for i in range(n):
        t=i/n;fam=R.rand();a=(R.choice([-1,1])*math.radians(13)+R.randn()*math.radians(7)) if fam<.86 else R.uniform(-1,1)*math.radians(65)
        L=R.uniform(.35,1.25)*S;x0,y0=R.rand(2)*S;bow=R.randn()*.05*L;w=int(round(R.choice([2,3,3,4,5,7],p=[.20,.28,.22,.16,.10,.04])*(1.25-.35*t)))
        lv=.20+.62*t+R.uniform(-.13,.13);P=[]
        for k in range(17):
            u=k/16-.5;o=bow*(1-4*u*u)+math.sin(u*9+i)*.004*S;P.append((x0+math.cos(a)*u*L-math.sin(a)*o,y0+math.sin(a)*u*L+math.cos(a)*o))
        for dx in (-S,0,S):
            for dy in (-S,0,S):
                Q=[(x+dx,y+dy) for x,y in P]
                if max(q[0] for q in Q)<-9 or min(q[0] for q in Q)>S+9 or max(q[1] for q in Q)<-9 or min(q[1] for q in Q)>S+9: continue
                d.line(Q,fill=float(lv),width=w,joint='curve')
    h=np.asarray(im).copy();h=gaussian_filter(h,1.6,mode='wrap')
    # 大きなうねり（巻きの束）
    b=gaussian_filter(R.randn(S,S),(46,150),mode='wrap');b/=b.std();hh=h+.10*b
    def dn(a,k): return a.reshape(S//k,k,S//k,k).mean((1,3))
    H=dn(hh,2);gx=(np.roll(H,-1,1)-np.roll(H,1,1));gy=(np.roll(H,-1,0)-np.roll(H,1,0));k=3.0
    nx,ny=-gx*k,-gy*k;l=np.sqrt(1+nx*nx+ny*ny);nx/=l;ny/=l
    f=lambda a:a.reshape(512,2,512,2).mean((1,3));A=np.stack([f(nx)*.5+.5,f(ny)*.5+.5,np.clip(f(dn(h,2))*1.12,0,1)],-1)
    Image.fromarray((np.clip(A,0,1)*255+.5).astype('uint8')).save(os.path.join(O,'ito.jpg'),quality=86,subsampling=0);print('ito',A.mean((0,1)),A.std((0,1)))
def maku():
    R=np.random.RandomState(7);S=2048;a=np.zeros((S,S),np.float32);g=np.zeros((S,S),np.float32);c=S/2
    def layer(n,wd,lv,fn):
        im=Image.new('F',(S,S),0.0);d=ImageDraw.Draw(im)
        for i in range(n):
            P,k=fn(i);d.line(P,fill=float(lv*R.uniform(.55,1)*k),width=max(1,int(round(wd*R.uniform(.6,1.5)))),joint='curve')
        return np.asarray(im)
    def chord(i):
        # ふちからふちへ渡した糸。重みで、少したるむ
        t0=R.rand()*6.283;t1=t0+math.pi+R.randn()*.75;r=.74*S;p0=(c+math.cos(t0)*r,c+math.sin(t0)*r);p1=(c+math.cos(t1)*r,c+math.sin(t1)*r);s=abs(R.randn())*.05*S;return [(p0[0]+(p1[0]-p0[0])*k/24,p0[1]+(p1[1]-p0[1])*k/24+s*(1-(k/12-1)**2)) for k in range(25)],1
    def lace(i):
        # 糸と糸の間の、細かい横糸
        x,y=R.rand(2)*S;t=R.rand()*6.283;L=R.uniform(.02,.12)*S;s=R.randn()*.2*L;return [(x+math.cos(t)*L*(k/8-.5)-math.sin(t)*s*(1-(k/4-1)**2),y+math.sin(t)*L*(k/8-.5)+math.cos(t)*s*(1-(k/4-1)**2)) for k in range(9)],1
    A=[layer(900,3,.55,lace) for _ in range(5)];B=[layer(150,4,.8,chord) for _ in range(5)];C=[layer(26,11,1.0,chord) for _ in range(2)]
    for L in A+B+C: a=1-(1-a)*(1-np.clip(L,0,1)*.9);g=np.maximum(g*.96,L)
    fog=gaussian_filter(R.randn(S,S),70);fog/=fog.std();fog2=gaussian_filter(R.randn(S,S),(20,26));fog2/=fog2.std()
    sheet=np.clip(.40+.17*fog+.09*fog2,0,.86) # 糸がすき間なく重なった、うすい膜
    a=1-(1-gaussian_filter(a,.9))*(1-sheet);g=gaussian_filter(np.clip(.34+.5*g+.16*sheet,0,1),.8);f=lambda m:m.reshape(1024,2,1024,2).mean((1,3))
    I=np.stack([f(a),f(g),f(np.clip(.5+.22*fog+.1*fog2,0,1))],-1);Image.fromarray((np.clip(I,0,1)*255+.5).astype('uint8')).save(os.path.join(O,'maku.jpg'),quality=84,subsampling=0);print('maku',I.mean((0,1)),I.std((0,1)))
ito();maku()

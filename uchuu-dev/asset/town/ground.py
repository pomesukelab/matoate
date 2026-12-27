# スマホと PC の、足もとの地面の細かなもよう。どこをつないでも切れ目が出ない 512×512（2.5m 四方）を 4 枚、白黒で 1 枚の絵に並べる。
# 左上 アスファルト、右上 草、左下 舗装（0.5m の板）、右下 土と砂利。ゲームでは 4 枚を RGBA に詰めて、地面の色に「値×2」をかける（part_ground.js）
# 使い方: python3 ground.py → uchuu/fp/x/gd.webp
import numpy as np,os
from scipy import ndimage as nd
from PIL import Image,ImageDraw
N=512;PX=N/2.5;R=np.random.default_rng(77)
g=lambda a,s:nd.gaussian_filter(a,s,mode='wrap')
def nz(s,seed=None):
    r=R if seed is None else np.random.default_rng(seed);a=g(r.standard_normal((N,N)),s);return a/a.std()
def fit(a,sd,lo=.06,hi=.97): # 平均 0.5、ちらばり sd にそろえる
    a=(a-a.mean())/a.std()*sd+.5;a=np.clip(a,lo,hi);return np.clip(a+.5-a.mean(),0,1)
def voro(n,seed): # 端がつながるボロノイ：いちばん近い点と 2 番目までの距離、点の番号
    r=np.random.default_rng(seed);from scipy.spatial import cKDTree;P=r.random((n,2))*N;t=cKDTree(P,boxsize=N);y,x=np.mgrid[0:N,0:N];d,i=t.query(np.stack([x.ravel()+.5,y.ravel()+.5],1)%N,k=2);return d[:,0].reshape(N,N),d[:,1].reshape(N,N),i[:,0].reshape(N,N),r
# 大きなむらは入れない（2.5m ごとの繰り返しが見えるため）。大きなむらは、もとの地面の絵が持っている
# ---- アスファルト：骨材の粒、黒い結合材、少しのまだら
def asphalt():
    d1,d2,i,r=voro(30000,3);tone=r.random(30000)**1.6;st=np.clip((d2-d1)/1.3,0,1)*(.25+1.1*tone[i]);a=st*1.0+.22*nz(.6)+.12*nz(5);sp=g((R.random((N,N))>.9965).astype(float),.75);a+=sp*4.2-g((R.random((N,N))>.9975).astype(float),1.1)*7;return fit(a,.135)
# ---- 草：葉を 1 枚ずつ。奥（暗い）から手前（明るい）へ重ねる
def grass():
    S=2;W=N*S;a=np.full((N*S,N*S),.10,np.float32);r=np.random.default_rng(5);cl=(.45*nz(15,8)+.6*nz(7,9));im=Image.fromarray((a*255).astype(np.uint8));D=ImageDraw.Draw(im)
    for k in range(30000):
        t=k/30000;x,y=r.random()*W,r.random()*W;c=cl[int(y/S)%N,int(x/S)%N];l=(9+16*r.random())*S*(.8+.12*c);an=r.random()*6.28;b=an+r.normal()*.5;v=int(255*np.clip(.16+.62*t+.10*c+.10*r.normal(),.05,1));w=S+(r.random()<.45)
        for ox in (-W,0,W):
            for oy in (-W,0,W):
                X,Y=x+ox,y+oy
                if X<-l or Y<-l or X>W+l or Y>W+l:continue
                mx,my=X+np.cos(an)*l*.5,Y+np.sin(an)*l*.5;D.line([(X,Y),(mx,my),(mx+np.cos(b)*l*.5,my+np.sin(b)*l*.5)],fill=v,width=w)
    a=np.asarray(im,dtype=np.float32)/255;a=a.reshape(N,S,N,S).mean(axis=(1,3));return fit(a,.17)
# ---- 舗装：0.5m のコンクリートの板。板ごとの明るさ、目地、欠けた角、しみ、気泡
def paving():
    q=N/5;y,x=np.mgrid[0:N,0:N]+.5;u,v=x%q,y%q;e=np.minimum(np.minimum(u,q-u),np.minimum(v,q-v));j=nz(5,21)*.35;r=np.random.default_rng(9);T=np.clip(r.normal(size=(5,5)),-1.3,1.3)*.24;t=T[(y//q).astype(int),(x//q).astype(int)]
    a=t+.34*nz(.7,31)+.26*nz(2.4,32)+.30*nz(12,33);d1,d2,i,rr=voro(900,41);big=rr.random(900)<.35;a-=np.where(big[i],np.clip(1.7-d1,0,1),0)*2.0 # 気泡
    a+=np.clip(1-np.abs(e-3.0)/1.4,0,1)*.55;gr=np.clip(1.9+j-e,0,1);a=a*(1-gr)+gr*(-3.6+.5*nz(1.2,35));sp=np.clip(nz(11,51)-1.7,0,1);a-=sp*.9
    for _ in range(7):cx,cy,rr2=r.random()*N,r.random()*N,2.2+2.4*r.random();dx=(x-cx+N/2)%N-N/2;dy=(y-cy+N/2)%N-N/2;a-=np.clip(rr2-np.hypot(dx,dy*1.2),0,1)*1.3 # ガムの跡
    return fit(a,.125)
# ---- 土と砂利
def soil():
    from scipy.spatial import cKDTree
    r=np.random.default_rng(61);n=2600;P=r.random((n,2))*N;rad=2.2+7.5*r.random(n)**2.6;t=cKDTree(P,boxsize=N);y,x=np.mgrid[0:N,0:N]+.5;wx,wy=nz(3.2,64)*1.5,nz(3.2,65)*1.5;d,i=t.query(np.stack([(x+wx).ravel()%N,(y+wy).ravel()%N],1),k=5);h=np.sqrt(np.clip(1-(d/rad[i])**2,0,1))*rad[i];b=h.argmax(1);H=h[np.arange(len(b)),b].reshape(N,N);I=i[np.arange(len(b)),b].reshape(N,N);tn=r.normal(size=n)
    on=np.clip(H/1.6,0,1);sh=-(nd.sobel(g(H,.6),axis=1,mode='wrap')+nd.sobel(g(H,.6),axis=0,mode='wrap'))*.16;ao=g(on,2.6)-on;return fit(.40*nz(.8,71)+.40*nz(2.6,72)+.25*nz(9,73)+on*(.55+.55*tn[I])+sh-np.clip(ao,0,1)*2.6,.15)
if __name__=='__main__':
    A=[asphalt(),grass(),paving(),soil()];o=np.block([[A[0],A[1]],[A[2],A[3]]]);im=Image.fromarray((o*255+.5).astype(np.uint8));d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x/gd.webp');im.convert('RGB').save(d,quality=62,method=6);print(os.path.getsize(d)//1024,'KB',[round(float(a.mean()),3) for a in A]);im.save('/tmp/w/gd/gd.png') if os.path.isdir('/tmp/w/gd') else None

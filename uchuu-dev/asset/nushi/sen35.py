# 作戦 35 の溝の絵（全部計算）：python3 sen35.py 出す所（省くと uchuu/fp/nu）
#   tuti.webp 掘り上げた土 1024（4m 四方でくり返し）。RGB＝色（ルートをかけた値）
#   tutin.webp 同じ土の、R・G＝面の傾き、B＝くぼみの暗さ
#   siro.webp 溝にぬり固めた白い樹脂 512（3m 四方でくり返し）。R・G＝面の傾き、B＝厚さ（うすい所は光が弱い）
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
O=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/nu')
gf=lambda a,s:gaussian_filter(a,s,mode='wrap')
def nz(R,S,s):
    a=gf(R.randn(S,S),s);a-=a.mean();return a/a.std()
# 土のかたまり：点をばらまいて、いちばん近い点までの距離で、角ばった塊を作る（端はつながる）
def clod(R,S,n,ax=1.0):
    P=R.rand(n,2)*S;h=R.rand(n);from scipy.spatial import cKDTree
    Q=np.concatenate([P+[i*S,j*S] for i in(-1,0,1) for j in(-1,0,1)]);H=np.tile(h,9);t=cKDTree(Q)
    y,x=np.mgrid[0:S,0:S];w=S*.006;dx=gf(R.randn(S,S),S/90);dy=gf(R.randn(S,S),S/90);dx*=w/dx.std();dy*=w/dy.std()
    d,i=t.query(np.stack([(y+dy).ravel(),(x+dx).ravel()],-1),k=2);e=(d[:,1]-d[:,0]).reshape(S,S);return e,H[i[:,0]].reshape(S,S),d[:,0].reshape(S,S)
def down(a,k):
    s=a.shape[0]//k;return a.reshape((s,k,s,k)+a.shape[2:]).mean((1,3))
def nrm(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(1+gx*gx+gy*gy);return -gx/l,-gy/l
def save(n,A,q):
    Image.fromarray((np.clip(A,0,1)*255+.5).astype('uint8')).save(os.path.join(O,n),quality=q,method=6)
def tuti():
    R=np.random.RandomState(35);S=1536
    # 丸い塊：点をばらまき、点ごとの大きさの球の上の面だけを残す（大きい塊から細かい粒まで 5 段）。平たい片に見えないように、境目は下の段の粒で埋める
    from scipy.spatial import cKDTree
    yy0,xx0=np.mgrid[0:S,0:S];h=nz(R,S,S/15)*S*.0042+nz(R,S,S/46)*S*.0018;tone=np.zeros((S,S))
    for n,rs,wp,tn in((34000,.0036,.0012,.10),(8200,.0078,.0026,.16),(1900,.0150,.0052,.24),(330,.0300,.0100,.34),(46,.0560,.0180,.40)):
        P=R.rand(n,2)*S;rr=S*rs*(.45+.75*R.rand(n)**1.3);tc=R.rand(n)-.5;Q=np.concatenate([P+[i*S,j*S] for i in(-1,0,1) for j in(-1,0,1)]);k=cKDTree(Q)
        dx=nz(R,S,S*rs*.55)*S*wp;dy=nz(R,S,S*rs*.55)*S*wp;d,i=k.query(np.stack([(yy0+dy).ravel(),(xx0+dx).ravel()],-1));i%=n;d=d.reshape(S,S);r=rr[i].reshape(S,S);q=np.clip(1-(d/r)**2,0,1);dm=np.sqrt(q)*r*.62-r*.10
        lv=gf(h,S*rs*.5)+dm;m=np.clip((lv-h)/(r*.10+.5),0,1)*(q>0);h=h*(1-m)+np.maximum(lv,h)*m;tone=tone*(1-m)+tc[i].reshape(S,S)*tn*m
    h+=nz(R,S,1.5)*.34+nz(R,S,3.5)*.42;h=gf(h,.9);nx,ny=nrm(h,.62);ao=np.clip(.52+(h-gf(h,S*.010))*.085,0,1)*.62+np.clip(.55+(h-gf(h,S*.035))*.032,0,1)*.38
    # 色：しめった黒い土、乾いた茶、赤土の筋
    dry=np.clip(.44+.24*nz(R,S,S/20)+.16*np.tanh((h-gf(h,S/22))/(S*.006)),0,1)[...,None]
    c=np.array([.062,.045,.031])*(1-dry)+np.array([.168,.124,.083])*dry;red=np.clip(nz(R,S,S/9)*.7-.5,0,1)[...,None]*.45;c=c*(1-red)+np.array([.186,.100,.054])*red
    c=c*np.clip(1+tone*1.1+nz(R,S,1.2)*.07+nz(R,S,5)*.05,.4,1.7)[...,None]*(.30+1.02*ao[...,None])
    # 小石
    n=300
    for i in range(n):
        px,py=R.rand(2)*S;r=S*(.0016+.0052*R.rand()**2.4);b=int(r*2)+2;q=np.ix_(np.arange(int(py)-b,int(py)+b+1)%S,np.arange(int(px)-b,int(px)+b+1)%S);yy,xx=np.mgrid[-b:b+1,-b:b+1];a=R.rand()*3.14;u=(xx*np.cos(a)+yy*np.sin(a))/r;w=(-xx*np.sin(a)+yy*np.cos(a))/(r*(.55+.4*R.rand()));d=u*u+w*w;k=np.clip((1-d)*2.2,0,1);g=(.17+.24*R.rand())*np.array([1,.97,.90])*(.55+.55*np.clip(.6-.5*(u*.5+w*.7),0,1))[...,None];c[q]=c[q]*(1-k[...,None])+g*k[...,None]
        D=np.sqrt(np.clip(1-d,0,1));nx[q]=nx[q]*(1-k)+np.clip(u*np.cos(a)-w*np.sin(a),-1,1)*.75*k;ny[q]=ny[q]*(1-k)+np.clip(u*np.sin(a)+w*np.cos(a),-1,1)*.75*k
    # 根：細く曲がった線
    for i in range(70):
        p=R.rand(2)*S;t=R.rand()*6.28;L=int(S*(.03+.09*R.rand()));w=1+R.rand()*1.6
        for k in range(L):
            t+=R.randn()*.10;p=p+[np.sin(t),np.cos(t)];yy,xx=int(p[0]),int(p[1])
            for a in range(-2,3):
                for b in range(-2,3):
                    if a*a+b*b<=w*w*1.3:c[(yy+a)%S,(xx+b)%S]=np.array([.20,.15,.095])*(.8-.18*a)
    f=lambda a:np.asarray(Image.fromarray(a.astype('f4')).resize((1024,1024),Image.BOX)) if a.ndim==2 else np.stack([f(a[...,i]) for i in range(a.shape[2])],-1)
    C=f(c);print('土',C.mean((0,1)),np.percentile(C,[1,50,99]));save('tuti.webp',np.sqrt(np.clip(C,0,1)),80);save('tutin.webp',np.stack([f(nx)*.5+.5,f(ny)*.5+.5,f(ao)],-1),80)
def siro():
    # 樹脂：上から流れて固まった厚い層。たての流れ（y が深さ）、ふくらみ、泡の穴、細いひび
    R=np.random.RandomState(36);S=1024;h=np.zeros((S,S))
    y,x=np.mgrid[0:S,0:S];wx=nz(R,S,S/16)*S*.018
    for s,a in((26,.34),(12,.20),(6,.08)):
        n=gf(R.randn(S,S),(S/7,s));n/=n.std();h+=a*map_coordinates(n,[y,(x+wx)%S],order=1,mode='wrap')
    h+=.30*nz(R,S,S/20)+.10*nz(R,S,S/60);h=np.tanh(h*.9)
    e,c,_=clod(R,S,90);h=h*.8+.35*np.clip(e/(S*.045),0,1)**.5
    for i in range(520):
        px,py=R.rand(2)*S;r=S*(.0022+.010*R.rand()**3);b=int(r*1.6)+2;q=np.ix_(np.arange(int(py)-b,int(py)+b+1)%S,np.arange(int(px)-b,int(px)+b+1)%S);yy,xx=np.mgrid[-b:b+1,-b:b+1];d=np.sqrt(xx*xx+yy*yy)/r;h[q]+=np.where(d<1,-.34*(1-d*d),.10*np.exp(-((d-1.12)/.18)**2))
    h=gf(h,1.2);nx,ny=nrm(h,S*.016);t=np.clip((h-np.percentile(h,1))/(np.percentile(h,99)-np.percentile(h,1)),0,1);vein=np.exp(-(e/(S*.006))**2)*(.5+.5*c);t=np.clip(t*.9+.1-.38*vein,0,1)
    A=np.stack([down(nx,2)*.5+.5,down(ny,2)*.5+.5,down(t,2)],-1);print('樹脂',A.mean((0,1)),A.std((0,1)));save('siro.webp',A,84)
if __name__=='__main__':tuti();siro()

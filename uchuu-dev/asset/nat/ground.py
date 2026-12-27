# 森と渓谷の地面の絵（どれも端がつながる）を作る。使い方: python3 ground.py 出力の入れ物 [litter grass gravel]
# 出力: gl.webp（落ち葉）、gg.webp（草）、gv.webp（川原の石）… 色は平方根で保存。*_n.webp … 赤緑＝面の向き、青＝高さ
import sys,math,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from PIL import Image,ImageDraw
N=1024;out=sys.argv[1] if len(sys.argv)>1 else '.';want=sys.argv[2:] or ['litter','grass','gravel']
fx=np.fft.fftfreq(N)*N
def noise(rng,lo,hi,b):
    f=np.sqrt(fx[None]**2+fx[:,None]**2);w=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**b,0);v=np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))*w).real;return ((v-v.mean())/v.std()).astype(np.float32)
def save(name,rgb,h,k,q=76,nq=82):
    rgb=np.clip(rgb,.003,1);print(name,'平均の明るさ',rgb.mean((0,1)).round(3));Image.fromarray((np.sqrt(rgb)*255+.5).astype(np.uint8)).save(f'{out}/{name}.webp',quality=q,method=6)
    h=gaussian_filter(h,.7,mode='wrap');gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k;l=np.sqrt(gx*gx+gy*gy+1);lo,hi=np.percentile(h,[1,99]);H=np.clip((h-lo)/(hi-lo),0,1)
    Image.fromarray(np.stack([(-gx/l*.5+.5)*255,(-gy/l*.5+.5)*255,H*255],-1).clip(0,255).astype(np.uint8)).resize((512,512),Image.BOX).save(f'{out}/{name}_n.webp',quality=nq,method=6)
class Tile:   # 小さな絵を、端で折り返しながら重ねていく
    def __init__(s,rgb,h):s.c=rgb.astype(np.float32);s.h=h.astype(np.float32)
    def ix(s,x,y,n):return np.ix_((np.arange(n)+int(y)-n//2)%N,(np.arange(n)+int(x)-n//2)%N)
    def put(s,x,y,rgb,a,dh,sh=.35,so=2):
        n=a.shape[0]
        if sh>0:
            i=s.ix(x+so,y+so,n);s.c[i]*=(1-sh*a)[...,None]
        i=s.ix(x,y,n);s.c[i]=s.c[i]*(1-a[...,None])+rgb*a[...,None];s.h[i]=s.h[i]*(1-a*.55)+(s.h[i].max()*.55+dh)*a
def leaf(rng,n,kind):   # 落ち葉 1 枚：形、葉脈、反り
    yy,xx=(np.mgrid[0:n*2,0:n*2].astype(np.float32)+.5)/n-1;a=rng.random()*6.283;c,s=math.cos(a),math.sin(a);u=(xx*c+yy*s)/.93;v=(-xx*s+yy*c)/.93;t=(u+1)/2
    w=(.40 if kind==0 else .30 if kind==1 else .52)*rng.uniform(.8,1.15);edge=w*np.power(np.clip(np.sin(np.pi*np.clip(t,0,1)**(.8 if kind!=1 else .62)),0,1),.75)
    if kind==2:edge*=.72+.28*np.abs(np.cos(t*9.5))
    bend=rng.uniform(-.22,.22)*(u*u);v=v-bend;m=np.clip((edge-np.abs(v))*n*.9+.5,0,1)*(t>0)*(t<1);q=np.abs(v)/np.maximum(edge,.02)
    rib=np.exp(-(v/.030)**2)+.45*np.exp(-(((t*7-q*1.7)%1-.5)/.13)**2)*(q<.92);cu=rng.uniform(-.5,.5);sh=1+cu*v/np.maximum(w,.1)*.9+rng.uniform(-.25,.25)*u-.22*q*q
    f=lambda z:z.reshape(n,2,n,2).mean((1,3));return f(m),f(sh),f(rib*m),f((1-q*q)*m)
def litter():
    r=np.random.default_rng(11);f=noise(r,20,300,.7);b=noise(r,2,14,1);v=.030*(1+.35*f+.25*b);rgb=np.stack([v*1.35,v*1.0,v*.68],-1).clip(.004,1);T=Tile(rgb,f*.05)
    # 針葉
    im=Image.new('RGBA',(N*2,N*2),(0,0,0,0));d=ImageDraw.Draw(im)
    for i in range(15000):
        x,y,a,l=r.random()*N*2,r.random()*N*2,r.random()*6.283,r.uniform(14,38);k=r.uniform(.5,1.35);c=np.sqrt(np.clip(np.array([.150,.082,.036] if r.random()<.75 else [.10,.10,.04])*k,0,1))*255
        dx,dy=math.cos(a)*l,math.sin(a)*l
        for ox in (0,-N*2,N*2):
            for oy in (0,-N*2,N*2):
                if -40<x+ox<N*2+40 and -40<y+oy<N*2+40:d.line((x+ox,y+oy,x+ox+dx,y+oy+dy),fill=(int(c[0]),int(c[1]),int(c[2]),225),width=2 if k<1 else 3)
    A=np.asarray(im.resize((N,N),Image.BOX),np.float32)/255;al=A[...,3:];T.c=T.c*(1-al)+A[...,:3]**2*al;T.h+=al[...,0]*.10
    pal=[(.150,.078,.032),(.215,.118,.044),(.092,.052,.028),(.270,.170,.058),(.062,.038,.022),(.330,.215,.060),(.180,.075,.030),(.120,.098,.036)];pw=np.array([.24,.2,.2,.1,.14,.035,.06,.025]);pw/=pw.sum()
    lib=[(leaf(r,int(n),k)) for n in (15,18,21,25) for k in (0,1,2) for _ in range(16)]
    M=noise(r,2,9,.9)   # 葉のたまり方のむら
    for i in range(9500):
        x,y=r.random()*N,r.random()*N
        if M[int(y),int(x)]<r.uniform(-2.1,.7):continue
        a,sh,rib,dm=lib[r.integers(len(lib))];c=np.array(pal[r.choice(8,p=pw)])*r.uniform(.7,1.3);age=i/9500
        T.put(x,y,(c[None,None]*(sh.clip(.45,1.6)*(1+.32*rib))[...,None])*(.72+.38*age),a*.97,.05*dm+.035,.30,2)
    # 小枝
    for i in range(110):
        x,y,a=r.random()*N,r.random()*N,r.random()*6.283;L=int(r.uniform(16,70));w=r.uniform(1.4,3.4);c=np.array((.115,.080,.052))*r.uniform(.6,1.5)
        for k in range(L):
            a+=r.normal()*.05;x+=math.cos(a)*1.5;y+=math.sin(a)*1.5;n=9;yy,xx=np.mgrid[0:n,0:n]-n//2;q=(-(xx)*math.sin(a)+(yy)*math.cos(a));m=np.clip(w*(1-k/L*.5)*.5-np.hypot(xx,yy)*.5+.8,0,1);lit=.75+.5*np.clip(-q/w*.5+.5,0,1);T.put(x,y,c[None,None]*lit[...,None],m,.02,.10 if k%2==0 else 0,2)
    g=noise(r,3,20,1.1);k=np.clip((g-1.25)*1.4,0,1)*np.clip(.5+.4*noise(r,60,400,.5),0,1);T.c=T.c*(1-k[...,None]*.75)+np.array((.055,.085,.018))*(k*.75)[...,None]   # 苔
    occ=np.clip(1+(T.h-gaussian_filter(T.h,9,mode='wrap'))*1.6,.45,1.15);save('gl',T.c*occ[...,None],T.h,11)
def grass():
    r=np.random.default_rng(23);S=N*2;b=noise(r,3,18,1.);im=Image.new('RGB',(S,S));base=np.stack([.018*(1+.3*b),.026*(1+.3*b),.009*(1+.3*b)],-1).clip(.002,1);im=Image.fromarray((np.sqrt(base)*255).astype(np.uint8)).resize((S,S),Image.BILINEAR);d=ImageDraw.Draw(im)
    dry=noise(r,2,10,1.);n=60000
    for i in range(n):
        t=i/n;x,y=r.random()*S,r.random()*S;D=dry[int(y/2),int(x/2)];a=r.random()*6.283;l=r.uniform(16,46)*(.75+.5*t);w=r.uniform(2.2,5.2)
        if r.random()<.10+.10*max(D,0):c=np.array((.205,.170,.066))*r.uniform(.6,1.3)
        else:c=np.array((.052,.098,.016) if r.random()<.6 else (.082,.128,.026))*r.uniform(.6,1.45)*np.array((1+.16*D,1,1))
        c=c*(.38+.80*t);cv=r.normal()*.5;pts=[(x,y)]
        for k in range(3):a+=cv*.33;pts.append((pts[-1][0]+math.cos(a)*l/3,pts[-1][1]+math.sin(a)*l/3))
        for ox in ((0,S) if x<60 else (0,-S) if x>S-60 else (0,)):
            for oy in ((0,S) if y<60 else (0,-S) if y>S-60 else (0,)):
                for k in range(3):
                    q=np.sqrt(np.clip(c*(.62+.30*k),0,1))*255;d.line((pts[k][0]+ox,pts[k][1]+oy,pts[k+1][0]+ox,pts[k+1][1]+oy),fill=(int(q[0]),int(q[1]),int(q[2])),width=max(1,int(w*(1-k*.27)+.5)))
    C=(np.asarray(im.resize((N,N),Image.LANCZOS),np.float32)/255)**2;T=Tile(C,gaussian_filter(C[...,1],1.2,mode='wrap')*4)
    # 小さい丸い葉（クローバーなど）
    M=noise(r,3,12,1.)
    for i in range(3800):
        x,y=r.random()*N,r.random()*N
        if M[int(y),int(x)]<r.uniform(.2,2.):continue
        c=np.array((.058,.120,.026))*r.uniform(.7,1.4);a=r.random()*2.09
        for k in range(3):
            q=a+k*2.094;n=11;yy,xx=np.mgrid[0:n,0:n]-n//2;m=np.clip(4.4-np.hypot(xx,yy)*1.25,0,1);T.put(x+math.cos(q)*3.6,y+math.sin(q)*3.6,c[None,None]*(1.1-.05*np.hypot(xx,yy))[...,None],m*.95,.03,.22,1)
    save('gg',T.c*1.12,T.h,5)
def gravel():
    r=np.random.default_rng(37);yy,xx=np.mgrid[0:N,0:N].astype(np.float64);P=np.stack([xx.ravel(),yy.ravel()],1)
    v=.150*(1+.10*noise(r,2,16,1)+.13*noise(r,100,500,.2)+.07*noise(r,20,100,.6));rgb=np.stack([v*1.14,v*1.0,v*.80],-1);h=.03*noise(r,3,40,1.)
    pal=np.array([(.235,.225,.205),(.170,.165,.158),(.300,.285,.250),(.115,.112,.110),(.245,.195,.145),(.205,.150,.115),(.380,.370,.345),(.150,.160,.140)]);pw=np.array([.26,.22,.14,.12,.10,.05,.05,.06])
    def layer(cnt,R0,R1,keep,rise):
        nonlocal rgb,h
        p=r.random((cnt*3,2))*N;rad=R0+(R1-R0)*r.random(cnt*3)**2.2
        t=cKDTree(p,boxsize=N);ok=np.ones(len(p),bool)
        for i in np.argsort(-rad):
            if not ok[i]:continue
            for j in t.query_ball_point(p[i],rad[i]*1.75):
                if j!=i and rad[j]<=rad[i]and np.hypot(*((p[j]-p[i]+N/2)%N-N/2))<(rad[i]+rad[j])*.86:ok[j]=False
        p=p[ok];rad=rad[ok];keepm=r.random(len(p))<keep;p=p[keepm];rad=rad[keepm];n=len(p);ang=r.random(n)*math.pi;asp=r.uniform(.62,1.,n);pw_=r.uniform(2.2,3.6,n);col=pal[r.choice(8,n,p=pw/pw.sum())]*r.uniform(.72,1.28,(n,1));tx,ty=r.normal(0,.16,n),r.normal(0,.16,n);T=Tile(rgb,h)
        for i in range(n):
            R=rad[i];m=int(R*2.6)+6;y,x=(np.mgrid[0:m*2,0:m*2]+.5)/2-m/2;ca,sa=math.cos(ang[i]),math.sin(ang[i]);u=(x*ca+y*sa)/R;w=(-x*sa+y*ca)/(R*asp[i]);wob=1+.07*np.sin(3*np.arctan2(w,u)+i)+.04*np.sin(5*np.arctan2(w,u)+i*2.1);q=(np.abs(u)**pw_[i]+np.abs(w)**pw_[i])**(1/pw_[i])*wob
            a=np.clip((1-q)*R*.9+.5,0,1);dome=np.sqrt(np.clip(1-q*q,0,1));sh=.62+.42*dome+(tx[i]*u+ty[i]*w);band=1+.10*np.sin((u*math.cos(i)+w*math.sin(i))*r.uniform(3,9)+i)*(i%4==0)
            f=lambda z:z.reshape(m,2,m,2).mean((1,3));a,dome,sh=f(a),f(dome),f(sh*band);sp=1+.09*r.standard_normal(a.shape);T.put(p[i][0],p[i][1],(col[i][None,None]*(sh*sp)[...,None]).clip(0,1),a,rise*R*.02*dome+.01,.45,max(1,int(R*.16)))
        rgb,h=T.c,T.h;print('  石',n)
    layer(9000,3.0,6.5,.9,.6);layer(2200,6.,14.,.75,.9);layer(170,14.,34.,.75,1.1)
    occ=np.clip(1+(h-gaussian_filter(h,7,mode='wrap'))*1.4,.42,1.12);save('gv',rgb*occ[...,None],h,9)
for w in want:globals()[w]()

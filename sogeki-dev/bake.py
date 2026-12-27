# 狙撃訓練場の質感の絵を計算で作る。 python3 bake.py → ../sogeki/tex/
import numpy as np, math, os
from PIL import Image, ImageDraw, ImageFilter
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sogeki','tex')
R=np.random.default_rng(7)
def noise(n,beta,lo=1,ax=1.,ay=1.):          # つなぎ目のない雑音（周波数で作る）
    fy=np.fft.fftfreq(n)[:,None]*n*ay; fx=np.fft.rfftfreq(n)[None]*n*ax
    f=np.sqrt(fx*fx+fy*fy); f[0,0]=1; a=np.where(f<lo,0,f**(-beta)); a[0,0]=0
    z=np.fft.irfft2(a*np.exp(2j*np.pi*R.random(f.shape)),s=(n,n)); return (z-z.mean())/z.std()
def normal(h,k):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    l=np.sqrt(dx*dx+dy*dy+1); return np.stack([-dx/l,dy/l,1/l],-1)*.5+.5
def save(a,name,q=88): Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(f'{OUT}/{name}',quality=q)
def mix(a,b,t): t=t[...,None]; return a*(1-t)+b*t
C=lambda *c: np.array(c,float)/255
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

def ground():
    n=1024; h=noise(n,1.6,2)*.5+noise(n,.9,20)*.22; col=np.zeros((n,n,3))
    t=noise(n,1.5,2); col[:]=C(176,148,112); col=mix(col,C(148,120,88),sm(-.2,1.6,t)); col=mix(col,C(198,174,138),sm(.2,1.8,-t))
    col*=1+.055*noise(n,.45,40)[...,None]
    for i in range(5200):                       # 小石
        r=min(1.3+R.pareto(2.3)*1.7,17); cx,cy=R.random(2)*n; e=.6+.4*R.random(); an=R.random()*3.14; m=int(r*1.8)+2
        ix=np.arange(int(cx)-m,int(cx)+m+1); iy=np.arange(int(cy)-m,int(cy)+m+1); X,Y=np.meshgrid(ix-cx,iy-cy)
        u=X*math.cos(an)+Y*math.sin(an); v=(-X*math.sin(an)+Y*math.cos(an))/e; th=np.arctan2(v,u)
        rr=r*(1+.13*np.sin(3*th+cx)+.08*np.sin(5*th+cy)); q=np.sqrt(u*u+v*v)/rr
        g=np.ix_(iy%n,ix%n); w=sm(1.06,.86,q); hh=np.sqrt(np.clip(1-q*q,0,1))*min(r,8)*.33
        sh=sm(1.7,1.,q)*(q>1)*.25; tone=.72+.5*R.random(); base=C(166,146,122) if R.random()<.7 else C(140,126,112)
        col[g]=mix(col[g]*(1-sh)[...,None],np.broadcast_to(base*tone,X.shape+(3,)),w); h[g]=h[g]*(1-w)+(h[g].mean()+hh)*w
    save(col,'ground_c.jpg'); save(normal(h,1.1),'ground_n.jpg',85)

def wood():
    n=512; col=np.zeros((n,n,3)); h=np.zeros((n,n)); g=noise(n,1.1,1,.05,1.); g2=noise(n,.7,8,.04,1.)
    for b in range(4):
        s=slice(b*128,b*128+128); x=np.arange(128); t=np.roll(g,b*97,0)[:,s]
        c=C(150,122,88)*(.82+.3*R.random()); q=mix(np.broadcast_to(c,(n,128,3)),np.broadcast_to(c*.62,(n,128,3)),sm(-.4,1.8,t))
        q=q*(1+.06*g2[:,s])[...,None]; e=np.minimum(x,127-x); d=sm(0,4,e); col[:,s]=q*(.25+.75*d)[None,:,None]; h[:,s]=t*.25+g2[:,s]*.2+d*3
    save(col,'wood_c.jpg'); save(normal(h,.8),'wood_n.jpg',85)

def cloth():
    n=512; y,x=np.mgrid[0:n,0:n]; p=2*np.pi/16; o=((x//8+y//8)%2)
    h=np.where(o==0,np.abs(np.sin(x*np.pi/8)),np.abs(np.sin(y*np.pi/8)))+.15*noise(n,.6,20)
    t=noise(n,1.4,2); c=mix(np.broadcast_to(C(172,152,116),(n,n,3)),C(136,116,84),sm(-1,1.6,t))
    save(c*(.62+.4*h)[...,None],'cloth_c.jpg'); save(normal(h,1.2),'cloth_n.jpg',85)

def grit():                                    # 塗装した金属と樹脂の細かい凹凸
    n=256; h=noise(n,.35,24); save(normal(h,.22),'grit_n.jpg',90)

def cloud():                                   # 薄い雲（つなぎ目なし）
    n=1024; a=noise(n,1.75,2,1.,2.4); b=noise(n,1.35,3,.8,1.6); w=noise(n,2,2)*26; y,x=np.mgrid[0:n,0:n]
    g=a*.75+b*.45; g=g[(y+w).astype(int)%n,(x+np.roll(w,300,0)).astype(int)%n]
    Image.fromarray((sm(.1,2.5,g)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)).save(f'{OUT}/cloud.jpg',quality=88)

def plant(name,kind,sd=None):
    S=3;n=512*S; im=Image.new('RGBA',(n,n),(0,0,0,0)); d=ImageDraw.Draw(im); q=np.random.default_rng(sd or (3 if kind=='bush' else 5))
    if kind=='grass':
        for i in range(330):
            x=n*(.5+q.normal()*.12); y=n; L=n*(.35+.6*q.random()); a=q.normal()*.34; w=S*(1.6+2*q.random()); k=q.normal()*.5; c=np.array([190,164,104])*(.6+.55*q.random())
            if q.random()<.25: c=np.array([128,132,74])*(.7+.5*q.random())
            for s in range(16):
                a2=a+k*(s/16)**2; x2=x+math.sin(a2)*L/16; y2=y-math.cos(a2)*L/16; f=.55+.45*s/16
                d.line([x,y,x2,y2],fill=tuple(int(v*f) for v in c)+(255,),width=max(2,int(w*(1.1-s/16)))); x,y=x2,y2
    else:
        def br(x,y,a,L,w,dep):
            for s in range(6):
                a+=q.normal()*.13; x2=x+math.sin(a)*L/6; y2=y-math.cos(a)*L/6; sh=.5+.5*(1-y2/n)
                d.line([x,y,x2,y2],fill=tuple(int(v*sh) for v in (112,92,72))+(255,),width=max(2,int(w))); x,y=x2,y2; w*=.93
                if dep>0 and q.random()<.8: br(x,y,a+q.choice([-1,1])*(.35+.5*q.random()),L*.66,w*.62,dep-1)
                if dep<=1:
                    for _ in range(9):
                        lx=x+q.normal()*S*9; ly=y+q.normal()*S*9; r=S*(1.5+2.6*q.random()); c=np.array([134,136,98])*(.45+.65*q.random())*(.5+.62*(1-ly/n)); an=q.random()*3.1; e=.45
                        p=[(lx+r*math.cos(t)*math.cos(an)-r*e*math.sin(t)*math.sin(an),ly+r*math.cos(t)*math.sin(an)+r*e*math.sin(t)*math.cos(an)) for t in np.linspace(0,6.28,7)]
                        d.polygon(p,fill=tuple(int(min(255,v)) for v in c)+(255,))
        for i in range(13): br(n*(.5+q.normal()*.03),n*.995,(i-6)*.15+q.normal()*.08,n*(.33+.09*q.random()),S*5,2)
    im=im.resize((512,512),Image.LANCZOS); a=np.array(im).astype(float); al=a[...,3:]/255   # 透けた所にも色を広げて、ふちの黒ずみを防ぐ
    c=a[...,:3]; bl=Image.fromarray(np.concatenate([np.clip(c*al,0,255),al*255],-1).astype(np.uint8)).filter(ImageFilter.GaussianBlur(12)); b=np.array(bl).astype(float)
    m=(c*al).sum((0,1))/al.sum(); f=np.where(b[...,3:]>6,b[...,:3]/np.maximum(b[...,3:]/255,.02),m); c=np.where(al>.05,c,np.clip(f,0,255))
    Image.fromarray(np.concatenate([c,al*255],-1).astype(np.uint8)).save(f'{OUT}/{name}',quality=86,exact=True)

def warp(z,wx,wy,k):
    n=len(z);y,x=np.mgrid[0:n,0:n].astype(np.float32);x=x+wx*k;y=y+wy*k;i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j;g=lambda a,b:z[b%n,a%n]
    return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
def rock():                                    # 遠い山肌：水の流れた筋と、がけの層
    n=1024;h=np.zeros((n,n));a=1.;wx,wy=noise(n,2,1),noise(n,2,1);prev=np.ones((n,n))
    for o in range(6):
        b=noise(n,2.2,4*2**o,1.2,.7);q=1-np.sqrt(np.abs(warp(b,wx,wy,26/(o+1)))+.02);h+=a*q*(.35+.65*prev);prev=np.clip(.5+q,0,1);a*=.56
    h=(h-h.mean())/h.std();f=np.fft.fftfreq(n)[:,None]**2+np.fft.rfftfreq(n)[None]**2;cav=h-np.fft.irfft2(np.fft.rfft2(h)*np.exp(-2*np.pi**2*81*f),s=(n,n))
    t=noise(n,1.6,2);st=np.sin((np.mgrid[0:n,0:n][0]/n*2*np.pi*22)+noise(n,2.2,2)*2.2)
    c=mix(np.broadcast_to(C(150,124,98),(n,n,3)),C(112,92,76),sm(-.6,1.2,cav*1.5));c=mix(c,C(178,152,120),sm(.1,1.4,-cav*1.5));c=mix(c,C(134,104,80),sm(.3,1,st)*sm(.2,1.2,h)*.55);c=mix(c,C(120,116,82),sm(.6,2,t)*sm(.3,-.8,h)*.5)
    save(c*(1+.05*noise(n,.5,60))[...,None],'rock_c.jpg',84);save(normal(h,3.2),'rock_n.jpg',82)
def paint(name,base,seed):                     # 何度も撃たれて塗り直した鉄板
    global R;R=np.random.default_rng(seed);n=512;t=noise(n,1.5,2);f=noise(n,.8,16);c=np.broadcast_to(base,(n,n,3)).copy();c=mix(c,base*.8,sm(0,2,t));c*=(1+.03*f)[...,None]
    y,x=np.mgrid[0:n,0:n];ch=np.zeros((n,n));dk=np.zeros((n,n));cen=[]
    for i in range(42):
        cx,cy=(.5+R.normal()*.2)*n,(.5+R.normal()*.22)*n;r=4+R.random()*7;d=np.hypot(x-cx,y-cy);an=np.arctan2(y-cy,x-cx);k=r*(1+.16*np.sin(an*4+i)+.08*np.sin(an*9+i*3));ch=np.maximum(ch,sm(k*1.08,k*.9,d));dk=np.maximum(dk,sm(k*2.6,k*.8,d)*(.45+.35*np.sin(an*13+i)))
    met=mix(np.broadcast_to(C(118,114,108),(n,n,3)),C(122,82,56),sm(-.3,1.4,t+f*.4));c=mix(c,C(120,112,100),dk*.75);c=mix(c,met,ch)
    e=np.minimum(np.minimum(x,n-1-x),np.minimum(y,n-1-y));w=sm(16,2,e+f*5);c=mix(c,C(112,74,50),w*.8)
    run=sm(.9,2.4,noise(n,1.2,3,.25,3.))*sm(0,n,y);c=mix(c,C(128,84,54),run*.6);save(c,name,86)
def armtan():                                  # 迷彩服を砂漠の色に
    B=os.path.join(OUT,'..','..','uchuu','fp');a=np.asarray(Image.open(B+'/arm_c.jpg').convert('RGB')).astype(float)/255;g=a[:,1024:];l=g.mean(-1);wm=np.clip((g[...,0]-g[...,1])*9+.5,0,1)
    c=np.stack([np.interp(l,[0,.16,.3,.42,.6],q) for q in ([.2,.38,.56,.70,.82],[.15,.29,.46,.60,.73],[.11,.20,.33,.46,.60])],-1);a[:,1024:]=c*(1-.1*wm[...,None]);b=a[:,:1024];a[:,:1024]=np.clip(b*np.array([1.75,1.5,1.18])+.012,0,1)
    save(a,'arm_c.jpg',85)
    for q,s in(('arm_n',(1536,768)),('arm_m',(512,256))): Image.open(f'{B}/{q}.jpg').resize(s,Image.LANCZOS).save(f'{OUT}/{q}.jpg',quality=88,subsampling=0)
    for q in('sky_clear','sky_dusk'): Image.open(f'{B}/x/{q}.jpg').resize((3072,512),Image.LANCZOS).save(f'{OUT}/{q}.jpg',quality=84,subsampling=0)
    import shutil;D=os.path.join(OUT,'..','m');os.makedirs(D,exist_ok=True);shutil.copy(B+'/arm.bin',D);shutil.copy(B+'/LICENSE-glove.txt',D)
    for k in('SCB','VHW'):
        for e in('.bin','_c.jpg','_n.jpg','_m.jpg'):shutil.copy(f'{B}/veh/p/v_{k}{e}',D)
import sys
if len(sys.argv)>1: [eval(a) for a in sys.argv[1:]]
else:
    ground();wood();cloth();grit();plant('bush.webp','bush');plant('grass.webp','grass');plant('bush2.webp','bush',9);plant('grass2.webp','grass',12);rock();paint('paint_w.jpg',C(214,208,194),21);paint('paint_g.jpg',C(92,104,66),22);armtan()

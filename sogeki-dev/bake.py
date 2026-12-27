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

def plant(name,kind):
    S=3;n=512*S; im=Image.new('RGBA',(n,n),(0,0,0,0)); d=ImageDraw.Draw(im); q=np.random.default_rng(3 if kind=='bush' else 5)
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
ground();wood();cloth();grit();cloud();plant('bush.webp','bush');plant('grass.webp','grass')

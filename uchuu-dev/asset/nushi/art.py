# 垂れ苔・根の絵（4 種類、色と切り抜き）と、近くで見る岩の細かな模様（つなぎ目なし）。 python3 art.py
import numpy as np,math
from PIL import Image,ImageDraw,ImageFilter
OUT='/tmp/story/nu/'; rg=np.random.default_rng(5)
def strand(d,x0,y0,L,w0,w1,col,wob,S,dy=6,lean=0.): # 1 本の垂れたひも：暗いふちと、明るい芯
    x,v,p=x0,0.,[]; n=max(int(L/dy),2)
    for i in range(n+1): p.append((x,y0+i*dy)); v=v*.8+rg.normal()*wob; x+=v+lean
    for k,(dw,f) in enumerate([(2.2*S,.42),(0,1.),(-.55,1.32)]):
        c=tuple(int(min(255,a*f)) for a in col)+(255,)
        for i in range(n):
            t=i/n; w=(w0+(w1-w0)*t); w=w*(.45 if k==2 else 1)+(dw if k==0 else 0)
            if w<.6: continue
            o=-w*.22 if k==2 else 0; d.line([(p[i][0]+o,p[i][1]),(p[i+1][0]+o,p[i+1][1])],fill=c,width=max(1,int(round(w)))); 
            if w>4: d.ellipse([p[i+1][0]+o-w/2,p[i+1][1]-w/2,p[i+1][0]+o+w/2,p[i+1][1]+w/2],fill=c)
    return p
def panel(kind,W=256,H=512,S=3):
    im=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(im); w,h=W*S,H*S
    env=lambda x:max(.12,(1-abs(x/w*2-1)**2.2))*(.62+.38*math.sin(x/w*17+kind*2)) # 下の長さは場所でちがう
    if kind in (0,1):
        for layer in range(4):
            n=[44,60,64,52][layer] if kind==0 else [50,66,70,54][layer]; f=.55+.17*layer
            for _ in range(n):
                x=w*(.05+.90*rg.random()); L=h*min(.97,env(x)*(.55+.55*rg.random())); base=np.array([(132,142,98),(96,112,58)][kind],float)*f*(.8+.4*rg.random()); base+=np.array([14,4,-14])*rg.random(); p=strand(d,x,-6,L,(4.6 if kind==0 else 8.5)*S/3*(.7+.6*rg.random())*1.5,1.2,base,.42 if kind==0 else .3,S)
                if kind==1:
                    for q in p[2::3]: # 小さなふくらみ（葉の房）
                        if rg.random()<.5: r=S*rg.uniform(1.4,3.4)*(1-q[1]/h*.5); c=tuple(int(min(255,v*(.8+.6*rg.random()))) for v in base)+(255,); yy=q[1]+rg.uniform(-9,9)*S; d.ellipse([q[0]-r,yy-r*1.3,q[0]+r,yy+r*1.3],fill=c)
    else:
        for layer in range(3):
            f=.5+.25*layer
            for _ in range([10,11,9][layer] if kind==2 else [9,8,6][layer]):
                x=w*(.07+.86*rg.random()); L=h*min(.95,env(x)*(.6+.5*rg.random())); base=np.array((116,90,64),float)*f*(.8+.4*rg.random()); p=strand(d,x,-8,L,S*rg.uniform(4,10),S*.8,base,.55,S)
                for q in p[3:-1:2]: # 細い枝根
                    if rg.random()<.55: strand(d,q[0],q[1],L*rg.uniform(.08,.30),S*rg.uniform(1,2.6),1,base*.95,.9,S,lean=rg.normal()*1.6)
            if kind==2:
                for _ in range(26): x=w*(.05+.9*rg.random()); strand(d,x,-6,h*env(x)*rg.uniform(.15,.6),S*rg.uniform(1.6,3.2),1,np.array((104,118,64),float)*f*(.9+.4*rg.random()),.4,S)
            else:
                for _ in range(70): x=w*(.05+.9*rg.random()); y=h*env(x)*rg.random()*.9; r=S*rg.uniform(2,5); c=tuple(int(v*f*(.8+.5*rg.random())) for v in (88,112,50))+(255,); d.ellipse([x-r,y-r*.7,x+r,y+r*.7],fill=c)
    d.rectangle([0,0,w,S*3],fill=(70,72,44,255)); a=np.asarray(im.resize((W,H),Image.LANCZOS)).astype(float); return a
def solid(a): # 透けた所の色を、近くの色で埋める（小さく縮めても白くふちどらない）
    from scipy.ndimage import distance_transform_edt as dt
    k=a[...,3]>140; i=dt(~k,return_distances=False,return_indices=True); b=a.copy(); b[...,:3]=a[...,:3][i[0],i[1]]; return b
A=np.concatenate([solid(panel(k)) for k in range(4)],1); 
shade=np.linspace(.62,1.12,512)[:,None,None]; A[...,:3]=np.clip(A[...,:3]*shade,0,255)
Image.fromarray(A.astype(np.uint8),'RGBA').save(OUT+'nu_a.webp',quality=86,method=4,exact=True)
bg=Image.new('RGBA',(1024,512),(120,140,170,255)); bg.alpha_composite(Image.fromarray(A.astype(np.uint8),'RGBA')); bg.convert('RGB').save('/tmp/story/moss.jpg',quality=88)
# ---- 岩の細かな模様：rg=向き、b=明るさ（くり返してもつなぎ目が出ない）
def tile(n,f,seed): # くり返す雑音
    g=np.random.default_rng(seed); a=g.normal(size=(n,n)); k=np.fft.fftfreq(n)*n; r=np.hypot(*np.meshgrid(k,k)); r[0,0]=1; F=np.fft.fft2(a)*f(r); F[0,0]=0; x=np.fft.ifft2(F).real; return x/x.std()
n=512; h=tile(n,lambda r:r**-1.7*(r>2),1); h2=tile(n,lambda r:r**-1.1*(r>14)*(r<190),2)
def cracks(seed,m): # くり返す升目のひび
    g=np.random.default_rng(seed); p=g.random((m*m,2)); Y,X=np.mgrid[0:n,0:n]/n*m; wx=tile(n,lambda r:r**-1.6*(r>1),seed+9)*.10; wy=tile(n,lambda r:r**-1.6*(r>1),seed+8)*.10; X=X+wx; Y=Y+wy; a=np.full((n,n),9.); b=a.copy(); ix=np.floor(X).astype(int); iy=np.floor(Y).astype(int)
    for dy in (-1,0,1):
        for dx in (-1,0,1): i=(ix+dx)%m; j=(iy+dy)%m; q=p[j*m+i]; d=np.hypot(ix+dx+q[...,0]-X,iy+dy+q[...,1]-Y); s=d<a; b=np.where(s,a,np.minimum(b,d)); a=np.where(s,d,a)
    return np.clip((b-a)/.10,0,1)
c1,c2=cracks(3,5),cracks(4,13); H=h*.55+h2*.20+(c1-1)*1.5+(c2-1)*.55*(tile(n,lambda r:r**-1.5*(r>1),6)>-.2); gx=(np.roll(H,-1,1)-np.roll(H,1,1)); gy=(np.roll(H,-1,0)-np.roll(H,1,0)); k=.62; nz=1/np.sqrt(1+(gx*k)**2+(gy*k)**2)
br=np.clip(.62+h*.085+h2*.05-(1-c1)*.30-(1-c2)*.10,0,1); T=np.stack([-gx*k*nz*.5+.5,-gy*k*nz*.5+.5,br],-1); Image.fromarray((np.clip(T,0,1)*255+.5).astype(np.uint8)).save(OUT+'nu_d.jpg',quality=90,subsampling=0); print('明るさの平均',br.mean().round(3))
Image.fromarray((np.clip(np.concatenate([T,T],1),0,1)*255).astype(np.uint8)).save('/tmp/story/detail.jpg',quality=85)

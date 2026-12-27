# 弾の跡：左=コンクリートの欠け（色・濃さ・法線・深さ）、右=ガラスのひび
import numpy as np,cv2,os,math
from PIL import Image
rg=np.random.RandomState(12); S=512
Y,X=np.mgrid[0:S,0:S]; x=(X+.5)/S*2-1; y=(Y+.5)/S*2-1; r=np.hypot(x,y); a=np.arctan2(y,x)
def ang(n,s,amp):
    f=np.zeros_like(a)
    for k in range(1,n): f+=rg.normal()*np.cos(k*a+rg.rand()*6.28)/k**s
    return f*amp
def noise(f,o=3):
    s=0;w=1;t=0
    for i in range(o):
        g=rg.rand(f<<i,f<<i).astype(np.float32); s=s+w*cv2.resize(g,(S,S),interpolation=cv2.INTER_CUBIC); t+=w; w*=.55
    return s/t
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
R1=.40*(1+ang(16,.9,.20)); R0=.115*(1+ang(8,1.,.12)); n1=noise(14,4); n2=noise(60,3)
chip=ss(R1*1.02,R1*.93,r+ (n1-.5)*.10); depth=np.zeros_like(r); t=np.clip((r-R0)/(R1-R0),0,1); depth=chip*(.16+.84*(1-t)**1.25)*(0.8+.4*n1); depth=np.where(r<R0,1.25,depth); depth=cv2.GaussianBlur(depth.astype(np.float32),(0,0),1.6)+chip*(n2-.5)*.10; depth=depth.astype(np.float32)
gx=cv2.Sobel(depth,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(depth,cv2.CV_32F,0,1,ksize=3)/8; k=26.; N=np.stack([gx*k,gy*k,np.ones_like(gx)],-1); N/=np.linalg.norm(N,axis=2)[...,None]
ao=np.clip(1-.62*np.clip(depth,0,1)**.8,0,1); hole=ss(R0*1.15,R0*.75,r)
col=np.stack([.52+.16*(n2-.5),.505+.16*(n2-.5),.475+.15*(n2-.5)],-1)*(.75+.5*n1)[...,None]*ao[...,None]; col=col*(1-hole[...,None])+.008*hole[...,None]
# まわりの細いひびと、白い粉
cr=np.zeros((S,S),np.float32)
for i in range(9):
    A=rg.rand()*6.283; p=np.array([math.cos(A),math.sin(A)])*.36; pts=[p.copy()]; L=rg.uniform(.12,.42)
    for j in range(6): A+=rg.normal(0,.28); p=p+np.array([math.cos(A),math.sin(A)])*L/6; pts.append(p.copy())
    q=((np.array(pts)+1)/2*S*8).astype(np.int32); 
    for j in range(6): cv2.line(cr,tuple(int(v) for v in q[j]),tuple(int(v) for v in q[j+1]),1.,max(1,3-j//2),cv2.LINE_AA,3)
cr=cv2.GaussianBlur(cr,(0,0),.7); dust=np.exp(-np.maximum(r-R1,0)/.13)*.34*(.6+.8*n1)*ss(1.,.8,r); al=np.clip(chip+(1-chip)*np.maximum(dust,cr*.75),0,1); c2=np.stack([np.full_like(r,.50),np.full_like(r,.485),np.full_like(r,.455)],-1)*(1-cr[...,None]*.92); col=col*chip[...,None]+c2*(1-chip[...,None])
# ガラス：放射状と輪のひび。中心は白く砕け、まん中に穴
g=np.zeros((S,S),np.float32); P=lambda A,q:(int((math.cos(A)*q+1)/2*S*8),int((math.sin(A)*q+1)/2*S*8)); nr=19; As=np.sort((np.arange(nr)+rg.uniform(-.33,.33,nr))/nr*6.283); Ls=rg.uniform(.45,.97,nr); rays=[]
for A,L in zip(As,Ls):
    B=A; pts=[P(B,.03)]; q=.03
    for j in range(7): q+=(L-.03)/7; B+=rg.normal(0,.022); pts.append(P(B,q))
    rays.append((A,L)); [cv2.line(g,pts[j],pts[j+1],rg.uniform(.6,1.),2 if j<3 else 1,cv2.LINE_AA,3) for j in range(7)]
for ring in (.09,.16,.25,.37,.53,.70):
    for i in range(nr):
        A,B=As[i],As[(i+1)%nr]+(6.283 if i==nr-1 else 0)
        if ring<min(Ls[i],Ls[(i+1)%nr])*.96 and rg.rand()<(.95 if ring<.3 else .62): e=ring*rg.uniform(.9,1.1); f=ring*rg.uniform(.9,1.1); cv2.line(g,P(A,e),P(B,f),rg.uniform(.45,.95),1,cv2.LINE_AA,3)
g=np.maximum(g,cv2.GaussianBlur(g,(0,0),1.6)*.8); fro=np.exp(-(r/.085)**2)*.95*(.5+n2)+np.exp(-(r/.22)**2)*.22*(.4+n2); ga=np.clip(g*(1-.35*r)+fro,0,1); gh=ss(.034,.024,r+(n2-.5)*.02); gc=np.ones((S,S,3))*np.array([.80,.86,.88])*(1-gh[...,None])+.01*gh[...,None]; ga=np.maximum(ga,gh)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,1)**(1/2.4)-.055)
f=lambda a:cv2.resize(a.astype(np.float32),(256,256),interpolation=cv2.INTER_AREA)
A4=np.concatenate([np.concatenate([f(srgb(col)),f(al)[...,None]],-1),np.concatenate([f(srgb(gc)),f(ga)[...,None]],-1)],1); o='/home/claude/asset/work/out/x/'; Image.fromarray((np.clip(A4,0,1)*255+.5).astype(np.uint8)).save(o+'dec.webp',quality=90,method=5,exact=True)
Image.fromarray((np.clip(np.concatenate([f(N[...,:2])*.5+.5,np.clip(f(depth)/1.3,0,1)[...,None]],-1),0,1)*255+.5).astype(np.uint8)).save(o+'dec_n.jpg',quality=92); print(os.path.getsize(o+'dec.webp')//1024,os.path.getsize(o+'dec_n.jpg')//1024)
b=Image.new('RGB',(512,256),(120,126,130)); im=Image.open(o+'dec.webp'); b.paste(im.convert('RGB'),(0,0),im.split()[3]); b.paste(Image.new('RGB',(256,256),(30,36,44)),(256,0)); b.paste(im.crop((256,0,512,256)).convert('RGB'),(256,0),im.crop((256,0,512,256)).split()[3]); w=Image.new('RGB',(1536,512)); w.paste(b.resize((1024,512)),(0,0)); w.paste(Image.open(o+'dec_n.jpg').resize((512,512)),(1024,0)); w.save('/tmp/d.jpg',quality=90)

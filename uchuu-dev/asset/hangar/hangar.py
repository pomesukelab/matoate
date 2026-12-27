# 作戦室（格納庫）：形を作り、光を計算して 1 枚の絵に焼き付ける → out/x/hg.bin, hg.webp
import sys,os,json,math,time,struct,ctypes
os.chdir('/home/claude/asset/work'); sys.path.insert(0,'/home/claude/asset/work')
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
from bake import fbm,ss,hx,srgb,basis,textimg,worley
S=2048;LQ=4;rng=np.random.default_rng(4)
X0,X1,Z0,Z1,H=-11.,11.,-22.,8.,7.6; DX,DH=6.2,5.6   # 部屋と、奥の扉の開口
TK=dict(p=(-7.0,-3.6),yaw=.55,tur=.27); T2=dict(p=(6.4,-15.2),yaw=-.42,tur=-.42)
faces=[] # (原点, u, v, 法線, 材, 密度, 札)
def quad(o,u,v,mat,den,tag=''):
    o,u,v=[np.array(a,np.float64) for a in (o,u,v)]; n=np.cross(u,v); n/=np.linalg.norm(n); faces.append((o,u,v,n,mat,den,tag))
def box(c,s,mat,den=20,ry=0,skip='',tag=''):
    cx,cy,cz=c; hx_,hy,hz=s[0]/2,s[1]/2,s[2]/2; ca,sa=math.cos(ry),math.sin(ry); R=lambda x,y,z:np.array([cx+x*ca+z*sa,cy+y,cz-x*sa+z*ca]); D=lambda x,y,z:np.array([x*ca+z*sa,y,-x*sa+z*ca])
    for k,(o,u,v) in {'+x':((hx_,-hy,hz),(0,0,-2*hz),(0,2*hy,0)),'-x':((-hx_,-hy,-hz),(0,0,2*hz),(0,2*hy,0)),'+y':((-hx_,hy,hz),(2*hx_,0,0),(0,0,-2*hz)),'-y':((-hx_,-hy,-hz),(2*hx_,0,0),(0,0,2*hz)),'+z':((-hx_,-hy,hz),(2*hx_,0,0),(0,2*hy,0)),'-z':((hx_,-hy,-hz),(-2*hx_,0,0),(0,2*hy,0))}.items():
        if k in skip.split(','): continue
        quad(R(*o),D(*u),D(*v),mat,den,tag)
def cyl(c,r,h,mat,den=24,n=14,cap=True,tag=''):
    for i in range(n):
        a,b=2*math.pi*i/n,2*math.pi*(i+1)/n; p=np.array([c[0]+r*math.cos(b),c[1],c[2]-r*math.sin(b)]);q=np.array([c[0]+r*math.cos(a),c[1],c[2]-r*math.sin(a)]); quad(q,p-q,(0,h,0),mat,den,tag+('|cyl%d'%n))
    if cap:
        d=r*math.sqrt(2)*.995; quad((c[0]-d/2*1.35,c[1]+h,c[2]+d/2*1.35),(d*1.35,0,0),(0,0,-d*1.35),mat,den,tag+'|cap')
# ---- 部屋
quad((X0,0,Z1),(X1-X0,0,0),(0,0,Z0-Z1),'floor',34)
quad((X0,H,Z0),(X1-X0,0,0),(0,0,Z1-Z0),'roof',14)
WY=5.0;WH=1.25;wins=[-18.6,-13.8,-9.0,-4.2,.6,5.4];WW=3.3
for sx in (-1,1):
    x=X0 if sx<0 else X1
    def wq(za,zb,ya,yb,m='wall'): # 壁の一部
        if sx<0: quad((x,ya,zb),(0,0,za-zb),(0,yb-ya,0),m,22,'L')
        else: quad((x,ya,za),(0,0,zb-za),(0,yb-ya,0),m,22,'R')
    wq(Z0,Z1,0,WY); wq(Z0,Z1,WY+WH,H); e=Z0
    for c in wins: wq(e,c-WW/2,WY,WY+WH); e=c+WW/2
    wq(e,Z1,WY,WY+WH)
    for c in wins: # 窓枠
        xx=x+sx*.09; box((x,WY+WH/2,c),(.10,.07,WW),'frame',16);
        for k in (-1,0,1): box((x,WY+WH/2,c+k*WW/3.0*.98),(.09,WH,.07),'frame',16)
        box((x-sx*.05,WY-.05,c),(.18,.10,WW+.2),'frame',14); box((x-sx*.03,WY+WH+.04,c),(.14,.08,WW+.2),'frame',14)
quad((X0,0,Z0),(X1-X0-DX-(X1-DX)+0,0,0),(0,H,0),'wall',22,'F') if False else None
quad((X0,0,Z0),(-DX-X0,0,0),(0,H,0),'wall',22,'F'); quad((DX,0,Z0),(X1-DX,0,0),(0,H,0),'wall',22,'F'); quad((-DX,DH,Z0),(2*DX,0,0),(0,H-DH,0),'wall',22,'F')
quad((X1,0,Z1),(X0-X1,0,0),(0,H,0),'wall',22,'B')
# 扉：左右の引き戸（右は少し閉まりかけ）
box((-DX-1.2,DH/2+.02,Z0+.22),(3.6,DH,.14),'door',24); box((DX-.75,DH/2+.02,Z0+.22),(3.4,DH,.14),'door',24); box((0,DH+.16,Z0+.20),(2*DX+5.4,.22,.34),'steel',14)
# 柱・梁・屋根の骨
for z in (-19.5,-14.4,-9.4,-4.4,.6,5.6):
    for sx in (-1,1): box((sx*(X1-.17),H/2,z-2.38 if False else z+2.35 if False else z),(.30,H,.26),'steel',20,skip='-y,+y')
    box((0,H-.18,z),(X1-X0,.20,.24),'steel',12,skip='+y'); box((0,H-1.02,z),(X1-X0,.16,.20),'steel',12)
    n=14
    for i in range(n+1):
        x=X0+.4+(X1-X0-.8)*i/n; box((x,H-.60,z),(.07,.70,.07),'steel',10,skip='+y,-y')
        if i<n: # 斜めの材
            x2=X0+.4+(X1-X0-.8)*(i+1)/n; a,b=(x,H-.96),(x2,H-.27); 
            if i%2: a,b=(x,H-.27),(x2,H-.96)
            L=math.hypot(b[0]-a[0],b[1]-a[1]); ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L; w=.03
            for sg in (1,-1): quad((a[0]+uy*w*sg,a[1]-ux*w*sg,z+w) if sg>0 else (b[0]+uy*w*sg,b[1]-ux*w*sg,z+w),((b[0]-a[0])*sg,(b[1]-a[1])*sg,0),(0,0,-2*w) if False else (0,0,-2*w),'steel',8)
            quad((a[0]+uy*w,a[1]-ux*w,z+w),(b[0]-a[0],b[1]-a[1],0),(-uy*2*w,ux*2*w,0),'steel',8); quad((b[0]+uy*w,b[1]-ux*w,z-w),(a[0]-b[0],a[1]-b[1],0),(-uy*2*w,ux*2*w,0),'steel',8)
for x in (-8.2,-2.75,2.75,8.2): box((x,H-.05,(Z0+Z1)/2),(.12,.10,Z1-Z0),'steel',10,skip='+y')
# 灯り
LAMPS=[]
for x in (-5.4,5.4):
    for z in (-17.0,-11.9,-6.9,-1.9,3.1):
        y=H-1.62; box((x,H-1.28,z),(.05,.36,.05),'steel',12); n=12
        for i in range(n):
            a,b=2*math.pi*i/n,2*math.pi*(i+1)/n; P=lambda t,r,yy:np.array([x+r*math.cos(t),yy,z-r*math.sin(t)])
            quad(P(a,.36,y),P(b,.36,y)-P(a,.36,y),P(a,.15,y+.26)-P(a,.36,y),'hood',16); quad(P(b,.335,y+.012),P(a,.335,y+.012)-P(b,.335,y+.012),P(b,.12,y+.235)-P(b,.335,y+.012),'hoodin',16)
        quad((x-.20,y+.06,z-.20),(.40,0,0),(0,0,.40),'bulb',16); LAMPS.append((x,y+.02,z))
# 右側：木箱、弾薬箱、ドラム缶、作業台、棚
def crate(x,z,s,y=0,ry=0,m='crate'): box((x,y+s[1]/2,z),s,m,58,ry,skip='-y'); 
crate(6.3,-7.2,(1.5,1.0,1.1),0,.12); crate(7.95,-7.5,(1.5,1.0,1.1),0,-.05); crate(6.95,-7.35,(1.4,.9,1.05),1.0,.2); crate(8.6,-5.7,(1.1,.8,.9),0,.5,'crate2'); crate(5.35,-5.75,(.95,.42,.55),0,-.4,'ammo'); crate(5.45,-5.7,(.95,.42,.55),.42,-.25,'ammo'); crate(6.35,-5.25,(.95,.42,.55),0,.3,'ammo')
for i,(x,z) in enumerate([(9.6,-9.6),(10.25,-9.25),(9.75,-8.85)]): cyl((x,0,z),.29,.88,'drum' if i!=1 else 'drum2',46,18)
for z in (-2.6,-.2): # 作業台
    box((10.15,.93,z),(1.05,.07,2.2),'bench',44)
    for a in (-1,1):
        for b in (-1,1): box((10.15+a*.45,.45,z+b*1.0),(.07,.90,.07),'steel',30,skip='+y,-y')
    box((10.15,.25,z),(.95,.04,2.1),'steel',26)
box((10.35,1.16,-3.1),(.45,.40,.65),'ammo',50); box((9.95,1.03,-2.3),(.35,.14,.5),'red',50); box((10.4,1.10,-.5),(.4,.26,.5),'ammo',50); box((10.80,2.05,-1.4),(.05,1.25,4.4),'pegb',42)
# 左奥・後ろ：ロッカー、配電盤、消火器、案内板
for i in range(9): box((-7.6+i*.62,.98,Z1-.30),(.60,1.96,.52),'locker',46,skip='-y,+z')
box((-10.78,1.6,-1.6),(.28,1.5,1.0),'pbox',44); box((-10.86,3.1,-1.6),(.10,1.6,.10),'steel',20)
box((10.78,1.25,-12.2),(.26,1.1,.8),'pbox',40); box((X0+.16,.62,2.2),(.24,1.05,.55),'redbox',46); box((X1-.16,.62,-17.2),(.24,1.05,.55),'redbox',46)
box((3.3,2.02,Z1-.07),(4.4,2.5,.10),'board',58,skip='+z')
box((-10.75,3.95,(Z0+Z1)/2),(.34,.10,Z1-Z0-1),'steel',12); box((10.75,3.95,(Z0+Z1)/2),(.34,.10,Z1-Z0-1),'steel',12)
for i,z in enumerate((-20.6,-20.6)): box(((-9.2,9.0)[i],.45,z),(1.7,.9,.6),'jersey',36,(.1,-.15)[i],skip='-y')
# ---- 戦車（影と照り返しのための形だけ。描くのは本体）
def tank(T):
    out=[];c,s=math.cos(T['yaw']),math.sin(T['yaw'])
    for k,ya in (('TKH',T['yaw']),('TKT',T['tur'])):
        g=np.load(f'geo/{k}.npz');P=g['pos'].reshape(-1,3).astype(np.float64);J=json.load(open(f'geo/{k}.json')) if os.path.exists(f'geo/{k}.json') else {}
        cc,ss_=math.cos(ya),math.sin(ya);Q=np.stack([P[:,0]*cc+P[:,2]*ss_,P[:,1],-P[:,0]*ss_+P[:,2]*cc],1);Q[:,0]+=T['p'][0];Q[:,2]+=T['p'][1];out.append(Q.reshape(-1,3,3))
    for sx in (-1.47,1.47): # 履帯は箱で代用
        b=[]
        for (ya,yb,zl) in ((0,.95,2.55),(.25,.95,3.05)):
            v=np.array([[a*.27+sx,y,z*zl] for a in(-1,1) for y in(ya,yb) for z in(-1,1)],float);I=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
            for q in I: b+= [v[[q[0],q[1],q[2]]],v[[q[0],q[2],q[3]]]]
        P=np.array(b).reshape(-1,3);Q=np.stack([P[:,0]*c+P[:,2]*s,P[:,1],-P[:,0]*s+P[:,2]*c],1);Q[:,0]+=T['p'][0];Q[:,2]+=T['p'][1];out.append(Q.reshape(-1,3,3))
    return np.concatenate(out)
TKT=np.concatenate([tank(TK),tank(T2)])
# ---- 並べる
F=[];
for i,(o,u,v,n,m,d,t) in enumerate(faces):
    lu,lv=np.linalg.norm(u),np.linalg.norm(v); w=max(8,min(1400,int(math.ceil(lu*d/LQ))*LQ)); h=max(8,min(1400,int(math.ceil(lv*d/LQ))*LQ)); F.append([i,w,h])
F.sort(key=lambda a:(-a[2],-a[1])); G=LQ; x=y=0;sh=0;UV={}
for i,w,h in F:
    if x+w+2*G>S: x=0;y+=sh;sh=0
    if y+h+2*G>S: raise SystemExit(f'入りきらない {y+h} {i}')
    UV[i]=(x+G,y+G,w,h);x+=w+2*G;sh=max(sh,h+2*G)
print('面',len(faces),'使った高さ',y+sh)
# ---- 画素の位置
def texels(q): # q=1 細かい, LQ 粗い
    N=S//q; own=np.full((N,N),-1,np.int32); a=np.zeros((N,N),np.float32); b=np.zeros((N,N),np.float32)
    for i,(x,y,w,h) in UV.items():
        g=G//q; ys,xs=np.arange(y//q-g,(y+h)//q+g),np.arange(x//q-g,(x+w)//q+g); xs=xs[(xs>=0)&(xs<N)];ys=ys[(ys>=0)&(ys<N)]
        own[np.ix_(ys,xs)]=i; a[np.ix_(ys,xs)]=(((xs+.5)*q-x)/w)[None,:]; b[np.ix_(ys,xs)]=(((ys+.5)*q-y)/h)[:,None]
    return own,a,b
O=np.array([f[0] for f in faces]);U=np.array([f[1] for f in faces]);V=np.array([f[2] for f in faces]);NN=np.array([f[3] for f in faces]);MAT=[f[4] for f in faces];TAG=[f[6] for f in faces]
def at(own,a,b,cl):
    k=own>=0; i=own[k]; aa=np.clip(a[k],0,1) if cl else a[k]; bb=np.clip(b[k],0,1) if cl else b[k]; return k,i,(O[i]+U[i]*aa[:,None]+V[i]*bb[:,None]).astype(np.float32),NN[i].astype(np.float32),aa,bb
names=sorted(set(MAT)); MID=np.array([names.index(m) for m in MAT])
FLR=[ (TK,'04'),(T2,'07')]
def paint(i,P,N,a,b):
    """材質ごとの色（反射率）と、凹凸のための向き"""
    m=MID[i]; C=np.full((len(i),3),.2,np.float32); n1=fbm(np.ascontiguousarray(P),1.3,4,3);n2=fbm(np.ascontiguousarray(P),6.,4,9);n3=fbm(np.ascontiguousarray(P),28.,3,21); lu=np.linalg.norm(U[i],axis=1);lv=np.linalg.norm(V[i],axis=1); n=N.copy()
    def S_(name): return m==names.index(name) if name in names else np.zeros(len(m),bool)
    edge=np.minimum(np.minimum(a,1-a)*lu,np.minimum(b,1-b)*lv)
    def base(name,h,v=.35,wear=None,wh=0x8a8578,wd=.012):
        s=S_(name); 
        if not s.any(): return s
        C[s]=hx(h)*(1-v*.5+v*n1[s]*.6+v*n2[s]*.6)[:,None]
        if wear: w=ss(wd*(2.2+4*(n2[s]-.5)),wd*.3,edge[s])*wear; C[s]=C[s]*(1-w[:,None])+hx(wh)*w[:,None]
        return s
    s=S_('floor'); p=P[s]; c=hx(0x7c7b77)*(.56+.32*n1[s]+.30*(n2[s]-.5)+.16*(n3[s]-.5))[:,None]; jx=np.abs((p[:,0]-X0+2.75)%5.5-2.75);jz=np.abs((p[:,2]-Z0+2.5)%5.-2.5); j=ss(.022,.008,np.minimum(jx,jz)); c*=(1-.72*j)[:,None]; c*=(1-.16*ss(.6,.0,np.minimum(jx,jz))*n1[s])[:,None]
    st=ss(.60,.78,n1[s]*.55+n2[s]*.45); c*=(1-.42*st)[:,None]
    def line(mask,col,k=.86): 
        w=(mask*np.clip(1.15-1.0*ss(.52,.80,n2[s]*.6+n3[s]*.4),0,1)*k)[:,None]; c[:]=c*(1-w)+col*w
    yel=hx(0xd8a21c);wht=hx(0xd9d5c8);blk=hx(0x1c1b19)
    for T,num in FLR: # 駐車枠と番号
        cs,sn=math.cos(T['yaw']),math.sin(T['yaw']);dx,dz=p[:,0]-T['p'][0],p[:,2]-T['p'][1];u_=dx*cs-dz*sn;w_=dx*sn+dz*cs; hu,hw=2.55,4.6; d=np.maximum(np.abs(u_)-hu,np.abs(w_)-hw); line(ss(.085,.075,np.abs(d)),yel)
        Tm=textimg(num); hgt=1.25;wd=hgt*Tm.shape[1]/Tm.shape[0]; uu=(u_+wd/2)/wd;vv=(w_-hw-.35)/hgt; k=(uu>0)&(uu<1)&(vv>0)&(vv<1); t=np.zeros(len(u_),np.float32); t[k]=Tm[((vv[k])*(Tm.shape[0]-1)).astype(int),(uu[k]*(Tm.shape[1]-1)).astype(int)]; line(t,yel)
        oil=ss(1.0,.2,np.hypot(u_/1.1,(w_+1.8)/1.9)+(n1[s]-.5)*1.3+(n2[s]-.5)*.6); c*=(1-.62*oil)[:,None]
        for q in (-1.47,1.47): tr=ss(.30,.24,np.abs(u_-q))*ss(-9,-4,w_)*ss(9.5,4.,w_)*(np.abs(((w_*6.6)%1)-.5)>.16)*(.30+.5*n2[s]); c*=(1-.55*tr)[:,None]
    r=np.hypot(p[:,0],p[:,2]); ang=np.arctan2(p[:,2],p[:,0]); rm=ss(.12,.10,np.abs(r-1.28)); line(rm*((ang*18/math.pi%2)<1),yel); line(rm*((ang*18/math.pi%2)>=1),blk)
    dz=np.abs(p[:,2]-(Z0+1.1)); hz=ss(.27,.25,dz)*(np.abs(p[:,0])<DX+.2); k=((p[:,0]+p[:,2])*2.0)%1<.5; line(hz*k,yel); line(hz*(~k),blk)
    for xx in (2.55,4.55): line(ss(.055,.045,np.abs(p[:,0]-xx))*(p[:,2]>-20.5)*(p[:,2]<5.8),wht,.7)
    dust=ss(9,0,np.minimum(p[:,0]-X0,X1-p[:,0])*3)*.35; c=c*(1-dust[:,None])+hx(0x6a5f4c)*dust[:,None]*.6; C[s]=c
    # 波板の壁
    s=S_('wall'); p=P[s]; al=np.where(np.abs(N[s][:,0])>.5,p[:,2],p[:,0]); f=(al*3.4)%1; rib=np.where(f<.14,-1,np.where((f>.5)&(f<.64),1,0)).astype(np.float32); tdir=np.where((np.abs(N[s][:,0])>.5)[:,None],np.array([[0,0,1.]]),np.array([[1.,0,0]])).astype(np.float32); nn=n[s]+tdir*(rib*.75)[:,None]; n[s]=nn/np.linalg.norm(nn,axis=1,keepdims=True)
    c=hx(0x7d8470)*(.74+.30*n1[s]+.16*n2[s])[:,None]; c*=(1-.10*(f>.64)-.0*(f<.14))[:,None]; 
    dado=p[:,1]<1.25; c[dado]=hx(0x59614c)*(.75+.3*n1[s]+.16*n2[s])[dado][:,None]; hz=(p[:,1]>1.25)&(p[:,1]<1.42); k=((al+p[:,1])*3.0)%1<.5; c[hz&k]=hx(0xc9971b)*.95;c[hz&~k]=hx(0x1b1a18)
    str_=ss(.50,.80,fbm(np.ascontiguousarray(np.stack([p[:,0]*4,p[:,1]*.18,p[:,2]*4],1).astype(np.float32)),1.6,4,33))*ss(0,H,p[:,1])*.8+ss(1.0,0,p[:,1])*.35*n2[s]*1.4; c=c*(1-.45*str_[:,None])+hx(0x5a4632)*(.35*str_[:,None])
    tg=np.array([TAG[q] for q in i[s]])
    for tx,side,z0,y0,hg in (('04','L',-2.4,4.10,.80),('第4分隊 格納庫','L',-4.75,4.18,.56),('04','R',-17.4,4.10,.80),('整備区画','R',-14.0,4.14,.70),('安全第一','F',-10.4,6.15,.75),('頭上注意','F',7.6,6.15,.75)):
        Tm=textimg(tx);wd=hg*Tm.shape[1]/Tm.shape[0]; q=z0-p[:,2] if side=='L' else (p[:,2]-z0 if side=='R' else p[:,0]-z0); uu=q/wd; vv=1-(p[:,1]-y0)/hg; k=(tg==side)&(uu>0)&(uu<1)&(vv>0)&(vv<1)
        t=np.zeros(len(uu),np.float32); t[k]=Tm[(vv[k]*(Tm.shape[0]-1)).astype(int),(uu[k]*(Tm.shape[1]-1)).astype(int)]; w=(t*np.clip(1.1-.8*ss(.5,.8,n2[s]),0,1)*.9)[:,None]; c=c*(1-w)+hx(0xe6dfcb)*w
    C[s]=c
    s=S_('roof'); p=P[s]; f=(p[:,2]*3.4)%1; nn=n[s].copy(); nn[:,2]+=np.where(f<.14,-.7,np.where((f>.5)&(f<.64),.7,0)); n[s]=nn/np.linalg.norm(nn,axis=1,keepdims=True); C[s]=hx(0x8a8c84)*(.6+.35*n1[s])[:,None]
    base('steel',0x59605a,.4,.35);base('frame',0x4a4f4b,.3);base('hood',0x3e4a3e,.2);base('hoodin',0xe8e4d8,.05);base('bulb',0xffffff,0)
    s=base('door',0x6d7560,.4,.5); f=(a[s]*lu[s]*2.2)%1; C[s]*=(1-.28*((f<.06)|(f>.94)))[:,None]; q=b[s]*lv[s]; C[s]=np.where(((q%1.8)<.07)[:,None],C[s]*.7,C[s]); hz=q<.5; k=((a[s]*lu[s]+q)*2.6)%1<.5; C[s]=np.where((hz&k)[:,None],hx(0xc9971b),np.where((hz&~k)[:,None],hx(0x1b1a18),C[s]))
    for nm,h in (('crate',0x8a6a42),('crate2',0x6f5a3c)): # 木箱：板の継ぎ目と枠
        s=base(nm,h,.5); u_,v_=a[s]*lu[s],b[s]*lv[s]; fr=edge[s]<.085; g=np.where(fr,0,((v_*7.2)%1<.05)); gr=fbm(np.ascontiguousarray(np.stack([u_*3+i[s]*3.7,v_*40,i[s]*1.0],1).astype(np.float32)),1.,3,5); C[s]*=(.72+.5*gr)[:,None]*(1-.75*g)[:,None]; C[s]*=(1-.5*ss(.012,.0,np.abs(edge[s]-.085)))[:,None]; C[s]*=np.where(fr,1.12,.92)[:,None]
    s=base('ammo',0x4a5136,.35,.7); u_,v_=a[s]*lu[s],b[s]*lv[s]; w=((v_>.12)&(v_<.17)&(u_>.12)&(u_<lu[s]-.12)); C[s]=np.where(w[:,None],hx(0xcdbf7a)*.8,C[s])
    base('drum',0x2f4a66,.4,.5);s=S_('drum');v_=b[s]*lv[s];C[s]*=(1-.45*(np.abs((v_%.293)-.146)>.135))[:,None];base('drum2',0x9a3c22,.4,.5);s=S_('drum2');v_=b[s]*lv[s];C[s]*=(1-.45*(np.abs((v_%.293)-.146)>.135))[:,None]
    base('bench',0x7a6242,.5,.3);base('red',0x9a2a1e,.3,.5);base('redbox',0xa62a20,.3,.4);base('pegb',0x8c866f,.3);s=S_('pegb');u_,v_=a[s]*lu[s],b[s]*lv[s];C[s]*=(1-.6*(np.hypot((u_%.06)-.03,(v_%.06)-.03)<.006))[:,None]
    s=base('locker',0x6c7568,.3,.4); u_,v_=a[s]*lu[s],b[s]*lv[s]; sl=(np.abs(u_-.3)<.13)&(((v_>1.55)&(v_<1.8))|((v_>.15)&(v_<.3)))&((v_*32%1)<.4); C[s]*=(1-.7*sl)[:,None]; C[s]=np.where(((np.abs(u_-.50)<.018)&(np.abs(v_-1.0)<.07))[:,None],hx(0x1a1a1a),C[s])
    s=base('pbox',0x8d928a,.2,.5); s=base('jersey',0xb5b0a2,.4,.4); k=((a[s]*lu[s]+b[s]*lv[s])*2.2)%1<.5; w=(b[s]*lv[s]>.35)&(b[s]*lv[s]<.72); C[s]=np.where((w&k)[:,None],hx(0xc9971b)*.9,np.where((w&~k)[:,None],hx(0x1b1a18),C[s]))
    # 作戦図の板
    s=S_('board'); 
    if s.any():
        u_,v_=a[s]*lu[s],b[s]*lv[s]; big=(lu[s]>3)&(lv[s]>2); c=np.tile(hx(0x1c2a26),(s.sum(),1)); gd=((u_%.25)<.008)|((v_%.25)<.008); c[gd]=hx(0x2f5a4c); 
        w=(np.sin(u_*2.1+np.sin(v_*1.7)*1.4)+np.sin(v_*3.1+u_*.7)); c[np.abs(w-.25)<.035]=hx(0x4f8f78); c[np.abs(w-1.0)<.03]=hx(0x4f8f78)
        for (x_,y_,r_) in ((1.4,1.5,.30),(2.6,.9,.22),(3.2,1.8,.26)): d=np.hypot(u_-x_,v_-y_); c[np.abs(d-r_)<.013]=hx(0xe0482c); c[d<.03]=hx(0xe0482c)
        fr=edge[s]<.06; c[fr]=hx(0x3a3d3a); Tm=textimg('第7市街地 作戦図');hg=.20;wd=hg*Tm.shape[1]/Tm.shape[0];uu=(u_-.15)/wd;vv=1-(v_-2.18)/hg;k=big&(uu>0)&(uu<1)&(vv>0)&(vv<1);t=np.zeros(len(uu),np.float32);t[k]=Tm[(vv[k]*(Tm.shape[0]-1)).astype(int),(uu[k]*(Tm.shape[1]-1)).astype(int)];c=c*(1-t[:,None])+hx(0xd9e6dc)*t[:,None]; C[s]=np.where(big[:,None],c,hx(0x3a3d3a))
    return np.clip(C,.004,.92),n
EMI={'bulb':np.array([14.,12.2,9.6]),'board':0}
# ---- 光
own,a,b=texels(LQ); K,i,P,N,aa,bb=at(own,a,b,True); C,Ns=paint(i,P,N,aa,bb); inner=((a[K]>-.001)&(a[K]<1.001)&(b[K]>-.001)&(b[K]<1.001)); M=len(i); print('光の点',M,'内側',inner.sum())
tri=[];tid=[]
for q in range(len(faces)):
    o,u,v=O[q],U[q],V[q]; tri+=[[o,o+u,o+u+v],[o,o+u+v,o+v]];tid+=[q,q]
tri=np.array(tri,np.float32);nf=len(tri);allt=np.concatenate([tri,TKT.astype(np.float32)]);sc=rtcs.EmbreeScene();mesh=TriangleMesh(sc,allt);print('三角',len(allt))
def hit(o,d): return sc.run(o.astype(np.float32),d.astype(np.float32),output=1)
def vis(o,d,L): # 遮られていなければ 1
    r=np.empty(len(o),np.float32)
    for q in range(0,len(o),2000000): r[q:q+2000000]=sc.run(o[q:q+2000000].astype(np.float32),d[q:q+2000000].astype(np.float32),query='DISTANCE')
    return r>=L-.03
E=np.zeros((M,3),np.float32); org=P+N*.012; t0=time.time()
def area(o,u,v,n,rad,k,clip=None): # 四角い光
    for q in range(k):
        s=(q+rng.random(M))/k if False else rng.random(M); t=rng.random(M); X=o+u*s[:,None]+v*t[:,None]; D=X-org; L=np.linalg.norm(D,axis=1); D/=L[:,None]; ci=(D*Ns).sum(1); cg=(D*N).sum(1); cl=-(D@n); g=(ci>0)&(cg>0)&(cl>0); w=np.zeros(M,np.float32); j=np.where(g)[0]; 
        if len(j)==0: continue
        w[j]=vis(org[j],D[j],L[j])*ci[j]*cl[j]/(L[j]**2)*np.linalg.norm(np.cross(u,v))/math.pi; E[:]+=(w/k)[:,None]*rad
SKY=np.array([1.75,2.15,2.75])
area(np.array([-DX,0,Z0-.02]),np.array([2*DX,0,0]),np.array([0,DH,0]),np.array([0,0,1.]),SKY*1.15,40)
for c in wins:
    for sx in (-1,1):
        x=X0 if sx<0 else X1; area(np.array([x-sx*.0,WY,c-WW/2]),np.array([0,0,WW]),np.array([0,WH,0]),np.array([-sx,0,0.]),SKY*1.0,10)
for (x,y,z) in LAMPS: # 灯り（下向き）
    for q in range(8):
        X=np.array([x,y-.01,z])+np.stack([(rng.random(M)-.5)*.5,np.zeros(M),(rng.random(M)-.5)*.5],1); D=X-org; L=np.linalg.norm(D,axis=1); D/=L[:,None]; ci=(D*Ns).sum(1); cg=(D*N).sum(1); cl=D[:,1]; j=np.where((ci>0)&(cg>0)&(cl>.05))[0]; w=np.zeros(M,np.float32); w[j]=vis(org[j],D[j],L[j])*ci[j]*np.minimum(1,cl[j]*1.6)*cl[j]/np.maximum(L[j],.5)**2; E+=(w/8)[:,None]*np.array([1.,.90,.75])*30.
sun=np.array([.30,.60,-.74]);sun/=np.linalg.norm(sun)
for q in range(12):
    D=np.tile(sun,(M,1))+rng.normal(0,.010,(M,3)); D/=np.linalg.norm(D,axis=1)[:,None]; ci=(D*Ns).sum(1); cg=(D*N).sum(1); j=np.where((ci>0)&(cg>0))[0]; w=np.zeros(M,np.float32); w[j]=vis(org[j],D[j],np.full(len(j),200.))*ci[j]; E+=(w/12)[:,None]*np.array([6.2,5.4,4.3])
print('直接の光 %.0fs'%(time.time()-t0),E[inner].mean(0),E.max(0))
# 照り返し（3 回）
idx=np.full(own.shape,-1,np.int32); idx[K]=np.arange(M); TKA=np.array([.075,.072,.045]); Ed=E.copy(); Rad=C*Ed; Es=np.zeros_like(E)
emi=np.zeros((M,3),np.float32); emi[MID[i]==names.index('bulb')]=[9,7.8,6]; bad=np.zeros(M,np.float32)
from bake import hemi
UVa=np.array([UV[q] for q in range(len(faces))])
for bounce in range(3):
    G_=np.zeros((M,3),np.float32); R=[64,64,48][bounce]; 
    for ch in range(0,R,8):
        d=hemi(Ns.astype(np.float32),8,rng); o=np.repeat(org[:,None],8,1).reshape(-1,3); d=d.reshape(-1,3); nr=np.repeat(N,8,0); fl=(d*nr).sum(1)<0; d[fl]-=2*((d[fl]*nr[fl]).sum(1))[:,None]*nr[fl]
        h=hit(o,d); p=h['primID']; ok=p>=0; L=np.zeros((len(o),3),np.float32); w=ok&(p<nf); j=np.where(w)[0]; f=p[j]//2; X=o[j]+d[j]*h['tfar'][j][:,None]; rel=X-O[f]; uu=(rel*U[f]).sum(1)/(U[f]**2).sum(1); vv=(rel*V[f]).sum(1)/(V[f]**2).sum(1); fx=((UVa[f,0]+np.clip(uu,0,.999)*UVa[f,2])//LQ).astype(int); fy=((UVa[f,1]+np.clip(vv,0,.999)*UVa[f,3])//LQ).astype(int); q=idx[fy,fx]; back=(d[j]*NN[f]).sum(1)>0; L[j]=np.where((back|(q<0))[:,None],0,Rad[q]+(emi[q] if bounce==0 else 0)*0)
        if bounce==0: np.add.at(bad,np.repeat(np.arange(M),8)[j[back]],1./R)
        t=np.where(ok&(p>=nf))[0]; L[t]=TKA*.55; G_+=L.reshape(M,8,3).sum(1)/R
    Rad=C*G_; Es+=G_; print('照り返し',bounce,'%.0fs'%(time.time()-t0),G_[inner].mean(0))
E=Ed+Es+np.array([.050,.052,.054],np.float32); good=bad<.30; print('埋まった点',(~good).sum())
# にじみ取り：面ごとに軽くぼかす。埋まった所は周りから広げる
LM=np.zeros((S//LQ,S//LQ,3),np.float32); LM[K]=E; w=np.zeros(own.shape,np.float32); w[K]=good&inner; num=LM*w[...,None]
def blur(A,s): return cv2.GaussianBlur(A,(0,0),s)
big=np.zeros_like(LM)
for q,(x,y,wd,h) in UV.items():
    ax,ay,bx,by=x//LQ-1,y//LQ-1,(x+wd)//LQ+1,(y+h)//LQ+1; W_=w[ay:by,ax:bx]; Nm=num[ay:by,ax:bx]; o=np.zeros_like(Nm)
    c0=cv2.GaussianBlur(Nm,(0,0),.75,borderType=cv2.BORDER_CONSTANT); w0=cv2.GaussianBlur(W_,(0,0),.75,borderType=cv2.BORDER_CONSTANT); o=c0/np.maximum(w0,1e-5)[...,None]; m=w0<.12
    if m.any():
        c1=cv2.GaussianBlur(Nm,(0,0),4,borderType=cv2.BORDER_CONSTANT);w1=cv2.GaussianBlur(W_,(0,0),4,borderType=cv2.BORDER_CONSTANT); o[m]=(c1/np.maximum(w1,1e-5)[...,None])[m]
    big[ay:by,ax:bx]=o
# ---- 仕上げ：細かい色 × 光
own,a,b=texels(1); K,i,P,N,aa,bb=at(own,a,b,True); C,_=paint(i,P,N,aa,bb); up=cv2.resize(big,(S,S),interpolation=cv2.INTER_LINEAR)[K]
# 波板の凹凸は細かい画素で明るさに反映
s=MID[i]==names.index('wall'); al=np.where(np.abs(N[s][:,0])>.5,P[s][:,2],P[s][:,0]); f=(al*3.4)%1; up[s]*=(1+np.where(f<.14,-.30,np.where((f>.5)&(f<.64),.22,0)))[:,None]
out=C*up; e=MID[i]==names.index('bulb'); out[e]=[12,10.5,8]; e=MID[i]==names.index('hoodin'); out[e]=np.maximum(out[e],[2.2,1.9,1.45]); bi=names.index('board'); s=MID[i]==bi; out[s]+=C[s]*.9
img=np.zeros((S,S,3),np.float32); img[K]=out; np.save('/tmp/hg_lin.npy',img.astype(np.float16)); enc=np.sqrt(np.clip(img/4,0,1)); od='/home/claude/asset/work/out/x'
Image.fromarray((enc*255+.5).astype(np.uint8)).save(od+'/hg.webp',quality=93,method=6); print('絵',os.path.getsize(od+'/hg.webp')//1024,'KB 最大',out.max(),'平均',out.mean(0))
# 形：頂点 4 つずつ。粗さと細かい模様の種類
RL={'floor':(.42,1),'wall':(.62,5),'roof':(.8,5),'steel':(.55,5),'frame':(.6,5),'hood':(.5,5),'hoodin':(.7,0),'bulb':(1,0),'door':(.55,5),'crate':(.8,6),'crate2':(.8,6),'ammo':(.5,5),'drum':(.42,5),'drum2':(.42,5),'bench':(.6,6),'red':(.4,5),'redbox':(.4,5),'pegb':(.8,1),'locker':(.45,5),'pbox':(.5,5),'jersey':(.8,1),'board':(.25,0)}
v=[];ix=[]
for q in range(len(faces)):
    x,y,wd,h=UV[q]; o,u_,v_=O[q],U[q],V[q]; r,l=RL[MAT[q]]; k=len(v)
    for (s,t) in ((0,0),(1,0),(1,1),(0,1)): p=o+u_*s+v_*t; v.append([*p,*NN[q],(x+s*wd)/S,(y+t*h)/S,r,l])
    ix+=[k,k+1,k+2,k,k+2,k+3]
v=np.array(v,np.float32); ix=np.array(ix,np.uint16 if len(v)<65536 else np.uint32); hd=json.dumps(dict(nv=len(v),ni=len(ix),i32=len(v)>=65536,tank=[TK,T2],door=[DX,DH,Z0],win=[wins,WW,WY,WH,X0,X1])).encode(); hd+=b' '*((4-len(hd)%4)%4)
open(od+'/hg.bin','wb').write(struct.pack('<I',len(hd))+hd+v.tobytes()+ix.tobytes()); print('頂点',len(v),'三角',len(ix)//3,os.path.getsize(od+'/hg.bin')//1024,'KB')

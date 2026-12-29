# 山の主の形：なめらかな体（body.py）に、尾根・谷すじ・地層の段・割れた岩の板を足し、口・鼻・目のくぼみをけずる
import numpy as np, math
from numba import njit, prange
import kit, body
from kit import ND, pn, fbm, ridge, worley, ss, smin, smax, prim
REG={'hip':0,'sp1':0,'sp2':0,'chest':0,'sc':0,'nk1':1,'nk2':1,'head':2,'jaw':2,'ua':3,'th':3,'fa':4,'sh':4,'hd':5,'ht':5,'ft':5,'tt':5,'tl1':6,'tl2':6,'tl3':6,'tl4':6} # 0 胴 1 首 2 頭 3 脚の上 4 脚の下 5 足 6 尾 7 爪
NR=8
HD=np.array([*body.HC,*body.HM.ravel()]) # 頭の中心と軸
def regs(PA): # 部品ごとの場所の番号
    r=np.array([REG[body.BN[int(q[2])].rstrip('LR') if body.BN[int(q[2])][-1] in 'LR' else body.BN[int(q[2])]] for q in PA],np.int32); r[body.CL]=7; return r
@njit(**ND)
def shape(px,py,pz,PA,RG,rd): # 足す部品だけの距離と、場所ごとの距離
    d=1e9
    for i in range(NR): rd[i]=1e3
    for i in range(PA.shape[0]):
        Q=PA[i]; c=prim(px,py,pz,Q); r=RG[i]
        if c<rd[r]: rd[r]=c
        d=smin(d,c,Q[1]) if d<1e8 else c
    return d
@njit(**ND)
def cuts(px,py,pz,d,PC):
    for i in range(PC.shape[0]): d=smax(d,-prim(px,py,pz,PC[i]),-PC[i,1])
    return d
@njit(**ND)
def plates(x,y,z,s,seed,sx,sy,sz): # 割れた岩の板：（板の高さ。1 枚ごとに向きの違う平らな面、ひび 0..1）。ひびは所々で閉じ、段だけが残る
    a,b,h,vx,vy,vz=worley(x/(s*sx),y/(s*sy),z/(s*sz),seed); e=b-a; h2=(h*1103515245+12345)&0xffffff; op=ss(-.10,.34,pn(x/(s*1.25)+seed*.37,y/(s*1.5),z/(s*1.25),seed+9)+.35*pn(x/(s*.5),y/(s*.5)+seed*.7,z/(s*.5),seed+17))
    return ((h&255)/255.-.5)*.8+(vx*((h2&255)/127.5-1)+vy*(((h2>>8)&255)/127.5-1)+vz*(((h2>>16)&255)/127.5-1))*.75, (1-ss(.006,.028+.085*op,e))*(.06+.94*op)
@njit(**ND)
def lip(x,z): # 口のすき間の高さ（頭の座標）。口の端は少し上がり、前はくちばしのように下がる
    t=min(max((z-8)/54.,0.),1.); return -9.4-4.6*t-1.7*math.sin(t*math.pi)+2.2*max(0.,t-.45)*(1-math.exp(-(x*x)/90.))-1.2*math.exp(-(x*x)/40.)*ss(.7,1.,t)
@njit(**ND)
def mouth(px,py,pz,H): # 口のすき間：H=頭の中心(3) 軸(9)
    px-=H[0]; py-=H[1]; pz-=H[2]; x=H[3]*px+H[6]*py+H[9]*pz; y=H[4]*px+H[7]*py+H[10]*pz; z=H[5]*px+H[8]*py+H[11]*pz
    if z<0 or z>75 or abs(x)>40: return 9.
    ax=abs(x); yl=lip(x,z); r=((ax/24.5)**2.4+(max(z-14.,0.)/47.)**2.4)**(1/2.4); inn=ss(3.0,6.6,(1-r)*24)*ss(11,22,z) # くちびるの内側は空どう
    e=abs(y-yl)-(.5+inn*3.0+ss(.955,1.09,r)*.65*ss(11,26,z)); b=max(9.5-z,ax-31); return max(e,b)
def dent(): # 歯の場所（頭の座標）：[横, 前, 太さ, 長さ, 上は 1・下は -1]。くちびるの内側に沿って、間をあけて並べる。所々欠けている
    R=np.random.default_rng(5); t=np.linspace(-.12,math.pi+.12,900); q=.795; x=24.5*q*np.sign(np.cos(t))*np.abs(np.cos(t))**(2/2.4); z=14+47*q*np.sign(np.sin(t))*np.abs(np.sin(t))**(2/2.4); L=np.concatenate([[0],np.cumsum(np.hypot(np.diff(x),np.diff(z)))]); out=[]
    for up in (1,-1):
        s=R.uniform(0,2)
        while s<L[-1]:
            i=int(np.searchsorted(L,s)); 
            if z[i]>17 and R.random()>.10: out.append([x[i],z[i],R.uniform(1.15,1.75),R.uniform(1.7,2.6),up])
            s+=R.uniform(3.3,4.6)
    return np.array(out)
TE=dent()
@njit(**ND)
def teeth(px,py,pz,H,TE): # 歯までの距離
    px-=H[0]; py-=H[1]; pz-=H[2]; x=H[3]*px+H[6]*py+H[9]*pz; y=H[4]*px+H[7]*py+H[10]*pz; z=H[5]*px+H[8]*py+H[11]*pz; d=9.
    if z<10 or z>66 or abs(x)>30: return d
    yl=lip(x,z)
    if abs(y-yl)>6: return d
    for i in range(TE.shape[0]):
        v=(y-yl)*TE[i,4]; q=math.sqrt((x-TE[i,0])**2+(z-TE[i,1])**2)
        if q>5: continue
        r=TE[i,2]; b=.75+r*.55; t=min(max((4.4-v)/(4.4-b),0.),1.); R=r*(1.12-.52*t); e=math.sqrt(q*q+(v-(4.4+(b-4.4)*t))**2)-R; d=min(d,e*.9)
    return d
@njit(**ND)
def mouthin(px,py,pz,H): # 口の中か（0..1）と、奥の深さ（0 くちびる..1 のど）
    px-=H[0]; py-=H[1]; pz-=H[2]; x=H[3]*px+H[6]*py+H[9]*pz; y=H[4]*px+H[7]*py+H[10]*pz; z=H[5]*px+H[8]*py+H[11]*pz
    if z<4 or z>75 or abs(x)>32: return 0.,0.
    r=((abs(x)/24.5)**2.4+(max(z-14.,0.)/47.)**2.4)**(1/2.4); return ss(1.03,.95,r)*ss(5.2,4.2,abs(y-lip(x,z))),ss(58.,14.,z)
@njit(**ND)
def disp(x,y,z,nx,ny,nz,w,E,fine,out): # 表面をどれだけ外へ出すか（m）。out=[ひび, 山, 段, 横]。fine=0 は大きな形だけ
    wx=fbm(x/30,y/30,z/30,3,11)*13; wy=fbm(x/34,y/40,z/34,3,12)*13; wz=fbm(x/30,y/30,z/30,3,13)*13
    T=w[0]+w[1]*.8+w[6]*.7; U=ss(.10,.72,ny); L=ss(-.45,.05,ny); side=1-ss(.40,.85,abs(ny)); D=0.; cr=0.
    M=T*U
    a=ridge((x+wx)/58,(y+wy)/90,(z+wz)/44,4,21); D+=M*(a*17-7.5) # 尾根と谷
    a=ridge((x+wx)/21,(y+wy)/40,(z+wz)/19,3,22); D+=M*(a*5.4-2.2)
    g=ridge((z+wz*1.3)/27+x/90,(y+wy)/120,x/80,3,31); D+=(T*L*side+w[3]*L*.45)*(g*9.5-4.4) # 斜面を下る谷すじ
    # 地層の段：高さも出っぱりもそろえない。谷すじで切れる
    s=(y+wy*1.9+z*.10-x*.07)/12.5; k0=math.floor(s); fr=s-k0; k=(int(k0)*7919+13)&255; r=.35+.5*(k/255.); led=(1-ss(r*.2,1.,fr))*ss(.0,.09,fr); br=ss(-.12,.20,fbm(x/23+k0*3.1,y/40,z/23,2,33))
    q=(T*L*(.18+.82*side)+w[3]*.45*L)*br; D+=q*(led*5.0-1.6); out[2]=led*q
    # 割れた岩の板
    RK=T*(1-U*.85)+w[3]*1.+w[1]*.2; p1,c1=plates(x+wx*.4,y+wy*.4,z+wz*.4,13.5,41,1.,1.35,1.); D+=RK*(p1*4.2-c1*1.6)+w[6]*(p1*2.4-c1*1.1); cr=max(cr,c1*min(1.,RK+w[6]))
    A=T*.42*(1-U*.8)+w[3]*.55+w[4]*1.05+w[5]*.75+w[6]*.6+w[1]*.45+w[2]*.52; p2,c2=plates(x+wx*.3,y+wy*.3,z+wz*.3,6.2,42,1.,.85,1.); D+=A*(p2*2.2-c2*1.0); cr=max(cr,c2*min(1.,A*1.3))
    if fine>0:
        A=T*.30*(1-U*.6)+w[3]*.42+w[4]*.6+w[5]*.75+w[6]*.45+w[2]*.52+w[1]*.40; p3,c3=plates(x+wx*.2,y+wy*.2,z+wz*.2,2.4,43,1.,1.,1.); D+=A*(p3*.85-c3*.42); cr=max(cr,c3*min(1.,A)*.7)
        D+=(1-w[7])*(fbm(x/1.6,y/1.6,z/1.6,3,54)*.42+M*fbm(x/3.4,y/3.4,z/3.4,2,55)*.6)
    # 関節のしわ（前後に寄った細い谷）
    D+=(w[4]*.55+w[5]*.35)*(pn(x/9,(y+wy*.5)/2.9,z/9,51)*.9)
    D+=w[2]*(fbm(x/11,y/7,z/11,2,52)*1.5)
    D=max(-7.5,min(8.5,D))
    # 爪：縦のすじだけ
    D=D*(1-w[7])+w[7]*pn(x/1.1,y/9,z/9,53)*.16; cr*=1-w[7]
    # 目のまわりは静かにする
    for i in range(E.shape[0]):
        dx=abs(x)-E[i,0] if E[i,7]>0 else x-E[i,0]; dd=math.sqrt(dx*dx+(y-E[i,1])**2+(z-E[i,2])**2)/E[i,6]
        if dd<2.6: t=ss(1.15,2.4 if E[i,7]>0 else 2.6,dd); D=D*t+E[i,8]*(1-t); cr*=t
    out[0]=cr; out[1]=M; out[3]=T*L*side; return D
@njit(**ND)
def sockets(x,y,z,d,E): # 体の目：岩の盛り上がり、上のひさし、丸いくぼみ
    for i in range(E.shape[0]):
        r=E[i,6]; cx=x-E[i,0]; cy=y-E[i,1]; cz=z-E[i,2]
        if E[i,7]>0 or cx*cx+cy*cy+cz*cz>r*r*16: continue
        nx=E[i,3]; ny=E[i,4]; nz=E[i,5]; tx=E[i,9]; ty=E[i,10]; tz=E[i,11]; bx=ny*tz-nz*ty; by=nz*tx-nx*tz; bz=nx*ty-ny*tx # n 前、t 横、b 上
        u=(cx*tx+cy*ty+cz*tz)/r; v=(cx*bx+cy*by+cz*bz)/r; w=(cx*nx+cy*ny+cz*nz)/r
        m=(math.sqrt((u/1.9)**2+((v+.1)/1.55)**2+((w+.35)/1.0)**2)-1)*1.0*r; d=smin(d,m,r*.9) # 盛り上がり
        qx=abs(u)-1.55; qy=abs(v-1.12+.10*u*u)-.16; qz=abs(w+.1)-1.0; q=(math.sqrt(max(qx,0.)**2+max(qy,0.)**2+max(qz,0.)**2)+min(max(qx,max(qy,qz)),0.)-.22)*r; d=smin(d,q,r*.45) # ひさし
        qy=abs(v+1.02-.12*u*u)-.10; qx=abs(u)-1.2; qz=abs(w+.2)-.85; q=(math.sqrt(max(qx,0.)**2+max(qy,0.)**2+max(qz,0.)**2)+min(max(qx,max(qy,qz)),0.)-.20)*r; d=smin(d,q,r*.45) # 下のふち
        d=smax(d,-(math.sqrt(u*u+v*v+w*w)-1.10)*r,r*.12)
    return d
@njit(**ND)
def weigh(rd,w):
    m=1e9; t=0.
    for i in range(NR): m=min(m,rd[i])
    for i in range(NR): v=math.exp(-min((rd[i]-m)/(2.2 if i!=7 else .25),30.)); w[i]=v; t+=v
    if rd[7]>m+.4: t-=w[7]; w[7]=0
    for i in range(NR): w[i]/=t
@njit(**ND)
def tri(G,o,h,x,y,z): # 粗い升目の値をなめらかに読む
    a=(x-o[0])/h; b=(y-o[1])/h; c=(z-o[2])/h; i=min(max(int(a),0),G.shape[0]-2); j=min(max(int(b),0),G.shape[1]-2); k=min(max(int(c),0),G.shape[2]-2); a-=i; b-=j; c-=k; a=min(max(a,0.),1.); b=min(max(b,0.),1.); c=min(max(c,0.),1.)
    return ((G[i,j,k]*(1-c)+G[i,j,k+1]*c)*(1-b)+(G[i,j+1,k]*(1-c)+G[i,j+1,k+1]*c)*b)*(1-a)+((G[i+1,j,k]*(1-c)+G[i+1,j,k+1]*c)*(1-b)+(G[i+1,j+1,k]*(1-c)+G[i+1,j+1,k+1]*c)*b)*a
@njit(**ND)
def nrm(G,o,h,x,y,z,n): # なめらかな体の向き
    e=2.; n[0]=tri(G,o,h,x+e,y,z)-tri(G,o,h,x-e,y,z); n[1]=tri(G,o,h,x,y+e,z)-tri(G,o,h,x,y-e,z); n[2]=tri(G,o,h,x,y,z+e)-tri(G,o,h,x,y,z-e); l=math.sqrt(n[0]**2+n[1]**2+n[2]**2)+1e-9; n[0]/=l; n[1]/=l; n[2]/=l
@njit(**ND)
def field(x,y,z,PA,RG,PC,E,G,go,gh,fine,rd,w,n,out): # 仕上がりの形の距離
    d=tri(G,go,gh,x,y,z)
    if d>19 or d<-17: return d
    d=shape(x,y,z,PA,RG,rd)
    weigh(rd,w); nrm(G,go,gh,x,y,z,n); d=cuts(x,y,z,sockets(x,y,z,d-disp(x,y,z,n[0],n[1],n[2],w,E,fine,out),E),PC); return min(smax(d,-mouth(x,y,z,HD),1.4),teeth(x,y,z,HD,TE)) if z>88 else d
@njit(parallel=True,**ND)
def full(PA,RG,PC,E,G,go,gh,fine,o,n,h):
    R=np.empty((n[0],n[1],n[2]),np.float32)
    for i in prange(n[0]):
        rd=np.empty(NR); w=np.empty(NR); nn=np.empty(3); out=np.zeros(4)
        for j in range(n[1]):
            for k in range(n[2]): R[i,j,k]=field(o[0]+i*h,o[1]+j*h,o[2]+k*h,PA,RG,PC,E,G,go,gh,fine,rd,w,nn,out)
    return R
@njit(parallel=True,**ND)
def fieldp(P,PA,RG,PC,E,G,go,gh,fine): # 点ごと：距離、出っぱり、ひびなど、場所の重み
    m=len(P); d=np.empty(m,np.float32); O=np.empty((m,4),np.float32); WW=np.empty((m,NR),np.float32)
    for i in prange(m):
        rd=np.empty(NR); w=np.zeros(NR); nn=np.empty(3); out=np.zeros(4); d[i]=field(P[i,0],P[i,1],P[i,2],PA,RG,PC,E,G,go,gh,fine,rd,w,nn,out)
        for q in range(4): O[i,q]=out[q]
        for q in range(NR): WW[i,q]=w[q]
    return d,O,WW
class Form:
    def __init__(s,body_eyes=True):
        s.PA,s.PC=body.build(); s.RG=regs(s.PA); s.go=np.array([-84.,-10.,-218.]); s.gh=1.5; n=((np.array([84,150,176])-s.go)/s.gh).astype(np.int64)+1; s.G=kit.grid(s.PA,s.go,n,s.gh)
        s.E=np.array([[*body.hw(e['c']),*(body.HM@e['d']),e['r'],1.,0,1,0,0] for e in body.EYES],float); s.nh=len(s.E)
        if body_eyes: s.place()
    def args(s): return s.PA,s.RG,s.PC,s.E,s.G,s.go,s.gh
    def place(s): # 体の目を、山道の家の灯りのように、等高線に沿って並べる
        R=np.random.default_rng(26); c=[]; PA=s.PA
        def march(p,d,far=140): # 外から光線を進めて、なめらかな体に当てる
            t=0.
            for i in range(200):
                q=p+d*t; v=float(tri(s.G,s.go,s.gh,*q))
                if v<.05: return q
                t+=max(v*.8,.05)
                if t>far: return None
        for sd in (1,-1):
            for lv,(y0,z0,z1,st) in enumerate([(71,-94,76,13.5),(83,-88,70,12.5),(95,-70,60,13.5),(107,-26,46,15),(58,-78,66,22)]):
                z=z0+R.uniform(0,st)
                while z<z1:
                    y=y0+R.uniform(-3.5,3.5)+6*math.sin(z/31+sd*1.3+lv); c.append((np.array([sd*100.,y,z]),np.array([-sd*1.,0,0]))); z+=st*R.uniform(.72,1.35)
        for x,y in [(-34,84),(-21,97),(22,93),(36,79),(9,106),(-8,112),(30,66),(-38,63)]: c.append((np.array([x+R.uniform(-2,2),y+R.uniform(-2,2),150.]),np.array([0,0,-1.])))
        for x,y in [(-20,82),(17,76),(3,92),(-6,62)]: c.append((np.array([x*1.,y,-240.]),np.array([0,0,1.])))
        out=[]; rd=np.empty(NR); w=np.empty(NR); nn=np.empty(3); o=np.zeros(4)
        for p,d in c:
            q=march(p,d)
            if q is None: continue
            shape(*q,PA,s.RG,rd); weigh(rd,w); nrm(s.G,s.go,s.gh,*q,nn)
            if w[2]>.15 or w[4]+w[5]+w[7]>.3 or nn[1]>.80 or nn[1]<-.35 or (w[1]>.4 and q[2]>78): continue
            r=float(R.choice([1.3,1.6,1.95,2.4],p=[.3,.35,.25,.1])); D=float(disp(*q,*nn,w,s.E[:s.nh],0,o)); D=min(max(D,-2.5),5.); n=nn.copy(); n[1]=min(max(n[1],-.12),.30); n/=np.linalg.norm(n); a=np.radians(R.uniform(-13,13)); t=np.cross([0,1,0],n); t/=np.linalg.norm(t); b=np.cross(n,t); t=t*math.cos(a)+b*math.sin(a)
            q=q+nn*D-n*r*.25
            if any(np.linalg.norm(q-e[:3])<9.2 for e in out): continue
            out.append([*q,*n,r,0.,D,*t])
        s.E=np.concatenate([s.E,np.array(out)]); print('体の目',len(out),'頭の目',s.nh*2)
    def mesh(s,h,fine=0,op=1,lo=(-80,-5,-210),hi=(80,146,166)):
        from skimage.measure import marching_cubes, label
        o=np.array(lo,float); n=((np.array(hi,float)-o)/h).astype(np.int64)+1; g=full(*s.args(),fine,o,n,h); L=label(g<0,connectivity=1); c=np.bincount(L.ravel()); c[0]=0; g[(g<0)&(L!=c.argmax())]=.3*h # 離れた小さなかけらを消す
        L=label(g>=0,connectivity=1); g[(g>=0)&(L!=L[0,0,0])]=-.3*h # 中の空洞も消す
        if op: # 紙のように薄いかけらを消す（爪のある足もとは残す）
            from scipy.ndimage import maximum_filter, minimum_filter
            q=minimum_filter(maximum_filter(g,3),3); y=o[1]+np.arange(n[1])*h; k=y>17; g[:,k]=np.maximum(g[:,k],np.where(q[:,k]>0,q[:,k],-9)); L=label(g<0,connectivity=1); c=np.bincount(L.ravel()); c[0]=0; g[(g<0)&(L!=c.argmax())]=.3*h
        V,F,N,_=marching_cubes(g,0,spacing=(h,h,h)); return V+o,F,N

# 葉の絵を作る道具。葉・小枝・花びら・針の葉を本当の形で組み、正面から平行投影で撮る（重なりの陰、上からの光、葉を透けた光つき）
#   使い方は leaf.py。1 枚の札は 1×1 の正方形（x は -.5〜.5、y は 0〜1、z が手前）。根もとは下のまん中
import numpy as np, math
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh

def lin(c):
    if isinstance(c,str): c=[int(c[i:i+2],16)/255 for i in (1,3,5)]
    c=np.array(c,np.float64); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c):
    c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def nz(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)

class Sprig:
    """三角形の集まり。leaf() と tube() で足していく"""
    def __init__(s,seed): s.r=np.random.RandomState(seed);s.T=[];s.CF=[];s.CB=[];s.UV=[];s.K=[]
    def U(s,a,b,n=None): return a+(b-a)*s.r.rand(*(() if n is None else (n,)))
    # --- 枝：点の列 P（n×3）と半径
    def tube(s,P,R,col,seg=5):
        P=np.asarray(P,float);R=np.broadcast_to(np.asarray(R,float),(len(P),));d=nz(np.gradient(P,axis=0));a=nz(np.cross(d,np.where(np.abs(d[:,2:3])>.9,[[1.,0,0]],[[0,0,1.]])));b=np.cross(d,a)
        t=np.arange(seg)/seg*2*math.pi;Q=P[:,None]+(a[:,None]*np.cos(t)[None,:,None]+b[:,None]*np.sin(t)[None,:,None])*R[:,None,None]
        i=np.arange(len(P)-1)[:,None];j=np.arange(seg)[None];k=(j+1)%seg;A,B,C,D=Q[i,j],Q[i,k],Q[i+1,k],Q[i+1,j]
        T=np.concatenate([np.stack([A,B,C],2).reshape(-1,3,3),np.stack([A,C,D],2).reshape(-1,3,3)]);n=len(T);c=np.broadcast_to(lin(col),(n,3))
        s.T.append(T);s.CF.append(c);s.CB.append(c);s.UV.append(np.zeros((n,3,2)));s.K.append(np.zeros(n,int))
    # --- 葉をまとめて n 枚。base 根もと、a 伸びる向き、nn 表の向き、L 長さ、W 幅、prof 幅の形 [(t,w)…]、fold 二つ折り、curl 先の垂れ
    def leaves(s,base,a,nn,L,W,cf,cb,prof,fold=.18,curl=.12,kind=1,wave=0.):
        base=np.asarray(base,float);n=len(base);a=nz(np.asarray(a,float));side=nz(np.cross(np.asarray(nn,float),a));nn=np.cross(a,side);L=np.broadcast_to(L,(n,));W=np.broadcast_to(W,(n,));curl=np.broadcast_to(curl,(n,));fold=np.broadcast_to(fold,(n,))
        m=len(prof);t=np.array([p[0] for p in prof]);w=np.array([p[1] for p in prof])
        ph=s.r.rand(n)*6.28
        mid=base[:,None]+a[:,None]*(L[:,None]*t[None]*(1-.25*np.abs(curl)[:,None]*t[None]))[...,None]-nn[:,None]*(L*curl)[:,None,None]*(t**2)[None,:,None]
        up=(W[:,None]*w[None])*fold[:,None]+(wave*W[:,None]*np.sin(t[None]*9+ph[:,None]) if wave else 0)
        dn=(W[:,None]*w[None])*fold[:,None]-(wave*W[:,None]*np.sin(t[None]*9+ph[:,None]) if wave else 0)
        l=mid+side[:,None]*(W[:,None]*w[None])[...,None]+nn[:,None]*up[...,None]; r=mid-side[:,None]*(W[:,None]*w[None])[...,None]+nn[:,None]*dn[...,None]
        T=[];UV=[]
        for i in range(m-1):
            for e,sg in ((l,1),(r,-1)):
                A,B,C,D=mid[:,i],mid[:,i+1],e[:,i+1],e[:,i];ua,ub,uc,ud=(t[i],0),(t[i+1],0),(t[i+1],sg),(t[i],sg)
                if w[i+1]>0: T.append(np.stack([A,B,C],1));UV.append((ua,ub,uc))
                if w[i]>0: T.append(np.stack([A,C,D],1));UV.append((ua,uc,ud))
        k=len(T);T=np.stack(T,1).reshape(-1,3,3);UV=np.broadcast_to(np.array(UV,float)[None],(n,k,3,2)).reshape(-1,3,2)
        cf=np.broadcast_to(cf,(n,3));cb=np.broadcast_to(cb,(n,3))
        s.T.append(T);s.CF.append(np.repeat(cf,k,0));s.CB.append(np.repeat(cb,k,0));s.UV.append(UV);s.K.append(np.full(len(T),kind))
    def pack(s):
        return np.concatenate(s.T).astype(np.float32),np.concatenate(s.CF),np.concatenate(s.CB),np.concatenate(s.UV),np.concatenate(s.K)

def curve(p,d,L,n,bend,r,grav=0.):
    """少しずつ曲がる枝の線。grav は上（+y）へ曲がる強さ"""
    P=[np.array(p,float)];d=nz(np.array(d,float));
    for i in range(n): P.append(P[-1]+d*L/n);d=nz(d+r.normal(0,bend,3)*np.array([1,1,.8])+np.array([0,grav,0]))
    return np.array(P)
def at(P,t):
    """線の上の点と向き（t は 0〜1）"""
    t=np.clip(np.asarray(t,float),0,1)*(len(P)-1);i=np.minimum(t.astype(int),len(P)-2);f=(t-i)[...,None];return P[i]*(1-f)+P[i+1]*f,nz(P[i+1]-P[i])

def shoot(sp,S=512,ss=3,na=5,box=(-.5,0,.5,1.),light=(-.35,.75,.75),amb=.55,sun=.75,trans=.45,gloss=.06,aod=.22,seed=1,vein=.10,wrap=None):
    """返り値：色（線形、S×S×3、透明な所はにじませてある）と、すけ具合（0〜1）、法線"""
    T,CF,CB,UV,K=sp.pack();r=np.random.RandomState(seed);sc=rtcs.EmbreeScene();TriangleMesh(sc,T)
    H=S*ss;x0,y0,x1,y1=box;X,Y=np.meshgrid(x0+(np.arange(H)+.5)/H*(x1-x0),y1-(np.arange(H)+.5)/H*(y1-y0));O=np.stack([X,Y,np.full_like(X,3.)],-1).reshape(-1,3).astype(np.float32);D=np.tile(np.array([[0,0,-1.]],np.float32),(len(O),1))
    q=np.empty(len(O),np.int64);tf=np.empty(len(O));bu=np.empty(len(O));bv=np.empty(len(O))
    for i in range(0,len(O),1<<20):
        h=sc.run(O[i:i+(1<<20)],D[i:i+(1<<20)],output=1);q[i:i+(1<<20)]=h['primID'];tf[i:i+(1<<20)]=h['tfar'];bu[i:i+(1<<20)]=h['u'];bv[i:i+(1<<20)]=h['v']
    k=np.where(q>=0)[0];t=q[k];P=O[k]+D[k]*tf[k][:,None];e1=T[t,1]-T[t,0];e2=T[t,2]-T[t,0];N=nz(np.cross(e1,e2));front=N[:,2]>0;N=np.where(front[:,None],N,-N)
    u,v=bu[k],bv[k];uv=UV[t,0]*(1-u-v)[:,None]+UV[t,1]*u[:,None]+UV[t,2]*v[:,None]
    A=np.where(front[:,None],CF[t],CB[t]);lf=(K[t]==1)|(K[t]==4)
    A=np.where(((K[t]==4)&((np.abs(uv[:,1])>.80)|(uv[:,0]>.93)))[:,None],lin('#c6bd8c')[None],A)   # 4：ふちが白く枯れた笹
    # 葉脈：まん中の筋は明るく、ふちは少し濃く
    mid=np.exp(-(uv[:,1]/.10)**2);A=A*np.where(lf,1+vein*2.2*mid*(1-uv[:,0]*.5)-vein*np.abs(uv[:,1])**3,1.)[:,None]
    Po=(P+N*.0012).astype(np.float32);l=nz(np.array(light,float))
    tt=np.where(np.abs(N[:,2:])>.9,np.array([[1.,0,0]]),np.array([[0,0,1.]]));Tn=nz(np.cross(tt,N));B=np.cross(N,Tn)
    def occ(o,d,m):
        z=np.empty(len(o),bool);f=np.empty(len(o))
        for i in range(0,len(o),1<<20):
            h=sc.run(o[i:i+(1<<20)],d[i:i+(1<<20)].astype(np.float32),output=1);z[i:i+(1<<20)]=h['primID']>=0;f[i:i+(1<<20)]=h['tfar']
        return np.where(z,np.clip(f/m,0,1),1.)
    ao=np.zeros(len(k))
    for i in range(na):
        a,b=(i+r.rand(len(k)))/na,r.rand(len(k));rd=np.sqrt(a);ph=2*np.pi*b;d=Tn*(rd*np.cos(ph))[:,None]+B*(rd*np.sin(ph))[:,None]+N*np.sqrt(1-a)[:,None];ao+=occ(Po,d,aod)/na
    # 上の手前からの日ざし（少しぼかす）。裏から当たる光は、葉を透けて黄緑になる
    d=nz(l[None]+r.normal(0,.10,(len(k),3)));c=(d*N).sum(1);o=(P+np.where(c>0,1,-1)[:,None]*N*.0012).astype(np.float32);sh=occ(o,d,.6)**1.5
    h_=nz(d+np.array([[0,0,1.]]));sp_=np.clip((h_*N).sum(1),0,1)**24*(c>0)*sh
    Lt=A*(amb*ao*(.72+.28*np.clip(N[:,1]*.6+.6,0,1)))[:,None]+A*(sun*np.maximum(c,0)*sh)[:,None]+np.where((K[t]>0)[:,None],A*np.array([[1.25,1.18,.55]])*(trans*np.maximum(-c,0)*sh)[:,None],0)+(gloss*sp_*(K[t]==1))[:,None]*np.array([[.9,1.,1.]])
    I=np.zeros((H*H,3));I[k]=Lt;al=np.zeros(H*H);al[k]=1;Nm=np.zeros((H*H,3));Nm[k]=N
    f=lambda a:a.reshape(S,ss,S,ss,-1).mean((1,3));I=f(I.reshape(H,H,3));al=f(al.reshape(H,H,1));Nm=f(Nm.reshape(H,H,3));c=I/np.maximum(al,1e-6);return bleed(c,al[...,0]),al[...,0],nz(Nm+1e-9)
def bleed(c,a,it=7):
    """透明な所へ、まわりの色をにじませる（縮小したときの黒ずみを防ぐ）"""
    w=(a>.02).astype(float);C=c*w[...,None];lv=[(C,w)]
    while min(lv[-1][1].shape)>1 and lv[-1][1].shape[0]%2==0:
        C,w=lv[-1];h=lambda z:z[:z.shape[0]//2*2,:z.shape[1]//2*2].reshape(z.shape[0]//2,2,z.shape[1]//2,2,*z.shape[2:]).sum((1,3));lv.append((h(C),h(w)))
    C,w=lv[-1];o=np.where(w[...,None]>1e-6,C/np.maximum(w,1e-9)[...,None],C.sum((0,1))/max(w.sum(),1e-9))
    for C,w in lv[-2::-1]:
        o=np.repeat(np.repeat(o,2,0),2,1)[:C.shape[0],:C.shape[1]];m=np.minimum(w,1)[...,None];o=o*(1-m)+C/np.maximum(w,1e-9)[...,None]*m
    return o

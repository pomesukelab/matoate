# 装備：防弾ベスト、弾入れ、背のう、帯、ひざ当て、ヘルメット、無線の耳当てなど。作業用の姿勢（W）の上着とズボンの表面に合わせて置く
# 部品 = 点 P、面 F（四角か三角）、材質の番号、布の目の座標 st（m）、付く骨 w、lo（0 なら細かい形だけ。絵に焼き付ける飾り）
import sys,os,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mesh as X, rig as R, trimesh
from scipy.ndimage import gaussian_filter,grey_dilation
O='/home/claude/hito/'
MAT=['camo','hcam','tan','olive','webt','webo','webk','plas','rubb','suede','glove','metal','lens','patch','mag','lace','skin','sole','foam','lamp']; MI={m:i for i,m in enumerate(MAT)}
nrm=lambda a:a/np.maximum(1e-12,np.linalg.norm(a,axis=-1,keepdims=True))
def gridF(nu,nv,wu=False,wv=False):
    a=np.arange(nu if wu else nu-1); b=np.arange(nv if wv else nv-1); i,j=np.meshgrid(a,b); i=i.ravel(); j=j.ravel(); i2=(i+1)%nu; j2=(j+1)%nv; return np.stack([i+nu*j,i2+nu*j,i2+nu*j2,i+nu*j2],1)
def vol(P,F): T=X.tri(F); a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]]; return (a*np.cross(b,c)).sum()/6
class Kit:
    def __init__(s): s.L=[]
    def add(s,P,F,mat,w,st=None,lo=1,name='',dens=1.,opt=0,flip=None,keepn=False):
        P=np.asarray(P,float); F=np.asarray(F)
        if flip is None: flip=vol(P-P.mean(0),F)<0
        if flip: F=F[:,::-1]
        s.L.append(dict(P=P,F=F,mat=MI[mat] if isinstance(mat,str) else mat,w=w,st=st,lo=lo,name=name,dens=dens,opt=opt))
    # 角の丸い箱。f(点,箱の中の座標 -1〜1) で形を変え、T（4x4）で置く
    def box(s,w,h,d,r,T,mat,wt,n=5,f=None,m=3,**k):
        P,F,L=rbox(w,h,d,r,n,m); st=np.where(np.abs(L[:,2:3])>.98,P[:,[0,1]],np.where(np.abs(L[:,0:1])>.98,P[:,[2,1]],P[:,[0,2]]))
        if f is not None: P=f(P,L)
        s.add(P@T[:3,:3].T+T[:3,3],F,mat,wt,st=st,**k)
    # 帯（平たいひも）。path：通る点、up：帯の表の向き
    def band(s,path,up,w,t,mat,wt,closed=False,ns=None,round_=.35,**k):
        P=np.asarray(path,float); U=np.asarray(up,float); 
        if ns: P,U=resample(P,U,ns,closed)
        n=len(P); d=(np.roll(P,-1,0)-np.roll(P,1,0)) if closed else np.gradient(P,axis=0); d=nrm(d); U=nrm(U-d*(U*d).sum(1,keepdims=True)); S=np.cross(U,d); w=np.broadcast_to(w,n)
        c=round_*t; sec=[(-.5,0),(-.5,t-c),(-.5+c/np.mean(w),t),(-.25,t),(0,t),(.25,t),(.5-c/np.mean(w),t),(.5,t-c),(.5,0)]; m=len(sec); V=np.stack([P+S*(a*w)[:,None]+U*b for a,b in sec],1).reshape(-1,3); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; st=np.stack([np.repeat(L,m),np.tile([a for a,_ in sec],n)*np.repeat(w,m)],1)
        F=gridF(m,n,False,closed); c0=V.reshape(n,m,3); nn=np.cross(c0[1,4]-c0[0,4],c0[0,5]-c0[0,4]); s.add(V,F,mat,wt,st=st,flip=bool((nn*U[0]).sum()<0)^True if False else orient(V,F,np.repeat(U,m,0)),**k)
    def tube(s,path,r,mat,wt,seg=8,ns=None,**k):
        P=np.asarray(path,float)
        if ns: P,_=resample(P,np.zeros_like(P),ns,False)
        d=nrm(np.gradient(P,axis=0)); u=np.cross(d,[0,0,1.]); u=np.where(np.linalg.norm(u,axis=1,keepdims=True)<.1,np.cross(d,[1.,0,0]),u); u=nrm(u); v=np.cross(d,u); a=np.arange(seg)*2*np.pi/seg; r=np.broadcast_to(r,len(P)); V=(P[:,None]+(u[:,None]*np.cos(a)[None,:,None]+v[:,None]*np.sin(a)[None,:,None])*r[:,None,None]).reshape(-1,3); F=gridF(seg,len(P),True); s.add(V,F,mat,wt,flip=orient(V,F,V-np.repeat(P,seg,0)),**k)
    # 回してできる形。prof：[(r,z)…]、T で置く（軸は z）
    def lathe(s,prof,T,mat,wt,seg=20,**k):
        pr=np.asarray(prof,float); a=np.arange(seg)*2*np.pi/seg; V=np.stack([np.outer(pr[:,0],np.cos(a)),np.outer(pr[:,0],np.sin(a)),np.repeat(pr[:,1:2],seg,1)],2).reshape(-1,3); F=gridF(seg,len(pr),True); s.add(V@T[:3,:3].T+T[:3,3],F,mat,wt,**k)
    # 面 B(u,v) と向き N、厚み T(u,v) から、ふちの閉じた板
    def slab(s,B,N,T,mat,wt,st=None,inner=0.,**k):
        nv,nu=B.shape[:2]; Q=np.concatenate([(B+N*T[...,None]).reshape(-1,3),(B+N*np.minimum(inner,T*.5)[...,None] if np.ndim(inner) else B+N*inner).reshape(-1,3)]); F=gridF(nu,nv); m=nu*nv; b=np.r_[np.arange(nu),np.arange(1,nv)*nu+nu-1,(nv-1)*nu+np.arange(nu-2,-1,-1),np.arange(nv-2,0,-1)*nu]; bn=np.roll(b,-1); side=np.stack([b,b+m,bn+m,bn],1); F2=np.concatenate([F,F[:,::-1]+m,side]); s.add(Q,F2,mat,wt,st=None if st is None else np.concatenate([st.reshape(-1,2)]*2),flip=orient(Q[:m],F,N.reshape(-1,3)),**k)
def orient(V,F,N): T=X.tri(F); n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); return bool((n*N[T].mean(1)).sum()<0)
def resample(P,U,n,closed):
    Q=np.vstack([P,P[:1]]) if closed else P; UU=np.vstack([U,U[:1]]) if closed else U
    from scipy.interpolate import CubicSpline
    t=np.r_[0,np.cumsum(np.maximum(1e-6,np.linalg.norm(np.diff(Q,axis=0),axis=1))**.8)]; cs=CubicSpline(t,Q,bc_type='periodic' if closed else 'natural'); tt=np.linspace(0,t[-1],n*8+1); d=cs(tt); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(d,axis=0),axis=1))]; w=np.interp(np.linspace(0,L[-1],n+1)[:-1] if closed else np.linspace(0,L[-1],n),L,tt); return cs(w),np.stack([np.interp(w,t,UU[:,i]) for i in range(3)],1)
def rbox(w,h,d,r,n=5,m=3):
    H=np.array([w,h,d])/2; r=min(r,H.min()*.98); C=[]
    for L in H: a=r*(1-np.cos(np.linspace(0,np.pi/2,m+1))) if False else r*(1-np.tan(np.linspace(np.pi/4,0,m+1))); a=r*np.linspace(0,1,m+1); C.append(np.unique(np.round(np.r_[-L+a,np.linspace(-L+r,L-r,n),L-a],7)))
    V=[];F=[];o=0
    for ax in range(3):
        u,v=(ax+1)%3,(ax+2)%3; a,b=C[u],C[v]
        for sg in(-1,1):
            A,B=np.meshgrid(a,b); q=np.zeros(A.shape+(3,)); q[...,u]=A; q[...,v]=B; q[...,ax]=sg*H[ax]; f=gridF(len(a),len(b)); V.append(q.reshape(-1,3)); F.append((f if sg>0 else f[:,::-1])+o); o+=A.size
    V=np.concatenate(V); F=np.concatenate(F); k=np.round(V*1e6).astype(np.int64); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); V=V[i]; F=inv.reshape(-1)[F]
    c=np.clip(V,-(H-r),H-r); return c+nrm(V-c)*r,F,V/H
def TR(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1.): M=np.eye(4); M[:3,:3]=R.rot([0,1,0],ry)@R.rot([1,0,0],rx)@R.rot([0,0,1],rz)*s; M[:3,3]=(x,y,z); return M
def frameT(o,x,y,z): M=np.eye(4); M[:3,0]=nrm(np.asarray(x,float)); M[:3,1]=nrm(np.asarray(y,float)); M[:3,2]=nrm(np.asarray(z,float)); M[:3,3]=o; return M
class Wrap: # 服の表面を調べる
    def __init__(s,P,F): s.m=trimesh.Trimesh(P,X.tri(F),process=False)
    def cast(s,o,d,miss=np.nan):
        o=np.atleast_2d(o).astype(float); d=nrm(np.broadcast_to(np.asarray(d,float),o.shape)); l,i,_=s.m.ray.intersects_location(o,d,multiple_hits=False); out=np.full((len(o),3),np.nan); out[i]=l; return out

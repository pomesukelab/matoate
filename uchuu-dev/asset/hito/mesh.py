# 面の計算の道具：細かくする（Catmull-Clark を行列で）、ならす、法線
import numpy as np, scipy.sparse as sp
def cc(F,n):
    """四角の面 F（m,4）を 1 段細かくする。→ 新しい面、行列 S（新しい点 = S @ 元の点）。へりは、へりの線の上で丸める"""
    F=np.asarray(F); m=len(F); E=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2); Es=np.sort(E,1); k=Es[:,0]*n+Es[:,1]; uk,inv,cnt=np.unique(k,return_inverse=True,return_counts=True); ne=len(uk); ev=np.stack([uk//n,uk%n],1); ef=np.repeat(np.arange(m),4)
    fp=sp.csr_matrix((np.full(m*4,.25),(np.repeat(np.arange(m),4),F.reshape(-1))),(m,n)); I=sp.identity(n,format='csr')
    mid=sp.csr_matrix((np.full(ne*2,.5),(np.repeat(np.arange(ne),2),ev.reshape(-1))),(ne,n)); EF=sp.csr_matrix((np.ones(len(ef)),(inv,ef)),(ne,m)); b=cnt==1
    ep=sp.diags(np.where(b,1.,.5))@mid+sp.diags(np.where(b,0,.25))@EF@fp
    val=np.bincount(F.reshape(-1),minlength=n).astype(float); val[val==0]=1; VF=sp.csr_matrix((np.ones(m*4),(F.reshape(-1),np.repeat(np.arange(m),4))),(n,m)); VE=sp.csr_matrix((np.ones(ne*2),(ev.reshape(-1),np.repeat(np.arange(ne),2))),(n,ne)); ve=np.asarray(VE.sum(1)).ravel(); ve[ve==0]=1
    vb=np.zeros(n,bool); vb[ev[b].reshape(-1)]=True
    inn=sp.diags(1/val)@(sp.diags(1/val)@VF@fp)+sp.diags(2/val)@(sp.diags(1/ve)@VE@mid)+sp.diags((val-3)/val)
    be=ev[b]; nb=sp.csr_matrix((np.full(len(be)*2,.125),(np.r_[be[:,0],be[:,1]],np.r_[be[:,1],be[:,0]])),(n,n)); bd=nb+sp.diags(1-np.asarray(nb.sum(1)).ravel())
    vp=sp.diags((~vb).astype(float))@inn+sp.diags(vb.astype(float))@bd
    S=sp.vstack([vp,ep,fp]).tocsr(); e=inv.reshape(m,4)+n; c=np.arange(m)+n+ne; N=np.concatenate([np.stack([F[:,i],e[:,i],c,e[:,(i+3)%4]],1) for i in range(4)]); return N,S
def sub(F,n,k):
    S=sp.identity(n,format='csr')
    for _ in range(k): F,T=cc(F,S.shape[0]); S=T@S
    return F,S
def used(F): u,i=np.unique(F,return_inverse=True); return u,i.reshape(F.shape)
def tri(F): F=np.asarray(F); return F if F.shape[1]==3 else np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
def vnorm(P,F):
    T=tri(F); n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P)
    for i in range(3): np.add.at(N,T[:,i],n)
    return N/np.maximum(1e-12,np.linalg.norm(N,axis=1,keepdims=True))
def adj(F,n):
    F=np.asarray(F); k=F.shape[1]; a=F.reshape(-1); b=np.roll(F,-1,1).reshape(-1); A=sp.csr_matrix((np.ones(len(a)*2),(np.r_[a,b],np.r_[b,a])),(n,n)); A.data[:]=1; return A
def smooth(X,F,it,l=.5,keep=None):
    A=adj(F,len(X)); d=np.asarray(A.sum(1)).ravel(); d[d==0]=1; L=sp.diags(1/d)@A; X=np.array(X,float); Y=X.copy()
    for _ in range(it):
        Y=Y+l*(L@Y-Y)
        if keep is not None: Y[keep]=X[keep]
    return Y

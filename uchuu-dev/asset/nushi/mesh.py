# 形を面にして、細かさ 3 段に間引き、絵の座標を付ける。 python3 mesh.py [升目の大きさ]
import sys,time,ctypes,os,numpy as np,meshoptimizer as mo,xatlas,kit,sculpt,body
OUT='/tmp/story/nu/'; T=time.time(); log=lambda *a:print(round(time.time()-T,1),*a,flush=True)
def imp(f,P,cl=.9): # 細かく残したい所：顔、足、目のまわり。cl は爪（撤退のとき、すぐそばで見上げるので、いちばん細かい段だけ丸く残す）
    d,O,W=sculpt.fieldp(P.astype(np.float64),*f.args(),0); w=.15+W[:,2]*1.5+W[:,5]*.9+W[:,7]*cl+W[:,4]*.3+W[:,0]*.1
    for e in f.E:
        q=np.abs(P[:,0])-e[0] if e[7]>0 else P[:,0]-e[0]; r=np.sqrt(q*q+(P[:,1]-e[1])**2+(P[:,2]-e[2])**2)/e[6]; w=np.maximum(w,(2.6 if e[7]>0 else 1.5)*np.clip(3.2-r,0,1))
    q=(P-body.HC)@body.HM; r=np.sqrt(((np.abs(q[:,0])-9.2)/4.6)**2+((q[:,1]-5.6)/4.2)**2+((q[:,2]-58)/7)**2); w=np.maximum(w,4.2*np.clip(1.9-r,0,1)) # 鼻の穴のふちは丸く
    r=np.sqrt(((q[:,0]+16)/7)**2+((q[:,1]+2)/12)**2+((q[:,2]-58)/7)**2); w=np.maximum(w,2.9*np.clip(1.9-r,0,1)) # 口もとの爪あと
    return w
from meshoptimizer.simplifier import lib as _L
_c=ctypes; _f=_L.meshopt_simplifyWithAttributes; _f.restype=_c.c_size_t; _f.argtypes=[_c.c_void_p,_c.c_void_p,_c.c_size_t,_c.c_void_p,_c.c_size_t,_c.c_size_t,_c.c_void_p,_c.c_size_t,_c.c_void_p,_c.c_size_t,_c.c_void_p,_c.c_size_t,_c.c_float,_c.c_uint,_c.c_void_p]
def simp(I,P,w,n,extra=None,opt=0): # n 三角形まで間引く。w が大きい所ほど細かく残す
    I=np.ascontiguousarray(I,np.uint32).ravel(); P=np.ascontiguousarray(P,np.float32); A=np.ascontiguousarray(P*w[:,None],np.float32)
    if extra is not None: A=np.ascontiguousarray(np.concatenate([A,extra],1),np.float32)
    aw=np.ones(A.shape[1],np.float32); D=np.empty(len(I),np.uint32); q=lambda a:a.ctypes.data; k=_f(q(D),q(I),len(I),q(P),len(P),12,q(A),4*A.shape[1],q(aw),A.shape[1],None,n*3,1.,opt,None); return D[:k].copy()
def compact(I,*A):
    u,inv=np.unique(I,return_inverse=True); return inv.astype(np.uint32),[a[u] for a in A],u
def lap(P,I,n,l=.6): # ならす（絵の座標を決めるためだけに使う）
    e=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); c=np.maximum(np.bincount(e[:,0],minlength=len(P)),1)[:,None]; P=P.astype(np.float64)
    for _ in range(n): P=P+l*(np.stack([np.bincount(e[:,0],P[e[:,1],k],len(P)) for k in range(3)],1)/c-P)
    return P
def vnorm(P,I,n=None): # 頂点の向き（面積で重み付け）
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); return kit.unit(np.stack([np.bincount(I.ravel(),np.repeat(g[:,k],3),len(P)) for k in range(3)],1))
def stretch(P,I,U): # 三角形ごとに、絵の 1 点が、いちばんのびた向きで何 m になるか
    a,b=P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]; u,v=U[I[:,1]]-U[I[:,0]],U[I[:,2]]-U[I[:,0]]; d=u[:,0]*v[:,1]-u[:,1]*v[:,0]; d=np.where(np.abs(d)<1e-9,1e-9,d)[:,None]; x,y=(a*v[:,1:2]-b*u[:,1:2])/d,(b*u[:,:1]-a*v[:,:1])/d; A,B,C=(x*x).sum(1),(x*y).sum(1),(y*y).sum(1); return np.sqrt(.5*(A+C+np.sqrt((A-C)**2+4*B*B)))
def tang(P,I,N,U): # 頂点の接線と、裏返しの向き
    a,b=P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]; u,v=U[I[:,1]]-U[I[:,0]],U[I[:,2]]-U[I[:,0]]; d=u[:,0]*v[:,1]-u[:,1]*v[:,0]; s=np.where(d<0,-1.,1.); t=(a*v[:,1:2]-b*u[:,1:2])*s[:,None]; q=lambda x:np.bincount(I.ravel(),np.repeat(x,3),len(P)); T=np.stack([q(t[:,k]) for k in range(3)],1); T=kit.unit(T-N*(T*N).sum(1,keepdims=True)); return T,np.where(q(np.abs(d)*s)<0,-1.,1.)
if __name__=='__main__':
    h=float(sys.argv[1]) if len(sys.argv)>1 else .8; f=sculpt.Form()
    if h>0: V,F,N=f.mesh(h); np.savez(OUT+'hi.npz',V=V.astype(np.float32),F=F.astype(np.int32)); log('面',len(V),len(F))
    else: D=np.load(OUT+'hi.npz'); V,F=D['V'],D['F']
    P=V.astype(np.float32); I=F.astype(np.uint32).ravel(); w=imp(f,P); I0=simp(I,P,imp(f,P,2.4),66000); I0,(P0,w0),_=compact(I0,P,w); I0=I0.reshape(-1,3); log('間引き',len(P0),len(I0))
    # 絵の座標：顔と足は細かく、腹の下は粗く
    # 口の中は粗く
    d,O,W=sculpt.fieldp(P0.astype(np.float64),*f.args(),0); sc=1+1.0*W[:,2]+.35*W[:,5]+.8*W[:,7]+.12*W[:,4]; bel=np.clip((40-P0[:,1])/14,0,1)*W[:,0]; sc=sc*(1-.35*bel); q=(P0-body.HC)@body.HM; inn=(np.abs(sculpt.fieldp(P0.astype(np.float64)+vnorm(P0.astype(np.float64),I0)*4.,*f.args(),0)[0])<3.2)&(q[:,2]>12)&(np.abs(q[:,0])<24)&(np.abs(q[:,1]+13)<7); sc=np.where(inn,.45,sc); 
    sc=lap(np.repeat(sc[:,None],3,1),I0,4)[:,:1]
    # ならした形で切り分ける。そのままだと、岩の段の側面がつぶれて絵がのびるので、のびた三角形は、ならさない形で切り分け直す
    Q=lap(P0,I0,1); c=np.array([0,45,60.]); at=lambda X:(c+(X-c)*sc).astype(np.float32); co=xatlas.ChartOptions(); co.max_cost=4.; co.max_iterations=1; po=xatlas.PackOptions(); po.resolution=2048; po.padding=4; po.bilinear=True
    a=xatlas.Atlas(); a.add_mesh(at(Q),I0.astype(np.uint32)); a.generate(co,po); vm,ind,uv=a[0]; ind=ind.reshape(-1,3); s1=stretch(P0[vm].astype(np.float64),ind,uv.astype(np.float64)*2048)*sc[vm][ind].mean(1)[:,0]
    key={tuple(x):k for k,x in enumerate(np.sort(I0,1).tolist())}; bad=np.zeros(len(I0),bool); bad[[key[tuple(x)] for x in np.sort(vm[ind[s1>1.2]],1).tolist()]]=True
    a=xatlas.Atlas(); a.add_mesh(at(Q),I0[~bad].astype(np.uint32)); a.add_mesh(at(P0.astype(np.float64)),I0[bad].astype(np.uint32)); a.generate(co,po); (v0,i0,u0),(v1,i1,u1)=a[0],a[1]
    vm=np.concatenate([v0,v1]); ind=np.concatenate([i0.reshape(-1,3),i1.reshape(-1,3)+len(v0)]); uv=np.concatenate([u0,u1]).astype(np.float64); s2=stretch(P0[vm].astype(np.float64),ind,uv*2048); log('絵の座標',a.chart_count,len(vm),round(float(a.utilization),3),'切り分け直し',int(bad.sum()),'のび 95・99.5%',np.percentile(s2,[95,99.5]).round(2))
    PP=P0[vm].astype(np.float64); NN=vnorm(P0.astype(np.float64),I0); bad=np.linalg.norm(NN,axis=1)<.5 # 向きの決まらない頂点は、なめらかな体の向きにする
    for i in np.where(bad)[0]: t=np.empty(3); sculpt.nrm(f.G,f.go,f.gh,*P0[i].astype(np.float64),t); NN[i]=t
    NN=NN[vm]; TT,SS=tang(PP,ind,NN,uv); ww=w0[vm]
    # 粗い段（同じ頂点を使う）
    ex=np.concatenate([uv*160,NN*6],1); L=[ind.astype(np.uint32)]
    for n in (26000,9000,3200): L.append(simp(L[-1],PP,ww,n,ex*(.6 if n>8000 else .25)).reshape(-1,3)); 
    log('細かさ',[len(x) for x in L]); np.savez(OUT+'lo.npz',P=PP,I=ind,N=NN,T=TT,S=SS,U=uv,E=f.E,nh=f.nh,I1=L[1],I2=L[2],I3=L[3])

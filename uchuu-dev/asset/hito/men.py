# 顔を覆う布のマスク（鼻の上から首まで、頭のまわりを 1 周する筒）。人ごとの顔に着せて、布の計算でしわを作る
# python3 men.py 名前… → men_名前.npz（点の並びは、たて NV+1 行 × まわり NU 列。どの人も同じ並び）
import sys,os,time,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hito as H, face as FC, mesh as X, trimesh, wear as WE
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
O='/home/claude/hito/'; NU,NV=192,80; BOT=1.462
_d=np.array([0,4.5,10,17,26,37,51,68,87,108,131,155,180.]); _t=PchipInterpolator(np.arange(25)/24,np.r_[_d,360-_d[:-1][::-1]]) # まわりの位置 u（0〜1）→ 向き。前ほど細かい
def theta(u): return np.radians(_t(np.asarray(u)%1.))
TOPD=PchipInterpolator([0,6,13,22,36,52,70,90,112,135,180],[-.0120,-.0150,-.0225,-.0268,-.0250,-.0190,-.0120,-.0060,-.0200,-.0350,-.0400]) # 向き → 上のふちの高さ（目のまん中から）
def top(th,ey): d=np.degrees(th)%360; return ey+TOPD(np.minimum(d,360-d))
_b=PchipInterpolator([0,40,90,130,180],[1.464,1.472,1.494,1.505,1.508]) # いちばん下（えりの中）
def bot(th): d=np.degrees(th)%360; return _b(np.minimum(d,360-d))
def zc(y): return np.interp(y,[1.46,1.50,1.54,1.60,1.66],[-.004,.000,.012,.022,.022])
def angle(P): return np.arctan2(P[:,0],P[:,2]-zc(P[:,1]))%(2*np.pi)
def limit(P,sel): # なめらかにしたあとの顔と首
    f=np.concatenate([H.FV[sel['main']],H.FV[sel['neck']],H.FV[sel['sock']]]); vv,Fh=X.used(f); q=P.copy(); _,S=X.cc(Fh,len(vv)); q[vv]=(S@P[vv])[:len(vv)]; return q
def cast(ms,th,y): # 軸から外へ：いちばん外の面までの遠さ
    o=np.stack([0*th,y,zc(y)],1); d=np.stack([np.sin(th),0*th,np.cos(th)],1); l,i,_=ms.ray.intersects_location(o,d,multiple_hits=True); q=np.linalg.norm(l-o[i],axis=1); ok=q<np.interp(y[i],[1.46,1.495,1.52,1.54],[.070,.078,.105,.3]); r=np.zeros(len(th)); np.maximum.at(r,i[ok],q[ok]); return r # 肩には当てない
def build(k,seed=0):
    t0=time.time(); pe=FC.Person(k); PL=limit(pe.P,pe.sel); Fb=np.concatenate([H.FV[pe.sel['main']],H.FV[pe.sel['neck']]]); ub,Tb=X.used(X.tri(Fb)); Pb=PL[ub]; ms=trimesh.Trimesh(Pb,Tb,process=False); ey=(pe.ey['l'][1]+pe.ey['r'][1])/2
    nu,nv=NU//2,NV//2; u=np.arange(nu)/nu; th=theta(u); yt=top(th,ey); yb=bot(th); ys=np.linspace(BOT-.004,ey+.004,64); G=np.array([cast(ms,th,np.full(nu,y)) for y in ys]) # (高さ, 向き)
    for g in G: # 当たらなかった所は、となりから
        m=g>0; g[~m]=np.interp(u[~m],u[m],g[m],period=1) if m.any() else .06
    # 張った布の、はじめの形：あごの下は、斜めに首へ下りる。へこみは、まっすぐ渡す
    dy=ys[1]-ys[0]; R=G.copy(); i=np.arange(64)[:,None]; sl=1.45; R=np.max(np.where(np.abs(i-i.T)[:,:,None]>=0,G[None,:,:]-np.abs(i-i.T)[:,:,None]*dy*sl,0),1)
    xy=lambda r:np.stack([r*np.sin(th),r*np.cos(th)],1)
    for a in range(64): # 水平の切り口のへこみを、少し渡す
        r=R[a].copy()
        for _ in range(60): q=xy(r); m=(np.roll(q,1,0)+np.roll(q,-1,0))/2; r=np.maximum(r,.5*r+.5*np.minimum(np.linalg.norm(m,axis=1),r+.006))
        R[a]=r
    v=np.linspace(0,1,nv+1); I=np.empty((nv+1,nu,3)); 
    for j in range(nu):
        y=yt[j]+(yb[j]-yt[j])*v; r=np.interp(y,ys,R[:,j]); r0=np.interp(y,ys,G[:,j]); w=np.clip(v/.05,0,1); r=r0*(1-w)+r*w; I[:,j]=np.stack([(r+.0022)*np.sin(th[j]),y,zc(y)+(r+.0022)*np.cos(th[j])],1)
    F=np.array([[a*nu+j,(a+1)*nu+j,(a+1)*nu+(j+1)%nu,a*nu+(j+1)%nu] for a in range(nv) for j in range(nu)]); vv=np.repeat(v,nu); rng=np.random.default_rng(100+seed); y0=I.reshape(-1,3)[:,1]
    nk=np.clip((1.512-y0)/.03,0,1); lo=np.clip((y0-np.tile(yb,nv+1)-.004)/.012,0,1); dg=np.degrees(np.tile(th,nv+1))%360; dg=np.minimum(dg,360-dg); nf=np.clip((105-dg)/45,0,1) # 首の所：まわりも、たても、布が余っている
    ph=rng.uniform(0,6.28,4); tt=np.tile(th,nv+1); bump=1+.02*np.sin(2*tt+ph[0])+.015*np.sin(3*tt+ph[1]); gc=(.950+.080*nk)*(1+(bump-1)*np.clip(.35+nk,0,1)); gl=1.010+nk*nf*(.115+.03*np.sin(tt+ph[2])); D=np.tile([0,1.,0],(len(gc),1)); pin=np.maximum(np.clip(1-vv/.03,0,1),1-lo); P0=I.reshape(-1,3)
    P,bad=WE.sim([P0,P0],F,pin,(D,gl,gc),[Pb,Pb],Tb,T=.05,tset=.75,h=1/900.,selfr=.0035,th=.0020,grav=9.8,bend=1.0e-5,damp=2.5,mu=.35)
    F2,T2=X.cc(F,len(P)); q=lambda a:T2@a; st=q(P); pin2=q(pin); P,b2=WE.sim([q(P0)]*2,F2,np.where(pin2>.98,1,pin2),(np.tile([0,1.,0],(len(st),1)),q(gl)+.03,q(gc)+.012),[Pb,Pb],Tb,T=.02,tset=.30,h=1/1300.,start=st,selfr=.0024,th=.0018,grav=6.,bend=4e-6,damp=5.,mu=.4)
    # 並べ直す：cc のあとの点の番号 → (行, 列)
    n=(nv+1)*nu; e=np.sort(np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2),1); uk=np.unique(e[:,0]*n+e[:,1]); ea,eb=uk//n,uk%n; out=np.empty((2*nv+1,2*nu,3)); idx=np.full((2*nv+1,2*nu),-1); a,j=np.divmod(np.arange(n),nu); idx[2*a,2*j]=np.arange(n); a1,j1=np.divmod(ea,nu); a2,j2=np.divmod(eb,nu); h=a1==a2; jm=np.where(np.abs(j1-j2)>1,2*nu-1,j1+j2); idx[np.where(h,2*a1,a1+a2),np.where(h,jm,2*j1)]=n+np.arange(len(uk)); fa=np.arange(nv).repeat(nu); fj=np.tile(np.arange(nu),nv); idx[2*fa+1,2*fj+1]=n+len(uk)+np.arange(len(F)); assert (idx>=0).all(); out=P[idx]
    out=tidy(out,ey,ms)
    g=grid(NU,NV); N=X.vnorm(out.reshape(-1,3),g).reshape(out.shape); c=ms.nearest.signed_distance(out.reshape(-1,3)[::7]) if False else None
    np.savez(O+f'men_{k}.npz',P=out.astype(np.float32),N=N.astype(np.float32),I=I.astype(np.float32)); print(k,'マスク おかしな点',bad,b2,'動いた量',np.abs(P-st).max().round(4),round(time.time()-t0,1),flush=True)
def collar(): # 上着のえりの内側の面までの遠さ（向き, 高さ）。えりが無い所は、大きな値
    j=trimesh.Trimesh(np.load(O+'p_jacket.npz')['P'].astype(float),X.tri(np.load(O+'h_jacket.npz')['F']),process=False); a=np.linspace(0,2*np.pi,96,endpoint=False); y=np.linspace(1.455,1.535,33); A,Y=np.meshgrid(a,y); o=np.stack([0*A,Y,zc(Y)],2).reshape(-1,3); d=np.stack([np.sin(A),0*A,np.cos(A)],2).reshape(-1,3); l,i,_=j.ray.intersects_location(o,d,multiple_hits=True); R=np.full(len(o),9.); q=np.linalg.norm(l-o[i],axis=1); ok=q>.03; np.minimum.at(R,i[ok],q[ok]); R=R.reshape(A.shape); return a,y,np.where(R>.10,9.,R)
def inner(q): # えりの内側までの遠さ（2mm 手前）。えりが無い所は、大きな値
    a,yy,R=_c.setdefault('c',None) or _c.update(c=collar()) or _c['c']; th=angle(q); fa=th/(2*np.pi)*len(a); i0=np.floor(fa).astype(int)%len(a); i1=(i0+1)%len(a); fy=np.clip((q[:,1]-yy[0])/(yy[1]-yy[0]),0,len(yy)-1.001); k=fy.astype(int); return np.minimum.reduce([R[k,i0],R[k,i1],R[k+1,i0],R[k+1,i1]])-.0020
_c={}
def tidy(P,ey,ms):
    y=P[...,1]-ey; w=np.clip((-.050-y)/.012,0,1)*np.clip((P[...,1]-1.500)/.010,0,1); S=P.copy()
    for a in range(3): S[...,a]=gaussian_filter1d(P[...,a],6.,axis=1,mode='wrap')
    P=P+(S-P)*w[...,None]; q=P.reshape(-1,3); m=np.nonzero(w.reshape(-1)>0)[0]; c,_,f=ms.nearest.on_surface(q[m]); n=ms.face_normals[f]; h=((q[m]-c)*n).sum(1); q[m]+=n*np.clip(.0014-h,0,.004)[:,None]; P=q.reshape(P.shape)
    q=P.reshape(-1,3); th=angle(q); c=np.stack([0*th,q[:,1],zc(q[:,1])],1); r=np.linalg.norm(q-c,axis=1); lim=inner(q)
    d=np.degrees(th); d=np.minimum(d,360-d); row=np.repeat(np.arange(P.shape[0]),P.shape[1])/(P.shape[0]-1); m=(lim<1)&((d>70)|(row>.93)); r2=np.where(m,np.minimum(r,lim),r); q=c+(q-c)*(r2/np.maximum(r,1e-6))[:,None]; P2=q.reshape(P.shape)
    D=P2-P # えりの上の 1cm でなめらかにつなぐ
    for _ in range(6): D=np.where((np.abs(P2-P).max(2)>1e-6)[...,None],P2-P,(np.pad(D,((1,1),(0,0),(0,0)),'edge')[:-2]+np.pad(D,((1,1),(0,0),(0,0)),'edge')[2:]+D)/3)
    D[:3]=0; P=P+D; q=P[-1]; c=np.stack([0*q[:,0],q[:,1],zc(q[:,1])],1); l2=lim.reshape(P.shape[:2])[-1]; rr=np.linalg.norm(q-c,axis=1); m=l2<1; P[-1]=np.where(m[:,None],c+(q-c)*((l2+.0004)/np.maximum(rr,1e-6))[:,None],q); return P # いちばん下は、えりの内側に付ける（下からのぞいても、すき間から空が見えない）
def grid(nu,nv): return np.array([[a*nu+j,(a+1)*nu+j,(a+1)*nu+(j+1)%nu,a*nu+(j+1)%nu] for a in range(nv) for j in range(nu)])
if __name__=='__main__':
    for i,k in enumerate(sys.argv[1:]): build(k,sum(map(ord,k)))

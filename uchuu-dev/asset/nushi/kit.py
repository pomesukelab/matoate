# 山の主（ヌシ）を作る道具：なめらかにつながる形（距離の関数）、雑音、升目から面を作る、下見の絵
import numpy as np, math
from numba import njit, prange
ND=dict(fastmath=True,cache=True)

# ---- 雑音
@njit(**ND)
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return n^(n>>16)
@njit(**ND)
def _g(h,x,y,z):
    h&=15; u=x if h<8 else y; v=y if h<4 else (x if h==12 or h==14 else z); return (u if h&1==0 else -u)+(v if h&2==0 else -v)
@njit(**ND)
def pn(x,y,z,s): # -1..1 くらい
    i=math.floor(x); j=math.floor(y); k=math.floor(z); x-=i; y-=j; z-=k; i=int(i); j=int(j); k=int(k)
    u=x*x*x*(x*(x*6-15)+10); v=y*y*y*(y*(y*6-15)+10); w=z*z*z*(z*(z*6-15)+10)
    a=_g(_h(i,j,k,s),x,y,z); b=_g(_h(i+1,j,k,s),x-1,y,z); c=_g(_h(i,j+1,k,s),x,y-1,z); d=_g(_h(i+1,j+1,k,s),x-1,y-1,z)
    e=_g(_h(i,j,k+1,s),x,y,z-1); f=_g(_h(i+1,j,k+1,s),x-1,y,z-1); g=_g(_h(i,j+1,k+1,s),x,y-1,z-1); h=_g(_h(i+1,j+1,k+1,s),x-1,y-1,z-1)
    a+=u*(b-a); c+=u*(d-c); e+=u*(f-e); g+=u*(h-g); a+=v*(c-a); e+=v*(g-e); return a+w*(e-a)
@njit(**ND)
def fbm(x,y,z,o,s):
    r=0.; a=.5
    for q in range(o): r+=a*pn(x,y,z,s+q); x=x*2.03+1.7; y=y*2.03+9.2; z=z*2.03+4.1; a*=.5
    return r
@njit(**ND)
def ridge(x,y,z,o,s): # 0..1。尾根がとがる
    r=0.; a=.5; w=1.; t=0.
    for q in range(o):
        n=1-abs(pn(x,y,z,s+q))*1.6; n=max(n,0.); n*=n*w; w=min(1.,max(0.,n*1.8)); r+=a*n; t+=a; x=x*2.05+3.1; y=y*2.05+1.3; z=z*2.05+7.7; a*=.5
    return r/t
@njit(**ND)
def worley(x,y,z,s): # (いちばん近い点、2 番目) までの距離、升の番号、いちばん近い点からのずれ
    i0=int(math.floor(x)); j0=int(math.floor(y)); k0=int(math.floor(z)); a=9.; b=9.; id_=0; vx=0.; vy=0.; vz=0.
    for i in range(i0-1,i0+2):
        for j in range(j0-1,j0+2):
            for k in range(k0-1,k0+2):
                h=_h(i,j,k,s); dx=i+(h&1023)/1023.-x; dy=j+((h>>10)&1023)/1023.-y; dz=k+((h>>20)&1023)/1023.-z; d=dx*dx+dy*dy+dz*dz
                if d<a: b=a; a=d; id_=h; vx=-dx; vy=-dy; vz=-dz
                elif d<b: b=d
    return math.sqrt(a),math.sqrt(b),id_,vx,vy,vz
@njit(**ND)
def ss(a,b,x):
    t=(x-a)/(b-a); t=0. if t<0 else 1. if t>1 else t; return t*t*(3-2*t)
@njit(**ND)
def smin(a,b,k):
    if k<=0: return min(a,b)
    h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25
@njit(**ND)
def smax(a,b,k): return -smin(-a,-b,k)

# ---- 部品の距離。Q=[種類, k, 骨, 左右の写し, 値…]
@njit(**ND)
def rcone(px,py,pz,q): # 太さの変わる丸い棒：a(3) b(3) r1 r2
    ax,ay,az,bx,by,bz,r1,r2=q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7]
    bx-=ax; by-=ay; bz-=az; l2=bx*bx+by*by+bz*bz; rr=r1-r2; a2=l2-rr*rr; il2=1/l2
    px-=ax; py-=ay; pz-=az; y=px*bx+py*by+pz*bz; z=y-l2; vx=px*l2-bx*y; vy=py*l2-by*y; vz=pz*l2-bz*y; x2=vx*vx+vy*vy+vz*vz; y2=y*y*l2; z2=z*z*l2
    k=(1. if rr>0 else -1. if rr<0 else 0.)*rr*rr*x2
    if (1. if z>0 else -1.)*a2*z2>k: return math.sqrt(x2+z2)*il2-r2
    if (1. if y>0 else -1.)*a2*y2<k: return math.sqrt(x2+y2)*il2-r1
    return (math.sqrt(max(x2*a2*il2,0.))+y*rr)*il2-r1
@njit(**ND)
def ell(px,py,pz,q): # だ円の球：中心(3) 半径(3) 回転の行列(9)
    px-=q[0]; py-=q[1]; pz-=q[2]; x=q[6]*px+q[7]*py+q[8]*pz; y=q[9]*px+q[10]*py+q[11]*pz; z=q[12]*px+q[13]*py+q[14]*pz
    a=x/q[3]; b=y/q[4]; c=z/q[5]; k0=math.sqrt(a*a+b*b+c*c); a/=q[3]; b/=q[4]; c/=q[5]; k1=math.sqrt(a*a+b*b+c*c)
    return k0*(k0-1)/k1 if k1>1e-9 else -min(q[3],min(q[4],q[5]))
@njit(**ND)
def rbox(px,py,pz,q): # 角の丸い箱：中心(3) 半分の大きさ(3) 回転(9) 丸み
    px-=q[0]; py-=q[1]; pz-=q[2]; x=abs(q[6]*px+q[7]*py+q[8]*pz)-q[3]; y=abs(q[9]*px+q[10]*py+q[11]*pz)-q[4]; z=abs(q[12]*px+q[13]*py+q[14]*pz)-q[5]
    a=max(x,0.); b=max(y,0.); c=max(z,0.); return math.sqrt(a*a+b*b+c*c)+min(max(x,max(y,z)),0.)-q[15]
@njit(**ND)
def prim(px,py,pz,Q):
    t=int(Q[0]); q=Q[4:]
    if Q[3]>0: px=abs(px)
    elif Q[3]<-1: pass
    if t==0: return rcone(px,py,pz,q)
    if t==1: return ell(px,py,pz,q)
    return rbox(px,py,pz,q)
@njit(**ND)
def base(px,py,pz,PR): # 全部をなめらかにつないだ形。k<0 は、けずる
    d=1e9
    for i in range(PR.shape[0]):
        Q=PR[i]; c=prim(px,py,pz,Q); k=Q[1]
        if k>=0: d=smin(d,c,k) if d<1e8 else c
        else: d=smax(d,-c,-k)
    return d
@njit(parallel=True,**ND)
def grid(PR,o,n,h):
    G=np.empty((n[0],n[1],n[2]),np.float32)
    for i in prange(n[0]):
        for j in range(n[1]):
            for k in range(n[2]): G[i,j,k]=base(o[0]+i*h,o[1]+j*h,o[2]+k*h,PR)
    return G
@njit(parallel=True,**ND)
def basep(P,PR):
    r=np.empty(len(P),np.float32)
    for i in prange(len(P)): r[i]=base(P[i,0],P[i,1],P[i,2],PR)
    return r
@njit(parallel=True,**ND)
def bones(P,PR,nb,pair): # 骨ごとの、いちばん近い部品までの距離。pair[b]=1 は左右のある骨（右は b+1）
    R=np.full((len(P),nb),1e3,np.float32)
    for i in prange(len(P)):
        for q in range(PR.shape[0]):
            Q=PR[q]
            if Q[1]<0: continue
            b=int(Q[2]); m=int(Q[3])
            if m>0 and pair[b]>0: # 左右の写し：右は b+1
                if P[i,0]<0: b+=1
            d=prim(P[i,0],P[i,1],P[i,2],Q)
            if d<R[i,b]: R[i,b]=d
    return R
def rot(rx=0,ry=0,rz=0): # 度。行が部品の軸（部品の座標＝R・(p-c)）
    a,b,c=np.radians([rx,ry,rz]); X=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]); Y=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]); Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]); return X@Y@Z

# ---- 下見：embree で光線を飛ばして、日なた・日かげ・奥まりだけで見る
def unit(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
class Ray:
    def __init__(s,V,F):
        from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
        s.V,s.F=np.asarray(V,np.float32),np.asarray(F,np.int32); s.sc=rs.EmbreeScene(); s.m=TriangleMesh(s.sc,s.V,s.F)
    def hit(s,o,d): r=s.sc.run(o.astype(np.float32),d.astype(np.float32),query='INTERSECT',output=1); return r['tfar'],r['primID'],r['u'],r['v']
    def occ(s,o,d,far=1e9): return s.sc.run(o.astype(np.float32),d.astype(np.float32),query='OCCLUDED')!=-1 if far>1e8 else s.sc.run(o.astype(np.float32),d.astype(np.float32),query='DISTANCE')<far
def look(ray,eye,at,W=900,H=560,fov=35,sun=(.45,.75,.5),N=None,col=None,ao=12,sky=(.62,.70,.80),gnd=True,seed=1,up=(0,1,0),tx=None):
    eye=np.array(eye,float); f=unit(np.array(at,float)-eye); r=unit(np.cross(f,up)); u=np.cross(r,f); t=math.tan(math.radians(fov)/2); y,x=np.meshgrid((.5-(np.arange(H)+.5)/H)*2*t,((np.arange(W)+.5)/W-.5)*2*t*W/H,indexing='ij')
    D=unit(f+x[...,None]*r+y[...,None]*u).reshape(-1,3); O=np.broadcast_to(eye,D.shape); tf,pid,bu,bv=ray.hit(O,D); hit=pid>=0; sun=unit(np.array(sun,float)); I=np.empty((H*W,3)); I[:]=np.array(sky)*(1.05-.35*np.clip(D[:,1:2]*2,0,1))
    if gnd: # 地面 y=0
        tg=np.where(D[:,1]<-1e-4,-eye[1]/np.minimum(D[:,1],-1e-4),1e9); g=(tg<tf)|(~hit&(tg<3000)); g&=tg<1e8; P=O[g]+D[g]*tg[g,None]; sh=ray.occ(P+np.array([0,.3,0]),np.broadcast_to(sun,P.shape)); c=np.array([.24,.26,.17])*(.45+.75*(~sh))[:,None]; fz=np.clip((tg[g]-300)/2200,0,1)[:,None]; I[g]=c*(1-fz)+np.array(sky)*fz; hit&=~g
    p=pid[hit]; F=ray.F[p]; w=np.stack([1-bu[hit]-bv[hit],bu[hit],bv[hit]],-1); P=O[hit]+D[hit]*tf[hit,None]; V=ray.V; G=unit(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])); n=unit((N[F]*w[...,None]).sum(1)) if N is not None else G; fl=(n*D[hit]).sum(-1)>0; n=np.where(fl[:,None],-n,n)
    c=(col[F]*w[...,None]).sum(1) if col is not None else np.full((len(P),3),.42); oc=1.
    if tx: # 焼いた絵で見る：tx=(絵の座標, 接線, 裏返し, 色, 向き)
        U,TG,S,C,M=tx; R=C.shape[0]; uv=(U[F]*w[...,None]).sum(1)*R; x=uv[:,0]-.5; y=uv[:,1]-.5; x0=np.clip(np.floor(x).astype(int),0,R-2); y0=np.clip(np.floor(y).astype(int),0,R-2); fx=np.clip(x-x0,0,1)[:,None]; fy=np.clip(y-y0,0,1)[:,None]; bl=lambda A:((A[y0,x0]*(1-fx)+A[y0,x0+1]*fx)*(1-fy)+(A[y0+1,x0]*(1-fx)+A[y0+1,x0+1]*fx)*fy)/255.; c=bl(C)**2.2; m=bl(M); nb=unit((N[F]*w[...,None]).sum(1)); t=(TG[F]*w[...,None]).sum(1); t=unit(t-nb*(t*nb).sum(1,keepdims=True)); b=np.cross(nb,t)*S[F[:,0]][:,None]; q=m[:,:2]*2-1.004; n=unit(t*q[:,:1]+b*q[:,1:2]+nb*np.sqrt(np.maximum(.04,1-(q**2).sum(1)))[:,None]); oc=m[:,2]
    Q=P+G*np.where((G*D[hit]).sum(-1)>0,-1,1)[:,None]*.25; sh=ray.occ(Q,np.broadcast_to(sun,Q.shape)); nl=np.clip(n@sun,0,1)*(~sh)*(oc*.35+.65); A=np.ones(len(P))
    if ao:
        rg=np.random.default_rng(seed); A[:]=0
        for i in range(ao): d=unit(rg.normal(size=P.shape)); d=unit(d+n*1.02); A+=~ray.occ(Q,d)
        A/=ao
    A=A*oc
    I[hit]=c*(np.array([1.,.93,.80])*1.55*nl[:,None]+np.array([.42,.52,.68])*.75*(A*(n[:,1]*.35+.65))[:,None]+np.array([.30,.26,.20])*.35*(A*(.5-n[:,1]*.5))[:,None])
    I=I.reshape(H,W,3); I=I*(1+I*.12)/(1+I*.45); return (np.clip(I,0,1)**(1/2.2)*255+.5).astype(np.uint8)

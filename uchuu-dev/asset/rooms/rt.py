# 箱と円柱だけの部屋を組み、正面から平行投影で撮る（光は天井の灯り＋部屋の明るさ。重なりの陰つき）
import numpy as np, math
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
rnd=np.random.RandomState(7)
def lin(c):
    if isinstance(c,str): c=[int(c[i:i+2],16)/255 for i in (1,3,5)]
    c=np.array(c,np.float64); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
class S:
    def __init__(s): s.T=[];s.C=[];s.L=[];s.E=[];s.M=[]
    def tri(s,P,c,l,e=0,m=0): s.T.append(P);s.C.append(c);s.L.append(l);s.E.append(e);s.M.append(m)
    def quad(s,a,b,c,d,col,l,e=0,m=0): s.tri((a,b,c),col,l,e,m);s.tri((a,c,d),col,l,e,m)
    # x0..x1, y0..y1, z0..z1（z は奥が 0、手前が大きい）
    def box(s,x0,y0,z0,x1,y1,z1,col,l=0,e=0,m=0):
        c=lin(col) if isinstance(col,str) else np.array(col,float)
        q=s.quad; A=lambda x,y,z:(x,y,z)
        q(A(x0,y0,z1),A(x1,y0,z1),A(x1,y1,z1),A(x0,y1,z1),c,l,e,m); q(A(x0,y1,z0),A(x0,y1,z1),A(x1,y1,z1),A(x1,y1,z0),c,l,e)
        q(A(x0,y0,z0),A(x0,y0,z1),A(x0,y1,z1),A(x0,y1,z0),c,l,e); q(A(x1,y0,z1),A(x1,y0,z0),A(x1,y1,z0),A(x1,y1,z1),c,l,e); q(A(x0,y0,z0),A(x1,y0,z0),A(x1,y0,z1),A(x0,y0,z1),c,l,e)
    def cyl(s,x,y0,z,r,h,col,l=0,e=0,n=12,r2=None,m=0):
        c=lin(col) if isinstance(col,str) else np.array(col,float); r2=r if r2 is None else r2
        for i in range(n):
            a,b=2*math.pi*i/n,2*math.pi*(i+1)/n; p=lambda t,R,y:(x+R*math.cos(t),y,z+R*math.sin(t))
            s.quad(p(a,r,y0),p(b,r,y0),p(b,r2,y0+h),p(a,r2,y0+h),c,l,e,m); s.tri((p(a,r2,y0+h),p(b,r2,y0+h),(x,y0+h,z)),c,l,e)
    def ball(s,x,y,z,r,col,l=0,e=0,sy=1.,n=10):
        c=lin(col) if isinstance(col,str) else np.array(col,float); p=lambda i,j:(x+r*math.sin(math.pi*i/n)*math.cos(2*math.pi*j/n),y+r*sy*math.cos(math.pi*i/n),z+r*math.sin(math.pi*i/n)*math.sin(2*math.pi*j/n))
        for i in range(n):
            for j in range(n): s.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),c,l,e)
def pick(L): return L[rnd.randint(len(L))]
def U(a,b): return a+(b-a)*rnd.rand()
def scene(T):
    sc=rtcs.EmbreeScene(); TriangleMesh(sc,np.asarray(T,np.float32)); return sc
def render(s,layer,W,H,w,h,lights,amb=.42,y0=0.,ns=10,na=20,zmax=6.):
    """s の layer だけを写す。返り値は RGBA（線形、係数済み）"""
    T=np.array(s.T,np.float32);C=np.array(s.C,np.float32);L=np.array(s.L);E=np.array(s.E,np.float32);M=np.array(s.M)
    idx=np.where(L==layer)[0]; sub=scene(T[idx]); full=scene(T)
    X,Y=np.meshgrid((np.arange(w)+.5)/w*W,y0+(1-(np.arange(h)+.5)/h)*H); O=np.stack([X,Y,np.full_like(X,zmax)],-1).reshape(-1,3).astype(np.float32); D=np.tile(np.array([[0,0,-1.]],np.float32),(len(O),1))
    r=sub.run(O,D,output=1); q=r['primID']; ok=q>=0; out=np.zeros((len(O),4),np.float32); k=np.where(ok)[0]
    if len(k)==0: return out.reshape(h,w,4)
    P=O[k]+D[k]*r['tfar'][k][:,None]; tr=idx[q[k]]; e1=T[tr,1]-T[tr,0];e2=T[tr,2]-T[tr,0]; N=np.cross(e1,e2);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; N*=np.where(N[:,2:3]<-1e-4,-1,1)
    A=C[tr].copy(); em=E[tr]; mt=M[tr]
    # 印刷物：帯と文字らしい線（m=1: 商品の札, 2: 紙, 3: 本の背, 4: 布のひだ, 5: 木目, 6: 金属のしま）
    bb0=T[tr].min(1);bb1=T[tr].max(1);uv=(P-bb0)/np.maximum(bb1-bb0,1e-4); hs=np.modf(np.abs(np.sin(tr//2*12.9898)*43758.5453))[0]
    a=mt==1; b=a&(uv[:,1]>.42)&(uv[:,1]<.70); A[b]=A[b]*.25+.62; b=a&(uv[:,1]>.50)&(uv[:,1]<.60)&(uv[:,0]>.15)&(uv[:,0]<.55+.3*hs); A[b]*=.35; b=a&(uv[:,1]>.86); A[b]*=.6
    a=mt==2; b=a&(uv[:,1]>.60)&(uv[:,1]<.94)&(uv[:,0]>.08)&(uv[:,0]<.92); A[b]=A[b]*.3+np.stack([.15+.5*hs,.2+.4*np.modf(hs*7.3)[0],.2+.4*np.modf(hs*3.1)[0]],1)[b]*.7; b=a&(uv[:,1]<.54)&(uv[:,1]>.08)&(uv[:,0]>.1)&(uv[:,0]<.55+.35*np.modf(np.floor(uv[:,1]*14)*.37+hs)[0])&(np.modf(uv[:,1]*7)[0]<.45); A[b]*=.30
    a=mt==3; b=a&(uv[:,1]>.72)&(uv[:,1]<.90); A[b]=A[b]*.4+.5*hs[b][:,None]+.08; b=a&(uv[:,1]>.2)&(uv[:,1]<.62)&(np.abs(uv[:,0]-.5)<.18)&(np.modf(uv[:,1]*13)[0]<.6); A[b]=A[b]*.4+.45*(1-hs[b][:,None])
    a=mt==4; A[a]*=(.80+.20*np.sin(P[a,0]*70+np.sin(P[a,1]*3)))[:,None]
    a=mt==5; A[a]*=(.86+.14*np.sin(P[a,1]*55+4*np.sin(P[a,0]*1.7+hs[a]*30)+hs[a]*20)*.8)[:,None]
    a=mt==6; A[a]*=(.82+.18*np.sin(P[a,1]*80))[:,None]
    Po=(P+N*.004).astype(np.float32); I=np.zeros((len(k),3),np.float32)
    # 灯り
    for (lx,ly,lz,sx,sz,col) in lights:
        n=max(2,ns//len(lights)+1)
        for _ in range(n):
            Q=np.stack([lx+(rnd.rand(len(k))-.5)*sx,np.full(len(k),ly),lz+(rnd.rand(len(k))-.5)*sz],1); d=Q-Po; l=np.linalg.norm(d,axis=1); d/=l[:,None]; c=np.maximum((d*N).sum(1),0)*np.maximum(d[:,1],.05)/(l*l+.25)
            oc=np.zeros(len(k),bool); m=c>1e-4; rr=full.run(Po[m],d[m].astype(np.float32),output=1); oc[m]=(rr['primID']>=0)&(rr['tfar']<l[m]-.03); I+=((c*(~oc))[:,None]*np.array(col)/n).astype(np.float32)
    # まわりの明るさ（遮られた分だけ暗い）
    t=np.where(np.abs(N[:,1:2])>.9,np.array([[1.,0,0]]),np.array([[0,1.,0]])); Tn=np.cross(t,N);Tn/=np.linalg.norm(Tn,axis=1)[:,None]; B=np.cross(N,Tn); ao=np.zeros(len(k))
    for i in range(na):
        u,v=(i+rnd.rand(len(k)))/na,rnd.rand(len(k)); rd=np.sqrt(u);ph=2*np.pi*v; d=Tn*(rd*np.cos(ph))[:,None]+B*(rd*np.sin(ph))[:,None]+N*np.sqrt(1-u)[:,None]; rr=full.run(Po,d.astype(np.float32),output=1); hit=rr['primID']>=0; f=np.where(hit,np.clip(rr['tfar']/1.6,0,1)*.75,1.); ao+=f/na
    I+=(amb*ao)[:,None]
    out[k,:3]=A*I*(1-np.clip(em,0,1))[:,None]+A*em[:,None]; out[k,3]=1; return out.reshape(h,w,4)
def down(a,f=2):
    h,w=a.shape[0]//f,a.shape[1]//f; b=a[:h*f,:w*f].reshape(h,f,w,f,4); al=b[...,3:]; s=(b[...,:3]*al).sum((1,3)); n=al.sum((1,3)); return np.concatenate([s/np.maximum(n,1e-6),n/(f*f)],-1)
def fillrgb(a,it=12): # 透明な所へ、まわりの色をにじませる（縮小したときの黒ずみを防ぐ）
    c=a[...,:3].copy(); m=(a[...,3]>.02).astype(np.float32)
    for _ in range(it):
        s=np.zeros_like(c); n=np.zeros_like(m)
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): s+=np.roll(c*m[...,None],(dy,dx),(0,1)); n+=np.roll(m,(dy,dx),(0,1))
        k=(m<.5)&(n>0); c[k]=s[k]/n[k][:,None]; m[k]=1
    c[m<.5]=c[m>.5].mean(0) if (m>.5).any() else 0; return np.concatenate([c,a[...,3:]],-1)

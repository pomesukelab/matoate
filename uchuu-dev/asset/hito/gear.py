# 兵士の装備を組み立てる → /home/claude/hito/gear.npz（部品の一覧）
import sys,os,pickle,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mesh as X, rig as R, kit as K
from kit import TR,frameT,nrm,Wrap,resample
from scipy.ndimage import gaussian_filter,maximum_filter
from scipy.spatial import ConvexHull
O='/home/claude/hito/'
def torso(j):
    k=j['arm']<.45; f=k[j['F']].all(1); return Wrap(j['P'],j['F'][f])
class Sil: # 胴の、前と後ろの深さの地図（なめらかにした物）
    def __init__(s,w):
        s.x=np.arange(-.26,.2601,.005); s.y=np.arange(.86,1.5601,.005); A,B=np.meshgrid(s.x,s.y); o=np.stack([A.ravel(),B.ravel(),np.full(A.size,2.)],1); f=w.cast(o,[0,0,-1])[:,2].reshape(A.shape); o[:,2]=-2; b=w.cast(o,[0,0,1])[:,2].reshape(A.shape)
        def fin(q,sg):
            q=q*sg; m=np.nanmin(q); q=np.where(np.isnan(q),-.12,q); d=maximum_filter(q,9); d=gaussian_filter(d,3.0); return np.maximum(d,gaussian_filter(q,1.5))*sg
        s.f=fin(f,1); s.b=fin(b,-1)
    def at(s,m,x,y):
        fx=np.clip((np.asarray(x)-s.x[0])/.005,0,len(s.x)-1.001); fy=np.clip((np.asarray(y)-s.y[0])/.005,0,len(s.y)-1.001); i=fx.astype(int); j=fy.astype(int); u=fx-i; v=fy-j; return m[j,i]*(1-u)*(1-v)+m[j,i+1]*u*(1-v)+m[j+1,i]*(1-u)*v+m[j+1,i+1]*u*v
    def F(s,x,y): return s.at(s.f,x,y)
    def B(s,x,y): return s.at(s.b,x,y)
def ring(j,p,y,n=64,off=.004,h=.02): # 高さ y での、体を一周する線（外側へ張った輪）
    q=[]; 
    for d in(j,p):
        if d is None: continue
        a=d['P'][(np.abs(d['P'][:,1]-y)<h)&((d['arm']<.3) if 'arm' in d else True)]; q.append(a[:,[0,2]])
    q=np.concatenate(q); h_=q[ConvexHull(q).vertices]; c=h_.mean(0); a=np.linspace(0,2*np.pi,n,endpoint=False); d=np.stack([np.sin(a),np.cos(a)],1); r=(d@(h_-c).T).max(1); # 支えの長さ → なめらかな輪
    rd=np.gradient(np.r_[r[-2:],r,r[:2]],a[1])[2:-2]; pt=c+d*r[:,None]+np.stack([np.cos(a),-np.sin(a)],1)*rd[:,None]; N=np.stack([d[:,0],np.zeros(n),d[:,1]],1); return np.stack([pt[:,0],np.full(n,y),pt[:,1]],1)+N*off,N
def limbring(P,c,ax,n=40,off=.003,h=.012): # 手足を一周する線
    ax=nrm(np.asarray(ax,float)); t=(P-c)@ax; q=P[(np.abs(t)<h)&(np.linalg.norm(P-c,axis=1)<.16)]; u=nrm(np.cross(ax,[0,0,1.])); v=np.cross(ax,u); L=np.stack([(q-c)@u,(q-c)@v],1); H=L[ConvexHull(L).vertices]; a=np.linspace(0,2*np.pi,n,endpoint=False); d=np.stack([np.cos(a),np.sin(a)],1); m=H.mean(0); r=(d@(H-m).T).max(1); rd=np.gradient(np.r_[r[-2:],r,r[:2]],a[1])[2:-2]; pt=m+d*r[:,None]+np.stack([-np.sin(a),np.cos(a)],1)*rd[:,None]; N=u*d[:,:1]+v*d[:,1:]; return c+u*pt[:,:1]+v*pt[:,1:]+N*off,N
pillow=lambda b,px=1,py=1:(lambda P,L:P+np.stack([0*L[:,0],0*L[:,0],np.where(L[:,2]>0,b,0)*(1-np.abs(L[:,0])**2.4)*(1-np.abs(L[:,1])**2.4)],1))
def soft(b=.004,sag=.0,tw=.0,wr=.0012,seed=1): # 中身の入った布の袋：ふくらみ、たるみ、小さなしわ
    rg=np.random.default_rng(seed); ph=rg.uniform(0,6.28,(8,)); k=rg.normal(size=(8,3))*[40,60,40]
    def f(P,L):
        Q=P.copy(); e=(1-np.abs(L)**2.6); Q[:,2]+=np.where(L[:,2]>0,b,0)*e[:,0]*e[:,1]; Q[:,0]+=np.sign(L[:,0])*b*.5*e[:,1]*e[:,2]*np.abs(L[:,0]); t=(1-L[:,1])/2; Q[:,2]+=sag*t*t*(L[:,2]>0); Q[:,0]*=1-tw*(L[:,1]+1)/2
        w=sum(np.sin(P@k[i]+ph[i]) for i in range(8))/8; return Q+nrm(P+1e-9)*(w*wr*2)[:,None]
    return f
def webrow(g,B,N,mat,wt,wd=.025,pitch=.038): # 装備を付ける横ひも。縫い止めの所でへこむ（飾りだけ）
    P,U=resample(B,N,max(24,int(np.linalg.norm(np.diff(B,axis=0),axis=1).sum()/.0032)),False); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; P=P+nrm(U)*(.0007+.0016*np.abs(np.sin(np.pi*(s/pitch)))**.5)[:,None]; g.band(P,U,wd,.0012,mat,wt,lo=0)
def build():
    g=K.Kit(); j=dict(np.load(O+'w_jacket2.npz')); p=dict(np.load(O+'w_pants2.npz')); w=torso(j); S=Sil(w); CH={'spine_03':.6,'spine_02':.4}; ch='chest'
    # ---- 防弾ベスト：前と後ろの板入れ
    for sd in(1,-1):
        y=np.linspace(1.095,1.425,34); v=(y-y[0])/(y[-1]-y[0]); hw=np.interp(y,[1.095,1.11,1.29,1.40,1.425],[.132,.140,.146,.100,.092]); u=np.linspace(-1,1,33); U,Y=np.meshgrid(u,y); Xx=U*hw[:,None]; Z=(S.F if sd>0 else S.B)(Xx,Y)
        Z=gaussian_filter(Z,2.5); B=np.stack([Xx,Y,Z],2); du=np.gradient(B,axis=1); dv=np.gradient(B,axis=0); N=nrm(np.cross(du,dv)); N=N*np.sign(N[...,2:3])*sd if False else np.where((N[...,2:3]*sd)<0,-N,N); N=nrm(N*[.6,.3,1])
        ed=np.minimum((1-np.abs(U))*hw[:,None],np.minimum(Y-y[0],y[-1]-Y)); T=.007+.024*np.sqrt(np.clip(1-(1-np.clip(ed/.026,0,1))**2,0,1)); g.slab(B+N*.001,N,T,'tan',ch,st=np.stack([Xx,Y],2),name='plate'+('F' if sd>0 else 'B'),dens=1.1 if sd<0 else 1)
        # ふちのパイピング
        e=[(i,0) for i in range(0,33)]; idx=[(0,i) for i in range(33)]+[(i,32) for i in range(1,34)]+[(33,i) for i in range(31,-1,-1)]+[(i,0) for i in range(32,0,-1)]; q=np.array([(B+N*(T[...,None]+.0005))[a,b] for a,b in idx]); n=np.array([N[a,b] for a,b in idx]); g.band(q,n,.011,.0015,'webt',ch,closed=True,lo=0)
        surf=lambda x,yy,o=0.:(lambda z:np.stack([x,yy,z],-1))(gaussian_filter(np.zeros(1),1)[0]+(S.F if sd>0 else S.B)(x,yy)+sd*(.032+o))
        for yy in np.arange(1.135,1.40,.038): xs=np.linspace(-.118,.118,20)*np.interp(yy,[1.29,1.40],[1,.70]); webrow(g,surf(xs,np.full(20,yy)),np.tile([0,0,sd],(20,1)),'webt',ch)
    # 弾入れ 3 つと、上の書類入れ
    zf=lambda x,yy:float(S.F(x,yy))
    for k,x in enumerate((-.088,0,.088)):
        a=np.arctan2(zf(x-.03,1.17)-zf(x+.03,1.17),.06); T=TR(x,1.170,zf(x,1.17)+.032+.016,ry=a*.9); g.box(.080,.150,.034,.010,T,'tan',ch,f=soft(.004,.003,0,.0008,k+1),name='mag',dens=1.1); 
        g.box(.066,.050,.022,.004,T@TR(0,.088,-.001),'mag',ch,name='magtop'); g.box(.070,.006,.026,.002,T@TR(0,.112,-.001),'mag',ch,lo=0) # 弾倉の底
        g.band((np.array([[0,.060,.021],[0,.095,.017],[0,.116,.004],[0,.112,-.012]])@T[:3,:3].T+T[:3,3]),(np.array([[0,0,1.],[0,.3,1],[0,1,.3],[0,1,0]])@T[:3,:3].T),.018,.002,'webt',ch,ns=14,lo=0)
        for yy in(-.045,.0): g.band((np.stack([np.linspace(-.038,.038,14),np.full(14,yy),np.full(14,.0215)+.003*(1-np.linspace(-1,1,14)**2)],1)@T[:3,:3].T+T[:3,3]),np.tile(T[:3,2],(14,1)),.022,.0012,'webt',ch,lo=0)
    T=TR(0,1.330,zf(0,1.33)+.032+.009,rx=-.10); g.box(.165,.088,.020,.008,T,'tan',ch,f=soft(.004,.002,0,.0007,9),name='admin'); g.box(.150,.030,.002,.0008,T@TR(0,.018,.0135),'patch',ch,lo=0,name='p_tape'); g.tube((np.array([[-.080,-.012,.012],[-.04,-.012,.0135],[.04,-.012,.0135],[.080,-.012,.012]])@T[:3,:3].T+T[:3,3]),.0018,'webk',ch,ns=20,lo=0)
    # わきの帯（ベストの前後をつなぐ）
    for sg in(1,-1):
        for yy,wd in((1.185,.10),):
            P,N=ring(j,None,yy,96,.005,.05); a=np.arctan2(P[:,0]*sg,P[:,2]); i=np.nonzero((a>.72)&(a<2.42))[0]; i=i[np.argsort(a[i])]; q=P[i]; g.band(q,N[i],wd,.009,'tan',ch,ns=26,name='cummer',round_=.45)
            for dy in(-.032,.0,.032): webrow(g,q+N[i]*.0092+[0,dy,0],N[i],'webt',ch,.022)
    # 肩のひも（ベスト）。肩の中から外へ光線を当て、なめらかな弧にする
    def arc(sg,x,ph,off,c=(1.30,0.)): # x、off は ph（前 + 、後ろ -、度）ごとの値
        ph=np.radians(ph); d=np.stack([0*ph,np.cos(ph),np.sin(ph)],1); o=np.stack([sg*np.asarray(x),np.full(len(ph),c[0]),np.full(len(ph),c[1])],1); h=w.cast(o+d*.35,-d); r=((h-o)*d).sum(1); i=np.isnan(r); r[i]=np.interp(np.nonzero(i)[0],np.nonzero(~i)[0],r[~i]); r=np.maximum(gaussian_filter(r,1.6,mode='nearest'),r-.004); r=gaussian_filter(r,1.0,mode='nearest'); return o+d*(r+off)[:,None],d
    for sg in(1,-1):
        ph=np.linspace(60,-62,25); P,D=arc(sg,np.interp(ph,[-62,-20,15,60],[.080,.094,.094,.079]),ph,np.interp(ph,[-62,-45,-25,20,38,60],[.027,.020,.006,.006,.016,.026])); g.band(P,D,.054,.010,'tan','strap'+('l' if sg>0 else 'r'),ns=34,name='vstrap',round_=.45)
        for t in(3,21): T=frameT(P[t]+D[t]*.0125,nrm(np.cross(D[t],P[t+1]-P[t-1])),nrm(P[t+1]-P[t-1]),D[t]); g.box(.044,.026,.005,.002,T,'plas','strap'+('l' if sg>0 else 'r'),n=2,m=1,lo=0)
    # ---- 背のう
    zb=float(S.B(0,1.25))-.034; T=TR(0,1.262,zb-.066,ry=np.pi)
    def bag(P,L): Q=soft(.022,.018,.10,.0022,5)(P,L); Q[:,2]-=np.where(L[:,2]<0,.0,0); Q[:,2]*=np.interp(L[:,1],[-1,-.2,1],[1.0,1.0,.80]); return Q
    g.box(.275,.400,.130,.040,T,'olive','pack',n=9,f=bag,m=4,name='pack',dens=1.35)
    T2=T@TR(0,-.075,.082); g.box(.215,.190,.050,.022,T2,'olive','pack',n=7,f=soft(.014,.010,.04,.0018,6),name='pocket',dens=1.35); T3=T@TR(0,.105,.066,rx=-.16); g.box(.205,.110,.030,.014,T3,'olive','pack',n=6,f=soft(.008,.004,.05,.0014,7),name='pocket2',dens=1.35)
    for sg in(1,-1): g.box(.040,.185,.085,.016,T@TR(sg*.148,-.095,-.004),'olive','pack',n=5,f=soft(.004,0,.0,.0015,8+sg),name='sidep',dens=1.2)
    for yy in(.028,-.010): # 前のポケットのひも
        xs=np.linspace(-.095,.095,16); q=np.stack([xs,np.full(16,yy-.05),.0275+.014*(1-np.abs(xs/.1075)**2.4)*(1-abs((yy-.05)/.095)**2.4)+.010*((1-(yy-.05)/.095)/2)**2],1); webrow(g,q@T2[:3,:3].T+T2[:3,3],np.tile(T2[:3,2],(16,1)),'webo','pack')
    def arcz(x,y,o=.002): L=np.stack([np.clip(x/.1375,-1,1),np.clip(y/.2,-1,1),np.ones_like(x)],1); P=np.stack([x,y,np.full_like(x,.065)],1); Q=bag(P,L); Q[:,2]+=o; return Q
    zx=np.concatenate([np.full(10,-.112),np.linspace(-.112,.112,16),np.full(10,.112)]); zy=np.concatenate([np.linspace(-.06,.150,10),np.full(16,.168),np.linspace(.150,-.06,10)]); q=arcz(zx,zy); g.band(q@T[:3,:3].T+T[:3,3],np.tile(T[:3,2],(36,1)),.012,.0022,'webk','pack',ns=70,lo=0,name='zip')
    zx=np.concatenate([np.full(6,-.088),np.linspace(-.088,.088,14),np.full(6,.088)]); zy=np.concatenate([np.linspace(-.03,.062,6),np.full(14,.074),np.linspace(.062,-.03,6)]); q=np.stack([zx,zy,.027+.014*(1-np.abs(zx/.1075)**2.4)*(1-np.abs(zy/.095)**2.4)+.002],1); g.band(q@T2[:3,:3].T+T2[:3,3],np.tile(T2[:3,2],(26,1)),.010,.002,'webk','pack',ns=48,lo=0,name='zip')
    for sg in(1,-1): # 締めるひもと留め具
        for yy in(.045,-.150): 
            q=np.array([[sg*.139,yy,-.05],[sg*.146,yy,.0],[sg*.140,yy,.045],[sg*.118,yy,.072],[sg*.095,yy,.084]]); g.band(q@T[:3,:3].T+T[:3,3],nrm(q*[1,0,1])@T[:3,:3].T,.020,.002,'webo','pack',ns=18,name='comp'); g.box(.034,.026,.010,.003,T@TR(sg*.112,yy,.079,ry=sg*.62),'plas','pack',n=2,m=1,name='bkl')
    q=np.array([[-.035,.185,-.055],[-.030,.225,-.052],[0,.235,-.05],[.030,.225,-.052],[.035,.185,-.055]]); g.band(q@T[:3,:3].T+T[:3,3],np.array([[-1,0,0],[-.7,.7,0],[0,1.,0],[.7,.7,0],[1,0,0]])@T[:3,:3].T,.022,.004,'webk','pack',ns=16,name='handle')
    # 背のうの肩ひも（前まで回る）
    for sg in(1,-1):
        ph=np.linspace(70,-60,26); Pa,Da=arc(sg,np.interp(ph,[-60,-30,10,70],[.100,.120,.138,.146]),ph,np.interp(ph,[-60,-45,-25,40,70],[.024,.018,.008,.008,.012])); y1=Pa[0,1]; yy=np.linspace(1.140,y1-.02,9); low=np.stack([sg*np.interp(yy,[1.14,y1],[.160,.147]),yy,np.array([zf(sg*.150,a) for a in yy])],1); low[:,2]=np.linspace(low[0,2]+.012,Pa[0,2],9)*.55+gaussian_filter(low[:,2]+.012,2)*.45; P=np.vstack([low,Pa]); N=np.vstack([np.tile(nrm(np.array([sg*.35,0,1.])),(9,1)),nrm(Da+[sg*.12,0,0])])
        g.band(P,N,np.interp(np.linspace(0,1,44),[0,.12,.2,1],[.026,.026,.050,.056]),.011,'olive','strap'+('l' if sg>0 else 'r'),ns=44,name='pstrap',round_=.45,dens=1.1)
        g.box(.040,.030,.011,.003,TR(sg*.151,1.215,zf(sg*.151,1.215)+.030,ry=sg*.3),'plas',ch,n=2,m=1,name='bkl')
        y0,N0=ring(j,None,1.11,96,.006,.03); a=np.arctan2(y0[:,0]*sg,y0[:,2]); i=np.nonzero((a>.95)&(a<2.5))[0]; i=i[np.argsort(a[i])]; q=y0[i].copy(); q[:,1]=np.linspace(1.145,1.085,len(i)); g.band(q,N0[i],.025,.0022,'webo',ch,ns=20,name='pweb')
    # 左肩の無線機とアンテナ、右わきの救急袋
    P,N=ring(j,None,1.19,96,.016,.04); a=np.arctan2(P[:,0],P[:,2])
    def at(an): i=int(np.abs(a-an).argmin()); return P[i],N[i]
    q,n=at(1.75); T=frameT(q+n*.022,np.cross([0,1,0],n),[0,1,0],n); g.box(.070,.140,.042,.010,T,'tan',ch,f=soft(.003,.002,0,.0010,21),name='radio'); g.box(.056,.060,.030,.005,T@TR(0,.085,-.002),'plas',ch,n=3,m=2,name='radiot'); g.lathe([(0,0),(.008,0),(.008,.016),(.006,.018),(0,.018)],T@TR(-.012,.115,-.002,rx=-np.pi/2),'plas',ch,seg=12,lo=0)
    b=(T@np.array([.014,.115,-.002,1]))[:3]; g.tube([b,b+[0,.03,0],b+[.004,.11,-.012],b+[.012,.21,-.035]],np.array([.006,.0045,.0035,.0028]),'rubb',ch,seg=6,name='ant')
    q,n=at(-1.80); T=frameT(q+n*.026,np.cross([0,1,0],n),[0,1,0],n); g.box(.105,.130,.052,.012,T,'tan',ch,f=soft(.006,.003,0,.0012,22),name='ifak'); g.box(.040,.040,.002,.0008,T@TR(0,.018,.0335),'patch',ch,lo=0,name='p_cross'); g.band((np.stack([np.linspace(-.05,.05,12),np.full(12,-.03),np.full(12,.031)],1)@T[:3,:3].T+T[:3,3]),np.tile(T[:3,2],(12,1)),.025,.0014,'webk',ch,lo=0)
    # ---- 腰の帯
    P,N=ring(j,p,1.0,72,.003,.03); g.band(P,N,.046,.0055,'webk','belt',closed=True,name='belt',round_=.4); f=int(P[:,2].argmax()); T=TR(0,1.0,P[f,2]+.008); g.box(.062,.044,.012,.004,T,'plas','belt',n=2,m=2,name='buckle'); a=np.arctan2(P[:,0],P[:,2])
    def bp(an,w_,h_,d_,mat,sd,y=.985,**k):
        i=int(np.abs(a-an).argmin()); q,n=P[i],N[i]; T=frameT(np.array([q[0],y,q[2]])+n*(d_/2+.004),np.cross([0,1,0],n),[0,1,0],n); g.box(w_,h_,d_,.010,T,mat,'belt',f=soft(.004,.004,0,.0011,sd),**k); return T
    for an,sd in((.62,31),(1.05,32)): # 手榴弾入れ
        T=bp(an,.062,.090,.050,'tan',sd,name='gren'); g.box(.066,.040,.054,.009,T@TR(0,.030,.001),'tan','belt',n=3,m=2,name='flap'); g.lathe([(0,.0),(.007,.0),(.007,.0015),(0,.002)],T@TR(0,.018,.0285),'plas','belt',seg=10,lo=0)
    T=bp(2.35,.125,.150,.060,'olive',33,y=.955,name='dump'); g.box(.130,.050,.064,.012,T@TR(0,.052,.001),'olive','belt',n=4,m=2,name='flap')
    T=bp(-2.45,.120,.125,.062,'tan',34,y=.965,name='util'); g.box(.126,.045,.066,.012,T@TR(0,.042,.001),'tan','belt',n=4,m=2,name='flap'); g.band((np.stack([np.zeros(8),np.linspace(.03,-.04,8),np.full(8,.0365)],1)@T[:3,:3].T+T[:3,3]),np.tile(T[:3,2],(8,1)),.022,.0014,'webk','belt',lo=0)
    # ---- 右ももの拳銃入れ
    Q=B0=X; pw=wpos(); hp,kn=pw['thigh_r'],pw['calf_r']; ax=nrm(kn-hp); PP=p['P'][p['P'][:,0]<.02]; c=hp+ax*.215; q,n=limbring(PP,c,ax,48,.004); side=int(np.argmax(-n[:,0]+n[:,2]*.05)); 
    sh=lambda t,off,ang:None
    T=frameT(q[side]+n[side]*.010,np.cross(-ax,n[side]),-ax,n[side]); g.box(.115,.180,.014,.006,T,'webk','holster',n=6,m=2,f=lambda P_,L:P_-np.stack([0*L[:,0],0*L[:,0],.018*L[:,0]**2],1),name='hpanel')
    g.box(.052,.150,.034,.012,T@TR(0,-.012,.022,rz=-.08),'plas','holster',n=4,m=2,f=lambda P_,L:P_*np.stack([np.interp(L[:,1],[-1,1],[.72,1]),np.ones(len(P_)),np.interp(L[:,1],[-1,1],[.75,1])],1),name='holster'); g.box(.030,.095,.026,.007,T@TR(-.018,.088,.024,rz=-.42),'rubb','holster',n=3,m=2,name='grip'); g.box(.034,.036,.028,.005,T@TR(.008,.068,.023,rz=-.08),'metal','holster',n=2,m=2,name='slide')
    for t in(.150,.232): q,n=limbring(PP,hp+ax*t,ax,40,.003); g.band(q,n,.030,.003,'webk','thigh_r',closed=True,name='tstrap')
    i=int(np.abs(a+1.52).argmin()); q0=P[i]; g.band([q0+N[i]*.003+[0,.0,0],q0+N[i]*.012+[-.004,-.05,.0],T[:3,3]+T[:3,1]*.085+T[:3,2]*.006],[N[i],N[i],T[:3,2]],.034,.003,'webk','hang',ns=12,name='hang')
    # ---- ひざ当て
    for s,sg in(('l',1),): # 右は、あとで左右を返して作る
        kn,hp,an=pw['calf_'+s],pw['thigh_'+s],pw['foot_'+s]; PP=p['P'][p['P'][:,0]*sg>-.01]; wp=Wrap(p['P'],p['F']); fw=nrm(np.array([sg*.16,0,1.])); 
        th=np.linspace(-1.12,1.12,23); yy=np.linspace(-.105,.095,19); A,V=np.meshgrid(th,yy); rt=np.cross([0,1.,0],fw); C=np.array([kn+ (hp-kn)*(v/.4 if v>0 else 0)+(an-kn)*(-v/.43 if v<0 else 0) for v in yy]); D=fw*np.cos(A)[...,None]+rt*np.sin(A)[...,None]; o=C[:,None]+D*.3; hit=wp.cast(o.reshape(-1,3),(-D).reshape(-1,3)).reshape(o.shape); r=((hit-C[:,None])*D).sum(2); r=np.where(np.isnan(r)|(r<.03),.075,r); r=gaussian_filter(maximum_filter(r,5),2.2)
        e=np.maximum(np.abs(A)/1.12,np.abs((V+.005)/.100)); ed=np.clip((1-(np.abs(A)/1.12)**3.2-(np.abs((V+.005)/.105))**3.6),0,1); hw=.60+.40*np.sqrt(np.clip(1-((V+.005)/.112)**2,0,1)); D=fw*np.cos(A*hw)[...,None]+rt*np.sin(A*hw)[...,None]; B=C[:,None]+D*(r+.004)[...,None]; T=.005+.014*np.sqrt(np.clip(ed*2.2,0,1)); g.slab(B,D,T,'webk','knee_'+s,st=np.stack([A*.075,V],2),name='kpad')
        ed2=np.clip(1-(np.abs(A)/.78)**3-(np.abs((V+.002)/.072))**3,0,1); m_=slice(4,15); hh=(np.abs(np.sin(V*95))**6)*.0; T2=.0165+.0105*np.sqrt(np.clip(ed2*2.5,0,1))-.0035*np.exp(-((V-.030)/.004)**2)-.0035*np.exp(-((V+.034)/.004)**2); g.slab((B)[2:17,3:20],D[2:17,3:20],T2[2:17,3:20],'rubb','knee_'+s,st=np.stack([A*.075,V],2)[2:17,3:20],inner=.012,name='kcap')
        for t,b in((.070,hp),(-.072,an)):
            c=kn+nrm(b-kn)*abs(t); q,n=limbring(PP,c,nrm(b-kn),44,.0025); g.band(q,n,.026,.0025,'webk','knee_'+s,closed=True,name='kstrap')
    pickle.dump(g.L,open(O+'gear.pkl','wb')); return g
def wpos():
    import wear,body as B; M=R.pose(wear.poses(2)[-1]); return {n:(M[k]@np.append(R.BP[k],1))[:3] for n,k in R.IX.items()}
if __name__=='__main__':
    g=build(); print('部品',len(g.L),'三角形',sum(len(X.tri(q['F'])) for q in g.L),'粗い形に使う分',sum(len(X.tri(q['F'])) for q in g.L if q['lo']))

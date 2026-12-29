# ヘルメット、耳当て、マイク、ゴーグル、灯り → head.pkl。全部、頭の骨に付いて動く
import sys,os,pickle,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mesh as X, kit as K, rig as R
from kit import nrm,TR,frameT,resample
O='/home/claude/hito/'; C=np.array([0,1.664,.014]); RX,RY,RZ=.107,.108,.127; W='head'
def shell(th,y,off=0.): # 向き th（0 が前、左が +）と高さ y でのヘルメットの表面
    t=(y-C[1])/(RY+off); s=np.where(t>0,np.sqrt(np.clip(1-np.abs(t)**2.35,0,1)),1-.10*np.clip(-t,0,1)**1.5); c_=np.cos(th); s_=np.sin(th); e=2/2.18; q=lambda a:np.sign(a)*np.abs(a)**e; return np.stack([(RX+off)*s*q(s_),np.broadcast_to(y,np.shape(th)).astype(float),C[2]+(RZ+off)*s*q(c_)-.004*np.clip(-t,0,1)],-1)
def rim(th): # ふちの高さ：前は眉の上、耳の上は高く、後ろは首すじまで
    a=np.abs((th+np.pi)%(2*np.pi)-np.pi); return np.interp(a,[0,.55,.86,1.10,1.75,2.05,2.35,3.15],[1.652,1.651,1.654,1.661,1.664,1.612,1.590,1.584])
def snorm(th,y): e=1e-3; a=shell(th+e,y)-shell(th-e,y); b=shell(th,y+e)-shell(th,y-e); n=np.cross(b,a); n=nrm(n); o=shell(th,y)-[0,1.64,.014]; return np.where((n*o).sum(-1,keepdims=True)<0,-n,n)
def build():
    g=K.Kit(); nu,nv=72,22; th=np.linspace(0,2*np.pi,nu,endpoint=False); top=C[1]+RY; V=[]
    r=rim(th); 
    for k in range(nv): # ふち（0）から頂上へ
        t=k/(nv-1); u=t**.85; y=r+(top-.0004-r)*np.sin(u*np.pi/2)**1.0; V.append(shell(th,y))
    V=np.array(V); 
    # 布のカバー：ふちの近くの浅いしわと、中央の縫い目の帯
    N=np.array([snorm(th,V[k][:,1]) for k in range(nv)]); N[-1]=[0,1,0]; A=np.broadcast_to(th,(nv,nu)); T=np.linspace(0,1,nv)[:,None]; w=(np.sin(A*9+np.sin(A*3)*1.5+T*4)+.6*np.sin(A*17-T*7))*.0011*np.exp(-((T-.10)/.13)**2); V=V+N*w[...,None]
    inn=[]; # 内側へ折り返す
    for d,dy in((.004,-.0035),(.009,-.001),(.012,.010),(.014,.030)): inn.append(shell(th,r+max(dy,0),-d)+[0,min(dy,0),0])
    P=np.concatenate([np.array(inn)[::-1].reshape(-1,3),V.reshape(-1,3),[[0,top,C[2]]]]); F=K.gridF(nu,nv+4,True); j=(nv+3)*nu; F=np.concatenate([F,[[j+i,j+(i+1)%nu,len(P)-1,len(P)-1] for i in range(nu)]]); g.add(P,F,'hcam',W,st=np.stack([np.r_[np.tile(th*.11,nv+4),0],P[:,1]],1),name='helmet',dens=1.5,flip=K.orient(P[4*nu:],K.gridF(nu,nv,True),N.reshape(-1,3)))
    # 内側のパッド：頭とヘルメットのすき間をふさぐ（無いと、こめかみの横から向こうの空が見える）
    Lq=np.array([shell(th,r+dy,-d) for d,dy in((.0125,.020),(.026,.030),(.040,.032),(.056,.026))]); Lf=K.gridF(nu,4,True); g.add(Lq.reshape(-1,3),Lf,'foam',W,st=np.stack([np.tile(th*.08,4),Lq.reshape(-1,3)[:,1]],1),name='liner',dens=.5,flip=K.orient(Lq.reshape(-1,3),Lf,np.tile([0,-1.,0],(nu*4,1))))
    # ふちの黒い帯
    y=r+.010; g.band(shell(th,y)+snorm(th,y)*.0005,snorm(th,y),.012,.0028,'webk',W,closed=True,name='hband',round_=.4)
    y=np.maximum(r+.030,1.690); 
    for a in np.arange(12)/12*2*np.pi: # 帯を留める小さな輪
        yy=float(np.interp(a,th,r+.010)); p=shell(np.array([a]),np.array([yy]))[0]; n=snorm(np.array([a]),np.array([yy]))[0]; T=frameT(p+n*.0025,np.cross([0,1,0],n),np.cross(n,np.cross([0,1,0],n)),n); g.box(.010,.020,.003,.001,T,'hcam',W,n=2,m=1,lo=0)
    # 横のレール
    for sg in(1,-1):
        a=np.linspace(.80,1.95,22)*sg; yy=rim(a)+.024+.008*np.exp(-((np.abs(a)-1.3)/.4)**2); q=shell(a,yy)+snorm(a,yy)*.001; n=snorm(a,yy); g.band(q,n,.024,.0065,'plas',W,ns=30,name='rail',round_=.5)
        for k in range(3,19,3): T=frameT(q[k]+n[k]*.0072,nrm(q[k+1]-q[k-1]),np.cross(n[k],nrm(q[k+1]-q[k-1])),n[k]); g.box(.006,.010,.002,.0008,T,'rubb',W,n=2,m=1,lo=0)
    # 面ファスナーの四角（上と後ろ）
    for a,yy,w_,h_ in((np.pi,1.700,.085,.040),(np.pi*.5,1.735,.050,.045),(-np.pi*.5,1.735,.050,.045)):
        s_=np.linspace(-.5,.5,9); A,B=np.meshgrid(s_,s_); aa=a+A*w_/.112; y_=yy+B*h_; q=shell(aa,y_); n=snorm(aa,y_); g.slab(q,n,np.full(A.shape,.0016),'webo',W,st=np.stack([A*w_,B*h_],2),lo=0,name='velcro')
    # 前の台座と灯り
    p=shell(np.array([0.]),np.array([1.742]))[0]; n=snorm(np.array([0.]),np.array([1.742]))[0]; up=np.cross(n,[1.,0,0]); T=frameT(p+n*.004,[1,0,0],up,n); g.box(.044,.044,.010,.004,T,'plas',W,n=3,m=2,name='shroud'); g.box(.026,.030,.006,.002,T@TR(0,0,.007),'metal',W,n=2,m=1,lo=0); T=frameT(p+n*.016+[0,.001,0],[1,0,0],[0,1,0],[0,0,1]); g.box(.034,.028,.024,.006,T,'plas',W,n=3,m=2,name='lampb'); g.lathe([(0,.0135),(.0085,.0135),(.0085,.0155),(.0110,.0155),(.0110,.011)],T,'plas',W,seg=18,lo=0,name='lampr'); g.lathe([(0,.0142),(.0083,.0142)],T,'lamp',W,seg=16,lo=0,name='lampl',flip=False)
    # ゴーグル（使わないときは上げておく）
    a=np.linspace(-.90,.90,41); yb=np.interp(np.abs(a),[0,.12,.45,.75,.90],[1.686,1.677,1.674,1.682,1.692]); yt=np.interp(np.abs(a),[0,.45,.75,.90],[1.722,1.724,1.718,1.709]); s_=np.linspace(0,1,13); A=np.broadcast_to(a,(13,41)); Y=yb+(yt-yb)*s_[:,None]; flat=np.cos(A)**.0; q=shell(A,Y); n=nrm(snorm(A,np.full(A.shape,1.69))*[1,.15,1]); ed=np.minimum(np.minimum(s_[:,None],1-s_[:,None])*(yt-yb),(.90-np.abs(A))*.11); T=.003+.0145*np.sqrt(np.clip(1-(1-np.clip(ed/.012,0,1))**2,0,1)); g.slab(q,n,T,'rubb',W,st=np.stack([A*.12,Y],2),name='gog',dens=1.4,opt=1)
    m=(slice(2,11),slice(3,38)); T2=.0178+.0022*np.sqrt(np.clip(np.clip((ed-.0075)/.006,0,1),0,1)); g.slab(q[m],n[m],T2[m],'lens',W,st=np.stack([A*.12,Y],2)[m],inner=.014,name='glens',dens=1.6,opt=1)
    a=np.linspace(.86,2*np.pi-.86,60); yy=np.interp(np.abs((a+np.pi)%(2*np.pi)-np.pi),[0,.98,1.6,2.2,3.2],[1.700,1.700,1.706,1.694,1.684]); g.band(shell(a,yy)+snorm(a,yy)*.0015,snorm(a,yy),.026,.0022,'webk',W,name='gstrap',opt=1)
    # 耳当てとマイク
    for sg in(1,-1):
        T=frameT([sg*.097,1.601,-.004],[0,0,-sg],[0,1,0],[sg,0,0]); g.box(.062,.080,.034,.016,T,'plas',W,n=4,m=3,f=lambda P,L:P+np.stack([0*L[:,0],0*L[:,0],np.where(L[:,2]>0,.005,0)*(1-L[:,0]**2)*(1-L[:,1]**2)],1),name='cup',dens=1.2); g.box(.066,.084,.016,.008,T@TR(0,0,-.019),'foam',W,n=4,m=2,name='cushion'); g.box(.036,.050,.004,.002,T@TR(0,.002,.0215),'rubb',W,n=2,m=1,lo=0)
        q=np.array([[sg*.114,1.628,-.004],[sg*.117,1.652,-.004],[sg*.114,1.676,-.004],[sg*.111,1.690,-.004]]); g.band(q,np.tile([sg,0,0],(4,1)),.014,.004,'plas',W,ns=10,name='carm')
    q=np.array([[.112,1.578,.016],[.113,1.562,.045],[.100,1.548,.082],[.076,1.540,.112],[.050,1.540,.130]]); g.tube(q,.0024,'plas',W,seg=6,ns=22,name='boom'); T=TR(.044,1.540,.133,ry=-.9); g.box(.014,.014,.026,.0068,T,'foam',W,n=2,m=3,name='mic')
    q=np.array([[-.108,1.563,-.012],[-.106,1.535,-.045],[-.085,1.500,-.085],[-.060,1.470,-.098]]); g.tube(q,.0026,'rubb',W,seg=6,ns=20,name='wire')
    pickle.dump(g.L,open(O+'head.pkl','wb')); return g
if __name__=='__main__':
    g=build(); print('部品',len(g.L),'三角形',sum(len(X.tri(q['F'])) for q in g.L),'粗い形に使う分',sum(len(X.tri(q['F'])) for q in g.L if q['lo']))

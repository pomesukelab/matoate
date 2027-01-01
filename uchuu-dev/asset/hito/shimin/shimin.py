# 避難する人（市民）の形。隊員の服（base.npz）から、ふだん着の上着・ズボン・くつ・手を作り、頭（kao.bin の顔と布のマスク）、髪、ぼうし、フード、コートのすそ、かばんを足す → shimin.bin
import ctypes as C,json,gzip,struct,subprocess,sys,numpy as np,load as L,rig as R,view as V
from base import vnorm
z=np.load('base.npz'); pw={n:z['pw'][i] for i,n in enumerate(R.NAMES)}; IX=R.IX
REG=dict(skin=0,mask=1,top=2,bottom=3,shoes=4,hair=5,hat=6,bag=7,dark=8,scarf=9,metal=10); PART=dict(all=0,hairS=1,hairL=2,cap=3,knit=4,hood=5,coat=6,pack=7,tote=8,megane=9,cart=10,stroller=11)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_A=V.so('ao'); fp=lambda a:a.ctypes.data_as(C.POINTER(C.c_float))
def tri(P,F): f=lambda a:np.ascontiguousarray(a,np.float32); return f(P[F[:,0]]),f(P[F[:,1]]-P[F[:,0]]),f(P[F[:,2]]-P[F[:,0]])
def ray(O,D,P,F):
    A,E1,E2=tri(P,F); O=np.ascontiguousarray(O,np.float32); D=np.ascontiguousarray(D,np.float32); T=np.zeros(len(O),np.float32); I=np.zeros(len(O),np.int32); _A.ray(len(O),fp(O),fp(D),len(F),fp(A),fp(E1),fp(E2),fp(T),I.ctypes.data_as(C.POINTER(C.c_int))); return T,I
def ao(P,N,Po,Fo,far=.4,k=64):
    u=(np.arange(k)+.5)/k; ph=np.arange(k)*2.399963; zz=np.sqrt(1-u*.98); s=np.sqrt(1-zz*zz); D=np.stack([s*np.cos(ph),s*np.sin(ph),zz],1).astype(np.float32); A,E1,E2=tri(Po,Fo); P=np.ascontiguousarray(P,np.float32); N=np.ascontiguousarray(N,np.float32); O=np.zeros(len(P),np.float32); _A.ao(len(P),fp(P),fp(N),k,fp(D),len(Fo),fp(A),fp(E1),fp(E2),C.c_float(far),fp(O)); return O
# ---- 骨の重さ → 動きの重さ。j：[左の股, 右の股, ひざ, 足首]、k：[胸, 肩, ひじ, 頭]
def sumw(W,names): return W[:,[i for i,n in enumerate(R.NAMES) if any(n.startswith(q) for q in names)]].sum(1)
def wts(W):
    leg=lambda s,a:sum(W[:,i] for i,n in enumerate(R.NAMES) if n.endswith('_'+s) and n.startswith(a)); LG=('thigh','calf','foot','ball'); AR=('upperarm','lowerarm','hand','thumb','index','middle','ring','pinky')
    j=np.stack([leg('l',LG),leg('r',LG),leg('l',LG[1:])+leg('r',LG[1:]),leg('l',LG[2:])+leg('r',LG[2:])],1); sh=leg('l',AR)+leg('r',AR); el=leg('l',AR[1:])+leg('r',AR[1:]); hd=sumw(W,['Head']); nk=sumw(W,['neck'])
    c=sumw(W,['spine_01'])*.35+sumw(W,['spine_02'])*.7+sumw(W,['spine_03','clavicle'])+sh+hd+nk; return j,np.stack([np.clip(c,0,1),sh,el,np.clip(hd+.5*nk,0,1)],1)
def part(name): d={k:z[f'{name}_{k}'] for k in('P','N','F','W','uv','ns')}; d['j'],d['k']=wts(d.pop('W')); return d
def sub(d,keep): # 面を選ぶ
    F=d['F'][keep]; u,i=np.unique(F,return_inverse=True); q={k:(v[u] if k!='F' else i.reshape(-1,3)) for k,v in d.items() if isinstance(v,np.ndarray)}; return q
def clip(d,h,sg): # 高さ h（または点ごとの値 h）で切る。sg=1 なら上を残す
    P=d['P']; s=((P[:,1]-h) if np.isscalar(h) else np.asarray(h))*sg; F=d['F']; K=[k for k in d if k!='F']; new={k:[] for k in K}; n=len(P); E={}; o=[]
    def mid(a,b):
        key=(min(a,b),max(a,b))
        if key not in E:
            t=s[a]/(s[a]-s[b]); E[key]=n+len(E)
            for k in K: new[k].append(d[k][a]*(1-t)+d[k][b]*t)
        return E[key]
    for a,b,c in F.tolist():
        q=[a,b,c]; i=[x for x in q if s[x]>=0]
        if len(i)==3: o.append(q)
        elif len(i)==2:
            while s[q[2]]>=0: q=q[1:]+q[:1]
            a,b,c=q; x,y=mid(b,c),mid(c,a); o+=[[a,b,x],[a,x,y]]
        elif len(i)==1:
            while s[q[0]]<0: q=q[1:]+q[:1]
            a,b,c=q; o.append([a,mid(a,b),mid(a,c)])
    r={k:np.concatenate([d[k],np.array(new[k]).reshape((-1,)+d[k].shape[1:])]) for k in K}; r['F']=np.array(o); cut=np.array(list(E.values())); return r,cut
def join(L):
    o=0; r={k:[] for k in L[0]}; 
    for d in L:
        for k in r: r[k].append(d[k]+(o if k=='F' else 0))
        o+=len(d['P'])
    return {k:np.concatenate(v) for k,v in r.items()}
def tube(d,cut,cx,rows,seg,jk): # 切り口 cut から下へ、筒をつなぐ。rows：[(高さ, まん中 (x,z), 半径の式 f(角))…]。切り口の点と筒のはじめの輪は、角の順にぬい合わせる
    P=d['P'][cut]; a=np.arctan2(P[:,0]-cx[0],P[:,2]-cx[1]); od=np.argsort(a); ring=cut[od]; ra=a[od]; n0=len(d['P']); az=np.linspace(-np.pi,np.pi,seg,endpoint=False); Q=[];F=[]
    for y,c,f in rows: r=np.array([f(x) for x in az]); Q.append(np.stack([c[0]+r*np.sin(az),np.full(seg,y),c[1]+r*np.cos(az)],1))
    Q=np.concatenate(Q); 
    for k in range(len(rows)-1):
        for i in range(seg): A,B=n0+k*seg+i,n0+k*seg+(i+1)%seg; D,E_=A+seg,B+seg; F+=[[A,D,B],[B,D,E_]]
    # ぬい合わせ
    i=j=0; m=len(ring); rr=np.r_[ra,ra+2*np.pi]; zz=np.r_[az,az+2*np.pi]
    while i<m or j<seg:
        A=ring[i%m]; B=n0+j%seg
        if j>=seg or (i<m and rr[i+1]<=zz[j+1]): F.append([A,B,ring[(i+1)%m]]); i+=1
        else: F.append([A,B,n0+(j+1)%seg]); j+=1
    jj,kk=jk(Q); e=dict(P=Q,N=np.zeros_like(Q),uv=np.zeros((len(Q),2)),ns=np.zeros(len(Q)),j=jj,k=kk); r={k:np.concatenate([d[k],e[k]]) for k in e}; r['F']=np.concatenate([d['F'],np.array(F)]); return r
def renorm(d,lo=-9,hi=9): # 点を場所で 1 つにまとめて、向きを作り直す（高さ lo〜hi の所だけ。ほかは前の向き）
    k=np.round(d['P']*2e4).astype(np.int64); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); n=vnorm(d['P'][i],inv[d['F']])[inv]; y=d['P'][:,1]; w=(ss(lo,lo+.03,y)*(1-ss(hi-.03,hi,y)))[:,None]; w=np.maximum(w,(d['ns']<.5)[:,None]); N=d['N']*(1-w)+n*w; d['N']=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); return d
def rad(P,cx): # 切り口の輪の、角ごとの半径
    a=np.arctan2(P[:,0]-cx[0],P[:,2]-cx[1]); r=np.hypot(P[:,0]-cx[0],P[:,2]-cx[1]); o=np.argsort(a); a,r=a[o],r[o]; a=np.r_[a-2*np.pi,a,a+2*np.pi]; r=np.r_[r,r,r]
    def f(x): w=np.exp(-((a-x)/.16)**2); return (w*r).sum()/w.sum()
    return f
def jacket():
    d=part('jacket'); b=d['k'][:,1]<.5 # 胴
    F=d['F']; tor=b[F].all(1); T=sub(d,tor); S=sub(d,~tor); T,cut=clip(T,1.165,1); c=T['P'][cut].mean(0)[[0,2]]; f0=rad(T['P'][cut],c); low=part('jacket'); m=(low['P'][:,1]>.845)&(low['P'][:,1]<.93)&(low['k'][:,1]<.3); c1=np.array([0,low['P'][m][:,2].mean()]); f1=rad(low['P'][m],c1)
    rows=[]
    for y,t in((1.13,.06),(1.06,.28),(.985,.55),(.91,.82),(.845,1.)):
        cc=c*(1-t)+c1*t; rows.append((y,cc,(lambda t,y:lambda a:(f0(a)*1.005*(1-t)+f1(a)*1.055*t)+.0045*t*np.sin(a*7+1.3)+.003*t*np.sin(a*13+y*9))(t,y)))
    y,cc,f=rows[-1]; rows.append((.852,cc,lambda a:f(a)-.014)) # すその折り返し
    def jk(Q): y,x=Q[:,1],Q[:,0]; h=.74*(1-ss(.85,1.04,y)); s=ss(-.07,.07,x); return np.stack([h*s,h*(1-s),0*y,0*y],1),np.stack([.35*ss(.93,1.10,y)+.25*ss(1.05,1.25,y),0*y,0*y,0*y],1)
    T=renorm(tube(T,cut,c,rows,26,jk),.8,1.19); return join([T,S])
def pants():
    d=part('pants'); o=[]; top=None
    for s,g in(('l',1),('r',-1)):
        q=sub(d,(d['P'][d['F']][:,:,0].mean(1)*g>0)|(d['P'][d['F']][:,:,1].mean(1)>.80)&False); q,cut=clip(q,.37,1); c=q['P'][cut].mean(0)[[0,2]]; f0=rad(q['P'][cut],c); an=pw['foot_'+s]; c1=np.array([an[0]+g*.002,an[2]+.004]); hem=lambda a:1/np.sqrt((np.sin(a)/.066)**2+(np.cos(a)/(.092 if np.cos(a)>0 else .078))**2)
        rows=[(y,c*(1-t)+c1*t,(lambda t:lambda a:f0(a)*(1-t)+hem(a)*t+.003*np.sin(a*5+t*8)*t)(t)) for y,t in((.345,.06),(.26,.42),(.16,.78),(.085,.96),(.052,1.))]; y,cc,f=rows[-1]; rows.append((.060,cc,lambda a:f(a)-.012))
        def jk(Q,s=s): n=len(Q); e=np.ones(n); z_=0*e; kn=e; ank=.35*(1-ss(.05,.12,Q[:,1])); return np.stack([e if s=='l' else z_,e if s=='r' else z_,kn,ank],1),np.zeros((n,4))
        o.append(renorm(tube(q,cut,c,rows,16,jk),0,.395))
    d=join(o); y=d['P'][:,1]; w=.17*ss(.79,.90,y); cz=-.02; d['P'][:,0]*=1-w*.8; d['P'][:,2]=cz+(d['P'][:,2]-cz)*(1-w); d,_=clip(d,.965,-1); return d # 上着の中に入る所は、少し細く（すそから出ないように）
def shoes(): d=part('shoes'); q,_=clip(d,.135,-1); q['j'][:,3]=1; q['j'][:,2]=1; return q
# ---- 頭
H0=np.array([0,1.632,.004]); HR=np.array([.0805,.108,.101])
def grid(f,az,t,wrap): # f(角, 0〜1) → 点。面は外向き
    Q=np.array([[f(a,u) for a in az] for u in t]); n,m=Q.shape[:2]; F=[]
    for i in range(n-1):
        for j in range(m if wrap else m-1): a,b=i*m+j,i*m+(j+1)%m; c,d=a+m,b+m; F+=[[a,c,b],[b,c,d]]
    return Q.reshape(-1,3),np.array(F)
def mk(Q,F,j=None,k=None,flip=False):
    if flip: F=F[:,::-1]
    a=np.linalg.norm(np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]),axis=1); F=F[a>1e-9]; n=len(Q); kk=np.round(Q*2e4).astype(np.int64); _,i,inv=np.unique(kk,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); N=vnorm(Q[i],inv[F])[inv]
    return dict(P=Q,N=N,F=F,uv=np.zeros((n,2)),ns=np.zeros(n),j=np.zeros((n,4)) if j is None else j,k=np.tile([1.,0,0,1.],(n,1)) if k is None else k)
def skull(a,y,off): # 角 a、高さ y、ふくらみ off の点
    h=(y-H0[1])/(HR[1]+off); c=np.sqrt(max(0.,1-h*h)) if h>0 else 1-.10*min(1,(-h)*1.1)**2; return np.array([H0[0]+np.sin(a)*c*(HR[0]+off),y,H0[2]+np.cos(a)*c*(HR[2]+off)])
def shell(yb,off,az,n=7,lip=.004,flare=0.):
    top=H0[1]+HR[1]
    def f(a,t):
        b=yb(a)
        if t>1: p=skull(a,b+.003,off(a,1)-lip*2); return p
        o=off(a,t); y=(top+o)-(top+o-b)*t**1.55; p=skull(a,y,o); return p+np.array([np.sin(a),0,np.cos(a)])*flare*max(0,t-.5)**2*4*(.35+.65*(1-np.cos(a))/2)
    return grid(f,az,list(np.linspace(0,1,n))+[1.3],True)
ip=lambda X,Y:(lambda a:float(np.interp(abs(np.degrees(a)),X,Y)))
def head():
    d=L.load('kao.bin'); nm=d['h']['names'].index('azuma'); P,N=d['P'][nm],d['N'][nm]; T=d['L'][0]; k=np.round(P*3e4).astype(np.int64); _,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.reshape(-1); par=list(range(inv.max()+1))
    def f(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for a,b,c in inv[T]: par[f(b)]=f(a); par[f(c)]=f(a)
    r=np.array([f(x) for x in range(len(par))])[inv]; out=[]; u,tc=np.unique(r[T[:,0]],return_counts=True)
    for i in np.argsort(-tc): s=r==u[i]; out.append((u[i],tc[i],P[s].min(0),P[s].max(0)))
    return d,P,N,T,r,out

def face(): # 顔の上半分（肌）、布のマスクと首、えりあし。ひもとゴーグルは外す
    d,P,N,T,r,out=head(); o=[]
    for cid,n,lo,hi in out:
        if hi[1]-lo[1]<.004 or n<20: continue
        kind='skin' if n==896 else 'mask' if n==480 else 'nape' if n==116 else 'eye' if n==24 else None
        if not kind: continue
        t=T[r[T[:,0]]==cid]; u,f=np.unique(t,return_inverse=True); q=mk(P[u].copy(),f.reshape(-1,3)); q['N']=N[u]; o.append((kind,q))
    L=[]
    for kind,q in o:
        if kind=='eye': continue
        if kind=='skin': w_=ss(1.634,1.644,q['P'][:,1])*.010; c_=H0+[0,-.012,-.012]; d_=q['P']-c_; q['P']=q['P']-d_/np.linalg.norm(d_,axis=1,keepdims=True)*w_[:,None]
        y=q['P'][:,1]; h=ss(1.475,1.545,y); q['k'][:,3]=h
        if kind=='mask': # 首の下は、えり巻き（色をかえる）。境の高さは、あごの線
            y=q['P'][:,1]; z_=q['P'][:,2]; v=y-(1.532-.022*np.clip((z_-.0)/.11,-1,1)); L+=[('mask',0,clip(q,v,1)[0]),('scarf',0,clip(q,v,-1)[0])]
        else: L.append((dict(skin='skin',nape='hair',eye='dark')[kind],0,q))
    return L
AZ=lambda n:np.linspace(-np.pi,np.pi,n,endpoint=False)
def hairS():
    b=ip([0,34,52,62,74,92,120,150,180],[1.640,1.641,1.646,1.640,1.612,1.606,1.584,1.560,1.550]); jg=lambda a:.0045*np.sin(a*9+.6)+.003*np.sin(a*15+2)
    return shell(lambda a:b(a)+jg(a),lambda a,t:.015-.006*t+.0015*np.sin(a*9+t*3),AZ(30),7,.003)
def hairL():
    b=ip([0,34,50,60,70,84,120,180],[1.638,1.638,1.634,1.585,1.535,1.516,1.508,1.500]); jg=lambda a:.004*np.sin(a*10+.3)+.003*np.sin(a*17+1)
    return shell(lambda a:b(a)+jg(a),lambda a,t:.016+.0015*np.sin(a*10+t*2),AZ(32),8,.004,.016)
def megane(): # 色の付いためがね
    Q=[];F=[]
    for g in(1,-1):
        n0=len(Q); cx,cy=.0315*g,1.6175
        for r in (0,1):
            for i in range(12 if r else 1):
                a=i/12*2*np.pi; sq=lambda v:np.sign(v)*abs(v)**.62; x=cx+sq(np.cos(a))*.0255*r; y=cy+sq(np.sin(a))*.0165*r; Q.append([x,y,0])
        for i in range(12): F.append([n0,n0+1+i,n0+1+(i+1)%12])
    Q=np.array(Q); z_=.1095-1.9*Q[:,0]**2; Q[:,2]=z_; n0=len(Q); R_=[]
    for g in(1,-1): # つる
        for x,z1 in((.0585*g,.103),(.0790*g,.075),(.0825*g,.01)): R_+=[[x,1.6245,z1],[x,1.6195,z1]]
        b=n0+(0 if g>0 else 6)
        for k in(0,2): F+=[[b+k,b+k+1,b+k+2],[b+k+2,b+k+1,b+k+3]]
    b=n0+12; R_+=[[-.007,1.6225,.1115],[-.007,1.6185,.1115],[.007,1.6225,.1115],[.007,1.6185,.1115]]; F+=[[b,b+1,b+2],[b+2,b+1,b+3]]
    return np.concatenate([Q,np.array(R_)]),np.array(F)
def knit(): 
    b=ip([0,60,95,140,180],[1.650,1.644,1.626,1.606,1.598]); Q,F=shell(b,lambda a,t:.026+(.006 if t>.72 else 0)-.007*t,AZ(20),8,.006); return Q,F
def cap():
    Q,F=shell(lambda a:1.666-.004*np.cos(a),lambda a,t:.025-.006*t,AZ(20),6,.005); az=np.linspace(-1.05,1.05,9); V_=[]; G=[]
    for e in (0,1,2): # ひさし
        for a in az: p=skull(a,1.664,.018); w=np.cos(a/1.05*np.pi/2)**.55; d=.070*w*(e/2 if e<2 else 1); V_.append(p+np.array([np.sin(a)*d*.55,-.014*(e/2)**2*2-.014*np.sin(a)**2*(e/2)-(.004 if e==2 else 0),np.cos(a)*d*1.05]))
    m=len(az)
    for e in range(2):
        for i in range(m-1): A,B=e*m+i,e*m+i+1; C_,D=A+m,B+m; G+=[[A,C_,B],[B,C_,D]]
    return Q,F,np.array(V_),np.array(G)
def hood(): # かぶったフード：顔のまわりを丸くあける。a 正面から見た角、u 前のふち（0）から後ろ（1）
    def f(a,u):
        if u<0: th=np.radians(54); k=.89; fw=.004
        else: th=np.radians(52+(180-52)*u); k=1.; fw=0
        x,y,z_=np.sin(th)*np.sin(a),np.sin(th)*np.cos(a),np.cos(th); ry=.150 if y>0 else .168; p=np.array([x*.122*k,y*ry*k,z_*.136+fw]); p[1]-=.030*max(0,-y)*(1-u); return p+np.array([0,1.622,-.006])
    return grid(f,AZ(20),[-1]+list(np.linspace(0,1,7)),True)
def skullcap(): return shell(lambda a:1.545,lambda a,t:-.001,AZ(16),6,.0) # 髪やぼうしの下の頭（透けて見えないように）
def box(c,h,r,seg=3,taper=0.): # 角の丸い箱
    u=np.linspace(-1,1,2*seg+2); Q=[];F=[]
    for ax in range(3):
        for sg in(-1,1):
            n0=len(Q)
            for a in u:
                for b in u: q=np.zeros(3); q[ax]=sg; q[(ax+1)%3]=a; q[(ax+2)%3]=b; Q.append(q)
            m=len(u)
            for i in range(m-1):
                for j in range(m-1): A,B,C_,D=n0+i*m+j,n0+i*m+j+1,n0+(i+1)*m+j,n0+(i+1)*m+j+1; F+=[[A,C_,B],[B,C_,D]] if sg>0 else [[A,B,C_],[B,D,C_]]
    Q=np.array(Q); h=np.array(h); p=Q*h; q=np.clip(p,-(h-r),h-r); d=p-q; l=np.linalg.norm(d,axis=1,keepdims=True); p=q+d/np.maximum(l,1e-9)*r*(l>1e-9); p[:,0]*=1-taper*(p[:,1:2]/h[1])[:,0]; return p+np.array(c),np.array(F)
def strap(path,wd,P,F,off=.008): # 体の表面にそう帯。path：体の中の点から外への (始まり, 向き)
    O=np.array([a for a,b in path],float); D=np.array([b for a,b in path],float); D/=np.linalg.norm(D,axis=1,keepdims=True); t,_=ray(O+D*.5,-D,P,F); H=O+D*(.5-t)[:,None]+D*off; T=np.gradient(H,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); S=np.cross(D,T); S/=np.linalg.norm(S,axis=1,keepdims=True); n=len(H); Q=np.concatenate([H-S*wd/2-D*off*.9,H-S*wd*.42,H+S*wd*.42,H+S*wd/2-D*off*.9]); G=[]
    for r in range(3):
        for i in range(n-1): A,B=r*n+i,r*n+i+1; C_,E_=A+n,B+n; G+=[[A,C_,B],[B,C_,E_]]
    return Q,np.array(G)
ch=lambda Q,c=1.:(np.zeros((len(Q),4)),np.tile([c,0,0,0],(len(Q),1)))
def outfix(q,c): # 面の向きを外へそろえる（閉じた小さな物）
    m=q['P'][q['F']]; n=np.cross(m[:,1]-m[:,0],m[:,2]-m[:,0]); s=(n*(m.mean(1)-c)).sum(1)
    if (s>0).mean()<.5: q=mk(q['P'],q['F'][:,::-1],q['j'],q['k'])
    return q
def outside(Q,M,mg): # 頭の面（M）より mg だけ外へ出す
    c=H0+[0,-.012,-.012]; d=Q-c; l=np.linalg.norm(d,axis=1); d/=l[:,None]; t,_=ray(c+d*.5,-d,M['P'],M['F']); r=np.where(t>0,.5-t,0); return c+d*np.maximum(l,np.where((t>0)&(t<.5),r+mg,0))[:,None]
def build():
    J,Pn,S,Hn=jacket(),pants(),shoes(),part('hands'); fc=face(); L=[('top',0,J),('bottom',0,Pn),('shoes',0,S),('skin',0,Hn)]+fc; HM=join([q for r,p,q in fc if r in('skin','mask')])
    for nm,f,rg,mg in(('hairS',hairS,'hair',.0125),('hairL',hairL,'hair',.013),('knit',knit,'hat',.016)): Q,F=f(); Q=outside(Q,HM,mg); L.append((rg,PART[nm],outfix(mk(Q,F),H0)))
    Q,F,Q2,F2=cap(); Q=outside(Q,HM,.013); Q2=outside(Q2,HM,.010); L.append(('hat',PART['cap'],outfix(mk(Q,F),H0))); q=mk(Q2,F2); q['N']=np.tile([0,1.,.1],(len(Q2),1)); L.append(('hat',PART['cap'],q))
    Q,F=hood(); k=np.stack([np.ones(len(Q)),0*Q[:,0],0*Q[:,0],ss(1.49,1.58,Q[:,1])],1); L.append(('top',PART['hood'],outfix(mk(Q,F,None,k),H0-[0,.03,0]))); Q,F=skullcap(); L.append(('hair',0,outfix(mk(Q,F),H0)))
    # コートのすそ：上着のすそから、ひざの上まで
    m=(J['P'][:,1]<.90)&(J['P'][:,1]>.848)&(J['k'][:,1]<.3); cx=np.array([0,J['P'][m][:,2].mean()]); f0=rad(J['P'][m],cx); az=AZ(22)
    def f(a,t): y=.90-(.90-.50)*min(t,1); r=f0(a)*(1.005+.17*min(t,1))+.008*np.sin(a*6+.7)*min(t,1); r-=.012 if t>1 else 0; return np.array([cx[0]+np.sin(a)*r,y+(.008 if t>1 else 0),cx[1]+np.cos(a)*r])
    Q,F=grid(f,az,[0,.2,.45,.72,1,1.2],True); s=ss(-.10,.10,Q[:,0]); e_=1-ss(.50,.88,Q[:,1]); w_=ss(-.03,.07,Q[:,2]-cx[1]); h=(.52+.43*e_)*(1-w_)+(.90+.08*e_)*w_; L.append(('top',PART['coat'],outfix(mk(Q,F,np.stack([h*s,h*(1-s),.10*(1-ss(.50,.60,Q[:,1])),0*s],1),np.zeros((len(Q),4))),[0,.7,cx[1]])))
    # リュック：本体、上のふた、前の物入れ、肩の帯
    t,_=ray([[0,1.24,-.6]],[[0,0,1]],J['P'],J['F']); bz=-.6+float(t[0])-.072
    bp=lambda c,h,r,tp=0:(lambda Q,F:('bag',PART['pack'],outfix(mk(Q,F,*ch(Q)),np.array(c))))(*box(c,h,r,2,tp)); L+=[bp([0,1.235,bz],[.150,.215,.085],.055,.10),bp([0,1.165,bz-.085],[.110,.105,.030],.026)]
    for g in(1,-1):
        pt=[([g*.085,1.40,-.03],[0,.15,-1]),([g*.088,1.42,-.02],[0,.8,-.6]),([g*.092,1.42,0],[0,1,0]),([g*.095,1.40,.01],[0,.75,.7]),([g*.100,1.36,.01],[g*.05,.2,1]),([g*.108,1.29,.01],[g*.15,0,1]),([g*.120,1.22,.01],[g*.35,0,1]),([g*.125,1.16,0],[g*.9,0,.8]),([g*.120,1.13,-.02],[g*1.,0,.0]),([g*.110,1.10,-.04],[g*.8,0,-1])]
        Q,F=strap(pt,.055,J['P'],J['F'],.013); q=mk(Q,F,*ch(Q)); c=q['P'][q['F']].mean(1)-[0,1.27,0]; n=vnorm(q['P'],q['F']); 
        if (n*(q['P']-[0,1.27,0])).sum()<0: q=mk(Q,F[:,::-1],*ch(Q))
        L.append(('bag',PART['pack'],q))
    Q,F=box([.245,.86,-.115],[.050,.130,.150],.030,2,-.06); L.append(('bag',PART['tote'],outfix(mk(Q,F,*ch(Q,.5)),np.array([.245,.86,-.115])))) # 肩さげかばん
    pt=[([.14,1.40,-.03],[0,.5,-1]),([.145,1.42,-.01],[.1,1,0]),([.145,1.38,.0],[.15,.5,1]),([.15,1.28,0],[.3,0,1]),([.13,1.16,0],[.8,0,1]),([.12,1.02,0],[1,0,.5]),([.12,.93,0],[1,0,.2])]; Q,F=strap(pt,.036,J['P'],J['F'],.010); q=mk(Q,F,*ch(Q,.8)); n=vnorm(q['P'],q['F'])
    if (n*(q['P']-[.0,1.2,0])).sum()<0: q=mk(Q,F[:,::-1],*ch(Q,.8))
    L.append(('bag',PART['tote'],q))
    Q,F=megane(); t,_=ray(np.c_[Q[:26,:2],np.full(26,.5)],np.tile([0,0,-1.],(26,1)),HM['P'],HM['F']); zf=.5-t; k=(zf+1.9*Q[:26,0]**2)[t>0].max()+.003; Q[:,2]+=k-.1095
    q=mk(Q,F,None,np.tile([1.,0,0,1.],(len(Q),1))); q=mk(Q,F[:,::-1],q['j'],q['k']) if q['N'][:26,2].mean()<0 else q; L.append(('dark',PART['megane'],q))
    L+=cart()+stroller(); return L
def bar(a,b,r,n=5): # 細い棒
    a,b=np.array(a,float),np.array(b,float); d=b-a; d/=np.linalg.norm(d); u=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]); u/=np.linalg.norm(u); v=np.cross(d,u); Q=[c+(u*np.cos(t)+v*np.sin(t))*r for c in(a,b) for t in np.linspace(0,2*np.pi,n,endpoint=False)]; F=[]
    for i in range(n): A,B=i,(i+1)%n; F+=[[A,B,A+n],[B,B+n,A+n]]
    q=mk(np.array(Q),np.array(F),np.zeros((2*n,4)),np.zeros((2*n,4))); m=q['P'][q['F']]; nn=np.cross(m[:,1]-m[:,0],m[:,2]-m[:,0]); c=m.mean(1); ax=a+((c-a)@d)[:,None]*d; 
    return mk(q['P'],q['F'][:,::-1],q['j'],q['k']) if ((nn*(c-ax)).sum(1)>0).mean()<.5 else q
def wheel(c,r,w,n=10): # 車輪（軸は x）
    a=np.linspace(0,2*np.pi,n,endpoint=False); Q=[[c[0]+s*w/2,c[1]+np.sin(t)*r,c[2]+np.cos(t)*r] for s in(-1,1) for t in a]+[[c[0]-w/2,c[1],c[2]],[c[0]+w/2,c[1],c[2]]]; F=[]
    for i in range(n): A,B=i,(i+1)%n; F+=[[A,B,A+n],[B,B+n,A+n],[2*n,B,A],[2*n+1,A+n,B+n]]
    Q=np.array(Q); return outfix(mk(Q,np.array(F),np.zeros((len(Q),4)),np.zeros((len(Q),4))),np.array(c))
ze=lambda Q:(np.zeros((len(Q),4)),np.zeros((len(Q),4)))
def cart(): # 右手で引く、車輪つきのかばん。後ろへかたむけて引く
    p=PART['cart']; x=-.33; Q,F=box([0,.36,0],[.20,.29,.125],.045,2); th=.52; c,s_=np.cos(th),np.sin(th); R_=np.array([[1,0,0],[0,c,-s_],[0,s_,c]]); T=lambda q:q@R_.T+np.array([x,.03,-.66]); L=[('bag',p,outfix(mk(T(Q),F,*ze(Q)),T(np.array([[0,.36,0]]))[0]))]
    for g in(1,-1): L.append(('metal',p,bar(T(np.array([[g*.085,.62,-.08]]))[0],T(np.array([[g*.085,1.06,-.08]]))[0],.010))); L.append(('shoes',p,wheel(T(np.array([[g*.15,.05,-.10]]))[0],.050,.045)))
    L.append(('shoes',p,bar(T(np.array([[-.10,1.06,-.08]]))[0],T(np.array([[.10,1.06,-.08]]))[0],.016))); return L
def stroller(): # 前で押すベビーカー。中は見せず、ほろを下ろして毛布をかけてある
    p=PART['stroller']; L=[]; zc=.72
    Q,F=box([0,.50,zc],[.19,.16,.30],.10,2); Q[:,1]+=(Q[:,2]-zc)*-.25; L.append(('hat',p,outfix(mk(Q,F,*ze(Q)),np.array([0,.5,zc]))))
    def f(a,t): th=-.15+1.9*t; r=.235; return np.array([np.sin(a)*.20,.62+np.cos(a)*np.sin(th)*r*1.25+.02,zc-.10-np.cos(a)*np.cos(th)*r])
    Q,F=grid(f,np.linspace(-np.pi/2,np.pi/2,9),np.linspace(0,1,6),False); L.append(('hat',p,outfix(mk(Q,F,*ze(Q)),np.array([0,.62,zc-.1]))))
    for g in(1,-1):
        L+=[('metal',p,bar([g*.20,.98,.36],[g*.20,.16,1.02],.011)),('metal',p,bar([g*.20,.60,.66],[g*.20,.14,.44],.011)),('shoes',p,wheel([g*.20,.095,.42],.095,.04)),('shoes',p,wheel([g*.20,.075,1.03],.075,.04))]
    L.append(('shoes',p,bar([-.21,.98,.36],[.21,.98,.36],.017))); return L
COL=dict(skin=[.78,.60,.50],mask=[.82,.84,.86],top=[.44,.40,.32],bottom=[.25,.30,.42],shoes=[.34,.32,.30],hair=[.13,.11,.10],hat=[.20,.24,.34],bag=[.38,.24,.20],dark=[.10,.09,.09],metal=[.5,.5,.52],scarf=[.50,.45,.44],inner=[.5,.5,.5])
def show(L,parts,col=None,**k): S_=[(r,q) for r,p,q in L if p==0 or p in parts]; D=join([q for r,q in S_]); c=np.concatenate([np.tile((col or COL)[r],(len(q['P']),1)) for r,q in S_]); return V.draw(D['P'],D['N'],D['F'],c,**k)
# ---- 距離別の 3 段と、点ごとの陰。[上着, ズボン, くつ, 手, 顔, マスク, えり巻き, えりあし…] の面の数（段ごと）
LV={('top',0):(1400,290,112),('bottom',0):(640,190,72),('shoes',0):(210,64,24),('hands',0):(1000,110,16),('skin',0):(300,64,14),('mask',0):(130,34,10),('scarf',0):(80,22,8),('nape',0):(36,0,0),('skull',0):(60,24,0),
 ('hair',1):(300,96,34),('hair',2):(330,110,40),('hat',3):(230,84,34),('hat',4):(260,80,30),('top',5):(260,90,36),('top',6):(190,80,34),('bag',7):(330,100,30),('bag',8):(190,56,18),('dark',9):(34,14,0),
 ('bag',10):(200,80,28),('metal',10):(20,8,0),('shoes',10):(90,24,6),('hat',11):(260,100,36),('metal',11):(40,20,8),('shoes',11):(170,70,24)}
def quad(d): # 数を小さくして書く
    n=len(d['P']); p=np.zeros((n,4),'<i2'); p[:,:3]=np.round(d['P']/2.4*32767); N=np.zeros((n,4),'i1'); N[:,:3]=np.round(d['N']*127); N[:,3]=np.round(np.clip(d['ns'],0,1)*127); u=np.round(np.clip(d['uv'],0,1)*65535).astype('<u2'); q=lambda a:np.round(np.clip(a,0,1)*255).astype('u1'); return dict(p=p,n=N,u=u,j=q(d['j']),k=q(d['k']),a=np.stack([q(d['ao']),d['r'].astype('u1'),d['p'].astype('u1'),q(d['ed'])],1))
def export(L):
    hid=0; G={}
    for r,p,q in L: # 種類ごとに 1 つの形へ
        nm=r
        if p==0 and r=='skin': nm='hands' if q['P'][:,1].max()<1.3 else 'skin'
        if p==0 and r=='hair': nm='nape' if len(q['F'])==116 else 'skull'
        q=dict(q); q['rg']=r; G.setdefault((nm,p),[]).append(q)
    base=join([{k:q[k] for k in('P','F')} for (nm,p),l in G.items() if p==0 and nm!='skull' for q in l]); out=[[],[],[]]; tot=[0,0,0]
    for key,l in G.items():
        nm,p=key; rg=l[0].pop('rg'); [q.pop('rg',0) for q in l[1:]]; q=join(l); F=q['F']; n=len(q['P'])
        # 同じ場所・同じ向き・同じ絵の点をまとめる
        kk=np.concatenate([np.round(q['P']*2e4),np.round(q['N']*40),np.round(q['uv']*4e3)],1).astype(np.int64); _,i,inv=np.unique(kk,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); q={k:v[i] for k,v in q.items() if k!='F'}; F=inv[F]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
        occ=base if p==0 else join([base,dict(P=q['P'],F=F)]); q['ao']=ao(q['P'],q['N'],occ['P'],occ['F'],.45,48)
        if p in(10,11): q['ao']=np.maximum(q['ao'],.35)
        if nm=='skin': y,zz=q['P'][:,1],q['P'][:,2]; q['ao']=q['ao']*(1-.55*ss(1.595,1.608,y)*ss(.05,.075,zz)) # 目もとは、前髪のかげ
        q['ed']=np.zeros(len(q['P'])); q['r']=np.full(len(q['P']),REG[rg]); q['p']=np.full(len(q['P']),p); nf=len(F); T=LV[key]; n=len(q['P'])
        A=np.concatenate([q['N'],q['uv'],q['j'],q['k'],q['ao'][:,None]],1); w=[.5]*3+[.8]*2+[.25]*4+[.25]*4+[.15]
        b=np.array([n,A.shape[1],nf*3,3],'<i4').tobytes()+q['P'].astype('<f4').tobytes()+A.astype('<f4').tobytes()+np.array(w,'<f4').tobytes()+np.zeros(n,'<f4').tobytes()+F.astype('<u4').tobytes()+np.array([[min(1,t/nf),e,(0,1,1 if nm in('mask','scarf','skin','metal') else 2)[i]] for i,(t,e) in enumerate(zip(T,(.006 if nm in('hands','top') else .02,.06,.14)))],'<f4').tobytes(); open('s.in','wb').write(b); subprocess.run(['node','simp.mjs','s.in','s.out'],check=True); o=open('s.out','rb').read(); m=np.frombuffer(o,'<i4',4)[1:]; at=16
        for lv in range(3):
            f=np.frombuffer(o,'<u4',m[lv],at).reshape(-1,3).astype(int); at+=m[lv]*4
            if T[lv]==0: continue
            u_,fi=np.unique(f,return_inverse=True); z_={k:v[u_] for k,v in q.items()}; z_['F']=fi.reshape(-1,3); out[lv].append(z_); tot[lv]+=len(f)
    H=dict(s=2.4,lod=[],v=[]); B=[]; off=0; LOD=[]
    for lv in range(3):
        d=join(out[lv]); LOD.append(d); Q=quad(d); Q['i']=d['F'].astype('<u2').reshape(-1); h={}
        for k,a in Q.items():
            b=a.tobytes(); b+=b'\0'*(-len(b)%4); h[k]=[off,a.size]; off+=len(b); B.append(b)
        H['lod'].append(h); H['v'].append(len(d['P']))
    H['piv']={n:[round(float(x),4) for x in pw[m]] for n,m in dict(hip='thigh_l',knee='calf_l',ankle='foot_l',sh='upperarm_l',el='lowerarm_l',neck='neck_01',head='Head',pel='pelvis',sp='spine_01').items()}; hb=json.dumps(H,separators=(',',':')).encode(); hb+=b' '*(-len(hb)%4); raw=struct.pack('<I',len(hb))+hb+b''.join(B); open('shimin.bin','wb').write(gzip.compress(raw,9,mtime=0)); print('面',tot,'点',H['v'],'大きさ',len(gzip.compress(raw,9)),H['piv']); return LOD
if __name__=='__main__':
    L_=build(); pr=PART; print(sum(len(q['F']) for r,p,q in L_)); LOD=export(L_); inv={v:k for k,v in REG.items()}; cl=np.array([COL[inv[i]] for i in range(len(REG))])
    def shl(d,ps,**k): m=np.isin(d['p'][d['F'][:,0]],[0]+ps); return V.draw(d['P'],d['N'],d['F'][m],cl[d['r'].astype(int)]*(.25+.75*d['ao'][:,None]),**k)
    A=[shl(LOD[lv],ps,yaw=y,W=330,H=700,cen=(0,.90,0),span=1.90) for lv in range(3) for ps,y in(([1],25),([2,7],25),([2,7],205),([1,3,8,9],-30),([2,4,6],30),([1,5,7,10],60),([1,5,6,11],50),([2,9],90))]
    V.sheet(A,'v4.jpg',8); V.sheet([shl(LOD[0],ps,yaw=y,W=400,H=400,cen=(0,1.60,0),span=.44) for ps,y in(([1],30),([2],30),([1,3],30),([2,4],30),([1,5],30),([1,9],20),([2,9],60),([1,3],90),([2,4],180),([1,5,9],0))],'v5.jpg',5)

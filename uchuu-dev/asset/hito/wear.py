# 服：体より少し大きい布を着せて、腕と脚を曲げながら布の計算（Blender の Cloth）をして、自然なしわを作る
# python3 wear.py jacket|pants [細かさ 1〜2] → /home/claude/hito/w_*.npz
import sys,os,time,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hito as H, rig as R, body as B, mesh as X, ctypes as C
OUT='/home/claude/hito/'; SC=1.07
def poses(n=16):
    a=R.nrm([.62,-.76,.16]); out=[]
    for t in np.linspace(0,1,n):
        t=t*t*(3-2*t); u=R.nrm(a*(1-t)+B.UP['l']*t); up={'l':u,'r':u*[-1,1,1]}; out.append(B.workpose(up,.14+(B.ELB-.14)*t,True,.02+.30*t,.10,.35))
    return out
_L=C.CDLL('/home/claude/hito/cloth.so'); E=os.environ
def sim(Ps,F,pin,grow,Pb,Tb,T=1.6,tset=1.2,h=1/900.,comp=2e-7,compc=1e-6,shear=6e-6,bend=3e-5,damp=1.5,mu=.5,selfr=.004,th=.003,mass=.0004,start=None,grav=9.8):
    """Ps：布の、姿勢ごとの形（最初の形が、布の元の形）。grow：(手足に沿った向き, 沿った向きの伸ばし方, まわりの向きの伸ばし方)"""
    n=len(pin); A=np.sort(np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2),1); Ed=np.unique(A,axis=0); D=np.unique(np.sort(np.concatenate([F[:,[0,2]],F[:,[1,3]]]),1),axis=0)
    # 糸の並びで 2 つ先の点（曲げ）：四角どうしが並ぶ線をたどる
    nb={}
    for f in F.tolist():
        for a in range(4): nb.setdefault(f[a],[]).append((f[(a+1)%4],f[(a+3)%4],f[(a+2)%4]))
    B2=[]
    for v,q in nb.items():
        if len(q)!=4: continue
        r=[x for a in q for x in a[:2]]; r=sorted(set(r)); fs=[set((a[0],a[1])) for a in q]
        for i,a in enumerate(r):
            for b in r[i+1:]:
                if not any(a in s and b in s for s in fs): B2.append((a,b))
    B2=np.array(B2); c=np.concatenate([Ed,D,B2]).astype(np.int32); X0=Ps[0]; e=X0[c[:,0]]-X0[c[:,1]]; dr=grow[0][c[:,0]]+grow[0][c[:,1]]; dr/=np.maximum(1e-9,np.linalg.norm(dr,axis=1,keepdims=True)); a=(e*dr).sum(1); q=e-dr*a[:,None]; gl=(grow[1][c[:,0]]+grow[1][c[:,1]])/2; gc=(grow[2][c[:,0]]+grow[2][c[:,1]])/2; L=np.sqrt((a*gl)**2+(q**2).sum(1)*gc**2); ne,nd,nq=len(Ed),len(D),len(B2)
    cm=np.r_[np.full(ne,comp),np.full(nd,shear),np.full(nq,bend*50)]; cc=np.r_[np.full(ne,compc),np.full(nd,shear),np.full(nq,bend)]
    # 計算の順番をばらばらにする（片寄らないように）
    o=np.random.default_rng(1).permutation(len(c)); f=lambda a,t:np.ascontiguousarray(a,dtype=t); p=lambda a:a.ctypes.data_as(C.c_void_p); x=f(X0.copy() if start is None else start,np.float32); K=len(Ps); a=[f(X0,np.float32),f(c[o],np.int32),f(L[o],np.float32),f(cm[o]/mass*.0004,np.float32),f(cc[o]/mass*.0004,np.float32),f(np.stack(Ps),np.float32),f(pin,np.float32),f(np.stack(Pb),np.float32),f(Tb,np.int32),f(np.broadcast_to(th,n),np.float32)]
    fl=C.c_float; bad=_L.cloth(n,p(x),p(a[0]),len(c),p(a[1]),p(a[2]),p(a[3]),p(a[4]),K,p(a[5]),p(a[6]),len(Pb[0]),p(a[7]),len(Tb),p(a[8]),p(a[9]),fl(T),fl(tset),fl(h),fl(grav),fl(damp),fl(mu),fl(selfr),fl(1.0),None); return x.astype(float),bad
def who(): # 服の型にする体：ふつうの体つきの男
    c=dict(H.WHO['azuma']); c.update(mus=.70,wei=.38,t={}); return c
if __name__=='__main__':
    kind=sys.argv[1]; lv=int(sys.argv[2]) if len(sys.argv)>2 else 2; t0=time.time()
    v=H.shape(who()); Q=poses(); fits=[B.fit(v,q,SC) for q in Q]; Ps=[f[0] for f in fits]; Wt=fits[0][1]; PW=Ps[-1]; ix=R.IX
    gt=H.GN.index('helper-tights'); F0=H.FV[H.GR==gt]; u,F0=X.used(F0); Ps=[p[u] for p in Ps]; W=Wt[u]; n=len(u)
    # 筋肉のでこぼこをならしてから、外へ広げる
    arm=sum(W[:,ix[b+s]] for b in('upperarm_','lowerarm_','hand_') for s in 'lr'); fore=W[:,ix['lowerarm_l']]+W[:,ix['lowerarm_r']]; leg=sum(W[:,ix[b+s]] for b in('thigh_','calf_','foot_','ball_') for s in 'lr'); calf=W[:,ix['calf_l']]+W[:,ix['calf_r']]
    y=Ps[-1][:,1]; ax=lambda p,a,b,q: ((q-p[a])@R.nrm(p[b]-p[a]))/np.linalg.norm(p[b]-p[a])
    pj=fits[-1][3]; along=np.zeros(n) # 前腕に沿った場所（0 ひじ、1 手首）
    for s in 'lr': i=(W[:,ix['lowerarm_'+s]]+W[:,ix['hand_'+s]])>.5; along[i]=ax(pj,'lowerarm_'+s,'hand_'+s,Ps[-1][i])
    neck=W[:,ix['neck_01']]+W[:,ix['Head']]; hand=sum(W[:,ix[k]] for k in ix if any(k.startswith(f) for f in('hand','index','middle','ring','pinky','thumb'))); foot=sum(W[:,ix[k+s]] for k in('foot_','ball_') for s in 'lr')
    fc=lambda a:a[F0].mean(1)
    if kind=='jacket':
        ya=Ps[0][:,1]; keep=(fc(ya)>.868)|(fc(arm)>.4); keep&=(fc(hand)<.35)&(fc(along)<.97)&~((fc(neck)>.5)&(fc(y)>1.535)); hip=(y<1.0)
        ease=np.where(arm<.5,np.interp(y,[.84,.95,1.02,1.12,1.3,1.42,1.47,1.53],[.030,.022,.012,.014,.013,.010,.008,.008]),.015); ease=np.where(fore>.5,np.interp(along,[0,.6,.86,.93,1],[.014,.016,.013,.008,.004]),ease)
    else:
        keep=(fc(y)<1.045)&(fc(leg+W[:,ix['pelvis']]+W[:,ix['spine_01']])>.6)&(fc(y)>.198)&(fc(arm)<.2)
        ease=np.interp(y,[.19,.228,.250,.285,.34,.5,.62,.8,.95,1.0,1.05],[.002,.003,.016,.030,.028,.020,.018,.016,.012,.008,.006]) # すそは、くつの口の中でしぼって、その上にたるませる
    Fk=F0[keep]; uu,Fk=X.used(Fk); Ps=[p[uu] for p in Ps]; cur=dict(W=W[uu],ease=ease[uu],y=y[uu],along=along[uu],fore=fore[uu],arm=arm[uu],neck=neck[uu],leg=leg[uu],ya=Ps[0][:,1])
    Ps=[X.smooth(p,Fk,6,.5) for p in Ps]; Ns=[X.vnorm(p,Fk) for p in Ps]; Ps=[p+X.smooth(nn,Fk,3)*cur['ease'][:,None] for p,nn in zip(Ps,Ns)]
    # 布の目の向き（最初の姿勢で、手足に沿った向き）
    pa=fits[0][3]; D=np.zeros((len(uu),3)); ups=np.array([0,1.,0])
    for n_,ix_ in ix.items():
        w=cur['W'][:,ix_][:,None]; b={'upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot'}.get(n_[:-2]); D+=w*(R.nrm(pa[n_]-pa[b+n_[-2:]]) if b else (R.nrm(pa['upperarm_'+n_[-1]]-pa['lowerarm_'+n_[-1]]) if n_.startswith('hand') else ups))
    cur['D']=D
    def setup(q):
        y,along,fore,arm,leg=q['y'],q['along'],q['fore'],q['arm'],q['leg']
        if kind=='jacket': # 留める所（1 で体に付いたまま）と、布の余り
            pin=np.maximum(np.clip((y-1.475)/.02,0,1)*(arm<.3),np.clip((along-.90)/.05,0,1)*(fore>.4)); pin=np.maximum(pin,np.exp(-((y-1.005)/.016)**2)*(arm<.3)*.8)
            gl=1+np.where(arm>.5,.115,.05); gc=1+np.where(arm>.5,.03,.02)
        else: pin=np.maximum(np.clip((y-1.0)/.02,0,1),np.clip((.240-y)/.012,0,1)); gl=1+np.interp(y,[.2,.32,.42,.6,.9,1],[.42,.42,.20,.12,.07,.02]); gc=1+np.interp(y,[.2,.3,.6,1],[.03,.03,.03,.01])
        return pin,(q['D'],gl,gc)
    # 当たりの相手：体（指とつま先は除く）
    bs=(H.GR==0); cen=(fits[0][1][H.FV]).mean(1); k=cen[:,[ix[q] for q in ix if any(q.startswith(f) for f in('index','middle','ring','pinky','thumb','ball','Head'))]].sum(1); Fb=H.FV[bs&(k<.5)]; ub,Fb=X.used(Fb); Pb=[f[0][ub] for f in fits]
    Fb,Sb=X.sub(Fb,len(ub),0); Pb=[X.smooth(Sb@p,Fb,2) for p in Pb]
    if kind=='jacket': # すそは、ズボンの上
        yb=Pb[-1][:,1]; a=np.interp(yb,[.80,.86,.98,1.01],[.016,.016,.010,0]); a*=(Wt[ub][:,[ix[q] for q in('pelvis','spine_01','thigh_l','thigh_r')]].sum(1)>.6); Pb=[p+X.vnorm(p,Fb)*a[:,None] for p in Pb]
    if kind=='pants': # くつの厚み
        for i,p in enumerate(Pb): a=.0085*np.clip((.262-p[:,1])/.012,0,1); Pb[i]=p+X.vnorm(p,Fb)*a[:,None]
    Tb=X.tri(Fb); n0=len(uu); F1,S1=X.sub(Fk,n0,1); st=None
    for l in range(1,lv+1): # 粗い布で大きなしわを作り、細かくして、小さなしわを足す
        if l==1: F,S=F1,S1
        else: F2,T2=X.cc(F,S.shape[0]); st=T2@P; F,S=F2,T2@S
        q={k_:S@a for k_,a in cur.items()}; pin,gr=setup(q); Pl=[S@p for p in Ps]
        if l==1: P,bad=sim(Pl,F,pin,gr,Pb,Tb,T=1.5,tset=.7,grav=7.)
        else: P,bad=sim(Pl[:1]+Pl[-1:],F,pin,(gr[0],gr[1]+.02,gr[2]+.01),Pb[-1:]*2,Tb,T=.02,tset=.45,h=1/1400.,start=st,grav=5.,bend=1.2e-5,selfr=.003,damp=4.)
        print(kind,'段',l,'点',len(P),'おかしな点',bad,round(time.time()-t0,1),flush=True)
    np.savez_compressed(OUT+f'w_{kind}{lv}.npz',P=P,F=F,PW=Pl[-1],body=Pb[-1],bodyF=Fb,pin=pin,uu=u[uu],lv=lv,Fk=Fk,Pk=Ps[0],Pb0=Pb[0],Pn=X.smooth(Pl[-1],F,4),**{k_:np.asarray(a,np.float32) for k_,a in q.items()}); print('できた',round(time.time()-t0,1),'動いた量',np.abs(P-Pl[-1]).max().round(3))

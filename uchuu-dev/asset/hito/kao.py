# 顔の軽い形と絵。全員が同じ面の並びを使う（人ごとに変わるのは、点の場所と絵だけ）。先に python3 face.py 名前…
# python3 kao.py [名前…] → kao.npz（形）、kao_名前_c/n/m.png（1024）
import sys,os,time,pickle,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hito as H, rig as R, body as B, mesh as X, low as LW, face as FC, lid as LD, trimesh, ctypes as C
from kit import nrm,resample
from bake_h import raster,fbm,lin,srgb,samp,_L,fp
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from scipy.interpolate import PchipInterpolator
from PIL import Image
O='/home/claude/hito/'; NM=['azuma','saeki','marco','lin','me','g1','g2','g3']; T=1024
JX={'jaw':65,'lids':66,'eye_l':67,'eye_r':68}
# ---- 絵の置き方：顔のまん中を大きく、頭の後ろと首を小さく。左下と右下のすき間に、目、髪、ひも
_g=PchipInterpolator([0,.20,.418,.60,1.],[0,.36,.70,.84,1.])
def lay_main(uv): b=FC.BX['main']; px=(uv[:,0]-b[0])*FC.NT; py=((1-uv[:,1])-(1-b[3]))*FC.NT; h=np.clip((712-py)/714.,-1,1); return np.stack([.5+.4925*np.sign(h)*_g(np.abs(h)),1-.004-(px-232.)/(752.-232.)*.655],1)
def lay_neck(uv): return np.stack([.5+(uv[:,0]-.3808)/.146*.4925,.004+(uv[:,1]-.858)/(.968-.858)*.225],1)
EYE=(.0705,.300,.060); HRB=(.868,.240,.992,.352) # 目の円（中心、半径）、髪の束の四角
def rim_hide(P): # ヘルメットと耳当てで見えない所
    th=np.arctan2(P[:,0],P[:,2]-LD.C[2]); up=P[:,1]>LD.rim(th)+.010; cup=(np.abs(P[:,2]+.004)<.0285)&(np.abs(P[:,1]-1.601)<.037)&(np.abs(P[:,0])>.055); return up,cup
def enc(P,N,uv,Tr,tt,Nl,Nh): # 向きの絵：three.js の計算（perturbNormal2Arb）と同じ枠で書く
    p0,p1,p2=(P[Tr[:,i]] for i in range(3)); u0,u1,u2=(uv[Tr[:,i]] for i in range(3)); e1,e2=(p1-p0)[tt],(p2-p0)[tt]; d1,d2=(u1-u0)[tt],(u2-u0)[tt]; a=np.cross(e2,Nl); b=np.cross(Nl,e1); Tt=a*d1[:,:1]+b*d2[:,:1]; Bt=a*d1[:,1:]+b*d2[:,1:]; L=np.sqrt(np.maximum((Tt**2).sum(1),(Bt**2).sum(1)))[:,None]; L=np.maximum(L,1e-20); Tt/=L; Bt/=L; z=(Nh*Nl).sum(1); r=Nh-Nl*z[:,None]; g11,g22,g12=(Tt**2).sum(1),(Bt**2).sum(1),(Tt*Bt).sum(1); r1,r2=(r*Tt).sum(1),(r*Bt).sum(1); de=np.maximum(1e-4,g11*g22-g12**2); return nrm(np.clip(np.stack([(r1*g22-r2*g12)/de,(r2*g11-r1*g12)/de,np.maximum(z,.15)],1),-3,3))
def eyeimg(S,c,sd=0): # 目の玉の前（θ が 72 度まで）。まん中がひとみ
    y,x=np.mgrid[0:S,0:S]; x=(x+.5)/S*2-1; y=(y+.5)/S*2-1; r=np.hypot(x,y); a=np.arctan2(y,x); th=r*72; P=np.stack([x.ravel()*3,y.ravel()*3,0*x.ravel()+sd],1); n=(fbm(P,4,3,3)-.5).reshape(S,S); col=np.tile(lin(np.array([176,164,154])/255.),(S,S,1))*(1+.10*n)[...,None]; ed=np.clip((th-19)/34,0,1); col=col*(1-ed[...,None]*np.array([.30,.55,.60])); v=np.clip(1-np.abs((fbm(P,9,3,8)-.5).reshape(S,S))*26,0,1)*np.clip((th-26)/18,0,1); col=col*(1-v[...,None]*np.array([.05,.30,.30]))
    ir=20.; q=np.stack([np.cos(a).ravel()*6,np.sin(a).ravel()*6,r.ravel()*2.2],1); f=(fbm(q,2.6,4,5)-.5).reshape(S,S); t=np.clip(th/ir,0,1); i0=lin(np.array(c)/255.); ic=i0*(.45+.9*np.exp(-((t-.55)/.20)**2)+.8*f)[...,None]; ic=ic*(1-.80*np.clip((t-.76)/.22,0,1))[...,None]; pu=np.clip((th-8.2)/1.6,0,1)[...,None]; ic=np.clip(ic,0,1)*pu+.003*(1-pu); m=np.clip((ir+1.-th)/2.2,0,1)[...,None]; col=col*(1-m)+ic*m
    sh=np.clip((y*72-1)/16,0,1); col=col*(1-.72*sh)[...,None]; return np.clip(col,0,1) # 上は、まぶたの影
def build(names):
    t0=time.time(); PE={k:FC.Person(k) for k in names}; D={k:np.load(O+f'face_{k}.npz') for k in names}; A=PE['azuma']; print('形',round(time.time()-t0,1),flush=True)
    F,FU=H.FV,H.FU; se=A.sel; cen=A.P[F]
    up,cup=rim_hide(A.P); hv=up[F].all(1)|cup[F].all(1); lowc=A.P[F][:,:,1].max(1)<1.462; vm=se['main']&~hv; vn=se['neck']&~lowc&(A.P[F][:,:,2].min(1)>-.105)
    # 点：（形の点, 絵の点）の組。顔と首をまとめる。まぶたの厚み（くぼみの 1 周目）も入れる
    rimv=np.intersect1d(np.unique(F[se['sock']]),np.unique(F[se['main']])); ring=se['sock']&(np.isin(F,rimv).sum(1)>=2); fs=np.r_[np.nonzero(vm)[0],np.nonzero(vn)[0]]; Tv=X.tri(F[fs]); Tu=X.tri(FU[fs]); kind=np.tile(np.r_[np.zeros(vm.sum(),int),np.ones(vn.sum(),int)],2); K_=np.stack([Tv,Tu],2).reshape(-1,2); uq,inv=np.unique(K_,axis=0,return_inverse=True); Tr=inv.reshape(-1,3); vi,ui=uq[:,0],uq[:,1]; isn=np.zeros(len(uq),int); isn[Tr.reshape(-1)]=np.repeat(kind,3)
    # なめらかにしたあとの点の場所（人ごと）
    def limit(P): 
        q=P.copy(); f=np.concatenate([F[se['main']],F[se['neck']],F[se['sock']]]); vv,Fh=X.used(f); _,S1=X.cc(Fh,len(vv)); q[vv]=(S1@P[vv])[:len(vv)]; return q
    PL={k:limit(PE[k].P) for k in names}; NL={}
    # くちびるの合わせ目：下くちびるを、上くちびるに付くまで上げる（人によって 0.7mm ほど開いていた）
    fm_=F[se['main']]; ed_=np.sort(np.stack([fm_,np.roll(fm_,-1,1)],2).reshape(-1,2),1); e_,c_=np.unique(ed_,axis=0,return_counts=True); rim_e=e_[c_==1]; bv=np.unique(rim_e); q_=A.P[bv]; lips=bv[(np.abs(q_[:,0])<.03)&(q_[:,1]>1.50)&(q_[:,1]<1.58)&(q_[:,2]>.09)]; lipu=np.array([H.UV[FU[se['main']][(fm_==x)]].mean(0)[0] for x in lips]); uv0=np.zeros(len(A.P)); uv0[fm_.reshape(-1)]=H.UV[FU[se['main']].reshape(-1)][:,0]; Lu,Ll=lips[lipu<.9087],lips[lipu>=.9087]
    for k in names:
        P=PL[k]; a=P[Lu]; a=a[np.argsort(a[:,0])]; w=np.nonzero((uv0>=.9087)&(np.abs(P[:,0])<.032)&(P[:,2]>.085)&(P[:,1]>1.51)&(P[:,1]<1.56))[0]; d=cKDTree(P[Ll]).query(P[w])[0]; b=P[Ll]; b=b[np.argsort(b[:,0])]; gp=np.clip(np.interp(P[w,0],a[:,0],a[:,1])-np.interp(P[w,0],b[:,0],b[:,1])+.0001,0,.003); P[w,1]+=gp*np.exp(-(d/.005)**2)
    for k in names: f=np.concatenate([F[se['main']],F[se['neck']]]); NL[k]=X.vnorm(PL[k],f)
    sv=H.UV[ui]; at=np.concatenate([PL[k][vi]-PL['azuma'][vi] for k in names if k!='azuma']+[NL['azuma'][vi]*.0035,sv*.010],1);  lock=np.isin(vi,np.r_[rimv,lips]).astype(np.uint8); y=PL['azuma'][vi]
    lo,e=LW.simp(y,Tr,int(os.environ.get('NT','2250')),.004,at,np.ones(at.shape[1]),lock); print('顔の面',len(Tr),'→',len(lo),'誤差 %.2fmm'%(e*1000),round(time.time()-t0,1),flush=True)
    u,t=np.unique(lo,return_inverse=True); t=t.reshape(-1,3); L=dict(v=vi[u],isn=isn[u],sv=sv[u],T=t); uv=np.where(L['isn'][:,None]==0,lay_main(L['sv']),lay_neck(L['sv']))
    # ---- まばたき：閉じた形との差から、まぶたの骨の重さを決める
    def clos(k): p=PE[k]; return limit(p.place(p.ex(p.ex(p.v,'eye-left-closure',1.),'eye-right-closure',1.)))
    PCz=clos('azuma'); ang=lambda P,ey:np.arctan2(P[:,1]-ey[1],P[:,2]-ey[2]); wl=np.zeros(len(A.P)); mxa=0
    for q,sg in(('l',1),('r',-1)): e_=A.ey[q]; m=(np.sign(A.P[:,0])==sg)&(np.linalg.norm(PL['azuma']-e_,axis=1)<A.er*2.2); d=ang(PL['azuma'],e_)-ang(PCz,e_); d=np.where(m,d,0); mx=np.percentile(d[rimv][d[rimv]>.05],80) if (d[rimv]>.05).any() else .6; mxa=max(mxa,mx); wl=np.maximum(wl,np.clip(d/mx,0,1.15)*m)
    wl[wl<.04]=0; print('まぶたの回る角度',round(np.degrees(mxa),1),'まぶたの点',int((wl>.5).sum()))
    # ---- あごの骨（話すとき）
    jc=np.array([0,1.5831,.0468]); ja=np.radians(11.13); PJ=limit(A.place(A.ex(A.v,'mouth-open',1.)))-PL['azuma']; r0=PL['azuma']-jc; fr=np.stack([0*r0[:,0],r0[:,1]*np.cos(ja)-r0[:,2]*np.sin(ja),r0[:,1]*np.sin(ja)+r0[:,2]*np.cos(ja)],1)-r0; wj=np.clip((PJ*fr).sum(1)/np.maximum(1e-9,(fr**2).sum(1)),0,1); wj[(uv0<.9087)&(A.P[:,2]>.095)&(np.abs(A.P[:,0])<.034)]=0; wj[wj<.04]=0
    W0=np.c_[A.W,np.zeros((len(A.W),4))]; W0=W0*(1-wl[:,None])*(1-wj[:,None]); W0[:,66]=wl; W0[:,65]=wj*(1-wl)
    parts=dict(P={k:[PL[k][L['v']]] for k in names},N={k:[NL[k][L['v']]] for k in names},uv=[uv],W=[W0[L['v']]],T=[L['T']],kd=[L['isn'].copy()],sv=[L['sv']]); n=len(uv)
    def add(Pk,Nk,uv_,W_,T_,kd): 
        nonlocal n
        for k in names: parts['P'][k].append(Pk[k]); parts['N'][k].append(Nk[k])
        parts['uv'].append(uv_); parts['W'].append(W_); parts['T'].append(np.asarray(T_)+n); parts['kd'].append(np.full(len(uv_),kd)); parts['sv'].append(np.zeros((len(uv_),2))); n+=len(uv_)
    one=lambda m,b:(lambda w:(w.__setitem__((slice(None),b),1),w)[1])(np.zeros((m,69)))
    # ---- まぶたの厚み
    rq=F[np.nonzero(ring)[0]]; s=np.isin(rq,rimv); qs=[]
    for f,m in zip(rq,s): 
        for i in range(4):
            if m[i] and m[(i+1)%4] and not m[(i+2)%4] and not m[(i+3)%4]: qs.append([f[(i+j)%4] for j in range(4)])
    qs=np.array(qs); uvR=np.zeros((len(H.CO),2)); cor=np.isin(F[se['main']],rimv); fm,fc=F[se['main']],FU[se['main']]; uvR[fm[cor]]=H.UV[fc[cor]]
    near=cKDTree(A.P[rimv]); v4,Q4=X.used(qs); base=np.where(np.isin(v4,rimv),v4,rimv[near.query(A.P[v4])[1]]); uv4=lay_main(uvR[base]); Nr={k:nrm(np.stack([-(PL[k][v4]-PL[k][base])[:,i] for i in range(3)],1)*0+NL[k][base]*.6+nrm(PE[k].ey['l']*0+PL[k][base]-np.where(PL[k][base][:,:1]>0,PE[k].ey['l'],PE[k].ey['r']))*.4) for k in names}
    add({k:PL[k][v4] for k in names},Nr,uv4,W0[base],X.tri(Q4),2); print('まぶたの厚みの面',len(qs)*2)
    # ---- 目の玉
    rg=[0,9,17.5,30,47,70]; ns=12; G=[(0,0)]+[(np.radians(a),2*np.pi*(j+.5*(i%2))/ns) for i,a in enumerate(rg[1:]) for j in range(ns)]; G=np.array(G); d=np.stack([np.sin(G[:,0])*np.cos(G[:,1]),np.sin(G[:,0])*np.sin(G[:,1]),np.cos(G[:,0])],1); r_=np.degrees(G[:,0])/72; ue=np.stack([EYE[0]+EYE[2]*r_*np.cos(G[:,1]),EYE[1]+EYE[2]*r_*np.sin(G[:,1])],1); te=[[0,1+j,1+(j+1)%ns] for j in range(ns)]
    for i in range(len(rg)-2):
        a,b=1+i*ns,1+(i+1)*ns
        for j in range(ns): j2=(j+1)%ns; te+=([[a+j,b+j,b+j2],[a+j,b+j2,a+j2]] if i%2==0 else [[a+j,b+j,a+j2],[b+j,b+j2,a+j2]])
    te=np.array(te); e1=np.cross(d[te[:,1]]-d[te[:,0]],d[te[:,2]]-d[te[:,0]]); te=np.where(((e1*d[te].mean(1)).sum(1)<0)[:,None],te[:,::-1],te)
    for q in 'lr': add({k:PE[k].ey[q]+d*PE[k].er for k in names},{k:d.copy() for k in names},ue,one(len(d),JX['eye_'+q]),te,3)
    # ---- 口の中：くちびるのふちから奥へつづく袋（すき間から外が見えない）と、上の歯（口を閉じると、上くちびるのうらに隠れる）
    be=rim_e[np.isin(rim_e,lips).all(1)]; nb={}
    for p_,q_ in be: nb.setdefault(p_,[]).append(q_); nb.setdefault(q_,[]).append(p_)
    s0=lips[np.argmin(A.P[lips,0])]; lp=[s0,nb[s0][0]]
    while True:
        nx=[x for x in nb[lp[-1]] if x!=lp[-2]][0]
        if nx==s0: break
        lp.append(nx)
    lp=np.array(lp); m=len(lp); lw=dict(zip(lips,lipu>=.9087)); lwr=np.array([lw[x] for x in lp]); print('口のふち',m,'下くちびる',int(lwr.sum()))
    bg={k:np.concatenate([PL[k][lp],PL[k][lp]*[.86,1,1]+np.stack([0*lwr,np.where(lwr,-.0012,.0012),-.0135+.10*np.abs(PL[k][lp,0])],1)]) for k in names}; i=np.arange(m); j=(i+1)%m; Tb=np.concatenate([np.stack([i,j,j+m],1),np.stack([i,j+m,i+m],1),np.stack([np.full(m-2,m),m+1+np.arange(m-2),m+2+np.arange(m-2)],1)]); P0=bg['azuma'].copy(); P0[:,1]-=.012*np.r_[lwr,lwr]*(1-(P0[:,0]/np.abs(P0[:,0]).max())**2); nf=np.cross(P0[Tb[:,1]]-P0[Tb[:,0]],P0[Tb[:,2]]-P0[Tb[:,0]]); c0=np.array([0,P0[:,1].mean(),.18]); 
    if (nf*(c0-P0[Tb].mean(1))).sum()<0: Tb=Tb[:,::-1]
    lu=np.arange(m)/m; add(bg,{k:np.concatenate([NL[k][lp],np.tile([0,0,1.],(m,1))]) for k in names},np.concatenate([np.stack([.30+.07*lu,np.full(m,.295)],1),np.stack([.30+.07*lu,np.full(m,.255)],1)]),np.concatenate([W0[lp],W0[lp]]),Tb,7)
    up_=lips[lipu<.9087]; xs=np.linspace(-.80,.80,9)*np.abs(A.P[lips,0]).max(); iu=up_[np.argmin(np.abs(A.P[up_,0][:,None]-xs),0)]; tq=np.array([[[i,i+1,i+10],[i,i+10,i+9]] for i in range(8)]).reshape(-1,3); nz=np.tile([0,0,1.],(18,1)); g_=lambda x0,y0,w,h:np.concatenate([np.stack([np.linspace(x0,x0+w,9),np.full(9,y0+h)],1),np.stack([np.linspace(x0,x0+w,9),np.full(9,y0)],1)]); wm=one(18,R.IX['Head'])*.55; wm[:,65]=.45
    pt={k:np.concatenate([PL[k][iu]*[.92,1,1]+[0,.0100,-.0062],PL[k][iu]*[.92,1,1]+[0,.0005,-.0050]]) for k in names}; P0=pt['azuma']; tq=tq if np.cross(P0[1]-P0[0],P0[10]-P0[0])[2]>0 else tq[:,::-1]; add(pt,{k:nz for k in names},g_(.20,.255,.07,.04),wm,tq,6)
    # ---- あごひも：東の顔の面の上に道を引き、面に結び付けて、ほかの人へ写す
    fa=np.concatenate([F[se['main']],F[se['neck']]]); Ta=X.tri(fa); ms=trimesh.Trimesh(PL['azuma'],Ta,process=False)
    def strap(pts,wd,ns_,off=.0014,puff=.0012,hair=False):
        pts=np.array(pts,float); q,_,tf=trimesh.proximity.closest_point(ms,pts); nn=ms.face_normals[tf]; q,nn=resample(q,nn,ns_,False); dr=nrm(np.gradient(q,axis=0)); cp,_,tf=trimesh.proximity.closest_point(ms,q); nn=nrm(NL['azuma'][Ta[tf]].mean(1)); sd=nrm(np.cross(nn,dr)); V=[];I=[]; wd=np.broadcast_to(wd,(len(q),))[:,None]
        for a in(-.5,0,.5): p=q+sd*a*wd; c_,_,f_=trimesh.proximity.closest_point(ms,p); w=np.nan_to_num(trimesh.triangles.points_to_barycentric(PL['azuma'][Ta[f_]],c_),nan=.33); V.append((f_,w,off+(puff if a==0 else 0)))
        pk={};nk={}
        for k in names: pk[k]=np.stack([(PL[k][Ta[f_]]*w[:,:,None]).sum(1)+nrm((NL[k][Ta[f_]]*w[:,:,None]).sum(1))*o for f_,w,o in V],1); nk[k]=np.stack([nrm((NL[k][Ta[f_]]*w[:,:,None]).sum(1)) for f_,w,o in V],1)
        for k in names: # くぼみは、まっすぐ渡す
            z=pk[k]
            if hair and not H.WHO[k].get('long'): pk[k]=z*.02+np.array([0,1.62,0]); continue
            for _ in range(10): m_=z.copy(); m_[1:-1]=(z[:-2]+z[2:])/2; nn_=nk[k]; g=((m_-z)*nn_).sum(2,keepdims=True); z=z+nn_*np.maximum(0,g)
            pk[k]=z
        f_,w,_=V[1]; wt=(np.c_[A.W,np.zeros((len(A.W),4))][Ta[f_]]*w[:,:,None]).sum(1); wt[:,IX_['Head']]=np.maximum(wt[:,IX_['Head']],0); wt=one(len(q),IX_['Head']); wt=np.repeat(wt,3,0); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; uvs=np.stack([.5+0*l,l],1); m=len(q); Tq=[]
        for i in range(m-1):
            for j in range(2): a,b=i*3+j,i*3+j+1; Tq+=[[a,b,b+3],[a,b+3,a+3]]
        Tq=np.array(Tq); P0=pk['azuma'].reshape(-1,3); nf=np.cross(P0[Tq[:,1]]-P0[Tq[:,0]],P0[Tq[:,2]]-P0[Tq[:,0]]); 
        if (nf*nk['azuma'].reshape(-1,3)[Tq[:,0]]).sum()<0: Tq=Tq[:,::-1]
        if hair: uvp=np.stack([HRB[0]+(HRB[2]-HRB[0])*(.04+.92*np.repeat(l/l[-1],3)),HRB[1]+(HRB[3]-HRB[1])*(.3+hair+.10*np.tile([-1.,0,1.],m))],1); add({k:pk[k].reshape(-1,3) for k in names},{k:nk[k].reshape(-1,3) for k in names},uvp,wt,Tq,5); return q
        x=np.tile([0.,.5,1.],m); uvp=np.stack([STR[0]+(STR[2]-STR[0])*x,STR[1]+(STR[3]-STR[1])*np.repeat((l/.30)%1.,3)],1); add({k:pk[k].reshape(-1,3) for k in names},{k:nk[k].reshape(-1,3) for k in names},uvp,wt,Tq,4); return q
    IX_=R.IX; STR=(.128,.246,.148,.352); lines=[]
    for g in(1,-1):
        lines.append(strap([[g*.080,1.662,.052],[g*.077,1.630,.050],[g*.072,1.592,.055],[g*.064,1.560,.062],[g*.050,1.533,.080],[g*.034,1.516,.096]],.015,9)); lines.append(strap([[g*.066,1.585,-.056],[g*.070,1.566,-.030],[g*.070,1.556,.005],[g*.066,1.556,.042],[g*.062,1.560,.066]],.013,6))
    lines.append(strap([[.036,1.518,.094],[.020,1.509,.106],[0,1.505,.111],[-.020,1.509,.106],[-.036,1.518,.094]],.022,7,.0016,.0030))
    # ---- リンと隊員 3 の髪（ほかの人は、頭の中へ小さくしまう）：こめかみの横に下りる束と、うしろでまとめた髪
    tp=lambda n,w:w*(1-np.linspace(0,1,n)**1.5)+.0008
    for g in(1,-1): strap([[g*.0765,1.680,.0625],[g*.0745,1.652,.0665],[g*.072,1.626,.0690],[g*.068,1.600,.0690],[g*.061,1.576,.0700],[g*.054,1.557,.0735]],tp(8,.0225),8,.0018,.0040,.10); strap([[g*.0735,1.676,.0745],[g*.0710,1.654,.0800],[g*.0680,1.636,.0815]],tp(4,.0100),4,.0016,.0026,.34)
    a=np.linspace(0,2*np.pi,11); b=np.linspace(0,np.pi,7); uu,vv_=np.meshgrid(a,b); sx=np.sin(vv_)*np.cos(uu); sy=np.cos(vv_); sz=np.sin(vv_)*np.sin(uu); tw=1+.07*np.cos(uu*2+vv_*5); Pb=np.stack([sy*.037,sx*.024*tw,sz*.026*tw],2).reshape(-1,3); Nb=nrm(np.stack([sy/.034,sx/.021,sz/.023],2).reshape(-1,3)); Fb=[]
    for i in range(6):
        for j in range(10): p=i*11+j; Fb+=[[p,p+1,p+12],[p,p+12,p+11]]
    Fb=np.array(Fb); nf=np.cross(Pb[Fb[:,1]]-Pb[Fb[:,0]],Pb[Fb[:,2]]-Pb[Fb[:,0]]); Fb=Fb[np.linalg.norm(nf,axis=1)>1e-9]; nf=np.cross(Pb[Fb[:,1]]-Pb[Fb[:,0]],Pb[Fb[:,2]]-Pb[Fb[:,0]]); Fb=np.where(((nf*Nb[Fb].mean(1)).sum(1)<0)[:,None],Fb[:,::-1],Fb); ct=np.array([0,1.560,-.068]); add({k:(ct+Pb if H.WHO[k].get('long') else np.array([0,1.62,0])+Pb*.02) for k in names},{k:Nb.copy() for k in names},np.stack([HRB[0]+(HRB[2]-HRB[0])*(uu/(2*np.pi)).ravel(),HRB[1]+(HRB[3]-HRB[1])*(vv_/np.pi).ravel()],1),one(len(Pb),R.IX['Head']),Fb,5)
    M={k:np.concatenate(parts[k]) for k in('uv','W','T','kd','sv')}; M['P']=np.stack([np.concatenate(parts['P'][k]) for k in names]); M['N']=np.stack([nrm(np.concatenate(parts['N'][k])) for k in names]); print('合計 面',len(M['T']),'点',len(M['uv']),round(time.time()-t0,1),flush=True)
    eyc=np.stack([np.stack([PE[k].ey['l'],PE[k].ey['r']]) for k in names]); np.savez(O+'kao.npz',names=np.array(names),eye=eyc,er=np.array([PE[k].er for k in names]),lid=mxa,jaw=jc,**M)
    # ---- まわりの物でできる陰（東の頭で 1 回だけ計算）
    G_=pickle.load(open(O+'head.pkl','rb')); oc=[q for q in G_]+[dict(P=np.load(O+'p_jacket.npz')['P'],F=np.load(O+'h_jacket.npz')['F']),dict(P=PL['azuma'],F=np.concatenate([F[se['main']],F[se['neck']]]))]; om=LW.tmesh(oc); Is={}
    for bx,b in(('main',se['main']),('neck',se['neck'])): I=FC.island(A.P,b,bx); s_=np.unique(X.tri(I['Fh'])); ao=np.ones(len(I['Ph'])); ao[s_]=1-LW.occl(om,I['Ph'][s_]+I['Nh'][s_]*.0012,I['Nh'][s_],40,.11); I['ao']=I['full'](I['it'](ao)); dd=cKDTree(np.concatenate([resample(l,np.zeros_like(l),200,False)[0] for l in lines])).query(I['p'])[0]; I['st']=I['full'](np.exp(-np.clip(dd-.0070,0,1)/.0040)); Is[bx]=I
    print('陰',round(time.time()-t0,1),flush=True)
    # ---- 絵を焼く
    Tr=M['T']; tri,bc=raster(M['uv'][Tr].astype(np.float32),T,T); ii=np.nonzero(tri>=0)[0]; tt=tri[ii]; b=np.c_[1-bc[ii].sum(1),bc[ii]].astype(float); V=Tr[tt]; it=lambda a:(a[V]*b[:,:,None]).sum(1); kd=M['kd'][V[:,0]]; S_=it(M['sv'])
    for z,k in enumerate(names):
        d_=D[k]; c=H.WHO[k]; P,N=M['P'][z],M['N'][z]; Nl=nrm(it(N)); Nh=Nl.copy(); col=np.full((len(ii),3),.02); ro=np.full(len(ii),.6); ao=np.ones(len(ii)); hc=lin(np.array(c.get('hair',(30,25,22)))/255.)
        for g,bx,p_ in((0,'main','m'),(1,'neck','n')):
            m=np.nonzero(kd==g)[0]; bb=FC.BX[bx]; x=(S_[m]-[bb[0],bb[2]])/[bb[1]-bb[0],bb[3]-bb[2]]; I=Is[bx]; sm=lambda im:samp(im if im.ndim==3 else im[...,None],x[:,0],x[:,1]); mk_=np.maximum(sm(d_[p_+'m'].astype(float)),1e-3); col[m]=sm(d_[p_+'c'].astype(float)); ro[m]=sm(d_[p_+'r'].astype(float))[:,0]; nh=sm(d_[p_+'n'].astype(float))/mk_; Nh[m]=np.where(mk_>.6,nrm(nh),Nl[m]); a=np.clip(sm(I['ao'])[:,0]/mk_[:,0],.30 if g else .12,1); st=sm(I['st'])[:,0]; a=a*(1-.55*st); ao[m]=np.maximum(a,.42) if g else a; col[m]=col[m]*np.clip(a,.05,1)[:,None]**(np.array([.55,.85,.95])*(.30 if g else .75))
            if g==0: ld=cKDTree(np.concatenate([PL[k][lp]*(1-t_)+PL[k][np.roll(lp,-1)]*t_ for t_ in(0,.33,.66)])).query(it(P)[m])[0]; lf=np.exp(-(ld/.0020)**2); ao[m]*=1-.75*lf; ro[m]+=(.85-ro[m])*lf; col[m]*=(1-.55*lf)[:,None]
        e_=eyeimg(256,{'brown':(84,50,30),'brownlight':(112,78,48)}.get(c['eye'],(84,50,30))); m=np.nonzero(kd==3)[0]; q=np.stack([ii[m]%T,ii[m]//T],1); w_=(np.stack([(q[:,0]+.5)/T,(q[:,1]+.5)/T],1)-[EYE[0],EYE[1]])/EYE[2]*.5+.5; col[m]=samp(e_[::-1],np.clip(w_[:,0],0,1),np.clip(w_[:,1],0,1)); ro[m]=.20; ao[m]=.60
        w_=it(np.c_[M['uv'],0*M['uv'][:,:1]])[:,:2]; m=np.nonzero(kd==6)[0]; s=(w_[m,0]-.20)/.07; l=(w_[m,1]-.255)/.04; gm=np.clip((l-.68-.10*np.abs(np.sin(s*np.pi*8)))*14,0,1)[:,None]; col[m]=(lin(np.array([190,180,160])/255.)*(.40+.50*np.clip(np.abs(np.sin(s*np.pi*8))*3,0,1)*np.clip(l*6,0,1))[:,None])*(1-gm)+np.array([.16,.045,.040])*gm; ro[m]=.35; ao[m]=.45; m=np.nonzero(kd==7)[0]; l=np.clip((w_[m,1]-.255)/.04,0,1)[:,None]; col[m]=np.array([.010,.003,.003])*(1-l)+np.array([.085,.022,.020])*l*l; ro[m]=.55; ao[m]=.15+.3*l[:,0]*l[:,0]; m=np.nonzero(kd==4)[0]; s=(w_[m,0]-STR[0])/(STR[2]-STR[0]); l=(w_[m,1]-STR[1])/(STR[3]-STR[1])*.30; rb=np.abs(np.sin(l*np.pi/.0032)); ed=np.exp(-((np.minimum(s,1-s))/.07)**2); col[m]=lin(np.array([62,58,48])/255.)*(1+.25*(rb-.5)-.45*ed)[:,None]; ro[m]=.86
        m=np.nonzero(kd==5)[0]; s=(w_[m,0]-HRB[0])/(HRB[2]-HRB[0]); l=(w_[m,1]-HRB[1])/(HRB[3]-HRB[1]); hs=lambda d:(lambda q:.62*(fbm(np.stack([q,s*2.2,0*s],1),1.,3,31)-.5)+.38*(fbm(np.stack([q*2.7,s*3.1,0*s+7],1),1.,2,33)-.5))(l*46+s*9+d); f=hs(0); df=(hs(.2)-f)/.2; col[m]=lin(np.array(c.get('hair',(30,25,22)))/255.+np.array([24,17,12])/255.)*np.clip(.72+3.4*f,.18,2.4)[:,None]; ro[m]=.60; ao[m]=.85
        nn=enc(P,N,M['uv'],Tr,tt,Nl,Nh); m=np.nonzero(kd==5)[0]; nn[m]=nrm(np.stack([0*f,np.clip(-1.5*df,-.8,.8),1+0*f],1))
        C3=np.zeros((T*T,3),np.float32); N3=C3.copy(); M3=C3.copy(); C3[ii]=srgb(np.clip(col,0,1)); N3[ii]=nn*.5+.5; M3[ii]=np.stack([ao,np.clip(ro,0,1),0*ro],1); m8=np.zeros(T*T,np.uint8); m8[ii]=1
        for a in(C3,N3,M3): q=m8.copy(); _L.dilate(T,T,3,fp(a),fp(q),10)
        t3=np.array(c['tone'])/255.*.8; C3[C3.sum(1)==0]=t3; N3[N3.sum(1)==0]=[.5,.5,1]; M3[M3.sum(1)==0]=[1,.6,0]
        for a,q in((C3,'c'),(N3,'n'),(M3,'m')): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8).reshape(T,T,3)).save(O+f'kao_{k}_{q}.png')
    print('絵',round(time.time()-t0,1),flush=True)
if __name__=='__main__': build(sys.argv[1:] or NM)

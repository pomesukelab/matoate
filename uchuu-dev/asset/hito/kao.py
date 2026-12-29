# 顔の軽い形と絵。全員が同じ面の並びを使う（人ごとに変わるのは、点の場所と絵だけ）。先に python3 face.py 名前…
# 鼻から首までは布のマスク（men.py）で覆う。本人の希望「顔はある程度覆ってください 人すぎても嫌なので」（12/29）。素顔に戻さない
# python3 kao.py → kao.npz（形）、kao_名前_c/n/m.png（1024）。先に face.py と men.py
import sys,os,time,pickle,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hito as H, rig as R, body as B, mesh as X, low as LW, face as FC, lid as LD, men as ME, trimesh, ctypes as C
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
PXR=[232.,560.] # 顔の絵のうち、見える所（たて）
def lay_main(uv): b=FC.BX['main']; px=(uv[:,0]-b[0])*FC.NT; py=((1-uv[:,1])-(1-b[3]))*FC.NT; h=np.clip((712-py)/714.,-1,1); return np.stack([.5+.4925*np.sign(h)*_g(np.abs(h)),1-.004-(px-PXR[0])/(PXR[1]-PXR[0])*.526],1)
MSK=(.006,.006,.994,.338); LNS=(.40,.352,.70,.452); FRM=(.72,.352,.76,.452) # マスク、めがね、めがねのふち
MR=[0,3,10,18,27,37,47,57,68,80] # マスクの粗い形に使う行
EYE=(.0625,.402,.050); HRB=(.130,.352,.300,.452) # 目の円（中心、半径）、髪の束の四角
def rim_hide(P): # ヘルメットと耳当てで見えない所
    th=np.arctan2(P[:,0],P[:,2]-LD.C[2]); up=P[:,1]>LD.rim(th)+.010; cup=(np.abs(P[:,2]+.004)<.0285)&(np.abs(P[:,1]-1.601)<.037)&(np.abs(P[:,0])>.055); return up,cup
def enc(P,N,uv,Tr,tt,Nl,Nh): # 向きの絵：three.js の計算（perturbNormal2Arb）と同じ枠で書く
    p0,p1,p2=(P[Tr[:,i]] for i in range(3)); u0,u1,u2=(uv[Tr[:,i]] for i in range(3)); e1,e2=(p1-p0)[tt],(p2-p0)[tt]; d1,d2=(u1-u0)[tt],(u2-u0)[tt]; a=np.cross(e2,Nl); b=np.cross(Nl,e1); Tt=a*d1[:,:1]+b*d2[:,:1]; Bt=a*d1[:,1:]+b*d2[:,1:]; L=np.sqrt(np.maximum((Tt**2).sum(1),(Bt**2).sum(1)))[:,None]; L=np.maximum(L,1e-20); Tt/=L; Bt/=L; z=(Nh*Nl).sum(1); r=Nh-Nl*z[:,None]; g11,g22,g12=(Tt**2).sum(1),(Bt**2).sum(1),(Tt*Bt).sum(1); r1,r2=(r*Tt).sum(1),(r*Bt).sum(1); de=np.maximum(1e-4,g11*g22-g12**2); return nrm(np.clip(np.stack([(r1*g22-r2*g12)/de,(r2*g11-r1*g12)/de,np.maximum(z,.15)],1),-3,3))
def eyeimg(S,c,sd=0): # 目の玉の前（θ が 72 度まで）。まん中がひとみ
    y,x=np.mgrid[0:S,0:S]; x=(x+.5)/S*2-1; y=(y+.5)/S*2-1; r=np.hypot(x,y); a=np.arctan2(y,x); th=r*72; P=np.stack([x.ravel()*3,y.ravel()*3,0*x.ravel()+sd],1); n=(fbm(P,4,3,3)-.5).reshape(S,S); col=np.tile(lin(np.array([176,164,154])/255.),(S,S,1))*(1+.10*n)[...,None]; ed=np.clip((th-19)/34,0,1); col=col*(1-ed[...,None]*np.array([.30,.55,.60])); v=np.clip(1-np.abs((fbm(P,9,3,8)-.5).reshape(S,S))*26,0,1)*np.clip((th-26)/18,0,1); col=col*(1-v[...,None]*np.array([.05,.30,.30]))
    ir=20.; q=np.stack([np.cos(a).ravel()*6,np.sin(a).ravel()*6,r.ravel()*2.2],1); f=(fbm(q,2.6,4,5)-.5).reshape(S,S); t=np.clip(th/ir,0,1); i0=lin(np.array(c)/255.); ic=i0*(.45+.9*np.exp(-((t-.55)/.20)**2)+.8*f)[...,None]; ic=ic*(1-.80*np.clip((t-.76)/.22,0,1))[...,None]; pu=np.clip((th-8.2)/1.6,0,1)[...,None]; ic=np.clip(ic,0,1)*pu+.003*(1-pu); m=np.clip((ir+1.-th)/2.2,0,1)[...,None]; col=col*(1-m)+ic*m
    sh=np.clip((y*72-1)/16,0,1); col=col*(1-.72*sh)[...,None]; col=col*(1-.62*np.clip((-y*72-13)/12,0,1))[...,None]; return np.clip(col,0,1) # 上は、まぶたの影。下のふちも暗く
def build(names):
    t0=time.time(); PE={k:FC.Person(k) for k in names}; D={k:np.load(O+f'face_{k}.npz') for k in names}; A=PE['azuma']; print('形',round(time.time()-t0,1),flush=True)
    F,FU=H.FV,H.FU; se=A.sel; cen=A.P[F]
    MEN={k:np.load(O+f'men_{k}.npz') for k in names}; ey_={k:(PE[k].ey['l'][1]+PE[k].ey['r'][1])/2 for k in names}
    up,cup=rim_hide(A.P); hv=up[F].all(1)|cup[F].all(1); over=np.max([(lambda q:q[:,1]-ME.top(ME.angle(q),ey_[k]))(PE[k].P) for k in names],0); vm=se['main']&~hv&(over[F].max(1)>-.0085); vn=np.zeros(len(F),bool)
    # 点：（形の点, 絵の点）の組。顔と首をまとめる。まぶたの厚み（くぼみの 1 周目）も入れる
    rimv=np.intersect1d(np.unique(F[se['sock']]),np.unique(F[se['main']])); ring=se['sock']&(np.isin(F,rimv).sum(1)>=2); fs=np.r_[np.nonzero(vm)[0],np.nonzero(vn)[0]]; Tv=X.tri(F[fs]); Tu=X.tri(FU[fs]); kind=np.tile(np.r_[np.zeros(vm.sum(),int),np.ones(vn.sum(),int)],2); K_=np.stack([Tv,Tu],2).reshape(-1,2); uq,inv=np.unique(K_,axis=0,return_inverse=True); Tr=inv.reshape(-1,3); vi,ui=uq[:,0],uq[:,1]; isn=np.zeros(len(uq),int); isn[Tr.reshape(-1)]=np.repeat(kind,3)
    # なめらかにしたあとの点の場所（人ごと）
    def limit(P): 
        q=P.copy(); f=np.concatenate([F[se['main']],F[se['neck']],F[se['sock']]]); vv,Fh=X.used(f); _,S1=X.cc(Fh,len(vv)); q[vv]=(S1@P[vv])[:len(vv)]; return q
    PL={k:limit(PE[k].P) for k in names}; NL={}
    fm_=F[se['main']]; uv0=np.zeros(len(A.P)); uv0[fm_.reshape(-1)]=H.UV[FU[se['main']].reshape(-1)][:,0]; q_=np.unique(FU[fs]); px_=(H.UV[q_][:,0]-FC.BX['main'][0])*FC.NT; PXR[0],PXR[1]=px_.min()-3,px_.max()+3; print('見える所',len(fs),'面　絵のたて',np.round(PXR))
    for k in names: f=np.concatenate([F[se['main']],F[se['neck']]]); NL[k]=X.vnorm(PL[k],f)
    sv=H.UV[ui]; at=np.concatenate([PL[k][vi]-PL['azuma'][vi] for k in names if k!='azuma']+[NL['azuma'][vi]*.0035,sv*.010],1);  lock=np.isin(vi,rimv).astype(np.uint8); y=PL['azuma'][vi]
    lo,e=LW.simp(y,Tr,int(os.environ.get('NT','1150')),.004,at,np.ones(at.shape[1]),lock); print('顔の面',len(Tr),'→',len(lo),'誤差 %.2fmm'%(e*1000),round(time.time()-t0,1),flush=True)
    u,t=np.unique(lo,return_inverse=True); t=t.reshape(-1,3); L=dict(v=vi[u],isn=isn[u],sv=sv[u],T=t); uv=lay_main(L['sv'])
    # ---- まばたき：閉じた形との差から、まぶたの骨の重さを決める
    def clos(k): p=PE[k]; return limit(p.place(p.ex(p.ex(p.v,'eye-left-closure',1.),'eye-right-closure',1.)))
    PCz=clos('azuma'); ang=lambda P,ey:np.arctan2(P[:,1]-ey[1],P[:,2]-ey[2]); wl=np.zeros(len(A.P)); mxa=0
    for q,sg in(('l',1),('r',-1)): e_=A.ey[q]; m=(np.sign(A.P[:,0])==sg)&(np.linalg.norm(PL['azuma']-e_,axis=1)<A.er*2.2); d=ang(PL['azuma'],e_)-ang(PCz,e_); d=np.where(m,d,0); mx=np.percentile(d[rimv][d[rimv]>.05],80) if (d[rimv]>.05).any() else .6; mxa=max(mxa,mx); wl=np.maximum(wl,np.clip(d/mx,0,1.15)*m)
    wl[wl<.04]=0; print('まぶたの回る角度',round(np.degrees(mxa),1),'まぶたの点',int((wl>.5).sum()))
    # ---- あごの骨（話すとき）
    jc=np.array([0,1.5831,.0468]); ja=np.radians(11.13); PJ=limit(A.place(A.ex(A.v,'mouth-open',1.)))-PL['azuma']; r0=PL['azuma']-jc; fr=np.stack([0*r0[:,0],r0[:,1]*np.cos(ja)-r0[:,2]*np.sin(ja),r0[:,1]*np.sin(ja)+r0[:,2]*np.cos(ja)],1)-r0; wj=np.clip((PJ*fr).sum(1)/np.maximum(1e-9,(fr**2).sum(1)),0,1); wj[wj<.04]=0
    W0=np.zeros((len(A.W),69)); W0[:,R.IX['Head']]=1-wl; W0[:,66]=wl # 見える肌は、頭といっしょに動く（首を曲げても、マスクとずれない）
    def under(k): p=PL[k][L['v']]; d=ME.top(ME.angle(p),ey_[k])-p[:,1]; return p-NL[k][L['v']]*(.0036*np.clip((d-.0002)/.0030,0,1))[:,None]*(L['isn']==0)[:,None]
    parts=dict(P={k:[under(k)] for k in names},N={k:[NL[k][L['v']]] for k in names},uv=[uv],W=[W0[L['v']]],T=[L['T']],kd=[L['isn'].copy()],sv=[L['sv']]); n=len(uv)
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
    # ---- 布のマスク：細かい布（men.py）から行と列を抜き出した粗い形。いちばん上に、肌へ折りこむ 1 行を足す。絵の切れ目は頭のうしろ
    mc=(np.arange(25)*8+ME.NU//2)%ME.NU; mu=np.repeat(np.arange(25)[None]/24.,len(MR)+1,0); mr=np.r_[0,MR]; mv=np.repeat((mr/ME.NV)[:,None],25,1); mv[0]=-.004; mp,mn={},{}
    for k in names: p,nn=MEN[k]['P'].astype(float),MEN[k]['N'].astype(float); p=p[mr][:,mc].copy(); q=nn[mr][:,mc].copy(); p[0]-=q[0]*.0045+np.array([0,.0006,0]); mp[k]=p.reshape(-1,3); mn[k]=nrm(q.reshape(-1,3))
    T_=np.array([[[a*25+b,(a+1)*25+b,(a+1)*25+b+1],[a*25+b,(a+1)*25+b+1,a*25+b+1]] for a in range(len(MR)) for b in range(24)]).reshape(-1,3); P0=mp['azuma']; nf=np.cross(P0[T_[:,1]]-P0[T_[:,0]],P0[T_[:,2]]-P0[T_[:,0]]); T_=T_ if (nf*mn['azuma'][T_[:,0]]).sum()>0 else T_[:,::-1]
    sk_=np.unique(F[se['main']|se['neck']]); hp=MEN['azuma']['P'].astype(float)[::4,::4]; d_,i_=cKDTree(PL['azuma'][sk_]).query(hp.reshape(-1,3),k=14); g=np.exp(-(d_/.010)**2)+1e-9; g/=g.sum(1,keepdims=True); wb=(A.W[sk_][i_]*g[...,None]).sum(1); wq=(wj[sk_][i_]*g).sum(1).reshape(hp.shape[:2])
    for _ in range(12): a=np.pad(wq,((1,1),(0,0)),'edge'); wq=.4*wq+.15*(a[:-2]+a[2:]+np.roll(wq,1,1)+np.roll(wq,-1,1))
    wq*=np.clip((np.arange(hp.shape[0])/(hp.shape[0]-1)-.10)/.25,0,1)[:,None]; hh=np.clip((hp[...,1].reshape(-1,1)-1.515)/.035,0,1); hh=hh*hh*(3-2*hh); wb*=1-hh; wb[:,R.IX['Head']]+=hh[:,0]; wb=np.c_[wb,np.zeros((len(wb),4))]*(1-wq.reshape(-1,1)); wb[:,65]=wq.reshape(-1); wb=wb.reshape(hp.shape[:2]+(69,)); ri=np.clip(np.round(mr/4.).astype(int),0,hp.shape[0]-1); wmk=wb[ri][:,(mc//4)].reshape(-1,69)
    suv=np.stack([mu.ravel(),mv.ravel()],1); add(mp,mn,np.stack([MSK[0]+(MSK[2]-MSK[0])*suv[:,0],MSK[3]-(MSK[3]-MSK[1])*(suv[:,1]+.004)/1.004],1),wmk,T_,8); parts['sv'][-1]=suv; print('マスクの面',len(T_))
    BC=np.array([[i,j,6-i-j] for i in range(7) for j in range(7-i)])/6.
    def press(p,Tq,S,gap,where,ok,reach=.008,cap=.010,rounds=8,lat=.0006):
        p=p.copy(); p0=p.copy(); left=0
        for it in range(rounds):
            q=np.einsum('bi,tix->tbx',BC,p[Tq]); sh=q.shape; q=q.reshape(-1,3); w=where(q); 
            if not w.any(): break
            i=np.nonzero(w)[0]; c,_,f=trimesh.proximity.closest_point(S,q[i]); n=S.face_normals[f]; h=((q[i]-c)*n).sum(1); t=np.linalg.norm(q[i]-c-n*h[:,None],axis=1); b=(h>-gap)&(h<reach)&(t<lat); left=int(b.sum())
            if not left: break
            ti,bi=np.divmod(i[b],sh[1]); need=(h[b]+gap*1.25); mv=np.zeros((len(p),)); dr=np.zeros((len(p),3)); 
            for c3 in range(3): v=Tq[ti,c3]; o=ok[v]; wt=BC[bi,c3]; den=np.maximum((BC[bi]**2*ok[Tq[ti]]).sum(1),.08); a=need*wt/den*o; np.maximum.at(mv,v,a); np.add.at(dr,v,n[b]*a[:,None])
            p-=nrm(dr)*mv[:,None]; d=p-p0; l=np.linalg.norm(d,axis=1); p=p0+d*np.minimum(1,cap/np.maximum(l,1e-9))[:,None]
        return p,left
    ML={k:trimesh.Trimesh(MEN[k]['P'].astype(float)[::2,::2].reshape(-1,3),X.tri(ME.grid(ME.NU//2,ME.NV//2)),process=False) for k in names}
    MC={k:trimesh.Trimesh(mp[k],T_,process=False) for k in names} # ゲームで描く粗い形
    def outside(k,p,o): # マスクより外へ出す（ひもは、マスクの上を通る。細かい布と、ゲームで描く粗い布の、両方の外）
        for S in(ML[k],MC[k]): c,_,f_=trimesh.proximity.closest_point(S,p); w=np.nan_to_num(trimesh.triangles.points_to_barycentric(S.triangles[f_],c),nan=.33); nn=nrm((S.vertex_normals[S.faces[f_]]*w[:,:,None]).sum(1)); h=((p-c)*nn).sum(1); t=np.linalg.norm(p-c-nn*h[:,None],axis=1); p=p+nn*(np.maximum(0,o-h)*np.exp(-(t/.004)**2))[:,None]
        return p
    for k in names: # 肌の大きな面が、布の上のふちの下で突き出ないように
        p=parts['P'][k][0]; d=ME.top(ME.angle(p),ey_[k])-p[:,1]; p,lf=press(p,L['T'],MC[k],.0006,lambda q:(lambda e:(e>.0003)&(e<.030))(ME.top(ME.angle(q),ey_[k])-q[:,1]),(L['isn']==0)&(d>-.0002)); parts['P'][k][0]=p
        if lf: print(k,'肌がのぞく所',lf)
    # ---- 色の濃いめがね（かける人だけ。ほかの人は、頭の中へ小さくしまう）
    a=np.linspace(-1,1,13); yt_=np.interp(np.abs(a),[0,.3,.7,1],[.0165,.0190,.0175,.0105]); yb_=np.interp(np.abs(a),[0,.09,.22,.45,.75,1],[.0010,-.0035,-.0165,-.0205,-.0165,-.0060]); ph=np.radians(64)*a; lens,lnn,arm_,arn={},{},{},{}
    for k in names:
        q=PL[k][sk_]; f_=lambda h:q[(np.abs(q[:,1]-ey_[k]-h)<.005)&(np.abs(q[:,0])<.012),2].max(); z1=max(f_(.016),f_(.004)+.003)+.0085; Rr=.079; row=lambda y,o,t:np.stack([(Rr+o)*np.sin(ph)*.93,ey_[k]+y,z1-Rr+(Rr+o)*np.cos(ph)+t],1); n_=np.stack([np.sin(ph)/.93,0*ph+.10,np.cos(ph)],1)
        V=np.concatenate([row(yt_-.0004,-.0030,.0018),row(yt_,0,.0018),row(yt_-.0040,.0004,.0014),row((yt_+yb_)/2,.0012,.0),row(yb_,0,-.0016),row(yb_+.0004,-.0030,-.0016)]); N_=np.concatenate([nrm(n_*.2+[0,1,0]),nrm(n_+[0,.5,0]),nrm(n_),nrm(n_),nrm(n_-[0,.25,0]),nrm(n_*.2-[0,1,0])]); lens[k],lnn[k]=V,N_
        L_=[];Ln=[]
        for g in(1,-1):
            p0=V[13+(12 if g>0 else 0)]; p1=np.array([g*.0835,ey_[k]+.004,.030]); d=p1-p0; o=np.array([g,0,.35])
            for t in(0.,.5,1.): c=p0+d*t+np.array([g*.0035*np.sin(t*np.pi),-.0045,0]); L_+=[c+[0,.0032,0],c-[0,.0032,0]]; Ln+=[nrm(o),nrm(o)]
        arm_[k],arn[k]=np.array(L_),np.array(Ln)
        if not H.WHO[k].get('gl'): z=np.array([0,1.62,0]); lens[k]=z+(V-V.mean(0))*.02; arm_[k]=z+(arm_[k]-V.mean(0))*.02
    tq=np.array([[[r_*13+i,(r_+1)*13+i,(r_+1)*13+i+1],[r_*13+i,(r_+1)*13+i+1,r_*13+i+1]] for r_ in range(5) for i in range(12)]).reshape(-1,3); gk=[k for k in names if H.WHO[k].get('gl')][0]; P0=lens[gk]; nf=np.cross(P0[tq[:,1]]-P0[tq[:,0]],P0[tq[:,2]]-P0[tq[:,0]]); tq=tq if (nf*lnn[gk][tq[:,0]]).sum()>0 else tq[:,::-1]
    hw=one(78,R.IX['Head']); vv_=np.repeat([0.,.06,.2,.6,.94,1.],13); add(lens,lnn,np.stack([LNS[0]+(LNS[2]-LNS[0])*np.tile((a+1)/2,6),LNS[3]-(LNS[3]-LNS[1])*vv_],1),hw,tq,9)
    ta=[]; 
    for g in range(2):
        for i in range(2): o=g*6+i*2; ta+=[[o,o+1,o+3],[o,o+3,o+2]]
    ta=np.array(ta); P0=arm_[gk]; nf=np.cross(P0[ta[:,1]]-P0[ta[:,0]],P0[ta[:,2]]-P0[ta[:,0]]); ta=np.where(((nf*arn[gk][ta[:,0]]).sum(1)<0)[:,None],ta[:,::-1],ta); add(arm_,arn,np.stack([FRM[0]+(FRM[2]-FRM[0])*np.tile(np.repeat([.1,.5,.9],2),2),FRM[1]+(FRM[3]-FRM[1])*np.tile([.9,.1],6)],1),one(12,R.IX['Head']),ta,10)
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
            z=outside(k,z.reshape(-1,3),off+.0006).reshape(z.shape); z[:,1]+=nk[k][:,1]*puff
            for _ in range(10): m_=z.copy(); m_[1:-1]=(z[:-2]+z[2:])/2; nn_=nk[k]; g=((m_-z)*nn_).sum(2,keepdims=True); z=z+nn_*np.maximum(0,g)
            pk[k]=outside(k,z.reshape(-1,3),off).reshape(z.shape)
        f_,w,_=V[1]; wt=(np.c_[A.W,np.zeros((len(A.W),4))][Ta[f_]]*w[:,:,None]).sum(1); wt[:,IX_['Head']]=np.maximum(wt[:,IX_['Head']],0); wt=one(len(q),IX_['Head']); wt=np.repeat(wt,3,0); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; uvs=np.stack([.5+0*l,l],1); m=len(q); Tq=[]
        for i in range(m-1):
            for j in range(2): a,b=i*3+j,i*3+j+1; Tq+=[[a,b,b+3],[a,b+3,a+3]]
        Tq=np.array(Tq); P0=pk['azuma'].reshape(-1,3); nf=np.cross(P0[Tq[:,1]]-P0[Tq[:,0]],P0[Tq[:,2]]-P0[Tq[:,0]]); 
        if (nf*nk['azuma'].reshape(-1,3)[Tq[:,0]]).sum()<0: Tq=Tq[:,::-1]
        if hair: uvp=np.stack([HRB[0]+(HRB[2]-HRB[0])*(.04+.92*np.repeat(l/l[-1],3)),HRB[1]+(HRB[3]-HRB[1])*(.3+hair+.10*np.tile([-1.,0,1.],m))],1); add({k:pk[k].reshape(-1,3) for k in names},{k:nk[k].reshape(-1,3) for k in names},uvp,wt,Tq,5); return q
        x=np.tile([0.,.5,1.],m); uvp=np.stack([STR[0]+(STR[2]-STR[0])*x,STR[1]+(STR[3]-STR[1])*np.repeat((l/.30)%1.,3)],1); add({k:pk[k].reshape(-1,3) for k in names},{k:nk[k].reshape(-1,3) for k in names},uvp,wt,Tq,4); return q
    IX_=R.IX; STR=(.330,.352,.352,.452); lines=[]
    for g in(1,-1):
        lines.append(strap([[g*.080,1.662,.052],[g*.077,1.630,.050],[g*.072,1.592,.055],[g*.064,1.560,.062],[g*.050,1.533,.080],[g*.034,1.516,.096]],.015,9)); lines.append(strap([[g*.066,1.585,-.056],[g*.070,1.566,-.030],[g*.070,1.556,.005],[g*.066,1.556,.042],[g*.062,1.560,.066]],.013,6))
    lines.append(strap([[x*.036,1.5065+.0115*x*x,.111-.017*x*x] for x in np.linspace(1,-1,9)],.020,11,.0020,.0022))
    sq=[i for i,q in enumerate(parts['kd']) if q[0]==4]; im=[i for i,q in enumerate(parts['kd']) if q[0]==8][0]; o0=np.r_[0,np.cumsum([len(q) for q in parts['kd']])]
    for k in names: # ひもの下の布は、ひもに押されてへこむ
        S=trimesh.Trimesh(np.concatenate([parts['P'][k][i] for i in sq]),np.concatenate([parts['T'][i]-o0[i]+sum(len(parts['kd'][j]) for j in sq[:a]) for a,i in enumerate(sq)]),process=False); parts['P'][k][im],lf=press(parts['P'][k][im],T_,S,.0008,lambda q:np.ones(len(q),bool),np.ones(len(mp[k]),bool),.006,.006,10)
        if lf: print(k,'布がひもに重なる所',lf)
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
    MA=MEN['azuma']['P'].astype(float); mg=ME.grid(ME.NU,ME.NV); G_=pickle.load(open(O+'head.pkl','rb')); oc=[q for q in G_]+[dict(P=np.load(O+'p_jacket.npz')['P'],F=np.load(O+'h_jacket.npz')['F']),dict(P=PL['azuma'],F=F[se['main']]),dict(P=MA.reshape(-1,3),F=mg)]; om=LW.tmesh(oc); lk=cKDTree(np.concatenate([resample(l,np.zeros_like(l),200,False)[0] for l in lines]))
    I=FC.island(A.P,se['main'],'main'); s_=np.unique(X.tri(I['Fh'])); s_=s_[I['Ph'][s_][:,1]>1.585]; ao=np.ones(len(I['Ph'])); ao[s_]=1-LW.occl(om,I['Ph'][s_]+I['Nh'][s_]*.0012,I['Nh'][s_],40,.11); I['ao']=I['full'](I['it'](ao)); I['st']=I['full'](np.exp(-np.clip(lk.query(I['p'])[0]-.0070,0,1)/.0040))
    q=MA[::2,::2].reshape(-1,3); qn=MEN['azuma']['N'].astype(float)[::2,::2].reshape(-1,3); mao=np.repeat(np.repeat((1-LW.occl(om,q+qn*.0014,qn,40,.10)).reshape(ME.NV//2+1,-1),2,0)[:ME.NV+1],2,1); mst=np.exp(-np.clip(lk.query(MA.reshape(-1,3))[0]-.0080,0,1)/.0045).reshape(MA.shape[:2])
    def msamp(a,u,v): # マスクの細かい網の値を、（まわり、たて）で読む。まわりは輪
        x=(u%1.)*ME.NU; y=np.clip(v,0,1)*ME.NV; x0=np.floor(x).astype(int); y0=np.minimum(np.floor(y).astype(int),ME.NV-1); fx=(x-x0); fy=(y-y0); x1=(x0+1)%ME.NU; x0%=ME.NU
        if a.ndim==3: fx,fy=fx[:,None],fy[:,None]
        return (a[y0,x0]*(1-fx)+a[y0,x1]*fx)*(1-fy)+(a[y0+1,x0]*(1-fx)+a[y0+1,x1]*fx)*fy
    print('陰',round(time.time()-t0,1),flush=True)
    # ---- 絵を焼く
    Tr=M['T']; tri,bc=raster(M['uv'][Tr].astype(np.float32),T,T); ii=np.nonzero(tri>=0)[0]; tt=tri[ii]; b=np.c_[1-bc[ii].sum(1),bc[ii]].astype(float); V=Tr[tt]; it=lambda a:(a[V]*b[:,:,None]).sum(1); kd=M['kd'][V[:,0]]; S_=it(M['sv']); w_=it(np.c_[M['uv'],0*M['uv'][:,:1]])[:,:2]; hx=lambda h:lin(np.array(h)/255.)
    for z,k in enumerate(names):
        d_=D[k]; c=H.WHO[k]; P,N=M['P'][z],M['N'][z]; Nl=nrm(it(N)); Nh=Nl.copy(); col=np.full((len(ii),3),.02); ro=np.full(len(ii),.6); ao=np.ones(len(ii)); hc=hx(c.get('hair',(30,25,22))); pp=it(P)
        # 肌（目のまわり）。マスクのふちのきわは暗く
        m=np.nonzero(kd==0)[0]; bb=FC.BX['main']; x=(S_[m]-[bb[0],bb[2]])/[bb[1]-bb[0],bb[3]-bb[2]]; sm=lambda im:samp(im if im.ndim==3 else im[...,None],x[:,0],x[:,1]); mk_=np.maximum(sm(d_['mm'].astype(float)),1e-3); col[m]=sm(d_['mc'].astype(float)); ro[m]=sm(d_['mr'].astype(float))[:,0]; nh=sm(d_['mn'].astype(float))/mk_; Nh[m]=np.where(mk_>.6,nrm(nh),Nl[m]); a=np.clip(sm(I['ao'])[:,0]/mk_[:,0],.12,1)*(1-.55*sm(I['st'])[:,0]); a*=1-.45*np.exp(-np.clip(pp[m][:,1]-ME.top(ME.angle(pp[m]),ey_[k])-.0010,0,1)/.0032); ao[m]=a; col[m]=col[m]*np.clip(a,.05,1)[:,None]**np.array([.52,.66,.70])
        # まぶたの厚み、目の玉
        e_=eyeimg(256,{'brown':(84,50,30),'brownlight':(112,78,48)}.get(c['eye'],(84,50,30))); m=np.nonzero(kd==3)[0]; q=np.stack([ii[m]%T,ii[m]//T],1); w3=(np.stack([(q[:,0]+.5)/T,(q[:,1]+.5)/T],1)-[EYE[0],EYE[1]])/EYE[2]*.5+.5; col[m]=samp(e_[::-1],np.clip(w3[:,0],0,1),np.clip(w3[:,1],0,1)); ro[m]=.20; ao[m]=.60
        # マスクの布：布の計算でできたしわを強めて写す。上のふちは折り返して 2 本縫い
        MP=MEN[k]['P'].astype(float); sh=MP.shape; sP=X.smooth(MP.reshape(-1,3),mg,10); hN=MEN[k]['N'].astype(float).reshape(-1,3); cav=((sP-MP.reshape(-1,3))*hN).sum(1); aN=X.vnorm(MP.reshape(-1,3)-hN*(cav*.9)[:,None],mg).reshape(sh); cav=cav.reshape(sh[:2]); m=np.nonzero(kd==8)[0]; u,v=S_[m][:,0]+.5,S_[m][:,1]; Nh[m]=nrm(msamp(aN,u,v)); cv=msamp(cav,u,v); a=np.clip(msamp(mao,u,v),.15,1)*(1-.40*msamp(mst,u,v)); q=pp[m]; n1=fbm(q,60,4,41)-.5; n2=fbm(q,420,2,43)-.5; ln=lambda x,w:np.exp(-((v-x)/w)**2); hem=.55*ln(.050,.0035)+.38*(ln(.040,.0028)+ln(.060,.0028))*(np.sin(u*2*np.pi*150)>-.2)+.6*ln(.002,.006)
        col[m]=hx(c.get('mk',(70,74,56)))*(1+.30*n1+.34*n2)[:,None]*np.clip(1-cv/.0011*.40,.55,1.25)[:,None]*(1-np.clip(hem,0,.8))[:,None]*np.clip(a,.1,1)[:,None]**.45; ro[m]=.92; ao[m]=np.clip(a*np.clip(1-cv/.0014*.5,.4,1),.15,1)
        # ひも、めがね、髪
        m=np.nonzero(kd==4)[0]; s=(w_[m,0]-STR[0])/(STR[2]-STR[0]); l=(w_[m,1]-STR[1])/(STR[3]-STR[1])*.30; rb=np.abs(np.sin(l*np.pi/.0032)); ed=np.exp(-((np.minimum(s,1-s))/.07)**2); col[m]=hx((62,58,48))*(1+.25*(rb-.5)-.45*ed)[:,None]; ro[m]=.86
        m=np.nonzero(kd==9)[0]; l=(w_[m,1]-LNS[1])/(LNS[3]-LNS[1]); col[m]=np.array([.011,.012,.014])*(1+.8*l)[:,None]; ro[m]=.11; ao[m]=.9; m=np.nonzero(kd==10)[0]; col[m]=hx((30,30,29)); ro[m]=.55; ao[m]=.8
        m=np.nonzero(kd==5)[0]; s=(w_[m,0]-HRB[0])/(HRB[2]-HRB[0]); l=(w_[m,1]-HRB[1])/(HRB[3]-HRB[1]); hs=lambda d:(lambda q:.62*(fbm(np.stack([q,s*2.2,0*s],1),1.,3,31)-.5)+.38*(fbm(np.stack([q*2.7,s*3.1,0*s+7],1),1.,2,33)-.5))(l*46+s*9+d); f=hs(0); df=(hs(.2)-f)/.2; col[m]=lin(np.array(c.get('hair',(30,25,22)))/255.+np.array([24,17,12])/255.)*np.clip(.72+3.4*f,.18,2.4)[:,None]; ro[m]=.60; ao[m]=.85
        nn=enc(P,N,M['uv'],Tr,tt,Nl,Nh); nn[m]=nrm(np.stack([0*f,np.clip(-1.5*df,-.8,.8),1+0*f],1))
        C3=np.zeros((T*T,3),np.float32); N3=C3.copy(); M3=C3.copy(); C3[ii]=srgb(np.clip(col,0,1)); N3[ii]=nn*.5+.5; M3[ii]=np.stack([ao,np.clip(ro,0,1),0*ro],1); m8=np.zeros(T*T,np.uint8); m8[ii]=1
        for a in(C3,N3,M3): q=m8.copy(); _L.dilate(T,T,3,fp(a),fp(q),10)
        t3=np.array(c['tone'])/255.*.8; C3[C3.sum(1)==0]=t3; N3[N3.sum(1)==0]=[.5,.5,1]; M3[M3.sum(1)==0]=[1,.6,0]
        for a,q in((C3,'c'),(N3,'n'),(M3,'m')): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8).reshape(T,T,3)).save(O+f'kao_{k}_{q}.png')
    print('絵',round(time.time()-t0,1),flush=True)
if __name__=='__main__': build(sys.argv[1:] or NM)

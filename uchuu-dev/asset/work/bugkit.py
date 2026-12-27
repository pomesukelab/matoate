# 虫の模型づくりの道具。体の部品を「輪を並べた面」（u=まわり、v=長さ）で作り、同じ (u,v) の升目へ質感を直接焼く。
# 面が式で決まっているので、距離別の粗い形は、升目を粗く取り直すだけで作れる（崩れない）。
# 座標：x=左+, y=上+, z=前+。大きさは、ゲームの元の虫と同じ（足もと y=0）
import math,json,os,time,struct,gzip,cv2
import numpy as np
from scipy.interpolate import PchipInterpolator,CubicSpline
from bake import fbm as _fbm,worley as _worley,ss,lin,srgb,unit,hemi,rays,cast,basis
TAU=2*math.pi
def A3(a): return np.ascontiguousarray(np.asarray(a,np.float32).reshape(-1,3))
def noise(P,f,o=4,seed=1): s=P.shape[:-1]; return _fbm(A3(P),f,o,seed).reshape(s)
def cells(P,f,seed=1): s=P.shape[:-1]; a,b=_worley(A3(P),f,seed); return a.reshape(s),b.reshape(s)
def mix(a,b,t): t=np.asarray(t)[...,None] if max(np.ndim(a),np.ndim(b))>np.ndim(t) or (np.ndim(t) and max(np.ndim(a),np.ndim(b))==1) else t; return a*(1-t)+np.asarray(b,np.float32)*t
def gs(x,w): return np.exp(-(x/w)**2)
def curve(keys,kind='p'): # [(位置, 値…)] → 位置から値を返すなめらかな関数
    k=np.array([np.r_[q[0],np.ravel(q[1:])] for q in keys],float); f=(PchipInterpolator if kind=='p' else CubicSpline)(k[:,0],k[:,1:],axis=0); lo,hi=k[0,0],k[-1,0]; return lambda s:f(np.clip(s,lo,hi))

class Tube:
    """輪を並べた面。path: s→中心(3)、w,t,b: s→左右・上・下の半径、pw: 断面の角ばり（2=だ円）。cap=(始め,終わり) は丸く閉じる強さ（0=開いたまま）
    up=断面の上の向き（既定は y）。閉じた端では升目を端へ寄せて、丸みを保つ"""
    def __init__(s,path,w,t=None,b=None,pw=2.,cap=(1,1),up=(0,1,0),side=None):
        s.path=path; s.w=w; s.t=t or w; s.b=b or s.t; s.pw=pw if callable(pw) else (lambda q,_p=pw:np.full(np.shape(q),_p)); s.cap=cap; s.up=np.array(up,float); s.side=None if side is None else unit(np.array(side,float))
    def S(s,v): # v→長さの位置と、丸め
        a,b=s.cap
        if a and b: ph=v*math.pi; return (1-np.cos(ph))/2,np.sin(ph)
        if a: ph=v*math.pi/2; return 1-np.cos(ph),np.sin(ph)
        if b: ph=v*math.pi/2; return np.sin(ph),np.cos(ph)
        return v,np.ones_like(v)
    def __call__(s,u,v):
        if np.ndim(v)==2 and v.shape[1]>1 and (v[:,0]==v[:,-1]).all(): v=v[:,:1] # 升目のときは、長さの向きは 1 列だけ計算する
        v=np.clip(v,0,1); q,e=s.S(v); a,b=s.cap; p=(a if a and not b else b if b and not a else (a+(b-a)*q)) if a or b else 1; e=np.maximum(e,1e-6)**p
        h=1e-3; C=s.path(q); T=unit(s.path(np.clip(q+h,0,1))-s.path(np.clip(q-h,0,1)))
        if s.side is not None: X=np.broadcast_to(s.side,T.shape)
        else: X=unit(np.cross(np.broadcast_to(s.up,T.shape),T))
        Y=unit(np.cross(T,X)); th=TAU*u-math.pi/2; c,sn=np.cos(th),np.sin(th); n=s.pw(q); n=np.asarray(n).reshape(np.shape(q)) if np.ndim(n) else n
        k=(np.abs(c)**n+np.abs(sn)**n)**(-1/n); f=lambda g:np.asarray(g(q),float).reshape(np.shape(q))
        r=np.where(sn>0,f(s.t),f(s.b)); return C+X*(c*k*e*f(s.w))[...,None]+Y*(sn*k*e*r)[...,None]
def cvec(keys,kind='c'): return curve(keys,kind) # 中心線
def cone(a): return a

class Ctx: pass
class Part:
    """f: (u,v)→位置。size=(横,縦) は 2048 の絵での画素数。disp(c)→形のふくらみ、mat(c)→質感。lod=[(まわりの数, 長さの数 or 位置の並び)|None]×4
    inst=[dict(f=…, id=部位の番号, k=ひざから先か(0/1), mir=左右反転, fl={段:その段だけの f})]"""
    def __init__(s,name,f,size,lod,mat,disp=None,inst=None,wrap=True,flip=False,occ=True):
        s.name=name; s.f=f; s.w,s.h=size; s.lod=lod; s.mat=mat; s.disp=disp; s.inst=inst or [dict()]; s.wrap=wrap; s.occ=occ
        for q in s.inst: q.setdefault('f',f); q.setdefault('id',0); q.setdefault('k',0); q.setdefault('mir',False)
    def ctx(s,f,u,v):
        c=Ctx(); c.u=u; c.v=v; e=1e-3; vc=np.clip(v,4e-3,1-4e-3); c.P=f(u,v)
        du=f(u+e,vc)-f(u-e,vc); dv=f(u,np.minimum(vc+e,1))-f(u,np.maximum(vc-e,0)); c.N=unit(np.cross(du,dv)); c.th=TAU*u-math.pi/2; c.sn=np.sin(c.th); c.cs=np.cos(c.th); return c
    def surf(s,f,u,v): # ふくらみまで入れた面
        c=s.ctx(f,u,v); return c.P+c.N*s.disp(c)[...,None] if s.disp else c.P
    def frame(s,f,u,v): # 位置、法線、u 方向
        e=1.5e-3; vc=np.clip(v,6e-3,1-6e-3); P=s.surf(f,u,v); du=s.surf(f,u+e,vc)-s.surf(f,u-e,vc); dv=s.surf(f,u,vc+e)-s.surf(f,u,vc-e); N=unit(np.cross(du,dv)); T=unit(du-N*(du*N).sum(-1,keepdims=True)); return P,N,T

def lic(shape,du,dv,L=14,seed=1,wrap=True,gr=1.): # 流れに沿って伸ばした雑音（毛なみ）。du,dv=流れ（画素、長さ 1）
    h,w=shape; r=np.random.default_rng(seed); p=L+2; W=r.random((h,w)).astype(np.float32); W=cv2.GaussianBlur(np.pad(W,((p,p),(p,p)),mode='wrap'),(0,0),.55*gr); D=np.pad(np.broadcast_to(du,(h,w)).astype(np.float32),p,mode='wrap'); E=np.pad(np.broadcast_to(dv,(h,w)).astype(np.float32),p,mode='wrap')
    yy,xx=np.meshgrid(np.arange(h+2*p,dtype=np.float32),np.arange(w+2*p,dtype=np.float32),indexing='ij'); O=np.zeros_like(W); n=0
    for sg in(1,-1):
        X,Y=xx.copy(),yy.copy()
        for i in range(L):
            O+=cv2.remap(W,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP); n+=1; X=X+sg*cv2.remap(D,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); Y=Y+sg*cv2.remap(E,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    O/=n; O=O[p:-p,p:-p]; return np.clip((O-O.mean())/(O.std()*5)+.5,0,1)

class Bug:
    def __init__(s,name,S=2048): s.name=name; s.S=S; s.parts=[]; s.hairs=[]; s.piv=[None]*16; s.meta={}; s.sw=[]
    def add(s,p): s.parts.append(p); return p
    def pivot(s,i,hip,knee=None,ph=0,mode=0,foot=None):
        s.piv[i]=dict(h=[float(x) for x in hip],k=[float(x) for x in (knee if knee is not None else hip)],ph=float(ph),m=mode)
        if foot is not None: s.piv[i]['f']=[float(x) for x in foot]
    def swatch(s,name,rgb0,rgb1): s.sw.append((name,rgb0,rgb1)) # 毛の色（根元→先）
    # 毛：部品の面の上に、三角形 1 枚の毛を生やす。dens(u,v,P,N)→0..1、len=長さ、lean=後ろへ寝かせる量、lv=[近い形に出す割合]。離れると 1 画素より細くなって点に見えるので、いちばん近い形だけに生やす
    def hair(s,part,n,length,width,sw=0,lean=.8,dens=None,lv=(1,.35,0,0),seed=1,jit=.35,dirf=None,each=True): s.hairs.append(dict(p=part,n=n,l=length,w=width,sw=sw,lean=lean,d=dens,lv=(lv[0],0,0,0),seed=seed,j=jit,dirf=dirf,each=each))
    # ---- 絵の割り付け
    def pack(s,pad=6):
        S=s.S; R=[]; it=sorted(s.parts,key=lambda p:(-p.h,-p.w)); x=y=0; rh=0; sw=len(s.sw)*24
        for p in it:
            W,H=p.w+2*pad,p.h+2*pad
            if x+W>S: x=0; y+=rh; rh=0
            p.x,p.y=x+pad,y+pad; x+=W; rh=max(rh,H)
        used=y+rh; s.swy=used+2; tot=used+4+(24 if s.sw else 0)
        if tot>S: raise SystemExit(f'{s.name}: 絵に入りきらない {tot}>{S}')
        return tot
    def scene(s): # 影の計算に使う全体の形
        T=[]
        for p in s.parts:
            if not p.occ: continue
            nu,nv=max(16,min(48,p.w//8)),max(6,min(64,p.h//8)); U,V=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1))
            for q in p.inst:
                P=p.surf(q['f'],U,V)*(np.array([-1,1,1]) if q['mir'] else 1); a,b,c,d=P[:-1,:-1],P[:-1,1:],P[1:,:-1],P[1:,1:]; t=np.concatenate([np.stack([a,b,c],-2).reshape(-1,3,3),np.stack([b,d,c],-2).reshape(-1,3,3)]); T.append(t)
        T=np.concatenate(T).astype(np.float32); return T[np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)>1e-9]
    def bake(s,out,quick=False,ground=True):
        t0=time.time(); S=s.S; tot=s.pack(); pad=6; C=np.zeros((S,S,3),np.float32); N_=np.zeros((S,S,3),np.float32); N_[...,:2]=.5; N_[...,2]=.6; M_=np.zeros((S,S,3),np.float32); M_[...,0]=1; T=s.scene(); g=40.
        if ground: T=np.concatenate([T,np.array([[[-g,-.02,-g],[-g,-.02,g],[g,-.02,-g]],[[g,-.02,g],[g,-.02,-g],[-g,-.02,g]]],np.float32)])
        sc=rays(T); rng=np.random.default_rng(3)
        for p in s.parts:
            f=p.inst[0]['f']; w,h=p.w,p.h; u=(np.arange(w)+.5)/w; v=(np.arange(h)+.5)/h; U,V=np.meshgrid(u,v); P,N1,T1=p.frame(f,U,V); c=p.ctx(f,U,V); c.P0=c.P; c.P=P; c.N=N1; c.w,c.h=w,h; c.part=p
            c.C=np.full((h,w,3),.5,np.float32); c.R=np.full((h,w),.45,np.float32); c.H=np.zeros((h,w),np.float32); c.Z=np.zeros((h,w),np.float32); c.X=np.zeros((h,w),np.float32); c.K=np.ones((h,w),np.float32)
            wr=lambda a:np.concatenate([a[:,-1:],a,a[:,:1]],1) if p.wrap else np.concatenate([a[:,:1]*2-a[:,1:2],a,a[:,-1:]*2-a[:,-2:-1]],1)
            Pu=wr(P); c.du=np.linalg.norm(Pu[:,2:]-Pu[:,:-2],axis=-1)/2; Pv=np.concatenate([P[:1]*2-P[1:2],P,P[-1:]*2-P[-2:-1]]); c.dv=np.linalg.norm(Pv[2:]-Pv[:-2],axis=-1)/2 # 1 画素の大きさ
            p.mat(c)
            # 法線：細かい凹凸を足した面の傾きを、もとの面の向きで表す
            H=c.H.astype(np.float32); Hu=wr(H); gu=(Hu[:,2:]-Hu[:,:-2])/2/np.maximum(c.du,1e-5); Hv=np.concatenate([H[:1],H,H[-1:]]); gv=(Hv[2:]-Hv[:-2])/2/np.maximum(c.dv,1e-5)
            B=np.cross(N1,T1); dv=Pv[2:]-Pv[:-2]; hs=np.sign((B*dv).sum(-1)); hs[hs==0]=1; nx,ny=-gu,-gv*hs; l=1/np.sqrt(1+nx*nx+ny*ny); nx*=l; ny*=l
            # くぼみの暗さ（細かい）と、体どうしの影（大きい）
            bl=cv2.GaussianBlur(np.pad(H,((12,12),(12,12)),mode='wrap' if p.wrap else 'edge'),(0,0),4.)[12:-12,12:-12]; px=np.maximum((c.du+c.dv)/2,1e-5); cav=np.clip((bl-H)/(px*3.2),-1,1); c.cav=cav
            q=2 if quick else 1; st=max(1,int(round(math.sqrt(w*h/(9000 if quick else 26000))))); uu=np.arange(st//2,w,st); vv=np.arange(st//2,h,st); so=(P+N1*.004)[np.ix_(vv,uu)]; sn=N1[np.ix_(vv,uu)]; rays_=48 if quick else 96; D=hemi(sn.reshape(-1,3),rays_,rng); hd=cast(sc,np.repeat(so.reshape(-1,3),rays_,0),D.reshape(-1,3)).reshape(-1,rays_); R=1.9
            ao=(1-np.where(hd<R,np.clip(1-hd/R,0,1)**.8,0).mean(1)).reshape(len(vv),len(uu)).astype(np.float32); ao=cv2.GaussianBlur(np.pad(ao,2,mode='wrap' if p.wrap else 'edge'),(0,0),.8)[2:-2,2:-2]; mx,my=np.meshgrid((np.arange(w)-st//2)/st,(np.arange(h)-st//2)/st); ao=cv2.remap(ao,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            col=np.clip(c.C,0,1)*(1-.55*np.clip(cav,0,1)*c.K+.18*np.clip(-cav,0,1)*c.K)[...,None]; col=col*(.55+.45*np.clip(ao*1.15,0,1))[...,None] # 影の一部は色にも入れる（太陽の当たる所でも、節の奥は暗い）
            occ=np.clip(ao*(1-.6*np.clip(cav,0,1)*c.K),0,1); ro=np.clip(c.R+.12*np.clip(cav,0,1),.04,1)
            def put(I,a): # 端は、まわりの続きで埋める
                a=np.asarray(a,np.float32); a=np.pad(a,((0,0),(pad,pad),(0,0)),mode='wrap' if p.wrap else 'edge'); a=np.pad(a,((pad,pad),(0,0),(0,0)),mode='edge'); I[p.y-pad:p.y+h+pad,p.x-pad:p.x+w+pad]=a
            put(C,srgb(col)); put(N_,np.stack([nx*.5+.5,ny*.5+.5,ro],-1)); put(M_,np.stack([occ,np.clip(c.Z,0,1),np.clip(c.X,0,1)],-1))
        for i,(nm,a,b) in enumerate(s.sw):
            t=np.linspace(0,1,64)[None,:,None]; C[s.swy:s.swy+22,i*72:i*72+72]=srgb(np.pad(np.asarray(a)*(1-t)+np.asarray(b)*t,((0,0),(4,4),(0,0)),mode='edge')); N_[s.swy:s.swy+22,i*72:i*72+72]=(.5,.5,.55); M_[s.swy:s.swy+22,i*72:i*72+72]=(1,.35,.5)
        os.makedirs(out,exist_ok=True); s.img=(C,N_,M_); info=s.mesh(out); np.savez(f'/tmp/en_{s.name}.npz',c=(np.clip(C,0,1)*255+.5).astype(np.uint8),n=(np.clip(N_,0,1)*255+.5).astype(np.uint8),m=(np.clip(M_,0,1)*255+.5).astype(np.uint8)); s.tex(out)
        print(f'{s.name} 絵の使用 {tot}/{S} {info} {time.time()-t0:.0f}s',flush=True)
    def tex(s,out,sz=(('',dict(c=1024,n=1024,m=512)),('p/',dict(c=1024,n=512,m=512)))):
        for d,q in sz:
            os.makedirs(out+'/'+d,exist_ok=True)
            for i,e in enumerate('cnm'):
                im=s.img[i]; k=q[e]; im=cv2.resize(im,(k,k),interpolation=cv2.INTER_AREA) if k!=s.S else im
                cv2.imwrite(f'{out}/{d}{s.name}_{e}.jpg',(np.clip(im[...,::-1],0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,dict(c=88,n=88,m=84)[e],cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_420 if e=='c' else cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    # ---- 形：距離ごとの升目
    def mesh(s,out):
        S=s.S; P_,N_,T_,U_,A_=[],[],[],[],[]; I=[[] for _ in range(4)]; nv=0; rnd=np.random.default_rng(9)
        def emit(P,N,T,sg,U,ids,k,F,l,mir,fl=0,w_=0):
            nonlocal nv
            m=np.array([-1.,1,1]) if mir else np.ones(3); P=P*m; N=N*m; T=T*m; sg=-sg if mir else sg; F=F[:,::-1] if mir else F; n=len(P)
            P_.append(P); N_.append(N); T_.append(np.concatenate([T,np.full((n,1),sg)],1)); U_.append(U); A_.append(np.tile([[ids,255*k,fl,w_]],(n,1))); I[l].append(F+nv); nv+=n
        for p in s.parts:
            for q in p.inst:
                for l in range(4):
                    L_=q.get('lod',p.lod)[l]
                    if L_ is None: continue
                    nu,vl=L_; vl=np.array([.1,.9]) if np.ndim(vl)==0 and vl==1 else np.linspace(0,1,vl+1) if np.ndim(vl)==0 else np.asarray(vl,float); u=np.linspace(0,1,nu+1); U,V=np.meshgrid(u,vl); f_=q.get('fl',{}).get(l,q['f']); P,N,T=p.frame(f_,U,V); e=1.5e-3; vc=np.clip(V,6e-3,1-6e-3); dv=p.surf(f_,U,vc+e)-p.surf(f_,U,vc-e); sg=1. if np.median((np.cross(N,T)*dv).sum(-1))>0 else -1.
                    w=nu+1; r=len(vl); ii=np.arange(w*r).reshape(r,w); a,b,c,d=ii[:-1,:-1],ii[:-1,1:],ii[1:,:-1],ii[1:,1:]; F=np.concatenate([np.stack([a,c,b],-1).reshape(-1,3),np.stack([b,c,d],-1).reshape(-1,3)]); X=P.reshape(-1,3); fn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]); ok=np.linalg.norm(fn,axis=1)>1e-8; F=F[ok]; fn=fn[ok]
                    if np.median((fn*N.reshape(-1,3)[F[:,0]]).sum(1))<0: F=F[:,::-1]
                    uv=np.stack([(p.x+U*p.w)/S,(p.y+V*p.h)/S],-1).reshape(-1,2); emit(X,N.reshape(-1,3),T.reshape(-1,3),sg,uv,q['id'],q['k'],F,l,q['mir'],w_=q.get('w',0))
        nh=[0]*4
        for h in s.hairs:
            p=h['p']; r=np.random.default_rng(h['seed'])
            for qi,q in enumerate(p.inst):
                n=h['n']; u=r.random(n*4); v=r.random(n*4); c=p.ctx(q['f'],u,v); e=2e-3; ar=np.linalg.norm(np.cross(q['f'](u+e,v)-q['f'](u-e,v),q['f'](u,np.minimum(v+e,1))-q['f'](u,np.maximum(v-e,0))),axis=-1); d=ar/ar.max()*(h['d'](c) if h['d'] else 1); k=np.argsort(-(d*(.35+r.random(n*4)*.65)*(d>1e-4)))[:n]; k=k[d[k]>1e-4]; r.shuffle(k); u,v=u[k],v[k]; P,N,T=p.frame(q['f'],u,v); dv=p.surf(q['f'],u,np.clip(v+.01,0,1))-p.surf(q['f'],u,np.clip(v-.01,0,1)); bk=unit(dv)*-1.
                if h['dirf']: bk=unit(h['dirf'](P,N,bk))
                D=unit(N+bk*h['lean']+r.normal(0,h['j'],P.shape)); ln=h['l']*r.uniform(.6,1.25,len(P)); sd=unit(np.cross(D,unit(r.normal(0,1,P.shape)))); tip=P+D*ln[:,None]+bk*(ln*.22*h['lean'])[:,None]
                for l in range(4):
                    m=int(len(P)*h['lv'][l])
                    if not m: continue
                    wd=h['w']*(1 if l==0 else (h['lv'][0]/max(h['lv'][l],1e-3))**.5); a=P[:m]-sd[:m]*wd-N[:m]*.01; b=P[:m]+sd[:m]*wd-N[:m]*.01; X=np.stack([a,b,tip[:m]],1).reshape(-1,3); Nn=np.repeat(unit(N[:m]*.8+D[:m]*.3),3,0); Tt=np.repeat(unit(np.cross(N[:m],D[:m])+1e-6),3,0); y=(s.swy+11)/S; x0=(h['sw']*72+5)/S; uv=np.tile([[x0,y],[x0,y],[x0+62/S,y]],(m,1)); t=np.arange(m*3).reshape(-1,3); F=np.concatenate([t,t[:,::-1]]); emit(X,Nn,Tt,1.,uv,q['id'],q['k'],F,l,q['mir'],255); nh[l]+=m
        P=np.concatenate(P_);N=unit(np.concatenate(N_));T=np.concatenate(T_);U=np.concatenate(U_);A=np.concatenate(A_).astype(np.uint8); cen=(P.max(0)+P.min(0))/2; sc=float(np.abs(P-cen).max())*1.0001; F=[np.concatenate(i) if i else np.zeros((0,3),int) for i in I]
        # 同じ頂点をまとめる（細かさの段の間でも共有する）
        key=np.concatenate([np.round((P-cen)/sc*32767).astype(np.int32),np.round(N*127).astype(np.int32),np.round(T*127).astype(np.int32),np.round(U*65535).astype(np.int32),A.astype(np.int32)],1); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); F=[inv[f] for f in F]; order=[];seen=np.full(len(ix),-1)
        for f in F[::-1]: # 粗い形で使う頂点を先に置く
            for x in f.reshape(-1):
                if seen[x]<0: seen[x]=len(order); order.append(x)
        F=[seen[f] for f in F]; o=ix[np.array(order)]; n=len(o); lo=[]; fl=[]
        for f in F: lo.append([sum(len(x) for x in fl)*3,len(f)*3]); fl.append(f)
        big=n>65535; I_=np.concatenate(fl).astype(np.uint32 if big else np.uint16).reshape(-1)
        hd=dict(v=n,i=len(I_),i32=bool(big),s=sc,c=[float(x) for x in cen],lod=lo,piv=s.piv,meta=s.meta); j=json.dumps(hd,separators=(',',':')).encode(); j+=b' '*((4-(4+len(j))%4)%4)
        p4=np.zeros((n,4),np.int16); p4[:,:3]=np.round((P[o]-cen)/sc*32767); n4=np.zeros((n,4),np.int8); n4[:,:3]=np.round(N[o]*127); t4=np.round(T[o]*127).astype(np.int8); b=gzip.compress(struct.pack('<I',len(j))+j+p4.tobytes()+n4.tobytes()+t4.tobytes()+np.round(np.clip(U[o],0,1)*65535).astype(np.uint16).tobytes()+A[o].tobytes()+I_.tobytes(),9,mtime=0); open(f'{out}/{s.name}.bin','wb').write(b)
        return f'頂点 {n} 三角 '+'/'.join(str(len(f)) for f in F)+f' 毛 {nh} {len(b)>>10}KB'

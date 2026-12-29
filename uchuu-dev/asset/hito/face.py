# 顔：人ごとに、形（MakeHuman の変形）と、肌の絵（ひげ、日焼け、まゆ、髪の生えぎわ、しわ）を作る。python3 face.py 名前… → face_名前.npz
# 絵は、MakeHuman の絵（2048）の顔の所と首の所を切り出した 2 枚。kao.py が、これを軽い形の絵に写す
import sys,os,time,pickle,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hito as H, rig as R, body as B, mesh as X, wear as WE, uvs as UV_, lid as LD, trimesh
from kit import nrm
from bake_h import raster,fbm,worley,sst,gs,lin,srgb,samp
from scipy.ndimage import gaussian_filter
from PIL import Image,ImageDraw
O='/home/claude/hito/'; NT=2048; SKB=.70 # 肌の明るさ（日なたで白く飛ばないように下げる）
BX={'main':(.6295,.9995,.1305,.8305),'neck':(.225,.537,.843,.985)} # 切り出す範囲（u0,u1,v0,v1）
SZ={k:(int(round((b[1]-b[0])*NT)),int(round((b[3]-b[2])*NT))) for k,b in BX.items()}; CW,CH=SZ['main']; YM=(1-.4833-(1-BX['main'][3]))*NT # 顔のまん中の線
def poly(pts,blur=6): # 切り出した絵の画素で書いた形 → ぼかした濃さ。y=712 が顔のまん中で、反対側にも同じ形
    im=Image.new('L',(CW,CH),0); d=ImageDraw.Draw(im); d.polygon(pts,fill=255); d.polygon([(x,1424-y) for x,y in pts],fill=255); return gaussian_filter(np.asarray(im)/255.,blur)
BEARD=[(533,712),(531,680),(541,660),(558,655),(570,645),(578,610),(578,570),(556,520),(516,480),(470,458),(425,446),(372,440),(370,428),(425,430),(480,424),(540,436),(596,474),(645,540),(682,620),(694,712)]
MUST=[(532,712),(529,684),(538,662),(557,652),(560,664),(552,690),(553,712)]
GOAT=[(560,652),(566,640),(600,640),(650,660),(672,712),(597,712),(596,690),(585,668)]
HAIR=[(286,712),(290,640),(298,580),(322,530),(352,500),(372,470),(398,452),(428,447),(430,437),(404,428),(402,392),(420,360),(462,352),(492,330),(520,290),(545,220),(560,140),(566,20),(0,0),(0,712)]
_M={}
def mask(n,b):
    if (n,b) not in _M: _M[n,b]=poly({'BEARD':BEARD,'MUST':MUST,'GOAT':GOAT,'HAIR':HAIR}[n],b)
    return _M[n,b]
def sel(P): # 顔、首、目のくぼみの面
    F=H.FV; u=H.UV[H.FU].mean(1); c=P[F].mean(1); b=H.GR==0; W=B._W; arm=W[F][:,:,[R.IX[q+s] for q in('upperarm_','lowerarm_','hand_') for s in 'lr']].sum(2).mean(1)
    return dict(main=b&(u[:,0]>.641)&(u[:,1]>.149)&(u[:,1]<.818)&(c[:,1]>1.44),neck=b&(u[:,1]>.853)&(u[:,1]<.975)&(u[:,0]>.23)&(u[:,0]<.53)&(c[:,1]>1.44)&(arm<.05),sock=b&(u[:,0]<.152)&(u[:,1]>.546)&(u[:,1]<.634)&(c[:,1]>1.5))
_ref={}
def ref(): # そろえる元：東の頭と、えりを作ったときの体の首
    if not _ref:
        Q=WE.poses(2)[-1]; B._W=None; _ref['neck']=B.fit(H.shape(WE.who()),Q,WE.SC)[0]; B._W=None; P,W,M,pw=B.fit(H.shape(H.WHO['azuma']),Q,1.07); _ref.update(P=P,Q=Q,M=M,pw=pw); s=sel(P); m=np.unique(H.FV[s['main']]); q=P[m]; _ref['cap']=m[(q[:,1]>1.655)&(q[:,2]<.085)]; _ref['vu']={}
        i=H.FU[s['main']].reshape(-1); v=H.FV[s['main']].reshape(-1); uv=np.zeros((len(P),2)); uv[v]=H.UV[i]; _ref['uv']=uv; _ref['vm']=m
    return _ref
class Person:
    """形をそろえる：頭の大きさはヘルメットに、首はえりに合わせる。place(v) で、表情を変えた形も同じ場所へ置く"""
    def __init__(s,k):
        r=ref(); s.k=k; s.c=c=H.WHO[k]; v=H.shape(c)
        for n,w in c.get('ex',{}).items(): v=s.ex(v,n,w)
        s.v=v; B._W=None; P,W,M,pw=B.fit(v,r['Q'],1.07); s.W=W.copy(); s.w0=B._W; a=P[r['cap']]; b=r['P'][r['cap']]; ca,cb=a.mean(0),b.mean(0); s.s=((a-ca)*(b-cb)).sum()/((a-ca)**2).sum() if k!='azuma' else 1.; s.t=cb-ca*s.s; s.vol=None; P=s.place(v)
        # 髪とひげの厚み
        N=X.vnorm(P,H.FV[sel(P)['main']]); u=r['uv'][r['vm']]; px=(u-[BX['main'][0],BX['main'][2]])/[BX['main'][1]-BX['main'][0],BX['main'][3]-BX['main'][2]]; g=lambda n,b:samp(mask(n,b)[...,None],px[:,0],px[:,1])[:,0]; h=g('HAIR',14)*c.get('vol',.0016); be=np.clip(g('BEARD',12)+g('GOAT',9)*.8+g('MUST',7)*.6,0,1)*c.get('beard',0)*.0034; s.vol=np.zeros_like(P); s.vol[r['vm']]=N[r['vm']]*(h+be)[:,None]; s.P=s.place(v); s.sel=sel(s.P); s.F=H.FV; s.pw=r['pw']; s.M=r['M']
        s.ey={q:s.P[np.unique(H.FV[H.GR==H.GN.index(f'joint-{q}-eye')])].mean(0) for q in 'lr'}; ep,*_=H.clo('eyes/high-poly/high-poly',s.P/.1); ep=ep*.1; s.er=float(np.mean([np.linalg.norm(ep[ep[:,0]*(1 if q=='l' else -1)>0]-s.ey[q],axis=1).mean() for q in 'lr']))
    def ex(s,v,n,w):
        r=max(s.c['race'],key=s.c['race'].get); k=f'expression/units/{r}/{n}'; i,d=H.tg(k if H.has(k) else f'expression/units/caucasian/{n}'); v=v.copy(); v[i]+=d*w; return v
    def place(s,v):
        r=ref(); B._W=s.w0; P=B.fit(v,r['Q'],1.07)[0]*s.s+s.t; 
        if s.vol is not None: P=P+s.vol
        t=np.clip((P[:,1]-1.478)/(1.540-1.478),0,1); t=(t*t*(3-2*t))[:,None]; return P*t+r['neck']*(1-t)
def island(P,fs,bx): # 1 段なめらかにして、絵の画素ごとの場所と向きを出す
    b=BX[bx]; w,h=SZ[bx]; vv,Fh=X.used(H.FV[fs]); uu,FUh=X.used(H.FU[fs]); Fh,S1=X.cc(Fh,len(vv)); FUh,Su=UV_.lin(FUh,len(uu)); Ph=S1@P[vv]; UVh=Su@H.UV[uu]; Nh=X.vnorm(Ph,Fh); T=X.tri(Fh); TU=X.tri(FUh); px=(UVh-[b[0],b[2]])/[b[1]-b[0],b[3]-b[2]]; px[:,1]=1-px[:,1]
    tri,bc=raster(px[TU].astype(np.float32),w,h); ii=np.nonzero(tri>=0)[0]; tt=tri[ii]; bb=np.c_[1-bc[ii].sum(1),bc[ii]].astype(float); V=T[tt]; it=lambda a:(a[V]*(bb[:,:,None] if a.ndim>1 else bb)).sum(1); full=lambda a:(lambda z:(z.__setitem__(ii,a),z.reshape((h,w)+a.shape[1:]))[1])(np.zeros((w*h,)+a.shape[1:]))
    return dict(w=w,h=h,ii=ii,it=it,full=full,p=it(Ph),n=nrm(it(Nh)),Ph=Ph,Fh=Fh,vv=vv,Nh=Nh,b=b)
_ck={}
def cheek(n):
    if n not in _ck: b=BX['main']; im=np.asarray(Image.open(H.D+'skins/textures/'+n+'.png').convert('RGB'))/255.; x0=int(round(b[0]*NT)); y0=int(round((1-b[3])*NT)); q=lin(np.concatenate([im[y0+712+s*145-26:y0+712+s*145+26,x0+480:x0+535].reshape(-1,3) for s in(1,-1)])); _ck[n]=np.median(q,0)
    return _ck[n]
def base(c,I): # 肌の色あい、日焼け、むら、毛穴、汚れ（顔と首で同じ式。場所で決まるので、境目でつながる）
    w,h=I['w'],I['h']; im=np.asarray(Image.open(H.D+'skins/textures/'+c['skin']+'.png').convert('RGB'))/255.; x0=int(round(I['b'][0]*NT)); y0=int(round((1-I['b'][3])*NT)); sk=lin(im[y0:y0+h,x0:x0+w]); tone=lin(np.array(c['tone'])/255.); tone=tone*.88+.12*(tone@[.21,.72,.07]); sk=sk*(tone/cheek(c['skin']))*SKB; q=I['p']; f=I['full']
    n1=f(fbm(q,34,4,11)-.5); n2=f(fbm(q,150,3,12)-.5); por=f(np.clip(.55-worley(q,900,5)[0],0,1)); sk=sk*(1+.10*n1+.10*n2)[...,None]; sun=np.clip(f(I['n'])[...,1]*.5+.35,0,1); sk=sk*(1-.10*sun[...,None]*np.array([.6,1.,1.2])*c.get('tan',1.)); sk=sk*(1-.09*por[...,None]); dt=c.get('dirt',.22)*np.clip((f(fbm(q,20,4,55))-.52)*5,0,1)
    return sk,n1,n2,-.00020*por+.00010*n2,dt
def bump(I,hh): # 細かい高さ（m）→ 絵の画素ごとの向き
    f=I['full']; P3=f(I['p']); N3=f(I['n']); m=np.zeros(I['w']*I['h'],bool); m[I['ii']]=True; m=m.reshape(I['h'],I['w']); tx=(np.roll(P3,-1,1)-np.roll(P3,1,1))/2; ty=(np.roll(P3,-1,0)-np.roll(P3,1,0))/2; hx=(np.roll(hh,-1,1)-np.roll(hh,1,1))/2; hy=(np.roll(hh,-1,0)-np.roll(hh,1,0))/2; ok=m&np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1)
    det=(N3*np.cross(tx,ty)).sum(2); det=np.where(np.abs(det)<1e-12,1e-12,det); g=(np.cross(ty,N3)*hx[...,None]+np.cross(N3,tx)*hy[...,None])/det[...,None]; l=np.linalg.norm(g,axis=2,keepdims=True); g=g*np.minimum(1,.9/np.maximum(l,1e-6)); return nrm(N3-g*ok[...,None])
def build(k):
    t0=time.time(); s=Person(k); c=s.c; P=s.P; I=island(P,s.sel['main'],'main'); full=I['full']; ii,p,nn=I['ii'],I['p'],I['n']; sk,n1,n2,H_,dt=base(c,I); yy,xx=np.mgrid[0:CH,0:CW]
    G=lambda x,y,a,b:np.exp(-(((xx-x)/a)**2+((np.abs(yy-712)-abs(y))/b)**2)); red=.9*G(505,0,34,26)+.55*G(505,95,55,45)+.5*G(445,290,30,24); sk=sk*(1+red[...,None]*np.array([.10,-.09,-.10])*c.get('ruddy',1.)); ub=G(447,72,13,34); sk=sk*(1-c.get('bag',.12)*ub[...,None]*np.array([.8,1.,.9]))
    # しわ：額、まゆの間、目じり、ほうれい線
    ag=c.get('wr',0.); 
    if ag:
        for x,amp in((318,1.),(338,1.),(358,.8)): d_=np.abs(xx-x-5*np.cos((yy-712)/60.)-3*n1*6); H_=H_-ag*.0007*amp*np.exp(-(d_/3.2)**2)*np.exp(-((yy-712)/95.)**4); sk=sk*(1-.16*ag*amp*np.exp(-(d_/3.)**2)*np.exp(-((yy-712)/95.)**4))[...,None]
        d_=np.abs(np.abs(yy-712)-11-(xx-405)*.05); w_=np.exp(-((xx-398)/16.)**2); H_=H_-ag*.0008*np.exp(-(d_/2.4)**2)*w_; sk=sk*(1-.20*ag*np.exp(-(d_/2.4)**2)*w_)[...,None]
        for a_ in(-.35,0,.35): d_=np.abs((xx-430)-a_*(np.abs(yy-712)-105)); w_=np.exp(-((np.abs(yy-712)-122)/15.)**2); H_=H_-ag*.0005*np.exp(-(d_/1.8)**2)*w_; sk=sk*(1-.14*ag*np.exp(-(d_/1.8)**2)*w_)[...,None]
        d_=np.abs((np.abs(yy-712)-34)-(xx-505)*.52); w_=np.exp(-((xx-535)/26.)**4); H_=H_-ag*.0008*np.exp(-(d_/4.)**2)*w_; sk=sk*(1-.13*ag*np.exp(-(d_/4.5)**2)*w_)[...,None]
    lip=np.exp(-(((xx-573)/15.)**2+((yy-712)/50.)**4)); sk=sk*(1-lip[...,None]*(1-np.array(c.get('lip',[.96,.80,.78]))))
    ms_l=np.exp(-((xx-573.)/3.2)**2)*np.exp(-((yy-712)/46.)**6); sk=sk*(1-ms_l[...,None])+np.array([.055,.018,.014])*ms_l[...,None]
    # ひげ：そった跡、または短いひげ。毛は細い点と線で、まばらにする
    hc=lin(np.array(c.get('hair',(30,25,22)))/255.); cd=np.stack([xx.ravel(),yy.ravel(),0*xx.ravel()],1).astype(float); g_=lambda a,b,sd:(fbm(cd*[a,b,1],1,2,sd)-.5).reshape(CH,CW); grain=g_(.55,.55,21); gr2=g_(.30,.95,22); gr3=g_(.22,.80,23)
    st_=mask('BEARD',12)*(1-np.clip(lip*1.6,0,1)); mu=mask('MUST',5)*(1-np.clip(lip*1.3,0,1)); go=mask('GOAT',9)*(1-np.clip(lip*1.6,0,1)); a=c.get('stub',0.)
    if a: m=np.clip(st_+mu*.6,0,1)*np.clip(.62+1.5*grain,0,1)*a; sk=sk*(1-m[...,None])+(hc*.8+sk*.25)*m[...,None]
    a=c.get('beard',0.)
    if a: b_=np.clip(st_*.80+mu*.9+go*.9,0,1); d_=np.clip(b_*1.75-.42+(1.7*gr2+1.0*gr3)*np.clip(b_*3,0,1),0,1)*np.clip(b_*8,0,1)*a; sk=sk*(1-d_[...,None])+hc*(1+1.6*gr2+.8*n1)[...,None]*d_[...,None]; H_=H_+d_*(.0008+.0022*gr2)
    a=c.get('mous',0.)
    if a: b_=mu; d_=np.clip(b_*2.0-.45+(1.7*gr2+1.0*gr3)*np.clip(b_*3,0,1),0,1)*np.clip(b_*8,0,1)*a; sk=sk*(1-d_[...,None])+hc*(1+1.6*gr2+.8*n1)[...,None]*d_[...,None]; H_=H_+d_*(.0008+.0022*gr2)
    # 髪：短い毛の流れ。リンは、後ろへとかしてまとめた髪
    lg=c.get('long',0.); gh=g_(.85,.10,24)*1.2 if lg else gr2; hm=np.clip(mask('HAIR',5)*2.0-.5+(.7 if lg else 1.3)*gr2,0,1)*c.get('side',.90); sk=sk*(1-hm[...,None])+hc*(1+(1.5 if lg else 1.0)*gh+.4*n2)[...,None]*hm[...,None]; H_=H_+hm*(.0008+(.0034 if lg else .0020)*gh)
    # まゆ：MakeHuman のまゆの板を、肌へ写す
    bp,bf,bu,bfu=H.clo(f'eyebrows/{c["brow"]}/{c["brow"]}',P/.1); bp=bp*.1; bf,bfu=H.tris(bf,bfu); ms=trimesh.Trimesh(bp,bf,process=False); r_=np.nonzero((np.abs(p[:,1]-(s.pw['Head'][1]+.062))<.05)&(p[:,2]>.05))[0]; o=p[r_]+nn[r_]*.012; l,i,tf=ms.ray.intersects_location(o,-nn[r_],multiple_hits=False); ok=np.linalg.norm(l-o[i],axis=1)<.03; l,i,tf=l[ok],i[ok],tf[ok]; w=np.nan_to_num(trimesh.triangles.points_to_barycentric(bp[bf[tf]],l),nan=.33); st=(bu[bfu[tf]]*w[:,:,None]).sum(1); bi=np.asarray(Image.open(H.D+f'eyebrows/{c["brow"]}/{c["brow"]}.png').convert('RGBA'))/255.; s4=samp(bi,st[:,0],st[:,1]); al=np.zeros(CW*CH); al[ii[r_[i]]]=s4[:,3]; al=gaussian_filter(al.reshape(CH,CW),c.get('bb',.6)); al=np.clip(al*c.get('bs',1.25),0,1); sk=sk*(1-al[...,None])+hc*(1.0+.6*gr2)[...,None]*al[...,None]; H_=H_+al*.0006
    # まつ毛のきわ：目の玉のすぐ上のまぶたのふちを濃く
    dl=np.min([np.linalg.norm(p-s.ey[q],axis=1)-s.er for q in 'lr'],0); upl=np.max([(p[:,1]-s.ey[q][1]) for q in 'lr'],0); ln=np.exp(-np.clip(dl-.0010,0,1)/.0012)*np.where(upl>.0005,1.,.45); ln=full(ln*c.get('lash',.75)); sk=sk*(1-ln[...,None])+lin(np.array([26,18,15])/255.)*ln[...,None]
    dc=lin(np.array([92,74,54])/255.); sk=sk*(1-dt[...,None])+dc*dt[...,None]*.8; rough=np.clip(.56+.10*n2-.10*G(500,0,60,30)-.06*G(330,0,40,90)+.25*np.clip(hm+al,0,1)-.14*lip+.12*dt,.30,.95); nb=bump(I,H_)
    J=island(P,s.sel['neck'],'neck'); s2,_,m2,h2,d2=base(c,J); s2=s2*(1-d2[...,None])+dc*d2[...,None]*.8; r2=np.clip(.58+.10*m2+.12*d2,.3,.95); n2_=bump(J,h2); f16=lambda a:a.astype(np.float16); ms_=lambda I:(lambda z:(z.__setitem__(I['ii'],1),z.reshape(I['h'],I['w']))[1])(np.zeros(I['w']*I['h'],np.uint8))
    np.savez(O+f'face_{k}.npz',P=P,W=s.W.astype(np.float32),main=s.sel['main'],neck=s.sel['neck'],sock=s.sel['sock'],ey=np.array([s.ey['l'],s.ey['r']]),er=s.er,mc=f16(np.clip(sk,0,1)),mr=f16(rough),mn=f16(nb),mm=ms_(I),nc=f16(np.clip(s2,0,1)),nr=f16(r2),nn=f16(n2_),nm=ms_(J))
    print(k,'顔の絵',round(time.time()-t0,1),'頭の倍率',round(s.s,3),flush=True); return sk
if __name__=='__main__':
    for k in sys.argv[1:]: build(k)

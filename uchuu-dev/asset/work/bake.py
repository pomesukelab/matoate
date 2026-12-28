# 形（geo/*.npz）→ 見えない面を捨てる → 展開 → 質感を焼き付ける → out/<名前>.bin, _c.jpg, _n.jpg, _m.jpg
import numpy as np,ctypes,json,sys,time,os,math,cv2
from PIL import Image,ImageDraw,ImageFont
import xatlas
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
from gunlib import MATS,MI,PARTS
L=ctypes.CDLL('./bakelib.so'); fp=lambda a:a.ctypes.data_as(ctypes.c_void_p)
def fbm(P,f,o=4,seed=1):
    fx,fy,fz=(f,f,f) if np.isscalar(f) else f; r=np.empty(len(P),np.float32); L.fbm(len(P),fp(P),ctypes.c_float(fx),ctypes.c_float(fy),ctypes.c_float(fz),o,seed,fp(r)); return r
def worley(P,f,seed=1): a=np.empty(len(P),np.float32);b=np.empty(len(P),np.float32);L.worley(len(P),fp(P),ctypes.c_float(f),seed,fp(a),fp(b));return a,b
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lin(c): c=np.asarray(c,np.float32); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def hx(h): return lin(np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]))
def unit(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def basis(n):
    s=np.where(n[...,2:3]>=0,1.0,-1.0); a=-1/(s+n[...,2:3]); b=n[...,0:1]*n[...,1:2]*a
    return np.concatenate([1+s*n[...,0:1]**2*a,s*b,-s*n[...,0:1]],-1),np.concatenate([b,s+n[...,1:2]**2*a,-n[...,1:2]],-1)
def hemi(n,cnt,rng,cos=True):  # 半球の向き（点ごとに cnt 本）
    u=(np.arange(cnt)+rng.random((len(n),cnt)))/cnt; ph=2*np.pi*((np.arange(cnt)*.61803398875)+rng.random((len(n),1)))
    r=np.sqrt(u) if cos else np.sqrt(1-(1-u)**2); z=np.sqrt(np.maximum(0,1-r*r)); t,b=basis(n)
    return ((r*np.cos(ph))[...,None]*t[:,None]+(r*np.sin(ph))[...,None]*b[:,None]+z[...,None]*n[:,None]).astype(np.float32)
KEEP=[]
def rays(tri): s=rtcs.EmbreeScene(); m=TriangleMesh(s,tri.astype(np.float32)); KEEP.append(m); return s
def cast(s,o,d,ch=1500000):
    r=np.empty(len(o),np.float32)
    for i in range(0,len(o),ch): r[i:i+ch]=s.run(o[i:i+ch].astype(np.float32),d[i:i+ch].astype(np.float32),query='DISTANCE')
    return r
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def textimg(t):
    f=ImageFont.truetype(FONT,110,index=0); b=f.getbbox(t); im=Image.new('L',(b[2]-b[0]+16,b[3]-b[1]+16)); ImageDraw.Draw(im).text((8-b[0],8-b[1]),t,font=f,fill=255); return np.asarray(im,np.float32)/255

# ---- 展開 ----
def unwrap(P,N,extra,S,pad=4,cost=2.0):  # P,N:(T,3,3)。返り値は頂点ごとの配列
    T=len(P); V=P.reshape(-1,3); M=N.reshape(-1,3); key=np.concatenate([np.round(V*2e5).astype(np.int64),np.round(M*200).astype(np.int64),np.repeat(extra,3)[:,None].astype(np.int64)],1)
    _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); v=V[ix];n=unit(M[ix]);F=inv.reshape(-1,3).astype(np.uint32); ex=np.repeat(extra,3)[ix]
    ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]); F=F[ok]; at=xatlas.Atlas(); at.add_mesh(v.astype(np.float32),F,n.astype(np.float32))
    co=xatlas.ChartOptions(); co.max_cost=cost; co.normal_deviation_weight=2.0; co.normal_seam_weight=1.0; co.roundness_weight=.02; co.straightness_weight=2.0; co.max_iterations=2
    po=xatlas.PackOptions(); po.resolution=S; po.padding=pad; po.bilinear=True; po.rotate_charts=True; po.bruteForce=False
    at.generate(co,po); vm,Fi,uv=at[0]; return v[vm],n[vm],ex[vm],uv.astype(np.float32),Fi.astype(np.uint32),ok,(at.width,at.height,at.atlas_count,at.chart_count,at.utilization)

def run(k,S=2048,out='out',quick=False):
    t0=time.time(); d=np.load(f'geo/{k}.npz'); J=json.load(open(f'geo/{k}.json' if os.path.exists(f'geo/{k}.json') else f'geo/{k}.npz.json' if os.path.exists(f'geo/{k}.npz.json') else f'geo/{k}.json')); rng=np.random.default_rng(7)
    P=d['pos'].reshape(-1,3,3); N=d['nor'].reshape(-1,3,3); mat=d['mat']; part=d['part']; piece=d['piece']; E=d['edge']; keep=mat!=MI['glass']; P,N,mat,part,piece=P[keep],N[keep],mat[keep],part[keep],piece[keep]
    Ng=unit(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]))
    # 1. どこからも見えない面を捨てる（動く部品は残す。ふさいでいるのが動く部品だけの面も残す）
    body=part==0; sc=rays(P[body]); bc=np.array([[1/3,1/3,1/3],[.8,.1,.1],[.1,.8,.1],[.1,.1,.8]]); vis=~body
    bi=np.where(body)[0]
    for b in bc:
        o=(P[bi]*b[None,:,None]).sum(1)+Ng[bi]*2e-5; D=hemi(Ng[bi],40,rng,False); q=cast(sc,np.repeat(o,40,0),D.reshape(-1,3)).reshape(-1,40); vis[bi]|=(q>1e3).any(1)
    P,N,mat,part,piece,Ng=P[vis],N[vis],mat[vis],part[vis],piece[vis],Ng[vis]; n0=len(vis)
    # 2. 展開
    ex=part.astype(np.int64)*100000+piece; v,n,exv,uv,F,ok,info=unwrap(P,N,ex,S); mat=mat[ok];part=part[ok];piece=piece[ok]; partv=(exv//100000).astype(np.int32)
    A3=np.linalg.norm(np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]),axis=1).sum(); u_=uv[F]; Au=np.abs((u_[:,1,0]-u_[:,0,0])*(u_[:,2,1]-u_[:,0,1])-(u_[:,2,0]-u_[:,0,0])*(u_[:,1,1]-u_[:,0,1])).sum(); tx=math.sqrt(A3/Au)/S
    t1=time.time()
    # 3. 画素ごとの位置と向き
    tri=np.empty(S*S,np.int32); bcw=np.zeros((S*S,2),np.float32); uvt=np.ascontiguousarray(uv[F].reshape(-1),np.float32); L.raster(S,S,len(F),fp(uvt),fp(tri),fp(bcw)); ii=np.where(tri>=0)[0]; tt=tri[ii]; b=bcw[ii]; w0=1-b[:,0]-b[:,1]
    f=F[tt]; X=(v[f[:,0]]*w0[:,None]+v[f[:,1]]*b[:,:1]+v[f[:,2]]*b[:,1:]).astype(np.float32); Nn=unit(n[f[:,0]]*w0[:,None]+n[f[:,1]]*b[:,:1]+n[f[:,2]]*b[:,1:]).astype(np.float32); X=np.ascontiguousarray(X); mt=mat[tt]; pc=np.ascontiguousarray(piece[tt].astype(np.int32)); m=len(ii)
    # 4. すき間の暗さ（粗い格子で求めて広げる）
    q=3 if S>=2048 else 2; yy,xx=ii//S,ii%S; sel=((yy%q)==0)&((xx%q)==0); so=X[sel]; sn=Nn[sel]; Gn=unit(np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]))[tt[sel]]; R=40; ao=np.empty(len(so),np.float32); cav=np.empty(len(so),np.float32)
    sc=rays(v[F]); ch=60000
    for i in range(0,len(so),ch):
        D=hemi(sn[i:i+ch],R,rng); o=np.repeat(so[i:i+ch]+Gn[i:i+ch]*1.2e-4,R,0); h=cast(sc,o,D.reshape(-1,3)).reshape(-1,R); ao[i:i+ch]=1-np.where(h<.16,np.clip(1-h/.16,0,1)**.7,0).mean(1); cav[i:i+ch]=(h<.0045).mean(1)
    s2=(S+q-1)//q; ma=np.zeros((s2,s2),np.float32); im=np.zeros((s2,s2,2),np.float32); ma[yy[sel]//q,xx[sel]//q]=1; im[yy[sel]//q,xx[sel]//q,0]=ao; im[yy[sel]//q,xx[sel]//q,1]=cav
    g=lambda a:cv2.GaussianBlur(a,(0,0),1.0); wm=g(ma); im=np.stack([g(im[...,0]),g(im[...,1])],-1)/np.maximum(wm,1e-3)[...,None]; mk=np.ascontiguousarray((wm>.02).astype(np.uint8)); im=np.ascontiguousarray(im.astype(np.float32)); L.dilate(s2,s2,2,fp(im),fp(mk),6)
    xs=np.clip((xx/q).astype(np.float32),0,s2-1).reshape(1,-1); ys=np.clip((yy/q).astype(np.float32),0,s2-1).reshape(1,-1)
    def rs(a): 
        r=np.empty(m,np.float32)
        for i in range(0,m,30000): r[i:i+30000]=cv2.remap(a,xs[:,i:i+30000],ys[:,i:i+30000],cv2.INTER_LINEAR)[0]
        return r
    AO=rs(im[...,0].copy()); CV=rs(im[...,1].copy())
    # 5. 縁までの距離（mm）
    ed=np.full(m,3.0,np.float32)
    if len(E): e6=np.ascontiguousarray(E[:,1:7].astype(np.float32)); ep=np.ascontiguousarray(E[:,0].astype(np.int32)); L.edgedist(m,fp(X),fp(pc),len(E),fp(e6),fp(ep),ctypes.c_float(.003),fp(ed)); ed=ed*1000
    t2=time.time()
    # 6. 質感
    n1=fbm(X,38,4,11); n2=fbm(X,230,4,23); n3=fbm(X,2300,2,37); n4=fbm(X,900,3,41); acc=hx(J['accent']); la=float(acc@np.array([.3,.59,.11])); acc=la+(acc-la)*J['meta'].get('sat',.58)
    B={'dark':((.032,.033,.036),.50,.35),'steel':((.105,.105,.112),.40,.90),'grip':((.021,.0215,.0225),.66,0),'accent':(acc*.92,.56,.0),'rubber':((.013,.013,.0135),.86,0),'brass':((.60,.40,.16),.30,1),'shell':((.27,.018,.014),.42,0),'warn':((.62,.36,.02),.52,0),'olive':((.082,.090,.042),.60,0),'tan':((.205,.158,.100),.60,0),'ceram':((.56,.54,.48),.34,0),'copper':((.50,.23,.13),.32,1),'glow':((.25,.55,1),.3,0),'hot':((1,.28,.04),.4,0),'black':((.004,.004,.004),.9,0),'wood':((.105,.044,.019),.40,0),'case':((.26,.23,.21),.34,.9),'lens':((.004,.010,.022),.04,0),'red':((.33,.015,.012),.42,0),'alu':((.55,.55,.56),.36,1)}
    C=np.zeros((m,3),np.float32); Ro=np.zeros(m,np.float32); Me=np.zeros(m,np.float32); H=np.zeros(m,np.float32); Em=np.zeros(m,np.float32)
    for name,(c,r,me) in B.items():
        s=mt==MI[name]
        if s.any(): C[s]=c; Ro[s]=r; Me[s]=me
    is_=lambda *a:np.isin(mt,[MI[x] for x in a])
    # 木目
    s=is_('wood')
    if s.any():
        Q=X[s]; wv=fbm(Q,(26,26,7),3,51)*2.2; ring=np.sin((Q[:,1]*150+Q[:,0]*90+wv*6.5+Q[:,2]*9)*2.1)*.5+.5; por=fbm(Q,(1500,1500,42),2,61); fine=fbm(Q,(420,420,18),3,67); t=np.clip(ring*.55+fine*.75-.18,0,1)[:,None]
        C[s]=np.array([.155,.066,.028])*(1-t)+np.array([.048,.018,.008])*t; pm=ss(.60,.74,por); C[s]*=(1-.55*pm)[:,None]; Ro[s]=.34+.14*fine+.25*pm; H[s]-=pm*.022+.006*fine
    # 焼き色（ケースハードン）
    s=is_('case')
    if s.any(): Q=X[s]; a=fbm(Q,70,4,71)[:,None]; b2=fbm(Q,55,4,73)[:,None]; C[s]=np.array([.24,.22,.20])*(1-ss(.45,.62,a))+np.array([.085,.095,.125])*ss(.45,.62,a); C[s]=C[s]*(1-ss(.52,.66,b2)*.8)+np.array([.17,.115,.070])*ss(.52,.66,b2)*.8; Ro[s]=.30+.1*n2[s]
    # むら、細かな粒
    C*=(1+(n1-.5)*.34+(n2-.5)*.26+(n3-.5)*.20)[:,None]; Ro+=(n2-.5)*.20+(n1-.5)*.16
    # 縁の塗装はげ（よく触る所ほど強い）
    ex_=np.exp(-ed/.42); op=ss(.22,.55,AO); pr=ex_*1.18+(n2-.5)*1.7+(n1-.5)*1.1+(n4-.5)*.5
    def wear(sel,bias,col,ro,me,hh=0,amt=1):
        s=is_(*sel)
        if not s.any(): return
        w=ss(bias,bias+.16,pr[s])*op[s]*amt; W=w[:,None]; C[s]=C[s]*(1-W)+np.array(col,np.float32)*(.8+.4*n3[s][:,None])*W; Ro[s]=Ro[s]*(1-w)+ro*w; Me[s]=Me[s]*(1-w)+me*w; H[s]-=hh*w
    s=is_('accent','dark','olive','tan','warn','steel','grip'); C[s]*=(1+.42*np.exp(-ed[s]/.7)*op[s])[:,None]
    wear(('accent',),.78,(.060,.058,.055),.62,.1,.010); wear(('accent',),.92,(.36,.36,.37),.36,1,.022); wear(('dark',),.96,(.30,.30,.31),.34,1,.006); wear(('olive','warn','tan'),.88,(.055,.052,.048),.6,.2,.016); wear(('steel',),.80,(.33,.33,.34),.28,1); wear(('grip','rubber'),.92,(.062,.062,.064),.50,0,0,.8); wear(('wood',),.90,(.30,.155,.075),.55,0,.01,.8)
    # 引っかき傷
    img=np.zeros((S,S),np.float32)
    for i in range(int(520*(S/2048)**2)):
        a=rng.normal(0,.5)+(0 if rng.random()<.6 else np.pi/2); l=rng.uniform(8,90)*S/2048; x,y=rng.random(2)*S; cv2.line(img,(int(x),int(y)),(int(x+math.cos(a)*l),int(y+math.sin(a)*l)),float(rng.uniform(.15,.75)),1,cv2.LINE_AA)
    sc_=img.reshape(-1)[ii]*(.35+.9*n2)*op; s=is_('accent','dark','olive','steel','tan','case','warn','alu'); C[s]=C[s]*(1-.55*sc_[s][:,None])+np.array([.24,.24,.245])*.55*sc_[s][:,None]; Me[s]=np.maximum(Me[s],sc_[s]*.6); H[s]-=sc_[s]*.010; s=is_('grip','wood','rubber'); C[s]*=(1+.6*sc_[s])[:,None]; H[s]-=sc_[s]*.008
    # すき間の汚れ、上の面のほこり、手あか
    gr=np.clip(ss(.10,.55,CV)*.75+ss(.62,.20,AO)*.40,0,1)*(.45+.9*n2); s=~is_('glow','hot','lens','black'); G=np.clip(gr*.85,0,.9)[s][:,None]; C[s]=C[s]*(1-G)+np.array([.014,.0115,.009])*G; Ro[s]=Ro[s]*(1-G[:,0])+.88*G[:,0]; Me[s]*=1-G[:,0]*.8
    du=ss(.35,1.,Nn[:,1])*(.25+1.1*ss(.38,.72,n1*.35+n2*.35+n4*.30))*.030+ss(.05,.4,CV)*ss(.35,.7,n2)*.055; s=~is_('glow','hot','lens'); U=du[s][:,None]; C[s]=C[s]*(1-U)+np.array([.27,.215,.15])*U; Ro[s]=Ro[s]*(1-U[:,0])+.92*U[:,0]
    Ro-=ss(.55,.75,n1)*.09
    # 銃口のすす
    if 'mz' in J['meta']: mz=J['meta']['mz'][2]; so=ss(.055,.0,mz-X[:,2])*(.5+.7*n2); s=is_('dark','steel'); C[s]*=(1-.7*np.clip(so[s],0,1))[:,None]; Ro[s]+=.25*so[s]
    # 凹凸（mm）
    s=is_('grip')
    if s.any(): d1,_=worley(X[s],1250,81); H[s]+=.050*(1-np.clip(d1*1.35,0,1))*ss(.8,2.2,ed[s])*(1-ss(.2,.6,CV[s]))
    s=is_('rubber'); H[s]+=.02*(n4[s]-.5); s=is_('accent','olive','tan','warn'); H[s]+=.007*(n4[s]-.5)+.004*(n3[s]-.5); s=is_('steel','dark','case','alu'); H[s]+=.003*(fbm(X[s],(2600,2600,40),2,91)-.5)+.002*(n3[s]-.5)
    # 刻印・塗り文字
    for D in J['decals']:
        T=textimg(D['text']) if D['text'] else None
        if T is None: continue
        h=D['h'];w=h*T.shape[1]/T.shape[0]
        if w>D['w']: h*=D['w']/w; w=D['w']
        sg=1 if D['face']=='+x' else -1; dep=D.get('deep',.0045); s=np.where((Nn[:,0]*sg>.45)&(np.abs(X[:,0]-D['x'])<dep)&(np.abs(X[:,1]-D['y'])<h/2)&(np.abs(X[:,2]-D['z'])<w/2)&is_(D.get('mat','accent')))[0]
        if not len(s): print('  刻印なし',k,D['text']); continue
        U_=((D['z']+w/2-X[s,2]) if sg>0 else (X[s,2]-D['z']+w/2))/w*(T.shape[1]-1); V_=(D['y']+h/2-X[s,1])/h*(T.shape[0]-1); Tb=cv2.GaussianBlur(T,(0,0),max(.6,.45*tx/(h/T.shape[0]))); a=np.concatenate([cv2.remap(Tb,U_[i:i+30000].astype(np.float32).reshape(1,-1),V_[i:i+30000].astype(np.float32).reshape(1,-1),cv2.INTER_LINEAR)[0] for i in range(0,len(s),30000)])
        if D['kind']=='engrave': H[s]-=a*.10; C[s]*=(1-.62*a)[:,None]; Ro[s]+=.2*a
        else: e=a*.88*ss(.24,.42,n2[s]*.7+n4[s]*.3); c=np.array({'y':[.62,.40,.03],'k':[.020,.020,.022]}.get(D.get('col'),[.62,.60,.55])); C[s]=C[s]*(1-e[:,None])+c*e[:,None]; Ro[s]=Ro[s]*(1-e)+.6*e; Me[s]*=1-e; H[s]+=.012*e
    s=is_('glow','hot'); Em[s]=1
    AOo=np.clip(AO*(1-.55*ss(.08,.6,CV)),0,1)
    # 7. 絵にする
    def canvas(a,it=10):
        a=a.reshape(m,-1).astype(np.float32); c=a.shape[1]; I=np.zeros((S*S,c),np.float32); I[ii]=a; mk=np.zeros(S*S,np.uint8); mk[ii]=1; I=np.ascontiguousarray(I); L.dilate(S,S,c,fp(I),fp(mk),it); return I.reshape(S,S,c),mk.reshape(S,S)
    Hi,mk=canvas(H,3); Hi=cv2.GaussianBlur(Hi,(0,0),.55); hh=Hi if Hi.ndim==2 else Hi[...,0]; dx=np.zeros_like(hh);dy=np.zeros_like(hh); dx[:,1:-1]=(hh[:,2:]-hh[:,:-2])/2; dy[1:-1]=(hh[2:]-hh[:-2])/2; sl=1e-3/tx; nx=-(dx.reshape(-1)[ii]*sl); ny=-(dy.reshape(-1)[ii]*sl); l=1/np.sqrt(1+nx*nx+ny*ny)
    col,_=canvas(srgb(np.clip(C,0,1))); nr,_=canvas(np.stack([nx*l*.5+.5,ny*l*.5+.5,np.clip(Ro,.05,1)],1)); am,_=canvas(np.stack([AOo,np.clip(Me,0,1),Em],1))
    os.makedirs(out,exist_ok=True); sv=lambda a,p,q,ss_:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p,quality=q,subsampling=ss_)
    sv(col,f'{out}/{k}_c.jpg',88,2); sv(nr,f'{out}/{k}_n.jpg',88,0); sv(cv2.resize(am,(S//2,S//2),interpolation=cv2.INTER_AREA),f'{out}/{k}_m.jpg',86,0)
    write(k,v,n,uv,F,partv,out,J,n0)
    print(f'{k} 三角 {n0}→{len(F)} 頂点 {len(v)} 島 {info[3]} 使用率 {len(ii)/S/S:.2f} 1画素 {tx*1000:.2f}mm  展開 {t1-t0:.0f}s 光 {t2-t1:.0f}s 全体 {time.time()-t0:.0f}s  '+' '.join(str(os.path.getsize(f"{out}/{k}{e}")//1024)+'KB' for e in ('.bin','_c.jpg','_n.jpg','_m.jpg')),flush=True)
def write(k,v,n,uv,F,partv,out,J,n0):
    e1=v[F[:,1]]-v[F[:,0]]; e2=v[F[:,2]]-v[F[:,0]]; a=uv[F[:,1]]-uv[F[:,0]]; b=uv[F[:,2]]-uv[F[:,0]]; dt=a[:,0]*b[:,1]-b[:,0]*a[:,1]; dt=np.where(np.abs(dt)<1e-14,1e-14,dt); T=(e1*b[:,1:2]-e2*a[:,1:2])/dt[:,None]; Bt=(e2*a[:,:1]-e1*b[:,:1])/dt[:,None]; T=unit(T);Bt=unit(Bt); tv=np.zeros_like(v);bv=np.zeros_like(v)
    for i in range(3): np.add.at(tv,F[:,i],T); np.add.at(bv,F[:,i],Bt)
    tv=unit(tv-n*(tv*n).sum(1,keepdims=True)); w=np.where((np.cross(n,tv)*bv).sum(1)<0,-1,1)
    lo=v.min(0);hi=v.max(0);c=(lo+hi)/2;s=float((hi-lo).max()/2*1.0001); pq=np.concatenate([np.round((v-c)/s*32767),partv[:,None]],1).astype(np.int16); nq=np.concatenate([np.round(n*127),np.zeros((len(n),1))],1).astype(np.int8); tq=np.concatenate([np.round(tv*127),w[:,None]*127],1).astype(np.int8); uq=np.round(np.clip(uv,0,1)*65535).astype(np.uint16)
    ix=F.reshape(-1).astype(np.uint16 if len(v)<65536 else np.uint32); h=json.dumps(dict(v=len(v),i=len(ix),i32=int(ix.dtype==np.uint32),c=[float(x) for x in c],s=s,meta=J.get('meta',{})),ensure_ascii=False).encode(); h+=b' '*((4-(len(h)+4)%4)%4)
    open(f'{out}/{k}.bin','wb').write(np.uint32(len(h)).tobytes()+h+pq.tobytes()+nq.tobytes()+tq.tobytes()+uq.tobytes()+ix.tobytes())
if __name__=='__main__':
    for k in sys.argv[1:]: run(k,1024 if k in('TH','IM') else 2048)

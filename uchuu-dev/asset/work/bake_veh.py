# 車両の焼き付け（bake_tank.py をもとに、車両ごとの設定で使えるようにした）
# 戦車の焼き付け（大きさに合わせた汚れ・はげ・迷彩）
from bake import *
CF={'SCB':dict(kind='hull',mud=(1.02,.50),soot=[(-.74,.54,-2.24,.30)]),'APH':dict(kind='hull',mud=(1.22,.48),soot=[(-1.29,2.03,-.09,.42)]),'APT':dict(kind='tur',mz=(3.75,4.27)),'MLH':dict(kind='hull',mud=(1.25,.52),soot=[(-1.09,2.56,1.34,.42)]),'MLT':dict(kind='tur',tube=1),'VHW':dict(kind='wheel')}
def run(k,S,out='out/veh',centers=None):
    cf=CF[k]; kd=cf['kind']
    t0=time.time(); os.makedirs(out,exist_ok=True); d=np.load(f'geo/{k}.npz'); J=json.load(open(f'geo/{k}.json')); rng=np.random.default_rng(5)
    P=d['pos'].reshape(-1,3,3); N=d['nor'].reshape(-1,3,3); mat=d['mat']; part=d['part']; piece=d['piece']; E=d['edge']; sc_=cf.get('sc',1.); P=P*np.float32(sc_); E=np.concatenate([E[:,:1],E[:,1:]*np.float32(sc_)],1) if len(E) and sc_!=1 else E; Ng=unit(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]))
    sc=rays(P); vis=np.zeros(len(P),bool)
    for b in np.array([[1/3,1/3,1/3],[.8,.1,.1],[.1,.8,.1],[.1,.1,.8]]):
        o=(P*b[None,:,None]).sum(1)+Ng*2e-4; D=hemi(Ng,40,rng,False); q=cast(sc,np.repeat(o,40,0),D.reshape(-1,3)).reshape(-1,40); vis|=(q>1e3).any(1)
    if kd!='wheel': # 地面側からだけ見える面も捨てる（真下は見ない）
        pass
    P,N,mat,part,piece=P[vis],N[vis],mat[vis],part[vis],piece[vis]; n0=len(vis)
    ex=part.astype(np.int64)*100000+piece; v,n,exv,uv,F,ok,info=unwrap(P,N,ex,S,pad=3); mat=mat[ok];part=part[ok];piece=piece[ok]; partv=(exv//100000).astype(np.int32)
    A3=np.linalg.norm(np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]),axis=1).sum(); u_=uv[F]; Au=np.abs((u_[:,1,0]-u_[:,0,0])*(u_[:,2,1]-u_[:,0,1])-(u_[:,2,0]-u_[:,0,0])*(u_[:,1,1]-u_[:,0,1])).sum(); tx=math.sqrt(A3/Au)/S; t1=time.time()
    tri=np.empty(S*S,np.int32); bcw=np.zeros((S*S,2),np.float32); uvt=np.ascontiguousarray(uv[F].reshape(-1),np.float32); L.raster(S,S,len(F),fp(uvt),fp(tri),fp(bcw)); ii=np.where(tri>=0)[0]; tt=tri[ii]; b=bcw[ii]; w0=1-b[:,0]-b[:,1]; f=F[tt]
    X=np.ascontiguousarray((v[f[:,0]]*w0[:,None]+v[f[:,1]]*b[:,:1]+v[f[:,2]]*b[:,1:]).astype(np.float32)); Nn=unit(n[f[:,0]]*w0[:,None]+n[f[:,1]]*b[:,:1]+n[f[:,2]]*b[:,1:]).astype(np.float32); mt=mat[tt]; pc=np.ascontiguousarray(piece[tt].astype(np.int32)); pt=part[tt]; m=len(ii)
    q=3 if S>=2048 else 2; yy,xx=ii//S,ii%S; sel=((yy%q)==0)&((xx%q)==0); so=X[sel]; sn=Nn[sel]; Gn=unit(np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]))[tt[sel]]; R=48; ao=np.empty(len(so),np.float32); cav=np.empty(len(so),np.float32)
    TT=v[F]
    if kd not in('wheel','air'): g=30.; TT=np.concatenate([TT,np.array([[[-g,.0,-g],[-g,.0,g],[g,.0,-g]],[[g,.0,g],[g,.0,-g],[-g,.0,g]]],np.float32)]) # 地面も光をさえぎる
    sc=rays(TT); ch=50000; rad=1.3 if kd!='wheel' else .35
    for i in range(0,len(so),ch):
        D=hemi(sn[i:i+ch],R,rng); o=np.repeat(so[i:i+ch]+Gn[i:i+ch]*8e-4,R,0); h=cast(sc,o,D.reshape(-1,3)).reshape(-1,R); ao[i:i+ch]=1-np.where(h<rad,np.clip(1-h/rad,0,1)**.7,0).mean(1); cav[i:i+ch]=(h<.034).mean(1)
    s2=(S+q-1)//q; ma=np.zeros((s2,s2),np.float32); im=np.zeros((s2,s2,2),np.float32); ma[yy[sel]//q,xx[sel]//q]=1; im[yy[sel]//q,xx[sel]//q,0]=ao; im[yy[sel]//q,xx[sel]//q,1]=cav
    g=lambda a:cv2.GaussianBlur(a,(0,0),1.0); wm=g(ma); im=np.stack([g(im[...,0]),g(im[...,1])],-1)/np.maximum(wm,1e-3)[...,None]; mk=np.ascontiguousarray((wm>.02).astype(np.uint8)); im=np.ascontiguousarray(im.astype(np.float32)); L.dilate(s2,s2,2,fp(im),fp(mk),6)
    xs=np.clip((xx/q).astype(np.float32),0,s2-1).reshape(1,-1); ys=np.clip((yy/q).astype(np.float32),0,s2-1).reshape(1,-1)
    def rs(a):
        r=np.empty(m,np.float32)
        for i in range(0,m,30000): r[i:i+30000]=cv2.remap(a,xs[:,i:i+30000],ys[:,i:i+30000],cv2.INTER_LINEAR)[0]
        return r
    AO=rs(im[...,0].copy()); CV=rs(im[...,1].copy()); ed=np.full(m,30.,np.float32)
    if len(E): e6=np.ascontiguousarray(E[:,1:7].astype(np.float32)); ep=np.ascontiguousarray(E[:,0].astype(np.int32)); L.edgedist(m,fp(X),fp(pc),len(E),fp(e6),fp(ep),ctypes.c_float(.03),fp(ed)); ed=ed*1000
    t2=time.time(); y=X[:,1]; up=np.clip(Nn[:,1],0,1); vert=1-np.abs(Nn[:,1])
    n1=fbm(X,2.6,4,11); n2=fbm(X,17,4,23); n3=fbm(X,190,2,37); n4=fbm(X,70,3,41); n5=fbm(X,.9,3,55)
    B={'olive':((.074,.090,.041),.72,.0),'dark':((.036,.037,.036),.58,.35),'steel':((.105,.100,.094),.46,.75),'rubber':((.018,.018,.0185),.90,0),'black':((.006,.006,.006),.9,0),'tan':((.150,.128,.078),.92,0),'wood':((.24,.14,.066),.70,0),'brass':((.55,.36,.15),.35,1),'copper':((.42,.19,.095),.34,1),'lens':((.012,.022,.030),.06,.0),'red':((.30,.02,.012),.25,0),'warn':((.45,.20,.02),.25,0),'accent':((.074,.090,.041),.72,0),'grip':((.03,.03,.03),.8,0)}; B.update(cf.get('mat',{}))
    C=np.zeros((m,3),np.float32); Ro=np.zeros(m,np.float32); Me=np.zeros(m,np.float32); H=np.zeros(m,np.float32); Em=np.zeros(m,np.float32); is_=lambda *a:np.isin(mt,[MI[x] for x in a])
    for name,(c,r,me) in B.items():
        s=mt==MI[name]
        if s.any(): C[s]=c; Ro[s]=r; Me[s]=me
    PT=('olive',)+tuple(cf.get('paint',())); o=is_(*PT); Em[is_('glow','hot')]=1
    if kd!='wheel' and cf.get('camo',1): # 2 色の迷彩（大きなまだら）と、少しの濃い色
        w=X*np.array([1.,1.15,.62],np.float32); w=np.ascontiguousarray(w.astype(np.float32)); a=fbm(w,.62,3,101)+(fbm(w,3.2,2,103)-.5)*.13; c=fbm(np.ascontiguousarray((w+7.3).astype(np.float32)),.75,3,107)+(fbm(w,3.0,2,109)-.5)*.12
        t=ss(.507,.523,a)[:,None]; u=(ss(.575,.590,c)*(1-t[:,0]))[:,None]; C=np.where(o[:,None],C*(1-t)+np.array([.128,.088,.047])*t,C); C=np.where(o[:,None],C*(1-u)+np.array([.030,.034,.024])*u,C)
    C*=(1+(n1-.5)*.30+(n2-.5)*.22+(n3-.5)*.12)[:,None]; Ro+=(n2-.5)*.18+(n1-.5)*.12
    C[o]*=(1+.16*(n5[o]-.5))[:,None]; f_=ss(.2,1.,up)*.16; C[o]=C[o]*(1-f_[o][:,None])+np.array(cf.get('fade',[.16,.155,.115]))*f_[o][:,None] # 日に焼けた上面
    # 縁の明るさと塗装のはげ
    e1=np.exp(-ed/6.0); op=ss(.12,.5,AO); C[o]*=(1+.34*e1[o]*op[o])[:,None]; pr=np.exp(-ed/3.6)*1.15+(n2-.5)*1.9+(n1-.5)*1.3+(n4-.5)*.55
    def wear(sel,bias,col,ro,me,hh,wd=.12):
        s=is_(*sel); w=ss(bias,bias+wd,pr[s])*op[s]; W=w[:,None]; C[s]=C[s]*(1-W)+np.array(col,np.float32)*(.75+.5*n3[s][:,None])*W; Ro[s]=Ro[s]*(1-w)+ro*w; Me[s]=Me[s]*(1-w)+me*w; H[s]-=hh*w
    wear(PT,.80,(.052,.046,.036),.70,.15,.12); wear(PT,1.02,(.20,.195,.185),.42,.85,.18); wear(('dark',),.95,(.20,.195,.19),.42,.9,.05); wear(('steel',),.75,(.30,.29,.28),.36,1,.04); wear(('rubber',),.95,(.045,.045,.045),.8,0,.1)
    # 大きな引っかき傷
    img=np.zeros((S,S),np.float32)
    for i in range(int(420*(S/2048)**2)): a=rng.random()*6.28; l=rng.gamma(2,16)*S/2048; x_,y_=rng.random(2)*S; cv2.line(img,(int(x_),int(y_)),(int(x_+math.cos(a)*l),int(y_+math.sin(a)*l)),float(rng.uniform(.2,.9)),1,cv2.LINE_AA)
    scr=img.reshape(-1)[ii]*(.3+.9*n2)*op; s=is_('olive','dark','steel',*PT); C[s]=C[s]*(1-.6*scr[s][:,None])+np.array([.17,.165,.15])*.6*scr[s][:,None]; H[s]-=scr[s]*.10
    # 雨だれとさび（縦の面を流れる）
    q_=np.ascontiguousarray((X*np.array([1.,.06,1.],np.float32)).astype(np.float32)); st=fbm(q_,26,3,71)*fbm(X,3.1,2,73)*2; s=is_('olive','dark',*PT); z=(ss(.52,.86,st)*vert*.55)[s][:,None]; C[s]=C[s]*(1-z)+np.array([.040,.032,.022])*z
    ru=ss(.60,.80,n2*.6+n4*.4)*ss(.03,.3,CV)*.9; s=is_('olive','dark',*PT); z=(ru*.55)[s][:,None]; C[s]=C[s]*(1-z)+np.array([.125,.048,.018])*z; s=is_('steel'); z=ss(.42,.68,n2)[s][:,None]*.72; C[s]=C[s]*(1-z)+np.array([.105,.046,.020])*z; Ro[s]=Ro[s]*(1-z[:,0])+.86*z[:,0]; Me[s]*=1-z[:,0]*.85
    # すき間の黒ずみ
    G=np.clip((ss(.10,.5,CV)*.7+ss(.55,.18,AO)*.35)*(.5+.8*n2),0,.9); s=~is_('lens','red','warn','glow','hot'); G=G[s][:,None]; C[s]=C[s]*(1-G)+np.array([.020,.016,.011])*G; Ro[s]=Ro[s]*(1-G[:,0])+.9*G[:,0]
    # 土ぼこりと泥
    if kd=='wheel': md=ss(.40,.72,n2*.45+n4*.35+n1*.2)*.62+.16; md*=np.where(is_('steel'),.75,1.)
    elif kd=='hull': md=ss(cf['mud'][0],cf['mud'][1],y+(n2-.5)*.55+(n1-.5)*.4)*(.50+.55*ss(.35,.65,n4)); md=np.maximum(md,ss(.55,.75,n2*.5+n4*.5)*ss(cf['mud'][0],cf['mud'][0]-.5,y)*.9)
    else: md=np.zeros(m,np.float32)
    du=(ss(.35,1.,up)*(.10+.34*ss(.40,.70,n1*.5+n2*.5))+ss(.03,.35,CV)*ss(.35,.7,n2)*.30)*(np.where(is_('olive'),.8,.28) if 0 else 1.); md=np.clip(np.maximum(md,du*.75),0,.93); s=~is_('lens','red','black','glow','hot',*(() if 'paint' in cf else ('warn',))); W=md[s][:,None]; dc=np.array([.215,.165,.108])*(.70+.55*n4[s][:,None]); C[s]=C[s]*(1-W)+dc*W; Ro[s]=Ro[s]*(1-W[:,0])+.96*W[:,0]; Me[s]*=1-W[:,0]*.95; H[s]+=ss(.35,.9,md[s])*(n4[s]*.9+n2[s]*.9)
    s=is_('lens'); C[s]*=(1+1.5*ss(.5,.8,n2[s]))[:,None]; Ro[s]+=.10*ss(.45,.8,n2[s])
    # すす：排気口のまわりと砲口
    for sx,sy,sz,r in cf.get('soot',()): so_=np.exp(-((X[:,0]-sx)**2+(X[:,1]-sy)**2+(X[:,2]-sz)**2)/(r*r))*(.55+.8*n2); C*=(1-.86*np.clip(so_,0,1))[:,None]
    if 'mz' in cf: so_=ss(*cf['mz'],X[:,2])*(.55+.7*n2)*is_('dark'); C*=(1-.7*np.clip(so_,0,1))[:,None]
    if 'tube' in cf: so_=np.maximum(ss(-1.18,-1.50,X[:,2]),ss(1.56,1.73,X[:,2])*.7)*(pt==1)*(.45+.8*n2); C*=(1-.82*np.clip(so_,0,1))[:,None]; Ro+=.15*np.clip(so_,0,1)
    # 凹凸：すべり止め、鋳肌、布
    s=o&(Nn[:,1]>.80)&(ed>14)&(CV<.10); d1,_=worley(np.ascontiguousarray(X[s]),150,81); H[s]+=.55*(1-np.clip(d1*1.3,0,1)); H[o]+=.10*(n4[o]-.5)+.05*(n3[o]-.5)
    s=is_('steel','dark'); H[s]+=.10*(n4[s]-.5)+.06*(n3[s]-.5); s=is_('tan'); H[s]+=1.4*(n2[s]-.5)+.3*(n4[s]-.5); s=is_('rubber'); H[s]+=.16*(n4[s]-.5)
    if 'hook' in cf: cf['hook'](k,dict(X=X/np.float32(sc_),N=Nn,mt=mt,pt=pt,C=C,Ro=Ro,Me=Me,H=H,n1=n1,n2=n2,n3=n3,n4=n4,CV=CV,AO=AO,tx=tx/sc_)) # 機体の継ぎ目と印（bake_air.py）
    for D_ in J['decals']:
        T=textimg(D_['text']); h=D_['h'];w_=h*T.shape[1]/T.shape[0]
        if w_>D_['w']: h*=D_['w']/w_; w_=D_['w']
        sg=1 if D_['face']=='+x' else -1; s=np.where((Nn[:,0]*sg>.45)&(np.abs(X[:,0]-D_['x'])<D_['deep'])&(np.abs(X[:,1]-D_['y'])<h/2)&(np.abs(X[:,2]-D_['z'])<w_/2)&o)[0]
        if not len(s): print('  文字なし',k,D_['text']); continue
        U_=((D_['z']+w_/2-X[s,2]) if sg>0 else (X[s,2]-D_['z']+w_/2))/w_*(T.shape[1]-1); V_=(D_['y']+h/2-X[s,1])/h*(T.shape[0]-1); a=np.concatenate([cv2.remap(T,U_[i:i+30000].astype(np.float32).reshape(1,-1),V_[i:i+30000].astype(np.float32).reshape(1,-1),cv2.INTER_LINEAR)[0] for i in range(0,len(s),30000)]); e=a*.80*ss(.22,.46,n2[s]*.7+n4[s]*.3)*(1-md[s]*.8); C[s]=C[s]*(1-e[:,None])+np.array([.60,.58,.52])*e[:,None]
    s=is_('glow','hot'); C[s]=np.array([.85,.10,.045])*(.75+.5*n2[s][:,None]); C[is_('hot')]*=[.9,1.6,.6]; H[s]=0; Ro[s]=.25
    if sc_!=1: v=v/np.float32(sc_); tx=tx/sc_
    AOo=np.clip(AO*(1-.5*ss(.08,.6,CV)),0,1)
    def canvas(a,it=8):
        a=a.reshape(m,-1).astype(np.float32); c=a.shape[1]; I=np.zeros((S*S,c),np.float32); I[ii]=a; mk=np.zeros(S*S,np.uint8); mk[ii]=1; I=np.ascontiguousarray(I); L.dilate(S,S,c,fp(I),fp(mk),it); return I.reshape(S,S,c),mk.reshape(S,S)
    Hi,mk=canvas(H,3); hh=cv2.GaussianBlur(Hi,(0,0),.6); hh=hh if hh.ndim==2 else hh[...,0]; dx=np.zeros_like(hh);dy=np.zeros_like(hh); dx[:,1:-1]=(hh[:,2:]-hh[:,:-2])/2; dy[1:-1]=(hh[2:]-hh[:-2])/2; sl=1e-3/tx*1.6; nx=-(dx.reshape(-1)[ii]*sl); ny=-(dy.reshape(-1)[ii]*sl); l=1/np.sqrt(1+nx*nx+ny*ny)
    col,_=canvas(srgb(np.clip(C,0,1))); nr,_=canvas(np.stack([nx*l*.5+.5,ny*l*.5+.5,np.clip(Ro,.05,1)],1)); am,_=canvas(np.stack([AOo,np.clip(Me,0,1),Em],1))
    sv=lambda a,p,q,ss_:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p,quality=q,subsampling=ss_)
    sv(col,f'{out}/{k}_c.jpg',88,2); sv(nr,f'{out}/{k}_n.jpg',86,0); sv(cv2.resize(am,(S//2,S//2),interpolation=cv2.INTER_AREA),f'{out}/{k}_m.jpg',85,0); write(k,v,n,uv,F,partv,out,J,n0)
    print(f'{k} 三角 {n0}→{len(F)} 頂点 {len(v)} 1画素 {tx*1000:.1f}mm 展開 {t1-t0:.0f}s 光 {t2-t1:.0f}s 全体 {time.time()-t0:.0f}s '+' '.join(str(os.path.getsize(f"{out}/{k}{e}")//1024)+'KB' for e in ('.bin','_c.jpg','_n.jpg','_m.jpg')),flush=True)
if __name__=='__main__':
    for k in sys.argv[1:]: run(k,1024 if k=='VHW' else 2048)

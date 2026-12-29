# 絵の焼き付け：細かい形（しわ、縫い目、ひも、留め具）を、軽い形の絵（色、向き、陰とつや）に写す。python3 bake_h.py [1024|2048] → fuku_c/n/m.png
import sys,os,time,pickle,ctypes as C,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mesh as X, kit as K, trimesh, low as LW
from kit import nrm,MAT,MI
from scipy.ndimage import gaussian_filter,distance_transform_edt,zoom,binary_erosion
from PIL import Image,ImageDraw,ImageFont
O='/home/claude/hito/'; S=int(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].isdigit() else 2048; _L=C.CDLL(O+'bakelib.so'); fp=lambda a:a.ctypes.data_as(C.c_void_p); f32=lambda a:np.ascontiguousarray(a,np.float32)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); gs=lambda x,w:np.exp(-(x/w)**2)
def raster(uv,W,Hh): W,Hh=int(W),int(Hh); n=len(uv); tri=np.empty(W*Hh,np.int32); bc=np.zeros((W*Hh,2),np.float32); _L.raster(W,Hh,n,fp(f32(uv.reshape(-1))),fp(tri),fp(bc)); return tri,bc
def fbm(P,f,o=4,seed=1): P=f32(P); out=np.empty(len(P),np.float32); f=np.broadcast_to(f,3); _L.fbm(len(P),fp(P),C.c_float(f[0]),C.c_float(f[1]),C.c_float(f[2]),o,seed,fp(out)); return out
def worley(P,f,seed=1): P=f32(P); a=np.empty(len(P),np.float32); b=np.empty(len(P),np.float32); _L.worley(len(P),fp(P),C.c_float(f),seed,fp(a),fp(b)); return a,b
def rrect(c,s,a,b,r): qx=np.abs(c)-a+r; qy=np.abs(s)-b+r; return np.minimum(np.maximum(qx,qy),0)+np.hypot(np.maximum(qx,0),np.maximum(qy,0))-r
lin=lambda c:np.where(np.asarray(c)<=.04045,np.asarray(c)/12.92,((np.asarray(c)+.055)/1.055)**2.4); srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055); hexc=lambda h:lin(np.array([int(h[i:i+2],16) for i in(0,2,4)])/255.)
def camo(P,seed=0,pal=('6f7355','4c573a','5f5038','33382a','8b8a66'),k=1.): # 迷彩：なめらかな雑音を段に切って、色を重ねる
    P=P*[1,.72,1]*k; w=np.stack([fbm(P,9,3,seed+31),fbm(P,9,3,seed+32),fbm(P,9,3,seed+33)],1)-.5; Q=P+w*.075; col=np.tile(hexc(pal[0]),(len(P),1)); m=lambda f,s,t:(sst(t-.006,t+.006,fbm(Q,f,3,seed+s)))[:,None]
    for f,s,t,c in((8,1,.545,1),(8.5,2,.565,2),(11,3,.585,3),(15,4,.625,4)): a=m(f,s,t); col=col*(1-a)+hexc(pal[c])*a
    return col
def stitch(d,along,pitch=.0042,w=.0009): # 縫い目：d は線までの距離、along は線に沿った長さ
    a=gs(d,w); u=np.abs(((along/pitch)%1)-.5)*2; return a*(.35+.65*sst(.18,.34,u))
def patches(): # 名札、紋章、救急のしるし
    F='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'; out={}
    def tape(t,w,h,bg,fg,fs): im=Image.new('RGB',(w*4,h*4),bg); d=ImageDraw.Draw(im); f=ImageFont.truetype(F,fs*4); b=d.textbbox((0,0),t,font=f); d.text(((w*4-b[2]-b[0])/2,(h*4-b[3]-b[1])/2),t,font=f,fill=fg,stroke_width=3,stroke_fill=fg); d.rectangle([4,4,w*4-5,h*4-5],outline=fg,width=5); return np.asarray(im.resize((w*2,h*2),Image.LANCZOS))/255.
    out['p_tape']=tape('宇宙防衛軍',150,30,(74,78,52),(22,24,18),21); out['p_back']=tape('宇宙防衛軍',150,34,(38,42,32),(196,196,176),24)
    im=Image.new('RGB',(320,320),(150,132,98)); d=ImageDraw.Draw(im); d.rectangle([125,50,195,270],fill=(112,30,26)); d.rectangle([50,125,270,195],fill=(112,30,26)); out['p_cross']=np.asarray(im.resize((160,160),Image.LANCZOS))/255.
    im=Image.new('RGB',(360,440),(40,46,34)); d=ImageDraw.Draw(im); d.rounded_rectangle([10,10,350,430],40,outline=(170,166,130),width=12); d.ellipse([80,90,280,290],fill=(58,86,120),outline=(170,166,130),width=8); d.arc([110,90,250,290],0,360,fill=(170,166,130),width=5); d.line([80,190,280,190],fill=(170,166,130),width=5); d.arc([80,130,280,310],200,340,fill=(170,166,130),width=5); d.arc([80,70,280,250],20,160,fill=(170,166,130),width=5); f=ImageFont.truetype(F,64); d.text((180,355),'防衛軍',font=f,fill=(200,196,160),anchor='mm',stroke_width=2,stroke_fill=(200,196,160)); out['p_unit']=np.asarray(im.resize((180,220),Image.LANCZOS))/255.; return {k:v**2.2 for k,v in out.items()}
def samp(im,u,v): h,w=im.shape[:2]; x=np.clip(u*w-.5,0,w-1.001); y=np.clip((1-v)*h-.5,0,h-1.001); i=x.astype(int); j=y.astype(int); a=(x-i)[:,None]; b=(y-j)[:,None]; return im[j,i]*(1-a)*(1-b)+im[j,i+1]*a*(1-b)+im[j+1,i]*(1-a)*b+im[j+1,i+1]*a*b
PT=patches()
def mat_gear(m,st,P,N,name): # 装備の材質 → 色（線形）、ざらつき、金属、高さ（m）
    n=len(P); s,t=st[:,0],st[:,1]; no=fbm(P,60,3,5); fine=fbm(P,420,2,6); M=MAT[m]; met=np.zeros(n); H=np.zeros(n)
    def C_(h,a=.16,b=.10): return hexc(h)*(1+a*(no-.5)*2+b*(fine-.5)*2)[:,None]
    if M in('tan','olive'): col=C_('8d7a57' if M=='tan' else '545a3c',.13,.16); H=(fine-.5)*.00030; r=.86+.08*(no-.5)
    elif M in('webt','webo','webk'): col=C_({'webt':'96825d','webo':'5d6343','webk':'24241f'}[M],.10,.12); rib=np.abs(np.sin(s*np.pi/.0030)); H=.00018*rib+(fine-.5)*.00012; col=col*(.86+.14*rib)[:,None]; r=np.full(n,.82)
    elif M=='plas': col=C_('1d1e1f',.10,.10); r=.50+.10*(no-.5)+.06*(fine-.5); H=(fine-.5)*.00006
    elif M=='rubb': col=C_('1f1f1e',.14,.12); r=.72+.12*(no-.5); H=(fine-.5)*.00016
    elif M=='suede':
        col=C_('453628',.16,.14); r=.93+0*no; H=(fbm(P,260,3,8)-.5)*.0005
        if name.startswith('boot'): # くつ：つま先とかかとの革、横の布、縫い目、口のふち。s は前後、t は底からの高さ
            fab=sst(.0015,-.0015,rrect(s-.022-.10*(t-.10),t-.112,.040,.040,.018)); up=sst(.147,.151,t)*sst(.030,.022,s-(t-.15)*.10); fab=np.maximum(fab,up*sst(.240,.236,t)); fc_=C_('3c372a',.10,.18); wv=np.abs(np.sin(s*np.pi/.0024))*np.abs(np.sin(t*np.pi/.0024)); col=col*(1-fab[:,None])+fc_*(.82+.3*wv)[:,None]*fab[:,None]; H=H*(1-fab)+(-.0009+.0003*wv)*fab; dk=np.zeros(n)
            def ln(d,al): 
                nonlocal H,dk,col
                H=H-.0009*gs(d,.0011); dk=np.maximum(dk,.6*gs(d,.0014)); a=stitch(np.abs(d)-.0032,al,.0036,.0008); H=H+.0003*a; col=col*(1-.5*a[:,None])+hexc('7a684b')*.5*a[:,None]
            ln(s-.128-.35*np.clip(t-.03,0,1),t); ln(s+.030-.25*(t-.05),t); ln(t-.236,s); ln(rrect(s-.022-.10*(t-.10),t-.112,.040,.040,.018),s+t); dk=np.maximum(dk,.7*sst(.040,.030,t)); col=col*(1-.75*dk)[:,None]
    elif M=='sole': col=C_('2a2723',.14,.12); r=.88+0*no; H=(fine-.5)*.0002
    elif M=='glove': col=C_('3a3a34',.12,.18); r=.88+0*no; H=(fine-.5)*.00030
    elif M=='metal': col=C_('5a5b5c',.10,.10); r=.42+.1*(no-.5); met=np.full(n,.9)
    elif M=='lens': col=C_('17191d',.05,.02); r=np.full(n,.10)
    elif M=='mag': col=C_('232321',.10,.10); r=.55+.08*(no-.5); H=.0003*sst(.6,.8,np.abs(np.sin(s*np.pi/.011)))
    elif M=='lace': col=C_('4d4231',.12,.2); r=.9+0*no
    elif M=='foam': col=C_('191919',.06,.2); r=.95+0*no; H=(fine-.5)*.0004
    elif M=='lamp': col=np.tile(hexc('e8e4d2'),(n,1)); r=np.full(n,.12)
    elif M=='hcam': col=camo(P*[1,1.0,1]+[3.1,0,0],7,('677050','46532f','57492f','2f3626','7f8059'),1.25); rip=np.maximum(gs(((P[:,0]/.006)%1-.5)*.006,.0007),gs(((P[:,1]/.006)%1-.5)*.006,.0007)); H=.00016*rip+(fine-.5)*.0002; r=.90+0*no; col=col*(1+.12*(no-.5)+.12*(fine-.5))[:,None]
    elif M=='patch': col=np.zeros((n,3)); r=.88+0*no; H=(fine-.5)*.0003; im=PT[name]; w,h={'p_tape':(.150,.030),'p_cross':(.040,.040),'p_back':(.150,.034)}[name]; col=samp(im,s/w+.5,t/h+.5)*(.9+.2*(fine-.2))[:,None]
    else: col=C_('808080'); r=np.full(n,.8)
    return col,r,met,H
def run():
    t0=time.time(); d=dict(np.load(O+'low.npz',allow_pickle=True)); names=[str(x) for x in d['names']]; T=d['T'][d['mir'][d['T'][:,0]]==0]; uv=d['uv']; ppm=float(d['ppm'])*S/2048; tri,bc=raster(uv[T].astype(np.float32),S,S); ii=np.nonzero(tri>=0)[0]; tt=tri[ii]; b=np.c_[1-bc[ii].sum(1),bc[ii]].astype(np.float64); V=T[tt]; it=lambda a:(a[V]*b[:,:,None]).sum(1) if a.ndim>1 else (a[V]*b).sum(1)
    Pl=it(d['P']); Nl=nrm(it(d['N'])); pid=d['pid'][V[:,0]]; print('画素',len(ii),round(time.time()-t0,1),flush=True); n=len(ii)
    Ph=Pl.copy(); Nh=Nl.copy(); col=np.full((n,3),.3); ro=np.full(n,.85); me=np.zeros(n); H=np.zeros(n); dirt=np.zeros(n)
    # ---- 服：型紙の上で、同じ場所の細かい形を引く
    for k,kind in enumerate(('jacket','pants')):
        m=np.nonzero(pid==k)[0]; h=dict(np.load(O+f'h_{kind}.npz')); q=np.load(O+f'p_{kind}.npz'); FT=X.tri(h['F']); FUT=X.tri(h['FU']); lab=np.tile(h['lab'],2); src=d['src']; 
        # 軽い形の点 → 型紙の座標：もとの点の番号と面の札から
        puv=np.zeros((len(src),2)); tl=np.zeros(len(T),int); tk=np.nonzero(d['pid'][T[:,0]]==k)[0]
        # もとの点から（点, 型紙の点）の組を作る。切れ目では同じ点に 2 つの型紙の点があるので、絵の座標の並びで見分ける
        vv=h['F'].reshape(-1); uu=h['FU'].reshape(-1); o=np.argsort(vv,kind='stable'); vs=vv[o]; us=uu[o]; st=np.searchsorted(vs,np.arange(len(h['P'])+1)); cand=lambda v:np.unique(us[st[v]:st[v+1]]); UVh=h['UV']; ul=np.empty(len(UVh),int); ul[h['FU'].reshape(-1)]=np.repeat(h['lab'],4)
        low_v=np.unique(T[tk]); pu=np.load(O+'low_puv.npz')[kind] if os.path.exists(O+'low_puv.npz') else None; idx=np.load(O+'low_puv.npz')[kind+'_i']; puv[idx]=pu; lb=np.zeros(len(src),int); lb[idx]=np.load(O+'low_puv.npz')[kind+'_l']
        P2=(puv[V[m]]*b[m][:,:,None]).sum(1); L2=lb[V[m][:,0]]; G=.0011; at={}
        for g in range(h['lab'].max()+1):
            j=np.nonzero(L2==g)[0]; 
            if not len(j): continue
            f=np.nonzero(lab==g)[0]; U=UVh[FUT[f]].astype(np.float64); lo=U.reshape(-1,2).min(0)-.02; wh=np.ceil((U.reshape(-1,2).max(0)+.02-lo)/G).astype(int); tr,_=raster(((U-lo)/(wh*G)).astype(np.float32),wh[0],wh[1]); tr=tr.reshape(wh[1],wh[0]); inn=tr>=0; dist,near=distance_transform_edt(inn),distance_transform_edt(~inn,return_indices=True,return_distances=False); ds=gaussian_filter(dist*G,2.2)
            px=np.clip(((P2[j]-lo)/G).astype(int),0,wh-1); tq=tr[near[0][px[:,1],px[:,0]],near[1][px[:,1],px[:,0]]]; a,b_,c_=(U[tq][:,i] for i in range(3)); e1,e2,e=b_-a,c_-a,P2[j]-a; de=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]; w1=(e[:,0]*e2[:,1]-e[:,1]*e2[:,0])/de; w2=(e1[:,0]*e[:,1]-e1[:,1]*e[:,0])/de; w=np.clip(np.stack([1-w1-w2,w1,w2],1),-.3,1.3); Vh=FT[f][tq]; ih=lambda a:(a[Vh]*w[:,:,None]).sum(1) if a.ndim>1 else (a[Vh]*w).sum(1)
            fx=(P2[j]-lo)/G-.5; i0=np.clip(fx.astype(int),0,wh-2); fr=np.clip(fx-i0,0,1); bd=ds[i0[:,1],i0[:,0]]*(1-fr[:,0])*(1-fr[:,1])+ds[i0[:,1],i0[:,0]+1]*fr[:,0]*(1-fr[:,1])+ds[i0[:,1]+1,i0[:,0]]*(1-fr[:,0])*fr[:,1]+ds[i0[:,1]+1,i0[:,0]+1]*fr[:,0]*fr[:,1]
            mj=m[j]; Ph[mj]=ih(q['P']); Nh[mj]=nrm(ih(q['N'])); PA=ih(h['PA']); c,s,al,y=ih(h['c']),ih(h['s']),ih(h['along']),ih(h['y']); part=h['part'][Vh[:,0]]; uvp=P2[j]
            cc,rr,hh=cloth(kind,part,PA,c,s,al,y,bd,uvp); col[mj]=cc; ro[mj]=rr; H[mj]=hh
        print(kind,round(time.time()-t0,1),flush=True)
    # ---- 装備：表から光線を当てて、いちばん手前の細かい形を写す
    G_=pickle.load(open(O+'gear.pkl','rb')); LB=pickle.load(open(O+'limb.pkl','rb')); HD=pickle.load(open(O+'head.pkl','rb')); AL=G_+LB+HD; deco=[q for q in AL if not q['lo']]; own=[q for q in AL if q['lo']]
    # 軽い形の部品の番号 → もとの部品（名前と順番で合わせる）
    cur={}; 
    def pack(L): 
        Vv=[];Ff=[];pi=[];oo=0
        for a,q in L: t=X.tri(q['F']); Vv.append(q['P']); Ff.append(t+oo); pi.append(np.full(len(t),a)); oo+=len(q['P'])
        return np.concatenate(Vv),np.concatenate(Ff),np.concatenate(pi)
    for a,q in enumerate(AL): 
        i,Fw=LW.weld(np.asarray(q['P'],float),q['F']); Nw=X.vnorm(np.asarray(q['P'],float)[i],Fw); kk=np.round(np.asarray(q['P'])*2e5).astype(np.int64); _,inv=np.unique(kk,axis=0,return_inverse=True); q['Nv']=Nw[inv.reshape(-1)]; q['st2']=q['st'] if q['st'] is not None else np.stack([q['P'][:,0]+q['P'][:,2],q['P'][:,1]],1)
    dk=[(a,q) for a,q in enumerate(AL) if not q['lo']]; ow=[(a,q) for a,q in enumerate(AL) if q['lo']]; oi=np.load(O+'low_own.npy')
    for k in range(2,len(names)):
        m=np.nonzero(pid==k)[0]
        if not len(m): continue
        a0=int(oi[k]); box=(Pl[m].min(0)-.02,Pl[m].max(0)+.02); near=[(a,q) for a,q in dk if (np.asarray(q['P']).max(0)>box[0]).all() and (np.asarray(q['P']).min(0)<box[1]).all()]; Vv,Ff,pi=pack([(a0,AL[a0])]+near); ms=trimesh.Trimesh(Vv,Ff,process=False); o=Pl[m]+Nl[m]*.0065; l,i,tf=ms.ray.intersects_location(o,-Nl[m],multiple_hits=False); ok=np.linalg.norm(l-o[i],axis=1)<.016; i,tf,l=i[ok],tf[ok],l[ok]
        hit=np.zeros(len(m),bool); hit[i]=True; rest=np.nonzero(~hit)[0]
        if len(rest): cp,_,ct=trimesh.proximity.closest_point(trimesh.Trimesh(AL[a0]['P'],X.tri(AL[a0]['F']),process=False),Pl[m][rest]); i=np.r_[i,rest]; tf=np.r_[tf,ct]; l=np.r_[l,cp]
        A_,B_,D_=Vv[Ff[tf]][:,0],Vv[Ff[tf]][:,1],Vv[Ff[tf]][:,2]; w=trimesh.triangles.points_to_barycentric(np.stack([A_,B_,D_],1),l); w=np.nan_to_num(np.clip(w,0,1),nan=.333); Nv=np.concatenate([AL[a]['Nv'] for a in [a0]+[a for a,_ in near]]); sv=np.concatenate([AL[a]['st2'] for a in [a0]+[a for a,_ in near]]); Nn=nrm((Nv[Ff[tf]]*w[:,:,None]).sum(1)); s2=(sv[Ff[tf]]*w[:,:,None]).sum(1); mi=m[i]; Ph[mi]=l; Nh[mi]=Nn; pt=pi[tf]
        for a in np.unique(pt): z=np.nonzero(pt==a)[0]; col[mi[z]],ro[mi[z]],me[mi[z]],H[mi[z]]=mat_gear(AL[a]['mat'],s2[z],l[z],Nn[z],AL[a]['name'])
    print('装備',round(time.time()-t0,1),flush=True)
    # ---- 向きの絵：three.js の計算（perturbNormal2Arb）と同じ枠で書く
    p0,p1,p2=(d['P'][T[:,i]] for i in range(3)); u0,u1,u2=(uv[T[:,i]] for i in range(3)); e1,e2=(p1-p0)[tt],(p2-p0)[tt]; d1,d2=(u1-u0)[tt],(u2-u0)[tt]; a=np.cross(e2,Nl); b2=np.cross(Nl,e1); Tt=a*d1[:,:1]+b2*d2[:,:1]; Bt=a*d1[:,1:]+b2*d2[:,1:]; L=np.sqrt(np.maximum((Tt**2).sum(1),(Bt**2).sum(1)))[:,None]; Tt/=L; Bt/=L; z=(Nh*Nl).sum(1); r=Nh-Nl*z[:,None]; g11,g22,g12=(Tt**2).sum(1),(Bt**2).sum(1),(Tt*Bt).sum(1); r1,r2=(r*Tt).sum(1),(r*Bt).sum(1); de=np.maximum(1e-6,g11*g22-g12**2); x=(r1*g22-r2*g12)/de; y=(r2*g11-r1*g12)/de; z=np.maximum(z,.12)
    img=np.zeros((S*S,),np.float32); msk=np.zeros(S*S,bool); msk[ii]=True; img[ii]=H; IM=img.reshape(S,S); MK=msk.reshape(S,S); pi_=np.full(S*S,-1); pi_[ii]=pid; PI=pi_.reshape(S,S)
    dx=np.where((np.roll(PI,-1,1)==PI)&(np.roll(PI,1,1)==PI),(np.roll(IM,-1,1)-np.roll(IM,1,1))/2,0).ravel()[ii]*ppm; dy=np.where((np.roll(PI,-1,0)==PI)&(np.roll(PI,1,0)==PI),(np.roll(IM,-1,0)-np.roll(IM,1,0))/2,0).ravel()[ii]*ppm
    x=x-np.clip(dx,-1.2,1.2)*z; y=y-np.clip(dy,-1.2,1.2)*z; nn=nrm(np.stack([x,y,z],1))
    # ---- まわりの物でできる陰（AO）：半分の細かさで計算して広げる
    st=max(1,S//1024); g=np.zeros((S,S),bool); g[::st,::st]=True; sel=np.nonzero(g.ravel()[ii])[0]; hi=[dict(P=np.load(O+f'p_{k}.npz')['P'],F=np.load(O+f'h_{k}.npz')['F']) for k in('jacket','pants')]+[q for q in G_+HD if (q['lo'] or q['name'] in('zip',)) and not q.get('opt')]+LB+[LW.mirror(q) for q in LB if q['lo']]+[LW.mirror(q) for q in G_ if q['w']=='knee_l']; np.savez(O+'ao_in.npz',P=Ph[sel],N=nrm(Nh[sel]*.6+Nl[sel]*.4)); pickle.dump([dict(P=np.asarray(q['P']),F=q['F']) for q in hi],open(O+'ao_m.pkl','wb')); import subprocess; NP=4; NR=int(os.environ.get('RAYS','40')); ps=[subprocess.Popen([sys.executable,os.path.abspath(__file__),'ao',str(k),str(NP),str(NR)]) for k in range(NP)]; [p.wait() for p in ps]; ao=np.mean([np.load(O+f'ao_{k}.npy') for k in range(NP)],0)
    A=np.full(S*S,np.nan,np.float32); A[ii[sel]]=ao; A=A.reshape(S,S)[::st,::st]; mm=~np.isnan(A); A0=np.where(mm,A,0); num=gaussian_filter(A0,.8); de_=gaussian_filter(mm.astype(np.float32),.8); A=np.where(de_>.02,num/np.maximum(de_,1e-3),1); A=zoom(A,st,order=1) if st>1 else A; ao=A.ravel()[ii]; print('陰',round(time.time()-t0,1),flush=True)
    # ---- しわの山は明るく、谷は暗く。下の方と、こすれる所に土ぼこり
    NX=np.zeros((S,S),np.float32); NY=NX.copy(); NX.ravel()[ii]=nn[:,0]; NY.ravel()[ii]=nn[:,1]; er=binary_erosion(MK,iterations=2); cv=np.zeros((S,S),np.float32)
    for sg,w in((1.2,.5),(3.0,1.1),(7.0,1.8)): k_=S/2048; a=gaussian_filter(NX,sg*k_); b_=gaussian_filter(NY,sg*k_); cv+=(np.gradient(a,axis=1)+np.gradient(b_,axis=0))*w*sg
    cv=(cv*er).ravel()[ii]; cv=np.clip(cv,-1,1); cl=pid<2; 
    k_=np.where(cl,.30,.42); col=col*(1+np.where(cv>0,cv*k_*1.2,cv*k_))[:,None]; ro=np.clip(ro-np.where(cl,0,.10*np.clip(cv,0,1)),.05,1)
    dn=fbm(Ph,14,4,77); lowd=np.clip((.42-Ph[:,1])/.42,0,1); du=np.clip(lowd**1.4*.75+.10,0,1)*sst(.38,.70,dn+.18*lowd-.10*cv)*.72; du=np.where(np.isin(d['mats'][pid],[MI['lens'],MI['lamp'],MI['patch']]),0,du); dc=hexc('8a7a5c'); col=col*(1-du[:,None])+dc*du[:,None]; ro=ro*(1-du)+.95*du
    big=fbm(Ph,5,3,91); col=col*(1+.16*(big-.5))[:,None]
    out=lambda a,ch:None
    C3=np.zeros((S*S,3),np.float32); N3=np.zeros((S*S,3),np.float32); M3=np.zeros((S*S,3),np.float32); C3[ii]=srgb(np.clip(col,0,1)); N3[ii]=nn*.5+.5; M3[ii]=np.stack([np.clip(ao,0,1),np.clip(ro,0,1),np.clip(me,0,1)],1); m8=msk.astype(np.uint8)
    for a in(C3,N3,M3): q=m8.copy(); a_=np.ascontiguousarray(a); _L.dilate(S,S,3,fp(a_),fp(q),12); a[:]=a_
    C3[C3.sum(1)==0]=[.3,.31,.22]; N3[N3.sum(1)==0]=[.5,.5,1]; M3[M3.sum(1)==0]=[1,.9,0]
    for a,nm in((C3,'c'),(N3,'n'),(M3,'m')): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8).reshape(S,S,3)).save(O+f'fuku_{nm}.png')
    print('できた',round(time.time()-t0,1))
def cloth(kind,part,PA,c,s,al,y,bd,uv):
    n=len(c); fine=fbm(np.c_[uv,np.zeros(n)],520,2,6); no=fbm(PA,55,3,5); col=camo(PA); u,v=uv[:,0],uv[:,1]; H=np.zeros(n)
    g=lambda t:np.abs(((t/.0062)%1)-.5)*.0062; rip=np.maximum(gs(.0031-g(u),.0006),gs(.0031-g(v),.0006)); H+=.00012*rip+(fine-.5)*.00018; col=col*(1+.10*(no-.5)*2+.09*(fine-.5)*2-.05*rip)[:,None]
    puck=fbm(np.c_[uv,np.zeros(n)],[150,150,1],2,9)-.5; dk=np.zeros(n); st_=np.zeros(n)
    def seam(d,along,ridge=.0008,stp=(.0035,.0085),pk=.0009): # 縫い目：重なりの段、2 本の糸、まわりの引きつれ
        nonlocal H,dk,st_
        H+=ridge*(sst(.0105,.0085,d)); H-=.0007*gs(d,.0009); H+=pk*puck*gs(d-.006,.012); dk=np.maximum(dk,.55*gs(d,.0012))
        for q in stp: a=stitch(d-q,along); H+=.0004*a-.0004*gs(d-q,.0016); st_=np.maximum(st_,a)
    def box(d,along,h=.0010,pk=.0007): # 縫い付けた布（ふちの段と糸）
        nonlocal H,dk,st_
        H+=h*sst(.0012,-.0012,d); H+=pk*puck*gs(d,.010); dk=np.maximum(dk,.5*gs(d-.0010,.0014))
        for q in(-.0040,-.0100): a=stitch(d-q,along); H+=.0004*a-.0004*gs(d-q,.0016); st_=np.maximum(st_,a)
    seam(bd,u+v)
    if kind=='jacket':
        i=(part==1)|(part==2); far=np.where(i,0,9.)
        box(rrect(c-.004,s-.150,.062,.068,.010)+far,c+s,.0004); fl=rrect(c-.004,s-.100,.064,.024,.006)+far; box(fl,c+s,.0012)
        uni=rrect(c-.004,s-.166,.0275,.0335,.004)+far; m=uni<0; 
        if m.any(): col[m]=samp(PT['p_unit'],((c-.004)/.055*(1 if True else 1)+.5)[m],(.5-(s-.166)/.067)[m])*(.9+.2*fine[m])[:,None]; H[m]=.0018+(fine[m]-.5)*.0004
        box(rrect(c+.030,s-.300,.062,.085,.020)+far,c+s,.0008); cu=np.where(i,(al-.885)*.262,9.); H+=.0004*sst(-.001,.001,np.where(i,cu,-1)); a=stitch(np.abs(cu)-.004,c); st_=np.maximum(st_,a); H+=.0004*a; dk=np.maximum(dk,.5*gs(cu,.0014))
        tab=rrect(c+.020,(al-.94)*.262,.036,.012,.004)+far; box(tab,c+s,.0016,.0002); t=(part==0); fr=t&(PA[:,2]>0); x=np.where(fr,PA[:,0],9.); H+=.0012*sst(.0195,.0180,np.abs(x)); dk=np.maximum(dk,.5*gs(np.abs(x)-.0195,.0013)); a=stitch(np.abs(x)-.0145,PA[:,1]); st_=np.maximum(st_,a); H+=.0004*a; H-=.0010*gs(x,.0015); dk=np.maximum(dk,.6*gs(x,.0013))
        yk=np.where(t,PA[:,1],9.); 
        for h_ in(1.462,): seam(np.abs(yk-h_),PA[:,0],.0005)
        bk=np.where(t&(PA[:,2]<0),PA[:,1]-1.345,9.); seam(np.abs(bk),PA[:,0],.0005); hem=np.where(t,PA[:,1]-.893,9.); a=stitch(np.abs(hem),PA[:,0]); st_=np.maximum(st_,a); H+=.0004*a-.0005*gs(hem,.0016)
    else:
        i=(part==3)|(part==4); far=np.where(i,0,9.); ou=np.where(i&(np.abs(s-.285)>.098),np.abs(c+.004),9.); seam(ou,s,.0006); box(rrect(c+.004,s-.285,.088,.098,.012)+far,c+s,.0010); fl=rrect(c+.004,s-.215,.091,.034,.008)+far; box(fl,c+s,.0016); 
        for q in(-.050,.042): tb=rrect(c-q,s-.236,.014,.010,.002)+far; box(tb,c+s,.0010,.0001)
        pl=np.where(i&(fl>.002)&(rrect(c+.004,s-.285,.088,.098,.012)<-.004),np.abs(c+.004)-.022,9.); H-=.0012*gs(pl,.0014); dk=np.maximum(dk,.45*gs(pl,.0016))
        box(rrect(c-.098,s-.415,.070,.125,.020)+far,c+s,.0008); cr=np.where(i,s-.80,9.); a=stitch(np.abs(cr),c); st_=np.maximum(st_,a); H+=.0004*a
    col=col*(1-.55*dk)[:,None]; th=hexc('8b8866'); col=col*(1-.55*st_[:,None])+th*.55*st_[:,None]; return col,.90+.05*(no-.5),H
def ao(k,N,rays):
    P=np.load(O+'ao_in.npz'); L=pickle.load(open(O+'ao_m.pkl','rb')); m=LW.tmesh(L); p,n=P['P'],P['N']; out=np.zeros(len(p)); d=LW.hemi(rays,3)[k::N]; t,b=LW.tbn(n); r=np.random.default_rng(k); a=r.uniform(0,6.28,len(p)); ca,sa=np.cos(a)[:,None],np.sin(a)[:,None]; t,b=t*ca+b*sa,b*ca-t*sa
    for q in d: dr=t*q[0]+b*q[1]+n*q[2]; o=p+n*.0016; l,i,_=m.ray.intersects_location(o,dr,multiple_hits=False); dd=np.linalg.norm(l-o[i],axis=1); h=np.zeros(len(p)); h[i]=np.clip(1-(dd/.16),0,1)**.7; out+=1-h
    np.save(O+f'ao_{k}.npy',(out/len(d)).astype(np.float32))
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='ao': ao(int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]))
    else: run()

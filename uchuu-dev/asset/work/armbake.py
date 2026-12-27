# 腕：Valve の手袋（BSD）を軍用の色に直し、計算で作った袖をつないで、1 枚の絵と 1 つの形にする
import bpy,numpy as np,math,json,cv2,ctypes,os,sys
from PIL import Image
from bake import fbm,worley,ss,lin,srgb,hx,unit,hemi,rays,cast,L,fp
base='/home/claude/valvesoftware/steamvr_unity_plugin/Assets/SteamVR/Models/'
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.fbx_import(filepath=base+'vr_glove_right_model_slim.fbx')
A=bpy.data.objects['Armature'];M=bpy.data.objects['vr_glove_right_slim']; g=lambda a:np.stack([a[...,0],a[...,2],-a[...,1]],-1)
GV=g(np.array([M.matrix_world@v.co for v in M.data.vertices])); me=M.data; me.calc_loop_triangles(); uvl=me.uv_layers[0].data
BN=['wrist_r','finger_thumb_0_r','finger_thumb_1_r','finger_thumb_2_r']+[f'finger_{f}_{q}_r' for f in('index','middle','ring','pinky') for q in('meta','0','1','2')]; par=[-1,0,1,2]+[p for i in range(4) for p in (0,4+i*4,5+i*4,6+i*4)]
J={b.name:g(np.array(A.matrix_world@b.head_local)) for b in A.data.bones}; pos=[J[n] for n in BN]
def axis(p0,p1,p2): c=np.cross(p1-p0,p2-p1); return c/np.linalg.norm(c)
ax=[None]*len(BN)
for f,(i0,e) in {'thumb':(1,'finger_thumb_r_end'),'index':(5,'finger_index_r_end'),'middle':(9,'finger_middle_r_end'),'ring':(13,'finger_ring_r_end'),'pinky':(17,'finger_pinky_r_end')}.items():
    a=axis(pos[i0],pos[i0+1],pos[i0+2]); b=axis(pos[i0+1],pos[i0+2],J[e]); m=unit((a+b)[None])[0]
    for k in range(3): ax[i0+k]=m
    if f!='thumb': ax[i0-1]=m
    print(f,'曲げ軸',np.round(a,2),np.round(b,2))
ax[0]=np.array([0,1.,0]); ends={f:J[f'finger_{f}_r_end'] for f in('thumb','index','middle','ring','pinky')}
# 手袋の頂点（位置＋UV で分ける）
nam={vg.index:vg.name for vg in M.vertex_groups}; W=np.zeros((len(GV),25))
for v in me.vertices:
    for q in v.groups:
        n=nam[q.group]
        if n in BN: W[v.index,BN.index(n)]+=q.weight
        elif q.weight>1e-4: W[v.index,0]+=q.weight
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
key={};gp=[];guv=[];gw=[];gt=[]
for t in me.loop_triangles:
    f=[]
    for l in t.loops:
        vi=me.loops[l].vertex_index;u=tuple(np.round(uvl[l].uv,5)); k=(vi,u)
        if k not in key: key[k]=len(gp);gp.append(GV[vi]);guv.append((u[0]*.5,1-u[1]));gw.append(W[vi])
        f.append(key[k])
    gt.append(f)
gp=np.array(gp);guv=np.array(guv);gw=np.array(gw);gt=np.array(gt)
def vnorm(P,T,grp=None):  # 同じ位置の頂点はなめらかにつなぐ
    fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); _,inv=np.unique(np.round(P*2e5).astype(np.int64),axis=0,return_inverse=True); inv=inv.reshape(-1); N=np.zeros((inv.max()+1,3))
    for i in range(3): np.add.at(N,inv[T[:,i]],fn)
    return unit(N[inv])
gn=vnorm(gp,gt)
# 袖：計算した細かい布を、しわを強めて使う
D=np.load('sleeve_a.npz')['V'].astype(np.float64); NV,NU=D.shape[:2]; pad=np.concatenate([D]*3,1); sm=np.stack([cv2.GaussianBlur(pad[...,k],(0,0),sigmaX=9,sigmaY=13,borderType=cv2.BORDER_REPLICATE) for k in range(3)],-1)[:,NU:2*NU]
D=np.stack([cv2.GaussianBlur(pad[...,k],(0,0),sigmaX=1.1,sigmaY=2.6,borderType=cv2.BORDER_REPLICATE) for k in range(3)],-1)[:,NU:2*NU]; jj=np.arange(NV)[:,None]; amp=1+1.25*ss(5,24,jj)*ss(NV-1,NV-16,jj); D=sm+(D-sm)*amp[...,None]
LF,LU=.262,.270; S1=LF+LU; sv=-.006+(S1+.006)*np.arange(NV)/(NV-1)
fold=np.zeros((NV,NU)); an=np.arange(NU)/NU*2*np.pi  # ひじの内側の細かなひだ
hiP=lambda V:cv2.resize(np.concatenate([V[:,-4:],V,V[:,:5]],1).astype(np.float32),((NU+9)*6,NV*6),interpolation=cv2.INTER_CUBIC)
SH=1024; US=.5
def grid(u,v,arr):  # u: 0..1（まわり）, v: 0..1（手首→肩）
    a=np.concatenate([arr[:,-3:],arr,arr[:,:4]],1).astype(np.float32); return cv2.remap(a,(u*NU+3).astype(np.float32),(v*(NV-1)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
yy,xx=np.mgrid[0:SH,0:SH]; U=(xx+.5)/SH; V=(yy+.5)/SH; margin=.012; Uw=(U-margin)/(1-2*margin)  # 左右に余白
sT=-.006+(S1+.006)*V
P3=grid(np.clip(Uw,-.02,1.02),V,D); R3=np.stack([np.cos(Uw*2*np.pi)*.052,np.sin(Uw*2*np.pi)*.054,-sT],-1).reshape(-1,3).astype(np.float32); R3=np.ascontiguousarray(R3)
nz=lambda f,o,s:fbm(R3,f,o,s).reshape(SH,SH)
# 迷彩：隊員の服と同じ 4 色
q=R3.copy(); q[:,0]+= (nz(45,3,5).reshape(-1)-.5)*.030; q[:,2]+=(nz(45,3,6).reshape(-1)-.5)*.030; q=np.ascontiguousarray(q.astype(np.float32)); F=lambda fx,fy,fz,s:fbm(q,(fx,fy,fz),3,s).reshape(SH,SH)
col=np.ones((SH,SH,3))*hx(0x5c6046); e=lambda a,t,w=.012:ss(t-w,t+w,a)[...,None]
m1=e(F(16,30,20,101),.53); m2=e(F(20,34,26,102),.565); m3=e(F(26,40,30,103),.60); m4=e(F(30,60,38,104),.655); col=col*(1-m1)+hx(0x77704e)*m1; col=col*(1-m2)+hx(0x3e4530)*m2; col=col*(1-m3)+hx(0x4a4032)*m3; col=col*(1-m4)+hx(0x2c2e24)*m4
circ=.335; Lm=S1+.006; um=Uw*circ; vm=V*Lm  # 布の上の長さ（m）
H=np.zeros((SH,SH))  # mm
H+=.10*np.maximum(np.exp(-((um/.0052%1-.5)/.10)**2),np.exp(-((vm/.0052%1-.5)/.10)**2)); H+=.10*(nz(1500,2,7)-.5)+.05*(nz(520,3,8)-.5)
def seam(d,w=.0011,h=.45,st=None,sw=.0036):  # 縫い目：段差と糸
    global H,col
    H+=h*np.exp(-(d/w)**2)
    if st is not None:
        for o in (-sw,sw):
            k=np.exp(-((d-o)/.00042)**2)*(ss(.18,.30,st/.0032%1)*ss(.92,.80,st/.0032%1)); H+=.22*k-.10*np.exp(-((d-o)/.0011)**2); col=col*(1-.45*k[...,None])+hx(0x6b6850)*.45*k[...,None]
seam(um-circ*.735,st=vm); hem=vm-.0225; H+=.35*ss(.0006,-.0006,hem); seam(hem+.0016,h=0,st=um,sw=.0); seam(vm-.004,h=0,st=um,sw=.0)
cen=(LF)/Lm; du=np.minimum(np.abs(Uw-.75),1-np.abs(Uw-.75))*circ; dv=np.abs(V-cen)*Lm; r=.012; bx=np.hypot(np.maximum(du-(.047-r),0),np.maximum(dv-(.075-r),0))-r  # ひじ当て
H+=.55*ss(.0008,-.0008,bx); seam(bx+.0032,h=0,st=um+vm,sw=.0); seam(bx+.0062,h=0,st=um+vm,sw=.0); col*=(1-.16*ss(.0008,-.0008,bx))[...,None]
# 袖口の面ファスナー
tu=np.abs((Uw-.30+.5)%1-.5)*circ; tab=np.maximum(tu-.034,np.abs(vm-.0125)-.0088); H+=.8*ss(.0006,-.0006,tab); seam(tab+.0022,h=0,st=um+vm,sw=.0)
# しわ・法線
h=.0009; nU=NU*1.0
def dP(du_,dv_): return grid(np.clip(Uw+du_,-.03,1.03),np.clip(V+dv_,0,1),D)
eu,ev=1/(NU*2.2),1/(NV*2.2); Tu=dP(eu,0)-dP(-eu,0); Tv=dP(0,ev)-dP(0,-ev); Nh=unit(np.cross(Tu,Tv)); 
sgn=np.sign((Nh*(P3-np.stack([np.zeros_like(U),grid(np.clip(Uw,0,1),V,np.repeat(D.mean(1,keepdims=True),NU,1))[...,1],grid(np.clip(Uw,0,1),V,np.repeat(D.mean(1,keepdims=True),NU,1))[...,2]],-1))).sum(-1).mean()); Nh*=sgn; print('外向き',sgn)
# 粗い形
na,nb=30,62; ia=np.linspace(0,1,na+1); jb=np.concatenate([[0],np.linspace(.012,1,nb)]); ga,gb=np.meshgrid(ia,jb); LP=grid(ga,gb,cv2.GaussianBlur(np.concatenate([D]*3,1),(0,0),sigmaX=1.0,sigmaY=1.0)[:,NU:2*NU]).astype(np.float64); LP[:,-1]=LP[:,0]
def lipring(k,z): c=LP[0].mean(0); R=LP[0].copy(); R[:,0]=c[0]+(R[:,0]-c[0])*k; R[:,1]=c[1]+(R[:,1]-c[1])*k; R[:,2]+=z; return R
LP=np.concatenate([lipring(.80,-.030)[None],lipring(.90,-.004)[None],lipring(.965,.0012)[None],LP]); gb=np.concatenate([np.full((1,na+1),.0),np.full((1,na+1),.0004),np.full((1,na+1),.0008),gb]); ga=np.concatenate([ga[:3],ga]); nr=LP.shape[0]
su=np.stack([US+(1-US)*(margin+(1-2*margin)*ga),gb*.998+.001],-1).reshape(-1,2); sp=LP.reshape(-1,3); idx=lambda j,i:j*(na+1)+i; st=[]
for j in range(nr-1):
    for i in range(na): a,b,c,d=idx(j,i),idx(j,i+1),idx(j+1,i+1),idx(j+1,i); st+=[(a,b,c),(a,c,d)] if (i+j)%2 else [(a,b,d),(b,c,d)]
st=np.array(st); fn=np.cross(sp[st[:,1]]-sp[st[:,0]],sp[st[:,2]]-sp[st[:,0]]); cc=sp[st].mean(1); ring=np.repeat(LP.mean(1),na+1,0); 
if (fn*(cc-ring[st[:,0]])).sum(1).mean()<0: st=st[:,::-1]
sn=vnorm(sp,st); s_of=np.concatenate([[0,0,0],-.006+(S1+.006)*jb]).repeat(na+1); sw=np.zeros((len(sp),25)); t2=ss(LF-.050,LF+.050,s_of); kn=[.030,.088,.146,.205]; [sw.__setitem__((slice(None),20+k),np.interp(s_of,kn,np.eye(4)[k])) for k in range(4)]; sw[:,24]=sw[:,23]*t2; sw[:,23]*=1-t2
# 粗い形の法線の空間へ、細かい布の法線を移す
LN=sn.reshape(nr,na+1,3)[3:]; Lp=LP[3:]; jbf=jb
def low(arr,Uq,Vq):
    y=np.interp(Vq[:,0],jbf,np.arange(len(jbf))); x=np.clip(Uq[0],0,1)*na; j0=np.clip(np.floor(y).astype(int),0,len(jbf)-2); i0=np.clip(np.floor(x).astype(int),0,na-1); fy=(y-j0)[:,None,None]; fx=(x-i0)[None,:,None]
    return (arr[j0][:,i0]*(1-fx)+arr[j0][:,i0+1]*fx)*(1-fy)+(arr[j0+1][:,i0]*(1-fx)+arr[j0+1][:,i0+1]*fx)*fy
nl=unit(low(LN,Uw,V)); tuL=dP(1/(NU*.5),0)-dP(-1/(NU*.5),0); tL=unit(tuL-nl*(tuL*nl).sum(-1,keepdims=True)); bL=np.cross(nl,tL); tvL=dP(0,.01)-dP(0,-.01); hand=np.sign((bL*tvL).sum(-1).mean()); bL*=hand; print('向き',hand)
nx=(Nh*tL).sum(-1); ny=(Nh*bL).sum(-1); nzv=np.maximum((Nh*nl).sum(-1),.2); sx,sy=nx/nzv,ny/nzv
H=cv2.GaussianBlur(H.astype(np.float32),(0,0),.6); px=circ/(1-2*margin)/SH*1000; py=Lm/SH*1000; dx=np.zeros_like(H);dy=np.zeros_like(H); dx[:,1:-1]=(H[:,2:]-H[:,:-2])/2/px; dy[1:-1]=(H[2:]-H[:-2])/2/py; sx=sx-dx; sy=sy-dy; l=1/np.sqrt(1+sx*sx+sy*sy); nmS=np.stack([sx*l*.5+.5,sy*l*.5+.5],-1)
# 袖の暗がり：細かい布から光線で
k=3; Pq=P3[::k,::k].reshape(-1,3); Nq=Nh[::k,::k].reshape(-1,3); tri=[]; ni,nj=SH//k,SH//k
gx=grid(*np.meshgrid(np.linspace(0,1,177),np.linspace(0,1,461)),D); a=gx[:-1,:-1];b=gx[:-1,1:];c=gx[1:,1:];d=gx[1:,:-1]; tr=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]); sc=rays(tr); rng=np.random.default_rng(1); ao=np.empty(len(Pq)); 
for i in range(0,len(Pq),40000): Dv=hemi(Nq[i:i+40000],40,rng); h_=cast(sc,np.repeat(Pq[i:i+40000]+Nq[i:i+40000]*6e-4,40,0),Dv.reshape(-1,3)).reshape(-1,40); ao[i:i+40000]=1-np.where(h_<.045,np.clip(1-h_/.045,0,1)**.6,0).mean(1)
ao=cv2.resize(cv2.GaussianBlur(ao.reshape(len(range(0,SH,k)),-1).astype(np.float32),(0,0),1.2),(SH,SH),interpolation=cv2.INTER_CUBIC); ao=np.clip(ao,0,1); print('袖の暗がり',ao.min(),ao.mean())
n1,n2,n3=nz(30,4,21),nz(190,4,22),nz(2100,2,23); col*=(1+(n1-.5)*.30+(n2-.5)*.22+(n3-.5)*.30)[...,None]; col*=(.80+.20*ss(.45,.95,ao))[...,None]; ds=ss(.55,.75,n1*.6+n2*.4)*.10; col=col*(1-ds[...,None])+np.array([.25,.20,.14])*ds[...,None]; edge=ss(.02,.09,cv2.GaussianBlur(H,(0,0),1.2)-cv2.GaussianBlur(H,(0,0),6)); col*=(1+.22*edge)[...,None]
roS=np.clip(.86+(n2-.5)*.12,.6,.97)
# 手袋の絵
gc=lin(np.asarray(Image.open(base+'Materials/vr_glove_color.jpg').convert('RGB'),np.float32)/255); gnm=np.asarray(Image.open(base+'Materials/vr_glove_normal.png').convert('RGB'),np.float32)/255
lum=gc@np.array([.3,.6,.1]); sat=(gc[...,2]-gc[...,0])/np.maximum(gc.max(-1),1e-4); bl=ss(.12,.30,sat)[...,None]; gc=gc*(1-bl)+np.clip(lum[...,None]*np.array([1.02,.96,.66])*1.05,0,1)*bl; gc=gc*np.array([1.0,.97,.90]); gc=np.clip(gc*.92,0,1)
yy2,xx2=np.mgrid[0:1024,0:1024]; Q=np.stack([xx2,yy2,xx2*0],-1).reshape(-1,3).astype(np.float32)/1024; Q=np.ascontiguousarray(Q); a1=fbm(Q,9,4,31).reshape(1024,1024); a2=fbm(Q,60,4,32).reshape(1024,1024); palm=ss(.60,.64,xx2/1024)*ss(.33,.40,yy2/1024); gr=np.clip(.76-.24*palm+(a2-.5)*.22+(a1-.5)*.12-.16*ss(.10,.30,lum)*(1-bl[...,0]),.32,.95); gc*=(1+(a1-.5)*.35+(a2-.5)*.25)[...,None]
vv=vnorm(gp,gt); gsc=rays(gp[gt]); Dv=hemi(vv,64,rng); h_=cast(gsc,np.repeat(gp+vv*4e-4,64,0),Dv.reshape(-1,3)).reshape(-1,64); gao=1-np.where(h_<.012,np.clip(1-h_/.012,0,1)**.6,0).mean(1); im=np.zeros((1024,1024,1),np.float32); trI=np.empty(1024*1024,np.int32); bc=np.zeros((1024*1024,2),np.float32); uvt=(guv*np.array([2,1]))[gt].reshape(-1).astype(np.float32).copy(); L.raster(1024,1024,len(gt),fp(uvt),fp(trI),fp(bc)); ii=np.where(trI>=0)[0]; tf=gt[trI[ii]]; I=np.zeros((1024*1024,1),np.float32); I[ii,0]=gao[tf[:,0]]*(1-bc[ii].sum(1))+gao[tf[:,1]]*bc[ii,0]+gao[tf[:,2]]*bc[ii,1]; mk=np.zeros(1024*1024,np.uint8); mk[ii]=1; L.dilate(1024,1024,1,fp(I),fp(mk),24); gA=np.where(mk>0,I[:,0],1).reshape(1024,1024); gA=np.clip(cv2.GaussianBlur(gA,(0,0),2),0,1)
cav=np.clip(1-ss(.0,.35,np.hypot(gnm[...,0]-.5,gnm[...,1]-.5)*2)*.25,0,1); gc*=cav[...,None]
C=np.concatenate([srgb(np.clip(gc,0,1)),srgb(np.clip(col,0,1))],1); Nn=np.concatenate([np.stack([gnm[...,0],1-gnm[...,1],gr],-1),np.concatenate([nmS,roS[...,None]],-1)],1); Mm=np.concatenate([np.stack([gA,gA*0,gA*0],-1),np.stack([ao,ao*0,ao*0],-1)],1)
sv_=lambda a,p,q,s:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p,quality=q,subsampling=s); sv_(C,'out/arm_c.jpg',90,0); sv_(Nn,'out/arm_n.jpg',90,0); sv_(cv2.resize(Mm.astype(np.float32),(1024,512),interpolation=cv2.INTER_AREA),'out/arm_m.jpg',88,0)
# 形をまとめて書き出す
P=np.concatenate([gp,sp]);N=np.concatenate([gn,sn]);UVv=np.concatenate([guv,su]);WW=np.concatenate([gw,sw]);T=np.concatenate([gt,st+len(gp)])
o=np.argsort(-WW,1)[:,:4]; w=np.take_along_axis(WW,o,1); w/=w.sum(1,keepdims=True); wq=np.round(w*255).astype(int); wq[:,0]+=255-wq.sum(1)
e1=P[T[:,1]]-P[T[:,0]];e2=P[T[:,2]]-P[T[:,0]];a=UVv[T[:,1]]-UVv[T[:,0]];b=UVv[T[:,2]]-UVv[T[:,0]];dt=a[:,0]*b[:,1]-b[:,0]*a[:,1];dt=np.where(np.abs(dt)<1e-14,1e-14,dt);tt=unit((e1*b[:,1:2]-e2*a[:,1:2])/dt[:,None]);bt=unit((e2*a[:,:1]-e1*b[:,:1])/dt[:,None]);tv=np.zeros_like(P);bv=np.zeros_like(P)
for i in range(3): np.add.at(tv,T[:,i],tt);np.add.at(bv,T[:,i],bt)
tv=unit(tv-N*(tv*N).sum(1,keepdims=True)); hd=np.where((np.cross(N,tv)*bv).sum(1)<0,-1,1); lo,hi=P.min(0),P.max(0);c=(lo+hi)/2;s=float((hi-lo).max()/2*1.0001)
pq=np.concatenate([np.round((P-c)/s*32767),np.zeros((len(P),1))],1).astype(np.int16);nq=np.concatenate([np.round(N*127),np.zeros((len(P),1))],1).astype(np.int8);tq=np.concatenate([np.round(tv*127),hd[:,None]*127],1).astype(np.int8);uq=np.round(np.clip(UVv,0,1)*65535).astype(np.uint16);ix=T.reshape(-1).astype(np.uint16)
bend=math.radians(72); RC=.050; tl=RC*math.tan(bend/2); elbow=[0,0,-LF]; dU=[0,math.sin(bend),-math.cos(bend)]
bones=[dict(n=n.replace('finger_','').replace('_r',''),p=par[i],x=[round(float(v),5) for v in pos[i]],a=[round(float(v),4) for v in ax[i]]) for i,n in enumerate(BN)]+[dict(n='twist',p=0,x=[0,0,0],a=[0,0,1]),dict(n='tw1',p=0,x=[0,0,0],a=[0,0,1]),dict(n='tw2',p=0,x=[0,0,0],a=[0,0,1]),dict(n='fore',p=0,x=elbow,a=[1,0,0]),dict(n='upper',p=23,x=elbow,a=[1,0,0])]
hj=json.dumps(dict(v=len(P),i=len(ix),i32=0,c=[float(x) for x in c],s=s,bones=bones,ends={k:[round(float(x),5) for x in v] for k,v in ends.items()},LF=LF,LU=LU,bend=bend,dU=dU)).encode(); hj+=b' '*((4-(len(hj)+4)%4)%4)
open('out/arm.bin','wb').write(np.uint32(len(hj)).tobytes()+hj+pq.tobytes()+nq.tobytes()+tq.tobytes()+uq.tobytes()+o.astype(np.uint8).tobytes()+wq.astype(np.uint8).tobytes()+ix.tobytes()); print('腕 頂点',len(P),'三角',len(T),[os.path.getsize('out/arm'+x)//1024 for x in('.bin','_c.jpg','_n.jpg','_m.jpg')])

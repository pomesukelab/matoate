# 骨の重み、頂点の奥まり、目の灯りの照り返し、木・垂れ苔・小物の置き場所を決めて、ゲームが読む形で書き出す。 python3 dress.py [前の nushi.bin]
# 前の物を渡すと、木と垂れ苔の場所をそのまま引き継ぐ（顔だけ直したときなど。表面から離れた物だけ取る）
import os,sys,time,json,gzip,struct,math,numpy as np,kit,sculpt,body
from body import B,BN,BP,BC,NB
OUT='/tmp/story/nu/'; T0=time.time(); log=lambda *a:print(round(time.time()-T0,1),*a,flush=True)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def weld(P): _,i,inv=np.unique(np.round(P*200).astype(np.int64),axis=0,return_index=True,return_inverse=True); return i,inv.ravel()
def weights(f,P,I): # 骨の重み：胴は前後の位置で、脚は部品との近さで分ける
    PA=f.PA; R=kit.bones(P,PA,NB,np.array([n[-1]=='L' for n in BN],np.int32)).astype(np.float64); tr=[B[k] for k in ('hip','sp1','sp2','chest','nk1','nk2')]; tl=[B[k] for k in ('tl1','tl2','tl3','tl4')]; hj=[B['head'],B['jaw']]
    limb=[B[k+s] for k in ('sc','ua','fa','hd','ht','th','sh','ft','tt') for s in 'LR']; dT=R[:,tr].min(1); dH=R[:,hj].min(1); dt=R[:,tl].min(1); D=np.concatenate([dT[:,None],dH[:,None],dt[:,None],R[:,limb]],1); D[:,3:5]+=2.0 # 肩甲骨は控えめに
    m=D.min(1,keepdims=True); s=np.full(D.shape[1],4.2); s[1]=5.; w=np.exp(-np.minimum((D-m)/s,40)); w/=w.sum(1,keepdims=True); W=np.zeros((len(P),NB)); z=P[:,2]
    J=[-999,-44,-18,10,44,68]; q=np.zeros((len(P),6)); a=np.ones(len(P))
    for k in range(6): # 胴の骨：つなぎ目で前後 13 m をなめらかに混ぜる
        lo=1. if k==0 else ss(J[k]-13,J[k]+13,z); hi=0. if k==5 else ss(J[k+1]-13,J[k+1]+13,z); q[:,k]=np.maximum(lo-hi,0)
    q/=q.sum(1,keepdims=True); W[:,tr]+=q*w[:,:1]
    L=(P-body.HC)@body.HM; yl=np.array([sculpt.lip(x,zz) for x,zz in zip(L[:,0],np.clip(L[:,2],8,62))]); j=ss(2,14,L[:,2])*(1-ss(-.6,.6,L[:,1]-yl)); j=np.where(L[:,2]<14,j*ss(-3,-10,L[:,1]),j); W[:,B['head']]+=w[:,1]*(1-j); W[:,B['jaw']]+=w[:,1]*j
    J=[999,-98,-127,-156]; q=np.zeros((len(P),4))
    for k in range(4): lo=1. if k==0 else ss(J[k]+11,J[k]-11,z); hi=0. if k==3 else ss(J[k+1]+11,J[k+1]-11,z); q[:,k]=np.maximum(lo-hi,0)
    q/=q.sum(1,keepdims=True); W[:,tl]+=q*w[:,2:3]
    for n,b in enumerate(limb): W[:,b]+=w[:,3+n]
    e=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); c=np.maximum(np.bincount(e[:,0],minlength=len(P)),1)[:,None]; cl=np.clip(1-R[:,[B['jaw']]].min(1)/1e9,0,1)
    keep=W[:,B['jaw']].copy(); lipz=(np.abs(L[:,1]-yl)<5)&(L[:,2]>16)&(w[:,1]>.6)
    for _ in range(5):
        N=np.stack([np.bincount(e[:,0],W[e[:,1],k],len(P)) for k in range(NB)],1)/c; N[lipz]=W[lipz]; W=W*.45+N*.55 # 口の線はぼかさない
    o=np.argsort(-W,1)[:,:4]; v=np.take_along_axis(W,o,1); v[v<.02]=0; v/=v.sum(1,keepdims=True); return W,o,v
def quant(v): # 合計 255 の整数に
    q=np.floor(v*255).astype(int); r=255-q.sum(1); q[:,0]+=r; return q.astype(np.uint8)
def hemi(n,rg): d=kit.unit(rg.normal(size=n.shape)); return kit.unit(d+n*1.02)
def main():
    D=np.load(OUT+'lo.npz'); f=sculpt.Form(); P,I,N,U,T,S=D['P'],D['I'].astype(np.int64),D['N'],D['U'],D['T'],D['S']; u,inv=weld(P); Pu,Nu,Iu=P[u],N[u],inv[I]; ray=kit.Ray(P,I); rg=np.random.default_rng(7); log('頂点',len(P),'重ねる前',len(u))
    Wf,bi,bw=weights(f,Pu,Iu); log('重み')
    ao=np.zeros(len(u)); O=Pu+Nu*.5
    bn=np.zeros((len(u),3))
    for k in range(200): dr=hemi(Nu,rg); v=~ray.occ(O,dr); ao+=v; bn+=dr*v[:,None]
    ao/=200; bn=kit.unit(bn+Nu*1e-3); ap=np.sqrt(np.clip(1-ao,0,1)); aC=np.concatenate([np.round(bn*127),np.round(ap*127)[:,None]],1).astype(np.int8)
    log('奥まり',ao.mean().round(2))
    d,oo,wr=sculpt.fieldp(Pu,*f.args(),0); rough=np.clip(.93-.24*wr[:,7]-.25*(wr[:,2]*ss(0,-6,-1.)),.3,1)
    # ---- 目：左右の写しをほどいて 1 つずつにする
    E=[]
    for k,e in enumerate(f.E):
        if e[7]>0:
            for sx in (1,-1): n=e[3:6]*[sx,1,1]; t=np.cross([0,1,0],n); E.append(dict(c=e[:3]*[sx,1,1],n=n,t=t/np.linalg.norm(t),r=e[6],h=1))
        else: E.append(dict(c=e[:3],n=e[3:6],t=e[9:12],r=e[6],h=0))
    gl=np.zeros(len(u)); gi=np.zeros(len(u),int)
    for k,e in enumerate(E):
        v=Pu-(e['c']+e['n']*e['r']*.6); l=np.linalg.norm(v,axis=1)+1e-6; s=l<e['r']*11; dr=v/l[:,None]; g=np.clip((e['r']*1.15/l),0,1)**1.35*ss(-.35,.55,(dr@e['n']))*np.clip(-(dr*Nu).sum(1)*.8+.35,0,1); g=np.where(s&(l>e['r']*.6),g*ss(e['r']*11,e['r']*5,l),0)
        i=np.where(g>.02)[0]
        if len(i): vis=ray.sc.run((Pu[i]+Nu[i]*.4).astype(np.float32),(-dr[i]).astype(np.float32),query='DISTANCE')>l[i]-e['r']*1.3; g2=np.zeros(len(u)); g2[i]=g[i]*vis; b=g2>gl; gl[b]=g2[b]; gi[b]=k
    log('照り返し',(gl>.05).sum())
    mi=np.array([sculpt.mouthin(*p,sculpt.HD) for p in Pu.astype(np.float64)]); m=mi[:,0]>.5; a=.50*(1-mi[:,1])**1.1+.10; ao[m]=np.maximum(ao[m],a[m]); jw=((Pu-body.HC)@body.HM)[:,1]; fd=kit.unit(body.HM@np.array([0,.25,1.])); bn[m]=fd; ap=np.sqrt(np.clip(1-ao,0,1)); aC=np.concatenate([np.round(bn*127),np.round(ap*127)[:,None]],1).astype(np.int8)
    g=ss(.10,.95,mi[:,1])*mi[:,0]; gl[m]=g[m]; gi[m]=95; rough[m]=.55; log('口の中',m.sum())
    # ---- 目の骨の重み：すぐ後ろの肌と同じに動く
    from scipy.spatial import cKDTree
    K=cKDTree(Pu); near=lambda p:(lambda i:(bi[i],quant(bw[i])))(K.query(p)[1])
    for e in E: a,b=near((e['c'])[None]); e['b']=a[0]; e['w']=b[0]
    # ---- 木
    tri=P[I]; A=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)/2; c=np.cumsum(A); n=60000; ti=np.searchsorted(c,rg.random(n)*c[-1]); r1,r2=np.sqrt(rg.random(n)),rg.random(n); q=(tri[ti,0]*(1-r1)[:,None]+tri[ti,1]*(r1*(1-r2))[:,None]+tri[ti,2]*(r1*r2)[:,None]); fn=kit.unit(np.cross(tri[ti,1]-tri[ti,0],tri[ti,2]-tri[ti,0]))
    d,oo,wr=sculpt.fieldp(q,*f.args(),0); nz=np.array([kit.fbm(x/26,y/26,z/26,2,91) for x,y,z in q]); up=fn[:,1]; EC=np.array([e['c'] for e in E]); EN=np.array([e['n'] for e in E]); ER=np.array([e['r'] for e in E]); HL=(q-body.HC)@body.HM; trees=[]; cell={}
    def put(p,h,kind,rad):
        k=tuple(np.floor(p/8).astype(int))
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                for dz in (-1,0,1):
                    for o,ro in cell.get((k[0]+dx,k[1]+dy,k[2]+dz),()):
                        if (o[0]-p[0])**2+(o[2]-p[2])**2+.3*(o[1]-p[1])**2<((rad+ro)*.5)**2: return False
        cell.setdefault(k,[]).append((p,rad)); trees.append((p,h,kind)); return True
    HT=[15,15,15,12,12,12,13,13]; cnt=[0,0,0]
    for i in range(n):
        p=q[i]; m=oo[i,1]; v=p-EC; l=np.linalg.norm(v,axis=1); fr=(v*EN).sum(1); lat=np.sqrt(np.maximum(l*l-fr*fr,0))
        if (l<ER*2.3+1.5).any() or ((fr>0)&(fr<26)&(lat<ER*1.6+1.6+fr*.10)&(p[1]<EC[:,1]+1)).any(): continue # 目の前はふさがない
        big=m*(wr[i,0]+wr[i,1]*.9+wr[i,6]*.8)
        if big>.42 and up[i]>.38 and nz[i]>-.26: # 背中の森
            t=rg.random(); con=nz[i]+rg.normal()*.10>-.03; kind=int(rg.integers(0,3)) if con and t<.88 else 3 if t>.93 else int(rg.integers(4,8)); h=rg.uniform(.62,1.02)*(1.05 if con else .92)*(.75+.25*ss(-.26,.1,nz[i])); cnt[0]+=put(p,h,kind,4.6 if con else 6.4)
        elif wr[i,2]>.7 and up[i]>.55 and HL[i,2]<40 and HL[i,1]>(24 if HL[i,2]>29 else 14): cnt[1]+=put(p,rg.uniform(.26,.48),3 if rg.random()<.45 else int(rg.integers(0,3)),3.4) # まゆと頭の上の小さな松
        elif (wr[i,3]+wr[i,4]*.4+wr[i,6]*.5+wr[i,0]*.4)>.5 and up[i]>.62 and p[1]>34 and rg.random()<.5: cnt[2]+=put(p,rg.uniform(.26,.55),int(rg.integers(0,8)),5.2) # 肩・もも・尾
    log('木',len(trees),cnt)
    # ---- 垂れ苔と根：張り出しの下、のど、あご（ひげ）
    moss=[]; sn=kit.unit(np.stack([np.gradient(f.G,axis=k)[tuple(np.clip(((q-f.go)/f.gh).astype(int),0,np.array(f.G.shape)-1).T)] for k in range(3)],1)); used=[]
    def hang(p,n,wd,ln,k,mn,m=None):
        m=n if m is None else m
        if any((p[0]-o[0])**2+(p[1]-o[1])**2+(p[2]-o[2])**2<mn*mn for o in used): return
        used.append(p); h=np.array([n[0],0,n[2]]); l=np.linalg.norm(h); h=h/l if l>.05 else np.array([0,0,1.]); q=p-kit.unit(np.asarray(m,float))*(.25+wd*.16); q[1]+=wd*.20; moss.append((q,h,wd,ln,k)) # 上のはしは岩の中に入れる
    o=rg.permutation(n)
    for i in o: # あごひげ
        L=HL[i]
        if wr[i,2]>.6 and L[1]<-17 and L[2]>13 and up[i]<-.10 and fn[i,1]<-.1: g=ss(14,52,L[2]); hang(q[i],q[i]-hwc(L),rg.uniform(3.4,6.0),rg.uniform(6,10)+8*g*rg.random()+4*g,int(rg.integers(0,3)),3.0,fn[i])
    nb=len(moss)
    for i in o:
        if wr[i,2]>.6 and -11<HL[i,1]-sculpt.lip(HL[i,0],min(max(HL[i,2],8),62))<-3 and HL[i,2]>20 and abs(fn[i,1])<.5 and rg.random()<.5: hang(q[i],fn[i],rg.uniform(2.6,4.4),rg.uniform(4,8),int(rg.integers(0,3)),4.2)
    for i in o:
        if (wr[i,0]+wr[i,1])>.6 and 52<q[i,1]<86 and -.75<fn[i,1]<-.02 and sn[i,1]<.25: hang(q[i],fn[i],rg.uniform(4,8),rg.uniform(6,15),int(rg.integers(0,4)),6.4)
    for i in o:
        if (wr[i,3]+wr[i,4]+wr[i,6])>.6 and 22<q[i,1]<70 and -.8<fn[i,1]<-.15 and rg.random()<.6: hang(q[i],fn[i],rg.uniform(2.5,5),rg.uniform(4,9),int(rg.integers(0,4)),7.5)
    log('垂れ苔',len(moss),'ひげ',nb)
    # ---- 書き出し
    v=len(P); ce=(P.max(0)+P.min(0))/2; sc=float(np.abs(P-ce).max()); Q=np.zeros((v,4),np.int16); Q[:,:3]=np.round((P-ce)/sc*32767); Nq=np.zeros((v,4),np.int8); Nq[:,:3]=np.round(N*127); Tq=np.zeros((v,4),np.int8); Tq[:,:3]=np.round(T*127); Tq[:,3]=S*127; Uq=np.round(np.clip(U,0,1)*65535).astype(np.uint16)
    aL=np.stack([ao*255,rough*255,gl*255,gi],1)[inv].round().astype(np.uint8); BI=bi[inv].astype(np.uint8); BW=quant(bw)[inv]; lod=[]; idx=[]; o=0
    jaw=Wf[:,B['jaw']][inv]; up=(Wf[:,B['head']]+Wf[:,B['nk2']])[inv]; HP=(P-body.HC)@body.HM; fr=HP[:,2]>25
    def cutlip(x): # 上下のくちびるをまたぐ三角形を取る（口を開けたときに、すじになって伸びるため）
        j=jaw[x]; f=fr[x].all(1); c=f&(j.max(1)>.62)&(j.min(1)<.38); return x[~c]
    for k in ('I','I1','I2','I3'): x=cutlip(D[k].astype(np.uint32)); print('またぐ',len(D[k])-len(x)); x=x.ravel(); lod.append([o,len(x)]); idx.append(x); o+=len(x)
    pack=lambda L,k:np.array(L)
    tp=np.array([t[0]-[0,.5,0] for t in trees]); ta,tb=near(tp); mp=np.array([m[0] for m in moss]); ma,mb=near(mp); r3=lambda a:[round(float(x),3) for x in np.asarray(a).ravel()]
    tx=np.load(OUT+'tex2048.npz')['C']; tn=tx.shape[0]
    def lid(e): # まぶたの色：目のまわりの岩の色の平均
        d=np.linalg.norm(P-e['c'],axis=1); k=np.where((d>e['r']*1.15)&(d<e['r']*2.6))[0]; k=k if len(k)>3 else np.argsort(d)[:8]; uv=U[k]; x=np.clip((uv[:,0]*tn).astype(int),0,tn-1); y=np.clip((uv[:,1]*tn).astype(int),0,tn-1); c=tx[y,x,:3].astype(float); return c.mean(0)*(1 if tx.dtype==np.uint8 else 255)
    H=dict(v=v,s=sc,c=r3(ce),i=o,lod=lod,bn=BN,bp=[int(x) for x in BP],bc=[r3(c) for c in BC],eyes=[[*r3(e['c']),*r3(e['n']),*r3(e['t']),round(float(e['r']),2),int(e['h']),*[int(x) for x in e['b']],*[int(x) for x in e['w']],*[int(x) for x in lid(e)]] for e in E],
      trees=[[*r3(p),round(float(h),3),int(k),round(float(rg.uniform(0,6.283)),2),*[int(x) for x in a],*[int(x) for x in b]] for (p,h,k),a,b in zip([(x,t[1],t[2]) for x,t in zip(tp,trees)],ta,tb)],
      moss=[[*r3(p),round(float(math.atan2(h[0],h[2])),3),round(float(wd),2),round(float(ln),2),int(k),*[int(x) for x in a],*[int(x) for x in b]] for (p,h,wd,ln,k),a,b in zip(moss,ma,mb)],head=dict(c=r3(body.HC),m=r3(body.HM)))
    if len(sys.argv)>1:
        b=gzip.decompress(open(sys.argv[1],'rb').read()); O=json.loads(b[4:4+struct.unpack('<I',b[:4])[0]])
        for k,up_,lim in (('trees',.5,1.3),('moss',0.,99.)): q=np.array([t[:3] for t in O[k]],float)+[0,up_,0]; d=np.abs(sculpt.fieldp(q,*f.args(),0)[0]); L=(q-body.HC)@body.HM; no=(np.abs(L[:,0])<27)&(L[:,1]>9)&(L[:,1]<24)&(L[:,2]>29)&(k=='trees'); H[k]=[t for t,x,n_ in zip(O[k],d,no) if x<lim and not n_]; log('引き継ぐ',k,len(H[k]),'/',len(O[k]),'離れ',np.percentile(d,[50,95,100]).round(2))
    js=json.dumps(H,separators=(',',':')).encode(); js+=b' '*((-(4+len(js)))%4); raw=struct.pack('<I',len(js))+js+Q.tobytes()+Nq.tobytes()+Tq.tobytes()+Uq.tobytes()+aL.tobytes()+aC[inv].tobytes()+BI.tobytes()+BW.tobytes()+np.concatenate(idx).tobytes(); open(OUT+'nushi.bin','wb').write(gzip.compress(raw,9)); log('書き出し',len(raw),'→',len(gzip.compress(raw,9)))
def hwc(L): return body.HC+body.HM@np.array([0,-14.,L[2]*.6])
def pics(): # 絵を書き出す：パソコンと VR は 2048、スマホは 1024
    import os; from PIL import Image
    X=np.load(OUT+'tex2048.npz'); os.makedirs(OUT+'p',exist_ok=True)
    for k,q in (('C',88),('M',90)):
        im=Image.fromarray(X[k]); n='nu_c.jpg' if k=='C' else 'nu_n.jpg'; im.save(OUT+n,quality=q,subsampling=1 if k=='C' else 0); im.resize((1024,1024),Image.BOX).save(OUT+'p/'+n,quality=q,subsampling=1 if k=='C' else 0)
if __name__=='__main__':
    main(); pics(); print([(f,os.path.getsize(OUT+f)) for f in ('nushi.bin','nu_c.jpg','nu_n.jpg','p/nu_c.jpg','p/nu_n.jpg','nu_a.webp','nu_d.jpg')])

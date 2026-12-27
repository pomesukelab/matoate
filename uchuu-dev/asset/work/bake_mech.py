# 敵の機械の焼き付け：形（mechs.py → mkw.py）→ 絵と形 → 距離別の粗い形（mech_lod.mjs）→ out/en/<名前>.bin と絵
import sys,os,subprocess,cv2,numpy as np
import bake_veh as b
PA=dict(paint=('accent',),camo=0,fade=[.34,.33,.30],mat={'olive':((.105,.112,.112),.52,.10),'accent':((.300,.292,.265),.50,.05),'dark':((.030,.031,.033),.50,.55),'steel':((.17,.165,.155),.36,.9),'warn':((.52,.26,.025),.45,0),'glow':((.9,.1,.05),.25,0),'hot':((.9,.2,.03),.5,0)})
b.CF.update(DRONE=dict(PA,kind='tur',sc=.60),ROBOT=dict(PA,kind='hull',sc=.45,mud=(.42,.02),soot=[(-.25,2.62,-.80,.12),(.25,2.62,-.80,.12)]))
def tex(k,src,out):
    for d,q,Q in (('',dict(c=1024,n=1024,m=512),88),('p/',dict(c=1024,n=512,m=256),80)): # p/ はスマホ用。通信量を減らす
        os.makedirs(out+'/'+d,exist_ok=True)
        for e in 'cnm':
            im=cv2.imread(f'{src}/{k}_{e}.jpg'); s=q[e]; im=cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA) if im.shape[0]!=s else im
            cv2.imwrite(f'{out}/{d}{k}_{e}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,Q if e!='m' else min(Q,84),cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_420 if e=='c' else cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
# ---- 遠くの形の絵：粗い形の面から細かい形へ線を飛ばし、当たった所の色・向き・つやを写し取る（S×S の小さな絵に 2 段ぶん）
def readbin(f):
    import json; d=open(f,'rb').read(); n=int(np.frombuffer(d,np.uint32,1)[0]); h=json.loads(d[4:4+n]); o=4+n; v=h['v']; t=lambda ty,c:np.frombuffer(d,ty,v*c,o).reshape(v,c)
    P=t(np.int16,4); o+=v*8; N=t(np.int8,4); o+=v*4; T=t(np.int8,4); o+=v*4; U=t(np.uint16,2); o+=v*4; I=np.frombuffer(d,np.uint32 if h['i32'] else np.uint16,h['i'],o).reshape(-1,3).astype(np.int64)
    return h,P[:,:3]/32767*h['s']+np.array(h['c']),P[:,3],b.unit(N[:,:3]/127.),T/127.,U/65535.,I
def low(k,src,S=512):
    h,P,_,N,T,U,I=readbin(f'{src}/{k}.bin'); im={e:cv2.imread(f'{src}/{k}_{e}.jpg')[...,::-1].astype(np.float32)/255 for e in 'cnm'}; A=[np.load(f'geo/{k}{l}.npz') for l in(2,3)]
    p=np.concatenate([a['pos'].reshape(-1,3,3) for a in A]); n=np.concatenate([a['nor'].reshape(-1,3,3) for a in A]); lv=np.concatenate([np.full(len(a['mat']),i) for i,a in enumerate(A)]); ex=np.concatenate([a['part'].astype(np.int64) for a in A])+100*lv+1000*np.concatenate([a['piece'] for a in A])
    v,n,exv,uv,F,ok,info=b.unwrap(p,n,ex,S,pad=2); F=F.astype(np.int64); part=exv%100; lev=(exv//100)%10
    tri=np.empty(S*S,np.int32); bc=np.zeros((S*S,2),np.float32); uvt=np.ascontiguousarray(uv[F].reshape(-1),np.float32); b.L.raster(S,S,len(F),b.fp(uvt),b.fp(tri),b.fp(bc)); ii=np.where(tri>=0)[0]; f=F[tri[ii]]; w=np.stack([1-bc[ii].sum(1),bc[ii,0],bc[ii,1]],1)[...,None]; X=(v[f]*w).sum(1); Nn=b.unit((n[f]*w).sum(1))
    e1=v[F[:,1]]-v[F[:,0]]; e2=v[F[:,2]]-v[F[:,0]]; a_=uv[F[:,1]]-uv[F[:,0]]; b_=uv[F[:,2]]-uv[F[:,0]]; dt=a_[:,0]*b_[:,1]-b_[:,0]*a_[:,1]; dt=np.where(np.abs(dt)<1e-14,1e-14,dt); Tf=b.unit((e1*b_[:,1:]-e2*a_[:,1:])/dt[:,None]); Bf=b.unit((e2*a_[:,:1]-e1*b_[:,:1])/dt[:,None]); tv=np.zeros_like(v); bv=np.zeros_like(v)
    for i in range(3): np.add.at(tv,F[:,i],Tf); np.add.at(bv,F[:,i],Bf)
    tv=b.unit(tv-n*(tv*n).sum(1,keepdims=True)); hs=np.where((np.cross(n,tv)*bv).sum(1)<0,-1.,1.)
    # 外側から内へ：いちばん近い面を使う
    fn=b.unit(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])); sc=b.rays(P[I]); best=np.full(len(X),1e9); hit=np.zeros(len(X),np.int64); bu=np.zeros((len(X),2))
    for o in(.30,.12,.04):
        r=sc.run((X+Nn*o).astype(np.float32),(-Nn).astype(np.float32),output=1); d=np.abs(r['tfar']-o); g=(r['primID']>=0)&(r['tfar']<o+.35)&((fn[r['primID']]*Nn).sum(1)>.15)&(d<best); best[g]=d[g]; hit[g]=r['primID'][g]; bu[g]=np.stack([r['u'],r['v']],1)[g]
    g=best<1e8; W=np.stack([1-bu.sum(1),bu[:,0],bu[:,1]],1)[...,None]; t=I[hit]; u=(U[t]*W).sum(1)
    def sam(a): H=a.shape[0]; x=(u[:,0]*H-.5).astype(np.float32); y=(u[:,1]*H-.5).astype(np.float32); return np.concatenate([cv2.remap(a,x[i:i+30000].reshape(1,-1),y[i:i+30000].reshape(1,-1),cv2.INTER_LINEAR)[0] for i in range(0,len(x),30000)])
    bl=lambda a:cv2.GaussianBlur(a,(0,0),1.3*a.shape[0]/2048); C,Q,M=sam(bl(im['c'])),sam(bl(im['n'])),sam(bl(im['m'])); M[:,2]=np.clip((M[:,2]-.35)/.40,0,1); hn=b.unit((N[t]*W).sum(1)); ht=b.unit((T[t][...,:3]*W).sum(1)); hw=np.sign(T[t[:,0],3]); q=Q[:,:2]*2-1.004; O=b.unit(ht*q[:,:1]+np.cross(hn,ht)*hw[:,None]*q[:,1:2]+hn*np.sqrt(np.maximum(.04,1-(q**2).sum(1)))[:,None])
    lt=b.unit((tv[f]*w).sum(1)); lb=np.cross(Nn,lt)*hs[f[:,0]][:,None]; nx=(O*lt).sum(1).clip(-.8,.8); ny=(O*lb).sum(1).clip(-.8,.8)
    # 光る目は細くて、縮めると消える。光る面だけに、少しずらした線も飛ばし、太らせて写す
    at=lambda a,u:a[(u[...,1]*a.shape[0]).astype(int).clip(0,a.shape[0]-1),(u[...,0]*a.shape[1]).astype(int).clip(0,a.shape[1]-1)]; gt=np.where((at(im['m'],U)[I][...,2]>.6).all(1))[0]; gs=b.rays(P[I[gt]]); glow=np.zeros(len(X),bool)
    e_=b.unit(np.cross(Nn,np.where(np.abs(Nn[:,1:2])<.9,[[0.,1,0]],[[1.,0,0]]))); f_=np.cross(Nn,e_)
    for q_ in range(9): of=(e_*np.cos(q_*np.pi/4)+f_*np.sin(q_*np.pi/4))*(.022 if q_<8 else 0); r=gs.run((X+Nn*.3+of).astype(np.float32),(-Nn).astype(np.float32),output=1); glow|=(r['primID']>=0)&(r['tfar']<.6)&((fn[gt][r['primID']]*Nn).sum(1)>.35)
    M[glow,2]=1; C[glow]=at(im['c'],U[I[gt]].mean(1)).mean(0); g|=glow; print(k,'光る所の点',int(glow.sum()))
    miss=~g; C[miss]=b.srgb(np.array([.05,.05,.05])); nx[miss]=ny[miss]=0; M[miss]=[.5,.3,0]; Q[miss,2]=.6
    def canvas(a):
        a=a.reshape(len(ii),-1).astype(np.float32); Z=np.zeros((S*S,a.shape[1]),np.float32); Z[ii]=a; mk=np.zeros(S*S,np.uint8); mk[ii]=1; Z=np.ascontiguousarray(Z); b.L.dilate(S,S,a.shape[1],b.fp(Z),b.fp(mk),10); return Z.reshape(S,S,-1)
    J=dict(c=canvas(C),n=canvas(np.stack([nx*.5+.502,ny*.5+.502,Q[:,2]],1)),m=canvas(M))
    for e in 'cnm': z=J[e][...,::-1]; z=np.dstack([z[...,0].reshape(S//2,2,S//2,2).max((1,3)),cv2.resize(z[...,1:],(S//2,S//2),interpolation=cv2.INTER_AREA)]) if e=='m' else z; cv2.imwrite(f'out/en/{k}_l{e}.jpg',(z.clip(0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,82]+([cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444] if e=='m' else []))
    b.write(k+'_lo',v.astype(np.float32),n.astype(np.float32),uv,F,(part+100*lev).astype(np.int32),src,{},0); print(k,'粗い形',[int((lev[F[:,0]]==i).sum()) for i in(0,1)],'写せなかった所',f'{miss.mean():.3f}')
if __name__=='__main__':
    T='/tmp/mech'
    for k in [x for x in sys.argv[1:] if x!='lo']:
        if 'lo' in sys.argv: low(k,T); subprocess.check_call(['node','mech_lod.mjs',k]); continue # 粗い形だけやり直す
        b.run(k,2048,T); tex(k,T,'out/en'); low(k,T); subprocess.check_call(['node','mech_lod.mjs',k])

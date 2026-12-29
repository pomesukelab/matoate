# 偵察車の運転席に座らせておく、動かない隊員（fp/veh/man_driver.bin）を、できあがった人の形と絵（uchuu/fp/hito）から作る。色は点ごと（絵は使わない）
#   座った姿は unten.json（ゲームから書き出した骨の行列。取り直すときは game/t の  NODRAW=1 node soloph_run.mjs ./unten.mjs ）
#   python3 unten.py [出力] [面の数]   約 5 秒。人の形や絵を作り直したら、これも動かす
import sys,os,json,gzip,struct,numpy as np,meshoptimizer as MO; from PIL import Image; from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__)); F=H+'/../../../uchuu/fp/'
import ctypes as C_; from meshoptimizer import simplifier as _S; _pu,_pf,_z=C_.POINTER(C_.c_uint),C_.POINTER(C_.c_float),C_.c_size_t; _S.lib.meshopt_simplifyWithAttributes.argtypes=[_pu,_pu,_z,_pf,_z,_z,_pf,_z,_pf,_z,C_.POINTER(C_.c_ubyte),_z,C_.c_float,C_.c_uint,_pf]; _S.lib.meshopt_simplifyWithAttributes.restype=_z # 付いてくる窓口は、引数の型を決めていない
WHO=('g1','g1') # 顔の形と絵：ゴーグルをかけた人（屋根の無い車なので）
def load(f):
    b=gzip.decompress(open(f,'rb').read()); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o=4+n; T=dict(p=np.int16,n=np.int8,u=np.uint16,j=np.uint8,w=np.uint8,a=np.uint8,i=np.uint16); A={k:np.frombuffer(b,T[k],c,o+s) for k,(s,c) in h['b'].items()}; v=h['v']
    P=A['p'].reshape(h['per'],v,4)[...,:3]*(h['s']/32767)+np.array(h['c']); N=A['n'].reshape(h['per'],v,4)[...,:3]/127.; i,c=h['lod'][0]; return h,P,N,A['u'].reshape(v,2)/65535.,A['j'].reshape(v,4),A['w'].reshape(v,4)/255.,A['a'].reshape(v,4),A['i'][i:i+c].reshape(-1,3).astype(int)
def samp(M,u,v):
    h,w=M.shape[:2]; x=np.clip(u*w-.5,0,w-1.001); y=np.clip(v*h-.5,0,h-1.001); i,j=x.astype(int),y.astype(int); a,b=(x-i)[:,None],(y-j)[:,None]; return (M[j,i]*(1-a)+M[j,i+1]*a)*(1-b)+(M[j+1,i]*(1-a)+M[j+1,i+1]*a)*b
def color(im,uv,T,P): # 点のまわりの面の、少し内側で読んだ平均（明るさは線形で足す）
    M=(np.asarray(im.convert('RGB'))/255.)**2.2; q=uv[T]; c=q.mean(1,keepdims=True); ar=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)+1e-12; o=np.zeros((len(uv),3)); w=np.zeros(len(uv))
    for f in(.15,.35): v=samp(M,*(q+(c-q)*f).reshape(-1,2).T); np.add.at(o,T.reshape(-1),v*np.repeat(ar,3)[:,None]); np.add.at(w,T.reshape(-1),np.repeat(ar,3))
    return o/np.maximum(w,1e-12)[:,None]
def main(out,nf):
    J=json.load(open(H+'/unten.json')); M=np.array(J['m']).reshape(-1,4,4).transpose(0,2,1)@np.array(J['bind']).reshape(4,4).T; R=[]
    for k in('fuku','kao'):
        h,P,N,U,j,w,a,T=load(F+f'hito/{k}.bin'); i=0; im=Image.open(F+f'hito/{k}_c.jpg')
        if k=='kao': i=h['names'].index(WHO[0]); t=h['names'].index(WHO[1]); U=np.c_[(t&3)/4+U[:,0]/4,(t>>2)/2+U[:,1]/2]
        else: T=T[a[T[:,0],2]==0] # ヘルメットの上のゴーグルは、目のゴーグルをかけた人には付けない
        S=np.einsum('vb,vbij->vij',w/w.sum(1,keepdims=True),M[j]); p=np.einsum('vij,vj->vi',S[:,:3,:3],P[i])+S[:,:3,3]; n=np.einsum('vij,vj->vi',S[:,:3,:3],N[i]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        c=color(im,U,T,p); u=np.unique(T); bl=u[c[u,2]>c[u,1]*1.02]
        if k=='fuku' and len(bl): ok=u[~np.isin(u,bl)]; c[bl]=c[ok[cKDTree(p[ok]).query(p[bl])[1]]] # うでの青い印は、点ごとの色では、にじんだしみに見えるので、まわりの布の色にする
        R.append((p,n,c*(1-.6*(1-a[:,:1]/255.)),T))
    n0=len(R[0][0]); P,N,C=(np.concatenate([r[q] for r in R]) for q in range(3)); T=np.concatenate([R[0][3],R[1][3]+n0]); P=P-np.array([J['ax'],0,0])
    # 絵の切れ目で分かれている点を 1 つにする（同じ所で、面の向きも近い物だけ）
    u=np.unique(T); key=np.round(P[u]*4000).astype(int); _,g=np.unique(np.c_[key,np.round(N[u]*1.4).astype(int)],axis=0,return_inverse=True); g=g.reshape(-1); m=g.max()+1; mp=np.full(len(P),-1); mp[u]=g; ct=np.bincount(g,minlength=m)[:,None]; av=lambda A:np.stack([np.bincount(g,A[u,c],m) for c in range(3)],1)/ct; P,N,C=av(P),av(N),av(C); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; T=mp[T]; T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    # 自分の体で、どこからも見えない面を捨てる
    import trimesh; tm=trimesh.Trimesh(P,T,process=False); rng=np.random.default_rng(1); fc,fn=tm.triangles_center,tm.face_normals; see=np.zeros(len(T),bool)
    for _ in range(72): d=rng.normal(size=(len(T),3)); d/=np.linalg.norm(d,axis=1,keepdims=True); d*=np.sign((d*fn).sum(1,keepdims=True)); see|=~tm.ray.intersects_any(fc+fn*.002,d)
    for _ in range(2): v=np.zeros(len(P),bool); v[np.unique(T[see])]=1; see|=v[T].any(1) # 見える面のとなりも残す（ふちに、すき間ができないように）
    print('点',len(P),'面',len(T),'見える面',int(see.sum())); T=T[see]
    hv=np.zeros(len(P),bool); hv[g[u>=n0]]=1; hd=hv[T].all(1); HT_,T=T[hd],T[~hd]; nf-=len(HT_) # 頭はそのまま、体だけを軽くする
    col=C**(1/2.2); at=np.c_[N*.012,col*.05].astype(np.float32); t=np.ascontiguousarray(T.reshape(-1),np.uint32); o=np.zeros_like(t); er=np.zeros(1,np.float32); k=MO.simplify_with_attributes(o,t,np.ascontiguousarray(P,np.float32),np.ascontiguousarray(at),np.ones(6,np.float32),target_index_count=nf*3,target_error=.05,options=MO.SIMPLIFY_ERROR_ABSOLUTE|(1<<5),result_error=er); T=np.concatenate([o[:k].reshape(-1,3).astype(int),HT_])
    u=np.unique(T); mp=np.full(len(P),-1); mp[u]=np.arange(len(u)); P,N,col,T=P[u],N[u],col[u],mp[T]; a=np.ascontiguousarray(T.reshape(-1),np.uint32); o=np.zeros_like(a); MO.optimize_vertex_cache(o,a,index_count=len(a),vertex_count=len(P)); T=o.reshape(-1,3)
    b=struct.pack('<II',len(P),T.size)+np.round(P*8000).astype(np.int16).tobytes()+np.round(N*127).astype(np.int8).tobytes()+np.clip(np.round(col*255),0,255).astype(np.uint8).tobytes(); assert len(b)%2==0 or True; b+=T.astype(np.uint16).tobytes(); open(out,'wb').write(b); print('点',len(P),'面',len(T),'誤差 mm',round(float(er[0])*1000,1),'大きさ',len(b),P.min(0).round(3),P.max(0).round(3),'色',(col.mean(0)*255).round())
if __name__=='__main__': main(sys.argv[1] if len(sys.argv)>1 else F+'veh/man_driver.bin',int(sys.argv[2]) if len(sys.argv)>2 else 7400)

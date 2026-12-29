# ゲームが読むファイルを書く：形（gzip の bin）と絵。体と装備は全員で同じ、頭は人ごと。python3 out.py 出力先 [絵の大きさ]
# 作業用の姿勢（W）で作った形を、ゲームの骨の元の姿勢（手を広げた形）へ戻す
import sys,os,json,gzip,struct,time,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import rig as R, wear as WE, mesh as X, low as LW, meshoptimizer as MO
from kit import nrm
from bake_h import raster,lin,srgb,samp,_L,fp
from PIL import Image
O='/home/claude/hito/'
def top4(W): i=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,i,1); w=w/w.sum(1,keepdims=True); q=np.floor(w*255+.5).astype(int); q[:,0]+=255-q.sum(1); return i.astype(np.uint8),q.astype(np.uint8)
def lodsets(P,N,uv,T,rat,errs,extra=None,lock=None,far=()):
    at=np.concatenate([N*.006,uv*.02]+([extra] if extra is not None else []),1); out=[T]
    for r,e in zip(rat,errs):
        lo,er=LW.simp(P,T,int(len(T)*r),e,at,np.ones(at.shape[1]),lock); n1=len(lo)
        if len(lo)>len(T)*r*1.25: # 絵の切れ目で止まるときは、切れ目をまたいでよい
            T_=np.ascontiguousarray(T.reshape(-1),np.uint32); o=np.zeros_like(T_); er=np.zeros(1,np.float32); PERM=1<<5; n=MO.simplify_with_attributes(o,T_,np.ascontiguousarray(P,np.float32),np.ascontiguousarray(at,np.float32),np.ones(at.shape[1],np.float32),vertex_lock=lock,target_index_count=int(len(T)*r)*3,target_error=float(e),options=MO.SIMPLIFY_ERROR_ABSOLUTE|PERM,result_error=er); lo=o[:n].reshape(-1,3).astype(int)
        if len(out) in far: # いちばん遠い段：ベルトの小物など、離れた小さな部品を落とし、絵のずれは気にしない
            T_=np.ascontiguousarray(T.reshape(-1),np.uint32); o=np.zeros_like(T_); er=np.zeros(1,np.float32); n=MO.simplify_with_attributes(o,T_,np.ascontiguousarray(P,np.float32),np.ascontiguousarray(at*.35,np.float32),np.ones(at.shape[1],np.float32),target_index_count=int(len(T)*r)*3,target_error=float(e),options=MO.SIMPLIFY_ERROR_ABSOLUTE|(1<<5)|(1<<3),result_error=er); lo=o[:n].reshape(-1,3).astype(int)
        out.append(lo); print('  段',r,'面',len(T),'→',n1,'→',len(lo))
    return out
def order(L,n): # 点の並び：粗い段が使う点を前に置く
    used=np.zeros(n,bool); od=[]
    for T in L[::-1]: u=np.unique(T); u=u[~used[u]]; od.append(u); used[u]=True
    od=np.concatenate(od); inv=np.full(n,-1); inv[od]=np.arange(len(od)); return od,[inv[T] for T in L]
def cache(T,n): a=np.ascontiguousarray(T.reshape(-1),np.uint32); o=np.zeros_like(a); MO.optimize_vertex_cache(o,a,index_count=len(a),vertex_count=n); return o.reshape(-1,3)
def write(f,h,parts):
    b=b''
    for k,a in parts: 
        while len(b)%4: b+=b'\0'
        h.setdefault('b',{})[k]=[len(b),a.size]; b+=a.tobytes()
    j=json.dumps(h,separators=(',',':')).encode(); j+=b' '*(-(4+len(j))%4); open(f,"wb").write(gzip.compress(struct.pack("<I",len(j))+j+b,9,mtime=0)); print(f,os.path.getsize(f))
def quant(P): c=(P.reshape(-1,3).max(0)+P.reshape(-1,3).min(0))/2; s=np.abs(P-c).max(); return c,s,np.round((P-c)/s*32767).astype(np.int16)
def vtx(M,uv,T,P): # 絵の値を、点ごとの平均にする（面の少し内側で読む）
    q=uv[T]; c=q.mean(1,keepdims=True); ar=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)+1e-12; o=np.zeros((len(uv),M.shape[2])); w=np.zeros(len(uv))
    for f in(.12,.35,.6): v=samp(M,*(q+(c-q)*f).reshape(-1,2).T); np.add.at(o,T.reshape(-1),v*np.repeat(ar,3)[:,None]); np.add.at(w,T.reshape(-1),np.repeat(ar,3))
    return o/np.maximum(w,1e-12)[:,None]
def lift(a): return .17+.83*np.clip(a,0,1) # すき間の陰は、まっ黒にしない（まわりの物が返す光の分）
def two(name,uv,T,av,pad): # 色・向き・（陰、つや、金物）の 3 枚を 2 枚に：大きな陰は点へ、細かな陰は色へ、つやは向きの絵の青へ
    C,N,M=(np.asarray(Image.open(O+f'{name}_{q}.png').convert('RGB')).astype(np.float32)/255. for q in 'cnm'); S=C.shape[0]; tri,bc=raster(uv[T].astype(np.float32),S,S); ii=np.nonzero(tri>=0)[0]; V=T[tri[ii]]; b=np.c_[1-bc[ii].sum(1),bc[ii]]; a=np.ones(S*S,np.float32); a[ii]=(av[V]*b).sum(1); f=np.clip(lift(M[...,0].ravel())/np.maximum(a,.05),.25,1.25); f=np.where(tri>=0,f,0); m8=(tri>=0).astype(np.uint8); g=np.repeat(f[:,None],3,1).astype(np.float32).copy(); _L.dilate(S,S,3,fp(g),fp(m8.copy()),pad); g[g==0]=1; C=srgb(np.clip(lin(C)*g.reshape(S,S,3)**.85,0,1)); n=N*2-1; z=np.maximum(n[...,2],.2); n=n/np.linalg.norm(np.stack([n[...,0],n[...,1],z],2),axis=2,keepdims=True); return C,np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,M[...,1]],2)
def tuck(d,a='pstrap',b='vstrap',g=.0085): # ベストの帯の下を通る背のうの帯を、少し沈める（体を曲げたときに、突き抜けて見えないように）
    import trimesh; P,N,T,pid=d['P'].astype(float),d['N'].astype(float),d['T'],d['pid']; nm=np.array([str(x) for x in d['names']]); ia,ib=np.nonzero(nm==a)[0],np.nonzero(nm==b)[0]
    mv=trimesh.Trimesh(P,T[np.isin(pid[T[:,0]],ib)],process=False); k=np.nonzero(np.isin(pid,ia))[0]; o=P[k]-N[k]*.03; l,i,tr=mv.ray.intersects_location(o,N[k],multiple_hits=True); t=np.linalg.norm(l-o[i],axis=1)-.03; ok=(t<g)&((mv.face_normals[tr]*N[k][i]).sum(1)>.5); need=np.zeros(len(k)); np.maximum.at(need,i[ok],g-t[ok]); P[k]-=N[k]*need[:,None]; d['P']=P.astype(np.float32); print(a,'を沈めた点',int((need>0).sum()),'最大 %.1fmm'%(need.max()*1000)); return d
def shrink(a,s): S=a.shape[0]; k=S//s; return a if k==1 else a.reshape(a.shape[0]//k,k,a.shape[1]//k,k,3).mean((1,3))
def run(D,S):
    t0=time.time(); M=R.pose(WE.poses(2)[-1]); os.makedirs(D+'p',exist_ok=True)
    def put(a,f,q,gam=0): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(D+f,quality=q,subsampling=0,optimize=True); print(f,a.shape[:2],os.path.getsize(D+f))
    u8=lambda a:np.clip(np.round(a*255),0,255).astype(np.uint8)
    # ---- 体と装備
    d=tuck(dict(np.load(O+'low.npz',allow_pickle=True))); mk=np.asarray(Image.open(O+'fuku_m.png').convert('RGB')).astype(np.float64)/255.; vm=vtx(mk,d['uv'],d['T'],d['P']); ao=lift(vm[:,0]); C,N2=two('fuku',d['uv'],d['T'],ao,12)
    P=R.unskin(d['P'].astype(float),d['W'],M); N=R.unskinN(d['N'].astype(float),d['W'],M); chk=np.abs(R.skin(P,d['W'],M)-d['P']).max(); i4,w4=top4(d['W']); print('戻した誤差',chk); L=lodsets(P,N,d['uv'],d['T'],(.50,.24,.105,.045),(.006,.012,.05,.12),far=(3,4)); od,L=order(L,len(P)); L=[cache(T,len(od)) for T in L]; c,s,q=quant(P[od]); h=dict(v=len(od),c=c.tolist(),s=float(s),lod=[],per=1); o=0
    for T in L: h['lod'].append([o,T.size]); o+=T.size
    a4=np.c_[u8(ao),u8((vm[:,2]>.5)*vm[:,2]),d['opt']*255,0*ao].astype(np.uint8)[od]; q4=np.c_[q,0*q[:,0]].astype(np.int16); n8=np.c_[np.round(N[od]*127),np.zeros(len(od))].astype(np.int8); u16=np.round(np.clip(d['uv'][od],0,1)*65535).astype(np.uint16); write(D+'fuku.bin',h,[('p',q4),('n',n8),('u',u16),('j',i4[od]),('w',w4[od]),('a',a4),('i',np.concatenate([T.reshape(-1) for T in L]).astype(np.uint16))])
    # ---- 頭（人ごとに点の場所だけ違う）
    k=dict(np.load(O+'kao.npz',allow_pickle=True)); names=[str(x) for x in k['names']]; W=k['W'].copy(); hd=R.IX['Head']; W65=W[:,:65].copy(); W65[:,hd]+=W[:,65:].sum(1); PP=np.stack([R.unskin(p.astype(float),W65,M) for p in k['P']]); NN=np.stack([R.unskinN(n.astype(float),W65,M) for n in k['N']]); i4,w4=top4(W); ex=np.concatenate([PP[z]-PP[0] for z in range(1,len(names))]+[(k['kd']==3)[:,None]*.02],1)
    mk=np.mean([np.asarray(Image.open(O+f'kao_{n}_m.png').convert('RGB')).astype(np.float64)/255. for n in names],0); vm=vtx(mk,k['uv'],k['T'],k['P'][0]); ao=lift(vm[:,0])
    L=lodsets(PP[0],NN[0],k['uv'],k['T'],(.46,.20,.085,.035),(.004,.008,.02,.05),ex); od,L=order(L,len(W)); L=[cache(T,len(od)) for T in L]; c,s,q=quant(PP[:,od]); Mh=np.linalg.inv(M[hd]); h=dict(v=len(od),c=c.tolist(),s=float(s),lod=[],per=len(names),names=names,jaw=(Mh@np.append(k['jaw'],1))[:3].tolist()); o=0
    for T in L: h['lod'].append([o,T.size]); o+=T.size
    a4=np.c_[u8(ao),0*ao,0*ao,0*ao].astype(np.uint8)[od]
    write(D+'kao.bin',h,[('p',np.concatenate([q,np.zeros(q.shape[:2]+(1,),np.int16)],2).astype(np.int16)),('n',np.concatenate([np.round(NN[:,od]*127),np.zeros((len(names),len(od),1))],2).astype(np.int8)),('u',np.round(np.clip(k['uv'][od],0,1)*65535).astype(np.uint16)),('j',i4[od]),('w',w4[od]),('a',a4),('i',np.concatenate([T.reshape(-1) for T in L]).astype(np.uint16))])
    # ---- 絵：VR と PC は fuku 2048・頭 512 ずつ（4×2 人）、スマホ（p/）は半分
    TW=[two(f'kao_{n}',k['uv'],k['T'],ao,10) for n in names]; tile=lambda j,s:np.concatenate([np.concatenate([shrink(TW[r*4+c][j],s) for c in range(4)],1) for r in range(2)],0)
    for f,sz,hs in(('',S,S//4),('p/',S//2,S//8)): put(shrink(C,sz),f+'fuku_c.jpg',87); put(shrink(N2,sz),f+'fuku_n.jpg',86); put(tile(0,hs),f+'kao_c.jpg',90); put(tile(1,hs),f+'kao_n.jpg',88)
    print('できた',round(time.time()-t0,1))
if __name__=='__main__': run(sys.argv[1] if len(sys.argv)>1 else O+'out/',int(sys.argv[2]) if len(sys.argv)>2 else 2048)

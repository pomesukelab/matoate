# 軽い形を作る：帯の下の布を押しこむ → 見えない所を捨てる → 面を減らす → 型紙を 1 枚の絵に並べる → low.npz
import sys,os,time,pickle,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mesh as X, rig as R, kit as K, body as B, hito as H, wear as WE, waki as WK, trimesh, meshoptimizer as MO, xatlas
from kit import nrm,MAT,MI
from scipy.spatial import cKDTree
O='/home/claude/hito/'; SZ=2048
import ctypes as C; from meshoptimizer._loader import lib as _ml
_pu,_pf,_pb,_z=C.POINTER(C.c_uint),C.POINTER(C.c_float),C.POINTER(C.c_ubyte),C.c_size_t # 付いてくる窓口は、引数の型を決めていないので、ここで決める
_ml.meshopt_simplifyWithAttributes.argtypes=[_pu,_pu,_z,_pf,_z,_z,_pf,_z,_pf,_z,_pb,_z,C.c_float,C.c_uint,_pf]; _ml.meshopt_simplifyWithAttributes.restype=_z
_ml.meshopt_simplify.argtypes=[_pu,_pu,_z,_pf,_z,_z,_z,C.c_float,C.c_uint,_pf]; _ml.meshopt_simplify.restype=_z
def hemi(n,seed=0): r=np.random.default_rng(seed); u=(np.arange(n)+.5)/n; ph=np.arange(n)*2.399963+r.uniform(0,6.28); z=np.sqrt(1-u*.985); s=np.sqrt(1-z*z); return np.stack([s*np.cos(ph),s*np.sin(ph),z],1)
def tbn(N): a=np.where(np.abs(N[:,:1])<.9,[[1.,0,0]],[[0,1.,0]]); t=nrm(np.cross(a,N)); return t,np.cross(N,t)
def occl(m,P,N,n=32,far=.06,seed=0): # 上半球の光線が、far までに何かに当たる割合
    d=hemi(n,seed); t,b=tbn(N); h=np.zeros(len(P))
    for k in d: r=t*k[0]+b*k[1]+N*k[2]; o=P+N*.0006; l,i,_=m.ray.intersects_location(o,r,multiple_hits=False); dd=np.linalg.norm(l-o[i],axis=1); h[i[dd<far]]+=1
    return h/n
def weld(P,F): k=np.round(P*2e5).astype(np.int64); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); return i,inv.reshape(-1)[F]
def simp(P,T,target,err,attr=None,aw=None,lock=None):
    P=np.ascontiguousarray(P,np.float32); T=np.ascontiguousarray(T.reshape(-1),np.uint32); out=np.zeros_like(T); e=np.zeros(1,np.float32); 
    if attr is None: n=MO.simplify(out,T,P,target_index_count=int(target)*3,target_error=float(err),options=MO.SIMPLIFY_ERROR_ABSOLUTE,result_error=e)
    else: n=MO.simplify_with_attributes(out,T,P,np.ascontiguousarray(attr,np.float32),np.asarray(aw,np.float32),vertex_lock=lock,target_index_count=int(target)*3,target_error=float(err),options=MO.SIMPLIFY_ERROR_ABSOLUTE,result_error=e)
    return out[:n].reshape(-1,3).astype(np.int64),float(e[0])
def tmesh(L): 
    V=[];F=[];o=0
    for q in L: V.append(q['P']); F.append(X.tri(q['F'])+o); o+=len(q['P'])
    return trimesh.Trimesh(np.concatenate(V),np.concatenate(F),process=False)
# ---- 骨の重さ
class Wt:
    def __init__(s):
        v=H.shape(WE.who()); P,W,M,pw=B.fit(v,WE.poses(2)[-1],WE.SC); s.P,s.W,s.M,s.pw=P,W,M,pw; k=np.unique(H.FV[H.GR==0]); s.k=k; s.t=cKDTree(P[k]); s.boot=None
    def tent(s,y): c=[.985,1.112,1.245,1.39]; W=np.zeros((len(y),65)); T=np.stack([np.interp(y,c,[float(i==k) for i in range(4)]) for k in range(4)],1); W[:,[R.IX[b] for b in('pelvis','spine_01','spine_02','spine_03')]]=T; return W
    def one(s,n,b): W=np.zeros((n,65)); W[:,R.IX[b]]=1; return W
    def get(s,w,P,name):
        n=len(P); y=P[:,1]; ix=R.IX
        if isinstance(w,tuple) and w[0]=='W': return w[1]
        if isinstance(w,tuple) and w[0]=='hand': 
            if name=='wrist': return s.one(n,'hand_'+w[1])*.5+s.one(n,'lowerarm_'+w[1])*.5
            return s.one(n,'hand_'+w[1])
        if w=='head': return s.one(n,'Head')
        if w=='chest': return s.tent(y) if name in('plateF','plateB','pweb','cummer') else s.tent(np.full(n,y.mean()))
        if w=='pack': return s.tent(np.full(n,1.30))
        if w=='belt': return s.tent(np.full(n,1.0))
        if w[:5]=='strap': W=s.tent(np.maximum(y,1.12)); k=.42*np.exp(-((np.maximum(0,1.50-y))/.055)**2)[:,None]; return W*(1-k)+s.one(n,'clavicle_'+w[5])*k
        if w=='holster' or w=='thigh_r': return s.one(n,'thigh_r')
        if w=='hang': t=np.clip((1.0-y)/.13,0,1)[:,None]; return s.tent(np.full(n,1.0))*(1-t)+s.one(n,'thigh_r')*t
        if w[:5]=='knee_':
            q=w[5]; kn=s.pw['calf_'+q]; ax=nrm(nrm(s.pw['foot_'+q]-kn)+nrm(kn-s.pw['thigh_'+q])); t=(P-kn)@ax
            if name=='kstrap': t=np.full(n,np.sign(t.mean()))
            t=np.clip((t+.05)/.10,0,1); t=(t*t*(3-2*t))[:,None]; return s.one(n,'thigh_'+q)*(1-t)+s.one(n,'calf_'+q)*t
        raise KeyError(w)
def mirror(q): # 左の部品から右を作る
    r=dict(q); r['P']=q['P']*[-1,1,1]; r['F']=q['F'][:,::-1]; r['mir']=1; return r
SW=[R.IX[n[:-2]+('_r' if n.endswith('_l') else '_l')] if n[-2:] in('_l','_r') else k for k,n in enumerate(R.NAMES)]
WRAPS=('plateF','plateB','vstrap','pstrap','cummer','belt','tstrap','kstrap','kpad','hpanel','pweb','pack','radio','ifak','hang','wrist')
def press(d,L,name): # 帯や板の下の布を、帯の裏までへこませる
    P=d['P'].astype(float); N=X.smooth(d['N'].astype(float),d['F'],12); N=nrm(N); m=tmesh([q for q in L if q['name'] in WRAPS]); o=P+N*.034; loc,i,_=m.ray.intersects_location(o,-N,multiple_hits=True); t=np.linalg.norm(loc-o[i],axis=1); ok=t<.052; i,t=i[ok],t[ok]; far=np.zeros(len(P)); np.maximum.at(far,i,t); dn=np.where(far>0,np.maximum(0,far+.0012-.034),0); dn=np.minimum(dn,.022)
    s=dn.copy(); A=X.adj(d['F'],len(P)); deg=np.asarray(A.sum(1)).ravel()
    for _ in range(14): s=np.maximum(dn,.5*s+.5*(A@s)/deg)
    print(name,'押しこんだ点',int((dn>0).sum()),'最大 %.1fmm'%(dn.max()*1000)); return P-N*s[:,None]
def run():
    t0=time.time(); G=pickle.load(open(O+'gear.pkl','rb')); LB=pickle.load(open(O+'limb.pkl','rb')); HD=pickle.load(open(O+'head.pkl','rb')); wt=Wt(); allg=G+[mirror(q) for q in G if q['w'] in('knee_l',)]+LB+[mirror(q) for q in LB]
    parts=[]; errc=float(os.environ.get('EC','.0022')); errg=float(os.environ.get('EG','.0011'))
    gm=tmesh([q for q in allg if q['lo']]); 
    for kind in('jacket','pants'):
        d=dict(np.load(O+f'h_{kind}.npz')); P=press(d,allg,kind); N=X.vnorm(P,d['F']); d['P']=P; d['N']=N; np.savez(O+f'p_{kind}.npz',P=P.astype(np.float32),N=N.astype(np.float32))
        if kind=='jacket': d['W']=WK.fix(P,d['F'],d['lab'],d['W'],wt.pw)
        F,FU,UV=d['F'],d['FU'],d['UV']; K_=np.stack([X.tri(F),X.tri(FU)],2).reshape(-1,2); uq,inv=np.unique(K_,axis=0,return_inverse=True); T=inv.reshape(-1,3); vi,ui=uq[:,0],uq[:,1]
        ul_=np.empty(len(UV),int); ul_[FU.reshape(-1)]=np.repeat(d['lab'],4)
        # 見えない所を捨てる（装備の裏）
        c=P[vi][T].mean(1); n=nrm(N[vi][T].mean(1)); sub=np.random.default_rng(0).permutation(len(T))[:0]; hid=np.zeros(len(P),bool); s_=np.arange(0,len(P),3); oc=occl(gm,P[s_].astype(float),d['Ns'][s_].astype(float),24,.05); tr=cKDTree(P[s_]); hs=tr.query(P,k=3)[1]; hv=(oc[hs]>.995).all(1)
        A=X.adj(F,len(P)); 
        for _ in range(3): hv=hv&(np.asarray((A@(~hv).astype(float))).ravel()<.5) # ふちは残す
        if kind=='jacket': hv&=WK.fix.d>.085 # わきの下は、腕を上げると見えるので残す
        T=T[~hv[vi][T].all(1)]
        at=np.concatenate([d['Ns'][vi]*1.0,N[vi]*1.0,d['UV'][ui]*0],1); lo,e=simp(P[vi],T,300,errc,at[:,:6],[.004,.004,.004,.010,.010,.010]); u,t=np.unique(lo,return_inverse=True); t=t.reshape(-1,3); print(kind,'面',len(T),'→',len(t),'点',len(u),'隠れた点',int(hv.sum()),round(time.time()-t0,1),flush=True)
        parts.append(dict(name=kind,P=P[vi[u]],N=d['Ns'][vi[u]],T=t,uv=d['UV'][ui[u]],W=d['W'][vi[u]],dens=1.,opt=0,mat=0,hv=vi[u],puv=d['UV'][ui[u]].copy(),pl=ul_[ui[u]],own=-1))
    # ---- 装備。左右で同じ物は、左だけ型紙を作る
    full=tmesh([q for q in allg if q['lo']]+[dict(P=np.load(O+f'p_{k}.npz')['P'],F=np.load(O+f'h_{k}.npz')['F']) for k in('jacket','pants')]); hfull=tmesh([q for q in HD if q['lo'] and not q['opt']])
    for own,q in enumerate(G+LB+HD):
        if not q['lo']: continue
        P=np.asarray(q['P'],float); W=wt.get(q['w'],P,q['name']); i,F=weld(P,q['F']); P=P[i]; W=W[i]; T=X.tri(F); T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
        er=errg*{'helmet':.8,'glove_l':.75,'boot_l':1.1,'pack':1.6,'pocket':1.4,'pocket2':1.4,'sidep':1.4,'plateB':2,'plateF':1.6,'gog':.8,'glens':.8}.get(q['name'],1.15); lo,e=simp(P,T,8,er); 
        # 裏側（ほかの物に張り付いて見えない面）を捨てる。見えるかどうかは、細かい形の点の上で調べる
        m=hfull if q['w']=='head' else full; oc=occl(m,P,X.vnorm(P,F),20,.030); tr=cKDTree(P); c=P[lo]; ws=[(1,0,0),(0,1,0),(0,0,1),(.34,.33,.33),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.5,.5,0),(0,.5,.5),(.5,0,.5)]; hd=np.min([oc[tr.query((c*np.array(b)[None,:,None]).sum(1))[1]] for b in ws],0); lo=lo[hd<.97]
        if not len(lo): continue
        u,t=np.unique(lo,return_inverse=True); t=t.reshape(-1,3); p=P[u]; N=X.vnorm(p,t); parts.append(dict(name=q['name'],P=p,N=N,T=t,uv=None,W=W[u],dens=q['dens'],opt=q['opt'],mat=q['mat'],mir=q['w']=='knee_l' or any(q is z for z in LB),own=own))
    g=[q for q in parts if q['uv'] is None]; print('装備の部品',len(g),'面',sum(len(q['T']) for q in g),round(time.time()-t0,1),flush=True)
    co=xatlas.ChartOptions(); co.max_cost=3.; co.normal_deviation_weight=1.6; co.max_iterations=2
    for q in g:
        a=xatlas.Atlas(); a.add_mesh(q['P'].astype(np.float32),q['T'].astype(np.uint32),q['N'].astype(np.float32)); po=xatlas.PackOptions(); po.create_image=False; a.generate(co,po); vm,ti,uv=a[0]; ti=ti.astype(int); p=q['P'][vm]; ar3=np.linalg.norm(np.cross(p[ti[:,1]]-p[ti[:,0]],p[ti[:,2]]-p[ti[:,0]]),axis=1).sum(); e1,e2=uv[ti[:,1]]-uv[ti[:,0]],uv[ti[:,2]]-uv[ti[:,0]]; ar2=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum(); q.update(P=p,N=q['N'][vm],W=q['W'][vm],T=ti,uv=uv*np.sqrt(ar3/max(1e-12,ar2)),nch=a.chart_count)
    # ---- 1 枚の絵に並べる
    at=xatlas.Atlas(); 
    for q in parts: at.add_mesh(q['P'].astype(np.float32),q['T'].astype(np.uint32),q['N'].astype(np.float32),(q['uv']*q['dens']).astype(np.float32))
    co=xatlas.ChartOptions(); co.use_input_mesh_uvs=True; po=xatlas.PackOptions(); po.resolution=SZ; po.padding=5; po.bruteForce=False; po.create_image=False; po.bilinear=True; po.rotate_charts=True; po.rotate_charts_to_axis=False; ppm=float(os.environ.get('PPM','0'))
    lo_,hi=600.,1500.
    if not ppm:
        for _ in range(7):
            ppm=(lo_+hi)/2; po.texels_per_unit=ppm; at.generate(co,po)
            if at.atlas_count==1 and at.width<=SZ and at.height<=SZ: lo_=ppm
            else: hi=ppm
        ppm=lo_
    po.texels_per_unit=ppm; at.generate(co,po); print('絵の細かさ 1m あたり',round(ppm),'点　使用率',at.utilization,'かたまり',at.chart_count,at.width,at.height,at.atlas_count,round(time.time()-t0,1),flush=True)
    A=dict(P=[],N=[],uv=[],W=[],T=[],pid=[],opt=[],src=[],mir=[]); o=0; nm=[]
    for k,q in enumerate(parts):
        vm,ti,uv=at[k]; ti=ti.astype(int); uv=uv*[at.width/SZ,at.height/SZ] if uv.max()<=1.001 else uv/SZ
        for m in ((0,1) if q.get('mir') else (0,)):
            p,n,w=q['P'][vm],q['N'][vm],q['W'][vm]; t=ti
            if m: p=p*[-1,1,1]; n=n*[-1,1,1]; w=w[:,SW]; t=ti[:,::-1]
            A['P'].append(p); A['N'].append(n); A['uv'].append(uv); A['W'].append(w); A['T'].append(t+o); A['pid'].append(np.full(len(vm),k)); A['opt'].append(np.full(len(vm),q['opt'])); A['mir'].append(np.full(len(vm),m)); A['src'].append(q['hv'][vm] if 'hv' in q else np.full(len(vm),-1)); o+=len(vm)
        nm.append(q['name'])
    pv={}; oo=0
    for k,q in enumerate(parts):
        vm=at[k][0]
        if 'puv' in q: pv[q['name']]=q['puv'][vm]; pv[q['name']+'_i']=np.arange(len(vm))+oo; pv[q['name']+'_l']=q['pl'][vm]
        oo+=len(vm)*(2 if q.get('mir') else 1)
    np.savez(O+'low_puv.npz',**pv); np.save(O+'low_own.npy',np.array([q['own'] for q in parts]))
    A={k:np.concatenate(v) for k,v in A.items()}; np.savez(O+'low.npz',names=np.array(nm),mats=np.array([q['mat'] for q in parts]),ppm=ppm,**A); print('合計 面',len(A['T']),'点',len(A['P']),round(time.time()-t0,1))
    c={}; 
    for q in parts: c[q['name']]=c.get(q['name'],0)+len(q['T'])*(2 if q.get('mir') else 1)
    print(sorted(c.items(),key=lambda a:-a[1])[:24])
if __name__=='__main__': run()

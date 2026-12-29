# 服の型紙：縫い目で切り開いて、平らに広げる（Blender の unwrap）。大きさは実物の寸法（m）のまま、布の目（手足に沿った向き）を縦にそろえる
import numpy as np, scipy.sparse as sp, scipy.sparse.csgraph as cg, mesh as X
def edges(F): e=np.sort(np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2),1); return np.unique(e,axis=0,return_counts=True)
def route(P,F,pts,cost=None):
    """点 pts を順に通る、辺の道（いちばん安い道）。cost(中点)→ 重み"""
    e,_=edges(F); m=(P[e[:,0]]+P[e[:,1]])/2; w=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)*(1+(cost(m) if cost else 0)); n=len(P); G=sp.csr_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)); out=[]
    for a,b in zip(pts[:-1],pts[1:]):
        _,pr=cg.dijkstra(G,indices=a,return_predecessors=True); k=b
        while k!=a: out.append((pr[k],k)); k=pr[k]
    return out
def near(P,q,ok=None): d=((P-np.asarray(q))**2).sum(1); d=d if ok is None else np.where(ok,d,1e9); return int(d.argmin())
def unwrap(P,F,cuts,D):
    """→ FU（面ごとの型紙の点の番号）、UV（m）、かたまりの番号（面ごと）"""
    import bpy,bmesh
    bpy.ops.wm.read_factory_settings(use_empty=True); me=bpy.data.meshes.new('u'); me.from_pydata(P.tolist(),[],F.tolist()); o=bpy.data.objects.new('u',me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
    c={(min(a,b),max(a,b)) for a,b in cuts}
    for q in me.edges: q.use_seam=(min(q.vertices),max(q.vertices)) in c
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.01); bpy.ops.object.mode_set(mode='OBJECT')
    uv=np.empty(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',uv); uv=uv.reshape(-1,4,2) # 四角だけの網なので、面の順に 4 つずつ
    # かたまり：切れ目でない辺でつながった面
    fe={}
    for i,f in enumerate(F.tolist()):
        for a,b in zip(f,f[1:]+f[:1]): fe.setdefault((min(a,b),max(a,b)),[]).append(i)
    r=[v for k,v in fe.items() if len(v)==2 and k not in c]; r=np.array(r); n,lab=cg.connected_components(sp.csr_matrix((np.ones(len(r)),(r[:,0],r[:,1])),(len(F),len(F))),directed=False)
    out=uv.copy()
    for k in range(n):
        i=np.nonzero(lab==k)[0]; q=uv[i]; p=P[F[i]]
        ar=lambda a:np.abs(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])).sum()+np.abs(np.cross(a[:,2]-a[:,0],a[:,3]-a[:,0])).sum()
        A3=sum(np.linalg.norm(np.cross(p[:,j]-p[:,0],p[:,j+1]-p[:,0]),axis=1).sum() for j in(1,2)); A2=ar(np.concatenate([q,np.zeros(q.shape[:2]+(1,))],2)[...,:2]) if False else sum(np.abs((q[:,j,0]-q[:,0,0])*(q[:,j+1,1]-q[:,0,1])-(q[:,j,1]-q[:,0,1])*(q[:,j+1,0]-q[:,0,0])).sum() for j in(1,2)); q=q*np.sqrt(A3/A2)
        # 布の目を縦に：辺ごとに、立体での向きと型紙での向きをくらべる
        d3=np.roll(p,-1,1)-p; d2=np.roll(q,-1,1)-q; g=D[F[i]]; g=g/np.maximum(1e-9,np.linalg.norm(g,axis=2,keepdims=True)); w=(d3*g).sum(2); v=(d2*w[...,None]).sum((0,1)); a=np.arctan2(v[0],v[1]); c_,s_=np.cos(a),np.sin(a); q=np.stack([q[...,0]*c_-q[...,1]*s_,q[...,0]*s_+q[...,1]*c_],-1); q-=q.reshape(-1,2).min(0); out[i]=q
    key=np.round(out.reshape(-1,2)*1e5).astype(np.int64); K=np.c_[F.reshape(-1),np.repeat(lab,4),key]; _,fi,inv=np.unique(K,axis=0,return_index=True,return_inverse=True); return inv.reshape(-1,4),out.reshape(-1,2)[fi],lab
def lin(FU,n):
    """cc と同じ面の順番で、型紙の点を細かくする（丸めない）"""
    F=np.asarray(FU); m=len(F); E=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2); Es=np.sort(E,1); k=Es[:,0]*n+Es[:,1]; uk,inv=np.unique(k,return_inverse=True); ne=len(uk); ev=np.stack([uk//n,uk%n],1)
    fp=sp.csr_matrix((np.full(m*4,.25),(np.repeat(np.arange(m),4),F.reshape(-1))),(m,n)); mid=sp.csr_matrix((np.full(ne*2,.5),(np.repeat(np.arange(ne),2),ev.reshape(-1))),(ne,n)); S=sp.vstack([sp.identity(n),mid,fp]).tocsr()
    e=inv.reshape(m,4)+n; c=np.arange(m)+n+ne; return np.concatenate([np.stack([F[:,i],e[:,i],c,e[:,(i+3)%4]],1) for i in range(4)]),S

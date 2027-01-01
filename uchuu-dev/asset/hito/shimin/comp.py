import numpy as np,load as L,rig as R
d=L.load('fuku.bin'); P=d['P'][0]; T=d['L'][0]; n=len(P)
k=np.round(P*3e4).astype(np.int64); _,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.reshape(-1); m=inv.max()+1
par=np.arange(m)
def f(x):
    while par[x]!=x: par[x]=par[par[x]]; x=par[x]
    return x
for a,b,c in inv[T]:
    a,b,c=f(a),f(b),f(c); par[b]=a; par[f(c)]=a
r=np.array([f(x) for x in range(m)]); cid=r[inv]; u,tc=np.unique(cid[T[:,0]],return_counts=True); o=np.argsort(-tc)
print('部品',len(u))
for i in o[:60]:
    s=cid==u[i]; p=P[s]; j=d['j'][s][:,0]; b=np.bincount(j,d['w'][s][:,0],65); q=np.argsort(-b)[:3]
    print(tc[i],int(s.sum()),p.min(0).round(2),p.max(0).round(2),[R.NAMES[x] for x in q if b[x]>0],'a',d['a'][s].mean(0).round(0))
np.save('cid.npy',cid)

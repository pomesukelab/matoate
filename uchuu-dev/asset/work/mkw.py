import sys,os,importlib,numpy as np
m=importlib.import_module(sys.argv[1])
for n in sys.argv[2:]:
    g=getattr(m,n)(); P=np.array(g.pos).reshape(-1,3,3); N=np.array(g.nor).reshape(-1,3,3); bad=np.linalg.norm(N,axis=2)<.5 # 三角形に分けるときに失われた法線は、面の向きで埋める
    if bad.any(): F=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); F/=np.maximum(np.linalg.norm(F,axis=1,keepdims=True),1e-12); N[bad]=np.repeat(F[:,None],3,1)[bad]; g.nor=[tuple(x) for x in N.reshape(-1,3)]
    pc=np.array(g.piece); nf=0; o=np.argsort(pc,kind='stable'); cut=np.flatnonzero(np.diff(pc[o]))+1 # 閉じた形なのに裏返しの部品は、面の向きを直す
    for ix in np.split(o,cut):
        q=P[ix]-P[ix].reshape(-1,3).mean(0); A=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]); V=(q[:,0]*np.cross(q[:,1],q[:,2])).sum()/6
        if V<0 and np.linalg.norm(A.sum(0))<2e-3*np.linalg.norm(A,axis=1).sum(): P[ix]=P[ix][:,[0,2,1]]; N[ix]=-N[ix][:,[0,2,1]]; nf+=1
    g.pos=[tuple(x) for x in P.reshape(-1,3)]; g.nor=[tuple(x) for x in N.reshape(-1,3)]
    k=g.out('geo/'+g.name); print(g.name,'三角',k,'部品',g.np,'法線を直した',int(bad.sum()),'裏返しを直した',nf)

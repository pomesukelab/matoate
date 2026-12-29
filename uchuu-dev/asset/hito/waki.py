# 上着のわきの下の重さ：腕を上げたときに、脇腹の布がひじまで膜のように伸びないようにする。
# 型紙の縫い目（そでと胴の境）から、胴の側 A、そでの側 B の幅だけで、胴の骨から腕の骨へ切りかえる。肩の上は前のまま
import numpy as np, scipy.sparse as sp, scipy.sparse.csgraph as cg, rig as R, mesh as X
A,B=.012,.050
def fix(P,F,lab,W,pw):
    """P 作業の姿勢の点、F 四角、lab 型紙の番号（0 前、2 うしろ、1 右そで、3 左そで）→ 直した重さ"""
    W=W.astype(np.float64).copy(); n=len(P); e=np.sort(np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2),1); e=np.unique(e,axis=0); l=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1); G=sp.csr_matrix((np.r_[l,l],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)); tor=np.zeros(n,bool); tor[np.unique(F[(lab==0)|(lab==2)])]=1; touched=np.zeros(n); fix.d=np.full(n,9.)
    for s,k in(('l',3),('r',1)):
        sl=np.zeros(n,bool); sl[np.unique(F[lab==k])]=1; seam=np.nonzero(sl&tor)[0]; d,_,src=cg.dijkstra(G,indices=seam,min_only=True,return_predecessors=True); sd=np.where(sl&~tor,d,-d); sd[seam]=0; fix.d=np.minimum(fix.d,d); J=pw['upperarm_'+s]; y=P[src,1]; lo=P[seam,1].min(); t=np.clip((J[1]-y)/(J[1]-lo),0,1); u=np.clip((t-.10)/.45,0,1); u=u*u*(3-2*u)
        ai=[R.IX[b+'_'+s] for b in R.IX for b in [b[:-2]] if b+'_'+s in R.IX and (b in('upperarm','lowerarm','hand') or b.startswith(('thumb','index','middle','ring','pinky')))]; ai=sorted(set(ai)); a=np.zeros((n,W.shape[1])); a[:,ai]=W[:,ai]; o=W-a; sa,so=a.sum(1),o.sum(1); f=lambda q,z:np.where(z[:,None]>.02,q/np.maximum(z,1e-9)[:,None],0)
        an,on=f(a,sa),f(o,so); m=sa<=.02; an[m]=an[src[m]]; m=so<=.02; on[m]=on[src[m]]; m=an.sum(1)<.5; an[m]=0; an[m,R.IX['upperarm_'+s]]=1; m=on.sum(1)<.5; on[m]=0; on[m,R.IX['spine_03']]=1
        w=np.clip((sd+A)/(A+B),0,1); w=w*w*(3-2*w); nw=sa+u*(w-sa); on_=(d<.30)&(u>0)&(P[:,0]*(1 if s=='l' else -1)>.03); nw=np.where(on_,nw,sa); W=an*nw[:,None]+on*(1-nw)[:,None]; touched=np.maximum(touched,on_*u*np.exp(-np.maximum(0,np.abs(sd)-.05)/.03)); print(s,'縫い目の点',len(seam),'いちばん低い',lo.round(3),'肩',J.round(3))
    Aj=X.adj(F,n); dg=np.asarray(Aj.sum(1)).ravel(); q=W.copy()
    for _ in range(10): q=.5*q+.5*(Aj@q)/dg[:,None]
    W=W+(q-W)*np.clip(touched,0,1)[:,None]; return W/W.sum(1,keepdims=True)

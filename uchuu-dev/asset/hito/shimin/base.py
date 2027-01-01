# 隊員の服の形（公開中の fuku.bin）から、上着・ズボン・くつ・手を取り出して、穴を埋め、腕を下ろした姿勢にする → base.npz
import numpy as np,load as L,rig as R
from rig import nrm,rot,IX,BP
CURL=1.5
def frame(a,b): a=nrm(a); b=np.asarray(b,float); b=nrm(b-a*(a@b)); return np.stack([a,b,np.cross(a,b)],1)
def workpose(up,elb,knee=0.,spread=.03,fold=.15,toe=.10):
    Q={}
    for s,g in zip('lr',(1,-1)):
        c=BP[IX['clavicle_'+s]]; Q['clavicle_'+s]=R.swing(BP[IX['upperarm_'+s]]-c,np.array([g*.200,1.392,-.012])-c)
        a=np.array(up)*[g,1,1]; a=nrm(a); fw=np.array([-g*fold,.0,1.]); F0=frame([g,0,0],[0,0,1]); Fu=frame(a,fw); Q['upperarm_'+s]=Fu@F0.T
        h=Fu[:,2]; r=rot(h,elb); Fl=np.stack([r@Fu[:,0],r@Fu[:,1],h],1); Q['lowerarm_'+s]=Fl@F0.T; Q['hand_'+s]=rot([0,1,0],g*.5)@Q['lowerarm_'+s]
        # 脚はまっすぐ下へ
        # 指は軽く曲げる（骨ごとに、つけ根の並びを軸に）
        Hw=Q['hand_'+s]; h=nrm(Hw@(BP[IX['index_01_'+s]]-BP[IX['pinky_01_'+s]])); 
        for f,cv in (('index',.30),('middle',.38),('ring',.44),('pinky',.48)):
            for j in (1,2,3): Q[f'{f}_0{j}_{s}']=rot(h,-g*CURL*cv*j*.8)@Hw
        kn,an=BP[IX['calf_'+s]],BP[IX['foot_'+s]]; hp=BP[IX['thigh_'+s]]; T=rot([0,0,1],g*spread); Q['thigh_'+s]=T@R.swing(kn-hp,[0,-1,0]); Q['calf_'+s]=T@R.swing(an-kn,[0,-1,0]); Q['foot_'+s]=rot([0,1,0],g*toe)
    return Q
def loops(F):
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); S=set(map(tuple,e.tolist())); nx={}
    for a,b in S:
        if (b,a) not in S: nx[a]=b
    done=set(); o=[]
    for a in list(nx):
        if a in done: continue
        l=[a]; done.add(a); x=nx[a]
        while x not in done and x in nx: l.append(x); done.add(x); x=nx[x]
        if x==a: o.append(l)
    return o
def nbr(F,n):
    N=[set() for _ in range(n)]
    for a,b,c in F.tolist(): N[a]|={b,c}; N[b]|={a,c}; N[c]|={a,b}
    return N
def fill(P,F,l,k=6,sm=0):
    """ふち l（面の向きの順）を、k 段の輪で埋める。曲がりがなめらかにつながるように解く"""
    n0=len(P); m=len(l); c=P[l].mean(0); l=l[::-1]; V=[P[l]*(1-j/k)+c*(j/k) for j in range(1,k)]; Pn=np.concatenate([P]+V+[c[None]]); idx=[np.array(l)]+[np.arange(m)+n0+(j-1)*m for j in range(1,k)]; ce=len(Pn)-1; f=[]
    for j in range(k-1):
        a,b=idx[j],idx[j+1]; a1,b1=np.roll(a,-1),np.roll(b,-1); f+=[np.stack([a,a1,b],1),np.stack([a1,b1,b],1)]
    a=idx[k-1]; f.append(np.stack([a,np.roll(a,-1),np.full(m,ce)],1)); f=np.concatenate(f); G=np.concatenate([F,f])
    # |Lx|^2 を小さくする（動かすのは、足した点だけ）
    fr=np.arange(n0,len(Pn)); N=nbr(G,len(Pn)); rows=sorted(set(fr.tolist())|set(l)|{y for x in l for y in N[x] if y<n0}); pos={v:i for i,v in enumerate(fr)}; A=np.zeros((len(rows),len(fr))); B=np.zeros((len(rows),3))
    for r,v in enumerate(rows):
        q=list(N[v])
        for w,y in [(1.,v)]+[(-1/len(q),y) for y in q]:
            if y>=n0: A[r,pos[y]]+=w
            else: B[r]-=w*Pn[y]
    Pn[fr]=np.linalg.lstsq(A,B,rcond=None)[0]
    # ふちのまわりの折れ目をならす：穴の中と、ふちから 3cm までの点を、となりの平均へ寄せる
    if sm:
        near=np.linalg.norm(Pn[:n0][:,None]-P[l][None],axis=2).min(1) if n0<9000 else np.zeros(n0); w=np.r_[np.clip(1-near/.045,0,1),np.ones(len(Pn)-n0)]; mv=np.nonzero(w>0)[0]; NB=[np.array(list(N[v])) for v in mv]
        for _ in range(sm): q=np.array([Pn[n].mean(0) if len(n) else Pn[v] for v,n in zip(mv,NB)]); Pn[mv]+=(q-Pn[mv])*(w[mv]*.6)[:,None]
    return Pn,G,f
def vnorm(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); o=np.zeros_like(P)
    for i in range(3): np.add.at(o,F[:,i],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
from functools import lru_cache
def inv_(p,Q): # p のそれぞれの点と同じ場所の、Q の番号
    o=np.empty(len(p),int)
    for i in range(0,len(p),400): o[i:i+400]=((p[i:i+400][:,None]-Q[None])**2).sum(2).argmin(1)
    return o
def run():
    d=L.load('fuku.bin'); P,N,uv=d['P'][0],d['N'][0],d['uv']; T=d['L'][0]; cid=np.load('cid.npy'); u,tc=np.unique(cid[T[:,0]],return_counts=True); o=u[np.argsort(-tc)]
    W=np.zeros((len(P),65)); np.add.at(W,(np.arange(len(P))[:,None].repeat(4,1),d['j'].astype(int)),d['w']); W/=W.sum(1,keepdims=True)
    M=R.pose(workpose([.11,-.985,.07],.22)); pw={n:(M[k]@np.append(BP[k],1))[:3] for n,k in IX.items()}; out=[]
    def grab(ids,name,holes=()):
        t=T[np.isin(cid[T[:,0]],ids)]; vs=np.unique(t); mp=np.full(len(P),-1); mp[vs]=np.arange(len(vs)); F=mp[t]; p,n,w,q=P[vs],N[vs],W[vs],uv[vs]; ns=np.ones(len(p))
        # 絵の切れ目で分かれた点を 1 つにした形で、穴を探す
        k=np.round(p*3e4).astype(np.int64); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); Fw=inv[F]; ok=(Fw[:,0]!=Fw[:,1])&(Fw[:,1]!=Fw[:,2])&(Fw[:,0]!=Fw[:,2]); Fw=Fw[ok]; F=F[ok]; Pw=p[i]
        for l in sorted(loops(Fw),key=lambda l:-len(l)):
            c=Pw[l].mean(0); ln=np.linalg.norm(Pw[l]-np.roll(Pw[l],1,0),axis=1).sum()
            if not any(np.all(c>np.array(a)) and np.all(c<np.array(b)) for a,b in holes): continue
            n0=len(Pw); Pw2,G,f=fill(Pw,Fw,l,7 if ln>.5 else 3,60 if ln>.5 else 0); mvd=np.linalg.norm(Pw2[:n0]-Pw,axis=1)>1e-5; old=mvd[inv_(p,Pw)]; p=np.where(old[:,None],Pw2[:n0][inv_(p,Pw)],p); nz=vnorm(Pw2,G)[:n0][inv_(p,Pw2[:n0])]; n=np.where(old[:,None],nz,n); ns=np.where(old,ns*.0+np.minimum(ns,.25),ns); nn=vnorm(Pw2,G); s0=len(p); add=np.arange(n0,len(Pw2)); mp2=np.concatenate([i,np.arange(len(add))+s0]); 
            # 重さは、ふちの点から近い順に
            D=np.linalg.norm(Pw2[add][:,None]-Pw[l][None],axis=2); z=1/(D+.01)**2; z/=z.sum(1,keepdims=True); wl=w[i[l]]; p=np.concatenate([p,Pw2[add]]); n=np.concatenate([n,nn[add]]); w=np.concatenate([w,z@wl]); q=np.concatenate([q,np.zeros((len(add),2))]); ns=np.concatenate([ns,np.zeros(len(add))])
            F=np.concatenate([F,mp2[f]]); i=np.concatenate([i,np.arange(len(add))+s0]); Fw=G; Pw=Pw2; print('  穴を埋めた',name,'%.2fm'%ln,len(f))
        out.append(dict(name=name,P=R.skin(p,w,M),N=nrmN(n,w,M),F=F,W=w,uv=q,ns=ns))
    def nrmN(n,w,M): A=np.einsum('ij,jkl->ikl',w,M)[:,:3,:3]; r=np.einsum('ikl,il->ik',A,n); return r/np.maximum(1e-9,np.linalg.norm(r,axis=1,keepdims=True))
    grab([o[0]],'pants',[((-.2,.35,-.2),(.2,.80,.2))]); grab([o[1]],'jacket',[((-.2,1.0,-.2),(.2,1.40,.2)),((-.10,1.47,-.06),(-.05,1.52,.0)),((.05,1.47,-.06),(.10,1.52,.0))])
    b=[c for c in u if (lambda s:P[s][:,1].max()<.26)(cid==c)]; grab(b,'shoes')
    h=[c for c in u if (lambda s:abs(P[s][:,0]).min()>.68 and (cid[T[:,0]]==c).sum()>900)(cid==c)]; grab(h,'hands')
    np.savez('base.npz',pw=np.array([pw[n] for n in R.NAMES]),**{f'{q["name"]}_{k}':q[k] for q in out for k in('P','N','F','W','uv','ns')}); print({q['name']:len(q['F']) for q in out}); print({n:pw[n].round(3).tolist() for n in('pelvis','spine_01','spine_03','neck_01','Head','thigh_l','calf_l','foot_l','ball_l','upperarm_l','lowerarm_l','hand_l') if n in pw})
if __name__=='__main__': run()

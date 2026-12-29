# 服の切り開き方（縫い目の通り道）
import numpy as np, uvs as U, mesh as X
def cuts(kind,P,F):
    e,c=U.edges(F); bd=np.unique(e[c==1]); cs=[]; n=len(P); on=np.zeros(n,bool); on[bd]=True; V=np.arange(n)
    if kind=='jacket':
        for g in(1,-1):
            X_=P*[g,1,1]; L=X_[:,0]>.02
            pit=U.near(X_,[.185,1.285,-.005],L); top=U.near(X_,[.185,1.445,-.01],L); fr=U.near(X_,[.170,1.36,.085],L); bk=U.near(X_,[.175,1.36,-.095],L)
            nk=[i for i in bd if P[i,1]>1.4 and L[i]]; nk=nk[int(np.argmin([abs(P[i,2]-0.0) for i in nk]))]; hem=[i for i in bd if P[i,1]<1.0 and L[i] and X_[i,0]<.4]; hem=hem[int(np.argmin([abs(P[i,2]+.02)-X_[i,0]*.5 for i in hem]))]
            cuf=[i for i in bd if X_[i,0]>.4]; q=P[cuf]*[g,1,1]; cuf=cuf[int((q@np.array([-.6,-.6,-.5])).argmax())]
            cost=lambda m:12*np.maximum(0,.03-(m*[g,1,1])[:,0])*50
            cs+=U.route(P,F,[pit,fr,top,bk,pit]); cs+=U.route(P,F,[top,nk]); cs+=U.route(P,F,[pit,hem],lambda m:np.abs(m[:,2]+.02)*20); 
            pq=X_[pit]; dr=X_[cuf]-pq; dr/=np.linalg.norm(dr); cs+=U.route(P,F,[pit,cuf],lambda m:np.linalg.norm((m*[g,1,1]-pq)-((m*[g,1,1]-pq)@dr)[:,None]*dr,axis=1)*25)
    else:
        mid=np.abs(P[:,0])<2e-3; cr=int(np.where(mid,P[:,1],9).argmin()); top=[i for i in bd if mid[i]]; f=max(top,key=lambda i:P[i,2]); b=min(top,key=lambda i:P[i,2]); cs+=U.route(P,F,[f,cr,b],lambda m:np.abs(m[:,0])*400)
        for g in(1,-1):
            low=[i for i in bd if P[i,1]<.5 and P[i,0]*g>0]; a=min(low,key=lambda i:P[i,0]*g+abs(P[i,2]+.02)); cs+=U.route(P,F,[cr,a],lambda m:np.abs(m[:,0]*g-.03)*8+np.abs(m[:,2]+.01)*6+(m[:,0]*g<0)*50)
    return cs

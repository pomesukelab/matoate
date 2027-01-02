# 高さと長さの付け方を、前からの声から覚える（人ごと）→ p_<人>.pkl。使わなかった文で、どれだけ合うかを出す
#   文ごとの高さ・速さ（声を張るか、落ちついて話すか）は分けて覚え、その中の上がり下がりだけを、言葉から決める
import sys,pickle,numpy as np
import lab as LB,unit
from sklearn.ensemble import ExtraTreesRegressor
from sklearn.model_selection import GroupKFold
PH='a i u e o A I U E O N k ky g gy s sh z j ts ch t ty d dy n ny m my h hy f b by p py r ry w y v cl pau sil xx'.split();PI={p:i for i,p in enumerate(PH)}
def rows(lab,d,lf,t,st):   # 音素ごとの材料。lf は Mei の高さ（コマごと、出ていない所は小さな値）
    F=LB.feats(lab);b=np.concatenate([[0],np.cumsum(d)]);on=lf>0;i=np.arange(len(lf));l=np.interp(i,i[on],lf[on]) if on.any() else np.zeros(len(lf));mu=l[on].mean() if on.any() else 0;n=len(lab);ex='！' in t or '!' in t;qu='？' in t or '?' in t
    O=[];P=[f['p'] for f in F]
    for k,f in enumerate(F):
        a,e=b[k],b[k+1];m=(a+e)//2;g=lambda x:float(l[min(max(int(x),0),len(l)-1)]-mu)
        nv=sum(1 for p in P[k:] if p=='pau');pv=sum(1 for p in P[:k] if p=='pau')
        O.append([g(m),g(a),g(e-1),g(m-20),g(m+20),g(m-45),g(m+45),g(m-90),g(m+90),f['a1'],f['a2'],f['a3'],f['f1'],f['f2'],f['q'],f['f5'],f['f6'],f['f7'],f['f8'],f['i1'],f['i2'],pv,nv,k/n,n,ex,qu,st==0,st==1,st==2,st==3,LB.CL.get(f['p'],11),LB.CL.get(f['p2'],11),LB.CL.get(f['p4'],11),PI.get(f['p'],44),PI.get(f['p2'],44),PI.get(f['p4'],44),np.log(max(1,d[k])),f['p'] in LB.VCD,f['p4'] in('pau','sil'),f['p2'] in('pau','sil')])
    return np.array(O,np.float64)
def learn(w):
    D=pickle.load(open(f'/tmp/koe/u_{w}.pkl','rb'));R=D['R'];cm=np.median([r['cost'] for r in R]);X=[];Y=[];G_=[];XD=[];YD=[];GD=[];tx={};S=[]
    for n,r in enumerate(R):
        if r['cost']>cm*1.5:continue
        st=unit.style(r['k']);M=rows(r['lab'],r['d'],r['lf'],r['t'],st);e=r['e'];g=tx.setdefault(r['t'][:8],len(tx));x=[];y=[];xd=[];yd=[]
        for k,p in enumerate(r['ph']):
            a,b=e[k],e[k+1]
            if p=='sil':continue
            if b-a>=2:xd.append(M[k]);yd.append(np.log((b-a)/max(1,r['d'][k])))
            if p in LB.VCD and b-a>=4:
                for q in(.25,.5,.75):
                    c=int(a+(b-a)*q);f=r['f0'][max(a,c-2):c+3];f=f[f>0]
                    if len(f)>=3:x.append(np.r_[M[k],q]);y.append(np.log(np.median(f)))
        if len(y)<12:continue
        y=np.array(y);mf=np.median(y);ms=np.median([v for v,m in zip(yd,xd) if m[38]]) if any(m[38] for m in xd) else np.median(yd);sd=float(np.std(y-mf));S.append((st,mf,ms,sd))
        ok=np.abs(y-mf)<.62
        for a,b in zip(np.array(x)[ok],y[ok]):X.append(np.r_[a,mf]);Y.append(b-mf);G_.append(g)
        for a,b in zip(xd,yd):XD.append(np.r_[a,ms]);YD.append(b-ms);GD.append(g)
    X,Y,G_=np.array(X),np.array(Y),np.array(G_);XD,YD,GD=np.array(XD),np.array(YD),np.array(GD);S=np.array(S)
    f=lambda:ExtraTreesRegressor(200,min_samples_leaf=2,max_features=.5,n_jobs=4,random_state=1);P=np.zeros(len(Y));PD=np.zeros(len(YD))
    for a,b in GroupKFold(4).split(X,Y,G_):P[b]=f().fit(X[a],Y[a]).predict(X[b])
    for a,b in GroupKFold(4).split(XD,YD,GD):PD[b]=f().fit(XD[a],YD[a]).predict(XD[b])
    c=np.corrcoef;print(w,'高さ（文の中の上がり下がり）：広がり %.3f'%Y.std(),'合い %.2f（Mei のまま %.2f）'%(c(P,Y)[0,1],c(X[:,0],Y)[0,1]),'残り %.3f'%(P-Y).std(),'予想の広がり %.3f'%P.std(),'｜長さ：合い %.2f 残り %.2f → %.2f'%(c(PD,YD)[0,1],YD.std(),(PD-YD).std()),flush=True)
    st={}
    for s in range(4):
        z=S[S[:,0]==s]
        if len(z)>4:st[s]=dict(n=len(z),f=np.percentile(z[:,1],[10,25,50,75,90]),s=np.percentile(z[:,2],[10,25,50,75,90]),sd=float(np.median(z[:,3])));print('   ',['始め・終わり','会話','途中','戦闘'][s],len(z),'高さ',np.exp(st[s]['f']).round(),'長さの倍率',np.exp(st[s]['s']).round(2),'幅 %.3f'%st[s]['sd'])
    pickle.dump(dict(f=f().fit(X,Y),d=f().fit(XD,YD),st=st,k=float(Y.std()/P.std())),open(f'/tmp/koe/p_{w}.pkl','wb'))
if __name__=='__main__':
    for w in (sys.argv[1] if len(sys.argv)>1 else 'OHDSMAR'):learn(w)

# 断片ごとの「その音らしさ」：使わなかった文で、その音と当てられた割合（4 つに分けて、かわるがわる）→ teki.pkl
import warnings;warnings.filterwarnings("ignore")
import sys,pickle,numpy as np;import nin
from multiprocessing import Pool
def data():
    X=[];Y=[];G=[];ID=[];n=0
    for w in 'OHDSMAR':
        D=pickle.load(open(f'/tmp/koe/u_{w}.pkl','rb'))
        for r in D['R']:
            n+=1
            for i,p in enumerate(r['ph']):
                if p in('sil','pau','cl'):continue
                a,b=r['e'][i],r['e'][i+1]
                if b-a<2:continue
                for z in nin.fr(r['c'],r['f0'],a,b,D['my'],D['sy']):X.append(z);Y.append(nin.MG.get(p,p));G.append(n);ID.append((w,r['k'],i))
    return np.array(X,np.float32),np.array(Y),np.array(G),ID
def one(f):
    from sklearn.neural_network import MLPClassifier;from sklearn.pipeline import make_pipeline;from sklearn.preprocessing import StandardScaler
    te=G%4==f;m=make_pipeline(StandardScaler(),MLPClassifier((128,),alpha=.02,batch_size=256,learning_rate_init=1e-3,max_iter=14,random_state=1)).fit(X[~te],Y[~te]);P=m.predict_proba(X[te]);C=list(m.classes_);j=np.nonzero(te)[0];return j,np.array([P[a,C.index(Y[b])] if Y[b] in C else 0. for a,b in enumerate(j)])
X,Y,G,ID=data()
if __name__=='__main__':
    with Pool(4) as p:O=p.map(one,range(4))
    q=np.zeros(len(Y))
    for j,v in O:q[j]=v
    T={}
    for n in range(0,len(Y),3):w,k,i=ID[n];T.setdefault(w,{}).setdefault(k,{})[i]=float(q[n:n+3].mean())
    pickle.dump(T,open('/tmp/koe/teki.pkl','wb'));v=np.array([x for w in T for k in T[w] for x in T[w][k].values()]);print('音',len(v),'らしさ まん中 %.2f'%np.median(v),'.05 より下 %.3f'%(v<.05).mean(),'.2 より下 %.3f'%(v<.2).mean())

# 音素の切れ目を写す：r_<人>.pkl → u_<人>.pkl（コマごとの値と、音素の並び）
import sys,pickle,numpy as np
import prep,hts
from multiprocessing import Pool
def act(c,th=12):return c[:,0]>c[:,0].max()-th
def fe(c,f,mu,sd,e0):   # 合わせるための値：声の形（平均と広がりをそろえる）、大きさ、声の有る無し
    X=(c[:,1:25]-mu[1:25])/sd[1:25]*np.linspace(1,.55,24);e=np.clip((c[:,:1]-c[:,0].max()+e0)/6.,-1.2,1.5);return np.concatenate([X,e*2.2,(f[:,None]>0)*2.4],1).astype(np.float32)
def dist(A,B):return np.sqrt(np.maximum((A*A).sum(1)[:,None]+(B*B).sum(1)[None]-2*A@B.T,0))
def al(a):
    X,Y,pen=a;return prep.dtw(dist(X,Y),pen)
def run(w,pool,it=4):
    R=pickle.load(open(f'/tmp/koe/r_{w}.pkl','rb'))
    if w=='H':
        for r in R:
            n=int(.40/.005)
            for k in('f0','c','ls','ap','ap8'):r[k]=r[k][n:]
    st=lambda k,f:(lambda Z:(Z.mean(0),Z.std(0)+1e-6))(np.concatenate([r[k][act(r[k])&(r[f]>0)] for r in R]))
    my,sy=st('c','f0');W=None
    for n in range(it):
        if W is None:mx,sx=st('cm','fm');S=[fe(r['cm'],r['fm'],mx,sx,7) for r in R]
        else:S=[fe(W(r['cm']),r['fm'],my,sy,7) for r in R]
        T=[fe(r['c'],r['f0'],my,sy,7) for r in R];P=pool.map(al,[(a,b,1.2) for a,b in zip(S,T)],chunksize=4)
        X=[];Y=[]
        for r,(i,j) in zip(R,P):
            k=act(r['cm'])[i]&act(r['c'])[j]&((r['fm'][i]>0)==(r['f0'][j]>0));X.append(r['cm'][i[k]]);Y.append(r['c'][j[k]])
        X=np.concatenate(X).astype(np.float64);Y=np.concatenate(Y).astype(np.float64);X1=np.concatenate([X[:,:40],np.ones((len(X),1))],1);A=np.linalg.solve(X1.T@X1+np.eye(41)*len(X)*1e-4,X1.T@Y);e=Y-X1@A
        q=10/np.log(10)*np.sqrt(2*(e[:,1:25]**2).sum(1)).mean();W=lambda c,A=A:np.concatenate([c[:,:40],np.ones((len(c),1))],1)@A
        r2=1-(e[:,:20]**2).sum()/((Y[:,:20]-Y[:,:20].mean(0))**2).sum();print(w,'回',n,'コマ',len(X),'ちがい %.2f'%q,'当たり %.2f'%r2,flush=True)
    O=[]
    for r,(i,j),s,t in zip(R,P,S,T):
        b=np.concatenate([[0],np.cumsum(r['d'])]);n=len(r['f0']);ph=hts.phon(r['lab']);mp=np.interp(np.arange(len(r['fm'])+1),np.r_[i,len(r['fm'])],np.r_[j,n]) if len(i) else None
        # 1 つの Mei のコマに、いくつもの前の声のコマが付くことがある：まん中を取る
        cnt=np.bincount(i,minlength=len(r['fm']));sm=np.bincount(i,weights=j,minlength=len(r['fm']));g=cnt>0;mp=np.interp(np.arange(len(r['fm'])),np.nonzero(g)[0],sm[g]/cnt[g]);e=np.clip(np.round(np.interp(b,np.arange(len(mp)),mp)),0,n).astype(int);e[0]=0;e[-1]=n
        e=np.maximum.accumulate(e);c=np.sqrt(((s[i]-t[j])**2).sum(1)).mean();O.append(dict(k=r['k'],t=r['t'],lab=r['lab'],ph=ph,e=e,d=r['d'],f0=r['f0'],c=r['c'],ls=r['ls'],ap=r['ap'],ap8=r['ap8'],cm=r['cm'],fm=r['fm'],lf=r['lf'],pi=i,pj=j,cost=float(c),pk=r['pk']))
    pickle.dump(dict(R=O,A=A,my=my,sy=sy),open(f'/tmp/koe/u_{w}.pkl','wb'));C=np.array([o['cost'] for o in O]);q=np.argsort(-C)[:6];print(w,'合いにくい',[(O[i]['k'],round(C[i],2),O[i]['t'][:14]) for i in q],'まん中 %.2f'%np.median(C),flush=True)
if __name__=='__main__':
    with Pool(4) as p:
        for w in (sys.argv[1] if len(sys.argv)>1 else 'OHDSMAR'):run(w,p)

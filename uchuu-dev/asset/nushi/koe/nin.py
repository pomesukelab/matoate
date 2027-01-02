# 聞き取りやすさの目安：前からの声で「どの音か」を当てる計算を覚え、①前の声（使わなかった文）②いま公開中の 27 番からの声 ③作り直した声 で、当たる割合をくらべる
#   python nin.py 覚える / python nin.py くらべる 新しい声の場所 番号…
import warnings;warnings.filterwarnings("ignore")
import sys,json,os,pickle,struct,re,numpy as np
from ba import SHO,PAGE,PUB
import koe3 as K,prep,align,hts,lab as LB,unit
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from multiprocessing import Pool
MG={'A':'a','I':'i','U':'u','E':'e','O':'o'}
def fr(c,f,a,b,my,sy):    # 音素 1 つの中の 3 か所の値
    O=[];n=len(c)
    for q in(.3,.5,.7):
        x=int(a+(b-a)*q);g=lambda d:(c[min(max(x+d,0),n-1),1:25]-my[1:25])/sy[1:25];m=int((a+b)/2);O.append(np.r_[g(0),g(-5)-g(0),g(5)-g(0),g(-12),g(12),(c[min(max(x,0),n-1),0]-my[0])/sy[0],float((f[a:max(b,a+1)]>0).mean()),np.log(max(1,b-a)),q])
    return O
def bd(w,t,c,f):           # 音の切れ目（Mei の同じ文と時間を合わせる）
    V=K.vo(w);lab,d,y,lf=prep.mei(t);y=y/np.abs(y).max()*.8+np.random.default_rng(2).standard_normal(len(y))*2e-4;fm,sm,am=prep.ana(y,90,600);cm=prep.mc(sm);S=align.fe(V.W(cm.astype(np.float64)),fm,V.my,V.sy,7);T=align.fe(c,f,V.my,V.sy,7);i,j=align.al((S,T,1.2));cnt=np.bincount(i,minlength=len(fm));s=np.bincount(i,weights=j,minlength=len(fm));g=cnt>0;mp=np.interp(np.arange(len(fm)),np.nonzero(g)[0],s[g]/cnt[g]);b=np.concatenate([[0],np.cumsum(d)]);e=np.clip(np.round(np.interp(b,np.arange(len(mp)),mp)),0,len(c)).astype(int);e[0]=0;e[-1]=len(c);return hts.phon(lab),np.maximum.accumulate(e)
def oboe():
    X=[];Y=[];G=[];W=[];n=0
    for w in 'OHDSMAR':
        D=pickle.load(open(f'/tmp/koe/u_{w}.pkl','rb'));cm=np.median([r['cost'] for r in D['R']])
        for r in D['R']:
            n+=1
            if r['cost']>cm*1.5:continue
            for i,p in enumerate(r['ph']):
                if p in('sil','pau','cl'):continue
                a,b=r['e'][i],r['e'][i+1]
                if b-a<3:continue
                for z in fr(r['c'],r['f0'],a,b,D['my'],D['sy']):X.append(z);Y.append(MG.get(p,p));G.append(n);W.append(w)
    X=np.array(X,np.float32);Y=np.array(Y);G=np.array(G);W=np.array(W);te=G%4==0;f=lambda:make_pipeline(StandardScaler(),MLPClassifier((160,),alpha=.02,batch_size=256,learning_rate_init=1e-3,max_iter=22,early_stopping=True,n_iter_no_change=4,random_state=1));m=f().fit(X[~te],Y[~te]);P=m.predict_proba(X[te]);ok=m.classes_[P.argmax(1)]==Y[te]
    print('覚えた点',len(X),'使わなかった文で当たる割合 %.3f'%ok.mean(),{w:round(float(ok[W[te]==w].mean()),3) for w in 'OHDSMAR'});pickle.dump(f().fit(X,Y),open('/tmp/koe/nin.pkl','wb'));pickle.dump(m,open('/tmp/koe/nin0.pkl','wb'))
_m=None
def test(a):
    global _m
    w,t,b,key,tag=a
    if _m is None:_m=pickle.load(open('/tmp/koe/nin0.pkl','rb'))
    y=prep.dec(b) if not isinstance(b,np.ndarray) else b
    if w=='H':y=y[int(.40*24000):]
    y=y/np.abs(y).max()*.8+np.random.default_rng(1).standard_normal(len(y))*2e-4;f,s,a=prep.ana(y,*prep.RANGE[w],two=True);c=prep.mc(s);ph,e=bd(w,t,c,f);V=K.vo(w);X=[];L=[]
    for i,p in enumerate(ph):
        if p in('sil','pau','cl') or e[i+1]-e[i]<3:continue
        X+=fr(c,f,e[i],e[i+1],V.my,V.sy);L+=[(i,MG.get(p,p))]*3
    P=_m.predict_proba(np.array(X,np.float32));C=list(_m.classes_);ok=[C[q]==l[1] for q,l in zip(P.argmax(1),L)];lp=[P[n,C.index(l[1])] if l[1] in C else 0 for n,l in enumerate(L)];vw=[l[1] in 'aiueoN' for l in L]
    bad=[]
    for n in range(0,len(L),3):
        z=P[n:n+3].mean(0);k=int(z.argmax())
        if C[k]!=L[n][1] and z[k]>.3 and z[C.index(L[n][1])]<.06:bad.append((L[n][0],L[n][1],C[k],round(float(z[k]),2)))
    return tag,w,key,t,float(np.mean(ok)),float(np.mean(lp)),float(np.mean([o for o,v in zip(ok,vw) if v])),float(np.mean([o for o,v in zip(ok,vw) if not v] or [0])),bad,len(L)//3
def pub(n):
    b=open(f'{PUB}v{n}.bin','rb').read();h=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+h]);B=b[4+h:];return {k:B[a:a+l] for k,(a,l) in H.items()}
if __name__=='__main__':
    if sys.argv[1]=='覚える':oboe();sys.exit()
    import make3
    D=sys.argv[2];J=[];K0=json.load(open('/tmp/koe/data.json',encoding='utf8'));prep.V();import base64
    for w in 'OHDSMAR':
        n=0
        for k,t in K0[w]:
            n+=1
            if n%11==0 and len(t)>8:J.append((w,t,base64.b64decode(prep.V()[k].split(',')[-1]),k,'前'))
    for n in sys.argv[3:]:
        Q=pub(n)
        for k,w,t in make3.jobs(int(n)):
            if w not in 'OHDSMAR' or k in K.DON:continue
            J.append((w,make3.yomi(t),Q[k],k,'今'));J.append((w,make3.yomi(t),open(f'{D}/{k}.mp3','rb').read(),k,'新'))
    with Pool(4) as p:O=p.map(test,J,chunksize=2)
    json.dump(O,open('/tmp/koe/nin.json','w',encoding='utf8'),ensure_ascii=False)
    for w in ['OHDSMAR']+list('OHDSMAR'):
        print(w if len(w)==1 else '全員',' ｜ '.join('%s %d文 当たり %.3f（母音 %.3f 子音 %.3f）確かさ %.3f'%(g,len(z),z[:,0].mean(),z[:,2].mean(),z[:,3].mean(),z[:,1].mean()) for g in '前今新' for z in [np.array([o[4:8] for o in O if o[0]==g and o[1] in w] or [[0]*4])]))
    B=[(len(o[8])/max(1,o[9]),o[2],o[3],o[8]) for o in O if o[0]=='新' and o[8]];B.sort(reverse=True);print('聞きまちがえそうな所',sum(len(o[8]) for o in O if o[0]=='新'),'／',sum(o[9] for o in O if o[0]=='新'),'｜いまの声',sum(len(o[8]) for o in O if o[0]=='今'),'｜前の声',sum(len(o[8]) for o in O if o[0]=='前'),'／',sum(o[9] for o in O if o[0]=='前'))
    for b in B[:8]:print('  ',b[1],b[2][:24],b[3][:6])

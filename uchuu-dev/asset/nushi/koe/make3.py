# 作戦 27〜 の台詞を、新しい作り方で作る：make3.py 出力の場所 番号… [-k 鍵の正規表現]
import warnings;warnings.filterwarnings("ignore")
import sys,json,os,re,pickle,time,numpy as np
from ba import SHO,PAGE,PUB
import koe3 as K,nin
from multiprocessing import Pool
import importlib.util
def old():
    sp=importlib.util.spec_from_file_location('voice0',SHO+'voice.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m);return m
OV=old();MOOD,READ=OV.MOOD,OV.READ
def yomi(t):
    for a,b in READ:t=t.replace(a,b)
    return t
def miru(w,y,Q,fm):           # 音ごとに、別の音に聞こえそうかを調べる（切れ目は、作ったときの物）
    global _m
    if _m is None:_m=pickle.load(open('/tmp/koe/nin0.pkl','rb'))
    V=Q['V'];z=y/np.abs(y).max()*.8+np.random.default_rng(1).standard_normal(len(y))*2e-4;f,s,ap=K.prep.ana(z,*K.prep.RANGE[V.w]);c=K.prep.mc(s);b=Q['b'];X=[];L=[]
    for i,p in enumerate(Q['ph']):
        if p in('sil','pau','cl') or b[i+1]-b[i]<3:continue
        X+=nin.fr(c,f,b[i],b[i+1],V.my,V.sy);L.append((i,nin.MG.get(p,p)))
    P=_m.predict_proba(np.array(X,np.float32));C=list(_m.classes_);bad={};S=0.
    for n,(i,p) in enumerate(L):
        q=P[3*n:3*n+3].mean(0);k=int(q.argmax());own=q[C.index(p)] if p in C else 0;S+=own
        if C[k]!=p and str(C[k]) not in NI.get(p,()) and q[k]>.3 and own<.08:bad[i]=(p,str(C[k]),round(float(q[k]),2))
    return bad,S/max(1,len(L)),len(L)
NI={'hy':('h','sh','y'),'ky':('k','y','ch'),'gy':('g','y'),'by':('b','y'),'py':('p','y'),'my':('m','y'),'ny':('n','y'),'ry':('r','y'),'f':('h','u')}   # 前の声にほとんど無い音：聞き分けの計算も覚えていないので、近い音なら よしとする
_m=None
def one(a):
    key,w,t=a[:3];t0=time.time();md=MOOD.get(key,(1,1,1,0,1));q,v,ex,br,lv=md;h=K.heat(md,t) if len(a)<4 else a[3];d=K.DON.get(key) or K.DON.get(w);tt=yomi(t);fm=1.
    if d:dw,fm,pq,sp,b2=d;Q=K.plan(dw,tt,h*.8,v=v**.7*sp,q=pq*q**.4,ex=ex);br=min(.8,br+b2)
    else:Q=K.plan(w,tt,h,v=v**.7,q=q**.4,ex=ex);br=br*.8
    ban={};best=None;n0=None
    for it in range(6):
        y,o=K.synth(Q,br=0,ban=ban);bad,S,n=miru(w,y,Q,fm);sc=len(bad)-S*.5
        if n0 is None:n0=len(bad)
        if best is None or sc<best[0]:best=(sc,o['J'],o,bad,S)
        if not bad:break
        for x,j in zip(Q['L'],o['J']):
            if x['i'] in bad:ban.setdefault(x['i'],set()).add(j)
    bad,S=best[3],best[4];y,o=K.synth(Q,fm=fm,br=br,force=best[1]);z=K.fin(y,w,key,lv);b=K.mp3(z);f=o['f'];return key,w,t,b,dict(len=len(z)/K.SR,con=o['con'],cost=o['cost'],h=h,f0=float(np.median(f[f>0])) if (f>0).any() else 0,lev=float(K.lev(z)),sec=time.time()-t0,n0=n0,bad=[list(v) for v in bad.values()],S=float(S),n=n,it=it+1)
def jobs(n):return OV.daihon(n)
if __name__=='__main__':
    a=sys.argv[2:];rx=None
    if '-k' in a:i=a.index('-k');rx=a[i+1];a=a[:i]+a[i+2:]
    L=[x for n in a for x in jobs(int(n)) if not rx or re.search(rx,x[0])];os.makedirs(sys.argv[1],exist_ok=True);R=[];K.prep.V();t0=time.time()
    with Pool(int(os.environ.get('PN','4'))) as p:
        for k,w,t,b,o in p.imap(one,sorted(L,key=lambda x:x[1]),chunksize=1):
            open(f'{sys.argv[1]}/{k}.mp3','wb').write(b);R.append([k,w,t,o])
            if os.environ.get('V'):print(k,w,'%.1f秒 続き %.2f 強さ %.2f 高さ %.0f 大きさ %.1f らしさ %.2f まちがい %d→%d（%d回）'%(o['len'],o['con'],o['h'],o['f0'],o['lev'],o['S'],o['n0'],len(o['bad']),o['it']),t[:26],flush=True)
    json.dump(R,open(f'{sys.argv[1]}/_hyo.json','w',encoding='utf8'),ensure_ascii=False);print(len(R),'個 %.0f秒'%(time.time()-t0),'まちがい',sum(r[3]['n0'] for r in R),'→',sum(len(r[3]['bad']) for r in R),'／',sum(r[3]['n'] for r in R),'らしさ %.3f'%np.mean([r[3]['S'] for r in R]))

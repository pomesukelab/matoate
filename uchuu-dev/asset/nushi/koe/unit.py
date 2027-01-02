# 前からの声の断片（音素の半分ずつ）をつないで、新しい文の声を作る
import sys,pickle,json,os,subprocess,numpy as np,pyworld as pw
import prep,hts,lab as LB
from scipy.ndimage import gaussian_filter1d as G
SR=24000;FP=5.
VOICED=LB.VCD
PAL={'ky':'k','gy':'g','hy':'h','by':'b','py':'p','my':'m','ny':'n','ry':'r'}
def style(k):return 0 if k[:2] in('op','cl') else 1 if k.startswith('q_t') else 2 if k[:2]=='cm' else 3
class Voice:
    def __init__(s,w,skip=()):
        D=pickle.load(open(f'/tmp/koe/u_{w}.pkl','rb'));s.w=w;s.R=D['R'];s.A=D['A'];s.my=D['my'];s.sy=D['sy'];U=[]
        cm=np.median([r['cost'] for r in s.R])
        for n,r in enumerate(s.R):
            if r['k'] in skip or r['t'] in skip or r['cost']>cm*1.45:continue
            ph=r['ph'];e=r['e'];F=LB.feats(r['lab']);st=style(r['k'])
            for i,p in enumerate(ph):
                if p in('sil','pau'):continue
                a,b=e[i],e[i+1]
                if b-a<2:continue
                m=(a+b)//2;vf=(r['f0'][a:b]>0).mean();bad=abs(vf-1)>.45 if p in VOICED else False
                for h,(x,y) in enumerate(((a,m),(m,b))):
                    if y<=x:continue
                    f=r['f0'][x:y];f=f[f>0];U.append((n,i,h,x,y,p,ph[i-1] if i else 'sil',ph[i+1] if i+1<len(ph) else 'sil',ph[i-2] if i>1 else 'sil',ph[i+2] if i+2<len(ph) else 'sil',np.log(np.median(f)) if len(f) else 0.,st,bad,F[i]['f6']==1 and F[i]['a3']==1))
        s.U=U;s.by={}
        for j,u in enumerate(U):s.by.setdefault((u[5],u[2]),[]).append(j)
        s.S=np.array([(s.R[u[0]]['c'][u[3]][:25]-s.my[:25])/s.sy[:25] for u in U]);s.E=np.array([(s.R[u[0]]['c'][u[4]-1][:25]-s.my[:25])/s.sy[:25] for u in U])
        s.N=np.array([(s.R[u[0]]['c'][min(u[4],len(s.R[u[0]]['c'])-1)][:25]-s.my[:25])/s.sy[:25] for u in U]);s.M=np.array([(s.R[u[0]]['c'][(u[3]+u[4])//2][:25]-s.my[:25])/s.sy[:25] for u in U])
        T=pickle.load(open('/tmp/koe/teki.pkl','rb')).get(w,{}) if os.path.exists('/tmp/koe/teki.pkl') else {};s.tk=np.array([T.get(s.R[u[0]]['k'],{}).get(u[1],.7) for u in U])
        s.len=np.array([u[4]-u[3] for u in U]);s.vf=np.array([(s.R[u[0]]['f0'][u[3]:u[4]]>0).mean() for u in U]);s.f=np.array([u[10] for u in U]);s.st=np.array([u[11] for u in U]);s.bad=np.array([u[12] for u in U]);s.n=np.array([u[0] for u in U]);s.x=np.array([u[3] for u in U]);s.y=np.array([u[4] for u in U])
    def W(s,c):return np.concatenate([c[:,:40],np.ones((len(c),1))],1)@s.A
    def pick(s,T,K=60,wt=None,ban=None):   # T：ほしい断片の一覧（音素、半分、前後、長さ、高さ、形）
        q=dict(ctx=1.2,ctx2=.35,sp=.9,du=.25,f0=.9,st=.35,join=1.,jc=.55,tk=1.6);q.update(wt or {});C=[];TC=[]
        for t in T:
            U=s.U;J=list(s.by.get((t['p'],t['h']),[]));ad=[]
            if t['p'] in PAL and len(J)<40:       # 拗音（ひゃ、びょ、りゅ…）は数が少ない：前半は「い」の前の同じ子音（同じ口の形）、後半は、や・ゆ・よ の終わりからも選ぶ
                ad=[j for j in s.by.get((PAL[t['p']],0),[]) if U[j][7] in('i','I')] if t['h']==0 else [j for j in s.by.get(('y',1),[]) if U[j][7]==t['nx']]
            no=len(J);J=J+ad or s.by.get(({'U':'u','I':'i','A':'a','E':'e','O':'o'}.get(t['p'],t['p'].rstrip('y')),t['h'])) or s.by[('a',t['h'])];J=np.array(J);far=np.r_[np.zeros(no),np.full(len(J)-no,.45 if ad else 0.)]
            nb=6 if t['h']==0 else 7;n2=8 if t['h']==0 else 9;wn=t['pv'] if t['h']==0 else t['nx'];w2=t['pv2'] if t['h']==0 else t['nx2']
            c1=np.array([0. if U[j][nb]==wn else .45 if LB.CL.get(U[j][nb])==LB.CL.get(wn) else 1. for j in J]);oth=np.array([0. if U[j][13-nb]==(t['nx'] if t['h']==0 else t['pv']) else .5 for j in J]);c2=np.array([0. if U[j][n2]==w2 else 1. for j in J])
            z=c1*q['ctx']+oth*.4+c2*q['ctx2'];d=np.sqrt(((s.M[J,1:]-t['c'][1:])**2).mean(1))+.3*np.abs(s.M[J,0]-t['c'][0]);z=z+q['sp']*d+q['du']*np.abs(np.log(s.len[J]/max(1,t['n'])))+s.bad[J]*2.5+np.where(np.isin(s.st[J],t['st']),0,q['st'])+far+(0. if t['p'] in PAL or t['p'] in('f','p') else q['tk'])*np.clip(.45-s.tk[J],0,.45)/.45
            if t['f']>0:z=z+q['f0']*np.where(s.f[J]>0,np.minimum(np.abs(s.f[J]-t['f'])/.25,3),.3 if t['p'] in('hy','h') else 1.5)
            if t['p'] in('hy','h') and t['h']==0:z=z+(1.1 if t['p']=='hy' else .5)*(s.vf[J]>.45)   # ひ・ひゃ は、息の音がはっきりした所から
            if ban and t['i'] in ban:z=z+np.where(np.isin(J,list(ban[t['i']])),30.,0.)
            k=np.argsort(z)[:K];C.append(J[k]);TC.append(z[k])
        B=[];cost=TC[0]
        for i in range(1,len(T)):
            a,b=C[i-1],C[i];D=np.sqrt(((s.N[a][:,None,1:]-s.S[b][None,:,1:])**2).mean(2))*q['join']+.25*np.abs(s.N[a][:,None,0]-s.S[b][None,:,0])+q['jc'];con=(s.n[a][:,None]==s.n[b][None])&(s.y[a][:,None]==s.x[b][None])
            if T[i]['br']:D=D*0
            D=np.where(con,0.,D);X=cost[:,None]+D;B.append(X.argmin(0));cost=X.min(0)+TC[i]
        k=int(cost.argmin());P=[k]
        for bp in B[::-1]:k=int(bp[k]);P.append(k)
        P=P[::-1];s.last=float(cost.min())/len(T);return [int(C[i][k]) for i,k in enumerate(P)]
    def build(s,T,J,sm=5):        # 選んだ断片をつなぐ：声の形（対数 513 点）、息、声の有る無し
        LS=[];AP=[];V=[];jt=[];t0=0
        for i,(t,j) in enumerate(zip(T,J)):
            r=s.R[s.n[j]];a,b=s.x[j],s.y[j];n=t['n'];g=np.clip(a+(np.arange(n)+.5)/n*(b-a)-.5,a,b-1);i0=np.floor(g).astype(int);i1=np.minimum(i0+1,b-1);w=(g-i0)[:,None]
            LS.append(r['ls'][i0].astype(np.float32)*(1-w)+r['ls'][i1].astype(np.float32)*w);AP.append(r['ap8'][i0].astype(np.float32)*(1-w)+r['ap8'][i1].astype(np.float32)*w);V.append(r['f0'][np.round(g).astype(int)]>0)
            if i and not t['br'] and not(s.n[J[i-1]]==s.n[j] and s.y[J[i-1]]==s.x[j]):jt.append(t0)
            t0+=n
        L=np.concatenate(LS);A=np.concatenate(AP);V=np.concatenate(V);ends=np.cumsum([0]+[t['n'] for t in T])
        for x in jt:
            h0=min(sm*2,x);h1=min(sm*2,len(L)-x);d=L[x]-L[x-1];k=G(d,2.);L[x-h0:x]+=k*np.linspace(0,.5,h0)[:,None];L[x:x+h1]-=k*np.linspace(.5,0,h1)[:,None]
        return L,A,V,jt

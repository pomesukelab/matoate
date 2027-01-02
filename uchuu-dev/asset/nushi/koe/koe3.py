# 新しい台詞の声（前からの声の断片をつなぐ）：koe2 に、文ごとの高さ・速さ、話し方の選び方、大きさ、合図音、前の声に無い人を足した物
import warnings;warnings.filterwarnings("ignore")
import sys,pickle,json,os,re,subprocess,numpy as np,pyworld as pw
import prep,hts,lab as LB,unit,pros
from scipy.ndimage import gaussian_filter1d as G,uniform_filter1d as U_
from scipy.signal import butter,sosfilt
SR=24000;FP=5.;HS=int(SR*FP/1000)
PR={};VO={}
def P_(w):
    if w not in PR:PR[w]=pickle.load(open(f'/tmp/koe/p_{w}.pkl','rb'))
    return PR[w]
def vo(w,skip=()):
    k=(w,tuple(skip))
    if k not in VO:VO[k]=unit.Voice(w,skip)
    return VO[k]
# 前の声に無い人：だれの断片を使うか、声の太さ（1 より大きいと、明るく細い）、高さ（倍）、速さ（倍）、息
DON={'P':('H',1.07,.90,1.10,0),'C':('M',.92,.88,.845,.10),'G':('S',.935,.93,.855,.22),'T':('M',1.085,1.22,.845,.03),
 'cm_36_10_0':('R',.955,.90,1.0,.05),'cm_35_7_0':('M',1.05,1.16,1.06,.05),'cm_35_23_0':('D',.965,.88,1.0,.04),'cm_35_23_1':('R',1.05,1.02,1.0,.04),'cm_35_23_2':('S',.96,.98,1.04,.04),'cm_35_23_3':('M',.90,.84,.94,.05)}
RAD={'P','C','cm_35_23_0','cm_35_23_1','cm_35_23_2','cm_35_23_3'}     # 無線ごしの声
LEV={'O':-12.4,'H':-13.3,'D':-15.9,'S':-17.2,'M':-16.6,'A':-16.8,'R':-16.7,'P':-15.,'C':-15.5,'G':-17.8,'T':-17.}  # 声の出ている所の大きさ（dB。前からの声 830 個を測ったまん中の値）
CRE={'O':11.4,'H':12.1,'D':13.4,'S':13.5,'M':14.2,'A':14.4,'R':14.6}   # 山のとがり方（dB。同じく）
def heat(mood,t):   # 気持ちの強さ 0（静か）〜1（叫ぶ）
    q,v,ex,br,lv=mood;return float(np.clip(.44+(q-1.02)*2.5+(ex-1.12)*.9+(v-1)*.8+(.08 if '！' in t else 0),0,1))
def plan(w,t,h,key='cm',v=1.,q=1.,ex=1.,rng=1.,sig=5.,lv=None,KS=.8,skip=()):
    V=vo(w,skip);pr=P_(w);S=pr['st'];PC=[10,25,50,75,90]
    if w in 'OHD':
        s=0 if h<.55 else 2;st=[0,2];pc=np.interp(h,[0,.5,1],[22,50,78]);f=(np.interp(pc,PC,S[0]['f'])*(1-h)+np.interp(pc,PC,S[2]['f'])*h);ms=np.interp(50,PC,S[s]['s'])
    else:
        if h<.42:s=1;st=[1];pc=np.interp(h,[0,.42],[28,70]);f=np.interp(pc,PC,S[1]['f'])
        else:s=3;st=[3];pc=np.interp(h,[.42,1],[22,68]);f=np.interp(pc,PC,S[3]['f'])
        ms=np.interp(50,PC,S[s]['s'])
    if lv is not None:s,f,ms=lv if lv[0] is not None else (s,f,ms);st=[s]+([0,2] if s in(0,2) else [])
    lab,d,y,lf=prep.mei(t);y=y/np.abs(y).max()*.8;y=y+np.random.default_rng(2).standard_normal(len(y))*2e-4;fm,sm,am=prep.ana(y,90,600);cm=prep.mc(sm);c=(V.W(cm.astype(np.float64))[:,:25]-V.my[:25])/V.sy[:25]
    M=pros.rows(lab,d,lf,t,s);ph=hts.phon(lab);r=np.exp(pr['d'].predict(np.c_[M,np.full(len(M),ms)])+ms);n=np.maximum(2,np.round(d*r/v)).astype(int);b0=np.concatenate([[0],np.cumsum(d)])
    for i,p in enumerate(ph):
        if p=='sil':n[i]=10
        if p=='pau':n[i]=int(np.clip(n[i],24,110))
    b=np.concatenate([[0],np.cumsum(n)]);X=[];T=[]
    for i,p in enumerate(ph):
        if p in LB.VCD:
            for a in(.25,.5,.75):X.append(np.r_[M[i],a,f]);T.append(b[i]+n[i]*a)
    Y=pr['f'].predict(np.array(X));Y=Y-np.median(Y);Y=Y*pr['k']**KS*ex**.6*rng;T=np.array(T)
    # 文の終わりが、うしろへ上がらないようにする（前の声の終わりは、かすれて高さが正しく測れず、上がって見えることがある）。たずねる文は別
    QU=t.rstrip('」…。').endswith(('？','?'));W=[i for i,p in enumerate(ph) if p in LB.VCD]
    for z,i in enumerate(W):
        e=next((p for p in ph[i+1:] if p not in('cl',) and not(p in 'AIUEO')),'sil');last=e in('sil','pau') and not any(ph[j] in LB.VCD for j in range(i+1,len(ph)) if j<next((k for k in range(i+1,len(ph)) if ph[k] in('pau','sil')),len(ph)))
        if not last:continue
        end=next((ph[k] for k in range(i+1,len(ph)) if ph[k] in('pau','sil')),'sil');lim=.02 if end=='pau' else -.03
        if end=='sil' and QU:continue
        y0=Y[3*z] if z==0 else min(Y[3*z],max(Y[3*z-1]+.05,-.35));Y[3*z]=y0;Y[3*z+1]=min(Y[3*z+1],y0+lim*.5);Y[3*z+2]=min(Y[3*z+2],Y[3*z+1]+lim*.5)
    tt=np.arange(b[-1]);F=np.interp(tt,T,Y);F=np.exp(G(F,sig)+f)*q
    L=[]
    for i,p in enumerate(ph):
        if p in('sil','pau'):continue
        h0=n[i]//2;pv,nx=ph[i-1],ph[i+1] if i+1<len(ph) else 'sil'
        for hh,k,x in((0,h0,b[i]),(1,n[i]-h0,b[i]+h0)):
            if k<1:continue
            a0,a1=(b0[i],(b0[i]+b0[i+1])//2) if hh==0 else ((b0[i]+b0[i+1])//2,b0[i+1]);cc=c[min(a0,len(c)-1):max(a0+1,a1)].mean(0);L.append(dict(p=p,h=hh,n=int(k),x=int(x),pv=pv,nx=nx,pv2=ph[i-2] if i>1 else 'sil',nx2=ph[i+2] if i+2<len(ph) else 'sil',c=cc,f=float(np.log(F[min(x+k//2,len(F)-1)])) if p in LB.VCD else 0.,br=hh==0 and pv in('sil','pau'),st=st,i=i))
    return dict(ph=ph,n=n,b=b,F=F,L=L,lab=lab,V=V,s=s,h=h)
def warp(LS,fm):    # 声の太さ：声の形を、周波数の向きにのばす・ちぢめる
    n=LS.shape[1];k=np.minimum(np.arange(n)/fm,n-1);i=k.astype(int);w=(k-i).astype(np.float32);j=np.minimum(i+1,n-1);return LS[:,i]*(1-w)+LS[:,j]*w
def synth(Q,fm=1.,br=0.,sm=5,wt=None,K=70,even=.5,ban=None,force=None):
    V=Q['V'];J=force if force is not None else V.pick(Q['L'],K,wt,ban);LS,AP,VV,jt=V.build(Q['L'],J,sm);N=int(Q['b'][-1]);nb=LS.shape[1];S=np.full((N,nb),-23.,np.float32);A=np.ones((N,AP.shape[1]),np.float32);on=np.zeros(N,bool);g=np.zeros(N);k=0;sh=np.zeros(N)
    for t,j in zip(Q['L'],J):
        x,n=t['x'],t['n'];S[x:x+n]=LS[k:k+n];A[x:x+n]=AP[k:k+n];vv=VV[k:k+n].copy()
        if t['p'] in LB.VCD:
            if vv.mean()>.5:vv[:]=True
            on[x:x+n]=vv
        sh[x:x+n]=np.clip((t['c'][0]-V.M[j][0])*V.sy[0]/C0,-1.2,1.2)*even;g[x:x+n]=1.;k+=n
    S+=(G(sh,5)*(g>0))[:,None].astype(np.float32)
    bad=g<.5;i=np.arange(N);idx=np.nonzero(~bad)[0];near=idx[np.clip(np.searchsorted(idx,i),0,len(idx)-1)];pre=idx[np.clip(np.searchsorted(idx,i)-1,0,len(idx)-1)];ne=np.where(np.abs(i-pre)<=np.abs(near-i),pre,near);S[bad]=S[ne[bad]]-np.minimum(np.abs(i-ne)[bad]*.55,14)[:,None];A[bad]=1.
    m=on&(A[:,:20].mean(1)>.9);ok=on&~m
    if ok.any():
        z=np.nonzero(ok)[0]
        for x in np.nonzero(m)[0]:A[x]=A[z[np.abs(z-x).argmin()]]
    # 声の有る無しが、1〜3 コマだけ入れかわる所をならす
    v=on.copy();p=0
    while p<N:
        e=p
        while e<N and v[e]==v[p]:e+=1
        if e-p<=3 and p>0 and e<N:on[p:e]=~v[p]
        p=e
    if fm!=1:S=warp(S,fm)
    A=np.clip(A+(1-A)*br*.5*np.linspace(.3,1,A.shape[1])[None],0,1);f=np.where(on,Q['F'],0.);bins=np.arange(nb);AF=np.stack([np.interp(bins,np.arange(A.shape[1])*8,a) for a in A])
    y=pw.synthesize(np.ascontiguousarray(f.astype(np.float64)),np.ascontiguousarray(np.exp(S.astype(np.float64))),np.ascontiguousarray(np.clip(AF,1e-4,1).astype(np.float64)),SR,FP)[:N*HS];y=sosfilt(butter(2,70,'high',fs=SR,output='sos'),y);return y,dict(J=J,jt=len(jt),units=len(J),cost=V.last,f=f,S=S,con=1-len(jt)/max(1,len(J)),g=g)
C0=None
def _c0():
    global C0;a=np.full((1,513),1e-4);C0=float(prep.mc(a*np.e)[0,0]-prep.mc(a)[0,0])
_c0()
def act(y,d=.12):e=np.sqrt(np.maximum(U_(y*y,int(.1*SR)),0));return e>e.max()*d
def lev(y):return 20*np.log10(np.sqrt((y[act(y)]**2).mean())+1e-9)
def crest(y):a=act(y);return 20*np.log10(np.abs(y).max()/np.sqrt((y[a]**2).mean()))
def fin(y,w,key,lv=1.,target=None,cr=None):       # 大きさ（前からの声と同じ）、山のつぶし方、無線ごしの声
    r=np.random.default_rng(len(y));rad=w in RAD or key in RAD
    if rad:y=sosfilt(butter(3,[330,3500],'band',fs=SR,output='sos'),y)
    i=np.nonzero(act(y,.02))[0];y=y[max(0,i[0]-int(.03*SR)):i[-1]+int(.12*SR)];ed=int(.012*SR);y=y.copy();y[:ed]*=np.linspace(0,1,ed);y[-ed*4:]*=np.linspace(1,0,ed*4)
    T=(target if target is not None else LEV[w])+20*np.log10(lv);a=act(y);y=y*10**((T-lev(y))/20);pk=cr if cr is not None else CRE.get(w,13.)
    lim=10**((T+pk)/20);lim=min(lim,.93)
    for _ in range(3):
        k=lim*.62;z=np.abs(y);y=np.where(z>k,np.sign(y)*(k+(lim-k)*np.tanh((z-k)/(lim-k))),y);y=y*10**((T-lev(y))/20)
    if w=='P':
        y=np.concatenate([np.zeros(int(.1*SR)),y,np.zeros(int(.1*SR))]);t=np.arange(len(y))/SR;s=np.sqrt((y[act(y)]**2).mean());rot=sosfilt(butter(2,[180,2200],'band',fs=SR,output='sos'),r.standard_normal(len(y)))*(.5+.5*np.maximum(0,np.sin(2*np.pi*17.5*t))**3);y=y+rot/rot.std()*s*.16;e=np.minimum(1,np.minimum(np.arange(len(y)),len(y)-1-np.arange(len(y)))/900.);y=np.tanh(y*e*1.15)/1.15
    elif rad:
        y=np.concatenate([np.zeros(int(.07*SR)),y,np.zeros(int(.12*SR))]);s=np.sqrt((y[act(y)]**2).mean());ns=sosfilt(butter(2,[500,3200],'band',fs=SR,output='sos'),r.standard_normal(len(y)));y=y+ns/ns.std()*s*.07;e=np.minimum(1,np.minimum(np.arange(len(y)),len(y)-1-np.arange(len(y)))/300.);y=np.tanh(y*e*1.2)/1.2
    y=np.clip(y,-.97,.97)
    if w=='H':y=np.concatenate([beep(),y])
    return y
_bp=None
def beep():
    global _bp
    if _bp is None:_bp=prep.old('op_0_1')[:int(.385*SR)]
    return _bp
def mp3(y,sr=SR,br='32k'):return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a',br,'-f','mp3','-'],input=np.clip(y,-1,1).astype(np.float32).tobytes(),capture_output=True).stdout

# 足回りの音：戦車の履帯とエンジン、人の足音、敵の足音。python3 ashi_snd.py 出力.bin [確かめる絵.png [名前の始まり…]]
#   録音（cc0/。すべて CC0。出どころは cc0/README.md）を小さく切った粒と、計算で作った音を合わせて作る。並べ方は teki_snd.py と同じで、part_ashi.js が読む
#   名前の最後が L の音は、つなぎ目なく繰り返せる。乱数は音ごとに決めてあるので、1 つだけ直しても、ほかの音は変わらない
import numpy as np,sys,os,json,struct,subprocess,zlib
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfilt
SR=44100;pi=np.pi;HERE=os.path.dirname(os.path.abspath(__file__));R=np.random.default_rng(1)
N=lambda d:int(SR*d)
T=lambda d:np.arange(N(d))/SR
nz=lambda d:R.standard_normal(N(d))
rms=lambda x:np.sqrt(np.mean(x**2))+1e-9
_c={}
def rd(f): # 録音を読む
    if f not in _c: _c[f]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{HERE}/cc0/{f}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(float)
    return _c[f]
def bp(x,lo,hi,n=2): return sosfilt(butter(n,[lo,min(hi,SR*.49)],'band',fs=SR,output='sos') if lo and hi else butter(n,min(hi,SR*.49) if hi else lo,'low' if hi else 'high',fs=SR,output='sos'),x)
def put(o,x,t,g=1.):
    i=int(t*SR);n=min(len(x),len(o)-i)
    if n>0 and i>=0: o[i:i+n]+=x[:n]*g
    return o
sat=lambda x,k:np.tanh(x*k)/np.tanh(k)
def fade(x,a=.0006,b=.03): n,m=max(1,N(a)),min(N(b),len(x));x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m)**1.5;return x
def pit(x,r): m=int(len(x)/r);return np.interp(np.arange(m)*r,np.arange(len(x)),x) # 高さを変える（r>1 で高く短く）
nrm=lambda y,d:y/(np.sqrt(np.mean(y**2)*d)+1e-9)
def cut(x,d,k=.38,a=.0008): # たたいた音の頭から d 秒。うしろは自然に消す
    e=np.abs(x);i=max(0,int(np.argmax(e>e.max()*.12))-N(.001));y=x[i:i+N(d)].copy();n=len(y);y*=np.exp(-np.arange(n)/SR/(d*k));m=N(a);y[:m]*=np.linspace(0,1,m);q=int(n*.2);y[-q:]*=np.linspace(1,0,q);return nrm(y,d)
def piece(X,d): x=X[R.integers(len(X))];n=N(d);i=R.integers(0,max(1,len(x)-n-1));y=x[i:i+n];return nrm(y*np.hanning(len(y)),d) # 録音の中ほどを、短く切り出す
def res(d,modes): t=T(d);return sum(a*np.sin(2*pi*f*t+R.random()*6.28)*np.exp(-t/q) for f,q,a in modes)
def thump(d,f0,f1,q,n=.3,s=.014): t=T(d);return np.sin(2*pi*np.cumsum(f1+(f0-f1)*np.exp(-t/s))/SR)*np.exp(-t/q)*np.minimum(1,t/.0015)+bp(nz(d),40,420)*np.exp(-t/(q*.6))*n
def grit(d,n,lo,hi,q0,q1,tm,pw=1.6,late=0.): # 砂や小石：小さな粒が、たくさん当たる。tm＝粒が集まる早さ、late＝あとから転がる割合
    o=np.zeros(N(d)+N(.06))
    for _ in range(n):
        t=R.exponential(tm) if R.random()>late else R.uniform(tm,d*.9);f=np.exp(R.uniform(np.log(lo),np.log(hi)));q=np.exp(R.uniform(np.log(q0),np.log(q1)));m=N(q*6);u=np.arange(m)/SR;x=(np.sin(2*pi*f*u+R.random()*6.28)+.6*np.sin(2*pi*f*R.uniform(1.4,2.7)*u)+.5*R.standard_normal(m))*np.exp(-u/q);put(o,x,t,min(6,R.pareto(pw)+.25)*np.exp(-t/(d*.8))*(1500/f)**.25)
    return o[:N(d)]
def air(x,g=.16,tail=.3,lp=3200,ms=((9,1.),(17,.8),(29,.65),(47,.5),(73,.4),(111,.3))): # 外の響き：地面と建物からの短いはね返り
    n=len(x)+N(tail*.8);t=T(tail);h=R.standard_normal(len(t))*np.exp(-t/(tail*.24));h[:N(.006)]=0
    for m,a in ms:
        if N(m/1000)<len(h): h[N(m/1000)]+=a*10
    h=bp(h,140,lp,1);m=n+len(h);X=np.zeros(n);X[:len(x)]=x;y=np.fft.irfft(np.fft.rfft(X,m)*np.fft.rfft(h,m),m)[:n];return X+y*g*np.abs(x).max()/(np.abs(y).max()+1e-9)
# ---- つなぎ目のない音：一周する列に足していき、帯域や響きも一周させて計算する
def cir(x,lo,hi,n=2): m=len(x);return bp(np.concatenate([x,x]),lo,hi,n)[m:]
def lay(o,x,t,g=1.):
    i=int(t*SR)%len(o);k=len(o);n=len(x)
    while n>0: a=min(n,k-i);o[i:i+a]+=x[:a]*g;x=x[a:];n-=a;i=0
def cconv(x,h): n=len(x);H=np.zeros(n);H[:min(n,len(h))]=h[:n];return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(H),n)
def smooth(n,k): x=np.fft.irfft(np.fft.rfft(R.standard_normal(n))*(np.arange(n//2+1)<=k),n);return x/(x.std()+1e-9) # なめらかなゆれ（一周してつながる、大きさ 1）
def cn(n,mag): f=np.maximum(np.fft.rfftfreq(n,1/SR),1);x=np.fft.irfft(mag(f)*np.exp(2j*pi*R.random(len(f))),n);return x/rms(x)
pk=lambda f,c,w:np.exp(-(np.log(f/c)/w)**2)
def cair(x,g=.30,tail=.32,lp=3800):
    t=T(tail);r=np.random.default_rng(4);h=r.standard_normal(len(t))*np.exp(-t/(tail*.24));h[:N(.006)]=0
    for ms,a in ((7,1.),(13,.8),(21,.7),(34,.5),(55,.4),(83,.3)): h[N(ms/1000)]+=a*9
    y=cconv(x,bp(h,130,lp,1));return x+y/rms(y)*rms(x)*g

# ================= 履帯 =================
# 左右どちらか 1 本ぶん。板 1 枚（15.8cm）ごとに、起動輪の歯にかかる音、地面をたたく音、転輪が継ぎ目をこえる音、上を通る板のばたつき、ピンのきしみを、本物と同じ順に並べる。
#   板ごとに音の大きさと高さがちがうので、履帯が一周するたびに同じ調子がもどってくる。きしみは起動輪の決まった歯で出るので「キュラ・キュル」と続く
RW=np.array([2.22,1.33,.44,-.45,-1.34,-2.23]) # 転輪の場所（TKW.bin の meta.rw と同じ）
def link(f0,d=.09): # 板 1 枚：ぶあつい鋼。となりとピンでつながっているので、響きは短い
    f=f0*np.array([1,1.52,2.13,2.74,3.46,4.31,5.6,7.2,9.1])*R.uniform(.94,1.06,9);f=f[f<15000];y=res(d,list(zip(f,.020*(f0/f)**.55*R.uniform(.7,1.4,len(f)),(f/f0)**-.35*R.uniform(.4,1.,len(f)))));n=N(.004);y[:n]+=R.standard_normal(n)*np.exp(-np.arange(n)/SR/.0011)*1.6;y[:12]*=np.linspace(0,1,12);return nrm(y,d)
_h=[None]
def hull(): # 車体：大きな鋼の箱が、履帯のたたく力で鳴る
    if _h[0] is None:
        t=T(.35);r=np.random.default_rng(8);h=np.zeros(len(t))
        for f in np.geomspace(58,1500,46)*r.uniform(.95,1.05,46): h+=np.sin(2*pi*f*t+r.random()*6.28)*np.exp(-t/(.075*(120/f)**.42))*(f/180)**-.28*r.uniform(.4,1)
        _h[0]=h/np.sqrt(np.sum(h**2))
    return _h[0]
def wob(n,lo=15,hi=120): j=np.cumsum(R.standard_normal(n));j=bp(j-np.linspace(j[0],j[-1],n),lo,hi,1);return j/(np.abs(j).max()+1e-9)
def cutg(f,a,b): x=bp(rd(f)[N(a):N(b)],420,None);return x/rms(x)
def sq_rec(f0,d,ro=.5): # きしみ：油の切れた鉄の門の録音から切り出し、高さを曲げる
    G=[cutg('gate-4',.05,1.1),cutg('gate-4',1.1,2.1),cutg('gate-4',2.1,2.85),cutg('gate-4',3.8,4.4),cutg('gate-1',.62,1.25),cutg('gate-1',1.25,1.8),cutg('gate-3',.02,.7)];s=G[R.integers(len(G))];n=N(d);u=np.linspace(0,1,n);b=R.choice([.10,.16,-.08])
    r=f0/1110*R.uniform(.96,1.04)*(1+b*(1-np.exp(-u*4))-.06*u**2)*(1+.02*wob(n));k=int(r.sum())+4;i=R.integers(0,max(1,len(s)-k));p=np.cumsum(r)+i;p=p[p<len(s)-2];y=np.interp(p,np.arange(len(s)),s);u=np.linspace(0,1,len(y));e=np.minimum(1,u/.07)*np.minimum(1,(1-u)/.45)**1.3;return nrm(y*e*(1-ro*.5*(1+np.sin(2*pi*np.cumsum(np.full(len(y),R.uniform(60,130)))/SR+R.random()*6))),d)
def sq_syn(f0,d,ro=.5): # きしみ：計算。整数倍からはずれた高さが、たくさん重なる
    n=N(d);u=np.linspace(0,1,n);g=(1+R.choice([.05,.09,-.05])*(1-np.exp(-u*4))-.04*u**2)*(1+.02*wob(n));y=np.zeros(n)
    for m in range(1,16): f=f0*.52*m*(1+.012*R.standard_normal());y+=pk(f,2300,.88)*R.uniform(.25,1)*np.sin(2*pi*np.cumsum(f*g)/SR+R.random()*6.28)*(f<14000)
    y+=bp(R.standard_normal(n),900,7000,1)*.8*np.std(y);e=np.minimum(1,u/.07)*np.minimum(1,(1-u)/.45)**1.3;return nrm(y*e*(1-ro*.5*(1+np.sin(2*pi*np.cumsum(np.full(n,R.uniform(60,130)))/SR+R.random()*6))),d)
squeak=lambda f,d:sq_rec(f,d) if R.random()<.68 else sq_syn(f,d)
OB=np.array([63,141,283,566,1131,2263,4525,8800.]) # 1 オクターブごとのまん中
def tone(x,tg): # 1 オクターブごとの強さの割合を tg（dB）に合わせる（一周する音のまま）。録音した履帯は 100〜800Hz が強く、上へ行くほど弱い
    n=len(x);f=np.maximum(np.fft.rfftfreq(n,1/SR),1);X=np.fft.rfft(x);g=np.zeros(8);tg=np.array(tg,float)
    for _ in range(4): P=np.abs(X*10**(np.interp(np.log(f),np.log(OB),g)/20))**2;l=np.array([10*np.log10(P[(f>=c/2**.5)&(f<c*2**.5)].sum()/P.sum()+1e-12) for c in OB]);g+=np.clip(tg-l,-30,30)*.8
    y=np.fft.irfft(X*10**(np.interp(np.log(f),np.log(OB),g)/20),n);return y/rms(y)
TK_EQ=(-14,-9,-6,-5.5,-7,-10.5,-16,-24);SQ_EQ=(-40,-34,-26,-14,-6,-3,-8,-16)
TT=11;RU=np.array([1.,.35,.05,0,0,.75,.3,.05,0,0,0]) # 起動輪の歯 11 枚のうち 2 か所が、ピンを強くこする
AC=np.array([2.3,.9,.45,.40,.55,1.7,.75,.40,.35,.45,.60]) # 歯ごとの、当たりの強さ。強い歯が「ガラ、ガラ」の調子を作る（全部同じ強さだと、速いときに、ただの「ザー」になる）
def track(v,NL,k,mix=None):
    Tl=.158/v;D=NL*k*Tl;n=int(round(D*SR));B={c:np.zeros(n) for c in ('spr','gnd','whl','ret','sqk','rat')};fast=min(1,v/9)
    gA=np.exp((.40-.16*fast)*R.standard_normal(NL));pA=R.uniform(.95,1.05,NL);gA[R.choice(NL,max(2,NL//18),replace=False)]*=1.8 # がたの大きい板がまじる
    HM=[rd(f'hammer-{i}') for i in (3,4,5)];PM=[rd(f'impactPlate_medium_00{i}') for i in range(5)];PH=[rd(f'impactPlate_heavy_00{i}') for i in range(5)];POT=[rd(f'metalPot{i}') for i in (1,2,3)]
    cd=.10-.045*fast;C=[cut(pit(x,r),cd) for x in HM+PM for r in (.72,.86,1.)]+[link(f,cd) for f in R.uniform(560,980,14)];G=[cut(pit(x,r),.16-.07*fast) for x in PH for r in (.62,.78,.95)];W=[cut(bp(pit(x,r),None,900),.09) for x in PH+PM for r in (.55,.7)];ph=RW/.158%1
    sl=1+.36*smooth(n//512+1,max(2,int(D*3.2)));at=lambda t:sl[int(t/D*(len(sl)-1))%len(sl)];jt=.05-.03*fast;j=lambda s=1.:R.normal(0,s*jt*Tl+.0005)
    for q in range(NL*k):
        i=q%NL;z=q%TT;t0=q*Tl
        lay(B['spr'],C[(i*7+q//NL)%len(C)] if R.random()<.8 else C[R.integers(len(C))],t0+j(),gA[i]*R.uniform(.8,1.15)*at(t0)*AC[z])
        lay(B['gnd'],G[(i*5)%len(G)],t0+.37*Tl+j(),gA[(i+31)%NL]**.7*R.uniform(.8,1.15)*AC[(z+7)%TT]**.7)
        for w in range(6): lay(B['whl'],W[(i*3+w*5)%len(W)],t0+ph[w]*Tl+j(.6),R.uniform(.6,1.05)*(1.25 if w in(0,5) else .8))
        if R.random()<.5: lay(B['ret'],C[R.integers(len(C))],t0+R.random()*Tl,R.uniform(.2,.8)*max(0,at(t0+.3)-.5))
        if RU[z]>0 and R.random()<.95: lay(B['sqk'],squeak((1480 if z<5 else 1890)*pA[i],np.clip((1.9 if RU[z]>.6 else 1.1)*Tl*R.uniform(.85,1.15),.05,.17)),t0+.45*Tl+j(.6),RU[z]*(.55+.33*gA[i])*R.uniform(.75,1.1))
    for _ in range(int(D*(11+v*2.2))): lay(B['rat'],piece(POT+HM,R.uniform(.05,.14)),R.random()*D,R.uniform(.2,1)*at(R.random()*D))
    m=dict(spr=1.+.5*fast,gnd=.75+.15*fast,whl=.35,ret=.28,sqk=.30-.06*fast,rat=.26,hull=.5);m.update(mix or {});B={c:x/rms(x) for c,x in B.items()}
    h=B['spr']*m['spr']+B['gnd']*m['gnd']+B['whl']*m['whl'];h/=rms(h)/1.6;H=cconv(h,hull());y=tone(h*.55+B['ret']*m['ret']+B['rat']*m['rat']+H/rms(H)*m['hull'],TK_EQ);s=tone(cir(B['sqk'],700,None,1),SQ_EQ);y=cair(y+s*m['sqk'],.14);y/=rms(y);return np.tanh(y*.42)/.42
def trk0L(): return track(1.5,44,1)
def trk1L(): return track(3.2,88,1)
def trk2L(): return track(6.,88,2)
def trk3L(): return track(10.5,88,3)
def scrL(): # その場で向きを変える：ゴムと鉄の底が、地面を横にこする「ギュギュ、ゴゴゴ」
    n=N(4.);o=np.zeros(n);PH=[rd(f'impactPlate_heavy_00{i}') for i in range(5)];SK=[bp(rd('tire_skid-4')[N(.1):N(4.8)],90,None)];t=0.
    while t<4.: g=R.uniform(.5,1.);lay(o,cut(pit(PH[R.integers(5)],R.uniform(.45,.7)),.2),t,g*1.2);lay(o,sq_rec(R.uniform(700,1050),R.uniform(.12,.30),.8),t+R.uniform(0,.05),g*.75);t+=R.uniform(.055,.21)
    y=o/rms(o);x=np.zeros(n)
    for _ in range(60): lay(x,piece(SK,.35),R.random()*4,R.uniform(.5,1))
    y=y+x/rms(x)*.55+cn(n,lambda f:pk(f,130,.6))*.45*(1+.5*smooth(n,30));H=cconv(y,hull());return cair(y+H/rms(H)*rms(y)*.6)
def grsL(): # 土と砂利をふみくだく「ザクザク、バリバリ」
    n=N(4.);o=np.zeros(n);X=[rd('ice-2')[N(.35):],rd('ice-3'),rd('ice-4'),rd('ground_slam-1'),rd('ground_slam-2'),rd('dig-1')[:N(.3)]]
    for _ in range(420): lay(o,piece(X,R.uniform(.04,.16)),R.random()*4,R.uniform(.15,1)**1.5)
    for _ in range(26): lay(o,grit(.12,40,900,6000,.0008,.004,.03),R.random()*4,R.uniform(.05,.2))
    return cir(o,90,9000,1)+cn(n,lambda f:pk(f,150,.7))*rms(o)*.5
def grhL(): # かたい道：小石をひきつぶす音と、こすれる「ザー」
    n=N(3.);o=np.zeros(n);X=[rd('ice-2')[N(.35):],rd('ground_slam-2'),rd('tire_skid-4')[N(.1):N(2.2)]]
    for _ in range(300): lay(o,piece(X,R.uniform(.03,.10)),R.random()*3,R.uniform(.1,1)**2)
    for _ in range(90): lay(o,grit(.05,5,1800,7500,.0006,.002,.012),R.random()*3,R.uniform(.05,.5))
    return cir(o,220,9000,1)+cn(n,lambda f:pk(f,900,1.))*rms(o)*.6
def grwL(): # 水の中：かきわける音
    n=N(3.5);o=np.zeros(n);X=[rd('splash-2'),rd('splash-5'),rd('splash-3')[N(.4):]]
    for _ in range(170): lay(o,piece(X,R.uniform(.08,.3)),R.random()*3.5,R.uniform(.2,1))
    return cir(o,150,9000,1)+cn(n,lambda f:pk(f,300,.8))*rms(o)*.5
def tclk(i): # 板が大きく鳴る「ガキン」。ときどき混ぜる
    o=np.zeros(N(.5));put(o,cut(pit(rd(f'hammer-{3+i%3}'),(.62,.7,.58,.8,.66)[i]),.3,.5),0,1.);put(o,cut(pit(rd(f'impactPlate_heavy_00{i}'),.72),.4,.5),.003,.9);put(o,link((520,610,470,700,560)[i],.2),.002,.8);put(o,cut(pit(rd(f'impactPlate_medium_00{i}'),.8),.2),(.09,.13,.07,.11,.15)[i],.45);return air(fade(o,.0004,.1),.3,.45)
def tgo(i): # 動き出し：たるんだ履帯が張って、板が続けて鳴る「ガコッ、ガラガラッ」
    d=1.05;o=np.zeros(N(d));put(o,thump(.5,(95,82)[i],38,.09,.6),0,1.6);put(o,cut(pit(rd('impactPlate_heavy_004'),.55),.5,.5),0,1.4)
    for k in range(11): t=.05+k*(.062-.0022*k)+R.normal(0,.006);put(o,cut(pit(rd(f'hammer-{3+R.integers(3)}'),R.uniform(.62,.9)),.12),t,R.uniform(.35,.8)*(1-k*.045));put(o,cut(pit(rd(f'impactPlate_medium_00{R.integers(5)}'),R.uniform(.6,.8)),.14),t+.008,.55)
    for t in (.10,.36): put(o,squeak(R.uniform(1200,1700),.15),t,.5)
    return air(fade(o,.0004,.15),.25,.45)
def tstp(i): # 止まる：制動の「キィーッ」と、車体が前へのめってもどる「ガコン…ギシ」
    d=1.55;o=np.zeros(N(d));L=(.62,.50)[i];y=sq_rec((1330,1120)[i],L,.25);put(o,y/np.abs(y).max()*np.linspace(1,.6,len(y)),0,.38);put(o,sq_syn((1330,1120)[i]*1.5,L*.8,.4),.04,.22)
    for k in range(7): t=.02+k*.045*(1+k*.13);put(o,cut(pit(rd(f'hammer-{3+R.integers(3)}'),R.uniform(.6,.85)),.12),t,R.uniform(.25,.5))
    put(o,thump(.6,(88,76)[i],34,.11,.7),L,1.7);put(o,cut(pit(rd('impactPlate_heavy_002'),.5),.5,.5),L,1.3);put(o,sq_rec(560,.3,.9),L+.16,.35);put(o,cut(pit(rd('impactPlate_heavy_001'),.6),.3),L+.44,.5);return air(fade(o,.002,.2),.25,.5)
# ================= エンジン =================
# 12 気筒のディーゼル：シリンダーごとに燃え方のくせがあり、毎回少しちがう。2 本の排気管の中を波が行き来して、低いうなりになる
def pipe(x,L,r,lp): f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(np.fft.rfft(x)/(1+r/(1+(f/lp)**2)**.5*np.exp(-4j*pi*f*L/510)),len(x))
def engine(rate,D,load,cyl=12): # rate＝1 秒に燃える回数、load＝力の入り方 0〜1
    cyc=max(1,round(D*rate/cyl));nf=cyc*cyl;D=nf/rate;n=int(round(D*SR));A=np.zeros(n);B=np.zeros(n);K=np.zeros(n);ps=1+.24*R.standard_normal(cyl);tp=.05*R.standard_normal(cyl);t=T(.05);w=.0042*(1-.25*load);u=t-.004;pul=t/w*np.exp(1-t/w)-.45*u/(w*2.2)*np.exp(1-u/(w*2.2))*(u>0)
    for q in range(nf): i=q%cyl;t0=(q+tp[i]+R.normal(0,.018))/rate;lay(A if i&1 else B,pul,t0,ps[i]*(1+.13*R.standard_normal()));m=N(.018);lay(K,bp(R.standard_normal(m),900,5200,1)*np.exp(-np.arange(m)/SR/.0032)*(1+.4*R.standard_normal()),t0+.001,abs(ps[i])*(1.1-.25*load)) # K＝ディーゼルの「カラカラ」
    a=cir(pipe(A,1.9,.62,900)+pipe(B,2.5,.62,850),24,None,1);a/=rms(a);low=cir(a,None,420,1);mid=cir(np.tanh(a*1.6),180,1700,1);K=cconv(K,res(.03,list(zip([780,1240,1830,2620,3500,4700],[.004,.0034,.0028,.002,.0016,.0012],[1,1,.9,.7,.5,.3]))));ev=cir(np.abs(a),None,60,1);ev/=rms(ev)
    fan=cn(n,lambda f:1/(1+(f/900)**2)*(f/(f+160)))*(.75+.25*ev);hs=cn(n,lambda f:pk(f,2900,.6))*(.6+.4*ev);tw=cn(n,lambda f:pk(f,1500+2300*load,.018)) # 冷やすファンと吸気、過給機
    gw=sum(np.sin(2*pi*round(o*rate/cyl*2*D)/D*np.arange(n)/SR+o)*w for o,w in ((17,1),(23,.6),(31,.4)))
    y=low/rms(low)*(1.-.1*load)+mid/rms(mid)*(.42+.32*load)+K/rms(K)*(.34-.06*load)+fan*(.16+.16*load)+hs*(.03+.06*load)+gw/rms(gw)*(.05+.05*load)+tw*(.012+.035*load);y/=rms(y);return np.tanh(y*.5)/.5
def eng0L(): return engine(38,3.2,0.)
def eng1L(): return engine(78,3.2,.7)
def eng2L(): return engine(122,3.2,1.)
def turL(): # 砲塔を回す：油圧のうなりと、歯車のかみ合い
    n=N(2.);t=np.arange(n)/SR;y=sum(a*np.sin(2*pi*round(f*2)/2*t+f) for f,a in ((118,.5),(236,1.),(472,.7),(708,.4),(1180,.3),(1888,.16)))*(1+.18*np.sin(2*pi*29*t));o=np.zeros(n)
    for k in range(58): lay(o,cut(pit(rd(f'impactPlate_medium_00{k%5}'),R.uniform(.9,1.2)),.04),k/29+R.normal(0,.0015),R.uniform(.4,1))
    return y/rms(y)*.7+cir(o,400,6000,1)/rms(o)*.45+cn(n,lambda f:pk(f,1400,.8))*.25
def tyrL(): # タイヤが道をかむ「ゴー」
    n=N(3.);t=np.arange(n)/SR;return cn(n,lambda f:pk(f,190,.6)+pk(f,820,.55)*.75+pk(f,2600,.7)*.16)*(1+.10*smooth(n,60))+sum(np.sin(2*pi*round(f*3)/3*t+f) for f in (311,322,467))*.05
# ================= 人の足音 =================
# 本物の靴音の録音（コンクリート、草、じゅうたん）を、かかとと、少しおくれて着くつま先に使い、道ごとに、草・小石・水・鉄板の音を足す
#   ここでは響きを足さない（まわりの響きは、ゲームの rvSend が付ける。先に付けると、足音ではなく、物を落とした音に聞こえる）
def foot(k,i,r,d=.3): x=rd(f'footstep_{k}_00{i%5}');e=np.abs(x);j=max(0,int(np.argmax(e>e.max()*.08))-60);y=pit(x[j:],r)[:N(d)].copy();m=N(.02);y[-m:]*=np.linspace(1,0,m);return y/np.abs(y).max()
def grain(X,d,a,q,hp,lp=None): x=X[R.integers(len(X))];n=N(d);i=R.integers(0,max(1,len(x)-n));y=x[i:i+n];t=np.arange(len(y))/SR;y=bp(y,hp,lp,1)*(1-np.exp(-t/a))*np.exp(-t/q);return y/(np.abs(y).max()+1e-9) # 録音の質感を、足の重さがかかる形で切り出す。a＝立ち上がり、q＝消える早さ
def step(i,heel,toe,g,ex=None,d=.45,rr=(.92,1.12)): # かかと（いくつか書くと、混ぜる）、つま先、道の音 ex()
    o=np.zeros(N(d));q=R.uniform(*rr);H=heel.split('+')
    for k in H: put(o,foot(k,i,q*R.uniform(.98,1.02)),R.uniform(0,.0015),1/len(H))
    put(o,foot(toe,i*2+1,R.uniform(1.05,1.3)),R.uniform(.05,.085),R.uniform(.8,1.2)*g)
    if ex: put(o,ex(),R.uniform(0,.006),R.uniform(.7,1.2))
    return fade(o/np.abs(o).max(),.0008,.06)
def brt(x,g=1.8,cut=4,lo=600,hi=2600,fc=140): f=np.fft.rfftfreq(2*len(x),1/SR)+1e-3;return np.fft.irfft(np.fft.rfft(x,2*len(x))*(1+g/(1+(lo/f)**2)/(1+(f/hi)**2))*10**(-cut/20/(1+(f/fc)**2)),2*len(x))[:len(x)] # かたい所の足音を、少し明るくする（もとの録音はこもっていて、スマホの小さなスピーカーでは低い所が消えて、ほとんど残らない）
ICE=lambda:[rd('ice-2')[N(.38):N(.78)],rd('ice-3')[N(.2):N(.75)],rd('ice-4')[N(.1):N(.8)]]
LEAF=lambda:[rd('leaves-1')[:N(.7)]]
def fa(i): return brt(step(i,'concrete+grass','carpet',.35,lambda:grain(ICE(),.14,.004,.03,900)*.055)) # かたい道：砂粒を少しふむ
def fs(i): return step(i,'grass','grass',.5,lambda:grain(LEAF(),.22,.012,.07,900)*.10) # 土と草
def fg(i): return step(i,'grass','grass',.5,lambda:grain(ICE(),.24,.018,.07,350)*.15) # がれき、砂利：重さがかかってから、小石がくずれる
def fm(i): return step(i,'concrete','carpet',.4,lambda:bp(cut(rd(f'impactPlate_light_00{(i*2)%5}'),.4,.5),180,1700,1)*.034,.6) # 鉄の階段：板が鳴る
def fw(i): return step(i,'grass','carpet',.4,lambda:grain([rd('splash-2'),rd('splash-5')],.38,.03,.12,200)*.34,.55) # 水たまり、川
def fr(i): return brt(step(i,'concrete','concrete',.3,lambda:grain(ICE(),.2,.006,.04,700)*.08,.45,(.86,1.04))) # 地底の岩
def fh(i): # しげみ（笹、しだ）をかき分ける「ガサッ」
    o=np.zeros(N(.46));put(o,grain(LEAF(),.36,.035,.10,420),0,1.);put(o,grain(LEAF(),.22,.02,.06,1200),R.uniform(.06,.13),.7);put(o,grain(ICE(),.16,.02,.04,900),R.uniform(.02,.07),.10);return fade(o,.004,.12)
def fk(i): # 装具：布と革帯がこすれ、金具が小さく鳴る（走ると、足と少しずれて鳴る）
    o=np.zeros(N(.32));put(o,bp(piece([rd(f'cloth{k}') for k in (1,2,3)],.20),300,None),0,.9);put(o,bp(piece([rd('clothBelt'),rd('clothBelt2')],.15),500,None),R.uniform(.02,.06),.55);put(o,cut(bp(rd(('beltHandle1','beltHandle2')[i&1])[N(R.uniform(.05,.12)):],1200,None),.10,.5,.002),R.uniform(.02,.09),.12)
    for _ in range(R.integers(2,4)): f=R.uniform(1100,2400);put(o,res(.05,[(f,R.uniform(.004,.009),.8),(f*2.3,.004,.3),(f*3.6,.0025,.12)]),R.uniform(.0,.16),R.uniform(.25,.9)*.16)
    return fade(bp(o,None,7000,1),.006,.08)
def fl(i): # 飛び下りて着地：両足と、体の重さ、装具
    o=np.zeros(N(.62));put(o,foot('concrete',i,.80),0,1.);put(o,foot('grass',i+1,.78),.004,.8);put(o,foot('concrete',i+2,.92),R.uniform(.022,.040),.75);put(o,foot('carpet',i,.8),.03,.7);put(o,thump(.4,105,48,.045,.35,.012)*(1-np.exp(-T(.4)/.004)),0,.30);put(o,fk(0),.02,.9);return fade(o,.0008,.12)
# ================= 敵の足音 =================
def scuff(d,lo,hi): t=T(d);return bp(nz(d)*(1+1.2*np.clip(bp(nz(d),30,260)*6,-.7,2)),lo,hi,1)*np.sin(pi*np.clip(t/d,0,1))**1.4 # 足が地面をこする
def claw(w=1.,g=1.): # 虫の足先 1 本：かたい爪が道に食いこみ、重さがかかる。w＝体の大きさ
    d=.16*w**.5;o=np.zeros(N(d)+N(.02));k=w**-.45;put(o,res(d,[(f*k*R.uniform(.9,1.1),q*w**.4,a) for f,q,a in ((520,.013,.7),(980,.010,.8),(1750,.0065,.7),(3050,.0042,.55),(5200,.0026,.35))]),0,.8);put(o,thump(d,190*k,74*k,.024*w**.5,.5,.008),0,1.1);put(o,bp(nz(.03),700,8000)*np.exp(-T(.03)/.0026),0,.9);put(o,grit(d*.9,int(10+8*w),1200,6500,.0006,.0024,.018*w**.5),.002,.10);return o*g
def step_s(i): # アリ：3 本の脚が、ほぼ同時に付く
    o=np.zeros(N(.34));[put(o,claw(R.uniform(.85,1.15),R.uniform(.6,1.)),t) for t in (0,R.uniform(.012,.024),R.uniform(.032,.056))];put(o,scuff(.07,700,5200),R.uniform(.05,.09),.35);return air(fade(sat(o,1.1),.0004,.05),.12,.24)
def step_m(i): # 甲虫：重い足。道がくだける
    o=np.zeros(N(.7));[put(o,claw(R.uniform(2.4,3.2),R.uniform(.6,.95)),t) for t in (0,R.uniform(.016,.034),R.uniform(.045,.075))];put(o,thump(.5,R.uniform(92,108),40,.085,.7),0,1.6);put(o,cut(pit(rd(f'ground_slam-{1+i%5}'),R.uniform(.7,.9)),.36,.5),.004,.30);put(o,grit(.5,30,600,4200,.0012,.005,.08,1.6,.4),.02,.12);return air(fade(bp(sat(o,1.2),None,3200,1),.0006,.1),.12,.4,2200)
def step_l(i): # 女王：地ひびき
    o=np.zeros(N(1.25));[put(o,claw(R.uniform(6,8),R.uniform(.5,.8)),t) for t in (0,R.uniform(.02,.04),R.uniform(.06,.10))];put(o,thump(1.1,R.uniform(68,80),27,.19,.9,.03),0,2.);put(o,cut(pit(rd(f'ground_slam-{1+i%5}'),R.uniform(.45,.6)),.8,.5),.004,.5);put(o,grit(.95,60,420,3600,.0016,.007,.13,1.5,.5),.03,.12);return air(fade(bp(sat(o,1.3),None,1900,1),.001,.2),.16,.7,1700)
def robot_step(i): # 歩行兵器：鋼の足が道をくだき、足首の関節と装甲が鳴る「ズガァンッ、ガシャ」
    d=1.7;o=np.zeros(N(d));put(o,thump(1.4,(70,62,74,58)[i],25,.24,.8,.035),.012,2.1);put(o,cut(pit(rd(f'impactPlate_heavy_00{i}'),(.40,.45,.37,.42)[i]),1.,.45),0,1.5);put(o,cut(pit(rd(f'hammer-{3+i%3}'),(.42,.5,.38,.46)[i]),.5,.45),.004,.75);put(o,cut(pit(bp(rd(f'clang-{1+i%3}'),160,2600),(.55,.62,.5,.58)[i]),1.1,.35),.002,.55)
    put(o,cut(pit(rd(f'ground_slam-{1+(i+2)%5}'),.5),.8,.5),.012,.7);put(o,grit(1.,60,500,4200,.0014,.006,.12,1.5,.5),.03,.11);put(o,cut(pit(rd(f'metalPot{1+i%3}'),R.uniform(.55,.7)),.5,.5),R.uniform(.10,.16),.40);t=T(.5);put(o,bp(nz(.5),1300,6500)*np.sin(pi*np.minimum(1,t/.1)*.5)*np.exp(-t/.13),.20,.20);return air(fade(bp(sat(o,1.4),None,1900,1),.001,.25),.18,.8,1700)
def skitL(): # 群れの足音：たくさんの脚が、道をたたいて走る「ザザザ、ドドド」
    n=N(3.);o=np.zeros(n);C=[claw(R.uniform(.7,1.25)) for _ in range(46)]
    for _ in range(330): lay(o,C[R.integers(46)],R.random()*3,R.uniform(.10,1.)**1.6)
    for _ in range(70): lay(o,scuff(.06,900,6000),R.random()*3,R.uniform(.1,.5))
    return o+cn(n,lambda f:pk(f,105,.5))*rms(o)*.32

L_=lambda f,n:[(f.__name__+str(i),(lambda i=i:f(i))) for i in range(n)]
ALL=[(f.__name__,f) for f in (trk0L,trk1L,trk2L,trk3L,scrL,grsL,grhL,grwL,eng0L,eng1L,eng2L,turL,tyrL)]+[*L_(tclk,5),*L_(tgo,2),*L_(tstp,2),*L_(fa,8),*L_(fs,8),*L_(fg,8),*L_(fm,6),*L_(fw,6),*L_(fr,6),*L_(fh,5),*L_(fk,6),*L_(fl,3),*L_(step_s,8),*L_(step_m,5),*L_(step_l,4),*L_(robot_step,4),('skitL',skitL)]
# 大きさ：耳の感じ方に近い重み（低い音を割り引く）で測った、いちばん大きい 60ms の強さをそろえる（teki_snd.py と同じ）
def loud(x): f=np.maximum(np.fft.rfftfreq(len(x),1/SR),1);w=1/(1+(170/f)**2.2)*(1+.6*pk(f,3000,.8));y=np.fft.irfft(np.fft.rfft(x)*w,len(x));n=N(.06);e=np.convolve(y*y,np.ones(n)/n,'same') if len(y)<SR*3 else sosfilt(butter(1,5,fs=SR,output='sos'),y*y);return np.sqrt(e.max())
# いちばん高い山が切れる音（足音など）は、切らずに小さくしまい、ゲームで鳴らすときに GN 倍する
GN={}
def make(nm,f):
    global R;R=np.random.default_rng(zlib.crc32(nm.encode()));x=np.asarray(f(),float);x=x if nm.endswith('L') else bp(x,30,None,1);x=x*.20/loud(x);p=np.abs(x).max();GN[nm]=max(1.,p/.9);return x/GN[nm]
def wrap(x): a,b=N(.1),N(.15);return np.concatenate([x[-a:],x,x[:b]])
def enc(a): nm,x=a;L=nm.endswith('L');return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','32000','-c:a','libmp3lame','-b:a','64k' if L and nm[:3]=='trk' or not L and len(x)<SR*.7 else '56k','-f','mp3','-'],input=(wrap(x) if L else x).astype('<f4').tobytes(),stdout=subprocess.PIPE,check=True).stdout
if __name__=='__main__':
    pre=sys.argv[3:];it=[(n,make(n,f)) for n,f in ALL if not pre or any(n.startswith(p) for p in pre)]
    if len(sys.argv)>2 and sys.argv[2]!='-':
        import importlib.util;q=importlib.util.spec_from_file_location('kiku',HERE+'/kiku.py');k=importlib.util.module_from_spec(q);q.loader.exec_module(k);k.sheet(it,sys.argv[2],SR)
    with ThreadPoolExecutor(4) as ex: E_=list(ex.map(enc,it))
    H={};D=b''
    for (nm,x),b in zip(it,E_): H[nm]=[len(D),len(b),round(len(x)/SR,5) if nm.endswith('L') else 0,round(GN[nm],2)];D+=b
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+D);print(len(H),'個',len(D)//1024,'KB',round(sum(len(x) for _,x in it)/SR,1),'秒')

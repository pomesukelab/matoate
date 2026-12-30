# 敵の鳴き声・足音・羽の音を、計算だけで作る：python3 teki_snd.py 出力.bin [確かめる絵.png [名前の始まり…]]
#   全部この場で合成した音（録音も、ほかの人の音も使っていない）。並べ方は shien_snd.py と同じで、part_evo.js が読む。
#   名前の最後が L の音は、つなぎ目なく繰り返せる。長さは、part_act.js の技の長さ（ACT.d）に合わせてある
import numpy as np,sys,json,struct,subprocess
from scipy.signal import butter,sosfilt
SR=32000; pi=np.pi; R=np.random.default_rng(11)
N=lambda d:int(SR*d)
T=lambda d:np.arange(N(d))/SR
nz=lambda d:R.standard_normal(N(d))
def bp(x,lo,hi,n=2):
    if lo and hi: s=butter(n,[lo,min(hi,SR*.49)],'bandpass',fs=SR,output='sos')
    elif hi: s=butter(n,min(hi,SR*.49),'lowpass',fs=SR,output='sos')
    else: s=butter(n,lo,'highpass',fs=SR,output='sos')
    return sosfilt(s,x)
def put(o,x,t,g=1.):
    i=int(t*SR); n=min(len(x),len(o)-i)
    if n>0 and i>=0: o[i:i+n]+=x[:n]*g
    return o
sat=lambda x,k:np.tanh(x*k)/np.tanh(k)
def cv(d,*p):  # 折れ線（なめらか）：(時間の割合, 値) を並べる
    u=np.linspace(0,1,N(d)); x=[a for a,_ in p]; y=[b for _,b in p]; i=np.clip(np.searchsorted(x,u,side='right')-1,0,len(x)-2); x=np.array(x,float); y=np.array(y,float); w=np.clip((u-x[i])/np.maximum(x[i+1]-x[i],1e-9),0,1); w=w*w*(3-2*w); return y[i]+(y[i+1]-y[i])*w
def lfo(d,lo,hi):  # ゆらぎ（帯域を決めた雑音、大きさ 1）
    n=N(d)+SR; f=np.fft.rfftfreq(n,1/SR); m=((f>=lo)&(f<=hi))*1.; x=np.fft.irfft(m*np.exp(2j*pi*R.random(len(f))),n)[:N(d)]; return x/(x.std()+1e-9)
def phase(f): return np.cumsum(f)/SR+R.random()
def saw(ph,f):  # 折り返しの出ない、のこぎり波
    p=ph%1.; dt=np.maximum(f/SR,1e-6); y=2*p-1; a=p<dt; b=p>1-dt; t=p/dt; y=np.where(a,y-(2*t-t*t-1),y); t=(p-1)/dt; return np.where(b,y-(t*t+2*t+1),y)
def voc(x,F,floor=.012,tilt=0.):  # 声の通り道：時間で動く共鳴 F=[(周波数, 幅の比, 強さ)…]。どれも数か、x と同じ長さの列
    W=1024;H=256;w=np.sqrt(np.hanning(W+1)[:-1]);n=len(x);X=np.concatenate([np.zeros(W),x,np.zeros(W*2)]);y=np.zeros(len(X));f=np.maximum(np.fft.rfftfreq(W,1/SR),20.);g=lambda v,i:v[min(n-1,max(0,i))] if np.ndim(v) else v
    for i in range(0,n+W,H):
        c=i-W//2; m=np.full(len(f),floor)
        for a,b,k in F: a=g(a,c); m=m+g(k,c)/(1+((f/a-a/f)/g(b,c))**2)
        if tilt: m=m*(f/1000.)**tilt
        y[i:i+W]+=np.fft.irfft(np.fft.rfft(X[i:i+W]*w)*m)*w
    return y[W:W+n]*.5
def res(d,modes):  # たたいた音：[(周波数, 消える秒数, 強さ)…]
    t=T(d); return sum(a*np.sin(2*pi*f*t+R.random()*6.28)*np.exp(-t/q) for f,q,a in modes)
def clicks(d,rate,mk,jit=.25):  # rate（毎秒の回数、列でもよい）で、小さな音 mk() を並べる
    o=np.zeros(N(d)+SR); p=np.cumsum(np.broadcast_to(np.asarray(rate,float),(N(d),)))/SR; k=1
    while k<p[-1]:
        i=np.searchsorted(p,k+R.uniform(-jit,jit)); x=mk(min(1.,i/N(d))); o[i:i+len(x)]+=x[:len(o)-i]; k+=1
    return o[:N(d)]
def fade(x,a=.004,b=.03): n,m=int(a*SR),int(b*SR); x=x.copy(); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m)**1.5; return x
def air(x,d=None,g=.22,lp=2600,tail=.55):  # 外の響き：建物からの短いはね返り
    d=d or len(x)/SR+tail*.5; n=N(d); t=T(tail); h=R.standard_normal(len(t))*np.exp(-t/(tail*.25)); h[:int(.011*SR)]=0
    for ms,a in ((23,1.),(47,.8),(79,.6),(131,.45),(210,.3)):
        if ms*SR/1000<len(h): h[int(ms*SR/1000)]+=a*11
    h=bp(h,140,lp); m=n+len(h); X=np.zeros(n); X[:min(n,len(x))]=x[:n]; y=np.fft.irfft(np.fft.rfft(X,m)*np.fft.rfft(h,m),m)[:n]; return X+y*g*np.abs(x).max()/(np.abs(y).max()+1e-9)
# ---- つなぎ目のない音：周波数の側で作る
def cn(d,mag): n=N(d); f=np.fft.rfftfreq(n,1/SR); m=np.array(mag(np.maximum(f,1.)),float); x=np.fft.irfft(m*np.exp(2j*pi*R.random(len(f))),n); return x/x.std()
def loop(x): a,b=int(.1*SR),int(.15*SR); return np.concatenate([x[-a:],x,x[:b]])
pk=lambda f,c,w:np.exp(-(np.log(f/c)/w)**2)
def lay(o,x,t): i=(int(t*SR)+np.arange(len(x)))%len(o); np.add.at(o,i,x); return o # 一周する音に、短い音を足す

# ================= 声のもと =================
# のど：低いうなり。f=高さ、gr=がらがら（半分の高さのゆれ）、br=息の混ざり、ro=荒れ（高さの細かなふるえ）
#   rr=ふるえの速さの範囲。高さのふるえだけだと、ただの雑音に聞こえるので、強さのふるえと、もう 1 つの高さ（調子はずれの声）を重ねる
def throat(d,f,gr=.5,br=.25,ro=.03,rr=(45,120)):
    f=f*(1+ro*.32*lfo(d,*rr)+.010*lfo(d,3,9)); p=phase(f); q=2*pi*np.cumsum(np.full(N(d),(rr[0]+rr[1])*.5)*(1+.12*lfo(d,2,8)))/SR; x=saw(p,f)*(1+gr*np.sin(2*pi*p/2+.6)+gr*.5*np.sin(2*pi*p/3))+.42*saw(phase(f*1.38),f*1.38)*(.5+.5*np.clip(lfo(d,3,11),-1,1))
    return x*.5*(1+min(.85,ro*8)*np.sin(q))+nz(d)*br*.7*(.55+.45*np.clip(np.sin(2*pi*p),0,1))
# きしみ：甲の筋をこする音。r=こする速さ（毎秒）、だんだん変えられる。1 回ごとに、かたい共鳴が短く鳴る
def rasp(d,r,fr=(1500,3300,5600),q=.0022,dry=.5):
    m=lambda u:res(.014,[(f*R.uniform(.94,1.06),q*R.uniform(.7,1.4),a*R.uniform(.5,1)) for f,a in zip(fr,(1.,.85,.5))])*R.uniform(.55,1.)
    x=clicks(d,r,m,.16); return x+bp(nz(d),2500,9000)*dry*.12*np.abs(bp(np.abs(x),None,90))*6
S={}
# ================= アリ（黒いアリは、同じ声を低くして使う） =================
def ant_idle(i):  # えさを探すときの「キチキチ…」
    d=(.62,.78,.55)[i]; r=cv(d,(0,(34,28,44)[i]),(.5,(62,50,70)[i]),(1,(30,36,40)[i])); a=cv(d,(0,0),(.12,1),(.55,.8),(1,0))
    k=rasp(d,r,((1350,2900,5200),(1200,2600,4700),(1550,3300,5900))[i]); g=voc(throat(d,cv(d,(0,118),(1,92)),.7,.5),[(430,.5,.8),(1250,.35,.7),(2900,.3,.25)])
    return air(fade((k*.9+g*.30)*a),g=.14)
def ant_alert():  # 見つけた「キシャア」
    d=.95; a=cv(d,(0,0),(.05,.75),(.30,1),(.62,.7),(1,0)); f=cv(d,(0,300),(.22,610),(.6,520),(1,330)); x=throat(d,f,.55,.75,.07,(55,95))
    y=voc(x,[(cv(d,(0,900),(.25,1750),(1,1150)),.32,1.),(cv(d,(0,2300),(.3,3500),(1,2600)),.25,.85),(5600,.3,.42)]); lo=voc(throat(d,cv(d,(0,95),(.3,150),(1,88)),.8,.3),[(380,.5,1),(900,.4,.5)])
    return air(fade((sat(y*2.6,1.6)*.62+lo*.55)*a+rasp(d,cv(d,(0,40),(.4,88),(1,34)))*.30*a),g=.24)
def ant_wind():  # かむ構え（1 秒）：大あごがきしんで開き、息が高まる
    d=1.0; k=rasp(d,cv(d,(0,11),(.55,26),(.9,74),(1,90)),(820,1900,3900),.0036,.3)*cv(d,(0,.5),(.7,1),(1,.7)); h=voc(nz(d),[(cv(d,(0,1700),(1,3300)),.34,1),(cv(d,(0,4200),(1,6200)),.3,.6)])*cv(d,(0,0),(.35,.25),(.88,1),(1,.2))
    g=voc(throat(d,cv(d,(0,78),(.8,142),(1,150)),.9,.3),[(330,.5,1),(1050,.35,.6)])*cv(d,(0,.3),(.85,1),(1,.3)); return air(fade(k*.72+h*.26+g*.42,.03,.05),1.15,.18)
def clack(d=.09,f=1.,g=1.): return (res(d,[(640*f,.016,.9),(1420*f,.011,1.),(2650*f,.007,.8),(4300*f,.0045,.55)])+bp(nz(d),900,7000)*np.exp(-T(d)/.0035)*.9)*g
def ant_snap():  # かみつく：かたいあごが鳴る
    o=np.zeros(N(.5)); put(o,clack(f=.92),.004,1.); put(o,clack(f=1.13),.037,.62); put(o,clack(f=1.02),.085,.28); d=.34; put(o,voc(throat(d,cv(d,(0,420),(1,190)),.7,.9,.06),[(1400,.35,1),(3100,.3,.7),(5200,.3,.3)])*cv(d,(0,0),(.08,1),(1,0)),.02,.5); return air(fade(o,.001),g=.2)
def ant_shake():  # くわえて振り回す「ガルル」
    d=.62; f=cv(d,(0,118),(.35,158),(1,102)); y=voc(throat(d,f,1.,.4,.05,(24,40)),[(520,.4,1.),(1350,.3,.75),(2700,.3,.35)]); return air(fade(sat(y*2.2,1.5)*(1+.5*np.sin(2*pi*31*T(d)))*cv(d,(0,0),(.12,1),(.7,.8),(1,0))),g=.14)
def ant_hurt(i):  # 撃たれた「ギッ」
    d=(.42,.34,.52)[i]; f=cv(d,(0,(820,980,700)[i]),(.18,(1050,1180,930)[i]),(1,(430,560,320)[i])); x=throat(d,f,.6,.6,.09,(70,130)); y=voc(x,[(cv(d,(0,2000),(1,1250)),.3,1.),(cv(d,(0,3900),(1,2700)),.25,.8),(6100,.3,.4)])
    return air(fade((sat(y*3,1.7)*.7+rasp(d,cv(d,(0,95),(1,40)))*.4)*cv(d,(0,0),(.03,1),(.35,.8),(1,0)),.002),g=.2)
def ant_die(i):  # 力が抜けていく：高い声が下がり、最後はきしみだけが残る
    d=(1.55,1.9)[i]; f=cv(d,(0,(760,640)[i]),(.10,(900,820)[i]),(.45,(430,360)[i]),(1,(140,120)[i])); x=throat(d,f,.7,.6,.08,(40,90)); y=voc(x,[(cv(d,(0,1900),(.5,1300),(1,700)),.32,1.),(cv(d,(0,3700),(1,2000)),.25,.7),(5600,.3,cv(d,(0,.4),(.5,0),(1,0)))])
    y=sat(y*2.6,1.5)*cv(d,(0,0),(.03,1),(.35,.72),(.72,.22),(1,0)); k=rasp(d,cv(d,(0,80),(.45,42),(1,7)),(1100,2500,4600),.003)*cv(d,(0,.4),(.5,.8),(1,.45)); return air(fade(y*.72+k*.55,.003,.12),d+.2,.26)
def acid_wind():  # 腹に酸がたまる：泡が増えて、圧が上がる
    d=1.05; b=lambda u:(lambda f,q:np.sin(2*pi*np.cumsum(f*(1+.9*T(.07)/.07))/SR)*np.exp(-T(.07)/q)*np.minimum(1,T(.07)/.003))(R.uniform(260,760)*(1+u*.9),R.uniform(.010,.024))*R.uniform(.3,1)
    o=clicks(d,cv(d,(0,16),(.7,46),(1,90)),b,.45)*cv(d,(0,.5),(.8,1),(1,.6)); h=voc(nz(d),[(cv(d,(0,600),(1,2100)),.4,1),(cv(d,(0,2500),(1,4800)),.3,.5)])*cv(d,(0,0),(.9,1),(1,.3)); g=voc(throat(d,cv(d,(0,70),(1,128)),.8,.3),[(300,.5,1),(850,.4,.5)])*cv(d,(0,.3),(.9,1),(1,.2)); return air(fade(o*.72+h*.22+g*.36,.03,.05),1.15,.16)
def acid_spit():  # 酸を飛ばす「ブシャッ」
    d=.62; h=voc(nz(d),[(cv(d,(0,2600),(.15,1500),(1,700)),.55,1),(cv(d,(0,5200),(1,2400)),.4,.55)])*cv(d,(0,0),(.02,1),(.22,.6),(1,0)); b=lambda u:np.sin(2*pi*np.cumsum(R.uniform(340,1000)*(1+.7*T(.05)/.05))/SR)*np.exp(-T(.05)/.011)*R.uniform(.3,1); o=clicks(d,cv(d,(0,95),(1,12)),b,.45)
    p=np.sin(2*pi*np.cumsum(60+190*np.exp(-T(d)/.035))/SR)*np.exp(-T(d)/.07); return air(fade(h*.62+o*.5*cv(d,(0,1),(1,.2))+p*.7,.001),g=.2)
# ================= 女王 =================
def big(d,f,F,amp,hi=None,gr=1.,wet=.34):  # 大きな体の声：低いうなり＋のどの奥の荒れ＋高いきしみ
    x=throat(d,f,gr,.45,.05,(18,38)); y=sat(voc(x,F,.01)*2.4,1.7); s=np.sin(2*pi*phase(f*.5))*.7; h=0 if hi is None else sat(voc(throat(d,hi,.6,.7,.10,(40,75)),[(1500,.4,1),(3200,.3,.7)])*2.2,1.5)*.30
    return air(fade((y*.8+s*.35+h)*amp,.01,.1),d+.5,wet,2000,1.1)
def queen_roar(): d=1.7; return big(d,cv(d,(0,46),(.35,88),(.7,80),(1,50)),[(cv(d,(0,240),(.4,520),(1,300)),.45,1.),(cv(d,(0,700),(.45,1350),(1,800)),.35,.75),(2700,.3,.35)],cv(d,(0,0),(.22,.55),(.5,1),(.78,.8),(1,0)),cv(d,(0,280),(.45,560),(1,300)))
def queen_idle(): d=1.5; return big(d,cv(d,(0,42),(.5,52),(1,38)),[(260,.5,1.),(640,.4,.5),(1500,.3,.15)],cv(d,(0,0),(.3,1),(.7,.7),(1,0)),None,.9,.2)
def queen_hurt(i): d=(.95,.8)[i]; return big(d,cv(d,(0,95),(.15,(135,120)[i]),(1,58)),[(cv(d,(0,650),(1,380)),.4,1.),(cv(d,(0,1700),(1,900)),.35,.8),(3000,.3,.4)],cv(d,(0,0),(.05,1),(.45,.7),(1,0)),cv(d,(0,700),(.2,820),(1,330)))
def queen_die(): d=3.4; return big(d,cv(d,(0,100),(.08,140),(.4,84),(.75,48),(1,30)),[(cv(d,(0,700),(.4,480),(1,220)),.42,1.),(cv(d,(0,1800),(.4,1100),(1,500)),.35,.75),(2900,.3,cv(d,(0,.45),(.5,.15),(1,0)))],cv(d,(0,0),(.02,1),(.3,.85),(.65,.5),(1,0)),cv(d,(0,820),(.12,900),(.5,420),(1,150)),1.1,.4)
def queen_spew():  # 吐く（1.1 秒）
    d=1.25; h=voc(nz(d),[(cv(d,(0,1300),(.2,800),(1,350)),.6,1),(cv(d,(0,3200),(1,1300)),.45,.45)])*cv(d,(0,0),(.04,1),(.55,.75),(1,0)); b=lambda u:np.sin(2*pi*np.cumsum(R.uniform(140,520)*(1+.8*T(.09)/.09))/SR)*np.exp(-T(.09)/.022)*R.uniform(.3,1); o=clicks(d,cv(d,(0,70),(.6,55),(1,14)),b,.45)
    g=big(d,cv(d,(0,92),(.4,74),(1,44)),[(420,.45,1.),(1000,.35,.5)],cv(d,(0,0),(.05,1),(.6,.7),(1,0)))[:N(d)]; return air(fade(h*.6+o*.5+g*.55,.003,.1),1.6,.25)
# ================= クモ =================
def tick(u=0,f=1.): return res(.02,[(2300*f*R.uniform(.8,1.25),.0022,1.),(4700*f*R.uniform(.85,1.2),.0016,.8),(7600*f,.001,.4)])*R.uniform(.35,1)
def spider_idle(i): d=(.7,.9)[i]; a=cv(d,(0,0),(.15,1),(.6,.7),(1,0)); return air(fade((clicks(d,cv(d,(0,18),(.4,(52,40)[i]),(1,22)),tick,.35)*.8+voc(nz(d),[(5200,.35,1),(8200,.3,.6)])*.10+voc(throat(d,cv(d,(0,170),(1,130)),.9,.6),[(700,.4,1),(1900,.3,.5)])*.16)*a),g=.12)
def hiss(d,a,lo=3600,hi=7000,b=.42): return voc(nz(d)*(1+.35*np.sin(2*pi*np.cumsum(cv(d,(0,38),(1,64)))/SR)),[(cv(d,(0,lo*.75),(.5,lo),(1,lo*.8)),b,1),(cv(d,(0,hi*.8),(.5,hi),(1,hi*.85)),.35,.8),(1500,.5,.25)])*a
def spider_rise(): d=1.05; return air(fade(hiss(d,cv(d,(0,0),(.4,.4),(.9,1),(1,.25)))*.5+clicks(d,cv(d,(0,14),(1,60)),tick,.3)*.45+voc(throat(d,cv(d,(0,150),(1,265)),.8,.6,.07),[(850,.4,1),(2300,.3,.7)])*cv(d,(0,.2),(.9,1),(1,.2))*.42,.03,.05),1.15,.18)
def spider_throw(): d=.5; w=voc(nz(d),[(cv(d,(0,900),(.2,3800),(1,1500)),.4,1),(cv(d,(0,2500),(.25,7000),(1,3500)),.35,.6)])*cv(d,(0,0),(.12,1),(.35,.45),(1,0)); o=w*.75; put(o,hiss(.22,cv(.22,(0,1),(1,0))),.02,.5); put(o,res(.12,[(210,.03,1),(420,.02,.5)]),.05,.4); return air(fade(o),g=.2)
def spider_crouch(): d=.6; return air(fade(rasp(d,cv(d,(0,22),(1,70)),(700,1700,3600),.004,.2)*.6*cv(d,(0,.4),(.8,1),(1,.3))+hiss(d,cv(d,(0,0),(.85,.8),(1,.1)))*.32,.02,.04),g=.12)
def spider_leap(): d=.75; f=cv(d,(0,520),(.2,930),(1,420)); y=voc(throat(d,f,.6,.9,.09,(60,110)),[(cv(d,(0,1600),(.25,2700),(1,1500)),.32,1),(4700,.3,.8)])*cv(d,(0,0),(.08,1),(.5,.5),(1,0)); w=voc(nz(d),[(cv(d,(0,350),(.3,1250),(1,420)),.5,1)])*cv(d,(0,0),(.2,1),(1,0)); return air(fade(sat(y*2.6,1.5)*.55+w*.6+hiss(d,cv(d,(0,0),(.06,1),(1,0)))*.3),g=.24)
def spider_land():
    o=np.zeros(N(.7)); [put(o,tap(R.uniform(.8,1.15)),R.uniform(0,.075),R.uniform(.5,1)) for _ in range(8)]; put(o,thump(.4,92,44,.07),.01,.9); put(o,bp(nz(.35),300,3200)*np.exp(-T(.35)/.06),.02,.16); return air(fade(o,.001),g=.2)
def spider_hurt(i): d=(.4,.5)[i]; f=cv(d,(0,(1100,900)[i]),(.15,(1400,1250)[i]),(1,(600,480)[i])); return air(fade((sat(voc(throat(d,f,.5,.9,.10,(80,150)),[(cv(d,(0,2700),(1,1700)),.3,1.),(5200,.3,.9)])*2.8,1.5)*.55+hiss(d,1)*.35)*cv(d,(0,0),(.03,1),(.4,.6),(1,0)),.002),g=.2)
def spider_die(i):
    d=(1.4,1.7)[i]; f=cv(d,(0,(1000,1150)[i]),(.08,1300),(.4,620),(1,240)); y=sat(voc(throat(d,f,.6,.9,.10,(50,120)),[(cv(d,(0,2600),(.5,1700),(1,900)),.32,1.),(4800,.3,cv(d,(0,.9),(.6,.3),(1,.1)))])*2.6,1.5)*cv(d,(0,0),(.02,1),(.3,.7),(.7,.15),(1,0)); return air(fade(y*.55+hiss(d,cv(d,(0,1),(.4,.6),(1,0)))*.35+clicks(d,cv(d,(0,60),(.5,34),(1,6)),tick,.35)*.6,.003,.1),d+.15,.22)
# ================= ハチ =================
def wing(d,f,dep=.75):  # 羽ばたき：2 組の羽が、少しずれて鳴る
    o=0
    for k,(m,a) in enumerate(((1.,1.),(1.013,.8))): p=phase(f*m*(1+.012*lfo(d,5,14))); w=np.sin(2*pi*p); o=o+a*(np.abs(w)**.55*np.sign(w)+.55*np.sin(4*pi*p+.8)+.35*np.sin(6*pi*p)+nz(d)*.28*np.clip(w,0,1)**2)
    return o
WF=[(240,.7,.55),(720,.6,1.5),(1750,.5,1.9),(3900,.4,1.2)]  # スマホの小さなスピーカーでも聞こえるように、中くらいの高さを強める
def wasp_wind(): d=.62; return fade(voc(wing(d,cv(d,(0,112),(1,205))),WF)*cv(d,(0,.2),(.85,1),(1,.3))*.7+hiss(d,cv(d,(0,0),(.9,.7),(1,0)))*.2+clicks(d,cv(d,(0,14),(1,48)),tick)*.25,.03,.05)
def wasp_sting(): d=.32; p=np.sin(2*pi*np.cumsum(180+1500*np.exp(-T(d)/.018))/SR)*np.exp(-T(d)/.03); return air(fade(p*.7+voc(nz(d),[(cv(d,(0,4200),(1,1300)),.4,1)])*cv(d,(0,1),(.25,.35),(1,0))*.6+res(d,[(3100,.02,.4),(5200,.014,.3)])*.5,.001),g=.2)
def wasp_hurt(i): d=(.4,.5)[i]; g=(np.sin(2*pi*np.cumsum(cv(d,(0,34),(1,17)))/SR)>-.2)*1.; g=bp(g,None,160,1); return air(fade(voc(wing(d,cv(d,(0,190),(.3,(150,230)[i]),(1,120))),WF)*g*.6+sat(voc(throat(d,cv(d,(0,1300),(.2,1650),(1,800)),.4,.7,.08,(90,160)),[(2900,.3,1),(5400,.3,.8)])*2.6,1.4)*cv(d,(0,0),(.04,1),(1,0))*.42,.002),g=.18)
def wasp_die(): d=1.9; f=cv(d,(0,175),(.15,215),(1,46)); g=np.clip(np.sin(2*pi*np.cumsum(cv(d,(0,26),(.5,15),(1,6)))/SR)*2.2+cv(d,(0,1.6),(.4,.7),(1,-.4)),0,1); g=bp(g,None,140,1); return air(fade(voc(wing(d,f),WF)*g*.75*cv(d,(0,1),(.7,.8),(1,0))+sat(voc(throat(d,cv(d,(0,1250),(.1,1500),(1,300)),.5,.7,.09,(60,130)),[(cv(d,(0,2800),(1,1100)),.32,1),(5000,.3,.5)])*2.6,1.4)*cv(d,(0,0),(.02,1),(.3,.4),(.7,0),(1,0))*.42,.003,.15),2.1,.2)
def waspL():
    d=2.; t=T(d); o=np.zeros(N(d))
    for f0,a,q in ((112,1.,0),(113.5,.85,2.),(227,.35,1.)):
        v=1.2*np.sin(2*pi*1.5*t+q)+.7*np.sin(2*pi*4*t+q*2); p=f0*t+v/(2*pi)*2; w=np.sin(2*pi*p); o+=a*(np.abs(w)**.55*np.sign(w)+.55*np.sin(4*pi*p+.8)+.35*np.sin(6*pi*p)+cn(d,lambda f:pk(f,2600,.9))*.25*np.clip(w,0,1)**2)
    m=np.fft.rfft(o); f=np.maximum(np.fft.rfftfreq(len(o),1/SR),20.); H=.02+sum(k/(1+((f/a-a/f)/b)**2) for a,b,k in WF); return np.fft.irfft(m*H,len(o))*(1+.10*np.sin(2*pi*3*t)+.06*np.sin(2*pi*7.5*t))
# ================= 甲虫 =================
def beetle_idle(i): d=(1.1,.9)[i]; k=clicks(d,cv(d,(0,9),(.5,17),(1,7)),lambda u:res(.05,[(420*R.uniform(.9,1.1),.012,1),(980,.008,.8),(1900,.005,.5)])*R.uniform(.5,1),.25); return air(fade(k*.7+voc(throat(d,cv(d,(0,58),(.4,74),(1,50)),1.,.3),[(240,.5,1),(600,.4,.6),(1300,.3,.2)])*cv(d,(0,0),(.3,1),(1,0))*.8,.01,.06),g=.2)
def beetle_scrape(): # 地面をかく（1.25 秒の間に 3 回）
    d=.42; a=cv(d,(0,0),(.12,1),(.55,.65),(1,0)); x=voc(nz(d)*(1+.8*np.abs(lfo(d,20,90))),[(cv(d,(0,500),(.5,1100),(1,600)),.7,1),(2600,.5,.5)])*a; o=x*.8; put(o,thump(.3,80,42,.05),.0,.8); return air(fade(o),g=.2)
def beetle_snort(): d=.75; return air(fade(voc(nz(d),[(cv(d,(0,900),(.3,620),(1,380)),.5,1),(2100,.4,.5)])*cv(d,(0,0),(.08,1),(.4,.5),(1,0))*.6+voc(throat(d,cv(d,(0,86),(.3,70),(1,48)),1.,.3),[(300,.5,1),(760,.4,.6)])*cv(d,(0,0),(.06,1),(1,0))*.8),g=.24)
def beetle_roar(): d=1.3; return big(d,cv(d,(0,62),(.2,104),(.7,92),(1,60)),[(cv(d,(0,350),(.3,620),(1,380)),.42,1.),(cv(d,(0,900),(.3,1500),(1,900)),.35,.7),(2600,.3,.3)],cv(d,(0,0),(.08,1),(.6,.8),(1,0)),cv(d,(0,380),(.3,520),(1,300)),1.,.26)
def beetleL(): # 突進：地ひびきと、甲の鳴る音
    d=2.; o=np.zeros(N(d)); [lay(o,thump(.35,R.uniform(74,92),40,.06)*R.uniform(.7,1.),k*d/14+R.uniform(-.012,.012)) for k in range(14)]; [lay(o,res(.05,[(R.uniform(380,520),.012,1),(R.uniform(900,1300),.008,.8),(R.uniform(1800,2600),.005,.5)])*R.uniform(.15,.42),R.uniform(0,d)) for _ in range(46)]
    return o*.8+cn(d,lambda f:pk(f,90,.6)*1.+pk(f,420,.7)*.35+pk(f,1700,.7)*.10)*.16
def beetle_horn(): d=.8; w=voc(nz(d),[(cv(d,(0,220),(.3,800),(1,240)),.5,1)])*cv(d,(0,0),(.28,1),(.7,.2),(1,0)); return air(fade(w*.9+voc(throat(d,cv(d,(0,70),(.25,118),(1,60)),1.,.35),[(420,.45,1),(1100,.35,.7)])*cv(d,(0,0),(.12,1),(.6,.5),(1,0))*.8),g=.24)
def beetle_hurt(i): d=.6; o=np.zeros(N(d)); put(o,res(.2,[(230,.03,1),(510,.02,.9),(1240,.012,.6),(2300,.007,.4)]),.0,.9); y=voc(throat(d,cv(d,(0,(120,100)[i]),(.2,(150,132)[i]),(1,66)),1.,.4,.06,(25,45)),[(cv(d,(0,650),(1,400)),.42,1),(1600,.35,.7)]); return air(fade(o+sat(y*2,1.4)*cv(d,(0,0),(.06,1),(.5,.6),(1,0))*.7,.001),g=.22)
def beetle_die(): d=2.3; return big(d,cv(d,(0,120),(.08,150),(.4,86),(1,36)),[(cv(d,(0,700),(.5,420),(1,220)),.42,1.),(cv(d,(0,1700),(1,600)),.35,.7),(2800,.3,cv(d,(0,.4),(.5,0),(1,0)))],cv(d,(0,0),(.02,1),(.35,.7),(.75,.3),(1,0)),cv(d,(0,600),(.1,680),(1,180)),1.1,.3)
# ================= ドローン・ロボット =================
def sq(ph,k=3.): return np.tanh(np.sin(2*pi*ph)*k)
def servo(d,f,a,n=.25): p=phase(f); return (sq(p,2.)*.35+np.sin(2*pi*p*2.01)*.25+np.sin(2*pi*p*7.3)*.12+bp(nz(d),1200,6000)*n*.3+np.sin(2*pi*phase(f*.25))*.3)*a
def droneL():
    d=2.; t=T(d); o=np.zeros(N(d))
    for f0,q in ((184,0),(186.5,1.2),(189,2.4),(191.5,3.6)): o+=sum(np.sin(2*pi*f0*h*t+q*h)*(1/h**1.05) for h in range(1,12))
    return o*.16*(1+.16*np.sin(2*pi*5*t))+np.sin(2*pi*2410*t+1.5*np.sin(2*pi*2*t))*.05+np.sin(2*pi*3620*t+np.sin(2*pi*3*t))*.025+cn(d,lambda f:pk(f,1500,.8))*.09*(1+.5*np.sin(2*pi*93*t))
def drone_aim(): # ねらう（0.9 秒）：高まる音と、短い合図
    d=.92; f=cv(d,(0,420),(.85,1900),(1,2050)); p=phase(f); x=(np.sin(2*pi*p)+.4*np.sin(4*pi*p)+.25*sq(p*.5))*cv(d,(0,.15),(.9,.8),(1,.3))*.35
    for k,u in enumerate((.04,.28,.48,.63,.74,.82,.88)): n=.045; put(x,np.sin(2*pi*2850*T(n))*np.hanning(N(n)),u*d,.5)
    return fade(x+bp(nz(d),2500,8000)*cv(d,(0,0),(1,.12)),.02,.04)
def zap(d): return bp(nz(d)*(np.abs(lfo(d,30,240))>1.25)*3,900,9000)
def metal(d,f,g=1.): return res(d,[(f*m,q,a) for m,q,a in ((1,.16,.9),(1.47,.12,.8),(2.09,.10,.7),(2.76,.07,.6),(3.61,.05,.5),(5.2,.03,.4),(7.4,.018,.3))])*g+np.pad(bp(nz(.03),1500,9000)*np.exp(-T(.03)/.004),(0,N(d)-N(.03)))*.7
def drone_hurt(i): d=.5; o=metal(d,(720,910)[i])*.5; put(o,zap(.35)*np.exp(-T(.35)/.12),.02,.5); f=cv(d,(0,900),(.2,1500),(1,350)); return air(fade(o+sq(phase(f*(1+.25*np.sign(lfo(d,14,30)))),2)*cv(d,(0,0),(.05,.8),(1,0))*.2,.001),g=.2)
def drone_die(): d=1.9; f=cv(d,(0,1500),(.12,1750),(1,70)); p=phase(f); o=(np.sin(2*pi*p)+.5*np.sin(4*pi*p)+.3*sq(p*.5))*cv(d,(0,.8),(.6,.55),(1,0))*.36+zap(d)*cv(d,(0,1),(1,.15))*.4; put(o,metal(.6,640),0,.55); return air(fade(o,.001,.1),2.1,.22)
def thump(d,f0,f1,q,n=.5): t=T(d); return np.sin(2*pi*np.cumsum(f1+(f0-f1)*np.exp(-t/.028))/SR)*np.exp(-t/q)*np.minimum(1,t/.0015)+bp(nz(d),40,600)*np.exp(-t/(q*.55))*n
def robot_step(i): # 地面を踏む
    d=1.5; o=np.zeros(N(d)); put(o,thump(1.,(66,60)[i],27,.20,.9),.02,1.); put(o,metal(1.1,(148,131)[i]),.0,.55); put(o,metal(.5,(410,372)[i]),.035,.30); put(o,bp(nz(.9),200,2600)*np.exp(-T(.9)/.16)*np.minimum(1,T(.9)/.02),.03,.26); return air(fade(sat(o,1.3),.001,.1),1.9,.3,1500,1.1)
def robot_servo(i): d=(.75,.9)[i]; return fade(servo(d,cv(d,(0,(120,95)[i]),(.3,(260,205)[i]),(.75,(240,190)[i]),(1,(110,90)[i])),cv(d,(0,0),(.12,1),(.8,.8),(1,0))),.01,.05)
def robot_lift(): # 足を上げる（1.2 秒）
    d=1.25; o=servo(d,cv(d,(0,70),(.5,170),(.92,250),(1,240)),cv(d,(0,0),(.1,.8),(.9,1),(1,.3)),.4); put(o,metal(.7,190),.0,.35); put(o,voc(nz(.5),[(2400,.6,1)])*np.exp(-T(.5)/.16),.92,.3); return air(fade(o,.004,.05),1.5,.24)
def robot_charge(): # 砲を構える（1.4 秒）
    d=1.45; f=cv(d,(0,55),(.4,120),(1,420)); p=phase(f); o=(sq(p,1.6)*.4+np.sin(2*pi*p*3)*.3+np.sin(2*pi*p*5.02)*.16)*cv(d,(0,.1),(.9,1),(1,.5))*.7; put(o,metal(.7,170),.0,.5); put(o,metal(.6,230),.42,.36); put(o,servo(.5,cv(.5,(0,140),(1,230)),cv(.5,(0,0),(.2,1),(1,0))),.02,.5); return air(fade(o+zap(d)*cv(d,(0,0),(.5,.1),(1,.35))*.4,.002,.05),1.7,.22)
def robot_horn(): # 動き出し・見つけたとき
    d=2.1; a=cv(d,(0,0),(.06,1),(.8,.85),(1,0)); o=0
    for f0,g in ((73,1.),(73.6,.8),(109.5,.7),(146.3,.45)): p=phase(f0*cv(d,(0,.93),(.08,1),(.85,1),(1,.9))); o=o+g*saw(p,np.full(N(d),f0*1.))
    y=voc(o,[(cv(d,(0,260),(.2,620),(1,320)),.6,1),(1500,.4,.42),(2900,.35,.16)]); return air(fade(sat(y*1.2,1.8)*a*.9+metal(d,98)*.12,.004,.1),2.6,.36,1800,1.3)
def robot_hurt(i): d=.9; o=metal(d,(205,262)[i])*.6; put(o,metal(.5,(610,540)[i]),.0,.35); put(o,zap(.5)*np.exp(-T(.5)/.14),.04,.3); return air(fade(o,.001,.1),1.1,.26)
def robot_die():
    d=3.2; f=cv(d,(0,300),(.1,340),(1,24)); p=phase(f); o=(sq(p,1.6)*.4+np.sin(2*pi*p*3)*.25)*cv(d,(0,.9),(.6,.6),(1,0))*.6; g=voc(throat(d,cv(d,(0,120),(.3,170),(.6,95),(1,60)),.6,.3,.10,(8,20)),[(cv(d,(0,700),(.4,1200),(1,400)),.25,1),(2300,.25,.5)])*cv(d,(0,0),(.25,1),(.7,.8),(1,0)); o+=sat(g*2,1.4)*.4+zap(d)*cv(d,(0,1),(.5,.5),(1,.1))*.35
    [put(o,metal(.8,R.uniform(120,330)),u,R.uniform(.2,.45)) for u in (.0,.5,.95,1.6,2.1)]; return air(fade(o,.001,.15),3.6,.28)
# ================= 足音・体の落ちる音 =================
def tap(f=1.,g=1.): return (res(.09,[(760*f,.010,.9),(1700*f,.0065,.8),(3300*f,.004,.5)])+bp(nz(.09),500,6000)*np.exp(-T(.09)/.005)*.6+np.sin(2*pi*(120+70*np.exp(-T(.09)/.01))*T(.09))*np.exp(-T(.09)/.018)*.7)*g
def step_s(i): # 小さい虫：3 本の脚が、ほぼ同時に付く
    o=np.zeros(N(.22)); f=(1.,.88,1.12,.95)[i]; [put(o,tap(f*R.uniform(.92,1.08),R.uniform(.55,1.)),t) for t in (.0,R.uniform(.010,.022),R.uniform(.028,.050))]; put(o,bp(nz(.16),700,4200)*np.exp(-T(.16)/.03),.01,.09); return fade(o,.0005)
def step_m(i): # 甲虫：重い足
    o=np.zeros(N(.42)); [put(o,tap(R.uniform(.55,.7),R.uniform(.5,.9)),t) for t in (.0,R.uniform(.012,.03),R.uniform(.035,.06))]; put(o,thump(.36,(96,88,104)[i],46,.055,.6),.0,1.); put(o,bp(nz(.3),250,2600)*np.exp(-T(.3)/.05),.01,.12); return air(fade(o,.0005),.5,.14)
def step_l(i): # 女王：地ひびき
    o=np.zeros(N(.9)); [put(o,tap(R.uniform(.34,.44),R.uniform(.5,.8)),t) for t in (.0,.02,.055)]; put(o,thump(.8,(72,64)[i],32,.12,.8),.0,1.1); put(o,bp(nz(.6),160,1900)*np.exp(-T(.6)/.09),.015,.14); return air(fade(o,.0005),1.1,.24,1600,.8)
def body(i): # 体が落ちる：重い音と、甲と脚のぶつかる音
    o=np.zeros(N(.95)); put(o,thump(.6,(84,74,92)[i],38,.09,.9),.0,1.1); [put(o,tap(R.uniform(.45,1.),R.uniform(.25,.75)),abs(R.normal(.03,.05))+k*.022) for k in range(9)]; put(o,rasp(.5,cv(.5,(0,46),(1,9)),(900,2100,4300),.004)*cv(.5,(0,.7),(1,.1)),.08,.4); put(o,bp(nz(.5),200,2400)*np.exp(-T(.5)/.09),.01,.18); return air(fade(o,.0005,.08),1.15,.22,1900,.7)
def twitch(i): # 倒れたあと、脚がけいれんする
    d=(.8,1.)[i]; return fade(clicks(d,cv(d,(0,26),(.3,40),(1,8)),lambda u:tap(R.uniform(1.1,1.7),R.uniform(.2,.8))[:N(.05)],.45)*cv(d,(0,1),(.6,.7),(1,.3))*.7+rasp(d,cv(d,(0,30),(1,10)),(1500,3400,6000))*.25,.002,.1)
# ================= 隊員 =================
def sol_fall(i): # 人が倒れる：体の重い音、布、装具のぶつかる音
    o=np.zeros(N(.75)); put(o,thump(.4,(118,104,128)[i],52,.055,.5),.0,1.); put(o,thump(.3,(150,138,160)[i],70,.035,.4),(.085,.11,.07)[i],.55); put(o,bp(nz(.34),350,3000)*np.exp(-T(.34)/.07)*np.minimum(1,T(.34)/.006),.0,.42)
    for k in range(5): put(o,res(.07,[(R.uniform(900,1500),.010,.8),(R.uniform(2200,3400),.007,.7),(R.uniform(4500,6200),.004,.4)]),.015+k*R.uniform(.022,.05),R.uniform(.22,.60))
    return air(fade(o,.0005),.9,.16)
def tac(f,g=1.): return (res(.06,[(f,.006,.9),(f*2.1,.0045,.8),(f*3.7,.003,.5)])+bp(nz(.06),1500,8000)*np.exp(-T(.06)/.0022)*.8)*g
def sol_mag(i): # 弾倉を抜く、差す、引き金の上の部品を引いて戻す
    o=np.zeros(N(.34)); sl=lambda d,a,b:bp(nz(d),a,b)*np.sin(pi*T(d)/d)**1.5
    if i==0: put(o,tac(1500),.0,.7); put(o,sl(.11,1600,6500),.03,.30); put(o,tac(1050),.135,.4)
    elif i==1: put(o,sl(.07,1300,5200),.0,.22); put(o,tac(820),.075,1.); put(o,tac(1900),.098,.5); put(o,np.sin(2*pi*170*T(.08))*np.exp(-T(.08)/.018),.075,.5)
    else: put(o,sl(.075,2100,8000),.0,.30); put(o,tac(1750),.075,.7); put(o,sl(.05,2100,8000),.13,.26); put(o,tac(1250),.18,1.); put(o,res(.12,[(3150,.03,.25),(4700,.022,.2)]),.18,.8)
    return air(fade(o,.0005),.4,.10)
# ================= 弾が当たる音 =================
def wet(d,q,lo=250,hi=1700): return bp(nz(d),lo,hi)*np.exp(-T(d)/q)*(.6+.6*np.clip(lfo(d,22,70),-1,1.6)) # ぬれた物がつぶれる
def blip(f,q): t=T(.06); return np.sin(2*pi*np.cumsum(f*(1+.9*t/.06))/SR)*np.exp(-t/q)*np.minimum(1,t/.001) # 泡が 1 つはじける
def hit_c(i): # 虫の殻：かわいた「パキッ」のあとに、ぬれた音
    d=.19; o=np.zeros(N(d)); f=(1.,.86,1.14,.94)[i]; put(o,res(.05,[(1180*f,.0055,1.),(2750*f,.0035,.9),(5100*f,.002,.6)])+bp(nz(.05),1200,9000)*np.exp(-T(.05)/.0028)*1.1,0,1.); put(o,np.sin(2*pi*np.cumsum(95+120*np.exp(-T(.08)/.012))/SR)*np.exp(-T(.08)/.02),0,.55)
    put(o,wet(.16,.038,300,2600),.006,1.15); [put(o,blip(R.uniform(380,900),.007),.02+R.uniform(0,.08),.11) for _ in range(3)]; return fade(o,.0004,.03)
def hit_a(i): # 甲虫の甲：弾がはねる「カンッ、ヒュン」
    d=(.42,.36,.46)[i]; f=(1480,1720,1310)[i]; o=res(d,[(f,.045,1.),(f*1.83,.032,.8),(f*2.77,.02,.6),(f*4.1,.011,.4)]); put(o,bp(nz(.04),2000,12000)*np.exp(-T(.04)/.0025),0,1.1); g=cv(d,(0,(4200,3600,4700)[i]),(.5,(2700,2500,3000)[i]),(1,(1500,1700,1400)[i]))
    put(o,(np.sin(2*pi*np.cumsum(g*(1+.02*lfo(d,20,60)))/SR)*.5+bp(nz(d),2500,8000)*.12)*cv(d,(0,0),(.10,1),(.4,.5),(1,0)),.015,.34); return air(fade(o,.0004,.05),d+.08,.14)
def hit_m(i): # 機械：金属に当たる
    d=.30; f=(980,1240,820)[i]; o=res(d,[(f,.050,.9),(f*1.47,.042,.8),(f*2.09,.034,.7),(f*2.76,.026,.6),(f*3.61,.018,.5),(f*5.2,.011,.4)])*.7; put(o,bp(nz(.03),1500,9000)*np.exp(-T(.03)/.003),0,.9); put(o,zap(.16)*np.exp(-T(.16)/.04),.006,.35); put(o,thump(.1,180,90,.016,.2),0,.4); return fade(o,.0004,.06)
def burst(i): # 倒れるとき：殻が割れて、体液が飛び散る
    d=(.62,.7,.56)[i]; o=np.zeros(N(d)); put(o,thump(.3,(150,132,168)[i],58,.05,.6),0,.8); put(o,wet(.5,.10,220,2100),0,1.); put(o,bp(nz(.4),1800,7000)*np.exp(-T(.4)/.07)*np.clip(lfo(.4,16,50),0,2),.02,.35); put(o,rasp(.25,cv(.25,(0,60),(1,14)),(1100,2500,4700),.003),0,.35)
    [put(o,blip(R.uniform(260,800),R.uniform(.008,.016)),.03+R.exponential(.10),R.uniform(.12,.34)) for _ in range(9)]; return air(fade(o,.0005,.06),d+.1,.14)
# ================= 自分と隊員の体 =================
def sol_hit(i): # 傷を受けた：体に当たる重い音と、装具の鳴る音
    o=np.zeros(N(.36)); put(o,thump(.22,(300,270,330)[i],118,.034,.9),0,1.); put(o,bp(nz(.2),380,3200)*np.exp(-T(.2)/.026),0,1.); put(o,res(.1,[((430,390,470)[i],.018,.6),(760,.012,.4)]),0,.7); [put(o,tac(R.uniform(1000,1700),R.uniform(.3,.6)),.03+k*R.uniform(.02,.045),.6) for k in range(3)]; return air(fade(o,.0005,.05),.45,.10)
def foot_h(i): # 軍靴で、かたい地面：かかと、つま先の順に付く
    o=np.zeros(N(.17)); f=(1.,.9,1.1,.96)[i]; put(o,np.sin(2*pi*np.cumsum(88+95*np.exp(-T(.07)/.008))/SR)*np.exp(-T(.07)/.014),0,.9); put(o,bp(nz(.06),700*f,4200*f)*np.exp(-T(.06)/.0055),0,.9); put(o,res(.05,[(540*f,.008,.8),(1250*f,.006,.7)]),0,.9)
    put(o,bp(nz(.05),900*f,5200)*np.exp(-T(.05)/.005),R.uniform(.045,.06),.42); put(o,bp(nz(.09),2200,7500)*np.sin(pi*T(.09)/.09)**1.3,.03,.10); return fade(o,.0005,.03)
def foot_g(i): # やわらかい地面：草、土、落ち葉
    d=.22; o=bp(nz(d),500,6500)*np.clip(lfo(d,60,260),0,2.5)*cv(d,(0,0),(.08,1),(.35,.45),(1,0))*(.7,.6,.8,.65)[i]; put(o,np.sin(2*pi*np.cumsum(62+60*np.exp(-T(.09)/.012))/SR)*np.exp(-T(.09)/.022),0,.7); put(o,bp(nz(.12),220,1400)*np.exp(-T(.12)/.025),0,.6); return fade(o,.002,.04)
def gear(i): # 装具と布のすれる音（転がる、着地する）
    d=.42; o=bp(nz(d),700,5200)*cv(d,(0,0),(.25,1),(.55,.5),(1,0))*(.6+.4*np.clip(lfo(d,7,22),-1,1.5))*.35; [put(o,tac(R.uniform(1200,2400),R.uniform(.25,.6)),R.uniform(.02,.30),.5) for _ in range(4)]; return fade(o,.01,.05)
def skitL(): # 群れの足音：かたい足先が、たくさん地面をたたく
    d=2.5; o=np.zeros(N(d)); [lay(o,tap(R.uniform(.8,1.5),R.uniform(.12,.62)**1.3),R.uniform(0,d)) for _ in range(430)]; return o*.5+cn(d,lambda f:pk(f,2600,.7)*.7+pk(f,700,.7)*.5)*.05+cn(d,lambda f:pk(f,95,.5))*.05
def spidL(): d=2.5; o=np.zeros(N(d)); [lay(o,tick(0,R.uniform(.7,1.2))*R.uniform(.2,.8),R.uniform(0,d)) for _ in range(620)]; return o*.6+cn(d,lambda f:pk(f,5200,.6)*.8+pk(f,1500,.6)*.4)*.05
# ================= 車両に噛みつく、ぶつかる =================
# 厚い鉄の板：たたくと、いくつもの高さが同時に鳴って、すぐ止まる（うすい板 metal より低く、短い）。k=響きの長さ
def plate(d,f,k=1.,g=1.): return res(d,[(f*m*R.uniform(.985,1.015),q*k,a) for m,q,a in ((1,.115,1.),(1.59,.095,.85),(2.14,.080,.8),(2.65,.062,.6),(3.16,.050,.55),(4.15,.034,.45),(5.4,.022,.35),(7.1,.013,.25))])*g
def iron_bite(i): # かたいあごが、鉄の板をはさむ：「ガキン」と、すべって引っかく音
    d=.62; o=np.zeros(N(d)); f=(262,304,231)[i]; put(o,plate(.5,f,.85),.004,.62); put(o,thump(.2,150,74,.032,.5),.002,.75); put(o,clack(f=(.95,1.08,.86)[i]),.0,1.); put(o,clack(f=1.2),(.030,.041,.034)[i],.55); put(o,plate(.3,f*1.9,.5),(.031,.042,.035)[i],.26)
    s=.30; put(o,rasp(s,cv(s,(0,(150,118,135)[i]),(1,46)),(f*5.3,f*8.9,f*14.),.0045,.35)*cv(s,(0,0),(.12,1),(.5,.55),(1,0)),.075,.62); return air(fade(o,.0006,.05),d+.1,.18)
def iron_gnaw(i): # くわえたまま、ぎりぎりとかじる：甲と鉄がこすれる、きしみ
    d=(.46,.52,.42)[i]; f=(415,372,468)[i]; a=cv(d,(0,0),(.10,1),(.45,.6),(.7,.95),(1,0)); c=cv(d,(0,58),(.4,(92,80,104)[i]),(.65,64),(1,38)); o=rasp(d,c,(f*2.65,f*5.1,f*8.3),.0085,.35)*a*.9
    w=cv(d,(0,f*1.9),(.45,f*2.25),(1,f*1.7))*(1+.022*lfo(d,18,60)); o=o+voc(saw(phase(w),w)*np.clip(.4+.6*lfo(d,26,70),0,1.6),[(f*2.1,.22,1.),(f*5.4,.2,.7),(f*9.,.2,.35)])*a*.34; put(o,plate(.3,f*.62,.6),.012,.20); return air(fade(o,.004,.05),d+.12,.15)
def iron_ram(i): # 大きな体が、車体にぶつかる：重い一撃、板がへこむ音、ゆすられた部品の鳴る音
    d=1.35; f=(96,82)[i]; o=np.zeros(N(d)); put(o,thump(.7,(118,104)[i],36,.12,1.),0,1.15); put(o,plate(1.,f,2.1),.002,.62); put(o,plate(.6,f*2.9,1.),.006,.46); put(o,bp(nz(.35),260,3600)*np.exp(-T(.35)/.045),0,.85); s=.42; put(o,rasp(s,cv(s,(0,130),(1,20)),(620,1500,2900),.006,.5)*cv(s,(0,1),(.3,.5),(1,0)),.03,.42)
    [put(o,metal(.22,R.uniform(620,1900),R.uniform(.10,.30)),.07+min(R.exponential(.13),.34),.55) for _ in range(9)]; return air(fade(sat(o,1.25),.0008,.1),d+.35,.28,1900,.9)
# ================= 歩行兵器：弾が装甲に当たる、装甲が割れて落ちる、爆発 =================
def aplate(d,f,q=.10,b=0.): # 厚い鉄の板をたたいた音：わずかにずれた 2 つの高さを重ねて、うなりを入れる。b=高い音を足す
    m=[]
    for k,(r,a) in enumerate(((1,.9),(1.52,1.),(2.17,.85),(2.94,.7),(3.83,.55),(5.1,.42),(6.9,.26))): a*=1+b*k/6; m+=[(f*r*R.uniform(.985,1.015),q/(1+k*.42),a),(f*r*R.uniform(1.006,1.016),q/(1+k*.5),a*.55)]
    return res(d,m)/2.4
def crk(d,q,lo,hi): return bp(nz(d),lo,hi)*np.exp(-T(d)/q) # 短い破裂
def chips(o,n,a,b,g): # 飛び散った鉄のかけらが、落ちて鳴る
    for _ in range(n): f=R.uniform(1700,5200); put(o,res(.06,[(f,.010,1),(f*1.61,.007,.7),(f*2.4,.004,.4)]),R.uniform(a,b),g*R.uniform(.3,1))
    return o
def robot_hit(i): # ふつうの弾：「ガンッ」
    d=.34; f=(430,520,375,610)[i]; o=np.zeros(N(d)); put(o,aplate(.3,f,.060,1.4),0,1.); put(o,crk(.05,.0040,1500,11000),0,2.6); put(o,crk(.1,.016,260,2600),0,.8); put(o,thump(.14,210,78,.030,.3),0,.75); chips(o,3,.04,.20,.18); return air(fade(sat(o,1.15),.0003,.05),d+.10,.16,2400,.4)
def robot_hvy(i): # 強い弾：「ゴガァンッ」
    d=.95; f=(196,232)[i]; o=np.zeros(N(d)); put(o,aplate(.9,f,.20,.8),0,1.); put(o,aplate(.5,f*2.7,.07,1.),.004,.9); put(o,crk(.06,.0045,1000,11000),0,2.6); put(o,crk(.4,.05,160,2400),0,1.); put(o,thump(.5,150,42,.085,.5),0,1.2); put(o,zap(.35)*np.exp(-T(.35)/.09),.03,.22); chips(o,8,.06,.6,.18); return air(fade(sat(o,1.5),.0003,.12),d+.35,.28,1900,.9)
def robot_plate(i): # 装甲が割れて外れる：「バキンッ、ギャリッ」
    d=1.05; f=(300,262)[i]; o=np.zeros(N(d)); put(o,crk(.05,.0035,1200,12000),0,2.6); put(o,crk(.3,.035,300,5200),0,1.3); put(o,aplate(.9,f,.17,.8),0,.9); put(o,aplate(.6,f*1.9,.10,1.),.03,.8); put(o,rasp(.32,cv(.32,(0,210),(1,60)),(760,1850,3900),.004,.6)*cv(.32,(0,1),(1,.2)),.03,.42); put(o,thump(.4,170,50,.07,.5),0,1.); chips(o,9,.08,.8,.2); return air(fade(sat(o,1.4),.0003,.12),d+.35,.26,2000,.9)
def robot_clank(i): # 外れた装甲が、地面に落ちて鳴る：「ガラン、カラン」
    d=.95; f=(318,268,372)[i]; o=np.zeros(N(d)); g=1.
    for k,u in enumerate((0,(.19,.23,.16)[i],(.31,.37,.27)[i],.385+.05*(i==1),.43+.06*(i==1))): put(o,aplate(.45,f*R.uniform(.93,1.08),.11*.8**k),u,g); put(o,crk(.05,.003,600,7000),u,g*1.); put(o,thump(.12,160,80,.022,.4),u,g*.7); g*=.6
    return air(fade(o,.0003,.12),d+.2,.2,2000,.7)
def gou(d,q,m=.35): # 爆発の雑音：高い音ほど早く消える。q=低い所の消える秒数
    t=T(d); w=lambda lo,hi:1+m*np.clip(lfo(d,lo,hi),-1.5,2.2); return bp(nz(d),2400,9000)*np.exp(-t/(q*.09))*.9+bp(nz(d),700,2600)*np.exp(-t/(q*.26))*1.*w(9,30)+bp(nz(d),190,760)*np.exp(-t/(q*.55))*1.35*w(6,20)+bp(nz(d),42,200)*np.exp(-t/q)*2.*w(4,12)
def robot_pop(i): # 体の中で起きる、小さな爆発：「ボンッ」
    d=1.25; o=gou(d,(.30,.36)[i]); put(o,crk(.04,.002,700,11000),0,1.2); put(o,thump(.6,(142,122)[i],38,.11,.6),0,1.6); put(o,aplate(.5,(240,205)[i],.12),.006,.55); chips(o,6,.10,.8,.10); return air(fade(sat(o*.8,1.8),.0004,.15),d+.5,.34,1700,1.2)
def robot_boom(): # 大爆発：はじめの衝撃、すぐあとの 2 度目、地ひびき、火の玉のうなり、降ってくる鉄くず
    d=4.6; t=T(d); o=gou(d,1.15,.45); put(o,crk(.06,.003,600,12000),0,1.6); o+=np.sin(2*pi*np.cumsum(27+92*np.exp(-t/.085))/SR)*np.exp(-t/.62)*np.minimum(1,t/.0015)*2.2
    put(o,gou(2.6,.75,.4),.135,.85); put(o,thump(1.4,104,31,.34,.5),.135,1.5); o+=bp(nz(d),160,1100)*cv(d,(0,0),(.06,.2),(.17,1),(.42,.55),(.8,.12),(1,0))*.42*(1+.5*np.clip(lfo(d,5,18),-1,2)); put(o,aplate(1.2,118,.36),.0,.8)
    for _ in range(15): u=.75+R.beta(1.5,2.6)*3.2; g=R.uniform(.10,.34)*(1.2-u/5); put(o,aplate(.5,R.uniform(210,520),R.uniform(.05,.12)),u,g); put(o,thump(.2,R.uniform(120,180),R.uniform(50,80),.03,.5),u,g*1.1)
    chips(o,44,.6,3.9,.07); return air(fade(sat(o*.62,2.1),.0004,.6),5.4,.42,1500,1.7)
L_=lambda f,n:[(f.__name__+str(i),(lambda i=i:f(i))) for i in range(n)]
ALL=[*L_(ant_idle,3),*L_(ant_hurt,3),*L_(ant_die,2),*L_(queen_hurt,2),*L_(spider_idle,2),*L_(spider_hurt,2),*L_(spider_die,2),*L_(wasp_hurt,2),*L_(beetle_idle,2),*L_(beetle_hurt,2),*L_(drone_hurt,2),*L_(robot_step,2),*L_(robot_servo,2),*L_(robot_hurt,2),*L_(step_s,4),*L_(step_m,3),*L_(step_l,2),*L_(body,3),*L_(twitch,2)]+[(f.__name__,f) for f in (ant_alert,ant_wind,ant_snap,ant_shake,acid_wind,acid_spit,queen_roar,queen_idle,queen_die,queen_spew,spider_rise,spider_throw,spider_crouch,spider_leap,spider_land,wasp_wind,wasp_sting,wasp_die,waspL,beetle_scrape,beetle_snort,beetle_roar,beetleL,beetle_horn,beetle_die,droneL,drone_aim,drone_die,robot_lift,robot_charge,robot_horn,robot_die,skitL,spidL)]+[*L_(sol_fall,3),*L_(sol_mag,3)]+[*L_(hit_c,4),*L_(hit_a,3),*L_(hit_m,3),*L_(burst,3),*L_(sol_hit,3),*L_(foot_h,4),*L_(foot_g,4),*L_(gear,2)]+[*L_(iron_bite,3),*L_(iron_gnaw,3),*L_(iron_ram,2)]+[*L_(robot_hit,4),*L_(robot_hvy,2),*L_(robot_plate,2),*L_(robot_clank,3),*L_(robot_pop,2),('robot_boom',robot_boom)] # 音を足すときは、いつもこの後ろへ（乱数を順に使うので、前からの音が変わらない）
# 大きさ：耳の感じ方に近い重み（低い音を割り引く）で測った、いちばん大きい 60ms の強さをそろえる
def loud(x): f=np.fft.rfftfreq(len(x),1/SR); w=1/(1+(170/np.maximum(f,1))**2.2)*(1+.6*pk(np.maximum(f,1),3000,.8)); y=np.fft.irfft(np.fft.rfft(x)*w,len(x)); n=N(.06); e=np.convolve(y*y,np.ones(n)/n,'same') if len(y)>n else np.array([np.mean(y*y)]); return np.sqrt(e.max())
def make(nm,f):
    x=np.asarray(f(),float); L=nm.endswith('L'); x=bp(x,28,None,1) if not L else x; g=.20/loud(x); x=x*g; p=np.abs(x).max(); x=np.tanh(x/.97*1.0)*.97 if p>.93 else x; return x
def spec(items,out,W=440,H=230,c=4):  # 下見：波形と周波数の絵（縦は 60Hz〜14kHz）
    from PIL import Image,ImageDraw; r=(len(items)+c-1)//c;im=Image.new('RGB',(c*W,r*(H+18)),(16,16,20));dr=ImageDraw.Draw(im)
    for k,(nm,x) in enumerate(items):
        n=1024;hp=max(1,(len(x)-n)//(W-8));M=np.array([np.abs(np.fft.rfft(x[i*hp:i*hp+n]*np.hanning(n))) for i in range(max(1,min(W-8,(len(x)-n)//hp)))]).T;db=20*np.log10(M+1e-6);db=np.clip((db-db.max()+66)/66,0,1)**1.35;fr=np.fft.rfftfreq(n,1/SR);ys=np.geomspace(60,14000,H-30);ix=np.searchsorted(fr,ys).clip(0,len(fr)-1);a=db[ix][::-1];rgb=np.stack([np.clip(a*2,0,1),np.clip(a*2-.7,0,1),np.clip(a*3-2,0,1)+.18*np.sin(np.clip(a*3,0,np.pi))],-1);X=(k%c)*W;Y=(k//c)*(H+18);im.paste(Image.fromarray((np.clip(rgb,0,1)*255).astype('uint8')),(X+4,Y+16));dr.text((X+6,Y+2),f'{nm} {len(x)/SR:.2f}s peak {np.abs(x).max():.2f}',fill=(230,230,230))
        m=len(x)//(W-8);e=np.abs(x[:m*(W-8)]).reshape(W-8,m).max(1);[dr.line((X+4+i,Y+H+2-e[i]*14,X+4+i,Y+H+2+e[i]*14),fill=(120,200,140)) for i in range(W-8)]
    im.save(out)
if __name__=='__main__':
    pre=sys.argv[3:]; it=[(n,make(n,f)) for n,f in ALL if not pre or any(n.startswith(p) for p in pre)]
    if len(sys.argv)>2: spec(it,sys.argv[2])
    if pre: sys.exit()
    H={}; D=b''
    for nm,x in it:
        L=nm.endswith('L'); y=loop(x) if L else x; b=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k' if L or len(x)>SR*.3 else '64k','-f','mp3','-'],input=y.astype('<f4').tobytes(),stdout=subprocess.PIPE,check=True).stdout
        H[nm]=[len(D),len(b)]+([round(len(x)/SR,5)] if L else []); D+=b
    h=json.dumps(H,separators=(',',':')).encode(); open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+D); print(len(H),'個',len(D)//1024,'KB',round(sum(len(x) for _,x in it)/SR,1),'秒')

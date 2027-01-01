"""作戦 35「白い線」の音を、計算だけで作る（録音は使っていない）：土の山がどっと落ちる、虫が土を掘る（1 回と、大ぜいのくり返し）、爆薬を置く、爆薬の電子音、線の上を走る光のうなり（くり返し）、光が弱くなる、田んぼのカエル（くり返し）。
     /tmp/vv/bin/python snd35.py 出力/snd35.bin
   形は snd.py と同じ。読むのは part_m35.js。軽い小石や金属のような音（2.5kHz より上だけの短い粒、長く響く高い音）は入れない"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,sat,T,put,lpv,cn,ctone,camp,loop,pk,enc,pi,sweep,env
R=np.random.default_rng(35);nz=lambda d:R.standard_normal(int(SR*d))
def wrap(o,x,a,g=1.):i=(int(a*SR)+np.arange(len(x)))%len(o);np.add.at(o,i,x*g)
def yawa(a,tau,lo=45,hi=700):                  # やわらかい土のかたまりが落ちる「ドッ」
    d=.5;return sweep(d,a*1.5,a,.03)*env(d,.004,tau)+bp(nz(d),lo,hi)*env(d,.003,tau*.8)*.9
# ---- 土の山がどっと落ちる：はじめに山が切れて沈み、重い土が続けて落ち、終わりにさらさら流れる
def dosa():
    d=3.4;t=T(d);o=np.zeros(len(t))
    e=np.clip(t/.13,0,1)**1.4*np.exp(-np.clip(t-.34,0,9)/.55);o+=cn(d,lambda f:pk(f,58,.5)*1.2+pk(f,150,.55)+pk(f,420,.55)*.55+pk(f,950,.4)*.16)*e*camp(d,2.5,11,.5)*.62
    for i in range(34):a=.06+R.beta(1.5,2.6)*1.75;put(o,yawa(R.uniform(42,88),R.uniform(.03,.085),60,R.uniform(380,900)),a,R.uniform(.25,1.)*(1.15-a/2.4))
    put(o,yawa(46,.16,40,420),.0,1.1);put(o,yawa(52,.14,40,420),.20,1.0)
    s=bp(nz(d),420,1750)*camp(d,5,26,.7)*np.clip((t-.22)/.35,0,1)*np.exp(-np.clip(t-.7,0,9)/.72);o+=s*.17
    return sat(o*np.clip((d-t)/.5,0,1),1.5)
# ---- 掘る 1 回：前脚でかいて、土を後ろへ投げる「ザクッ、ド」
def hori():
    d=.5;o=np.zeros(int(SR*d))
    for a,q,g in ((.0,.085,1.),(.125,.11,.75)):x=bp(nz(q),210,1500)*np.sin(pi*T(q)/q)**.55*camp(q,18,70,.6);put(o,x,a,g*.9)
    put(o,yawa(92,.03,90,700)[:int(SR*.25)],.0,.55);put(o,yawa(66,.05,60,520)[:int(SR*.25)],.24,.6)
    return sat(o,1.25)
# ---- 大ぜいが掘り続ける：近いのは粒が分かり、遠いのは低いざわめきになる
def horiL():
    d=9.;n=int(SR*d);o=np.zeros(n);K=[]
    for i in range(12):x=hori();K.append(x/np.abs(x).max())
    for i in range(150):r=R.random();x=K[R.integers(12)];x=x if r<.16 else bp(x,60,1000) if r<.5 else bp(x,50,430);wrap(o,x,R.uniform(0,d),(1-.86*r)**1.5*R.uniform(.5,1.1))
    o=o/np.abs(o).max()*.8+cn(d,lambda f:pk(f,70,.5)+pk(f,230,.6)*.5+pk(f,620,.5)*.16)*camp(d,.4,3,.5)*.12
    return sat(o,1.3)
# ---- 爆薬を置く：重い箱を土に置いて、止め金を倒す「ゴトッ、カチ」
def oku():
    d=.75;o=np.zeros(int(SR*d));put(o,yawa(104,.035,90,620),.0,1.);put(o,bp(nz(.16),180,900)*env(.16,.006,.05),.02,.6)
    for a,g in ((.30,.55),(.37,.9)):x=bp(nz(.06),520,1900)*env(.06,.0012,.009)*1.4+np.sin(2*pi*690*T(.06))*env(.06,.001,.012)*.35;put(o,x,a,g)
    return sat(o,1.2)
def pi_():
    d=.085;t=T(d);return (np.sin(2*pi*1620*t)+.22*np.sin(2*pi*3240*t))*np.minimum(1,t/.004)*np.clip((d-t)/.022,0,1)
# ---- 線の上を走る光：低い声のような、うなり。4 秒で一回り
def hikaL():
    d=4.;t=T(d);o=np.zeros(len(t))
    for f,g in ((55.,.5),(82.25,1.),(82.75,.8),(123.5,.62),(124.25,.5),(164.75,.42),(246.5,.24),(329.25,.13),(493.5,.07)):o+=np.sin(2*pi*f*t+R.uniform(0,6.28))*g*(1+.22*np.sin(2*pi*.5*t+R.uniform(0,6.28)))
    o/=np.abs(o).max();o+=cn(d,lambda f:pk(f,310,.35)+pk(f,720,.35)*.6+pk(f,1250,.3)*.2)*(.6+.4*np.sin(2*pi*11.25*t))*.20
    return sat(o,1.5)
# ---- 光が、埋めた所で弱くなる：うなりが沈んで、息をはくように消える
def chi():
    d=2.;t=T(d);k=.55+.45*np.exp(-t/.55);ph=2*pi*np.cumsum(k)/SR;o=np.zeros(len(t))
    for f,g in ((82.5,1.),(124,.7),(165,.5),(247,.34),(371,.16)):o+=np.sin(f*ph+f)*g
    o=o/np.abs(o).max()*np.clip(t/.012,0,1)*np.exp(-t/.48)*(1-.35*np.clip(t/.6,0,1)*(.5+.5*np.sin(2*pi*13*t)))
    o+=bp(nz(d),170,820)*np.clip(t/.03,0,1)*np.exp(-t/.26)*.55+bp(nz(d),300,1300)*np.clip((t-.1)/.4,0,1)*np.exp(-np.clip(t-.4,0,9)/.34)*.14
    put(o,sweep(.7,74,38,.10)*env(.7,.004,.13),.0,.8);return sat(o*np.clip((d-t)/.4,0,1),1.35)
# ---- 田んぼのカエル：何十匹も、ばらばらに鳴く。近いのは「ゲッゲッ」、遠いのは「コロロ」と重なった、にじんだ声
def kaeL():
    d=12.;n=int(SR*d);o=np.zeros(n)
    def ge(f,m,rate,ln):  # 1 声：短い粒を、決まった速さで続ける
        q=T(ln);x=np.zeros(len(q));a=0.
        while a<ln-.02:
            k=int(a*SR);u=np.arange(min(len(q)-k,int(SR*.05)))/SR;x[k:k+len(u)]+=(np.sin(2*pi*f*u+.3)+m*np.sin(2*pi*f*1.94*u)+.5*np.sin(2*pi*f*.52*u+1))*np.exp(-u/.0075)*np.minimum(1,u/.0015);a+=1/rate*R.uniform(.93,1.07)
        return x*np.sin(pi*np.linspace(0,1,len(q)))**.45
    for i in range(30):
        r=R.random();far=r>.22;koro=R.random()<.38
        if koro:f=R.uniform(1750,2150);V=[ge(f*R.uniform(.985,1.015),.05,R.uniform(15,18),R.uniform(.42,.62)) for _ in range(3)];p=R.uniform(1.5,2.9);g=.55
        else:f=R.uniform(950,1380);V=[ge(f*R.uniform(.98,1.02),.5,R.uniform(44,62),R.uniform(.10,.15)) for _ in range(3)];p=R.uniform(.30,.44);g=1.
        k=max(2,round(d/p));p=d/k;on=np.ones(k,bool)
        for _ in range(R.integers(1,3)):a=R.integers(k);on[(a+np.arange(int(k*R.uniform(.12,.34))))%k]=False
        u=R.uniform(0,p);lo=2300 if not far else R.uniform(900,1900)
        V=[bp(v,350,max(lo,f*1.15)) for v in V]
        for j in range(k):
            if on[j]:wrap(o,V[R.integers(3)],u+j*p+R.normal(0,.012),g*(1-.82*r)**1.6*R.uniform(.75,1.1))
    w=np.fft.rfft(o);h=np.zeros(n);m=int(SR*.9);h[:m]=R.standard_normal(m)*np.exp(-np.arange(m)/SR/.22);o=o+np.fft.irfft(w*np.fft.rfft(bp(h,300,1900)),n)*.022
    return sat(o/np.abs(o).max()*1.1,1.2)
MK=[('nu_dosa',dosa,.95,None,'48k'),('nu_hori',hori,.8,None,'40k'),('nu_horiL',horiL,.8,9.,'40k'),('nu_oku',oku,.85,None,'40k'),('nu_pi',pi_,.5,None,'40k'),('nu_hikaL',hikaL,.8,4.,'40k'),('nu_chi',chi,.9,None,'48k'),('nu_kaeL',kaeL,.7,12.,'40k')]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L,br in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:m=min(3200,len(x)//4);x[:64]*=np.linspace(0,1,64);x[-m:]*=np.linspace(1,0,m)
        W[k]=x;b=enc(x,br);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()),'まん中の高さ %.0fHz'%(fq[np.searchsorted(np.cumsum(X),X.sum()*.5)]),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import wave
        for k,x in W.items():
            w=wave.open(sys.argv[2]+'/'+k+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()

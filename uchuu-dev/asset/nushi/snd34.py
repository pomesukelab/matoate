"""作戦 34「六時の橋」の音を、計算だけで作る（録音は使っていない）：舗装した鉄の橋を歩く大ぜいの足音（くり返し）、起爆の箱のレバー、橋が切れて曲がって落ちる音、切れた線の火花（くり返し）、手回しのサイレン
     /tmp/vv/bin/python snd34.py 出力/snd34.bin
   形は snd.py と同じ。読むのは part_m34.js。地面の足音とささやき声は、作戦 31 の物（snd31.bin）を使う。軽い小石や金属のような音（2.5kHz より上だけの短い粒、長くひびく高い音）は入れない"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,sat,T,put,lpv,cn,ctone,camp,loop,pk,enc,pi,sweep,env
R=np.random.default_rng(34);nz=lambda d:R.standard_normal(int(SR*d))
def wrap(o,x,a,g=1.):i=(int(a*SR)+np.arange(len(x)))%len(o);np.add.at(o,i,x*g)
def hall(x,g=.3,tail=.9,lo=90,hi=900,wr=False): # 谷のこだま
    k=int(SR*tail);h=R.standard_normal(k)*np.exp(-np.arange(k)/SR/(tail*.25))*np.minimum(1,np.arange(k)/SR/.010);h=bp(h,lo,hi);h/=np.sqrt((h*h).sum());n=len(x)
    if wr:return x+np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h,n),n)*g
    N=n+k;X=np.concatenate([x,np.zeros(k)]);return X+np.fft.irfft(np.fft.rfft(X)*np.fft.rfft(h,N),N)*g
def don(f,tau,w=.5,d=.5):                      # 厚い鉄のかたまりが当たる「ゴン」
    return (sweep(d,f*1.35,f,.012)+.55*np.sin(2*pi*f*1.63*T(d)+.4)+.30*np.sin(2*pi*f*2.41*T(d)+1.1)*np.exp(-T(d)/(tau*.5)))*env(d,.0015,tau)+bp(nz(d),f*1.5,f*9)*env(d,.0008,.010)*w
def gata(tau,a=400,b=1900,d=.26):               # 当たった瞬間の、にごった「ガタ」
    t=T(d);return bp(nz(d),a,b)*env(d,.0012,tau)*1.5+(np.sin(2*pi*a*1.12*t+.3)+.7*np.sin(2*pi*a*1.79*t+1.3))*env(d,.0012,tau*.7)*.28
def gishi(q,f,r0,r1):                           # 太い鉄が、引っかかりながら曲がる「ギギギ」：低い響きを、不ぞろいな間で続けてたたく
    n=int(SR*q);o=np.zeros(n);a=0.
    while a<q-.03:
        r=r0+(r1-r0)*a/q;i=int(a*SR);m=min(n-i,int(SR*.06));t=np.arange(m)/SR;o[i:i+m]+=(np.sin(2*pi*f*t)+.6*np.sin(2*pi*f*1.63*t+.5)+.35*np.sin(2*pi*f*2.4*t+1.))*np.exp(-t/.014)*R.uniform(.5,1.);a+=R.uniform(.80,1.22)/r
    return o*np.sin(pi*np.linspace(0,1,n))**.6
# ---- 橋の上の足音：舗装の下が鉄の板で、その下は谷。大ぜいの足が、床を低く鳴らす「トン、トン」
def hashiL():
    d=8.;n=int(SR*d);o=np.zeros(n);K=[]
    for i in range(20):
        f=np.exp(R.uniform(np.log(58),np.log(118)));x=np.zeros(int(SR*.32));put(x,(sweep(.3,f*1.25,f,.02)+.4*np.sin(2*pi*f*2.13*T(.3)+.7)*np.exp(-T(.3)/.03))*env(.3,.003,R.uniform(.035,.07)),0);put(x,bp(nz(.10),240,1300)*env(.10,.002,.018)*R.uniform(.5,1.1),0);K.append(x/np.abs(x).max())
    for i in range(34):
        k=round(d/R.uniform(.52,.68));p=d/k;u=R.uniform(0,p);r=R.random();g=(1-r*.84)**1.7;a=R.integers(20);b=R.integers(20)
        for j in range(k):x=K[a if j&1 else b];wrap(o,x if r<.45 else bp(x,50,420),u+j*p+R.normal(0,.016),g*R.uniform(.65,1.1))
    o=o/np.abs(o).max()+cn(d,lambda f:pk(f,48,.30)+pk(f,82,.25)*.7)*camp(d,.3,2.2,.5)*.08
    return sat(hall(o,.34,.7,60,520,True)*1.15,1.4)
# ---- 起爆の箱：横のレバーを押しこむ「ギッ、ガチャン」
def teko():
    d=1.1;o=np.zeros(int(SR*d));put(o,gishi(.20,300,60,110),.0,.35);put(o,don(178,.045,.9),.20,.9);put(o,gata(.028),.20,1.0);put(o,don(121,.07,.4),.235,.8);put(o,gata(.05,320,1400),.24,.8);put(o,don(260,.03,.3,.3),.46,.35);return sat(hall(o,.15,.4)/1.1,1.4)
# ---- 橋が落ちる：鉄が順に切れて、曲がって、うめきながら落ちていく。底に着く音は、ゲームのほうが、着いた瞬間に鳴らす
def ochi():
    d=7.6;o=np.zeros(int(SR*d));t=T(d)
    for a,f,g in ((.0,205,1.),(.09,172,.75),(.13,232,.7),(.22,150,.8),(.26,188,.6),(.36,134,.8),(.40,165,.6),(.52,118,.9),(.57,140,.6)):
        q=T(.9);put(o,(np.sin(2*pi*f*q+4*np.exp(-q/.04)*np.sin(2*pi*f*1.47*q))+.45*np.sin(2*pi*f*2.76*q)*np.exp(-q/.05))*env(.9,.002,.13),a,g*.5);put(o,bp(nz(.3),170,1500)*env(.3,.001,.05),a,g*.95)
    for k in range(13):a=R.uniform(.15,2.3);q=R.uniform(.45,1.5);f=np.exp(R.uniform(np.log(88),np.log(330)));put(o,gishi(q,f,R.uniform(16,34),R.uniform(38,95)),a,R.uniform(.18,.46)*(1.25-f/420))
    rum=cn(d,lambda f:pk(f,44,.4)*1.3+pk(f,92,.45)+pk(f,210,.5)*.55+pk(f,520,.5)*.2);e=np.clip(t/.5,0,1)*(.45+.75*np.exp(-((t-2.5)/1.0)**2))*np.exp(-np.clip(t-2.6,0,9)/1.5);o+=rum*e*camp(d,1.5,7,.45)*.34
    for i in range(16):put(o,don(R.uniform(60,120),.07,.35,.4),1.9+R.exponential(.75),R.uniform(.12,.42))
    return sat(hall(o,.62,2.6,55,620)[:int(SR*9.4)]*np.clip((9.4-T(9.4))/1.6,0,1)/1.35,1.5)
# ---- 切れた線の火花：にごった「ジジッ」と、小さな「バチッ」
def hibL():
    d=4.;n=int(SR*d);o=np.zeros(n)
    for a in np.sort(R.uniform(0,d,15)):q=R.uniform(.05,.24);x=bp(nz(q),280,1250)*np.sin(pi*T(q)/q)**.7*(.35+.65*(np.sin(2*pi*100*T(q)+R.uniform(0,6))>.1));wrap(o,x,a,R.uniform(.25,.7))
    for a in R.uniform(0,d,9):wrap(o,bp(nz(.05),230,1150)*env(.05,.0012,.009),a,R.uniform(.6,1.5))
    return sat(o/np.abs(o).max()*.9,1.3)
# ---- 手回しのサイレン：ゆっくり回り出して、上がりきって、手をはなすと下がっていく。谷にこだまする
def sairen():
    d=11.5;t=T(d);f=455*(1-np.exp(-np.clip(t,0,9)/1.5))*np.where(t<8.2,1.,np.exp(-np.clip(t-8.2,0,9)/1.9))*(1+.012*np.sin(2*pi*1.9*t));ph=2*pi*np.cumsum(f)/SR;x=sum(np.sin(k*ph+.3*k)*g for k,g in ((1,1.),(2,.52),(3,.30),(4,.12)))
    a=np.clip(f/300,0,1)**1.3;return sat(hall((x*.42+bp(nz(d),200,1500)*.05)*a,.5,2.2,120,900)[:int(SR*12.6)]*np.clip((12.6-T(12.6))/1.2,0,1),1.2)
MK=[('nu_hashiL',hashiL,.8,8.,'40k'),('nu_teko',teko,.9,None,'48k'),('nu_ochi',ochi,.95,None,'48k'),('nu_hibL',hibL,.7,4.,'40k'),('nu_sai',sairen,.8,None,'40k')]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L,br in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:x[:64]*=np.linspace(0,1,64);x[-3200:]*=np.linspace(1,0,3200)
        W[k]=x;b=enc(x,br);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()),'まん中の高さ %.0fHz'%(fq[np.searchsorted(np.cumsum(X),X.sum()*.5)]),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')

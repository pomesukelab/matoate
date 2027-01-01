"""作戦 33「夜の港」の音を、計算だけで作る（録音は使っていない）：灯りの開閉器を入れる音と切る音、鉄の渡し板を歩く大ぜいの足音（くり返し）、貨物船の機関（くり返し）、船腹のふたが閉まる音、船が水をかく音（くり返し）
     /tmp/vv/bin/python snd33.py 出力/snd33.bin [確かめる絵.png]
   形は snd.py と同じ。読むのは part_m33.js。地面の足音とささやき声は、作戦 31 の物（snd31.bin）を使う。軽い小石や金属のような音（2.5kHz より上だけの短い粒、長くひびく高い音）は入れない"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,sat,T,put,lpv,cn,ctone,camp,loop,pk,enc,pi,sweep,env
R=np.random.default_rng(33);nz=lambda d:R.standard_normal(int(SR*d))
def wrap(o,x,a,g=1.):i=(int(a*SR)+np.arange(len(x)))%len(o);np.add.at(o,i,x*g)
def hall(x,g=.3,tail=.9,lo=90,hi=900,wr=False): # 鉄の箱や倉庫のひびき
    k=int(SR*tail);h=R.standard_normal(k)*np.exp(-np.arange(k)/SR/(tail*.25))*np.minimum(1,np.arange(k)/SR/.010);h=bp(h,lo,hi);h/=np.sqrt((h*h).sum());n=len(x)
    if wr:return x+np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h,n),n)*g
    N=n+k;X=np.concatenate([x,np.zeros(k)]);return X+np.fft.irfft(np.fft.rfft(X)*np.fft.rfft(h,N),N)*g
def don(f,tau,w=.5,d=.5):                      # 厚い鉄のかたまりが当たる「ゴン」：低い音だけ。高い音は、当たった瞬間だけ
    return (sweep(d,f*1.35,f,.012)+.55*np.sin(2*pi*f*1.63*T(d)+.4)+.30*np.sin(2*pi*f*2.41*T(d)+1.1)*np.exp(-T(d)/(tau*.5)))*env(d,.0015,tau)+bp(nz(d),f*1.5,f*9)*env(d,.0008,.010)*w
def gata(tau,a=400,b=1900,d=.26):               # 当たった瞬間の、にごった「ガタ」。スマホの小さなスピーカーでも聞こえる高さ（2kHz より下だけ。ひびかせない）
    t=T(d);return bp(nz(d),a,b)*env(d,.0012,tau)*1.5+(np.sin(2*pi*a*1.12*t+.3)+.7*np.sin(2*pi*a*1.79*t+1.3))*env(d,.0012,tau*.7)*.28
# ---- 開閉器を入れる：重いレバーを押し上げて「ガコン」、盤の中の接点が三つ、順に「ゴン、ゴン、ゴン」。電気の低いうなりが立ち上がる
def haiden1():
    d=2.6;o=np.zeros(int(SR*d));put(o,bp(nz(.22),160,1300)*np.sin(pi*T(.22)/.22)**1.5*.30,.0);put(o,don(168,.050,.9),.20,.85);put(o,don(118,.085,.5),.232,1.);put(o,gata(.030),.20,1.0);put(o,gata(.040,330,1500),.234,.9)
    for a,f,g in ((.60,132,.62),(.86,121,.70),(1.12,109,.80)):put(o,don(f,.075,.45),a,g);put(o,gata(.024,360,1500),a,g*.95)
    t=T(d);hum=sum(np.sin(2*pi*50*k*t+k)*q for k,q in ((1,.25),(2,1.),(4,.42),(6,.16),(8,.07)));a=.5*np.clip((t-.24)/.10,0,1)+.35*np.clip((t-.62)/.08,0,1)+.35*np.clip((t-.88)/.08,0,1);o+=hum*a*.085*(1-np.clip((t-1.5)/1.1,0,1)**1.2)
    return sat(hall(o,.28,.8)/1.1,1.5)
# ---- 切る：レバーを引き下ろして「ガコン」、うなりが落ちて、静かになる
def haiden0():
    d=1.5;o=np.zeros(int(SR*d));t=T(d);put(o,don(152,.055,.9),.05,.95);put(o,don(104,.100,.4),.085,1.);put(o,don(92,.12,.2),.30,.42);put(o,gata(.032),.05,1.05);put(o,gata(.045,300,1300),.088,.85)
    f=100*np.exp(-np.clip(t-.06,0,9)*1.1);o+=np.sin(2*pi*np.cumsum(f)/SR)*np.exp(-np.clip(t-.06,0,9)/.16)*.16;return sat(hall(o,.32,.9)/1.1,1.5)
# ---- 鉄の渡し板：下が空いた厚い板を、大ぜいが歩く「ドン、ドン」。板が、重みで低くしなる
def tetsuL():
    d=8.;n=int(SR*d);o=np.zeros(n);K=[]
    for i in range(20):
        f=np.exp(R.uniform(np.log(78),np.log(165)));x=np.zeros(int(SR*.34));put(x,(sweep(.3,f*1.25,f,.02)+.45*np.sin(2*pi*f*2.13*T(.3)+.7)*np.exp(-T(.3)/.03))*env(.3,.003,R.uniform(.035,.062)),0);put(x,bp(nz(.10),260,1500)*env(.10,.0015,.016)*R.uniform(.8,1.5),0);put(x,bp(nz(.14),300,1400)*np.sin(pi*np.clip(T(.14)/.14,0,1))**1.6*R.uniform(.05,.14),.06);K.append(x/np.abs(x).max())
    for i in range(30):
        k=round(d/R.uniform(.50,.64));p=d/k;u=R.uniform(0,p);r=R.random();g=(1-r*.84)**1.7;a=R.integers(20);b=R.integers(20)
        for j in range(k):x=K[a if j&1 else b];wrap(o,x if r<.5 else bp(x,60,520),u+j*p+R.normal(0,.014),g*R.uniform(.65,1.1))
    o=o/np.abs(o).max()+cn(d,lambda f:pk(f,58,.30)+pk(f,96,.25)*.7)*camp(d,.3,2.2,.5)*.075
    return sat(hall(o,.38,.8,70,600,True)*1.15,1.4)
# ---- 貨物船の機関：とてもゆっくり回る大きなディーゼルの「ドッ、ドッ」、甲板の換気の風、船腹をたたく波
def funeL():
    d=10.;n=int(SR*d);t=T(d);o=np.zeros(n);k=18;cyl=[R.uniform(.80,1.1) for _ in range(6)]
    for i in range(k*6):x=sweep(.22,74,38,.03)*env(.22,.010,.050)+bp(nz(.22),60,330)*env(.22,.008,.032)*.55;wrap(o,x,i*d/(k*6)+R.normal(0,.002),cyl[i%6]*R.uniform(.92,1.05))
    o=o/np.abs(o).max()*.75;hum=ctone(d,49.,vib=.2,vf=.3)*.5+ctone(d,98.,1.)*.25+ctone(d,147.,2.)*.10
    fan=cn(d,lambda f:pk(f,190,.55)+pk(f,520,.5)*.35)*camp(d,.2,1.2,.16)*.055
    w=np.zeros(n)
    for a in np.arange(0,d,1.25):q=R.uniform(.7,1.1);e=np.sin(pi*np.clip(T(q)/q,0,1)**.55)**1.7;wrap(w,lpv(nz(q),240+700*e)*e,a+R.uniform(-.3,.3),R.uniform(.35,1.))
    return sat(o+hum*.16+fan+w/np.abs(w).max()*.16,1.35)
# ---- 船腹のふた：油圧で、重い鉄の戸がゆっくりすべる「ゴゴゴ…」、枠に当たって「ドォン」
def tobira():
    d=6.4;o=np.zeros(int(SR*d));t=T(d);a=np.clip(t/.35,0,1)*np.clip((4.45-t)/.06,0,1);rum=cn(d,lambda f:pk(f,62,.35)*1.2+pk(f,118,.35)+pk(f,260,.4)*.9+pk(f,560,.45)*.42);g=np.clip(camp(d,7,19,.9)-.35,0,None)
    o+=rum*g*a*.16;o+=sum(np.sin(2*pi*(83+5*np.sin(2*pi*.21*t))*k*t/1.)*q for k,q in ((1,.6),(2,.35),(3,.16)))*a*.10
    for b in np.arange(.3,4.3,.46):put(o,don(R.uniform(88,120),.05,.18,.3),b+R.normal(0,.04),R.uniform(.10,.24))
    put(o,don(64,.20,.5,1.2),4.46,1.);put(o,sweep(1.2,58,34,.09)*env(1.2,.004,.26),4.46,.8);put(o,don(140,.06,.5,.4),4.50,.45);put(o,gata(.060,300,1400,.5),4.46,.85);put(o,gata(.035,340,1300),4.86,.30);put(o,don(96,.09,.2,.5),4.86,.28)
    return sat(hall(o,.5,1.6,55,520)/1.25,1.5)
# ---- 船が水をかく：船尾から、にごった水がわき上がる「ゴボゴボ、ザアア」
def mizuL():
    d=7.;n=int(SR*d);o=cn(d,lambda f:pk(f,85,.5)*1.1+pk(f,240,.55)+pk(f,620,.55)*.5+pk(f,1300,.4)*.13)*camp(d,.4,3.5,.38)*.22
    for a in np.sort(R.uniform(0,d,int(d*26))):q=R.uniform(.05,.13);f=np.exp(R.uniform(np.log(120),np.log(460)));wrap(o,sweep(q,f*.8,f*1.35,q*.5)*np.sin(pi*T(q)/q)**1.3,a,R.uniform(.05,1.)**2.2*.42)
    return sat(o,1.3)
MK=[('nu_haiden1',haiden1,.9,None,'48k'),('nu_haiden0',haiden0,.9,None,'48k'),('nu_tetsuL',tetsuL,.8,8.,'40k'),('nu_funeL',funeL,.8,10.,'40k'),('nu_tobira',tobira,.9,None,'40k'),('nu_mizuL',mizuL,.75,7.,'40k')]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L,br in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:x[:64]*=np.linspace(0,1,64);x[-3200:]*=np.linspace(1,0,3200)
        W[k]=x;b=enc(x,br);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()),'まん中の高さ %.0fHz'%(fq[np.searchsorted(np.cumsum(X),X.sum()*.5)]),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;fig,ax=plt.subplots(len(W),2,figsize=(15,1.9*len(W)))
        for a,(k,x) in zip(ax,W.items()):a[0].plot(np.arange(len(x[::16]))/(SR/16),x[::16],lw=.4);a[0].set_title(k);a[1].specgram(x,NFFT=1024,noverlap=760,Fs=SR,cmap='magma',vmin=-120,vmax=-30);a[1].set_ylim(0,4000)
        plt.tight_layout();plt.savefig(sys.argv[2],dpi=50)

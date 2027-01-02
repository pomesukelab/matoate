"""作戦 39「前夜」の音を、計算だけで作る（録音は使っていない）：杭に物を置く、旗を立てる、壁がこたえる、たき火（くり返し）、壁の中のうなり（くり返し）、灯りのもどった街の、遠い話し声（くり返し）。
     /tmp/vv/bin/python snd39.py 出力/snd39.bin [WAV を出す場所]
   形は snd.py と同じ。読むのは part_m39.js。話し声は snd31.py の koe（Open JTalk の声を WORLD で作り直した物）。軽い小石や金属のような音（2.5kHz より上だけの短い粒、長く響く高い音）は入れない"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,sat,T,put,lpv,cn,ctone,camp,loop,pk,enc,pi,sweep,env
R=np.random.default_rng(39);nz=lambda d:R.standard_normal(int(SR*d))
def wrap(o,x,a,g=1.):i=(int(a*SR)+np.arange(len(x)))%len(o);np.add.at(o,i,x*g)
def ita(d,F,tau,bright=1.):                     # 厚い鉄や木をたたいた響き：低い部分音がいくつか、すぐ消える
    t=T(d);o=np.zeros(len(t))
    for k,f in enumerate(F):o+=np.sin(2*pi*f*t+R.uniform(0,6.28))*np.exp(-t/(tau/(1+.55*k)))*bright**k/(1+.5*k)
    return o*np.minimum(1,t/.0015)
def hibiki(x,d,tau,lo,hi,g):                     # まわりの建物から返る、にぶい響き（くり返しの音は、つなぎ目の無いように輪にする）
    n=len(x);k=int(SR*d);h=R.standard_normal(k)*np.exp(-np.arange(k)/SR/tau);h=bp(h,lo,hi);h/=np.sqrt((h*h).sum());z=np.zeros(n);z[:min(n,k)]=h[:min(n,k)];return x+np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(z),n)*g
# ---- 杭に物を置く：土のうと箱の重い「ドスッ」、木づちで杭を二度、中身が落ち着く低い音
def oku():
    d=1.5;o=np.zeros(int(SR*d));put(o,sweep(.5,118,52,.03)*env(.5,.002,.075)*1.3+bp(nz(.5),80,640)*env(.5,.002,.034)*1.5+bp(nz(.5),320,1350)*env(.5,.002,.026)*1.2,0,1.)
    put(o,bp(nz(.30),140,900)*np.sin(pi*np.clip(T(.30)/.30,0,1))**1.4,.10,.30)
    for a,g in ((.50,.75),(.84,1.)):put(o,ita(.4,(R.uniform(182,196),341,520,742),.055,.78)*.9+sweep(.4,150,84,.02)*env(.4,.0015,.045)*.9+bp(nz(.4),260,1500)*env(.4,.0012,.012)*1.5,a,g*.8)
    return sat(o,1.25)
# ---- 旗を立てる：鉄の棒が輪に落ちる「ゴトッ」、布が風をはらむ「バサッ」、はためく
def hata():
    d=3.6;o=np.zeros(int(SR*d));put(o,ita(.7,(128,236,372,548,790),.085,.8)*.9+sweep(.7,130,66,.03)*env(.7,.002,.06)*1.1+bp(nz(.7),100,900)*env(.7,.002,.024)*1.3,0,1.)
    put(o,bp(nz(.9),130,620)*np.sin(pi*np.clip(T(.9)/.9,0,1))**2,.12,.16)
    nu=lambda q,g:bp(nz(q),150,1250)*np.sin(pi*np.clip(T(q)/q,0,1))**2.2*g+bp(nz(q),70,260)*np.sin(pi*np.clip(T(q)/q,0,1))**2*g*.9
    put(o,nu(.34,1.),.78,1.1);a=1.10
    while a<3.1:q=R.uniform(.10,.19);put(o,nu(q,1.),a,R.uniform(.35,.8)*(1-.22*(a-1.1)));a+=R.uniform(.13,.23)
    return sat(o*np.clip((d-T(d))/.7,0,1),1.3)
# ---- 壁がこたえる：中を走る光のうなりが、ふくらんで、遠ざかる。はじめに、街の灯りが、いっせいに途切れる低い「ブツッ」
def kira():
    d=4.2;t=T(d);o=np.zeros(len(t));f=78-9*np.clip(t/3,0,1);ph=2*pi*np.cumsum(f)/SR;a=np.clip(t/.22,0,1)**1.5*np.exp(-np.clip(t-.5,0,9)/.95)
    for h in range(1,11):o+=np.sin(ph*h+.5*np.sin(2*pi*(.9+.3*h)*t)+R.uniform(0,6.28))*np.exp(-((78*h-210)/260)**2)*(.8 if h&1 else .55)
    o*=a*(1+.30*np.sin(2*pi*5.2*t));o+=bp(nz(d),60,420)*a*.55+lpv(nz(d),220+800*np.exp(-np.abs(t-.45)/.3))*a*.9
    b=sum(np.sin(2*pi*100*h*t+h)*(.7**h) for h in range(1,9))*np.exp(-t/.05);o+=b*.5
    for u,g in ((0,1.),(.16,.5),(.24,.7),(.34,.6)):put(o,sweep(.2,140,60,.015)*env(.2,.001,.022)+bp(nz(.2),150,1100)*env(.2,.001,.008),u,g*.55)
    k=int(SR*2.);h=R.standard_normal(k)*np.exp(-np.arange(k)/SR/.6);h=bp(h,50,500);h/=np.sqrt((h*h).sum());N=1<<18;o+=np.fft.irfft(np.fft.rfft(o,N)*np.fft.rfft(h,N),N)[:len(o)]*.35
    return sat(o/np.abs(o).max()*np.clip((d-t)/.9,0,1),1.5)
# ---- たき火：ごうごうという低い息、まきのはぜる「パチッ」。10 秒で一回り
def hiL():
    d=10.;n=int(SR*d);o=cn(d,lambda f:pk(f,82,.5)*1.2+pk(f,190,.6)*.9+pk(f,470,.6)*.34+pk(f,1100,.5)*.08)*camp(d,.7,7,.42)*.25
    def pachi(c,q):x=bp(nz(q+.05),c*.62,c*1.5)*env(q+.05,.0006,q*.24)+np.sin(2*pi*c*.5*T(q+.05))*env(q+.05,.0005,q*.16)*.8;return x/np.abs(x).max()
    for _ in range(150):wrap(o,pachi(np.exp(R.uniform(np.log(420),np.log(1700))),R.uniform(.008,.026)),R.uniform(0,d),.035+.30*R.uniform(0,1)**3.2)
    for _ in range(9):                            # ときどき、続けてはぜる
        a=R.uniform(0,d)
        for j in range(R.integers(3,8)):wrap(o,pachi(np.exp(R.uniform(np.log(380),np.log(1250))),R.uniform(.012,.040)),a+j*R.uniform(.02,.11),R.uniform(.18,.62))
        wrap(o,bp(nz(.35),90,420)*env(.35,.004,.07),a,.35)
    return sat(o/np.abs(o).max()*1.2,1.4)
# ---- 壁のうなり：低い音が、いくつも重なって、ゆっくりふくらむ。中を、重い水のような物が流れる。12 秒で一回り
def kabeL():
    d=12.;t=T(d);n=int(SR*d);o=np.zeros(n)
    for f,g,v in ((41.,1.,1),(61.5,.8,2),(82.,.75,1),(123.,.42,3),(164.,.26,2),(246.,.13,3)):
        for q in (-1,0,1):o+=ctone(d,f+q*v/d,ph=R.uniform(0,6.28))*g*(.55 if q else 1.)
    o*=.17*(1+.35*np.sin(2*pi*2/d*t)+.2*np.sin(2*pi*5/d*t+1))
    o+=cn(d,lambda f:pk(f,120,.5)+pk(f,290,.5)*.55+pk(f,620,.4)*.14)*np.clip(camp(d,.2,1.6,.75),0,None)*.16
    for _ in range(34):                           # 泡のような、低い「ゴボ」
        c=R.uniform(70,170);q=R.uniform(.10,.24);x=np.sin(2*pi*np.cumsum(c*(1+.5*T(q)/q))/SR)*np.sin(pi*T(q)/q)**2;wrap(o,x+bp(x,150,600)*.3,R.uniform(0,d),R.uniform(.05,.22))
    return sat(o/np.abs(o).max(),1.3)
# ---- 灯りのもどった街：窓から、とぎれとぎれに聞こえる話し声。近い声でも、言葉は半分しか分からない。20 秒で一回り
MA=['ついた。灯りが、ついた。','明るいねえ。','お湯、わかそうか。','きれいだね。','おじいちゃん、見て。','まだ、起きてるの。','ごはん、できたよ。','写真、見せて。','お風呂、入れるって。','大丈夫。ここにいるから。','先に、寝てていいよ。','明日も、つくといいね。','窓、開けてよ。','お母さん、こっち。','ラジオ、鳴るかな。','おやすみ。','本当に、街が見える。','夢みたいだね。']
def matiL():
    from snd31 import koe
    d=20.;n=int(SR*d);o=np.zeros(n)
    for i,x in enumerate(MA):
        m=i%4;v=koe(x,(122,214,186,264)[m]*R.uniform(.93,1.08),(.81,.98,1.04,1.16)[m],.17,R.uniform(.86,1.04));g=R.uniform(.35,1.);y=bp(bp(v,210,1150 if g>.7 else 820),180,1400);a=i*d/len(MA)+R.uniform(-.35,.35);wrap(o,y,a%d,g);wrap(o,bp(y,180,700),(a+R.uniform(.10,.22))%d,g*.35)
        if i%3==0:wrap(o,bp(v,180,560),(a+d*.41)%d,g*.45)
    for _ in range(7):                            # 戸や、なべの、遠い低い音
        x=ita(.3,(R.uniform(150,210),R.uniform(300,360),R.uniform(470,560)),.05,.75)+bp(nz(.3),120,700)*env(.3,.002,.02);wrap(o,x,R.uniform(0,d),R.uniform(.10,.22))
    o=hibiki(o/np.abs(o).max(),1.6,.42,180,900,.55);o+=cn(d,lambda f:pk(f,110,.5)+pk(f,300,.6)*.5+pk(f,650,.4)*.18)*camp(d,.2,2.,.4)*.022
    return sat(o/np.abs(o).max(),1.5)
MK=[('nu_oku',oku,.90,None,'48k'),('nu_hata',hata,.85,None,'48k'),('nu_kira',kira,.95,None,'48k'),('nu_hiL',hiL,.80,10.,'48k'),('nu_kabeL',kabeL,.85,12.,'40k'),('nu_matiL',matiL,.80,20.,'40k')]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L,br in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:m=min(3200,len(x)//4);x[:64]*=np.linspace(0,1,64);x[-m:]*=np.linspace(1,0,m)
        W[k]=x;b=enc(x,br);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()),'まん中の高さ %.0fHz'%(fq[np.searchsorted(np.cumsum(X),X.sum()*.5)]),'300Hz より上 %.0f%%'%(100*X[fq>300].sum()/X.sum()),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import wave
        for k,x in W.items():
            w=wave.open(sys.argv[2]+'/'+k+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()

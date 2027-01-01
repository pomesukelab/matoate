"""作戦 31「北へ行くな」の音を、計算だけで作る（録音は使っていない）：大ぜいの足音（くり返し）、車輪つきかばん（くり返し）、しゃがんだ人たちのささやき声（くり返し）、街の防災放送、走り出すバス。
     python3 snd31.py 出力/snd31.bin [確かめる絵.png]
   形は snd.py と同じ。読むのは part_m31.js。声は Open JTalk（Mei）を WORLD で作り直した物（voice.py の部品を使う）。軽い小石や金属のような音（2.5kHz より上だけの短い粒）は入れない"""
import sys,os;sys.dont_write_bytecode=True
for p in (os.path.dirname(os.path.abspath(__file__)),):
    if os.path.exists(p+'/snd.py'):sys.path.insert(0,p);break
import numpy as np,json,struct
from snd import SR,bp,nz,sat,env,T,sweep,put,lpv,cn,camp,loop,pk,valley,enc,pi
from scipy.signal import resample_poly
R=np.random.default_rng(31)
# ---- 声の部品
def koe(t,f=200.,fm=.95,s=.16,spd=.9,br=0.):     # 文 t を読む声。f 高さ、fm 声の太さ（小さいほど低い体）、br 息の多さ（1 でささやき声）
    import voice as V;x=V.mei(t);f0,sp,ap=V.ana(x,90,700);l,on=V.lf(f0);m=l[on].mean();sd=l[on].std();S=V.warp(sp,fm);F=np.exp(np.log(f)+(l-m)*(s/sd))*on;A=np.clip(ap+(1-ap)*br,0,1)
    if br>.95:F=F*0
    n=max(8,int(len(F)/spd));q=np.linspace(0,len(F)-1,n);o=on[np.round(q).astype(int)]&(br<=.95);F2=np.where(o,np.interp(q,np.arange(len(F)),np.where(F>0,F,f)),0.);S2=np.exp(V.res(np.log(S+1e-16),n));A2=np.clip(V.res(A,n),0,1)
    y=V.pw.synthesize(np.ascontiguousarray(F2),np.ascontiguousarray(S2),np.ascontiguousarray(A2),V.SR,V.HOP);y=resample_poly(y,SR//V.SR,1);e=np.sqrt(np.convolve(y*y,np.ones(3200)/3200,'same'));return y/(e.max()*2.2+1e-9)
def wrap(o,x,a,g=1.):i=(int(a*SR)+np.arange(len(x)))%len(o);np.add.at(o,i,x*g)
# ---- くり返しの音
def hitoL():                                   # 大ぜいの足音：60 人が、めいめいの歩幅で歩く。かかとの低い「トッ」と、つま先のすれる「サッ」。遠い人ほど、こもって小さい
    d=8.;n=int(SR*d);o=np.zeros(n);far=np.zeros(n);K=[]
    for i in range(18):
        c=np.exp(R.uniform(np.log(150),np.log(330)));h=sweep(.10,c*1.25,c*.62,.018)*env(.10,.002,.016)*.9+bp(nz(.10),c*1.1,c*4.6)*env(.10,.0012,.011)*R.uniform(.35,.8);s=bp(nz(.15),420,1900)*np.sin(pi*np.clip(T(.15)/.15,0,1))**1.6*R.uniform(.05,.2)
        x=np.zeros(int(SR*.30));put(x,h,0,1.);put(x,s,.075,1.);K.append(x/np.abs(x).max())
    for i in range(60):
        k=round(d/R.uniform(.485,.60));p=d/k;u=R.uniform(0,p);r=R.uniform(0,1);g=(1-r*.86)**1.7;a=R.integers(18);b=R.integers(18)
        for j in range(k):wrap(far if r>.45 else o,K[a if j&1 else b],u+j*p+R.normal(0,.012),g*R.uniform(.7,1.15))
    F=np.fft.rfft(far);f=np.fft.rfftfreq(n,1/SR);far=np.fft.irfft(F/(1+(f/620)**2),n)
    o=o+far*1.1+cn(d,lambda f:pk(f,240,.6)*1.1+pk(f,760,.45)*.45)*camp(d,.4,5.,.35)*.035   # 服とかばんのこすれる音
    return sat(o/np.abs(o).max()*1.25,1.3)
def garaL():                                   # 車輪つきかばん：固い車輪が、ざらざらの道をころがる「ゴロゴロ」。箱の中で低くひびく
    d=4.;n=int(SR*d);o=np.zeros(n)
    for a in np.sort(R.uniform(0,d,int(d*92))):
        c=np.exp(R.uniform(np.log(170),np.log(520)));x=(sweep(.07,c*1.1,c*.8,.02)+bp(nz(.07),c*.8,c*2.6)*.7)*env(.07,.001,.010);wrap(o,x,a,R.uniform(.1,1.)**2)
    w=cn(d,lambda f:pk(f,145,.22)+pk(f,265,.20)*.8+pk(f,430,.2)*.5+pk(f,900,.4)*.14);o=o/np.abs(o).max()*.8+w*.10
    return sat(o*camp(d,1.2,7.,.35),1.4)
SA=['大丈夫、大丈夫。','動くな、じっとしてろ。','下を向いて。見ないで。','手を、はなさないで。','声を出すな。','お母さん。','大丈夫だから、ここにいるから。','来ないで、来ないで。','しずかに。','立つな、まだ立つな。','もう少しだから。','おじいちゃん、こっち。','息をして。ゆっくり。','かばんは、置いていけ。']
def sasaL():                                   # しゃがんだ人たちのささやき：声をひそめて、となりの人をはげます。言葉は、とぎれとぎれに聞こえる
    d=9.;n=int(SR*d);o=np.zeros(n)
    for i,t in enumerate(SA):
        m=i%3;v=koe(t,(118,205,176)[m]*R.uniform(.92,1.1),(.80,.97,1.06)[m],.10,R.uniform(.78,1.0),1. if i%4 else .62);g=R.uniform(.25,1.)**1.2
        y=bp(v,230,3200) if g>.6 else bp(v,200,1500);wrap(o,y,i*d/len(SA)+R.uniform(-.2,.2),g);wrap(o,bp(y,200,1200),i*d/len(SA)+.09+R.uniform(0,.05),g*.22)
        if g<.5:wrap(o,y,(i*d/len(SA)+d*.47)%d,g*.8)
    o=o/np.abs(o).max()+cn(d,lambda f:pk(f,520,.5)+pk(f,1250,.4)*.4)*camp(d,.5,3.,.5)*.010
    return sat(o,1.5)
# ---- 防災放送：四つの音のチャイム、ゆっくり読む声。ラッパ形の拡声器で、いくつもの柱から少しずつおくれて届く
def chime(F):
    o=np.zeros(int(SR*(len(F)*.52+2.2)))
    for i,f in enumerate(F):
        q=2.1;t=T(q);put(o,(np.sin(2*pi*f*t)*np.exp(-t/.75)+.30*np.sin(2*pi*f*2.01*t)*np.exp(-t/.32)+.10*np.sin(2*pi*f*3.02*t)*np.exp(-t/.14))*np.minimum(1,t/.004),i*.52,.5)
    return o
def horn(x,tail=3.2):
    x=np.concatenate([x,np.zeros(int(SR*tail))]);y=bp(np.tanh(x*1.7),430,2500);o=np.zeros(len(y))
    for u,g,h in ((0,1.,2500),(.31,.62,1700),(.74,.46,1300),(1.22,.30,1000),(1.83,.17,800)):put(o,bp(y,380,h),u,g)
    k=int(SR*2.4);r=R.standard_normal(k)*np.exp(-np.arange(k)/SR/.62);r=bp(r,300,1400);r/=np.sqrt((r*r).sum());N=len(o)+k;w=np.fft.irfft(np.fft.rfft(o,N)*np.fft.rfft(r,N),N)[:len(o)];return o+w*.30
HO=['こちらは、防災ほしみだいです。','歩いて避難される方は、係りの者にしたがって、お進みください。','お戻りになれる日は、こちらからお知らせします。']
def hoso():
    o=np.zeros(int(SR*40));put(o,chime([440.,554.4,659.3,880.]),.05,.62);u=3.7
    for i,t in enumerate(HO):
        v=koe(t,196,.96,.15,.88);put(o,v,u,.95);hoso.at.append(round(u,2));u+=len(v)/SR+.45
    o=horn(o[:int(SR*(u+.2))]);return sat(o/np.abs(o).max(),1.2)
hoso.at=[]
def bashu():                                   # バスが走り出す：ディーゼルの回転が上がり、一度変速して、遠ざかる
    d=8.;t=T(d);o=np.zeros(int(SR*d));a=0.
    while a<d-.1:
        f=23+20*np.clip((a-.5)/2.1,0,1)-(15*np.clip((a-2.7)/.35,0,1)if a>2.7 else 0)+13*np.clip((a-3.2)/3.,0,1);x=sweep(.09,138,58,.016)*env(.09,.0015,.019)+bp(nz(.09),230,1050)*env(.09,.001,.008)*.24;put(o,x,a,R.uniform(.75,1.));a+=1/f
    o=o*np.clip(t/.35,0,1)*(1-np.clip((t-3.)/(d-3.),0,1)**1.3)+bp(nz(d),300,1100)*np.clip((t-.2)/1.5,0,1)*np.clip((d-t)/5.,0,1)*.07
    return sat(o/np.abs(o).max(),1.3)
MK=[('nu_hitoL',hitoL,.8,8.,'48k'),('nu_garaL',garaL,.7,4.,'40k'),('nu_sasaL',sasaL,.8,9.,'48k'),('nu_hoso',hoso,.85,None,'40k'),('nu_bashu',bashu,.8,None,'40k')]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L,br in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:x[:64]*=np.linspace(0,1,64);x[-3200:]*=np.linspace(1,0,3200)
        W[k]=x;b=enc(x,br);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()))
    print('放送の文の終わり（秒）',hoso.at);h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;fig,ax=plt.subplots(len(W),2,figsize=(15,1.9*len(W)))
        for a,(k,x) in zip(ax,W.items()):a[0].plot(np.arange(len(x[::16]))/(SR/16),x[::16],lw=.4);a[0].set_title(k);a[1].specgram(x,NFFT=1024,noverlap=760,Fs=SR,cmap='magma',vmin=-120,vmax=-30);a[1].set_ylim(0,4000)
        plt.tight_layout();plt.savefig(sys.argv[2],dpi=50)

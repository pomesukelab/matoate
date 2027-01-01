"""作戦 32「生け捕り」の音を、計算だけで作る（録音は使っていない）：まゆの中の寝息（くり返し）、助かった人の小さな声（くり返し）、疲れた人たちの足音（くり返し）、まゆを引きずる音（くり返し）、糸を巻く音（くり返し）、ナイフで糸を切る音（くり返し）、まゆが裂ける、幕が裂ける、せき。
     /tmp/vv/bin/python snd32.py 出力/snd32.bin [確かめる絵.png]
   形は snd.py と同じ。読むのは part_m32.js。小さな声は Open JTalk（Mei）を WORLD で作り直した物（snd31.py の koe）。軽い小石や金属のような音（2.5kHz より上だけの短い粒）は入れない。地底の音なので、みじかい岩のひびきを付ける"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,nz as _nz,sat,T,put,lpv,cn,camp,loop,pk,enc,pi,sweep,env
import snd31 as Z
from scipy.signal import butter,sosfilt
R=np.random.default_rng(32);nz=lambda d:R.standard_normal(int(SR*d));wrap=Z.wrap
def iwa(x,g=.35,tail=.9,lp=1500,wrapd=False):    # 岩のひびき：せまい洞くつの、こもった短い尾。くり返す音は、尾を頭へ回す
    k=int(SR*tail);h=R.standard_normal(k)*np.exp(-np.arange(k)/SR/(tail*.26))*np.minimum(1,np.arange(k)/SR/.012);h=bp(h,140,lp);h/=np.sqrt((h*h).sum());n=len(x)
    if wrapd:return x+np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h,n),n)*g
    N=n+k;return np.fft.irfft(np.fft.rfft(np.concatenate([x,np.zeros(k)]),N)*np.fft.rfft(h,N),N)[:N]*g+np.concatenate([x,np.zeros(k)])
def nori(n,f):f=np.broadcast_to(f,n);return np.cumsum(f)/SR
def mune(t,c,w):return np.exp(-((t-c)/w)**2)
# ---- まゆの中の寝息：ゆっくり吸って、吐く。いちばん近い一人がはっきり、あとの六人は小さい（同じ大きさで重ねると、ただの風の音になった）。布ごしなので、高い音は通らない。糸が、重みで、わずかにきしむ
def ikiL():
    d=12.;n=int(SR*d);o=np.zeros(n)
    for i in range(7):
        k=(3,4,3,2,4,3,3)[i];p=d/k;c=R.uniform(.82,1.2);g=(1.,.52,.34,.16,.13,.11,.09)[i];u=R.uniform(0,p)
        for j in range(k):
            a=p*R.uniform(.36,.40);b=p*R.uniform(.40,.46);q=T(a);x=bp(nz(a),480*c,1700*c)*np.sin(pi*np.clip(q/a,0,1)**.8)**1.8*.55
            q=T(b);y=(bp(nz(b),230*c,820*c)+bp(nz(b),900*c,1700*c)*.25)*np.minimum(1,q/.16)*np.exp(-q/(b*.27))*np.minimum(1,(b-q)/.1)
            s=u+j*p+R.normal(0,.05);wrap(o,x,s,g);wrap(o,y,s+a+.10,g*1.05)
    F=np.fft.rfft(o);f=np.fft.rfftfreq(n,1/SR);o=np.fft.irfft(F/(1+(f/1150)**4),n);o/=np.abs(o).max()
    for a,f0,m in ((1.7,58,.9),(5.2,46,1.1),(8.1,66,.7),(10.4,52,.9)):   # 糸のきしみ（ゆっくり引っかかって、はなれる）
        b=0.;x=np.zeros(int(SR*(m+.2)))
        while b<m:z=np.sin(pi*b/m)**1.2;put(x,(np.sin(2*pi*310*T(.03))+.5*np.sin(2*pi*690*T(.03)))*env(.03,.001,.007),b,z*R.uniform(.5,1));b+=1/(f0*(1-.45*b/m))*R.uniform(.9,1.12)
        wrap(o,bp(x,180,1100),a,.05)
    return sat(iwa(o,.12,.5,900,True),1.15)
# ---- 助かった人の小さな声：かすれた声で、ぽつり、ぽつり。岩にひびいて、遠い人ほど言葉が聞きとれない
KO=['ここは、どこですか。','…水を、ください。','地震は、もう、やみましたか。','うちの子は。…となりに、いたんです。','三日も、ですか。','…寒い。','動ける。…動けます。','足に、力が入らない。','まだ、夢を見てるみたいだ。','ゆっくり。…ゆっくりでいい。','ありがとう、ございます。','おかあさん。…ねえ、起きて。']
def koeL():
    d=17.;n=int(SR*d);o=np.zeros(n);L=len(KO)
    for i,t in enumerate(KO):
        m=(0,1,0,1,2,1,0,2,0,1,2,3)[i];v=Z.koe(t,(112,196,104,262)[m]*R.uniform(.95,1.06),(.79,.96,.77,1.13)[m],.11,R.uniform(.72,.84),R.uniform(.35,.55));v=bp(v,180,3000);g=R.uniform(.55,1.);h=R.random()
        if h<.5:v=bp(v,180,1400);g*=.7
        wrap(o,v,i*d/L+R.uniform(-.25,.25),g)
    o=iwa(o,.55,1.3,1300,True);return sat(o/np.abs(o).max(),1.4)
# ---- 疲れた人たちの足音：三日ぶりに歩く三十四人（手前の三人がはっきり）。歩幅が小さく、つま先を引きずる。岩と砂の上
def ayumiL():
    d=9.;n=int(SR*d);o=np.zeros(n);far=np.zeros(n);K=[];S=[]
    for i in range(16):
        c=np.exp(R.uniform(np.log(130),np.log(300)));h=sweep(.11,c*1.2,c*.6,.02)*env(.11,.003,.018)*.8+bp(nz(.11),c*1.2,c*4.2)*env(.11,.002,.013)*R.uniform(.35,.7);x=np.zeros(int(SR*.16));put(x,h,0);K.append(x/np.abs(x).max())
        q=R.uniform(.20,.34);e=np.sin(pi*np.clip(T(q)/q,0,1)**R.uniform(.55,.9))**1.5;gr=np.clip(bp(nz(q),60,240),0,None);gr/=gr.max();y=bp(nz(q),330,1750)*e*(.35+.65*gr);S.append(y/np.abs(y).max())   # 引きずる「ザーッ」
    for i in range(34):
        k=round(d/R.uniform(.62,.82));p=d/k;u=R.uniform(0,p);r=R.uniform(0,1);g=1. if i<3 else (1-r*.86)**2.2*.75;a=R.integers(16);b=R.integers(16);z=R.uniform(.12,.55);w=far if r>.42 and i>2 else o
        for j in range(k):s=u+j*p+R.normal(0,.018);wrap(w,K[a if j&1 else b],s,g*R.uniform(.65,1.1));wrap(w,S[(a+j)%16],s-.20+R.normal(0,.015),g*z*R.uniform(.6,1.1))
    F=np.fft.rfft(far);f=np.fft.rfftfreq(n,1/SR);far=np.fft.irfft(F/(1+(f/560)**2),n);o=o+far*1.1+cn(d,lambda f:pk(f,230,.6)*1.1+pk(f,720,.45)*.4)*camp(d,.3,4.,.35)*.03
    o=o/np.abs(o).max();return sat(iwa(o,.40,.9,1300,True)*1.2,1.3)
# ---- まゆを引きずる：重い布の束が、岩の上をずる、ずると進む。クモが引くたびに強くなる。糸の張る低い「ギ…」
def hikuL():
    d=5.;n=int(SR*d);t=T(d);o=np.zeros(n);k=9;a=np.zeros(n)
    for i in range(k):a+=mune((t-(i+.5)*d/k+d/2)%d-d/2,0,.125)*(.75+.5*R.random())
    a=.10+a;g=np.clip(cn(d,lambda f:(f>25)*(f<95)*1.),-.2,None);g=(g+.2)/2.2
    o+=cn(d,lambda f:pk(f,210,.55)*1.+pk(f,480,.5)*.75+pk(f,1050,.45)*.32)*a*(.35+.65*g)*.55
    for s in np.sort(R.uniform(0,d,int(d*70))):c=np.exp(R.uniform(np.log(110),np.log(420)));x=(sweep(.08,c*1.15,c*.75,.02)+bp(nz(.08),c,c*3)*.8)*env(.08,.002,.012);wrap(o,x,s,a[int(s*SR)%n]*R.uniform(.1,1.)**2.4*.8)
    for i in range(0,k,2):
        b=0.;x=np.zeros(int(SR*.5));f0=R.uniform(34,52)
        while b<.34:put(x,(np.sin(2*pi*190*T(.04))+.6*np.sin(2*pi*415*T(.04))+.25*np.sin(2*pi*880*T(.04)))*env(.04,.001,.010),b,np.sin(pi*b/.34)*R.uniform(.5,1));b+=1/(f0*(1+.5*b/.34))*R.uniform(.92,1.1)
        wrap(o,x,(i+.3)*d/k,.30)
    o/=np.abs(o).max();return sat(iwa(o,.28,.7,1100,True)*1.2,1.4)
# ---- 糸を巻く：後ろ脚で、糸をたぐっては巻く「シュッ、シュッ」と、ねばる「ミチ…」、足の先が地面をつく音
def makuL():
    d=3.6;n=int(SR*d);o=np.zeros(n);k=13
    for i in range(k):
        q=R.uniform(.17,.24);t=T(q);e=np.sin(pi*(t/q)**.7)**1.6;x=lpv(nz(q),420+1500*(t/q)**1.3);x=bp(x,260,2200)*e;wrap(o,x/np.abs(x).max(),i*d/k+R.normal(0,.012),.55*R.uniform(.6,1.)*(1 if i&1 else .7))
        if i%2==0:c=R.uniform(150,260);x=(sweep(.09,c*1.5,c*.8,.015)+bp(nz(.09),c*1.5,c*5)*.45)*env(.09,.0015,.012);wrap(o,x/np.abs(x).max(),i*d/k+.11,.34*R.uniform(.5,1))
    for i in range(5):
        b=0.;m=R.uniform(.12,.2);x=np.zeros(int(SR*.35))
        while b<m:put(x,bp(nz(.02),420,1500)*env(.02,.0008,.0035),b,R.uniform(.4,1));b+=R.uniform(.008,.020)
        wrap(o,x/np.abs(x).max(),(i+.55)*d/5,.20)
    o/=np.abs(o).max();return sat(iwa(o,.30,.6,1300,True),1.3)
# ---- ナイフで糸の束を切る：のこぎりのように、行って、もどる。せんいが、まとめて切れる「ブツ」
def kiriL():
    d=3.;n=int(SR*d);o=np.zeros(n);k=8
    for i in range(k):
        q=R.uniform(.24,.29);t=T(q);e=np.sin(pi*np.clip(t/q,0,1)**.8)**1.1;x=np.zeros(len(t)+1600);b=0.
        while b<q:c=np.exp(R.uniform(np.log(430),np.log(1250)));put(x,bp(nz(.016),c*.6,c*1.7)*env(.016,.0008,.0032),b,R.uniform(.35,1)*e[min(len(e)-1,int(b*SR))]);b+=1/(95+70*np.sin(pi*b/q))*R.uniform(.7,1.3)
        x[:len(t)]+=bp(nz(q),300,(1250,1700)[i&1])*e*.20;wrap(o,x/np.abs(x).max(),i*d/k+R.normal(0,.01),(.62,.5)[i&1])
        for _ in range(R.integers(1,4)):c=R.uniform(230,480);y=(sweep(.05,c*1.7,c,.008)+bp(nz(.05),c*1.5,c*4)*.8)*env(.05,.0007,.008);wrap(o,y/np.abs(y).max(),i*d/k+q*R.uniform(.45,1.05),R.uniform(.25,.7))
    o/=np.abs(o).max();return sat(o,1.25)
# ---- まゆが裂ける：せんいが、はじめはぽつぽつ、しだいに速く切れて、ひと息に裂ける。中の人の重みが、ふっと抜ける
def sake(q,f0,f1,lo,hi):
    x=np.zeros(int(SR*(q+.1)));b=0.
    while b<q:z=b/q;c=np.exp(R.uniform(np.log(lo),np.log(hi)))*(1+.25*z);put(x,bp(nz(.022),c*.6,c*1.8)*env(.022,.0007,.0045),b,(.25+.75*z**1.3)*R.uniform(.4,1.)*(1-np.clip((z-.90)/.1,0,1)));b+=1/(f0+(f1-f0)*z**1.6)*R.uniform(.6,1.4)
    t=T(q);z=t/q;x[:len(t)]+=bp(nz(q),lo*.8,hi*1.5)*z**2*np.clip((1-z)/.08,0,1)*.9;return x/np.abs(x).max()
def kiru():
    o=np.zeros(int(SR*1.5));put(o,sake(.62,38,260,420,1300),0,.9);put(o,bp(nz(.3),180,900)*env(.3,.012,.07),.60,.5/3.)
    put(o,sweep(.30,105,54,.05)*env(.30,.008,.07),.70,.62);put(o,bp(nz(.5),150,850)*np.sin(pi*np.clip(T(.5)/.5,0,1)**.5)**1.5,.66,.10);o=iwa(o,.35,.9,1200);return sat(o/np.abs(o).max(),1.3)
# ---- 幕が裂ける：厚い糸の幕が、上から下まで裂けて、左右へ、どさりと落ちる。奥から、冷えた空気が流れてくる
def maku():
    o=np.zeros(int(SR*4.6));put(o,sake(1.15,26,210,300,950),0,.95);put(o,sake(.8,40,190,420,1200),.38,.45)
    for a,g,c in ((1.10,1.,78),(1.34,.72,70)):put(o,sweep(.6,c*1.9,c*.62,.07)*env(.6,.012,.13),a,g*.95);x=bp(nz(.9),110,760)*np.minimum(1,T(.9)/.05)*np.exp(-T(.9)/.20);put(o,x/np.abs(x).max(),a-.03,g*.62)
    d=3.2;t=T(d);w=bp(lpv(nz(d),210+260*np.sin(pi*t/d)**2),70,900)*np.sin(pi*np.clip(t/d,0,1)**.6)**1.7;put(o,w/np.abs(w).max(),1.15,.34);o=iwa(o/np.abs(o).max(),.50,1.6,900);return sat(o/np.abs(o).max(),1.35)
# ---- せき：閉じたのどが、はじける → 息が抜ける → 声が少しまじる
def seki(f0,c,br,d=.46,seed=0):
    r=np.random.default_rng(320+seed);n=int(SR*d);t=np.arange(n)/SR;z=r.standard_normal(n);F=lambda f,w:bp(z,f*c*(1-w),f*c*(1+w));a1=np.minimum(1,t/.003)*np.exp(-t/.030);a2=np.minimum(1,np.clip(t-.02,0,9)/.03)*np.exp(-np.clip(t-.05,0,9)/.075);a3=np.exp(-((t-.235)/.055)**2)
    x=(F(520,.35)*1.+F(1150,.28)*.85+F(2250,.22)*.35)*(a1*1.25+a2*.55*br);f=f0*(1.18-.75*np.clip(t,0,.5));ph=2*pi*np.cumsum(f*(1+.03*bp(r.standard_normal(n),None,40)))/SR;v=np.zeros(n)
    for h in range(1,22):F0=f0*h;v+=np.sin(ph*h)*(np.exp(-((F0-560*c)/190)**2)+.55*np.exp(-((F0-1150*c)/240)**2)+.14*np.exp(-((F0-2300*c)/380)**2)+.05)
    v=v/np.abs(v).max()*(a1*.9+a2*.30+a3*.34)*(1+.35*np.sin(ph*.5));x=x/np.abs(x).max()+v*.8;x[-800:]*=np.linspace(1,0,800);return x/np.abs(x).max()
def sekiA():o=np.zeros(int(SR*.95));put(o,seki(128,.92,1.,.46,1),0,1.);put(o,seki(118,.90,1.2,.40,2),.36,.55);o=iwa(o,.40,.9,1400);return sat(o/np.abs(o).max(),1.25)
def sekiB():o=np.zeros(int(SR*.8));put(o,seki(216,1.10,1.25,.38,3),0,1.);o=iwa(o,.40,.9,1600);return sat(o/np.abs(o).max(),1.2)
MK=[('nu_ikiL',ikiL,.7,12.,'40k'),('nu_koeL',koeL,.7,17.,'40k'),('nu_ayumiL',ayumiL,.8,9.,'48k'),('nu_hikuL',hikuL,.8,5.,'48k'),('nu_makuL',makuL,.75,3.6,'48k'),('nu_kiriL',kiriL,.75,3.,'48k'),('nu_kiru',kiru,.85,None,'48k'),('nu_maku',maku,.9,None,'48k'),('nu_seki',sekiA,.8,None,'48k'),('nu_seki2',sekiB,.75,None,'48k')]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L,br in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:assert abs(len(x)/SR-L)<.01,(k,len(x)/SR);x=loop(x)
        else:x[:48]*=np.linspace(0,1,48);x[-2400:]*=np.linspace(1,0,2400)
        W[k]=x;b=enc(x,br);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.3f'%np.sqrt((x*x).mean()),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()),'重心 %dHz'%((X*fq).sum()/X.sum()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../snd'));import kiku;from scipy.signal import resample_poly;kiku.sheet([(k,resample_poly(x,441,320)) for k,x in W.items()],sys.argv[2])

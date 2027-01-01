"""作戦 30「避難路」の音を、計算だけで作る（録音は使っていない）：ぬれた道を流れる車の列（くり返し）、すぐ横を通りすぎる車、クラクション、橋脚をかじる音（くり返し）、
   コンクリートが割れる音、高架がきしむ音、ぬれた道ですべるトラック、トラックを押す音（くり返し）、荷台の中のピアノ、発炎筒（くり返し）、バスのエンジン（くり返し）。
     python3 snd30.py 出力/snd30.bin [確かめる絵.png]
   形は snd.py と同じ。読むのは part_m30.js。軽い小石や金属のような音（2.5kHz より上だけの短い粒）は入れない"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,nz,sat,env,T,sweep,put,lpv,cn,camp,loop,pk,valley,enc,pi
R=np.random.default_rng(30)
def kurumaL():                                 # 車の列：タイヤが水をはねる「シャー」が、大きくなったり小さくなったり。下に、何台ものエンジンの低い音
    d=8.;w=cn(d,lambda f:pk(f,1050,.62)+pk(f,2100,.45)*.42+pk(f,420,.5)*.5)*camp(d,.12,1.01,.38)*(1+.10*cn(d,lambda f:(f>6)*(f<22)*1.))
    e=cn(d,lambda f:pk(f,74,.30)*1.2+pk(f,118,.25)*.7+pk(f,190,.35)*.35)*camp(d,.15,1.1,.3)
    return sat(w*.20+e*.17,1.2)
def toori():                                   # 通りすぎる車：近づくと高く、離れると低い。水しぶきの尾が残る
    d=2.4;t=T(d);c=.92;u=(t-c);a=1/(1+(u/.20)**2)**.75;a2=np.where(u>0,np.exp(-u/.55),0)*.5;dp=1-.055*np.tanh(u/.16)
    w=lpv(nz(d),1500+900*a)*2.;w=w-lpv(w,260+0*t)*.6;h=bp(nz(d),900,3000)
    f=np.cumsum(88*dp)/SR*2*pi;e=(np.sin(f)+.6*np.sin(2*f+.4)+.35*np.sin(3*f+1.)+.2*np.sin(4.5*f))*.28
    o=w*a*.8+h*(a**1.5*.22+a2*.20)+e*a**.8
    return sat(o/np.abs(o).max(),1.25)
def klaxon():                                  # クラクション：二つの高さの音。少しこもる
    d=.95;t=T(.62);x=sum(np.sign(np.sin(2*pi*f*t+p))*g for f,p,g in ((392,0,.5),(494,1.,.5)));x=bp(x,250,2300)*np.clip(t/.012,0,1)*np.clip((.62-t)/.05,0,1)
    o=np.zeros(int(SR*d));put(o,x,0,1.);put(o,bp(x,200,1100),.085,.20);put(o,bp(x,200,800),.19,.12)
    return o
def grind(q,c):                                # ひとかじり：歯がコンクリートをけずる「ガリッ」。目のあらい、低めの雑音
    x=bp(nz(q+.06),c*.55,c*2.3);m=.35+np.clip(np.sin(2*pi*np.cumsum(R.uniform(34,58)*(1+.3*np.sin(2*pi*3*T(q+.06))))/SR),0,1)**2;e=np.minimum(1,T(q+.06)/.012)*np.exp(-np.clip(T(q+.06)-q*.55,0,9)/(q*.16));x=x*m*e
    return x/np.abs(x).max()
def kajiL():                                   # 橋脚をかじる音：何匹もが、別々の間でかじる。下に、柱に伝わる低い響き
    d=6.;n=int(SR*d);o=np.zeros(n);fo=[grind(R.uniform(.16,.34),np.exp(R.uniform(np.log(300),np.log(820)))) for _ in range(22)]
    for a in np.sort(R.uniform(0,d,46)):
        x=fo[R.integers(22)]*R.uniform(.25,1.)**1.4;i=(int(a*SR)+np.arange(len(x)))%n;o[i]+=x
        b=sweep(.22,R.uniform(95,150),62,.03)*env(.22,.003,.05)*R.uniform(.15,.5);i=(int(a*SR)+np.arange(len(b)))%n;o[i]+=b
    r=cn(d,lambda f:pk(f,92,.4)+pk(f,230,.5)*.5)*camp(d,.5,4,.4)
    return sat(o/np.abs(o).max()*.95+r*.07,1.5)
def hibi():                                    # 割れる：低い「ドッ」と、柱の中を走る、にぶい割れ目の音。かけらが少し落ちる
    d=2.;o=np.zeros(int(SR*d));put(o,sweep(.8,104,38,.05)*env(.8,.0015,.16),0,1.25);put(o,bp(nz(.5),110,900)*env(.5,.0008,.055),0,1.1)
    for u,c,g in ((.07,520,.55),(.13,410,.6),(.21,640,.40),(.30,350,.5),(.44,480,.28)):put(o,bp(nz(.16),c*.6,c*1.9)*env(.16,.0008,.022),u+R.uniform(-.012,.012),g)
    for _ in range(26):
        u=.18+R.exponential(.32);c=np.exp(R.uniform(np.log(150),np.log(560)))
        if u<d-.2:put(o,(bp(nz(.16),c*.7,c*2.2)*env(.16,.001,.02)+sweep(.16,c*.9,c*.5,.02)*env(.16,.001,.03)*.7),u,R.uniform(.06,.28))
    return valley(sat(o/np.abs(o).max(),1.6),d,.22,1.3,700)
def kishimi():                                 # きしむ：落ちる前の高架。鉄とコンクリートが、長くうなる
    d=5.;t=T(d);o=np.zeros(int(SR*d))
    for u,f0,f1,q,g in ((0,62,48,2.6,1.),(.9,88,70,2.2,.7),(2.1,55,40,2.8,1.),(3.1,104,66,1.7,.8)):
        x=T(q);f=f0+(f1-f0)*x/q+2.4*np.sin(2*pi*2.3*x);p=2*pi*np.cumsum(f)/SR;w=sum(np.sin(k*p+k*k)*a for k,a in ((1,1.),(2,.7),(3,.55),(5,.35),(7,.18)));w*=np.sin(pi*np.clip(x/q,0,1))**.8*(1+.5*np.sin(2*pi*np.cumsum(13+5*np.sin(2*pi*.7*x))/SR));put(o,w,u,g*.5)
    o+=cn(d,lambda f:pk(f,58,.45)*1.3+pk(f,150,.5)*.5)*np.clip(t/.5,0,1)*np.clip((d-t)/.7,0,1)*.22
    return sat(o/np.abs(o).max(),1.5)
def suberu():                                  # すべる：ぬれた道で車輪がすべる音。だんだん低くなって、にぶくぶつかって止まる
    d=3.;t=T(d);a=np.clip(t/.10,0,1)*np.clip((1.75-t)/.22,0,1);w=bp(nz(d),420,2100)*a*.5;f=640-210*np.clip(t/1.7,0,1)+14*np.cumsum(R.standard_normal(len(t)))/np.sqrt(SR)
    p=2*pi*np.cumsum(f)/SR;s=(np.sin(p)+.5*np.sin(2*p+.6)+.25*np.sin(3*p))*a*(.55+.45*np.sin(2*pi*19*t)**2)*.20;o=w+bp(s+nz(d)*a*.10,300,1900)
    put(o,sweep(.7,128,40,.05)*env(.7,.002,.14),1.72,1.5);put(o,bp(nz(.5),90,900)*env(.5,.0015,.08),1.72,.95);put(o,sweep(.4,210,120,.04)*env(.4,.002,.06),1.80,.5);put(o,sweep(.5,96,46,.05)*env(.5,.003,.11),2.05,.5)
    return sat(o/np.abs(o).max(),1.4)
def osuL():                                    # 押す：ブレーキのかかった車輪が、少しずつずれる。低いうなりと、ゴムのこすれ
    d=4.;n=int(SR*d);o=cn(d,lambda f:pk(f,70,.45)+pk(f,160,.45)*.7+pk(f,420,.5)*.28)*camp(d,1.2,5.,.75)*.45
    for a in np.sort(R.uniform(0,d,17)):
        q=R.uniform(.14,.30);f=R.uniform(120,210);x=(sweep(q,f*1.25,f*.9,.06)+bp(nz(q),f*2,f*7)*.5)*np.sin(pi*np.clip(T(q)/q,0,1));i=(int(a*SR)+np.arange(len(x)))%n;o[i]+=x*R.uniform(.25,.7)
    return sat(o,1.4)
def piano():                                   # 荷台の箱の中のピアノ：ゆれて、低い弦がいくつか鳴る。箱ごしなので、こもって聞こえる
    d=4.6;o=np.zeros(int(SR*d));put(o,sweep(.4,110,48,.04)*env(.4,.002,.09),0,.9);put(o,bp(nz(.3),80,500)*env(.3,.002,.05),0,.5)
    for u,f,g in ((.02,65.4,1.),(.03,98.,.8),(.05,155.6,.62),(.06,207.7,.5),(.10,246.9,.38),(.52,130.8,.34),(.55,174.6,.26)):
        q=d-u-.01;t=T(q);b=1+4e-4;x=np.zeros(len(t))
        for k in range(1,9):
            fk=f*k*np.sqrt(1+4e-4*k*k)
            for de in (-.35,.0,.42):x+=np.sin(2*pi*(fk+de*.5*k**.5)*t+R.uniform(0,6.28))*np.exp(-t*(.75+.42*k))*k**-1.15/3
        put(o,x*np.minimum(1,t/.004),u,g*.5)
    return bp(sat(o/np.abs(o).max(),1.2),45,950)
def hatsuL():                                  # 発炎筒：火薬が燃え続ける「シュー」
    d=4.;o=cn(d,lambda f:pk(f,1350,.55)+pk(f,620,.5)*.5)*camp(d,3,14,.32)*.5+cn(d,lambda f:pk(f,210,.5))*camp(d,1,6,.4)*.25
    return sat(o,1.2)
def busL():                                    # バスのエンジン：ゆっくり回るディーゼル。爆発の粒と、車体のふるえ
    d=4.;f0=round(23.5*d)/d;t=T(d);n=int(SR*d);o=np.zeros(n);k=int(f0*d)
    for i in range(k):
        a=i/f0;q=.09;x=sweep(q,128*(1+.05*(i%4)),58,.016)*env(q,.0015,.020)*(1.,.72,.9,.66)[i%4]+bp(nz(q),240,1100)*env(q,.001,.008)*.22;j=(int(a*SR)+np.arange(len(x)))%n;o[j]+=x
    o+=sum(np.sin(2*pi*round(f0*m*d)/d*t+p)*g for m,p,g in ((1,.2,.30),(2,1.,.42),(3,2.,.16),(4,.5,.20),(6,1.3,.08)))+cn(d,lambda f:pk(f,85,.35)+pk(f,330,.5)*.3)*.12
    return sat(o/np.abs(o).max(),1.3)
MK=[('nu_kurumaL',kurumaL,.8,8.),('nu_toori',toori,.85,None),('nu_klaxon',klaxon,.6,None),('nu_kajiL',kajiL,.9,6.),('nu_hibi',hibi,.95,None),('nu_kishimi',kishimi,.85,None),('nu_suberu',suberu,.9,None),('nu_osuL',osuL,.8,4.),('nu_piano',piano,.85,None),('nu_hatsuL',hatsuL,.6,4.),('nu_busL',busL,.8,4.)]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:x[:64]*=np.linspace(0,1,64);x[-1600:]*=np.linspace(1,0,1600)
        W[k]=x;b=enc(x);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;fig,ax=plt.subplots(len(W),2,figsize=(15,1.9*len(W)))
        for a,(k,x) in zip(ax,W.items()):a[0].plot(np.arange(len(x[::16]))/(SR/16),x[::16],lw=.4);a[0].set_title(k);a[1].specgram(x,NFFT=1024,noverlap=760,Fs=SR,cmap='magma',vmin=-120,vmax=-30);a[1].set_ylim(0,4000)
        plt.tight_layout();plt.savefig(sys.argv[2],dpi=50)

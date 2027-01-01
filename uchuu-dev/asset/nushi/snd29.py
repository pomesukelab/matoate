"""作戦 29「灯りの下」の音を、計算だけで作る（録音は使っていない）：集まった虫のざわめき（くり返し）、山の主が息を吸う音、地面ごとかみつく音、のみこむ音、測定器の合図。
     python3 snd29.py 出力/snd29.bin [確かめる絵.png]
   形は snd.py と同じ。読むのは part_m29.js。軽い小石や金属のような音（2.5kHz より上だけの短い粒）は入れない"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,nz,sat,env,T,sweep,put,lpv,cn,camp,loop,pk,valley,enc,pi
R=np.random.default_rng(29)
def zawaL():                                   # ざわめき：何十匹もの脚が草をふみ、体がこすれ合う。大きくなったり、しずまったり
    d=6.;n=int(SR*d);o=np.zeros(n);fo=[]
    for _ in range(36):
        q=R.uniform(.035,.09);c=np.exp(R.uniform(np.log(260),np.log(1150)));x=bp(nz(q+.05),c*.8,c*2.4)*env(q+.05,.003,q*.40);fo.append(x/np.abs(x).max())
    k=int(d*95);t=np.sort(R.uniform(0,d,k));m=np.clip(camp(d,.5,2.2,.7),.12,2.)
    for a in t:
        j=int(a*SR);x=fo[R.integers(36)]*R.uniform(.12,.9)**1.8*m[min(j,n-1)];i=(j+np.arange(len(x)))%n;o[i]+=x
    r=cn(d,lambda f:pk(f,120,.6)*.8+pk(f,420,.6)*.6+pk(f,900,.5)*.35)*camp(d,.4,3.,.35)
    return sat(o/np.abs(o).max()*.9+r*.22,1.4)
def suu():                                     # 息を吸う：森じゅうの空気が、大きな口へ流れこむ。だんだん高く、強くなって、ふっと止まる
    d=1.75;t=T(d);u=t/d;a=np.clip(u/.75,0,1)**1.7*np.clip((1-u)/.06,0,1);x=lpv(nz(d),120+900*u**1.6)*2.2*a+bp(nz(d),60,260)*a*.8+np.sin(2*pi*np.cumsum(27+16*u)/SR)*a*.5
    return sat(x/np.abs(x).max(),1.3)
def gabu():                                    # かみつく：地面ごと。大きな岩が落ちるような低い一撃、上あごと下あごが合わさる鈍い音、くずれる土
    d=3.4;o=np.zeros(int(SR*d))
    put(o,sweep(1.5,92,24,.10)*env(1.5,.004,.42),.0,1.5);put(o,bp(nz(.6),40,320)*env(.6,.003,.13),.0,1.2)
    for u,c,g in ((.115,210,.9),(.150,155,1.),(.205,120,.55)):put(o,sweep(.4,c*1.7,c*.6,.03)*env(.4,.0015,.075)+bp(nz(.4),c,c*5)*env(.4,.0015,.05)*.9,u,g)
    for _ in range(70):
        u=.18+R.exponential(.55);c=np.exp(R.uniform(np.log(70),np.log(420)));q=.22
        if u<d-.4:put(o,(sweep(q,c*1.5,c*.7,.02)*env(q,.002,.045)+bp(nz(q),c,c*4)*env(q,.002,.03)*.8),u,R.uniform(.08,.42)*np.exp(-u/1.3))
    r=cn(d,lambda f:pk(f,70,.7)*1.4+pk(f,240,.7)*.8+pk(f,700,.5)*.25);t=T(d)[:len(o)];o+=r[:len(o)]*np.clip(t/.1,0,1)*np.exp(-t/.75)*.30
    return valley(sat(o/np.abs(o).max(),1.6),d,.30,2.4,600)
def goku():                                    # のみこむ：のどを落ちていく、低くて大きな一息
    d=1.9;o=np.zeros(int(SR*d))
    for i,(u,f0) in enumerate(((.05,84),(.42,70),(.85,58))):put(o,sweep(.6,f0*2.,f0*.70,.08)*env(.6,.025,.15),u,1.05-.2*i);put(o,bp(nz(.5),55,380)*env(.5,.03,.10),u,.8)
    return valley(sat(o/np.abs(o).max(),1.3),d,.30,1.8,600)
def pi_():                                     # 測定器の合図：小さな電子音 2 つ
    d=.5;o=np.zeros(int(SR*d));t=T(.12)
    for u,f in ((0,980),(.17,1310)):put(o,np.sin(2*pi*f*t)*env(.12,.004,.05)*.6,u)
    return o
MK=[('nu_zawaL',zawaL,.85,6.),('nu_suu',suu,.85,None),('nu_gabu',gabu,.95,None),('nu_goku',goku,.85,None),('nu_pi',pi_,.5,None)]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:x[:64]*=np.linspace(0,1,64);x[-1600:]*=np.linspace(1,0,1600)
        W[k]=x;b=enc(x);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;fig,ax=plt.subplots(len(W),2,figsize=(15,2.4*len(W)))
        for a,(k,x) in zip(ax,W.items()):a[0].plot(np.arange(len(x[::16]))/(SR/16),x[::16],lw=.4);a[0].set_title(k);a[1].specgram(x,NFFT=1024,noverlap=760,Fs=SR,cmap='magma',vmin=-120,vmax=-30);a[1].set_ylim(0,4000)
        plt.tight_layout();plt.savefig(sys.argv[2],dpi=55)

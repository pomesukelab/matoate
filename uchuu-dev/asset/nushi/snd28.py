"""作戦 28「通り道」の音を、計算だけで作る（録音は使っていない）：虫の群れが走る地響き（くり返し）、山の主が水を飲む音、口から落ちる水。
     python3 snd28.py 出力/snd28.bin [確かめる絵.png]
   形は snd.py と同じ。読むのは part_m28.js。軽い小石や金属のような音（2.5kHz より上だけの短い粒）は入れない"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,nz,sat,env,T,sweep,put,lpv,cn,camp,loop,pk,valley,enc,pi
R=np.random.default_rng(28)
def tsuL():                                    # 地響き：何百本もの脚が、土と草をふむ。低いうなりの上に、近い足の重い粒が重なる
    d=7.;n=int(SR*d);o=np.zeros(n);fo=[]
    for _ in range(40):
        q=R.uniform(.05,.11);c=np.exp(R.uniform(np.log(70),np.log(260)));x=sweep(q+.06,c*1.7,c*.7,.018)*env(q+.06,.002,q*.42)+bp(nz(q+.06),c*1.2,c*5)*env(q+.06,.0015,q*.30)*.75;fo.append(x/np.abs(x).max())
    k=int(d*150);t=np.sort(R.uniform(0,d,k));m=np.clip(camp(d,.25,1.3,.55),.25,2.2)
    for a in t:
        j=int(a*SR);x=fo[R.integers(40)]*R.uniform(.15,1.)**2.1*m[min(j,n-1)];i=(j+np.arange(len(x)))%n;o[i]+=x
    r=cn(d,lambda f:pk(f,46,.45)*1.5+pk(f,95,.5)*1.1+pk(f,210,.6)*.35)*camp(d,.4,3.5,.30);g=cn(d,lambda f:pk(f,620,.55)+pk(f,1300,.5)*.35)*np.clip(camp(d,4,16,.8)-.75,0,None)*.5 # 草をかき分ける音
    return sat(o/np.abs(o).max()*1.1+r*.30+g*.085,1.7)
def nomu():                                    # 飲む：水を吸いこむうなりと、のどを落ちていく大きな一息。3 回
    d=9.6;o=np.zeros(int(SR*d))
    for t0 in (.2,3.4,6.6):
        q=2.3;t=T(q);a=np.sin(pi*np.clip(t/q,0,1))**1.2;w=lpv(nz(q),180+520*a)*2.4*a*(1+.45*np.sin(2*pi*(7+3*t)*t));put(o,w,t0,.75)
        for i,(u,f0) in enumerate(((1.75,92),(2.05,78),(2.42,66))):put(o,sweep(.5,f0*1.9,f0*.72,.07)*env(.5,.02,.13),t0+u,1.05-.18*i);put(o,bp(nz(.4),60,420)*env(.4,.03,.09),t0+u,.9)
    return valley(sat(o/np.abs(o).max(),1.4),d,.34,2.2,700)
def taki():                                    # 口から落ちる水：川の面をたたく、太い滝。だんだん細くなる
    d=6.4;t=T(d);a=np.clip(t/.35,0,1)*np.exp(-np.clip(t-1.1,0,9)/1.35);x=cn(d,lambda f:pk(f,260,.7)*1.2+pk(f,620,.7)*.9+pk(f,1500,.6)*.32)*a*(1+.22*np.interp(t,np.arange(0,d+.04,.04),R.standard_normal(int(d/.04)+2)[:len(np.arange(0,d+.04,.04))]))
    o=x*.55
    for _ in range(90):
        u=min(d-.3,.1+R.exponential(1.15));c=R.uniform(130,420);put(o,(sweep(.2,c*.7,c*1.5,.05)*env(.2,.004,.035)+bp(nz(.2),c,c*4)*env(.2,.002,.03)*.8),u,R.uniform(.15,.7)*np.exp(-u/2.6))
    return valley(sat(o/np.abs(o).max(),1.3),d,.26,1.8,1200)
MK=[('nu_tsuL',tsuL,.9,7.),('nu_nomu',nomu,.9,None),('nu_taki',taki,.85,None)]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:x[:64]*=np.linspace(0,1,64);x[-1600:]*=np.linspace(1,0,1600)
        W[k]=x;b=enc(x);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;fig,ax=plt.subplots(len(W),2,figsize=(15,2.8*len(W)))
        for a,(k,x) in zip(ax,W.items()):a[0].plot(np.arange(len(x[::16]))/(SR/16),x[::16],lw=.4);a[0].set_title(k);a[1].specgram(x,NFFT=2048,noverlap=1500,Fs=SR,cmap='magma',vmin=-120,vmax=-30);a[1].set_ylim(0,4000)
        plt.tight_layout();plt.savefig(sys.argv[2],dpi=55)

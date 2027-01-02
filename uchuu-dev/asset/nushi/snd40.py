"""作戦 40「百日目」の音を、計算だけで作る（録音は使っていない）：遠い砲の音、壁が割れる、アリが樹脂を塗る、穴のふちがくずれる、穴が閉じる、街じゅうの杭が鳴る、ほかの所の遠い戦い（くり返し）、壁が太る（くり返し）。
     /tmp/vv/bin/python snd40.py 出力/snd40.bin [WAV を出す場所]
   形は snd.py と同じ。読むのは part_m40.js。軽い小石や金属のような音（2.5kHz より上だけの短い粒、長く響く高い音）は入れない"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,sat,T,put,lpv,cn,ctone,camp,loop,pk,enc,pi,sweep,env
R=np.random.default_rng(40);nz=lambda d:R.standard_normal(int(SR*d))
def wrap(o,x,a,g=1.):i=(int(a*SR)+np.arange(len(x)))%len(o);np.add.at(o,i,x*g)
def nor(x):return x/np.abs(x).max()
def hibiki(x,tau,lo,hi,g,k=2.4):                # まわりから返る、にぶい響き（終わりのある音）
    n=int(SR*k);h=R.standard_normal(n)*np.exp(-np.arange(n)/SR/tau);h=bp(h,lo,hi);h/=np.sqrt((h*h).sum());N=1<<int(np.ceil(np.log2(len(x)+n)));return x+np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N)[:len(x)]*g
def katamari(w):                                # 重い塊が 1 つ落ちる。w は重さ（0〜1）
    f=150-80*w;d=.34+.3*w;return nor(sweep(d,f*1.5,f*.55,.03+.03*w)*env(d,.002,.05+.08*w)*1.2+bp(nz(d),70,760-340*w)*env(d,.002,.030+.05*w)*1.6+bp(nz(d),200,1300-500*w)*env(d,.0015,.014)*.9)
def bari(c,q):                                  # 厚い樹脂が裂ける、低い「バキッ」
    x=bp(nz(q+.06),c*.55,c*1.6)*env(q+.06,.0008,q*.3)+np.sin(2*pi*c*.5*T(q+.06))*env(q+.06,.0006,q*.22)*.9;return nor(x)
# ---- 遠い砲：低い「ドォン」と、街のむこうをころがっていく響き
def hou():
    d=4.4;o=np.zeros(int(SR*d));put(o,sweep(.9,98,37,.085)*env(.9,.012,.19)*1.25,.0,1.);put(o,bp(nz(1.5),34,270)*env(1.5,.016,.24),.0,2.2);put(o,lpv(nz(.7),170+950*np.exp(-T(.7)/.05))*env(.7,.004,.10),.0,1.3);put(o,bp(nz(1.1),230,760)*env(1.1,.010,.12),.0,1.5)
    for a,g,lo,hi in ((.33,.42,40,300),(.69,.36,36,245),(1.16,.27,34,205),(1.72,.19,32,175),(2.4,.12,30,150)):put(o,bp(nz(1.6),lo,hi)*env(1.6,.12,.36)+bp(nz(1.6),210,560)*env(1.6,.14,.30)*.55,a,g*2.)
    return sat(nor(o)*np.clip((d-T(d))/.8,0,1),1.5)
# ---- 壁が割れる：重い一打ち、厚い樹脂が裂けていく音、中を走っていた光のうなりがとぎれて消える、塊が次々に落ちる、外の風が吹きこむ
def wareru():
    d=7.6;t=T(d);o=np.zeros(len(t));put(o,sweep(1.8,104,25,.11)*env(1.8,.003,.44)*1.5+bp(nz(1.8),28,230)*env(1.8,.004,.36)*2.6+lpv(nz(1.8),220+2000*np.exp(-T(1.8)/.05))*env(1.8,.002,.17)*1.9+bp(nz(1.8),320,1300)*env(1.8,.002,.12)*1.3,0,1.)
    for _ in range(46):a=min(3.4,R.exponential(.42));put(o,bari(np.exp(R.uniform(np.log(170),np.log(900))),R.uniform(.03,.13)),.02+a,R.uniform(.35,1.25)*np.exp(-a/1.6))
    ph=2*pi*np.cumsum(76-22*np.clip(t/2.2,0,1))/SR;g=np.where(t<2.2,(cn(d,lambda f:(f>3)*(f<14)*1.)>np.linspace(-1.2,2.2,len(t))*1.).astype(float),0);g=np.convolve(g,np.ones(260)/260,'same');h=sum(np.sin(ph*k+R.uniform(0,6.28))*(.62**(k-1)) for k in range(1,9));o+=h*g*.5
    for i in range(22):a=.45+R.uniform(0,1)**1.5*3.9;put(o,katamari(R.uniform(.25,1)),a,R.uniform(.25,.85)*np.exp(-(a-.45)/3.2))
    w=np.sin(pi*np.clip((t-.9)/6.,0,1))**1.3;o+=lpv(nz(d),150+430*w*(1+.35*np.sin(2*pi*.55*t)))*w*1.5
    return sat(nor(hibiki(o,.75,40,520,.42,3.2)*np.clip((d-t)/1.1,0,1)),1.8)
# ---- 樹脂を塗る：ねばる物を押しつけて、引きはがす、低い「ヌチャ」
def nuru():
    d=1.25;o=np.zeros(int(SR*d))
    for a,q,f0,f1,g in ((.0,.30,150,330,1.),(.34,.24,300,170,.8),(.66,.38,140,380,.95)):
        t=T(q);c=f0+(f1-f0)*t/q;e=np.sin(pi*t/q)**1.5;x=np.sin(2*pi*np.cumsum(c)/SR)*e*.8+np.sin(2*pi*np.cumsum(c*2.1)/SR)*e*.35+bp(nz(q),180,1250)*e*np.clip(.3+.9*np.sin(2*pi*(19+9*t/q)*t)**2,0,1.2)*.9
        for _ in range(7):b=R.uniform(0,q*.85);y=sweep(.05,R.uniform(260,620),R.uniform(160,300),.012)*env(.05,.002,.012);k=int(b*SR);n=min(len(y),len(x)-k);x[k:k+n]+=y[:n]*R.uniform(.25,.7)
        put(o,x,a,g)
    put(o,bp(nz(.3),80,420)*env(.3,.004,.05)+sweep(.3,110,62,.03)*env(.3,.003,.06),.02,.9);return sat(nor(o),1.4)
# ---- ふちがくずれる：裂ける音と、重い塊がいくつか、ころがる低い音
def kuzu():
    d=2.9;o=np.zeros(int(SR*d))
    for _ in range(13):a=min(.9,R.exponential(.16));put(o,bari(np.exp(R.uniform(np.log(190),np.log(820))),R.uniform(.03,.10)),a,R.uniform(.3,.9)*np.exp(-a/.5))
    for i,a in enumerate((.10,.24,.33,.52,.66,.87,1.06,1.34,1.72)):put(o,katamari(R.uniform(.2,1.)),a+R.uniform(-.03,.03),(1.,.7,.85,.6,.7,.45,.5,.32,.2)[i])
    put(o,bp(nz(1.9),60,420)*np.sin(pi*np.clip(T(1.9)/1.9,0,1))**1.6,.15,.5);return sat(nor(hibiki(o,.35,60,600,.25)*np.clip((d-T(d))/.5,0,1)),1.5)
# ---- 穴が閉じる：きしみながら、両側がぴたりと合う「ズゥン」。壁のうなりが、いちどだけ大きくふくらんで、遠ざかる
def tojiru():
    d=8.;t=T(d);o=np.zeros(len(t));put(o,sweep(2.6,70,21,.16)*env(2.6,.004,.66)*1.7+bp(nz(2.6),24,150)*env(2.6,.006,.50)*2.6+bp(nz(2.6),90,620)*env(2.6,.003,.06)*1.7+bp(nz(2.6),240,950)*env(2.6,.003,.17)*1.4,0,1.)
    for _ in range(26):a=R.uniform(0,.9);put(o,bari(R.uniform(200,760),R.uniform(.05,.16)),a,R.uniform(.4,1.)*np.exp(-a/.4))
    a=np.clip((t-.25)/1.1,0,1)**1.6*np.exp(-np.clip(t-1.7,0,9)/1.7)
    for f,g in ((41.,1.),(61.6,.85),(82.3,.8),(123.4,.45),(164.9,.34),(247.,.30),(331.,.26),(494.,.16)):o+=np.sin(2*pi*f*t+.4*np.sin(2*pi*(.5+f/300)*t)+R.uniform(0,6.28))*g*a*.55*(1+.25*np.sin(2*pi*(1.1+f/190)*t))
    return sat(nor(hibiki(o,.95,34,380,.45,3.6)*np.clip((d-t)/1.3,0,1)),1.6)
# ---- 街じゅうの杭が、いっせいに鳴る：低い管のような音が、少しずつ高さをずらして重なる
def naru():
    d=9.5;t=T(d);o=np.zeros(len(t))
    for s,g,f in ((0.,1.,55.),(.55,.8,58.4),(1.1,.75,52.2),(1.9,.55,61.8)):
        a=np.clip((t-s)/.8,0,1)**1.7*np.exp(-np.clip(t-s-2.6,0,9)/1.75)
        for h,q in ((1,.85),(1.502,.6),(2.006,.72),(3.01,.52),(4.02,.44),(6.03,.34),(8.05,.22),(11.1,.10)):o+=np.sin(2*pi*f*h*t+.5*np.sin(2*pi*(.23+.11*h)*t+s)+R.uniform(0,6.28))*q*g*a*(1+.22*np.sin(2*pi*(2.2+h*.4)*t+s*3))
    o+=bp(nz(d),40,260)*np.clip(t/1.5,0,1)*np.exp(-np.clip(t-3.6,0,9)/1.6)*1.1;return sat(nor(hibiki(o,1.1,40,520,.35,3.4)*np.clip((d-t)/1.4,0,1)),1.5)
# ---- 遠い戦い：街のほかの所の、砲、爆発、小さな銃の音。24 秒で一回り
def senL():
    d=24.;n=int(SR*d);o=np.zeros(n)
    for _ in range(13):                           # 砲と爆発
        w=R.uniform(0,1);x=sweep(1.3,80-26*w,31,.10)*env(1.3,.02,.24)+bp(nz(1.3),30,230-60*w)*env(1.3,.03,.30)*1.7;a=R.uniform(0,d);g=R.uniform(.25,1.)**1.4;wrap(o,nor(x)+nor(bp(nz(1.3),220,620)*env(1.3,.02,.16))*.4,a,g)
        for q in (.45,.95,1.6):wrap(o,nor(bp(nz(1.2),32,170)*env(1.2,.14,.3)),a+q,g*.28)
    for _ in range(17):                           # 銃：一続きの、にぶい「タタタ」
        a=R.uniform(0,d);k=R.integers(3,12);f=R.uniform(7.5,11.5);c=R.uniform(420,880);g=R.uniform(.10,.34)
        for j in range(k):wrap(o,nor(bp(nz(.14),c*.5,c*1.7)*env(.14,.003,.022)+sweep(.14,c*.5,c*.25,.02)*env(.14,.003,.03)*.8),a+j/f+R.uniform(-.006,.006),g*R.uniform(.7,1.))
    o+=cn(d,lambda f:pk(f,58,.6)*1.2+pk(f,150,.6)*.5)*camp(d,.15,1.4,.5)*.06;return sat(nor(o),1.5)
# ---- 壁が太る：厚い物が、むりに伸びていく、低いきしみ。10 秒で一回り
def hutoL():
    d=10.;t=T(d);n=int(SR*d);o=np.zeros(n)
    for f,g in ((38.,1.),(57.2,.8),(76.1,.6),(114.3,.3)):o+=ctone(d,f,ph=R.uniform(0,6.28),vib=1.4,vf=.4)*g*.11
    o+=cn(d,lambda f:pk(f,160,.5)+pk(f,380,.5)*.9)*np.clip(camp(d,.3,1.8,.8),0,None)*.11
    for _ in range(26):                           # ギ、ギ、と間をおいて裂ける
        a=R.uniform(0,d);q=R.uniform(.35,1.1);m=int(SR*q);u=np.arange(m)/SR;r=R.uniform(13,26)*(1+.5*u/q);p=np.maximum(0,np.sin(2*pi*np.cumsum(r)/SR))**7;c=R.uniform(270,720);wrap(o,bp(R.standard_normal(m),c*.6,c*1.9)*p*np.sin(pi*u/q)**1.2,a,R.uniform(.25,.8))
    for _ in range(9):wrap(o,bari(R.uniform(220,640),R.uniform(.05,.13)),R.uniform(0,d),R.uniform(.25,.6))
    return sat(nor(o),1.4)
MK=[('nu_hou',hou,.90,None,'40k'),('nu_wareru',wareru,.95,None,'56k'),('nu_nuru',nuru,.85,None,'48k'),('nu_kuzu',kuzu,.90,None,'48k'),('nu_tojiru',tojiru,.95,None,'48k'),('nu_naru',naru,.92,None,'40k'),('nu_senL',senL,.85,24.,'32k'),('nu_hutoL',hutoL,.85,10.,'40k')]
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

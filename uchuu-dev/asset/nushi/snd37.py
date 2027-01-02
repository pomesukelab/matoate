"""作戦 37「門」の音を、計算だけで作る（録音は使っていない）：鉄の扉が動く（くり返し）、扉が閉まる、閉まった門を中からたたく音（くり返し）、発電機（くり返し）、照明弾の打ち上げ、弾の箱を置く。
     /tmp/vv/bin/python snd37.py 出力/snd37.bin [WAV を出す場所]
   形は snd.py と同じ。読むのは part_m37.js。軽い小石や金属のような音（2.5kHz より上だけの短い粒、長く響く高い音）は入れない"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,sat,T,put,lpv,cn,ctone,camp,loop,pk,enc,pi,sweep,env
R=np.random.default_rng(37);nz=lambda d:R.standard_normal(int(SR*d))
def wrap(o,x,a,g=1.):i=(int(a*SR)+np.arange(len(x)))%len(o);np.add.at(o,i,x*g)
def ita(d,F,tau,bright=1.):                     # 厚い鉄の板をたたいた響き：低い部分音がいくつか、すぐ消える。高い部分は、はじめだけ
    t=T(d);o=np.zeros(len(t))
    for k,f in enumerate(F):o+=np.sin(2*pi*f*t+R.uniform(0,6.28))*np.exp(-t/(tau/(1+.55*k)))*bright**k/(1+.5*k)
    return o*np.minimum(1,t/.0015)
# ---- 鉄の扉が動く：レールの上を、重い車輪が転がるうなり。つなぎ目の「ゴトン」、モーターの低い音。4 秒で一回り
def monL():
    d=4.;n=int(SR*d);t=T(d);o=cn(d,lambda f:pk(f,62,.5)*1.2+pk(f,140,.5)*.9+pk(f,330,.45)*.62+pk(f,760,.4)*.30+pk(f,1350,.35)*.10)*camp(d,2.5,11,.34)*.34
    for f,g in ((50.,.20),(100.,.26),(150.,.10),(200.,.12),(300.,.10),(401.,.05)):o+=np.sin(2*pi*round(f*d)/d*t+R.uniform(0,6.28))*g*(1+.18*np.sin(2*pi*1.5*t))
    for i in range(10):x=ita(.34,(R.uniform(92,108),188,296,431,655),.085,.8)*.9+bp(nz(.34),90,900)*env(.34,.002,.030)*.9;wrap(o,x,i*.4+R.uniform(-.02,.02),R.uniform(.35,.7))
    w=cn(d,lambda f:pk(f,520,.10)+pk(f,835,.08)*.7+pk(f,1180,.07)*.4)*camp(d,.8,5,.85);o+=w*.10   # 車輪のふちが、レールにこすれる音
    return sat(o,1.35)
# ---- 扉が閉まる：二枚の鉄が合わさる重い一打ち、コンクリートの柱へ抜ける低い音、かんぬきが落ちる「ガコン」
def mon():
    d=3.6;o=np.zeros(int(SR*d));put(o,sweep(1.4,78,30,.10)*env(1.4,.003,.30),0,1.5);put(o,bp(nz(1.),45,420)*env(1.,.003,.10),0,1.3);put(o,ita(2.2,(71,118,163,241,322,468,690,942),.55,.86),0,.85);put(o,bp(nz(.5),420,1700)*env(.5,.002,.045),0,2.4);put(o,bp(nz(1.1),300,1150)*env(1.1,.004,.17),.01,1.05);put(o,ita(1.6,(322,468,690,942,1240),.34,.92),0,.95)
    put(o,ita(1.2,(96,171,268,395,610),.18,.84)+bp(nz(1.2),90,1000)*env(1.2,.002,.03)*1.2,.16,.55)
    for a,g in ((1.02,.75),(1.13,1.)):put(o,ita(.9,(134,222,347,508,760,1120),.12,.86)+bp(nz(.9),110,1500)*env(.9,.0015,.022)*1.5+sweep(.9,120,62,.03)*env(.9,.002,.06)*1.1,a,g*.62)
    k=int(SR*1.9);h=R.standard_normal(k)*np.exp(-np.arange(k)/SR/.5);h=bp(h,45,620);h/=np.sqrt((h*h).sum());N=1<<18;o+=np.fft.irfft(np.fft.rfft(o,N)*np.fft.rfft(h,N),N)[:len(o)]*.30
    return sat(o*np.clip((d-T(d))/.8,0,1),1.5)
# ---- 閉まった門を、中からたたく音：いくつもの手が、ばらばらに、鉄の扉をたたく。板の低い響きと、こもった「ドンドン」。8 秒で一回り
def tataL():
    d=8.;n=int(SR*d);o=np.zeros(n)
    def te(g):return ita(.5,(R.uniform(84,96),R.uniform(148,166),R.uniform(228,262),372,548),.11,.74)*.7+ita(.5,(R.uniform(360,392),R.uniform(520,575),R.uniform(780,860)),.060,.8)*.75+sweep(.5,R.uniform(120,170),70,.02)*env(.5,.002,.045)*1.1+bp(nz(.5),110,R.uniform(600,1150))*env(.5,.0015,.020)*1.1+bp(nz(.5),380,1500)*env(.5,.0015,.016)*1.5
    for h in range(9):                               # 9 人。めいめいの間と強さで、2〜6 回ずつ続けてたたく
        far=R.uniform(.25,1.);a=R.uniform(0,d);p=R.uniform(.24,.42)
        for _ in range(R.integers(2,4)):
            for j in range(R.integers(2,7)):x=te(1);x=x if far>.5 else bp(x,50,820);wrap(o,x,a+j*p+R.normal(0,.018),far*R.uniform(.55,1.)*(1-.06*j))
            a+=R.uniform(2.1,3.4)
    k=int(SR*1.);h=R.standard_normal(k)*np.exp(-np.arange(k)/SR/.24);h=bp(h,60,700);h/=np.sqrt((h*h).sum());z=np.zeros(n);z[:k]=h;o+=np.fft.irfft(np.fft.rfft(o)*np.fft.rfft(z),n)*.28
    return sat(o/np.abs(o).max()*1.1,1.25)
# ---- 発電機：箱に入ったディーゼル。1 秒に 37.5 回の爆発と、箱のふるえ。4 秒で一回り
def hatuL():
    d=4.;n=int(SR*d);t=T(d);o=np.zeros(n);N=150;pu=sweep(.06,112,58,.012)*env(.06,.002,.014)*1.2+bp(nz(.06),120,900)*env(.06,.0015,.008)*.9+bp(nz(.06),330,1300)*env(.06,.001,.007)*1.5
    G=[1.,.86,.93]
    for i in range(N):wrap(o,pu,i*d/N+R.normal(0,.0006),G[i%3]*R.uniform(.92,1.06))
    for f,g in ((50.,.10),(100.,.16),(150.,.08),(300.,.08),(600.,.035)):o+=np.sin(2*pi*f*t+R.uniform(0,6.28))*g
    o+=cn(d,lambda f:pk(f,260,.5)+pk(f,640,.4)*.8+pk(f,1150,.35)*.3)*(.75+.25*np.sin(2*pi*37.5*t))*.24
    return sat(o/np.abs(o).max(),1.3)
# ---- 照明弾：「ポンッ」と打ち上がり、尾を引いて上がり、1.5 秒で開いて、燃えはじめる
def shomei():
    d=3.4;t=T(d);o=np.zeros(len(t));put(o,sweep(.5,210,66,.03)*env(.5,.002,.075),0,1.5);put(o,bp(nz(.4),130,1100)*env(.4,.002,.035),0,1.2);put(o,bp(nz(.4),360,1500)*env(.4,.0015,.030),0,1.6);put(o,bp(nz(.9),60,300)*env(.9,.01,.16),.01,.7)
    s=bp(nz(d),520,1900)*np.clip((t-.03)/.10,0,1)*np.exp(-np.clip(t-.25,0,9)/.55)*(1+.25*np.sin(2*pi*17*t));o+=s*.55
    put(o,bp(nz(.5),160,1300)*env(.5,.003,.05)+sweep(.5,170,74,.03)*env(.5,.003,.07)*1.1,1.5,.5)
    o+=bp(nz(d),360,1500)*camp(d,7,30,.7)*np.clip((t-1.52)/.18,0,1)*np.exp(-np.clip(t-1.9,0,9)/.75)*.17
    return sat(o*np.clip((d-t)/.5,0,1),1.35)
# ---- 弾の箱を置く：重い箱が鉄の床に着く「ドスッ」、中の弾倉がずれる「ガシャ」、止め金を外す
def hako():
    d=1.15;o=np.zeros(int(SR*d));put(o,sweep(.5,132,60,.03)*env(.5,.002,.07)*1.3+bp(nz(.5),90,780)*env(.5,.002,.030)*1.3+bp(nz(.5),340,1500)*env(.5,.002,.026)*1.7+ita(.5,(118,207,331,486,702),.09,.8)*.7,0,1.)
    for a,g in ((.055,.5),(.09,.7),(.13,.4)):put(o,bp(nz(.12),330,1800)*env(.12,.0015,.014)+ita(.12,(412,655,930,1310),.022,.85)*.5,a,g*.8)
    for a,g in ((.52,.6),(.60,.9)):put(o,bp(nz(.08),420,1900)*env(.08,.0012,.009)*1.3+np.sin(2*pi*610*T(.08))*env(.08,.001,.013)*.4,a,g*.8)
    return sat(o,1.2)
MK=[('nu_monL',monL,.85,4.,'40k'),('nu_mon',mon,.98,None,'48k'),('nu_tataL',tataL,.9,8.,'40k'),('nu_hatuL',hatuL,.75,4.,'40k'),('nu_shomei',shomei,.9,None,'40k'),('nu_hako',hako,.88,None,'40k')]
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

"""作戦 36「黒い杭」の音を、計算だけで作る（録音は使っていない）：遠くの爆発と、遠くで杭が倒れる音（数秒おくれて届く）、誘導の始まり、照準が合っている合図、ビルのきしみ、杭のうなり（くり返し）、屋上の風（くり返し）、バスのエンジンがかかる、バスの列（くり返し）。
     /tmp/vv/bin/python snd36.py 出力/snd36.bin [WAV を出す場所]
   形は snd.py と同じ。読むのは part_m36.js。軽い小石や金属のような音（2.5kHz より上だけの短い粒、長く響く高い音）は入れない"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,sat,T,put,lpv,cn,ctone,camp,loop,pk,enc,pi,sweep,env
from snd30 import busL
R=np.random.default_rng(36);nz=lambda d:R.standard_normal(int(SR*d))
def machi(x,d,g=.34,tail=2.2,lo=45,hi=520):     # 街のこだま：ビルの面から、少しずつおくれて返ってくる、にぶい反射と尾
    n=int(SR*d);o=np.zeros(n);m=min(n,len(x));o[:m]+=x[:m]
    for _ in range(9):put(o,bp(x,lo,hi*R.uniform(.6,1.)),R.uniform(.12,1.25),g*R.uniform(.35,1.)*.6)
    k=int(SR*tail);h=R.standard_normal(k)*np.exp(-np.arange(k)/SR/(tail*.34));h=bp(h,lo,hi);h/=np.sqrt((h*h).sum());N=1<<int(np.ceil(np.log2(n+k)));o+=np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N)[:n]*g;return o
# ---- 遠くの爆発：高い音はとどかない。低い「ドォン」と、街を転がっていくこだま
def toi():
    d=4.2;n=int(SR*1.4);x=np.zeros(n);put(x,sweep(1.3,86,31,.16)*env(1.3,.012,.24),0,1.25);put(x,bp(nz(1.2),38,210)*env(1.2,.016,.17),0,1.1);put(x,bp(nz(.8),150,760)*env(.8,.010,.11),.0,1.7);put(x,bp(nz(.9),420,1250)*env(.9,.009,.085),.0,1.55);put(x,bp(nz(1.),170,620)*env(1.,.05,.24),.05,.8);put(x,bp(nz(1.),380,980)*env(1.,.06,.22),.10,.55);put(x,bp(nz(1.2),34,150)*env(1.2,.02,.30),.16,.55)
    o=machi(x,d,.42,2.9,60,820);return sat(o*np.clip((d-T(d))/.9,0,1),1.5)
# ---- 遠くで杭が倒れる：地面を伝わる、とても低い一打ち。少しおくれて、ビルがつぶれる長い音
def doo():
    d=5.;n=int(SR*3.2);x=np.zeros(n)
    for a,g,f in ((0,1.3,66),(.34,.85,54),(.78,.6,60)):put(x,sweep(1.5,f,25,.2)*env(1.5,.018,.34),a,g);put(x,bp(nz(1.1),34,170)*env(1.1,.02,.2),a,g*.7);put(x,bp(nz(.9),140,560)*env(.9,.016,.13),a,g*.85);put(x,bp(nz(.8),380,1050)*env(.8,.014,.10),a,g*.6)
    t=T(3.2);put(x,cn(3.2,lambda f:pk(f,48,.5)*1.3+pk(f,110,.6)+pk(f,260,.5)*.8+pk(f,520,.45)*.34)*camp(3.2,2,9,.55)*np.clip(t/.25,0,1)*np.exp(-np.clip(t-.5,0,9)/.85),.1,.34)
    o=machi(x,d,.30,2.6,34,330);return sat(o*np.clip((d-T(d))/1.1,0,1),1.5)
# ---- 誘導の始まり：機械のつまみを入れる「カチ」と、低い二つの音
def lock():
    d=.62;t=T(d);o=np.zeros(len(t));put(o,bp(nz(.05),380,1700)*env(.05,.0015,.008),0,1.2);put(o,sweep(.09,210,120,.02)*env(.09,.002,.02),0,.7)
    for a,f in ((.06,392.),(.21,523.25)):q=T(.3);put(o,(np.sin(2*pi*f*q)+.35*np.sin(2*pi*f*2*q)+.14*np.sin(2*pi*f*3*q))*np.minimum(1,q/.006)*np.exp(-q/.09),a,.42)
    return sat(o,1.1)
def pip():
    d=.07;t=T(d);return (np.sin(2*pi*980*t)+.25*np.sin(2*pi*1960*t))*np.minimum(1,t/.005)*np.clip((d-t)/.03,0,1)**1.5
# ---- ビルのきしみ：歩行兵器が、ビルの足もとを壊している。床の下からくる打撃と、鉄骨とコンクリートがこすれる低いうなり
def kishi():
    d=2.6;o=np.zeros(int(SR*d));x=np.zeros(int(SR*.7));put(x,sweep(.6,74,36,.07)*env(.6,.004,.12),0,1.3);put(x,bp(nz(.5),60,520)*env(.5,.004,.055),0,.9);put(x,bp(nz(.5),360,1150)*env(.5,.004,.05),0,1.0);put(o,x,0,1.)
    def gi(q,f0,f1,r0,r1):  # 引っかかりながらずれる：不ぞろいな間の短い打撃が、低い響きをたたく
        t=T(q);y=np.zeros(len(t));a=0.;res=np.zeros(int(SR*.16));u=T(.16);
        for f,g,tau in ((f0,1.,.050),(f0*1.52,.7,.036),(f0*2.31,.5,.026),(f1,.34,.016)):res+=np.sin(2*pi*f*u+R.uniform(0,6.28))*g*np.exp(-u/tau)
        while a<q-.02:
            s=a/q;put(y,res,a,R.uniform(.5,1.)*np.sin(pi*min(1,s*1.02))**.6);a+=1/(r0+(r1-r0)*s)*R.uniform(.72,1.36)
        return y
    put(o,gi(1.25,178,820,24,58),.22,.62);put(o,gi(.9,142,690,30,17),1.28,.52)
    put(o,bp(nz(1.9),160,1100)*camp(1.9,4,24,.7)*np.clip(T(1.9)/.2,0,1)*np.exp(-T(1.9)/.7),.12,.26)
    return sat(o*np.clip((d-T(d))/.4,0,1),1.4)
# ---- 杭のうなり。4 秒で一回り：地面の下からの、とても低いうなりと、ゆっくりしたふるえ
def kuiL():
    d=4.;t=T(d);o=np.zeros(len(t))
    for f,g in ((41.25,1.),(41.75,.8),(61.75,.75),(62.25,.6),(82.5,.7),(123.75,.6),(165.25,.44),(247.5,.44),(330.5,.34),(495.5,.22),(661.,.10)):o+=np.sin(2*pi*f*t+R.uniform(0,6.28))*g*(1+.28*np.sin(2*pi*.25*t+R.uniform(0,6.28)))
    o/=np.abs(o).max();o+=cn(d,lambda f:pk(f,190,.4)+pk(f,430,.35)*.9)*(.5+.5*np.sin(2*pi*.5*t+1))*.12
    return sat(o,1.6)
# ---- 屋上の風：低いかたまりの風と、手すりや室外機のかどで鳴る、こもった笛のような音
def kazeL():
    d=9.;t=T(d);slow=lambda:sum(np.sin(2*pi*k/d*t+R.uniform(0,6.28))*g for k,g in ((1,.5),(2,.42),(3,.34),(5,.26),(7,.18)))  # ゆっくりした強弱（9 秒で一回り）
    o=cn(d,lambda f:pk(f,95,.7)+pk(f,260,.7)*.62+pk(f,620,.55)*.24+pk(f,1250,.4)*.06)*np.clip(1+.55*slow(),.12,None)*.42
    for f,g in ((232,.16),(318,.11),(447,.06)):
        w=cn(d,lambda q,f=f:np.exp(-((q-f)/(f*.055))**2));o+=w*g*np.clip(.45+1.1*slow(),0,None)
    return sat(o,1.2)
# ---- バスのエンジンがかかる：電気が戻って、始動の「ククク」、回りはじめて落ちつく
def kakaru():
    d=2.4;t=T(d);o=np.zeros(len(t));a=0.
    while a<.62:x=bp(nz(.09),70,620)*env(.09,.004,.022)+bp(nz(.09),340,1300)*env(.09,.003,.018)*.9+np.sin(2*pi*104*T(.09))*env(.09,.004,.03)*.8;put(o,x,a,.55+.3*a);a+=.118*R.uniform(.94,1.05)
    f=np.where(t<.66,0,13.2+9.5*np.exp(-np.clip(t-.66,0,9)/.34)*np.clip((t-.66)/.10,0,1));ph=np.cumsum(f)/SR;k=np.floor(ph).astype(int);j=np.flatnonzero(np.diff(k)>0)
    for i in j:put(o,sweep(.13,88,52,.02)*env(.13,.003,.028)+bp(nz(.13),80,760)*env(.13,.003,.020)*.8+bp(nz(.13),330,1200)*env(.13,.003,.016)*.7,i/SR,R.uniform(.7,1.)*(1.25 if t[i]<1.1 else .8))
    return sat(o*np.clip((d-t)/.7,0,1),1.35)
# バスの列：30 番の音に、スマホの小さなスピーカーでも聞こえる高さ（エンジンのざらつきと、タイヤの音）を足す
def bus36():
    o=busL();d=len(o)/SR;q=cn(d,lambda f:pk(f,430,.45)+pk(f,820,.40)*.55+pk(f,1300,.35)*.2)[:len(o)];return o/np.abs(o).max()+q*.10*(1+.3*np.sin(2*pi*2/d*np.arange(len(o))/SR))
MK=[('nu_kui_toi',toi,.95,None,'48k'),('nu_kui_doo',doo,.95,None,'48k'),('nu_kui_lock',lock,.7,None,'40k'),('nu_kui_pip',pip,.5,None,'40k'),('nu_kui_kishi',kishi,.9,None,'40k'),('nu_kuiL',kuiL,.85,4.,'40k'),('nu_kazeL',kazeL,.75,9.,'40k'),('nu_kakaru',kakaru,.85,None,'40k'),('nu_busL',bus36,.8,4.,'40k')]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L,br in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:m=min(3200,len(x)//4);x[:64]*=np.linspace(0,1,64);x[-m:]*=np.linspace(1,0,m)
        W[k]=x;b=enc(x,br);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()),'まん中の高さ %.0fHz'%(fq[np.searchsorted(np.cumsum(X),X.sum()*.5)]),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import wave
        for k,x in W.items():
            w=wave.open(sys.argv[2]+'/'+k+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()

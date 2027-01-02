"""作戦 38 の音を、計算だけで作る（録音は使っていない）：印が出る小さな合図、印が赤くなる合図、無線のスイッチ、車列の低いエンジン、砂利の道をふむタイヤ、溝へ落ちる車、空回りするタイヤ、張るワイヤー、峠の風
     /tmp/vv/bin/python snd38.py 出力/snd38.bin [WAV を出す場所]
   形は snd.py と同じ。読むのは part_m38.js。軽い小石や金属のような音（2.5kHz より上だけの短い粒、長く響く高い音）は入れない"""
import sys,os;sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,struct
from snd import SR,bp,sat,T,put,cn,camp,loop,pk,enc,pi,sweep,env
R=np.random.default_rng(38);nz=lambda d:R.standard_normal(int(SR*d))
# ---- 印が一つ出た：暗視の画面の、とても小さな、丸い「トッ」
def shirushi():
    d=.11;t=T(d);return (np.sin(2*pi*620*t)+.30*np.sin(2*pi*930*t)+.10*np.sin(2*pi*1240*t))*np.minimum(1,t/.004)*np.exp(-t/.020)+bp(nz(d),300,1400)*np.exp(-t/.006)*.20
# ---- 印が赤くなった：低い二つの「ブッ・ブッ」。びっくりさせすぎない
def akaku():
    o=np.zeros(int(SR*.36))
    for a,f in ((0,330.),(.135,294.)):
        q=T(.12);y=sum(np.sin(2*pi*f*k*q)*g for k,g in ((1,1.),(2,.55),(3,.34),(4,.18),(5,.10)));put(o,y*np.minimum(1,q/.006)*np.clip((.12-q)/.045,0,1)**1.3,a,.6)
    return sat(o,1.2)
# ---- 無線のスイッチ：「カチ」と、短いざらつき
def kachi():
    d=.17;o=np.zeros(int(SR*d));put(o,bp(nz(.03),420,1900)*env(.03,.0008,.0045),0,1.1);put(o,bp(nz(.03),300,1500)*env(.03,.0008,.004),.022,.6);put(o,bp(nz(.13),500,2300)*env(.13,.006,.035),.028,.34);return sat(o,1.1)
# ---- 灯りを消した車列の、低い回転のエンジン。4 秒で一回り
def engine():
    d=4.;f0=round(19.5*d)/d;t=T(d);n=int(SR*d);o=np.zeros(n);k=int(f0*d)
    for i in range(k):
        a=(i+R.uniform(-.03,.03))/f0;q=.10;x=sweep(q,104*(1+.04*(i%4)),50,.018)*env(q,.0025,.024)*(1.,.78,.92,.70)[i%4]+bp(nz(q),180,820)*env(q,.002,.010)*.20;j=((a*SR)+np.arange(len(x))).astype(int)%n;o[j]+=x
    o+=sum(np.sin(2*pi*round(f0*m*d)/d*t+p)*g for m,p,g in ((1,.2,.26),(2,1.,.40),(3,2.,.18),(4,.5,.18),(6,1.3,.09)))
    o=o/np.abs(o).max()+cn(d,lambda f:pk(f,90,.4)+pk(f,400,.45)*.9+pk(f,760,.40)*.5+pk(f,1200,.35)*.16)*.16*(1+.25*np.sin(2*pi*2/d*t));return sat(o,1.25) # 400Hz より上は、スマホの小さなスピーカーのため
# ---- 砂利と土の道をふむタイヤ：重い車が、ゆっくり石を押しつぶす、にぶい音。6 秒で一回り
def jari():
    d=6.;n=int(SR*d);o=np.zeros(n)
    for _ in range(430):
        q=R.uniform(.018,.060);lo=R.uniform(170,420);x=bp(nz(q+.03),lo,lo*R.uniform(2.1,3.2))*env(q+.03,.002,q*.34);j=(int(R.uniform(0,n))+np.arange(len(x)))%n;o[j]+=x*R.uniform(.25,1.)**1.6
    for _ in range(46):
        x=sweep(.10,R.uniform(95,140),62,.02)*env(.10,.003,.022)+bp(nz(.10),150,620)*env(.10,.003,.016);j=(int(R.uniform(0,n))+np.arange(len(x)))%n;o[j]+=x*R.uniform(.3,.8)
    o/=np.abs(o).max();o+=cn(d,lambda f:pk(f,210,.5)+pk(f,520,.5)*.6+pk(f,1100,.4)*.14)*camp(d,.3,6,.45)*.20;return sat(o,1.5)
# ---- 三号車が、路肩から溝へ落ちる：土がくずれる「ズザッ」、車体が落ちる「ドスン」、荷台のゆれ
def ochiru():
    d=2.5;o=np.zeros(int(SR*d));put(o,bp(nz(.8),130,1100)*np.clip(T(.8)/.10,0,1)*np.exp(-np.clip(T(.8)-.16,0,9)/.17),0,.95);put(o,bp(nz(.6),90,420)*np.clip(T(.6)/.08,0,1)*np.exp(-np.clip(T(.6)-.14,0,9)/.14),.02,.9)
    for a,g,f in ((.34,1.5,82),(.62,.62,70),(.98,.24,64)):put(o,sweep(.7,f,34,.07)*env(.7,.004,.15),a,g);put(o,bp(nz(.4),70,480)*env(.4,.004,.060),a,g*.8);put(o,bp(nz(.3),260,1050)*env(.3,.003,.032),a,g*.55)
    for a,f in ((.44,212.),(.71,188.),(1.06,196.)):q=T(.5);put(o,sum(np.sin(2*pi*f*k*q+R.uniform(0,6.28))*g*np.exp(-q/u) for k,g,u in ((1,1.,.075),(1.47,.6,.05),(2.2,.4,.034)))*np.minimum(1,q/.003),a,.30*np.exp(-(a-.4)*1.2))
    put(o,bp(nz(1.3),150,700)*np.exp(-T(1.3)/.42)*np.clip(T(1.3)/.05,0,1)*camp(1.3,5,26,.9),.5,.28);return sat(o*np.clip((d-T(d))/.5,0,1),1.5)
# ---- 空回りするタイヤと、うなるエンジン。3 秒で一回り
def karamawari():
    d=3.;t=T(d);n=int(SR*d);w=1+.07*np.sin(2*pi*t/d)+.03*np.sin(2*pi*3*t/d+1);ph=np.cumsum(46*w)/SR;ph*=round(ph[-1])/ph[-1];o=sum(np.sin(2*pi*k*ph+p)*g for k,p,g in ((.5,0,.55),(1,.3,.85),(1.5,1.1,.40),(2,2.,.62),(3,.7,.36),(4,1.9,.22),(6,.2,.12),(8,1.,.06)))
    o/=np.abs(o).max();o+=cn(d,lambda f:pk(f,300,.45)+pk(f,640,.45)*.9+pk(f,1200,.35)*.34)*camp(d,7,30,.55)*.30
    for _ in range(34):x=bp(nz(.09),120,760)*env(.09,.002,.018);j=(int(R.uniform(0,n))+np.arange(len(x)))%n;o[j]+=x*R.uniform(.15,.5)
    return sat(o,1.35)
# ---- ワイヤーが張る：たるんだ鋼の綱が、ぐっと重みを受けて、低くきしむ
def wire():
    d=1.5;o=np.zeros(int(SR*d));put(o,sweep(.6,118,58,.05)*env(.6,.006,.11),.05,1.1);put(o,bp(nz(.5),120,760)*env(.5,.005,.055),.05,.8);res=sum(np.sin(2*pi*f*T(.15)+R.uniform(0,6.28))*g*np.exp(-T(.15)/u) for f,g,u in ((236,1.,.040),(352,.7,.030),(545,.42,.020),(860,.2,.012)));a=.10
    while a<1.2:put(o,res,a,R.uniform(.35,1.)*np.exp(-(a-.1)/.42)*.62);a+=R.uniform(.024,.060)*(1+a*.9)
    return sat(o*np.clip((d-T(d))/.35,0,1),1.35)
# ---- 峠の風：低いかたまりの風と、遠い木々の葉ずれ。9 秒で一回り
def kaze():
    d=9.;t=T(d);sl=lambda:sum(np.sin(2*pi*k/d*t+R.uniform(0,6.28))*g for k,g in ((1,.5),(2,.42),(3,.34),(5,.24),(8,.14)));a=np.clip(1+.55*sl(),.12,None);o=cn(d,lambda f:pk(f,90,.7)+pk(f,240,.7)*.6+pk(f,560,.55)*.24)*a*.5+cn(d,lambda f:pk(f,1500,.55)+pk(f,2400,.4)*.35)*np.clip(a-.35,0,None)*.10;return sat(o,1.15)
MK=[('nu_in38',shirushi,.45,None,'40k'),('nu_aka38',akaku,.62,None,'40k'),('nu_kach38',kachi,.55,None,'40k'),('nu_eng38L',engine,.8,4.,'40k'),('nu_jari38L',jari,.8,6.,'40k'),('nu_ochi38',ochiru,.95,None,'48k'),('nu_kara38L',karamawari,.8,3.,'40k'),('nu_wire38',wire,.85,None,'40k'),('nu_kaze38L',kaze,.75,9.,'40k')]
if __name__=='__main__':
    H={};B=b'';W={}
    for k,f,pkv,L,br in MK:
        x=f();x=x/np.abs(x).max()*pkv
        if L:x=loop(x)
        else:m=min(3200,len(x)//4);x[:64]*=np.linspace(0,1,64);x[-m:]*=np.linspace(1,0,m)
        W[k]=x;b=enc(x,br);H[k]=[len(B),len(b)]+([L] if L else []);B+=b;X=np.abs(np.fft.rfft(x))**2;fq=np.fft.rfftfreq(len(x),1/SR);print(k,'%.2f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()),'まん中の高さ %.0fHz'%(fq[np.searchsorted(np.cumsum(X),X.sum()/2)]),'2.5kHz より上 %.1f%%'%(100*X[fq>2500].sum()/X.sum()))
    h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B);print('合計',4+len(h)+len(B),'バイト')
    if len(sys.argv)>2:
        import wave
        os.makedirs(sys.argv[2],exist_ok=True)
        for k,x in W.items():
            w=wave.open(sys.argv[2]+'/'+k+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()

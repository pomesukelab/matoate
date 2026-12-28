# 支援要請と新しい武器の音を、計算だけで作る：python3 shien_snd.py 出力.bin [確かめる絵.png]
#   全部この場で合成した音（録音も、ほかの人の音も使っていない）。1 つのファイルに mp3 を並べ、part_air.js の asLoad が読む。
#   名前の最後が L の音は、つなぎ目なく繰り返せる（前 .1 秒と後ろ .15 秒に、同じ波の続きを付けておく）
import numpy as np,sys,json,struct,subprocess
from scipy.signal import butter,sosfilt
SR=32000; R=np.random.default_rng(7); pi=np.pi
T=lambda d:np.arange(int(SR*d))/SR
def bp(x,lo,hi,n=2):
    if lo and hi: s=butter(n,[lo,min(hi,SR*.49)],'bandpass',fs=SR,output='sos')
    elif hi: s=butter(n,min(hi,SR*.49),'lowpass',fs=SR,output='sos')
    else: s=butter(n,lo,'highpass',fs=SR,output='sos')
    return sosfilt(s,x)
nz=lambda d:R.standard_normal(int(SR*d))
def env(d,a,tau): t=T(d); return np.minimum(1,t/max(a,1e-5))*np.exp(-t/tau)
def sweep(d,f0,f1,tau): t=T(d); f=f1+(f0-f1)*np.exp(-t/tau); return np.sin(2*pi*np.cumsum(f)/SR)
def put(o,x,t,g=1.):
    i=int(t*SR); n=min(len(x),len(o)-i)
    if n>0: o[i:i+n]+=x[:n]*g
    return o
sat=lambda x,k:np.tanh(x*k)/np.tanh(k)
def lpv(x,f):  # 時間で変わる低域通過（1 次を 2 段）
    a=1-np.exp(-2*pi*np.minimum(f,SR*.45)/SR); y=np.empty_like(x); s=q=0.
    for i in range(len(x)): s+=a[i]*(x[i]-s); q+=a[i]*(s-q); y[i]=q
    return y
def rev(x,d,tail,lp=1800,g=.35):  # 街の残響
    t=T(tail); h=R.standard_normal(len(t))*np.exp(-t/(tail*.28)); h[:int(.012*SR)]=0
    for ms,a in ((41,.9),(88,.7),(150,.55),(231,.42),(340,.3)): h[int(ms*SR/1000)]+=a*14
    h=bp(h,60,lp); n=int(d*SR); m=n+len(h); y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m),m)[:n]; y/=np.abs(y).max()+1e-9; X=np.zeros(n); X[:min(n,len(x))]=x[:n]; return X+y*g*np.abs(x).max()
# ---- つなぎ目のない音：周波数の側で作ると、長さ d の波がそのまま一周する
def cn(d,mag):
    n=int(SR*d); f=np.fft.rfftfreq(n,1/SR); m=np.array(mag(np.maximum(f,1.)),float); x=np.fft.irfft(m*np.exp(2j*pi*R.random(len(f))),n); return x/x.std()
def ctone(d,f,ph=0,vib=0,vf=1):  # 一周に入る周波数へ丸めた音
    n=round(f*d); v=round(vf*d); t=T(d); return np.sin(2*pi*n/d*t+vib*np.sin(2*pi*v/d*t)+ph)
def camp(d,lo,hi,k): return np.clip(1+k*cn(d,lambda f:(f>lo)*(f<hi)*1.),0,None)
def loop(x): a,b=int(.1*SR),int(.15*SR); return np.concatenate([x[-a:],x,x[:b]])
pk=lambda f,c,w:np.exp(-(np.log(f/c)/w)**2)
S={}
def jetL():
    d=4.; x=cn(d,lambda f:pk(f,150,.9)*1.2+pk(f,520,1.0)*.62+pk(f,2400,.9)*.20)*camp(d,1,9,.16)
    cr=np.maximum(0,cn(d,lambda f:pk(f,900,.8))-1.7)*1.5; cr=cr*(cn(d,lambda f:(f<30)*1.)>0); w=sum(a*ctone(d,f,vib=3,vf=.5) for f,a in ((2870,.16),(2911,.11),(4306,.09),(5740,.05)))
    return sat(x*.42+cr*.5+w*.34,1.5)
def bomL():
    d=4.; x=cn(d,lambda f:pk(f,95,.7)*1.4+pk(f,300,.9)*.6+pk(f,1100,.8)*.12)*camp(d,.5,5,.14); s=np.zeros(int(SR*d))
    for f0 in (81.,82.25,83.5,84.25): s+=sum(np.sin(2*pi*f0*h*T(d)+R.random()*6)*(1/h**.8)*(.6+.4*R.random()) for h in range(1,15))
    return sat(x*.42+s*.085+ctone(d,1720,vib=2,vf=.5)*.035,1.6)
def fanL():
    d=2.; t=T(d); s=np.zeros(len(t))
    for f0,ph in ((66,0),(67.5,1.),(69,2.),(70.5,3.)): s+=sum(np.sin(2*pi*f0*h*t+ph*h)*(1/h**.72) for h in range(1,20))
    wop=.72+.28*np.sin(2*pi*11*t)*(.5+.5*np.sin(2*pi*1.5*t)); x=cn(d,lambda f:pk(f,700,.9)*.8+pk(f,180,.6))*(.6+.4*np.abs(np.sin(2*pi*33.5*t)))
    return sat(s*.11*wop+x*.27,1.5)
def wis():
    d=1.7; t=T(d); f=2300*np.exp(-t*.62)+90*np.sin(t*31)*np.exp(-t); p=2*pi*np.cumsum(f)/SR; a=.10+.9*(t/d)**2.2; x=np.sin(p)+.32*np.sin(2*p+.4)+.13*np.sin(3*p); n=bp(nz(d),700,3600)*.9
    y=(x*.5+n*.24*(t/d))*a; y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); y[:800]*=np.linspace(0,1,800); return y*.8
def thump(d=1.2,f0=88,f1=30,lp=340): return (sweep(d,f0,f1,.09)*env(d,.004,.24)*1.1+bp(nz(d),30,lp)*env(d,.004,.20)*1.7)
def art():
    o=np.zeros(int(2.9*SR)); [put(o,thump(1.2,R.uniform(74,96),R.uniform(27,34),R.uniform(260,420)),t0,g) for t0,g in ((.02,.9),(.31,.75),(.47,1.),(.83,.8),(1.02,.62))]; return sat(rev(o,2.9,2.2,620,.55),1.4)
def big():
    d=5.2; t=T(d); o=np.zeros(len(t)); c=nz(d)*np.exp(-t/.006)*1.2; body=lpv(nz(d),90+5200*np.exp(-t/.20)); body/=body[:SR].std(); body*=env(d,.003,.62)
    sub=sweep(d,74,21,.42)*env(d,.006,.95)*1.25; w=np.zeros(len(t)); put(w,lpv(nz(3.),60+900*np.exp(-T(3.)/.5))*3.2*env(3.,.09,.85),.16); tail=bp(nz(d),24,150)*np.minimum(1,t/.4)*np.exp(-t/1.7)*3.4; o=c+body*.62+sub+w*.5+tail*.5
    for _ in range(150):
        t0=.35+R.random()**1.4*3.6; k=R.uniform(.006,.03); q=bp(nz(k*5),R.uniform(500,2200),R.uniform(3000,7500))*env(k*5,.0006,k); put(o,q,t0,R.uniform(.05,.26)*np.exp(-t0/2.6))
    return sat(rev(o,d,2.6,1500,.22),2.1)
def satC():
    d=1.5; t=T(d); f=150*np.exp(t*1.62); p=2*pi*np.cumsum(f)/SR; x=sum(np.sin(p*h*(1+.0035*j)+j)*(1/h) for h in range(1,7) for j in (0,1,-1))/3; n=bp(nz(d),900,7000)*(t/d)**2; a=(t/d)**1.6; y=(x*.42*(.8+.2*np.sin(2*pi*t*(8+26*t)))+n*.5)*a; y[-400:]*=np.linspace(1,0,400); return sat(y,1.3)*.85
def satL():
    d=2.; b=sum(ctone(d,55*h,R.random()*6)*(1/h**.55) for h in range(1,26))*.13; x=cn(d,lambda f:pk(f,240,.8)*1.+pk(f,3600,.8)*.5)*camp(d,20,90,.35); s=np.maximum(0,cn(d,lambda f:pk(f,5200,.5))-1.5)*1.1; return sat(b*(.8+.2*ctone(d,27))+x*.33+s*.4+ctone(d,880,vib=4,vf=6)*.07,1.7)
def lzL():
    d=1.; b=sum(ctone(d,f,vib=v,vf=20)*a for f,a,v in ((220,.30,.5),(330,.2,.7),(441,.24,.9),(882,.12,1.4),(3310,.07,2.2),(4960,.04,3)));  return sat((b*(.86+.14*ctone(d,20))+cn(d,lambda f:pk(f,2600,.7))*.045),1.2)
def rg():
    d=1.9; t=T(d); o=nz(d)*np.exp(-t/.0035)*1.1; z=sweep(d,7200,240,.024); o+=np.sign(z)*.42*np.exp(-t/.040)+z*.3*np.exp(-t/.07); o+=sweep(d,128,34,.10)*env(d,.002,.26)*1.35; o+=lpv(nz(d),120+4800*np.exp(-t/.06))*3.0*env(d,.001,.16)
    for f,a,k in ((1748,.13,.42),(2633,.10,.34),(3921,.07,.24),(5210,.05,.16)): o+=np.sin(2*pi*f*t+3*np.sin(2*pi*9*t))*a*np.exp(-t/k)
    o+=np.sign(np.sin(2*pi*120*t))*.05*np.exp(-t/.5)*np.minimum(1,t/.05); return sat(rev(o,d,1.6,3800,.30),1.9)
def rgc():
    d=1.; t=T(d); f=260+1900*(t/d)**1.5; p=2*pi*np.cumsum(f)/SR; y=(np.sin(p)+.4*np.sin(2.01*p)+.2*np.sin(3.02*p))*.35*np.minimum(1,t/.08); y*=np.minimum(1,(d-t)/.05); put(y,sweep(.12,2600,1900,.05)*env(.12,.001,.03),.86,.5); return y*.7
def fzL():
    d=1.; return sat(cn(d,lambda f:pk(f,5200,.75)+pk(f,1500,.5)*.35+pk(f,260,.6)*.4)*.27*camp(d,6,40,.22),1.1)
def pings(d,n,f0,f1,t1,tau):
    o=np.zeros(int(SR*d))
    for _ in range(n):
        t0=R.random()**1.7*t1; k=R.uniform(.3,1.)*tau; f=np.exp(R.uniform(np.log(f0),np.log(f1))); q=T(k*6); put(o,(np.sin(2*pi*f*q)+.5*np.sin(2*pi*f*1.51*q)+.3*np.sin(2*pi*f*2.27*q))*np.exp(-q/k),t0,R.uniform(.05,.3)*(1-t0/t1*.6))
    return o
def ice(): return sat(pings(.7,46,2600,8200,.42,.016)+bp(nz(.7),2500,9000)*env(.7,.002,.05)*.4,1.4)*.8
def shat(): return sat(pings(1.,90,1700,9000,.5,.030)*.9+bp(nz(1.),1200,8000)*env(1.,.001,.045)*1.1+sweep(1.,190,70,.05)*env(1.,.001,.06)*.7,1.6)*.9
def clank(f,g=1.): d=.30; t=T(d); return g*(sum(np.sin(2*pi*f*r*t)*a*np.exp(-t/k) for r,a,k in ((1,.5,.05),(1.48,.4,.036),(2.31,.3,.024),(3.7,.2,.013)))+bp(nz(d),900,6000)*np.exp(-t/.007)*.7)
def tdep():
    o=np.zeros(int(1.05*SR)); [put(o,clank(f,g),t0) for f,g,t0 in ((620,.8,.02),(760,.6,.16),(700,.6,.27),(980,.9,.72),(1340,.5,.80))]; m=T(.36); q=2*pi*np.cumsum(300+420*np.minimum(1,m/.12))/SR; put(o,(np.sign(np.sin(q))*.10+np.sin(q*3.02)*.07)*np.minimum(1,m/.02)*np.minimum(1,(.36-m)/.03),.34); return sat(o,1.3)*.85
def shotv(g=1.,b=1.):
    d=.10; t=T(d); return g*(nz(d)*np.exp(-t/.0022)*.95+bp(nz(d),120,2100*b)*np.exp(-t/.017)*1.8+np.sin(2*pi*(58*t+ (120*b)*.018*(1-np.exp(-t/.018))))*np.exp(-t/.026)*1.0)
def vcL():
    d=1.; o=np.zeros(int(SR*(d+.2)))
    for k in range(28): put(o,shotv(R.uniform(.82,1.),R.uniform(.88,1.12)),max(0,k/28+R.uniform(-.0012,.0012)))
    n=int(SR*d); y=o[:n].copy(); y[:len(o)-n]+=o[n:]; y+=(ctone(d,644,vib=.4,vf=28)*.10+ctone(d,1288)*.05+ctone(d,322)*.05); return sat(y,1.7)
def spin(d,f0,f1,g):
    t=T(d); f=f0+(f1-f0)*(1-(1-t/d)**1.7); p=2*pi*np.cumsum(f)/SR; r=np.maximum(0,np.sin(p*.105))**6; y=(np.sin(p)+.5*np.sin(2*p)+.25*np.sin(3*p))*.24+bp(nz(d),700,4200)*r*.6; return y*g(t/d)
def vcS(): return spin(.8,110,644,lambda q:np.minimum(1,q/.1)*(.45+.55*q)*np.minimum(1,(1-q)/.06))
def vcE(): x=spin(1.15,644,90,lambda q:np.minimum(1,q/.02)*(1-q)**1.1); put(x,shotv(.8,.8),0,.6); return rev(x,1.15,.9,2600,.25)
def gau():
    d=2.7; o=np.zeros(int(SR*d)); n=78
    for k in range(n): put(o,shotv(R.uniform(.7,1.),.62),k/62+R.uniform(-.001,.001) if k else 0,min(1,.35+k/10)*min(1,(n-k)/8))
    y=bp(o,55,1500)*1.5; return sat(rev(y,d,2.2,950,.75),2.2)
def gsh():
    d=1.8; o=np.zeros(int(SR*d)); put(o,thump(1.2,130,36,900),0); put(o,bp(nz(.2),300,3500)*env(.2,.0008,.02),0,.9); return sat(rev(o,d,1.7,1300,.6),2.0)
def thr():
    o=np.zeros(int(.55*SR)); put(o,clank(2900,.35),.0); put(o,clank(3900,.22),.06); t=T(.34); put(o,bp(nz(.34),500,2600)*np.sin(pi*t/.34)**2.2,.16,.7); return o*.8
def call():
    o=np.zeros(int(.62*SR)); put(o,bp(nz(.09),1200,3600)*env(.09,.002,.05),0,.5)
    for t0,f in ((.10,1180),(.20,1180),(.30,1570)): t=T(.075); put(o,np.sin(2*pi*f*t)*np.minimum(1,t/.004)*np.minimum(1,(.075-t)/.01),t0,.42)
    put(o,bp(nz(.16),1200,3600)*env(.16,.003,.06),.42,.42); return o*.8
def smk(): d=2.6; t=T(d); return bp(nz(d),1300,6500)*np.minimum(1,t/.05)*np.exp(-t/1.1)*.55+bp(nz(d),200,700)*env(d,.01,.08)*.8
def nap():
    d=2.8; t=T(d); x=lpv(nz(d),130+1900*np.exp(-t/.45)); x/=x.std(); y=x*(np.minimum(1,t/.07)*np.exp(-t/.75))*.75+sweep(d,82,32,.2)*env(d,.02,.4)*.9; y+=bp(nz(d),900,5200)*(.35+.65*np.maximum(0,bp(nz(d),0,14)*9))*np.exp(-t/1.)*.16; return sat(y,1.7)
def fireL():
    d=2.; x=cn(d,lambda f:pk(f,120,.8)+pk(f,480,.8)*.4)*camp(d,2,14,.4)*.35; c=np.maximum(0,cn(d,lambda f:pk(f,3200,.7))-2.4)*.9; return sat(x+c,1.3)
def bip(): o=np.zeros(int(.2*SR)); t=T(.06); [put(o,np.sin(2*pi*2350*t)*np.minimum(1,t/.003)*np.minimum(1,(.06-t)/.01),q,.55) for q in (0,.09)]; return o
CL=dict(jetL=jetL,bomL=bomL,fanL=fanL,wis=wis,art=art,big=big,satC=satC,satL=satL,lzL=lzL,rg=rg,rgc=rgc,fzL=fzL,ice=ice,shat=shat,tdep=tdep,vcL=vcL,vcS=vcS,vcE=vcE,gau=gau,gsh=gsh,thr=thr,call=call,smk=smk,nap=nap,fireL=fireL,bip=bip)
def enc(k,x,peak,br):
    x=np.asarray(x,float); x=bp(x,28,None,1) if not k.endswith('L') else x-x.mean(); x=x/np.abs(x).max()*peak
    if k.endswith('L'): x=loop(x)
    else: x=x.copy(); n=int(.012*SR); x[-n:]*=np.linspace(1,0,n)
    p=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',br,'-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True); return p.stdout,x
if __name__=='__main__':
    H={};B=b'';X={}
    for k,f in CL.items():
        b,x=enc(k,f(),.86,'48k' if k in('bomL','fanL','art','fireL','thr','call','bip','rgc') else '64k'); d=len(x)/SR; H[k]=[len(B),len(b)]+([round(d-.25,4)] if k.endswith('L') else []); B+=b; X[k]=x
    h=json.dumps(H).encode(); h+=b' '*((-len(h)-4)%4); open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B); print(len(H),'個',len(B)//1024,'KB',round(sum(len(x) for x in X.values())/SR,1),'秒')
    np.savez('/tmp/snd.npz',**X)

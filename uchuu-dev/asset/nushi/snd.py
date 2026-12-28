"""山の主の音（足音、ほえる声、息、地鳴り、岩のきしみ、飛び立つ鳥）と、回収ヘリの音を、計算だけで作る。録音は使っていない。
     python3 snd.py 出力/snd.bin [声の場所] [確かめる絵.png]
   声の場所は voice.py が書いた <鍵>.mp3 のフォルダー。v:<鍵> の名前で同じファイルに入れる。読むのは part_m26.js の m26SndLoad。
   ファイルの形: <長さ 4 バイト><JSON {名前:[位置,長さ(,繰り返しの秒)]}><mp3 の並び>。名前の最後が L の音は、つなぎ目なしで繰り返せる"""
import numpy as np,sys,json,struct,subprocess,os
from scipy.signal import butter,sosfilt
SR=32000; R=np.random.default_rng(26); pi=np.pi; T=lambda d:np.arange(int(SR*d))/SR
def bp(x,lo,hi,n=2):
    s=butter(n,[lo,min(hi,SR*.49)],'bandpass',fs=SR,output='sos') if lo and hi else butter(n,min(hi,SR*.49),'lowpass',fs=SR,output='sos') if hi else butter(n,lo,'highpass',fs=SR,output='sos'); return sosfilt(s,x)
nz=lambda d:R.standard_normal(int(SR*d)); sat=lambda x,k:np.tanh(x*k)/np.tanh(k); env=lambda d,a,tau:np.minimum(1,T(d)/max(a,1e-5))*np.exp(-T(d)/tau)
def sweep(d,f0,f1,tau): return np.sin(2*pi*np.cumsum(f1+(f0-f1)*np.exp(-T(d)/tau))/SR)
def put(o,x,t,g=1.):
    i=int(t*SR); n=min(len(x),len(o)-i)
    if n>0: o[i:i+n]+=x[:n]*g
    return o
def lpv(x,f):
    a=1-np.exp(-2*pi*np.minimum(np.broadcast_to(f,len(x)),SR*.45)/SR); y=np.empty_like(x); s=q=0.
    for i in range(len(x)): s+=a[i]*(x[i]-s); q+=a[i]*(s-q); y[i]=q
    return y
def cn(d,mag): n=int(SR*d); f=np.fft.rfftfreq(n,1/SR); m=np.array(mag(np.maximum(f,1.)),float); x=np.fft.irfft(m*np.exp(2j*pi*R.random(len(f))),n); return x/x.std()
def ctone(d,f,ph=0,vib=0,vf=1): n=round(f*d); v=round(vf*d); t=T(d); return np.sin(2*pi*n/d*t+vib*np.sin(2*pi*v/d*t)+ph)
def camp(d,lo,hi,k): return np.clip(1+k*cn(d,lambda f:(f>lo)*(f<hi)*1.),0,None)
def loop(x): a,b=int(.1*SR),int(.15*SR); return np.concatenate([x[-a:],x,x[:b]])
pk=lambda f,c,w:np.exp(-(np.log(f/c)/w)**2)
def valley(x,d,g=.5,tail=2.6,lp=700):          # 谷のひびき：山どうしで返ってくる、にぶい反射と長い尾
    n=int(d*SR); X=np.zeros(n); X[:min(n,len(x))]=x[:n]; t=T(tail); h=R.standard_normal(len(t))*np.exp(-t/(tail*.33))*np.minimum(1,t/.10); h=bp(h,45,lp); h/=np.sqrt((h*h).sum())
    m=n+len(h); y=np.fft.irfft(np.fft.rfft(X,m)*np.fft.rfft(h,m),m)[:n]; o=X+y*g*np.abs(X).max()/(np.abs(y).max()+1e-9)
    for s,a,c in ((.46,.26,620),(.93,.17,460),(1.55,.11,360)): i=int(s*SR); o[i:]+=bp(X,40,c)[:n-i]*a*1.6
    return o
def cracks(d,n,t0,tau,lo,hi,g=1.):             # 枝が折れ、岩が割れる細かな音のつぶ
    o=np.zeros(int(SR*d))
    for _ in range(n):
        q=R.uniform(.012,.07); c=np.exp(R.uniform(np.log(lo),np.log(hi))); x=bp(nz(q+.05),c*.7,c*1.5)*env(q+.05,.0006,q*.32); x+=np.sin(2*pi*c*.55*T(q+.05))*env(q+.05,.0005,q*.2)*.7; put(o,x/np.abs(x).max(),t0+R.exponential(tau),g*R.uniform(.25,1)**1.6)
    return o
S={}
def step():                                    # 足が下りる：地面の下からの一打ち、つぶれる木と岩、落ちてくる土
    d=3.4; o=np.zeros(int(SR*d)); put(o,sweep(1.6,70,20,.16)*env(1.6,.006,.42),.02,1.25); put(o,sweep(.7,128,44,.05)*env(.7,.003,.13),.02,.8); put(o,bp(nz(1.4),26,190)*env(1.4,.012,.30),.02,2.6)
    put(o,lpv(nz(1.2),170+1500*np.exp(-T(1.2)/.07))*env(1.2,.004,.24),.03,2.1); o+=cracks(d,46,.03,.15,240,1900,.30)+cracks(d,34,.35,.42,500,3200,.07); put(o,bp(nz(2.4),300,2600)*env(2.4,.30,.55),.25,.085); o=sat(o*.62,1.7)
    return sat(valley(o,d,.42),1.2)
def roar():                                    # ほえる声：とても低い喉の震えに、管のような響きと息と岩のきしみを重ねる
    d=8.4; t=T(d); f=30+19*np.clip(t/1.1,0,1)**.7+5*np.sin(2*pi*.33*t)-17*np.clip((t-3.3)/2.2,0,1)**1.3; f=f*(1+.030*np.interp(t,np.arange(0,d+.05,.05),R.standard_normal(int(d/.05)+2)[:len(np.arange(0,d+.05,.05))])); ph=2*pi*np.cumsum(f)/SR
    a=np.clip(t/.55,0,1)**1.4*np.exp(-np.clip(t-3.4,0,9)/.85); op=np.clip(t/.9,0,1)*np.exp(-np.clip(t-3.1,0,9)/1.0)
    v=np.zeros(len(t)); 
    for h in range(1,40):
        F=f*h; A=1.25*np.exp(-((F-(95+45*op))/60)**2)+.95*np.exp(-((F-(230+150*op))/95)**2)+.55*np.exp(-((F-(560+260*op))/210)**2)+.20*np.exp(-((F-1350)/420)**2); v+=A*np.sin(ph*h+R.random()*6.28+.25*np.sin(ph*.5+h))
    v*=1+.55*np.sin(ph*.5)+.25*np.sin(ph/3+1.)                                   # 半分・三分の一の震えで、しゃがれさせる
    br=lpv(nz(d),260+900*op)*2.2*(.55+.45*np.maximum(0,np.sin(ph))**2)+bp(nz(d),500,2100)*.16*op; ho=sum(np.sin(ph*k+.6*np.sin(2*pi*4.6*t))*q for k,q in ((2,.8),(3,.55),(5,.22)))
    gr=cracks(d,150,.15,1.7,160,1100,.42); sw=.62+.38*np.clip((t-.2)/1.9,0,1)**1.2; x=(v*.34+br*.20+ho*.30)*a*sw+gr*np.clip(a*1.4,0,1)*.40+bp(nz(d),22,80)*.9*a; x=sat(x/np.abs(x).max(),1.5); return valley(x,d,.60,3.6,820)
def breath():                                  # 息：ゆっくり吐く、洞窟の風のような音（見つめ合う所）
    d=5.2; t=T(d); a=np.sin(pi*np.clip(t/4.6,0,1))**1.3; x=lpv(nz(d),150+430*a)*2.6*a; f=39+7*a; ph=2*pi*np.cumsum(f)/SR; g=sum(np.sin(ph*h)*np.exp(-((f*h-150)/120)**2) for h in range(1,12))*.20*a*(1+.5*np.sin(ph*.5)); return sat((x+g)*.62,1.3)*np.minimum(1,(d-t)/.3)
def rumL():                                    # 地鳴り：低いうなりと、岩どうしがこすれる音
    d=6.; x=cn(d,lambda f:pk(f,33,.5)*1.5+pk(f,72,.55)*.9+pk(f,170,.6)*.30)*camp(d,.4,3.,.22); g=cn(d,lambda f:pk(f,310,.55)+pk(f,820,.6)*.35)*np.clip(camp(d,5,22,.9)-1.05,0,None)*.75; return sat(x*.44+g*.30,1.7)
def heliL():                                   # 回収ヘリ：四枚の羽が空気をたたく音、うなり、エンジンの高い音
    d=2.; t=T(d); n=34; o=np.zeros(int(SR*d)); m=len(o)
    for i in range(n):
        g=1+.16*np.sin(2*pi*i/4)+.06*R.standard_normal(); q=sweep(.10,122,52,.022)*env(.10,.004,.026)*1.5+bp(nz(.10),90,1100)*env(.10,.003,.013)*1.0; j=int(i*d/n*SR); k=(j+np.arange(len(q)))%m; o[k]+=q*g
    a=.5+.5*np.cos(2*pi*(n/d)*t)**2; w=cn(d,lambda f:pk(f,240,.8)*.9+pk(f,900,.8)*.40+pk(f,3000,.7)*.10)*(.45+.55*a); tr=sum(ctone(d,97*h)*(1/h**.9) for h in range(1,9)); e=ctone(d,2310,vib=1.2,vf=1.5)*.5+ctone(d,3465,vib=1.6,vf=1.5)*.26+ctone(d,4630)*.12
    return sat(o*.95+w*.085+tr*.05+e*.022,1.5)
def birds():                                   # 飛び立つ鳥：いくつもの羽ばたきが重なり、遠ざかる。とぎれとぎれに、しゃがれた声
    d=5.2; n=int(SR*d); o=np.zeros(n); fl=[bp(nz(.13),R.uniform(200,380),R.uniform(1100,2100))*env(.13,.020,.030)+sweep(.13,R.uniform(180,240),95,.03)*env(.13,.010,.026)*1.3 for _ in range(24)]; fl=[x/np.abs(x).max() for x in fl]
    for i in range(36):
        t=min(2.4,R.exponential(.55)); f=R.uniform(6.2,8.); g=R.uniform(.25,1.)**1.4; b=t
        while t<d-.2: put(o,fl[R.integers(24)],t,g*np.exp(-(t-b)/1.5)*R.uniform(.7,1.)); t+=1/f*R.uniform(.93,1.07); f=max(3.4,f*.965)
    for t0,f0,g in ((.35,205,.5),(.95,232,.34),(1.5,190,.42),(2.35,218,.26),(3.2,200,.16)):
        q=R.uniform(.22,.34); t=T(q); ph=2*pi*np.cumsum(f0*(1-.22*t/q)*(1+.05*bp(nz(q),None,60)))/SR; v=sum(np.sin(ph*h)*(np.exp(-((f0*h-1050)/260)**2)+.7*np.exp(-((f0*h-1750)/330)**2)+.3*np.exp(-((f0*h-2700)/420)**2)+.10) for h in range(1,16)); v=(v+bp(nz(q),800,2600)*.8*(.4+.6*np.maximum(0,np.sin(ph*.5))))*np.sin(pi*np.minimum(1,t/q))**.6; put(o,v/np.abs(v).max(),t0,g)
    return valley(sat(o/np.abs(o).max(),1.3),d,.30,1.8,1500)
def wire():                                    # 張りつめた電線が切れる：はじける音、線を伝わって返ってくる「ピュン」、火花のジジッ
    d=1.9; n=int(SR*d); o=np.zeros(n); put(o,bp(nz(.05),900,9000)*env(.05,.0006,.007),0,1.1); put(o,sweep(.22,140,48,.05)*env(.22,.002,.06),0,.55)
    for t0,g,f1,k in ((.004,1.,5600,.045),(.118,.50,4300,.055),(.235,.30,3300,.065),(.355,.18,2500,.08),(.48,.10,1900,.09)):
        q=.34; t=T(q); f=f1*np.exp(-t/k)+260; ph=2*pi*np.cumsum(f)/SR; put(o,(np.sin(ph)+.35*np.sin(ph*1.51)+.18*np.sin(ph*2.03))*env(q,.002,.085),t0,g*.62)
    q=.75; t=T(q); a=np.abs(np.sin(2*pi*50*t))**5*(.35+.65*(np.repeat(R.random(int(q*38)+1),SR//38+1)[:len(t)]>.42)); put(o,bp(nz(q),1700,7800)*a*env(q,.004,.26),.02,.42)
    return valley(sat(o/np.abs(o).max(),1.4),d,.24,1.2,2600)
MK=[('nu_step',step,.98,None),('nu_roar',roar,.98,None),('nu_breath',breath,.8,None),('nu_rumL',rumL,.85,6.),('nu_heliL',heliL,.85,2.),('nu_birds',birds,.8,None),('nu_wire',wire,.85,None)] # 新しい音は後ろに足す（乱数の順番が変わると、前の音も変わる）
def enc(x,k='64k'): return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a',k,'-f','mp3','-'],input=np.clip(x,-1,1).astype(np.float32).tobytes(),capture_output=True).stdout
if __name__=='__main__':
    out,vo=sys.argv[1],sys.argv[2] if len(sys.argv)>2 else None; H={}; B=b''; W={}
    for k,f,pkv,L in MK:
        x=f(); x=x/np.abs(x).max()*pkv
        if L: x=loop(x)
        else: x[:64]*=np.linspace(0,1,64); x[-1600:]*=np.linspace(1,0,1600)
        W[k]=x; b=enc(x); H[k]=[len(B),len(b)]+([L] if L else []); B+=b; print(k,'%.1f秒'%(len(x)/SR),len(b),'大きさ %.2f'%np.sqrt((x*x).mean()))
    if vo:
        for f in sorted(os.listdir(vo)):
            if f.endswith('.mp3'): b=open(f'{vo}/{f}','rb').read(); H['v:'+f[:-4]]=[len(B),len(b)]; B+=b
    h=json.dumps(H,separators=(',',':')).encode(); open(out,'wb').write(struct.pack('<I',len(h))+h+B); print('合計',4+len(h)+len(B),'バイト',len(H),'個')
    if len(sys.argv)>3:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; fig,ax=plt.subplots(len(W),2,figsize=(15,2.6*len(W)))
        for a,(k,x) in zip(ax,W.items()): u=x[:SR//2] if k.endswith('heliL') else x[::16]; a[0].plot(np.arange(len(u))/(SR if k.endswith('heliL') else SR/16),u,lw=.4); a[0].set_title(k); a[1].specgram(x,NFFT=2048,noverlap=1500,Fs=SR,cmap='magma',vmin=-120,vmax=-30); a[1].set_ylim(0,4000)
        plt.tight_layout(); plt.savefig(sys.argv[3],dpi=55)

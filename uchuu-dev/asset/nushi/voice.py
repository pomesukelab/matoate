"""作戦26の無線の声。前からある台詞の声に、新しい台詞の声をそろえる。
   字を読むのは Open JTalk（Mei）。同じ文を Mei に読ませた声と、ゲームに入っている声（組み立てた index.html の audiodata）を
   1 コマずつ突き合わせて、人ごとに「Mei の声の形 → その人の声の形」と「高さの動き」を小さな計算で覚え、新しい文に当てはめる（分析と合成は WORLD）。
     python3 voice.py index.html 覚える [人…]        → /tmp/story/vc/<人>.pkl（学ぶのに使わなかった文での近さを出す）
     python3 voice.py index.html 作る 出力の場所      → <鍵>.mp3 と voice.json
     python3 voice.py index.html 直す 出力の場所      → 前からある台詞の作り直し（voice/fix.json）。できた物は voice/<鍵>.mp3 に置く
     27 番から先は、台本（game/sk_daihon.json）から：
     python3 voice.py 読み 28                          → 読み方の下見
     python3 voice.py index.html 作戦 28 声の場所      → <鍵>.mp3
     python3 voice.py まとめる 声の場所 ../../../uchuu/fp/nu/v28.bin
   人: O＝オペレーター H＝司令 D＝葛城 S＝佐伯 M＝マルコ A＝東 R＝リン。P＝回収ヘリの操縦士、C＝船長、G＝助けた人（新しい声。学ばずに高さと太さだけで作る）"""
import sys,re,json,base64,os,pickle,subprocess,numpy as np,pyopenjtalk,pyworld as pw
from scipy.signal import resample_poly,butter,sosfilt
from scipy.ndimage import gaussian_filter1d as G,uniform_filter1d as U
from multiprocessing import Pool
SR=16000; HOP=5.; ND=28; WK='/tmp/story/vc/'; os.makedirs(WK,exist_ok=True)
RANGE={'O':(85,270),'H':(85,270),'D':(130,400),'S':(80,330),'M':(80,380),'A':(90,360),'R':(130,420)}
FM={'O':.86,'H':.70,'D':.84,'S':.78,'M':.76,'A':.78,'R':.96}
def game(p):
    s=open(p,encoding='utf-8').read(); i=s.index('id="audiodata">')+len('id="audiodata">'); V=json.loads(s[i:s.index('</script>',i)])['v']
    M=json.loads(re.search(r'const MISSIONS=(\[.*?\]);\n',s,re.S).group(1)); K={}
    for n,q in enumerate(M):
        for k,e in (('open','op'),('close','cl')):
            for a,(w,t) in enumerate(q.get(k,[])):
                if f'{e}_{n}_{a}' in V: K.setdefault(w,[]).append((f'{e}_{n}_{a}',t))
    for k,t in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voice','lines.json'),encoding='utf-8')).items():
        if k in V: K.setdefault(k.split('_')[2],[]).append((k,t))
    return V,K
def dec(b): p=subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ac','1','-ar',str(SR),'-'],input=base64.b64decode(b),capture_output=True).stdout; return np.frombuffer(p,np.float32).astype(np.float64)
def mei(t):
    x,sr=pyopenjtalk.tts(t); x=np.asarray(x,np.float64); x/=np.abs(x).max(); return resample_poly(x,1,sr//SR)*.8
def ana(x,lo,hi):
    f0,ti=pw.harvest(x,SR,f0_floor=lo,f0_ceil=hi,frame_period=HOP); f0=pw.stonemask(x,f0,ti,SR); sp=pw.cheaptrick(x,f0,ti,SR); ap=pw.d4c(x,f0,ti,SR); return f0,sp,ap
def code(sp): return pw.code_spectral_envelope(np.ascontiguousarray(sp),SR,ND)
def lf(f0):          # 声の出ていない所をつないだ、なめらかな高さ（対数）
    on=f0>0; i=np.arange(len(f0)); return np.interp(i,i[on],np.log(f0[on])) if on.any() else np.zeros(len(f0)),on
BF=np.geomspace(250,4600,24)
def feat(sp,fm=1.):
    S=np.log(sp+1e-14); f=np.arange(S.shape[1])*SR/2/(S.shape[1]-1); F=np.stack([S[:,max(0,np.abs(f-b/fm).argmin()-2):np.abs(f-b/fm).argmin()+3].mean(1) for b in BF],1); e=F.mean(1); return F-F.mean(1,keepdims=True),e
def dtw(A,C):
    A=A-A.mean(0); C=C-C.mean(0); D=np.sqrt(np.maximum((A*A).sum(1)[:,None]+(C*C).sum(1)[None]-2*A@C.T,0)/A.shape[1]); n,m=D.shape; T=np.full((n+1,m+1),1e9); T[0,0]=0
    for i in range(n):
        a=T[i,:-1]; b=T[i,1:]+.2; q=D[i]+np.minimum(a,b); r=T[i+1]
        for j in range(m): v=D[i,j]+r[j]+.2; r[j+1]=q[j] if q[j]<v else v
    i,j=n,m; P=[]
    while i and j:
        P.append((i-1,j-1)); q=np.argmin((T[i-1,j-1],T[i-1,j]+.2,T[i,j-1]+.2)); i,j=(i-1,j-1) if q==0 else (i-1,j) if q==1 else (i,j-1)
    return np.array(P[::-1])
def ctx(c,k=(-6,-3,0,3,6)): n=len(c); i=np.arange(n); return np.concatenate([c[np.clip(i+d,0,n-1)] for d in k],1)
def fctx(f0,c0):     # 高さを決めるための材料：Mei の高さの前後、文の中の位置、声の有る無し
    l,on=lf(f0); l=l-l[on].mean() if on.any() else l; s=G(l,3); n=len(l); i=np.arange(n); v=c0>c0.max()-7; seg=np.zeros(n); rem=np.zeros(n); a=0; g=G(v.astype(float),2)>.2
    j=0
    while j<n:
        if g[j]:
            k=j
            while k<n and g[k]: k+=1
            seg[j:k]=(i[j:k]-j)*HOP/1000; rem[j:k]=(k-i[j:k])*HOP/1000; j=k
        else: j+=1
    return np.stack([s[np.clip(i+d,0,n-1)] for d in (-60,-40,-24,-12,-5,0,5,12,24,40,60)]+[np.minimum(seg,2),np.minimum(rem,2),i/n,on.astype(float)],1)
def pair(a):
    w,k,t,b=a; y=dec(b)
    if w=='H': y=y[int(.40*SR):]
    x=mei(t); fx,sx,ax=ana(x,90,700); fy,sy,ay=ana(y,*RANGE[w]); Fx,ex=feat(sx,FM[w]); Fy,ey=feat(sy); ia=np.nonzero(ex>ex.max()-9.5)[0]; ib=np.nonzero(ey>ey.max()-9.5)[0]
    P=dtw(Fx[ia][::2],Fy[ib][::2]); ia=ia[::2][P[:,0]]; ib=ib[::2][P[:,1]]; cx,cy=code(sx),code(sy); 
    return dict(k=k,X=ctx(cx)[ia],x0=cx[ia],Y=cy[ib],F=fctx(fx,cx[:,0])[ia],fx=fx[ia],fy=fy[ib],ay=ay[ib].mean(1),ax=ax[ia].mean(1),sp=len(ia)and(ib[-1]-ib[0])/max(1,ia[-1]-ia[0]))
def learn(w,V,K,pool):
    from sklearn.neural_network import MLPRegressor
    L=[(w,k,t,V[k]) for k,t in K[w] if len(t)>7][:90]; R=pool.map(pair,L,chunksize=2); te=R[::9]; tr=[r for i,r in enumerate(R) if i%9]; cat=lambda R,k:np.concatenate([r[k] for r in R])
    X,Y=cat(tr,'X'),cat(tr,'Y'); mx,sx,my,sy=X.mean(0),X.std(0)+1e-6,Y.mean(0),Y.std(0)+1e-6
    net=MLPRegressor(hidden_layer_sizes=(160,160),alpha=.02,batch_size=256,learning_rate_init=1.5e-3,max_iter=60,early_stopping=True,n_iter_no_change=6,random_state=1).fit((X-mx)/sx,(Y-my)/sy)
    mcd=lambda a,b:float((10/np.log(10)*np.sqrt(2*((a[:,1:]-b[:,1:])**2).sum(1))).mean()); Xe,Ye=cat(te,'X'),cat(te,'Y'); Pe=net.predict((Xe-mx)/sx)*sy+my; base=cat(te,'x0')-cat(tr,'x0').mean(0)+my
    F,fx,fy=cat(tr,'F'),cat(tr,'fx'),cat(tr,'fy'); u=(fx>0)&(fy>0); lm=np.log(fy[u]); mu=np.median(lm); u2=np.abs(np.log(np.maximum(fy,1))-mu)<.62; u=u&u2; ly=np.log(fy[u]); m0,s0=ly.mean(),ly.std(); mf,sf=F.mean(0),F.std(0)+1e-6
    nf=MLPRegressor(hidden_layer_sizes=(48,48),alpha=.3,batch_size=256,learning_rate_init=1.5e-3,max_iter=60,early_stopping=True,n_iter_no_change=6,random_state=1).fit((F[u]-mf)/sf,(ly-m0)/s0)
    Fe,ex,ey=cat(te,'F'),cat(te,'fx'),cat(te,'fy'); v=(ex>0)&(ey>0)&(np.abs(np.log(np.maximum(ey,1))-mu)<.62); pr=nf.predict((Fe[v]-mf)/sf); c1=np.corrcoef(pr,np.log(ey[v]))[0,1]; c0=np.corrcoef(np.log(ex[v]),np.log(ey[v]))[0,1]
    gv=np.sqrt(Ye.var(0)/np.maximum(Pe.var(0),1e-9)); spd=float(np.median([r['sp'] for r in R])); uv=(cat(tr,'fx')>0)==(cat(tr,'fy')>0)
    o=dict(net=net,mx=mx,sx=sx,my=my,sy=sy,nf=nf,mf=mf,sf=sf,m0=m0,s0=s0,gv=gv,spd=spd,pv=float(pr.std()),ayv=float(np.median(cat(tr,'ay')[cat(tr,'fy')>0])),axv=float(np.median(cat(tr,'ax')[cat(tr,'fx')>0]))); pickle.dump(o,open(WK+w+'.pkl','wb'))
    print(w,'文 %d'%len(R),'コマ %d'%len(X),'ちがい（dB）何もしない %.2f → 覚えたあと %.2f'%(mcd(base,Ye),mcd(Pe,Ye)),'高さの動きの一致 %.2f → %.2f'%(c0,c1),'平均 %.0fHz 幅 %.2f'%(np.exp(m0),s0),'長さ %.2f'%spd,'有声の一致 %.2f'%uv.mean(),flush=True)
# ---- 新しい台詞を作る
READ=[('下に入れ', '下にはいれ'), ('並べて', 'ならべて'), ('もう空だ', 'もうカラだ'), ('灯り', '明かり'), ('山が…動いてるぞ', 'やまが…動いてるぞ'), ('嫌いだ', 'きらいだ'), ('いちばん', '一番'), ('千年分', 'せんねんぶん'), ('千年前', 'せんねんまえ'), ('開いてます', 'あいてます'), ('二分の遅れ', 'にふんの遅れ'), ('五分の遅れ', 'ごふんの遅れ'), ('六時五分', '六時ごふん'), ('描いたように', 'かいたように'), ('描かせている', 'かかせている'), ('墓穴', 'はかあな'), ('埋めろ', 'うめろ'), ('光が…', 'ひかりが…'), ('八か所', 'はっかしょ'), ('白鷺町', 'しらさぎちょう'), ('地面の下で', '地面のしたで')]
# 気持ち：高さ、速さ、抑揚、息の多さ（0〜1）、大きさ
MOOD={'cm_25_1_0':(1.07,1.10,1.25,0,1),'cm_25_1_1':(.97,.94,1.05,.10,.9),'cm_25_1_2':(1.03,1.0,1.15,.12,.95),'cm_25_2_0':(.96,.92,.95,.15,.88),'cm_25_2_1':(.96,.93,1.0,.12,.88),
 'cm_25_3_0':(1.02,.86,1.1,.30,.86),'cm_25_3_1':(1.10,1.12,1.35,0,1),'cm_25_3_2':(1.12,1.05,1.4,0,1),'cm_25_4_0':(1.12,1.12,1.35,0,1),'cm_25_4_1':(1.10,1.10,1.3,0,1),'cm_25_4_2':(1.12,1.14,1.3,0,1),
 'cm_25_5_0':(1.06,1.10,1.2,0,1),'cm_25_6_0':(1.08,1.06,1.3,.08,1),'cm_25_6_1':(1.0,.95,1.15,.12,.92),'cm_25_7_1':(1.06,1.06,1.2,0,1),'cm_25_9_1':(.97,.82,.95,.42,.78),'cm_25_9_2':(1.0,.84,1.0,.40,.80),
 'cm_25_10_0':(.95,.86,.95,.25,.84),'cm_25_11_0':(1.02,.97,1.2,.12,.95),'op_25_1':(1,.97,1.05,0,1),'cl_25_0':(.98,.92,1.0,.08,.95),'cl_25_1':(1,.94,1.05,.05,.95),'cl_25_2':(1.03,.96,1.25,0,1),
 # 27 番
 'op_26_0':(1.0,.98,1.05,0,.96),'op_26_1':(.98,.90,1.05,.18,.88),
 'cm_26_1_0':(1.03,1.02,1.2,.06,.95),'cm_26_1_1':(1.03,1.0,1.2,0,1),'cm_26_1_2':(1.04,1.04,1.15,0,1),
 'cm_26_2_0':(1.02,1.02,1.15,0,1),'cm_26_3_0':(1.08,1.10,1.25,0,1),'cm_26_4_0':(1.09,1.06,1.3,0,1),
 'cm_26_5_0':(.96,.90,.95,.16,.88),'cm_26_5_1':(.95,.90,1.05,.14,.88),'cm_26_6_0':(.98,.90,1.0,.16,.88),'cm_26_6_1':(1.08,1.08,1.25,0,1),
 'cm_26_7_0':(.98,.84,1.0,.32,.82),'cm_26_7_1':(1.0,.92,1.1,.12,.92),'cm_26_8_0':(1.05,1.02,1.2,.04,.98),'cm_26_8_1':(.99,.95,1.1,0,1),'cm_26_8_2':(.96,.92,1.05,.10,.92),
 'cm_26_9_0':(1.10,1.12,1.3,0,1),'cm_26_10_0':(1.10,1.10,1.3,0,1),'cm_26_11_0':(1.0,.84,1.05,.34,.82),
 'cm_26_12_0':(.97,.90,1.05,.24,.86),'cm_26_12_1':(.94,.92,1.0,.16,.86),'cm_26_12_2':(.92,.84,1.0,.42,.80),'cm_26_13_0':(.94,.90,1.0,.30,.82),
 'cm_26_14_0':(.98,.80,1.0,.42,.78),'cm_26_14_1':(.95,.90,1.05,.12,.88),
 'cl_26_0':(1.0,.93,1.05,.08,.94),'cl_26_1':(.98,.94,1.05,.08,.94),'cl_26_2':(.93,.86,1.0,.06,.96),'cm_26_15_0':(1.10,1.02,1.3,.05,1),'cm_26_16_0':(1.14,1.14,1.35,0,1),
 # 32 番
 'op_31_0':(.98,.95,1.0,.05,.94),'op_31_1':(.95,.90,1.0,.14,.90),'cm_31_1_0':(1.08,1.04,1.35,.08,1),'cm_31_1_1':(1.06,1.0,1.35,.04,1),
 'cm_31_2_0':(1.0,1.0,1.05,0,.96),'cm_31_3_0':(.95,.90,1.0,.25,.84),'cm_31_4_0':(.93,.84,.9,.22,.86),'cm_31_5_0':(1.06,1.04,1.25,0,1),
 'cm_31_6_0':(1.05,1.04,1.3,.05,1),'cm_31_6_1':(1.06,1.08,1.2,0,1),'cm_31_6_2':(1.0,.93,1.08,.06,.95),'cm_31_7_0':(1.12,1.12,1.35,0,1),'cm_31_8_0':(1.10,1.08,1.3,.04,1),
 'cm_31_9_0':(.98,.94,1.05,.08,.94),'cm_31_10_0':(.94,.86,.95,.20,.86),'cm_31_11_0':(.95,.88,1.0,.16,.88),'cm_31_11_1':(.93,.86,.95,.18,.88),'cm_31_11_2':(.92,.84,.95,.06,.95),
 'cm_31_12_0':(.90,.82,.9,.30,.82),'cm_31_13_0':(.94,.86,1.0,.32,.82),'cm_31_13_1':(.94,.90,1.0,.25,.84),'cm_31_14_0':(1.02,.96,1.15,.04,.96),
 'cm_31_15_0':(.94,.84,1.0,.42,.78),'cm_31_16_0':(1.04,1.04,1.15,.06,.98),'cm_31_17_0':(1.12,1.14,1.35,0,1),'cm_31_18_0':(1.03,.98,1.2,.04,.97),
 'cm_31_19_0':(1.0,.84,.9,.35,.85),'cm_31_19_1':(.98,.88,1.05,.18,.88),'cl_31_0':(1.03,.94,1.2,.06,.97),'cl_31_1':(.93,.86,.95,.18,.88),'cl_31_2':(.92,.84,.95,.06,.95),
 # 33 番
 'op_32_0':(1.0,.98,1.05,.05,.96),'op_32_1':(.95,.88,.95,.06,.95),'cm_32_1_0':(1.03,1.0,1.15,.04,.98),'cm_32_2_0':(.97,.92,1.05,.12,.92),
 'cm_32_3_0':(.96,.92,1.0,.16,.90),'cm_32_4_0':(.98,.98,1.1,.10,.92),'cm_32_5_0':(1.09,1.10,1.3,0,1),'cm_32_6_0':(1.10,1.08,1.35,0,1),
 'cm_32_7_0':(1.05,1.08,1.25,.02,1),'cm_32_8_0':(.97,.84,.95,.35,.85),'cm_32_9_0':(1.05,1.0,1.2,.04,.98),'cm_32_10_0':(.98,.92,1.05,.12,.94),
 'cm_32_11_0':(.95,.88,1.0,.16,.92),'cm_32_12_0':(1.02,.96,1.1,.07,.96),'cm_32_13_0':(.99,.94,1.05,.10,.94),'cm_32_14_0':(.98,.92,1.05,.12,.94),
 'cm_32_15_0':(1.05,1.06,1.2,.02,1),'cm_32_16_0':(1.10,1.12,1.35,0,1),'cm_32_17_0':(.99,.93,1.05,.08,.95),'cl_32_0':(1.0,.95,1.0,.06,1),'cl_32_1':(.97,.86,1.0,.20,.88),'cl_32_2':(.97,.90,.95,.06,1),
 # 34 番
 'op_33_0':(1,.98,1.05,.05,.95),'op_33_1':(.96,.92,1,.05,.95),'cm_33_1_0':(1,1,1.1,0,.95),'cm_33_2_0':(.95,.86,1,.08,.95),'cm_33_2_1':(1.03,.94,1.15,.12,.93),'cm_33_2_2':(.94,.84,.9,.1,.92),'cm_33_2_3':(.97,.93,1.05,.12,.93),
 'cm_33_3_0':(1.04,1,1.15,.05,.97),'cm_33_4_0':(1.04,.95,1.2,.12,.95),'cm_33_5_0':(1.1,1.06,1.35,0,1),'cm_33_5_1':(1.1,1.1,1.35,0,1),'cm_33_6_0':(1.03,.94,1.15,.12,.93),'cm_33_7_0':(1.03,.94,1.15,.12,.93),'cm_33_8_0':(1.03,.94,1.15,.12,.93),
 'cm_33_9_0':(1.03,.94,1.15,.12,.93),'cm_33_10_0':(1.05,1.04,1.2,.04,.97),'cm_33_11_0':(1.06,1.1,1.25,0,1),'cm_33_12_0':(1.05,1.06,1.2,0,1),'cm_33_13_0':(1,1,1.05,.03,.95),'cm_33_14_0':(1.02,1,1.15,.04,.96),'cm_33_15_0':(1.04,1.05,1.2,0,1),
 'cm_33_16_0':(1.1,1.12,1.35,0,1),'cm_33_17_0':(1.08,1.08,1.3,0,1),'cm_33_18_0':(1.1,1.1,1.35,0,1),'cm_33_19_0':(.95,.86,.95,.1,.92),'cm_33_19_1':(.98,.9,1,.2,.88),'cm_33_19_2':(.96,.92,1,.12,.92),'cm_33_19_3':(.95,.85,.95,.15,.9),
 'cm_33_27_0':(1,.93,1.08,.12,.93),'cm_33_27_1':(.95,.84,.95,.16,.9),'cm_33_28_0':(1,.95,1.1,.15,.9),'cm_33_29_0':(1.02,.95,1.15,.15,.92),'cm_33_30_0':(.97,.88,1,.25,.88),'cm_33_31_0':(.96,.88,1,.2,.88),'cm_33_31_1':(.97,.86,1,.3,.85),
 'cm_33_32_0':(1.03,1,1.1,.03,.96),'cm_33_33_0':(1.09,1.08,1.3,0,1),'cm_33_34_0':(.95,.88,1,.15,.92),'cm_33_36_0':(1.05,1.06,1.2,0,.98),'cm_33_37_0':(1.05,1.06,1.2,0,.98),'cm_33_38_0':(1.04,1.05,1.2,0,1),'cl_33_0':(.95,.86,.98,.12,.92),
 'cl_33_1':(1,.93,1.08,.12,.93),'cl_33_2':(.95,.84,.95,.16,.9),'cm_33_20_0':(.95,.86,.98,.12,.92),'cm_33_21_0':(.95,.86,.98,.12,.92),'cm_33_22_0':(.95,.86,.98,.12,.92),'cm_33_23_0':(.95,.86,.98,.12,.92),'cm_33_24_0':(.95,.86,.98,.12,.92),
 'cm_33_25_0':(.95,.86,.98,.12,.92),'cm_33_26_0':(.95,.86,.98,.12,.92),'cm_33_35_0':(.95,.86,.98,.12,.92),
 # 35 番
 'op_34_0':(1,.97,1.05,.06,.94),'op_34_1':(.95,.90,1,.10,.92),'cm_34_1_0':(.99,.92,1.08,.18,.90),'cm_34_2_0':(.98,.90,1,.14,.92),'cm_34_3_0':(.96,.92,1,.10,.93),'cm_34_3_1':(.96,.95,1,.04,.97),
 'cm_34_4_0':(1.08,1.08,1.3,0,1),'cm_34_5_0':(1,1,1.08,.02,.96),'cm_34_5_1':(1.01,1,1.08,.03,.96),'cm_34_6_0':(.99,.91,1.02,.16,.91),'cm_34_6_1':(.96,.95,1.02,.03,.97),
 'cm_34_7_0':(1.05,1.04,1.2,.03,.98),'cm_34_7_1':(1,.98,1.12,.04,.97),'cm_34_7_2':(.98,.94,1,.10,.93),'cm_34_8_0':(1.03,.94,1.15,.12,.94),'cm_34_8_1':(1,.97,1.08,.06,.95),'cm_34_8_2':(.98,1,1.08,0,1),
 'cm_34_9_0':(.95,.88,.95,.20,.88),'cm_34_10_0':(1.02,1.02,1.12,.02,.97),'cm_34_11_0':(1.07,1.04,1.28,.03,1),'cm_34_12_0':(1.03,1.02,1.15,.02,.97),'cm_34_13_0':(.93,.84,.92,.28,.85),
 'cm_34_14_0':(.97,.84,1,.34,.84),'cm_34_15_0':(.98,.88,1.02,.22,.88),'cm_34_16_0':(.97,.86,1,.20,.90),'cm_34_16_1':(.96,.90,.98,.06,.96),'cm_34_17_0':(1.08,1.08,1.3,0,1),
 'cm_34_18_0':(1.03,.98,1.15,.05,.97),'cm_34_19_0':(1.03,.94,1.15,.08,.95),'cm_34_19_1':(.95,.88,.95,.15,.92),'cm_34_20_0':(.98,1.02,1.08,0,1),'cm_34_21_0':(.98,.88,1,.25,.87),
 'cm_34_21_1':(.94,.88,.92,.18,.89),'cm_34_22_0':(1.01,1,1.1,.02,.96),'cl_34_0':(.99,.91,1.04,.14,.92),'cl_34_1':(.97,.87,.98,.20,.89),'cl_34_2':(.95,.82,.95,.35,.84),
 # 36 番
 'op_35_0':(1,.97,1.06,.05,.95),'op_35_1':(.96,.90,1,.10,.93),'cm_35_1_0':(.99,.93,1.05,.10,.94),'cm_35_1_1':(.99,.97,1.05,.02,.97),'cm_35_2_0':(1.14,1.14,1.35,0,1),'cm_35_2_1':(1.04,1.03,1.12,0,1),
 'cm_35_3_0':(1.03,1.02,1.15,.03,.97),'cm_35_4_0':(.97,.90,1,.14,.92),'cm_35_5_0':(1.15,1.15,1.35,0,1),'cm_35_6_0':(1.08,1.06,1.3,.02,1),'cm_35_6_1':(1.02,.90,1.15,.18,.92),'cm_35_7_0':(1.10,1.06,1.3,.03,1),
 'cm_35_8_0':(1.01,1.02,1.08,0,1),'cm_35_8_1':(1.02,1,1.1,.03,.96),'cm_35_9_0':(.98,.86,1.02,.20,.88),'cm_35_9_1':(.94,.84,.95,.34,.85),'cm_35_10_0':(.98,.90,1.05,.16,.90),'cm_35_10_1':(.95,.90,.98,.08,.94),
 'cm_35_11_0':(1.04,1.02,1.18,.05,.97),'cm_35_11_1':(1,1,1.05,0,1),'cm_35_12_0':(1.07,1.02,1.25,.03,1),'cm_35_13_0':(1.02,.97,1.1,.06,.95),'cm_35_13_1':(1.02,.97,1.1,.06,.95),'cm_35_13_2':(1.02,.97,1.1,.06,.95),'cm_35_13_3':(1.02,.97,1.1,.06,.95),
 'cm_35_14_0':(.97,.94,1,.06,.96),'cm_35_15_0':(1.12,1.12,1.35,0,1),'cm_35_16_0':(1.12,1.14,1.3,0,1),'cm_35_17_0':(1.02,1.02,1.1,.05,.96),'cm_35_18_0':(.97,.90,1.05,.10,.93),'cm_35_18_1':(1.07,1.05,1.28,.02,1),
 'cm_35_19_0':(.96,.87,.98,.20,.89),'cm_35_20_0':(.93,.82,.92,.24,.87),'cm_35_21_0':(.98,.92,1,.10,.92),'cm_35_21_1':(.98,.92,1,.10,.92),'cm_35_21_2':(.98,.92,1,.10,.92),'cm_35_21_3':(.98,.92,1,.10,.92),
 'cm_35_22_0':(.95,.90,.96,.10,.93),'cm_35_22_1':(.95,.85,.95,.24,.87),'cm_35_23_0':(1,.94,1.02,.10,1),'cm_35_23_1':(1.02,.96,1.15,.08,1),'cm_35_23_2':(1,.98,1.05,.04,1),'cm_35_23_3':(.98,.92,1,.12,1),
 'cm_35_24_0':(1.01,.98,1.08,.05,.95),'cm_35_25_0':(1.03,1.04,1.15,.02,.97),'cm_35_26_0':(1.10,1.08,1.3,0,1),'cm_35_27_0':(1.05,1.02,1.18,.03,.98),'cm_35_28_0':(1.03,1.01,1.15,.03,.97),'cl_35_0':(1.01,.95,1.08,.08,.95),'cl_35_1':(.95,.86,.95,.14,.90),'cl_35_2':(.93,.82,.95,.34,.84),
 # 37 番
 'op_36_0':(.98,.95,1.05,.1,.93),'op_36_1':(.97,.94,1.05,.05,.96),'cm_36_1_0':(1,.98,1.1,.03,1),'cm_36_1_1':(.98,.88,1.02,.2,.89),'cm_36_1_2':(.96,.93,1,.08,.95),'cm_36_2_0':(.98,.91,1.02,.12,.93),'cm_36_3_0':(1.05,1,1.25,.05,.98),
 'cm_36_4_0':(1,.92,1.05,.12,.93),'cm_36_5_0':(1,.84,1.1,.28,.88),'cm_36_6_0':(1,1,1.08,.03,.96),'cm_36_6_1':(.98,1,1.05,.02,.98),'cm_36_7_0':(1.05,1.06,1.2,.02,.98),'cm_36_8_0':(1.05,1.02,1.2,.03,.98),'cm_36_8_1':(1.03,1.04,1.15,0,1),
 'cm_36_9_0':(1.03,1,1.15,.04,.97),'cm_36_9_1':(.95,.92,1,.06,.97),'cm_36_10_0':(1,.96,1.1,.1,1),'cm_36_11_0':(1.05,1.04,1.2,.02,.98),'cm_36_12_0':(1.05,1,1.2,.05,.97),'cm_36_12_1':(.97,.93,1.05,.08,.96),'cm_36_13_0':(.95,.88,1,.14,.93),
 'cm_36_14_0':(1.04,1.03,1.15,.02,.97),'cm_36_15_0':(1.07,1.06,1.25,.02,.98),'cm_36_16_0':(.98,.91,1.02,.12,.93),'cm_36_17_0':(.98,.91,1.02,.12,.93),'cm_36_18_0':(.98,.91,1.02,.12,.93),'cm_36_19_0':(.98,.91,1.02,.12,.93),'cm_36_20_0':(1,.92,1.05,.12,.93),
 'cm_36_21_0':(1,.92,1.05,.12,.93),'cm_36_22_0':(1,.92,1.05,.12,.93),'cm_36_23_0':(1,.92,1.05,.12,.93),'cm_36_24_0':(1,.92,1.05,.12,.93),'cm_36_25_0':(1,.92,1.05,.12,.93),'cm_36_26_0':(1,.92,1.05,.12,.93),'cm_36_27_0':(1,.92,1.05,.12,.93),
 'cm_36_28_0':(1,.92,1.05,.12,.93),'cm_36_29_0':(.96,.86,.98,.2,.9),'cm_36_30_0':(.93,.86,.92,.16,.92),'cm_36_30_1':(.97,.86,1,.28,.87),'cm_36_30_2':(.92,.82,.92,.26,.88),'cm_36_31_0':(.97,.94,1,.05,.97),'cm_36_31_1':(.98,.9,1,.12,.93),
 'cm_36_31_2':(.92,.84,.94,.18,.91),'cm_36_32_0':(.95,.9,1,.12,.94),'cm_36_33_0':(1.05,1.03,1.25,.05,.97),'cm_36_34_0':(1.03,1.02,1.12,.03,.97),'cm_36_35_0':(1.05,1,1.25,.06,.97),'cm_36_36_0':(.98,.9,1.08,.16,.92),'cm_36_37_0':(1,.92,1.05,.12,.93),
 'cm_36_38_0':(1.05,1.02,1.18,.03,.97),'cm_36_39_0':(.96,.9,1,.08,.96),'cm_36_39_1':(.97,.92,1.05,.08,.95),'cl_36_0':(1,.93,1.08,.1,.94),'cl_36_1':(.93,.84,.95,.18,.9),'cl_36_2':(.98,.9,1,.14,.92)}
# 同じ「助けた人」でも、ちがう場所のちがう人は、声の高さと太さを変える。{rad:1} は、無線ごしの声
VO2={'cm_36_10_0':dict(f=204.,s=.19,fm=.97,spd=.97),             # 弾の箱を渡した人（37 番）
 'cm_35_7_0':dict(f=139.,s=.22,fm=.80,spd=.90),                 # バスの運転手
 'cm_35_23_0':dict(f=196.,s=.15,fm=.95,spd=1.0,rad=1),              # 病院の人
 'cm_35_23_1':dict(f=222.,s=.18,fm=1.0,spd=.98,rad=1),              # 学校の先生
 'cm_35_23_2':dict(f=118.,s=.17,fm=.79,spd=.94,rad=1),              # 駅の人
 'cm_35_23_3':dict(f=97.,s=.14,fm=.75,spd=1.06,rad=1)}              # 工場の人
VOI={'P':dict(f=128.,s=.19,fm=.83,spd=.86),  # 回収ヘリの操縦士（低めで早口、機内の無線）
 'C':dict(f=101.,s=.15,fm=.78,spd=1.0),       # 第二船の船長（低く、落ちついた声。船の無線。33 番）
 'G':dict(f=116.,s=.16,fm=.81,spd=1.04)}      # 助けた人（年をとった男の人。ぼんやりした、かすれた声。32 番）
LEV={'O':.246,'H':.224,'D':.165,'S':.132,'M':.127,'A':.132,'R':.145,'P':.21,'C':.19,'G':.120}   # 声の出ている所の大きさ（前からある声を測った値）
def warp(sp,fm): n=sp.shape[1]; k=np.minimum(np.arange(n)/fm,n-1); i=k.astype(int); w=k-i; j=np.minimum(i+1,n-1); L=np.log(sp+1e-16); return np.exp(L[:,i]*(1-w)+L[:,j]*w)
def res(a,n):                                 # コマの数を n に（時間の伸び縮み）
    t=np.linspace(0,len(a)-1,n); i=t.astype(int); j=np.minimum(i+1,len(a)-1); w=(t-i).reshape((-1,)+(1,)*(a.ndim-1)); return a[i]*(1-w)+a[j]*w
def say(a):
    key,w,t,sq=a; o=pickle.load(open(WK+w+'.pkl','rb')) if w not in VOI else None; q,v,ex,br,lv=MOOD.get(key,(1,1,1,0,1)); 
    for x,y in READ: t=t.replace(x,y)
    x=mei(t); f0,sp,ap=ana(x,90,700); c=code(sp); l,on=lf(f0); l=G(l,1.2); m=l[on].mean(); sd=l[on].std(); act=c[:,0]>c[:,0].max()-10; ga=np.clip(G(act.astype(float),2.5)*1.6,0,1)
    if o:
        Y=o['net'].predict((ctx(c)-o['mx'])/o['sx'])*o['sy']+o['my']; mu=Y[act].mean(0); gv=np.clip(o['gv'],1,1.35); gv[0]=1.; Y=mu+(Y-mu)*gv; Y=G(Y,.7,axis=0); S=pw.decode_spectral_envelope(np.ascontiguousarray(Y),SR,(sp.shape[1]-1)*2); base,rng,spd=o['m0'],min(o['s0'],.23),o['spd']; dap=np.clip(o['ayv']-o['axv'],0,.25)
    else: z=VO2.get(key) or VOI[w]; S=warp(sp,z['fm']); base,rng,spd=np.log(z['f']),z['s'],z['spd']; dap=.05
    F=np.exp(base+np.log(q)+(l-m)*(rng/sd)*ex)*on; A=np.clip(ap+(1-ap)*(dap+br*.75),0,1)
    n=max(8,int(len(F)*spd/v)); t_=np.linspace(0,len(F)-1,n); F2=np.where(on[np.round(t_).astype(int)],np.exp(np.interp(t_,np.arange(len(F)),base+np.log(q)+(l-m)*(rng/sd)*ex)),0.); S=np.exp(res(np.log(S+1e-16),n)); A=np.clip(res(A,n),0,1); ga=np.interp(t_,np.arange(len(ga)),ga)
    y=pw.synthesize(np.ascontiguousarray(F2),np.ascontiguousarray(S),np.ascontiguousarray(A),SR,HOP); y=y[:n*int(SR*HOP/1000)]; g=np.interp(np.arange(len(y)),np.arange(n)*SR*HOP/1000,ga); y=y*g; y/=np.sqrt((y[g>.5]**2).mean())+1e-9
    # 前からある声と同じくらいに、山をつぶして大きさをそろえる
    rad=VO2.get(key,{}).get('rad'); lo=340 if w in 'PC' or rad else 120; B=butter(2,lo,'high',fs=SR,output='sos'); y=sosfilt(B,y); y=sosfilt(butter(2,3400 if w in 'PC' or rad else 6400,'low',fs=SR,output='sos'),y)
    y=np.tanh(y*.55); i=np.nonzero(g>.1)[0]; y=y[max(0,i[0]-480):i[-1]+2400]; r=np.random.default_rng(len(t))
    if w=='P':
        T=np.arange(len(y)+3200)/SR; y=np.concatenate([np.zeros(1600),y,np.zeros(1600)]); rot=U(r.standard_normal(len(T)),14)*(.55+.45*np.maximum(0,np.sin(2*np.pi*17.5*T))**3)*.30; y=np.tanh((y*1.3+rot)*1.4)/1.4; ed=np.minimum(1,np.minimum(np.arange(len(T)),len(T)-1-np.arange(len(T)))/700.); y=y*ed
    elif w=='C' or rad: y=np.concatenate([np.zeros(1300),y,np.zeros(2200)]); ns=U(r.standard_normal(len(y)),5)*.055*(1+.5*U(r.standard_normal(len(y)),900)*30*.5); ed=np.minimum(1,np.minimum(np.arange(len(y)),len(y)-1-np.arange(len(y)))/260.); y=np.tanh((y*1.35+ns)*1.35)/1.35*ed   # 船の無線：せまい帯の声と、うすい雑音。話し終わると、ぷつりと切れる
    else: y=np.concatenate([y,np.zeros(400)]); y=y+r.standard_normal(len(y))*.0006
    e=np.sqrt(np.maximum(U(y*y,1600),0)); y*=LEV[w]*lv/np.sqrt((y[e>e.max()*.12]**2).mean()); y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.3*np.tanh((np.abs(y)-.6)/.3)),y)
    if w=='H': y=np.concatenate([sq,y])
    return key,subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','32k','-f','mp3','-'],input=np.clip(y,-1,1).astype(np.float32).tobytes(),capture_output=True).stdout,len(y)/SR
def make(V,out,pool,only=None,src='new.json'):
    os.makedirs(out,exist_ok=True); sq=dec(V['op_0_1'])[:int(.385*SR)]; L=[(k,w,t,sq) for k,w,t in (src if isinstance(src,list) else json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voice',src),encoding='utf-8'))) if not only or re.search(only,k)]; tot=0
    for k,b,d in pool.imap(say,L): open(f'{out}/{k}.mp3','wb').write(b); tot+=len(b); print(k,'%.2f秒'%d,len(b))
    print('合計',tot)
# ---- 27 番から先：台本（game/sk_daihon.json）から、作戦 n の無線の一覧を作る。声は、作戦ごとに 1 つのファイル v27.bin にまとめる（読むのは part_sk.js の skVoice）
def daihon(n):
    d=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game/sk_daihon.json'),encoding='utf-8'))[str(n)]; m=n-1
    return [[f'op_{m}_{k}',w,t] for k,(w,t) in enumerate(d['open'])]+[[f'cm_{m}_{i+1}_{k}',q[0],q[1]] for i,g in enumerate(d['say']) for k,q in enumerate(g)]+[[f'cl_{m}_{k}',w,t] for k,(w,t) in enumerate(d['close'])]
def pack(d,out):
    import struct
    H={}; B=b''
    for f in sorted(os.listdir(d)):
        if f.endswith('.mp3'): b=open(os.path.join(d,f),'rb').read(); H[f[:-4]]=[len(B),len(b)]; B+=b
    h=json.dumps(H,separators=(',',':')).encode(); open(out,'wb').write(struct.pack('<I',len(h))+h+B); print(out,len(H),'個',4+len(h)+len(B),'バイト')
def yomi(n):         # 読み方の下見（まちがって読む字は READ で直す）
    for k,w,t in daihon(n):
        for x,y in READ: t=t.replace(x,y)
        print(k,w,t,'｜',pyopenjtalk.g2p(t,kana=True))
if __name__=='__main__':
    if sys.argv[1]=='読み': yomi(int(sys.argv[2])); sys.exit()
    if sys.argv[1]=='まとめる': pack(sys.argv[2],sys.argv[3]); sys.exit()
    V,K=game(sys.argv[1])
    if sys.argv[2]=='作戦':
        with Pool(int(os.environ.get('PN','4'))) as p: make(V,sys.argv[4],p,None,daihon(int(sys.argv[3])))
    if sys.argv[2]=='作る':
        with Pool(4) as p: make(V,sys.argv[3],p,sys.argv[4] if len(sys.argv)>4 else None)
    if sys.argv[2]=='直す':
        with Pool(4) as p: make(V,sys.argv[3],p,None,'fix.json')
    if sys.argv[2]=='覚える':
        with Pool(4) as p:
            for w in (sys.argv[3:] or 'OHDSMAR'): learn(w,V,K,p)

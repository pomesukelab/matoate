# 前からの声を全部分析して、音素の切れ目を付ける：人ごとに /tmp/koe/d_<人>.pkl
#   1) 24kHz で WORLD 分析（声の形 sp、息の多さ ap、高さ f0）
#   2) 同じ文を Mei のエンジンで作り（音素の長さが分かっている）、時間を合わせて、音素の切れ目を写す
import sys,json,re,base64,subprocess,pickle,ctypes,os,numpy as np,pyworld as pw,pyopenjtalk
from ba import SHO,PAGE,PUB
from multiprocessing import Pool
import hts
SR=24000;FP=5.;ND=60;FFT=1024
C=ctypes.CDLL('/tmp/koe/c.so');C.dtw.restype=ctypes.c_int
RANGE={'O':(80,420),'H':(70,300),'D':(120,450),'S':(70,380),'M':(70,420),'A':(80,480),'R':(120,480)}
_V=None
def V():
    global _V
    if _V is None:s=open(PAGE,encoding='utf8',errors='ignore').read();i=s.index('id="audiodata">')+len('id="audiodata">');_V=json.loads(s[i:s.index('</script>',i)])['v']
    return _V
def dec(b,sr=SR):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ac','1','-ar',str(sr),'-'],input=b,capture_output=True).stdout,np.float32).astype(np.float64)
def old(k):return dec(base64.b64decode(V()[k].split(',')[-1]))
def ana(x,lo,hi,sr=SR,two=False):
    f0,t=pw.harvest(x,sr,f0_floor=lo,f0_ceil=hi,frame_period=FP)
    if two and (f0>0).sum()>20:       # 2 回目は、その文のまん中の高さのまわりだけで測る（高さの 2 倍・半分のまちがいを減らす）
        m=np.median(f0[f0>0]);f0,t=pw.harvest(x,sr,f0_floor=max(lo,m*.56),f0_ceil=min(hi,m*1.85),frame_period=FP);l=np.where(f0>0,np.log(np.maximum(f0,1)),0);i=np.nonzero(f0>0)[0]
        from scipy.ndimage import median_filter
        if len(i)>9:
            z=l[i];k=median_filter(z,31,mode='nearest');bad=np.abs(z-k)>.42;f0[i[bad]]=0;j=i[~bad];f0[i[bad]]=np.exp(np.interp(i[bad],j,l[j])) if len(j)>1 else 0
    f0=pw.stonemask(x,f0,t,sr);sp=pw.cheaptrick(x,f0,t,sr,fft_size=FFT);ap=pw.d4c(x,f0,t,sr,fft_size=FFT);return f0,sp,ap
def mc(sp):return pw.code_spectral_envelope(np.ascontiguousarray(sp),SR,ND)
def dtw(D,pen):
    D=np.ascontiguousarray(D,np.float32);n,m=D.shape;a=np.zeros(n+m+2,np.int32);b=np.zeros(n+m+2,np.int32);k=C.dtw(D.ctypes.data_as(ctypes.c_void_p),n,m,ctypes.c_float(pen),a.ctypes.data_as(ctypes.c_void_p),b.ctypes.data_as(ctypes.c_void_p));return a[:k][::-1],b[:k][::-1]
_E=None
READ=None
def mei(t):   # Mei：音素の名前、音素ごとの終わりのコマ、24kHz の声の形（同じ計算で分析）、高さ
    global _E
    if _E is None:_E=hts.Eng()
    lab=pyopenjtalk.extract_fullcontext(t);d=_E.state(lab).sum(1);_E.param();w=_E.wave();from scipy.signal import resample_poly
    lf=_E.get(1,1)[:,0];y=resample_poly(w,1,2);return lab,d,y,lf
def one(a):
    w,k,t=a;y=old(k);pk=np.abs(y).max()+1e-9;y=y/pk*.8;y=y+np.random.default_rng(1).standard_normal(len(y))*2e-4
    f0,sp,ap=ana(y,*RANGE[w],two=True);c=mc(sp);lab,d,m,lf=mei(t);m=m/np.abs(m).max()*.8;m=m+np.random.default_rng(2).standard_normal(len(m))*2e-4
    fm,sm,am=ana(m,90,600);cm=mc(sm);return dict(w=w,k=k,t=t,lab=lab,d=d,f0=f0.astype(np.float32),c=c.astype(np.float32),ls=np.log(sp+1e-16).astype(np.float16),ap=pw.code_aperiodicity(np.ascontiguousarray(ap),SR).astype(np.float32),ap8=ap[:,::8].astype(np.float16),cm=cm.astype(np.float32),fm=fm.astype(np.float32),lf=lf.astype(np.float32),pk=pk)
if __name__=='__main__':
    K=json.load(open('/tmp/koe/data.json',encoding='utf8'));V()
    for w in (sys.argv[1] if len(sys.argv)>1 else 'OHDSMAR'):
        with Pool(int(os.environ.get('PN','4'))) as p:R=p.map(one,[(w,k,t) for k,t in K[w]],chunksize=4)
        pickle.dump(R,open(f'/tmp/koe/r_{w}.pkl','wb'));print(w,len(R),'声 %.0f秒'%(sum(len(r['f0']) for r in R)*.005),os.path.getsize(f'/tmp/koe/r_{w}.pkl')//1000000,'MB',flush=True)

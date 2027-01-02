# 高さの測りなおしだけ（1 回目の分析 r_<人>.pkl を使う）
import sys,pickle,os,numpy as np;import prep,pyworld as pw
from multiprocessing import Pool
from scipy.ndimage import median_filter
SR,FP,FFT=prep.SR,prep.FP,prep.FFT
def one(a):
    w,r=a;y=prep.old(r['k']);y=y/(np.abs(y).max()+1e-9)*.8;y=y+np.random.default_rng(1).standard_normal(len(y))*2e-4;lo,hi=prep.RANGE[w];f0=r['f0'];m=np.median(f0[f0>0]) if (f0>0).any() else 150.
    f0,t=pw.harvest(y,SR,f0_floor=max(lo,m*.56),f0_ceil=min(hi,m*1.85),frame_period=FP);i=np.nonzero(f0>0)[0]
    if len(i)>9:
        z=np.log(f0[i]);k=median_filter(z,31,mode='nearest');bad=np.abs(z-k)>.42;j=i[~bad]
        if len(j)>1:f0[i[bad]]=np.exp(np.interp(i[bad],j,z[~bad]))
    f0=pw.stonemask(y,f0,t,SR);sp=pw.cheaptrick(y,f0,t,SR,fft_size=FFT);ap=pw.d4c(y,f0,t,SR,fft_size=FFT);r=dict(r);r.update(f0=f0.astype(np.float32),c=prep.mc(sp).astype(np.float32),ls=np.log(sp+1e-16).astype(np.float16),ap=pw.code_aperiodicity(np.ascontiguousarray(ap),SR).astype(np.float32),ap8=ap[:,::8].astype(np.float16));return r
if __name__=='__main__':
    prep.V()
    for w in sys.argv[1]:
        R=pickle.load(open(f'/tmp/koe/r_{w}.pkl','rb'))
        with Pool(4) as p:O=p.map(one,[(w,r) for r in R],chunksize=3)
        pickle.dump(O,open(f'/tmp/koe/r_{w}.pkl','wb'));print(w,len(O),flush=True)

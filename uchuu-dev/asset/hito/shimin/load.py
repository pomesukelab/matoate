import gzip,struct,json,numpy as np
import os
F=os.path.dirname(os.path.abspath(__file__))+'/../../../../uchuu/fp/hito/'
TY={'p':np.int16,'n':np.int8,'u':np.uint16,'j':np.uint8,'w':np.uint8,'a':np.uint8,'i':np.uint16}
def load(f):
    b=gzip.decompress(open(F+f,'rb').read()); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o=4+n; d={}
    for k,(s,c) in h['b'].items():
        t=TY[k]; d[k]=np.frombuffer(b,t,c,o+s)
    v=h['v']; per=h['per']; p=d['p'].reshape(per,v,4)[...,:3]*h['s']/32767+np.array(h['c']); N=d['n'].reshape(per,v,4)[...,:3]/127.
    L=[d['i'][a:a+c].reshape(-1,3).astype(int) for a,c in h['lod']]
    return dict(h=h,P=p,N=N,uv=d['u'].reshape(v,2)/65535.,j=d['j'].reshape(v,4),w=d['w'].reshape(v,4)/255.,a=d['a'].reshape(v,4),L=L)
if __name__=='__main__':
    for f in ('fuku.bin','kao.bin'):
        d=load(f); print(f,{k:(x if k not in('b',) else list(x)) for k,x in d['h'].items() if k!='lod'},'lod',[len(t) for t in d['L']],'v',d['P'].shape,'bbox',d['P'][0].min(0).round(2),d['P'][0].max(0).round(2))

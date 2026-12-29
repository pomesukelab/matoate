# ゲームが読むファイルを書く：形（gzip の bin）と絵。体と装備は全員で同じ、頭は人ごと。python3 out.py 出力先 [絵の大きさ]
# 作業用の姿勢（W）で作った形を、ゲームの骨の元の姿勢（手を広げた形）へ戻す
import sys,os,json,gzip,struct,time,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import rig as R, wear as WE, mesh as X, low as LW, meshoptimizer as MO
from kit import nrm
from PIL import Image
O='/home/claude/hito/'
def top4(W): i=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,i,1); w=w/w.sum(1,keepdims=True); q=np.floor(w*255+.5).astype(int); q[:,0]+=255-q.sum(1); return i.astype(np.uint8),q.astype(np.uint8)
def lodsets(P,N,uv,T,rat,errs,extra=None,lock=None):
    at=np.concatenate([N*.006,uv*.02]+([extra] if extra is not None else []),1); out=[T]
    for r,e in zip(rat,errs):
        lo,er=LW.simp(P,T,int(len(T)*r),e,at,np.ones(at.shape[1]),lock); n1=len(lo)
        if len(lo)>len(T)*r*1.25: # 絵の切れ目で止まるときは、切れ目をまたいでよい
            T_=np.ascontiguousarray(T.reshape(-1),np.uint32); o=np.zeros_like(T_); er=np.zeros(1,np.float32); PERM=1<<5; n=MO.simplify_with_attributes(o,T_,np.ascontiguousarray(P,np.float32),np.ascontiguousarray(at,np.float32),np.ones(at.shape[1],np.float32),vertex_lock=lock,target_index_count=int(len(T)*r)*3,target_error=float(e),options=MO.SIMPLIFY_ERROR_ABSOLUTE|PERM,result_error=er); lo=o[:n].reshape(-1,3).astype(int)
        out.append(lo); print('  段',r,'面',len(T),'→',n1,'→',len(lo))
    return out
def order(L,n): # 点の並び：粗い段が使う点を前に置く
    used=np.zeros(n,bool); od=[]
    for T in L[::-1]: u=np.unique(T); u=u[~used[u]]; od.append(u); used[u]=True
    od=np.concatenate(od); inv=np.full(n,-1); inv[od]=np.arange(len(od)); return od,[inv[T] for T in L]
def cache(T,n): a=np.ascontiguousarray(T.reshape(-1),np.uint32); o=np.zeros_like(a); MO.optimize_vertex_cache(o,a,index_count=len(a),vertex_count=n); return o.reshape(-1,3)
def write(f,h,parts):
    b=b''
    for k,a in parts: 
        while len(b)%4: b+=b'\0'
        h.setdefault('b',{})[k]=[len(b),a.size]; b+=a.tobytes()
    j=json.dumps(h,separators=(',',':')).encode(); j+=b' '*(-(4+len(j))%4); open(f,'wb').write(gzip.compress(struct.pack('<I',len(j))+j+b,9)); print(f,os.path.getsize(f))
def quant(P): c=(P.reshape(-1,3).max(0)+P.reshape(-1,3).min(0))/2; s=np.abs(P-c).max(); return c,s,np.round((P-c)/s*32767).astype(np.int16)
def run(D,S):
    t0=time.time(); M=R.pose(WE.poses(2)[-1]); os.makedirs(D,exist_ok=True)
    # ---- 体と装備
    d=dict(np.load(O+'low.npz',allow_pickle=True)); P=R.unskin(d['P'].astype(float),d['W'],M); N=R.unskinN(d['N'].astype(float),d['W'],M); chk=np.abs(R.skin(P,d['W'],M)-d['P']).max(); i4,w4=top4(d['W']); print('戻した誤差',chk); L=lodsets(P,N,d['uv'],d['T'],(.50,.24,.105,.045),(.006,.012,.03,.06)); od,L=order(L,len(P)); L=[cache(T,len(od)) for T in L]; c,s,q=quant(P[od]); h=dict(v=len(od),c=c.tolist(),s=float(s),lod=[],per=1); o=0
    for T in L: h['lod'].append([o,T.size]); o+=T.size
    q4=np.c_[q,d['opt'][od]].astype(np.int16); n8=np.c_[np.round(N[od]*127),np.zeros(len(od))].astype(np.int8); u16=np.round(np.clip(d['uv'][od],0,1)*65535).astype(np.uint16); write(D+'fuku.bin',h,[('p',q4),('n',n8),('u',u16),('j',i4[od]),('w',w4[od]),('i',np.concatenate([T.reshape(-1) for T in L]).astype(np.uint16))])
    # ---- 頭（人ごとに点の場所だけ違う）
    k=dict(np.load(O+'kao.npz',allow_pickle=True)); names=[str(x) for x in k['names']]; W=k['W'].copy(); hd=R.IX['Head']; W65=W[:,:65].copy(); W65[:,hd]+=W[:,65:].sum(1); PP=np.stack([R.unskin(p.astype(float),W65,M) for p in k['P']]); NN=np.stack([R.unskinN(n.astype(float),W65,M) for n in k['N']]); i4,w4=top4(W); lk=np.isin(k['kd'],[3]).astype(np.uint8)*0; ex=np.concatenate([PP[z]-PP[0] for z in range(1,len(names))]+[(k['kd']==3)[:,None]*.02],1) if len(names)>1 else (k['kd']==3)[:,None]*.02
    L=lodsets(PP[0],NN[0],k['uv'],k['T'],(.46,.20,.085,.035),(.004,.008,.02,.05),ex); od,L=order(L,len(W)); L=[cache(T,len(od)) for T in L]; c,s,q=quant(PP[:,od]); Mh=np.linalg.inv(M[hd]); eye=[[(Mh@np.append(e,1))[:3].tolist() for e in ee] for ee in k['eye']]; h=dict(v=len(od),c=c.tolist(),s=float(s),lod=[],per=len(names),names=names,eye=eye,er=k['er'].tolist(),lid=float(k['lid']),jaw=(Mh@np.append(k['jaw'],1))[:3].tolist()); o=0
    for T in L: h['lod'].append([o,T.size]); o+=T.size
    write(D+'kao.bin',h,[('p',np.concatenate([q,np.zeros(q.shape[:2]+(1,),np.int16)],2).astype(np.int16)),('n',np.concatenate([np.round(NN[:,od]*127),np.zeros((len(names),len(od),1))],2).astype(np.int8)),('u',np.round(np.clip(k['uv'][od],0,1)*65535).astype(np.uint16)),('j',i4[od]),('w',w4[od]),('i',np.concatenate([T.reshape(-1) for T in L]).astype(np.uint16))])
    # ---- 絵。頭は 4 人（2×2）で 1 枚
    def put(im,f,q): im.save(D+f,quality=q,method=6) if f.endswith('webp') else im.save(D+f,quality=q,subsampling=0); print(f,im.size,os.path.getsize(D+f))
    for a,q in(('c',88),('n',90),('m',84)): put(Image.open(O+f'fuku_{a}.png').resize((S,S),Image.LANCZOS) if Image.open(O+f'fuku_{a}.png').size[0]!=S else Image.open(O+f'fuku_{a}.png'),f'fuku_{a}.jpg',q)
    co=4; s=S//4; 
    for a,q in(('c',90),('n',90),('m',84)):
        I=Image.new('RGB',(s*co,s*((len(names)+co-1)//co)))
        for z,n in enumerate(names): I.paste(Image.open(O+f'kao_{n}_{a}.png').resize((s,s),Image.LANCZOS),((z%co)*s,(z//co)*s))
        put(I,f'kao_{a}.jpg',q)
    print('できた',round(time.time()-t0,1))
if __name__=='__main__': run(sys.argv[1] if len(sys.argv)>1 else O+'out/',int(sys.argv[2]) if len(sys.argv)>2 else 1024)

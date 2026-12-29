# ゲームの兵士の骨（soldier_glb.wasm、65 本）と、作業用の姿勢（W）。骨は変えない。体と服は W の姿勢で作り、最後に元の姿勢（手を広げた形）へ戻す
import json,struct,numpy as np,os
_p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/soldier_glb.wasm')
_b=open(_p,'rb').read(); _l=struct.unpack('<I',_b[12:16])[0]; GL=json.loads(_b[20:20+_l]); _o=20+_l; BIN=_b[_o+8:_o+8+struct.unpack('<I',_b[_o:_o+4])[0]]
_NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}; _AR={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}
def acc(i):
    a=GL['accessors'][i]; v=GL['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); n=a['count']*_NC[a['type']]; return np.frombuffer(BIN,_AR[a['componentType']],n,o).reshape(a['count'],-1)
_n=GL['nodes']; _par={c:i for i,n in enumerate(_n) for c in n.get('children',[])}; _s=GL['skins'][0]
NAMES=[_n[i]['name'] for i in _s['joints']]; IX={n:k for k,n in enumerate(NAMES)}
PAR=[(_s['joints'].index(_par[i]) if _par.get(i) in _s['joints'] else -1) for i in _s['joints']]
IBM=acc(_s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(np.float64); BIND=np.linalg.inv(IBM); BP=BIND[:,:3,3].copy() # 骨の付け根（m、y が上、z が前、x が左）
def P(n): return BP[IX[n]]
def nrm(a): a=np.asarray(a,float); return a/np.linalg.norm(a)
def rot(ax,a): ax=nrm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def swing(a,b): a,b=nrm(a),nrm(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-9 else rot(c/s,np.arctan2(s,a@b))
# R：骨ごとの、元の姿勢からの回し方（体の座標、3x3）。書いていない骨は親と同じ。→ 骨ごとの行列（4x4、元の姿勢の点に掛ける）
def pose(R,root=(0,0,0)):
    M=np.zeros((len(NAMES),4,4)); Rw=[None]*len(NAMES); Pw=[None]*len(NAMES)
    for k,n in enumerate(NAMES):
        p=PAR[k]; Rw[k]=R[n] if n in R else (Rw[p] if p>=0 else np.eye(3)); Pw[k]=(Pw[p]+Rw[p]@(BP[k]-BP[p])) if p>=0 else BP[k]+np.asarray(root)
        M[k,:3,:3]=Rw[k]; M[k,:3,3]=Pw[k]-Rw[k]@BP[k]; M[k,3,3]=1
    return M
# 影響は (n,65) の表か、(番号 n×4, 重さ n×4)
def skin(v,W,M):
    A=np.einsum('ij,jkl->ikl',W,M); return np.einsum('ikl,il->ik',A[:,:3,:3],v)+A[:,:3,3]
def unskin(v,W,M):
    A=np.einsum('ij,jkl->ikl',W,M); return np.linalg.solve(A[:,:3,:3],(v-A[:,:3,3])[:,:,None])[:,:,0]
def unskinN(nr,W,M): A=np.einsum('ij,jkl->ikl',W,M)[:,:3,:3]; r=np.einsum('ikl,ik->il',A,nr); return r/np.maximum(1e-9,np.linalg.norm(r,axis=1,keepdims=True))

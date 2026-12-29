import sys,numpy as np,kit
from PIL import Image
VW=dict(a=((-330,70,60),(0,55,-20),42),b=((-190,60,300),(0,60,30),36),c=((0,70,420),(0,60,0),30),d=((90,50,250),(5,55,110),30),e=((-95,3,205),(-5,68,50),62),f=((230,150,-120),(0,60,-10),44),g=((-60,40,215),(-8,52,118),26),h=((-120,4,60),(-40,40,20),60),i=((-130,20,110),(-42,8,60),26),j=((-160,96,10),(-40,84,10),36))
def sheet(R,vw,out,N=None,col=None,**k):
    ims=[kit.look(R,*VW[c][:2],fov=VW[c][2],N=N,col=col,**k) for c in vw]; w=2 if len(ims)>1 else 1; Image.fromarray(np.concatenate([np.concatenate(ims[i:i+w],1) for i in range(0,len(ims),w)],0)).save(out,quality=88)
if __name__=='__main__':
    D=np.load('/tmp/story/nu/lo.npz'); R=int(sys.argv[2]) if len(sys.argv)>2 else 1024; X=np.load(f'/tmp/story/nu/tex{R}.npz'); sheet(kit.Ray(D['P'],D['I']),sys.argv[1] if len(sys.argv)>1 else 'bgij','/tmp/story/n4.jpg',N=D['N'],tx=(D['U'],D['T'],D['S'],X['C'],X['M']))

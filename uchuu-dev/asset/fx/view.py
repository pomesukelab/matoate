import numpy as np,sys
from PIL import Image
raw,R,NF,cols,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
a=np.fromfile(raw,np.float32);NF=min(NF,a.size//(R*R*8));a=a[:NF*R*R*8].reshape(NF,R,R,8)
sun=np.array([.55,.75,.35]);sun/=np.linalg.norm(sun)
s=a[...,0]*max(sun[0],0)**2+a[...,2]*sun[1]**2+a[...,4]*sun[2]**2
amb=.35+.4*a[...,2]+.25*a[...,4]
alb=np.array([.13,.12,.115]);c=alb*(np.array([3.4,3.1,2.5])*s[...,None]+np.array([.57,.89,1.3])*amb[...,None]*.8)
e=a[...,6:7];k=np.clip(e/.35,0,1);k2=np.clip((e-.35)/.65,0,1)
f=(np.array([1,.13,.012])*(1-k)+np.array([1,.42,.08])*k)*(1-k2)+np.array([1,.8,.45])*k2
c=c+f*e**1.6*9
al=a[...,7:8];bg=np.array([.45,.62,.85]);c=c*al+bg*(1-al)
c=c*.6;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=np.clip(c,0,1)**(1/2.2)
rows=(NF+cols-1)//cols;S=np.zeros((rows*R,cols*R,3),np.float32)
for i in range(NF):S[(i//cols)*R:(i//cols+1)*R,(i%cols)*R:(i%cols+1)*R]=c[i]
Image.fromarray((S*255).astype(np.uint8)).save(out,quality=88);print(S.shape,a[...,7].max(),a[...,6].max())

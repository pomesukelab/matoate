import sys,bpy,numpy as np
from prev import *
from PIL import Image
import guns
ks=sys.argv[3:] or list(guns.ALL); v=sys.argv[1]; out=sys.argv[2]; W,H=520,250; cols=3; rows=(len(ks)+cols-1)//cols
S=Image.new('RGB',(W*cols,H*rows))
for i,k in enumerate(ks):
    sc=scene(); sc.cycles.samples=12; o,Q=load(k); mid=(Q.min(0)+Q.max(0))/2; L=(Q.max(0)-Q.min(0)).max()
    V={'left':((mid[0]+L*1.35,mid[1]+L*.35,mid[2]+L*.25),mid,46),'q':((mid[0]+L*.75,mid[1]+L*.95,mid[2]+L*.45),mid,46),'r':((mid[0]-L*1.25,mid[1]+L*.45,mid[2]+L*.35),mid,46)}[v]
    cam(*V); sc.render.resolution_x,sc.render.resolution_y=W,H; sc.render.filepath='/tmp/s.png'; bpy.ops.render.render(write_still=True); S.paste(Image.open('/tmp/s.png').convert('RGB'),((i%cols)*W,(i//cols)*H))
S.save(out)

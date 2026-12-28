# 下見：python3 sheet2.py 向き 出力 名前…
import sys,bpy,numpy as np
from prev import *
from PIL import Image,ImageDraw
v=sys.argv[1]; out=sys.argv[2]; ks=sys.argv[3:]; W,H=640,330; cols=3; rows=(len(ks)+cols-1)//cols
S=Image.new('RGB',(W*cols,H*rows))
for i,k in enumerate(ks):
    sc=scene(); sc.cycles.samples=14; o,Q=load(k); mid=(Q.min(0)+Q.max(0))/2; e=Q.max(0)-Q.min(0); L=max(e.max(),max(e[2],e[0])*1.9)
    V={'left':((mid[0]+L*1.35,mid[1]+L*.35,mid[2]+L*.25),mid,46),'q':((mid[0]+L*.80,mid[1]-L*.95,mid[2]+L*.45),mid,44),'r':((mid[0]-L*1.25,mid[1]+L*.45,mid[2]+L*.35),mid,46),'eye':((mid[0]-L*.35,mid[1]+L*1.20,mid[2]+L*.75),mid,44)}[v]
    cam(*V); sc.render.resolution_x,sc.render.resolution_y=W,H; sc.render.filepath=f'/tmp/s_{v}.png'; bpy.ops.render.render(write_still=True); im=Image.open(f'/tmp/s_{v}.png').convert('RGB'); ImageDraw.Draw(im).text((8,8),k,fill=(255,255,0)); S.paste(im,((i%cols)*W,(i//cols)*H))
S.save(out,quality=90)

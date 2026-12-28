# 機体の下見：python3 airsheet.py 出力 名前:向き…（向き=左右の角度,上下の角度,距離の倍率）
import sys,bpy,numpy as np,math,os
from prev import *
from PIL import Image,ImageDraw
out=sys.argv[1]; its=sys.argv[2:]; W,H=900,520; cols=2; rows=(len(its)+cols-1)//cols; S=Image.new('RGB',(W*cols,H*rows)); tmp=f'/tmp/as_{os.getpid()}.png'
for i,it in enumerate(its):
    k,v=it.split(':'); a,e,d=[float(q) for q in v.split(',')]; sc=scene(); sc.cycles.samples=12; o,Q=load(k); mid=(Q.min(0)+Q.max(0))/2; L=np.linalg.norm(Q.max(0)-Q.min(0))
    cam((mid[0]+math.sin(a)*math.cos(e)*d*L,mid[1]-math.cos(a)*math.cos(e)*d*L,mid[2]+math.sin(e)*d*L),mid,46); sc.render.resolution_x,sc.render.resolution_y=W,H; sc.render.filepath=tmp; bpy.ops.render.render(write_still=True); im=Image.open(tmp).convert('RGB'); ImageDraw.Draw(im).text((8,8),it,fill=(255,255,0)); S.paste(im,((i%cols)*W,(i//cols)*H))
S.save(out,quality=88)

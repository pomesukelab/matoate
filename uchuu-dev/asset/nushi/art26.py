#!/usr/bin/env python3
# 作戦を選ぶ画面の絵：m26.jpg（960x540）と、一覧の小さな絵 thumbs3.jpg（5 列 x 10 行。50 番まで入る）
# python3 art26.py <撮った絵.jpg か -> <uchuu/art> <書き出す所> [作戦の番号。無ければ 26] [明るさ。無ければ 1.18]
import sys
from PIL import Image, ImageEnhance
src,art,out=sys.argv[1:4];N=int(sys.argv[4]) if len(sys.argv)>4 else 26;K=float(sys.argv[5]) if len(sys.argv)>5 else 1.18
if src!='-':
    a=Image.open(src).convert('RGB').resize((960,540),Image.LANCZOS)
    a=ImageEnhance.Brightness(a).enhance(K) # 一覧の小ささでも形が分かるように、すこし明るく
    a.save(out+'/m%d.jpg'%N,quality=86,progressive=True)
W,H=152,86
s=Image.new('RGB',(W*5,H*10),(3,10,20))
import os
for i in range(50):
    n='m%02d.jpg'%(i+1);f=out+'/'+n if os.path.exists(out+'/'+n) else art+'/'+n
    if os.path.exists(f): s.paste(Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS),((i%5)*W,(i//5)*H))
s.save(out+'/thumbs3.jpg',quality=84,progressive=True)
print(N,[os.path.getsize(f) for f in (out+'/m%d.jpg'%N,out+'/thumbs3.jpg') if os.path.exists(f)])

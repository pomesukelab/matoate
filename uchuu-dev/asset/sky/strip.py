# strip.py 出力 絵.jpg|raw …  雲の絵を、青空に重ねた帯にして並べる（太陽の場所に点）
import sys,math,numpy as np
from PIL import Image,ImageDraw
L=sys.argv[2:];o=Image.new('RGB',(2048,len(L)*200));s=np.array([.33,.50,.78])
for i,f in enumerate(L):
    f,_,el=f.partition('@')
    A=np.asarray(Image.open(f).convert('RGB').resize((2048,196),Image.LANCZOS)).astype(np.float32)/255;R=A[...,:1]*1.7;G=A[...,1:2];B=A[...,2:]
    c=R*np.array([1,.96,.9])*1.4+G*np.array([.42,.47,.55]);v=np.clip(s*(1-B)+c*B,0,1)**(1/1.6);m=Image.fromarray((v*255).astype('uint8'));d=ImageDraw.Draw(m);d.text((8,4),f.split('/')[-1],fill=(255,255,0))
    if el:x=.176*2048;y=196*(1-(float(el)/90)**(2/3));d.ellipse((x-5,y-5,x+5,y+5),outline=(255,60,0),width=2)
    o.paste(m,(0,i*200))
o.save(sys.argv[1],quality=86)

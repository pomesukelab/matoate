#!/usr/bin/env python3
# 作戦を選ぶ画面の、地下の作戦の絵（uchuu/art/m13〜m15.jpg、960x540）と、一覧の小さな絵（thumbs2.jpg）
# 先に t/chikaart.mjs で撮る → python3 art.py /tmp/sh   （形や明かりを大きく変えたときだけ）
import os,subprocess,sys
from PIL import Image,ImageEnhance
D=os.path.dirname(os.path.abspath(__file__));src=sys.argv[1];art=os.path.join(D,'../../../uchuu/art')
for m,b in ((13,1.12),(14,1.18),(15,1.18)): # 一覧の小ささでも形が分かるように、すこし明るく
    a=Image.open(f'{src}/m{m}.jpg').convert('RGB').resize((960,540),Image.LANCZOS)
    ImageEnhance.Brightness(a).enhance(b).save(f'{art}/m{m}.jpg',quality=85,progressive=True);print(m,os.path.getsize(f'{art}/m{m}.jpg'))
subprocess.run([sys.executable,os.path.join(D,'../nushi/art26.py'),'-',art,art],check=True)

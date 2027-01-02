# 声の道具が使う場所（このリポジトリの中は、置いてある所から決める。作業の場所は /tmp/koe）
import os
SHO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'          # uchuu-dev/asset/nushi/
PAGE=os.path.normpath(SHO+'../../game/t/index.html')                          # 組み立てたゲーム（前からの声が入っている）
PUB=os.path.normpath(SHO+'../../../uchuu/fp/nu')+'/'                          # 公開用の声の場所
os.makedirs('/tmp/koe',exist_ok=True)
if not os.path.exists('/tmp/koe/c.so'):os.system(f'gcc -O2 -shared -fPIC -o /tmp/koe/c.so {SHO}koe/c.c -lm')

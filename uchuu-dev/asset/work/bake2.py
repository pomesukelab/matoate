# 追加した武器の焼き付け：python3 bake2.py 出力先 名前…（手に持つ物は 1024、銃は 2048）
import sys
from bake import run
HAND=('KB','BK','KS','MN','TG','GS','MS','EL')
if __name__=='__main__':
    for k in sys.argv[2:]: run(k,1024 if k in HAND else 2048,sys.argv[1])

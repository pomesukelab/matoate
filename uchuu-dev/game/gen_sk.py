# 27 番から先の作戦の台本を、組みこむ作戦の分だけ取り出す：python3 gen_sk.py 27 28 → sk_daihon.json（patch_sk.py が読む）
# もとの台本 daihon.py は、これから先の作戦の筋まで書いてあるので、公開のリポジトリには入れない（プロジェクトのファイル置き場 story/src/toukakansei/dai5sho/）
import sys,json;sys.dont_write_bytecode=True;sys.path.insert(0,'/mnt/project-files/story/src/toukakansei/dai5sho')
from daihon import D5
K=('name','map','wx','area','brief','obj','open','close','say');N=[int(x) for x in sys.argv[1:]] or [27]
json.dump({n:{k:D5[n][k] for k in K} for n in N},open('sk_daihon.json','w',encoding='utf-8'),ensure_ascii=False,indent=0);print('作戦',N)

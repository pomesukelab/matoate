# 26 番（voice/new.json）と、前からある台詞の言い直し（voice/fix.json）、名前を挙げた人の行だけの作り直し：make26.py 出力 26|T,C,G
import warnings;warnings.filterwarnings("ignore")
import sys,json,os;import make3
from ba import SHO,PAGE,PUB
from multiprocessing import Pool
N=SHO+'voice/'
if __name__=='__main__':
    o,m=sys.argv[1:3];os.makedirs(o,exist_ok=True)
    L=json.load(open(N+'new.json'))+json.load(open(N+'fix.json')) if m=='26' else [x for n in range(27,41) for x in make3.jobs(n) if x[1] in m.split(',')]
    make3.K.prep.V();R=[]
    with Pool(int(os.environ.get('PN','2'))) as p:
        for k,w,t,b,q in p.imap(make3.one,sorted(L,key=lambda x:x[1]),chunksize=1):
            open(f'{o}/{k}.mp3','wb').write(b);R.append([k,w,t,q]);print(k,w,'%.1f秒 高さ %.0f 大きさ %.1f らしさ %.2f まちがい %d→%d'%(q['len'],q['f0'],q['lev'],q['S'],q['n0'],len(q['bad'])),q['bad'],t[:30],flush=True)
    json.dump(R,open(f'{o}/_hyo.json','w',encoding='utf8'),ensure_ascii=False);print('済み',len(R))

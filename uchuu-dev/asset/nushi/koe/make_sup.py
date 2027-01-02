# 支援要請の無線の声 14 個（asset/snd/shien_voice.py の台詞）を、27 番からの声と同じ作り方で作り直す：make_sup.py 出力の場所 → sup_*.mp3 と voice.bin
#   オペレーターの 5 個は、オペレーターの声。ほかの隊は、前からの声を太さと高さだけ変えて、別の人にする
import warnings;warnings.filterwarnings("ignore")
import sys,json,os,struct,re,ast
from ba import SHO,PAGE,PUB
import make3
from multiprocessing import Pool
s=open(SHO+'../snd/shien_voice.py',encoding='utf8').read();i=s.index('L={');L=ast.literal_eval(s[i+2:s.index('}\n',i)+1])
#      もとの人 太さ 高さ 速さ 息：A 爆撃機とガンシップ、B 攻撃機、C 砲兵
D={'A':('H',1.045,.97,1.0,0),'B':('S',1.05,1.10,.93,0),'C':('M',.915,.95,.93,0)};TG=-12.2      # 大きさは、前の版と同じ
if __name__=='__main__':
    o=sys.argv[1];os.makedirs(o,exist_ok=True);J=[]
    for k,(w,t) in L.items():
        q='sup_'+k;p='O' if w=='O' else 'G'
        if w!='O':make3.K.DON[q]=D[w]
        make3.MOOD[q]=(1.05,1.08,1.14,0,10**((TG-make3.K.LEV[p])/20));J.append((q,p,t))
    make3.K.prep.V();H={};B=b'';R={}
    with Pool(int(os.environ.get('PN','3'))) as P:
        for k,w,t,b,q in P.imap(make3.one,J,chunksize=1):open(f'{o}/{k}.mp3','wb').write(b);R[k]=b;print(k,L[k[4:]][0],'%.1f秒 高さ %.0f 大きさ %.1f らしさ %.2f まちがい %d→%d'%(q['len'],q['f0'],q['lev'],q['S'],q['n0'],len(q['bad'])),q['bad'],t[:30],flush=True)
    for k in L:b=R['sup_'+k];H[k]=[len(B),len(b)];B+=b
    h=json.dumps(H).encode();h+=b' '*((-len(h)-4)%4);open(f'{o}/voice.bin','wb').write(struct.pack('<I',len(h))+h+B);print('voice.bin',4+len(h)+len(B),'バイト')

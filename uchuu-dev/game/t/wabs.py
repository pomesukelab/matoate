# スマホの重さの小さな差を、いくつかの街で測って平均する（wab.mjs を、街ごとに順番を入れかえて動かす）
# 使い方: python3 wabs.py 前の版.html index.html 作戦番号 [種…]　（種を書かなければ 11 12 13 14。N=回数 は 4）
# 1 つの街だけで比べると、街の並びと、測っている間に来た敵で、同じ版でも 1 割ずれることがある。
# 「差」が「±」の 2 倍より小さければ、同じ重さとみてよい。ほかの重い作業を止めてから動かす
import os,re,subprocess,sys,statistics as st
old,new,m=sys.argv[1:4];seeds=sys.argv[4:] or ['11','12','13','14'];here=os.path.dirname(os.path.abspath(__file__));R={}
for k,s in enumerate(seeds):
    pages=[old,new] if k%2==0 else [new,old] # あとに書いた版が、少し重く出ることがある
    out=subprocess.run(['node','wab.mjs',*pages],cwd=here,capture_output=True,text=True,env={**os.environ,'M':m,'SEED':s,'CALM':'1','N':os.environ.get('N','4')}).stdout
    page=None
    for l in out.split('\n'):
        if l.startswith('== '):page=l.split()[1]
        elif 'エラー' in l:print('種',s,page,l.strip())
        else:
            q=re.match(r'\s+(\S+) まん中の値 ([\d.]+)ms 平均 ([\d.]+)',l)
            if q:R.setdefault(q[1],{}).setdefault(s,{})[page]=(float(q[2]),float(q[3]))
print('作戦',m,'街',len(seeds),'通り')
for mode,q in R.items():
    P=[(a[old],a[new]) for a in q.values() if old in a and new in a]
    for j,name in ((0,'まん中'),(1,'平均')):
        d=[b[j]-a[j] for a,b in P];o=st.mean(a[j] for a,_ in P);w=o+st.mean(d);e=st.stdev(d)/len(d)**.5 if len(d)>1 else 0
        print(f"  {mode} {name}　前 {o:.2f}ms　後 {w:.2f}ms　差 {w-o:+.2f} ±{e:.2f}（{(w/o-1)*100:+.1f}%）　街ごと",' '.join(f'{x:+.2f}' for x in d))

# 前からの声の、文の一覧（人ごと）→ data.json
import json,re
from ba import SHO,PAGE,PUB
s=open(PAGE,encoding='utf8',errors='ignore').read()
i=s.index('id="audiodata">')+len('id="audiodata">');V=json.loads(s[i:s.index('</script>',i)])['v']
M=json.loads(re.search(r'const MISSIONS=(\[.*?\]);\n',s,re.S).group(1));S=json.loads(re.search(r'const STAGES=(\[.*?\]);\n',s,re.S).group(1))
i=s.index('const LINES=')+len('const LINES=');LN=json.loads(s[i:s.index('\n',i)].rstrip().rstrip(';'))
NM={'S':'佐伯','M':'マルコ','A':'東','R':'リン'};K={}
def put(w,k,x):
    if k in V:K.setdefault(w,[]).append([k,x])
for n,q in enumerate(M):
    if n>24:break
    for k,e in (('open','op'),('close','cl')):
        for a,(w,x) in enumerate(q.get(k,[])):put(w,f'{e}_{n}_{a}',x)
for n,q in enumerate(S):
    for i,v in enumerate(q['waves']):
        for a,l in enumerate(v['say']):put(l[0],f'cm_{n}_{i}_{a}',l[1])
T=json.loads(re.search(r'const TALK=(\{.*?\});?\n',s,re.S).group(1))
for kind,A in T.items():
    for x in A:
        for j,(w,t) in enumerate(x['l']):put(w,f"q_t{kind}_{w}_{x['k']+j}",t)
L=json.load(open(SHO+'voice/lines.json',encoding='utf8'));seen=set()
for kind,D in LN.items():
    if not isinstance(D,dict):continue
    for w,A in D.items():
        if w not in NM:continue
        for a,x in enumerate(A):
            if '{n}' in x:
                for c,nm in NM.items():put(w,f'q_{kind}_{w}_{a}_{c}',x.replace('{n}',nm))
            else:put(w,f'q_{kind}_{w}_{a}',x)
have={k for v in K.values() for k,_ in v}
for k,x in L.items():
    if k not in have:put(k.split('_')[2],k,x)
have={k for v in K.values() for k,_ in v};rest=[k for k in V if k not in have]
print({w:len(v) for w,v in K.items()},'残り',len(rest),rest[:40])
json.dump(K,open('/tmp/koe/data.json','w',encoding='utf8'),ensure_ascii=False)

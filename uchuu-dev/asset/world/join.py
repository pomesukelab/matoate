# 保存された断片をつないで写実版の index.html を組み立てる
import json,glob,os,re
P={}
for f in glob.glob('/tmp/claude-tool-results/*/*.json')+glob.glob('/tmp/claude-tool-results/*/mcp-*.txt'):
    try: j=json.load(open(f)); h=json.loads(j[0]['text'])
    except Exception: continue
    if h.get('path')!='index.html' or h.get('version')!='1798244409-f5c5': continue
    t=j[1]['text']; m=re.match(r'<untrusted-document-[0-9a-f]+>',t); tag=m.group(0)[1:-1]; s=t[m.end():t.rindex('</'+tag+'>')]
    P[h['offset']]=(h.get('next_offset') or h['total_lines']+1,s)
o=1; out=[]; 
while o in P: n,s=P[o]; out.append(s); print(o,n,len(s)); o=n
open('real.html','w').write(''.join(out)); print('つながった所',o,'大きさ',len(''.join(out)))

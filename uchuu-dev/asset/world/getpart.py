import json,glob,os,re,sys
fs=sorted(glob.glob('/tmp/claude-tool-results/*/*.json')+glob.glob('/tmp/claude-tool-results/*/mcp-*.txt'),key=os.path.getmtime)
for f in fs:
    try: j=json.load(open(f))
    except Exception as e: print(f,e); continue
    try: h=json.loads(j[0]['text'])
    except Exception: continue
    if h.get('path')!='index.html': continue
    print(os.path.basename(f)[:40],h.get('offset'),'→',h.get('next_offset'),'/',h.get('total_lines'),len(j[1]['text']))

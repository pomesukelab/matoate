# oku27.mjs で録った場面の絵と音をつないで、1 本の動画にする
#   python3 tsunagi27.py 元（/tmp/oku_a のように、.json と .wav と、絵のフォルダの頭。「,」で並べると、同じ名前の場面は後の物を使う） 出力.mp4 [場面の名前の始め,…]
import json,sys,os,subprocess
B,out=sys.argv[1].split(','),sys.argv[2];pick=sys.argv[3].split(',') if len(sys.argv)>3 else None
D={};VF=0
for b in B:
    q=json.load(open(b+'.json'));VF=VF or q['VF'];assert VF==q['VF']
    for k,t0,n in q['C']:D[k]=(b,t0,n) # 前の物があれば、同じ順番の所で置きかわる
C=[(k,*v) for k,v in D.items() if not pick or any(k.startswith(p) for p in pick)]
P=[];F=.16;tot=0;T=B[0]
run=lambda a:subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error']+a,check=True)
for i,(k,b,t0,n) in enumerate(C):
    d=n/VF;o=f'{T}/_{i}.mov';fi=.7 if i==0 else F;fo=1.0 if i==len(C)-1 else F;tot+=d
    run(['-framerate',str(VF),'-i',f'{b}/{k}_%04d.jpg','-ss',f'{t0:.4f}','-t',f'{d:.4f}','-i',b+'.wav','-filter_complex',
         f'[0:v]crop=trunc(iw/2)*2:trunc(ih/2)*2,fade=t=in:st=0:d={fi},fade=t=out:st={d-fo:.3f}:d={fo},format=yuv420p[v];[1:a]afade=t=in:d={.35 if i==0 else .03},afade=t=out:st={d-(fo if fo>.5 else .22):.3f}:d={fo if fo>.5 else .22}[a]',
         '-map','[v]','-map','[a]','-c:v','libx264','-crf','14','-preset','fast','-c:a','pcm_s16le','-t',f'{d:.4f}',o]);P.append(o)
open(f'{T}/_l.txt','w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in P))
run(['-f','concat','-safe','0','-i',f'{T}/_l.txt','-c','copy',f'{T}/_all.mov'])
# 音の大きさをそろえる（2 回に分けて、測ってから合わせる。大きさの変化は残す）
r=subprocess.run(['ffmpeg','-hide_banner','-i',f'{T}/_all.mov','-af','loudnorm=I=-16:TP=-1.5:LRA=14:print_format=json','-f','null','-'],stderr=subprocess.PIPE,text=True).stderr
m=json.loads(r[r.rindex('{'):r.rindex('}')+1]);print({k:m[k] for k in ('input_i','input_tp','input_lra')})
g=min(-16-float(m['input_i']),6);af=f"volume={g:.2f}dB,alimiter=limit=0.84:attack=3:release=80:level=false"
run(['-i',f'{T}/_all.mov','-af',af,'-c:v','libx264','-crf',os.environ.get('CRF','21'),'-preset','slow','-profile:v','high','-c:a','aac','-b:a','160k','-ar','44100','-movflags','+faststart',out])
for p in P:os.remove(p)
os.remove(f'{T}/_all.mov');print(out,round(tot,1),'秒',round(os.path.getsize(out)/1e6,1),'MB')

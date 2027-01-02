# フルコンテキストラベル → 音素ごとの言葉の値
import re
P=re.compile(r'^(.*?)\^(.*?)-(.*?)\+(.*?)=(.*?)/A:(.*?)\+(.*?)\+(.*?)/B:.*?/E:(.*?)_(.*?)!(.*?)_.*?/F:(.*?)_(.*?)#(.*?)_(.*?)@(.*?)_(.*?)\|(.*?)_(.*?)/G:.*?/I:(.*?)-(.*?)@(.*?)\+(.*?)&(.*?)-(.*?)\|(.*?)\+(.*?)/J:.*$')
I=lambda x,d=0:int(x) if re.fullmatch(r'-?\d+',x) else d
VOW='aiueoAIUEON'
CL={}
for g,x in enumerate(['a i u e o A I U E O N'.split(),'k ky g gy'.split(),'s sh z j ts ch'.split(),'t ty d dy'.split(),'n ny m my'.split(),'h hy f'.split(),'b by p py'.split(),'r ry'.split(),'w y v'.split(),['cl'],['pau','sil','xx']]):
    for p in x:CL[p]=g
VCD=set('a i u e o N g gy z j d dy n ny m my b by r ry w y v'.split())
def feats(lab):
    O=[]
    for l in lab:
        m=P.match(l)
        if not m:O.append(None);continue
        g=m.groups();O.append(dict(p1=g[0],p2=g[1],p=g[2],p4=g[3],p5=g[4],a1=I(g[5]),a2=I(g[6]),a3=I(g[7]),f1=I(g[11]),f2=I(g[12]),q=I(g[13]),f5=I(g[15]),f6=I(g[16]),f7=I(g[17]),f8=I(g[18]),i1=I(g[19]),i2=I(g[20]),i3=I(g[21]),i4=I(g[22]),i5=I(g[23]),i6=I(g[24]),i7=I(g[25]),i8=I(g[26])))
    return O
if __name__=='__main__':
    import pyopenjtalk
    L=pyopenjtalk.extract_fullcontext('街が、消えています。');print(L[3]);F=feats(L);print(F[3],F[0],sum(f is None for f in F))

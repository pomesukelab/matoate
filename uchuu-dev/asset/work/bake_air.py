# 支援の機体とセントリーガンの焼き付け：python3 mkw.py air … のあと、python3 bake_air.py 名前…  出力は OUT（既定 out/air）
# 迷彩の代わりに、上が濃く下が明るい塗り分けと、板の継ぎ目、機体の番号と所属の文字を入れる
import sys,os,math,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
import bake_veh as BV
from bake import ss,FONT
from gunlib import MI
def text(t,sz=150):
    f=ImageFont.truetype(FONT,sz,index=0); b=f.getbbox(t); im=Image.new('L',(b[2]-b[0]+20,b[3]-b[1]+20)); ImageDraw.Draw(im).text((10-b[0],10-b[1]),t,font=f,fill=255); return np.asarray(im,np.float32)/255
def emblem(n=256): # 隊の印：輪の中に、上を向いた矢じり 2 つ
    im=Image.new('L',(n*2,n*2)); d=ImageDraw.Draw(im); c=n; d.ellipse((8,8,2*n-8,2*n-8),fill=255); d.ellipse((38,38,2*n-38,2*n-38),fill=0)
    for y in (0,.34): d.polygon([(c,n*(.42+y)),(n*1.58,n*(1.12+y)),(n*1.58,n*(1.40+y)),(c,n*(.72+y)),(n*.42,n*(1.40+y)),(n*.42,n*(1.12+y))],fill=255)
    m=Image.new('L',(n*2,n*2)); ImageDraw.Draw(m).ellipse((8,8,2*n-8,2*n-8),fill=255); a=np.asarray(im.resize((n,n),Image.LANCZOS),np.float32)/255; return a*(np.asarray(m.resize((n,n)),np.float32)/255)
def stamp(D,T,s,U,V,col,k=.86): # 絵 T を、選んだ画素 s に、U（右）V（下）が 0〜1 の所へ塗る
    q=np.flatnonzero(s)[(U[s]>0)&(U[s]<1)&(V[s]>0)&(V[s]<1)]
    if not len(q): return
    u=(U[q]*(T.shape[1]-1)).astype(np.float32); v=(V[q]*(T.shape[0]-1)).astype(np.float32); a=np.concatenate([cv2.remap(T,u[i:i+30000].reshape(1,-1),v[i:i+30000].reshape(1,-1),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR)[0] for i in range(0,len(q),30000)])
    e=(a*k*ss(.16,.40,D['n2'][q]*.7+D['n4'][q]*.3))[:,None]; D['C'][q]=D['C'][q]*(1-e)+np.array(col,np.float32)*e; D['Ro'][q]=D['Ro'][q]*(1-e[:,0])+.6*e[:,0]
def line(d,w): return np.clip(1-np.abs(d)/w,0,1)
def every(x,p,o=0): return (x+o+p/2)%p-p/2
WHITE=(.62,.62,.58); DARK=(.030,.034,.038); YEL=(.62,.36,.02); RED=(.42,.03,.02)
def hook(k,D):
    X,N,C,H=D['X'],D['N'],D['C'],D['H']; x,y,z=X[:,0],X[:,1],X[:,2]; o=np.isin(D['mt'],[MI['olive'],MI['accent']]); ol=D['mt']==MI['olive']; w=max(.028,D['tx']*1.25); sz=BV.CF[k]
    low=ss(.12,-.22,N[:,1]+ (D['n1']-.5)*.10)*ol # 下側は明るい灰色
    if 'belly' in sz: C[:]=C*(1-low[:,None])+np.array(sz['belly'],np.float32)*(.86+.28*D['n1'][:,None])*low[:,None]
    ax=np.abs(x); L=np.zeros(len(x),np.float32)
    def pl(s,d,a=1): L[s]=np.maximum(L[s],line(d[s],w)*a)
    if k=='BOMBER':
        f=ol&(ax<1.95)&(y<2.0); pl(f,every(z,1.62,.3)); [pl(f&(np.abs(N[:,0])>.2),y-q,.8) for q in(-.9,.62)]; pl(f&(N[:,1]<-.5),ax-1.28,.8)
        g=ol&(ax>1.95)&(y<2.6)&(z>-9); pl(g,every(ax,1.9,.4)); le=np.interp(ax,[2.2,8.4,20.2],[5.6,2.3,-4.6]); ch=np.interp(ax,[2.2,8.4,20.2],[7.9,5.2,2.35]); t=(le-z)/ch; [pl(g,(t-q)*ch) for q in(.13,.42,.70)]
        s=g&(t<.055)&(t>-.02); C[s]=C[s]*.25+np.array([.26,.27,.27])*.75; D['Me'][s]=.5
        b=g&(N[:,1]<-.3); E=emblem(); stamp(D,text('UDF'),b&(x>0),(x-8.0)/3.9,((le-z)/ch-.20)/.46,WHITE); stamp(D,text('04'),b&(x<0),(x+11.7)/3.5,((le-z)/ch-.20)/.46,WHITE); [stamp(D,E,b&(x*q>0),(x-(q*16.4-1.15))/2.3,(-(z+4.05)+1.15)/2.3,WHITE) for q in(1,-1)]
        b=f&(N[:,1]<-.6); stamp(D,text('宇宙防衛軍'),b,(x+1.55)/3.1,(8.6-z)/.80,WHITE); stamp(D,E,b,(x+1.25)/2.5,(-7.0-z)/2.5,WHITE)
        u=g&(N[:,1]>.3); E=emblem(); [stamp(D,E,u&(x*q>0),(-(x-q*11.2)+1.35)/2.7,(-(z+1.75)+1.35)/2.7,WHITE) for q in(1,-1)]
        for q in(1,-1): v=f&(N[:,0]*q>.35); T=text('宇宙防衛軍　第04航空隊'); stamp(D,T,v,(4.4-z)/8.6 if q>0 else (z+4.2)/8.6,(1.02-y)/.72,WHITE); stamp(D,E,v,(-(z+6.0)*q+.85)/1.7,(1.25-y)/1.7,WHITE)
        s=ol&(ax>1.95)&(N[:,1]<.2); [C.__setitem__(s,C[s]*(1-.62*np.exp(-((ax[s]-ex)/.75)**2)*ss(ez,ez-1.2,z[s])*ss(ez-7,ez-2,z[s])*(.6+.6*D['n2'][s]))[:,None]) for ex,ez in((6.6,1.6),(13.0,-2.2))]
    if k=='STRIKER':
        f=ol&(ax<1.75)&(y<1.5); pl(f,every(z,1.05,.2)); pl(f&(np.abs(N[:,0])>.3),y-.12,.8); g=ol&(ax>1.75)&(y<.5)&(z>-5); le=np.interp(ax,[1.9,7.9],[-.2,2.7]); ch=np.interp(ax,[1.9,7.9],[4.0,1.45]); t=(le-z)/ch; pl(g,every(ax,1.0,.3)); [pl(g,(t-q)*ch) for q in(.14,.45,.74)]
        s=g&(t<.06)&(t>-.02); C[s]=C[s]*.25+np.array([.26,.27,.27])*.75; b=g&(N[:,1]<-.3); T=text('21'); [stamp(D,T,b&(x*q>0),(x-(q*6.55-.70))/1.4,(t-.24)/.50,WHITE) for q in(1,-1)]
        E=emblem(); u=g&(N[:,1]>.3); [stamp(D,E,u&(x*q>0),(-(x-q*4.6)+.62)/1.24,(-(z+.62)+.62)/1.24,WHITE) for q in(1,-1)]
        for q in(1,-1): v=ol&(N[:,0]*q>.4)&(y>-.6)&(y<.7)&(ax<1.8); stamp(D,text('宇宙防衛軍'),v,(1.2-z)/3.0 if q>0 else (z+1.8)/3.0,(.38-y)/.52,WHITE)
        s=o&(z>5.6)&(ax<.7); C[s]*=.55; D['Ro'][s]=.85
    if k=='GUNSHIP':
        f=ol&(ax<2.5)&(y<2.5); pl(f,every(z,1.35,.1)); [pl(f&(np.abs(N[:,0])>.2),y-q,.8) for q in(-1.2,1.35)]; [pl(f&(N[:,1]<-.5),ax-q,.8) for q in(.9,)]
        E=emblem(); b=f&(N[:,1]<-.5); T=text('宇宙防衛軍'); stamp(D,T,b,(x+1.8)/3.6,(2.3-z)/1.0,WHITE); stamp(D,text('G-07'),b,(x+1.5)/3.0,(.9-z)/1.25,WHITE); stamp(D,E,b,(x+1.4)/2.8,(-2.6-z)/2.8,WHITE)
        v=f&(N[:,0]<-.4); stamp(D,text('宇宙防衛軍　G-07'),v,(z+5.2)/7.4,(-.62-y)/.9,WHITE); stamp(D,E,v,(z-6.2+.8)/1.6,(.9-y)/1.6,WHITE); v=f&(N[:,0]>.4); stamp(D,E,v,(8.6-z)/1.6,(.4-y)/1.6,WHITE); stamp(D,text('G-07'),v,(-5.4-z)/2.6,(.5-y)/1.0,WHITE)
        for sz_,r in((4.6,1.0),(.6,1.2),(-3.8,1.7)): q=o*np.exp(-((x-2.4)**2+(y+.3)**2+(z-sz_)**2)/(r*r))*(.4+.7*D['n2']); C[:]=C*(1-.8*np.clip(q,0,1))[:,None]
        d=np.minimum(np.hypot(ax-7.7,z-5.6),np.hypot(ax-7.7,z+6.0)); s=ol&(d>2.9)&(d<3.7)&(y>.3); pl(s,every(np.arctan2(z-np.where(z>0,5.6,-6.0),ax-7.7)*3.3,1.3),.9)
    if k=='CRUISE':
        s=D['mt']==MI['ceram']; pl(s,every(z,.95,.2)); r=np.hypot(x,y)
        for q in(1,-1): v=s&(N[:,0]*q>.3); stamp(D,text('宇宙防衛軍　M-35'),v,(1.15-z)/2.0 if q>0 else (z+.85)/2.0,(.15-y)/.24,DARK)
        L*=.7
    if k=='BOMB':
        s=o; stamp(D,text('BK-500'),s&(N[:,0]>.3),(-z+.05)/.55,(.07-y)/.14,WHITE); stamp(D,text('BK-500'),s&(N[:,0]<-.3),(z+.60)/.55,(.07-y)/.14,WHITE)
    if k=='SENTRY':
        for q in(1,-1): v=o&(N[:,0]*q>.4)&(ax>.10); stamp(D,text('TG-15'),v,(.20-z)/.14 if q>0 else (z-.055)/.14,(.86-y)/.045,YEL)
    C*=(1-.55*L)[:,None]; H-=L*.55; D['Ro']+=.1*L
SLATE=(.050,.062,.060); G_=lambda **m:dict(olive=(SLATE,.62,.0),accent=((.115,.125,.120),.62,.0),ceram=((.50,.50,.47),.42,.0),**m)
BV.CF.update({'BOMBER':dict(kind='air',camo=0,sc=.12,paint=('accent','warn'),mat=G_(),belly=(.235,.260,.270),fade=(.12,.13,.125),hook=hook),
 'STRIKER':dict(kind='air',camo=0,sc=.25,paint=('accent','warn'),mat=G_(),belly=(.235,.260,.270),fade=(.12,.13,.125),hook=hook),
 'GUNSHIP':dict(kind='air',camo=0,sc=.15,paint=('accent','warn'),mat=G_(),belly=(.180,.200,.206),fade=(.12,.13,.125),hook=hook),
 'CRUISE':dict(kind='air',camo=0,sc=.55,paint=('accent','ceram','warn','red'),mat=G_(),hook=hook),'BOMB':dict(kind='air',camo=0,paint=('accent','warn'),mat=dict(accent=((.060,.072,.040),.60,.0)),hook=hook),
 'SENTRY':dict(kind='tur',camo=0,paint=('accent','warn'),mat=dict(olive=((.066,.080,.040),.62,.0),accent=((.105,.120,.070),.60,.0)),hook=hook)})
if __name__=='__main__':
    out=os.environ.get('OUT','out/air')
    for k in sys.argv[1:]: BV.run(k,512 if k=='BOMB' else 1024 if k in('CRUISE','SENTRY','STRIKER') else 2048,out)

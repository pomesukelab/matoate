import sys,os,math,numpy as np
sys.path.insert(0,'/home/claude/asset/rooms'); from rt import *; import rt
from PIL import Image
GOODS=['#d8322c','#f0b020','#2f8fd0','#4ca64c','#f2f2ee','#7d3fa0','#f07830','#26384a','#f0e080','#e85a9a','#1c7a6a','#ffffff','#c8d8e8','#8a1c1c']
PHARM=['#ffffff','#e8f4f0','#3fa070','#4a90c8','#f0f0f0','#e0b040','#d86a6a','#9ad0c0','#c8e0f0','#f8f8f0','#2f6fa8']
BOOK=['#7a1f1f','#1f3f7a','#2f6b2f','#6b4a1f','#333333','#a33c7a','#c9a227','#eeeeee','#5a7a9a','#9a5a2a','#d8d0c0','#203040','#b84030']
CLOTH=['#eeeeee','#2c3e50','#8e2d2d','#3d6b9a','#e8d2a0','#444444','#bcd4e6','#7a5a3a','#d8d8d8','#1c1c22','#a8b8a0']
BOTTLE=['#3a2414','#1c3a20','#0e2a3a','#6a3a14','#d8d0b8','#2a1a10','#8a1c1c']
def goods(s,x0,x1,y,z0,z1,h,pal,l,kind='box',dens=1.):
    x=x0
    while x<x1-.03:
        if kind=='box':
            w=U(.06,.15);c=pick(pal);n=rnd.randint(1,4);hh=min(h*.95,U(.5,.92)*h)
            for i in range(n):
                if x+w>x1: break
                s.box(x,y,z0+U(0,.03),x+w*.96,y+hh,z1-U(0,.03),c,l,m=1); x+=w
            x+=U(0,.015)
        elif kind=='bottle':
            c=pick(pal);n=rnd.randint(2,6);r=U(.030,.042);hh=min(h*.95,U(.6,.95)*h);x0_=x
            for i in range(n):
                if x+2*r>x1: break
                s.cyl(x+r,y,z1-r-.01,r,hh*.68,c,l,n=8,m=1); s.cyl(x+r,y+hh*.68,z1-r-.01,r,hh*.32,c,l,n=8,r2=r*.4); x+=2*r+.004
            if x==x0_: break
        elif kind=='book':
            w=U(.014,.042); hh=min(h*.95,U(.68,.92)*h); s.box(x,y,z0,x+w*.95,y+hh,z1-U(0,.03),pick(pal),l,m=3); x+=w
        elif kind=='mag':
            w=U(.20,.23); s.box(x,y,z1-.03,x+w,y+min(h*.95,.29),z1,pick(pal),l,m=2); x+=w+.01
        elif kind=='bowl':
            r=U(.07,.09);c=pick(pal);n=rnd.randint(2,5)
            for i in range(n): s.cyl(x+r,y+i*.035,(z0+z1)/2,r*.6,.06,c,l,n=10,r2=r)
            x+=2*r+.02
        elif kind=='cup':
            r=.035;c=pick(pal); s.cyl(x+r,y,(z0+z1)/2,r*.8,.075,c,l,n=8,r2=r); x+=.085
def shelf(s,x0,x1,y0,y1,z,d,n,pal,l,kind='box',col='#c8c6c0',back='#b8b6b0',side=True):
    s.box(x0,y0,z,x1,y1,z+.02,back,l)
    if side:
        s.box(x0-.02,y0,z,x0+.01,y1,z+d,col,l); s.box(x1-.01,y0,z,x1+.02,y1,z+d,col,l)
    h=(y1-y0)/n
    for i in range(n):
        y=y0+i*h; s.box(x0,y,z,x1,y+.025,z+d,col,l)
        goods(s,x0+.02,x1-.02,y+.025,z+.03,z+d-.01,h-.06,pal,l,kind)
        if kind in('box','bottle') and h>.2: # 値札の帯
            s.box(x0,y-.012,z+d,x1,y+.028,z+d+.006,'#f4f0d8',l)
            x=x0+.05
            while x<x1-.1: s.box(x,y-.010,z+d+.006,x+.06,y+.026,z+d+.009,pick(['#e03028','#f8d838','#ffffff','#ffffff']),l); x+=U(.12,.3)
    s.box(x0-.02,y1,z,x1+.02,y1+.03,z+d,col,l)
def poster(s,x,y,w,h,z,l,c='#f4f2ea'): s.box(x,y,z,x+w,y+h,z+.008,c,l,m=2)
def menu(s,x0,x1,y,z,l):
    x=x0
    while x<x1-.1: s.box(x,y,z,x+.11,y+.52,z+.006,pick(['#f0e6c8','#f4ecd8','#f0e6c8']),l,m=3); x+=.15
def lantern(s,x,y,z,l,c='#c8281c',e=.9): s.ball(x,y,z,.15,c,l,e=e,sy=1.25); s.cyl(x,y+.17,z,.06,.04,'#201810',l); s.cyl(x,y-.21,z,.06,.04,'#201810',l); s.box(x-.004,y+.2,z-.004,x+.004,3.3,z+.004,'#202020',l)
def stool(s,x,z,l,c='#a03028',h=.72): s.cyl(x,h-.07,z,.17,.07,c,l); s.cyl(x,0,z,.03,h-.07,'#a0a0a0',l,n=6); s.cyl(x,0,z,.17,.02,'#808080',l)
def table(s,x,z,l,c='#6a4426',h=.72,r=.36): s.cyl(x,h-.035,z,r,.035,c,l,n=16,m=5); s.cyl(x,0,z,.035,h-.035,'#282420',l,n=6); s.cyl(x,0,z,.22,.02,'#282420',l)
def chair(s,x,z,l,c='#4a2e1a',d=1):
    s.box(x-.2,.42,z-.2,x+.2,.46,z+.2,c,l); 
    for a in(-.18,.16):
        for b in(-.18,.16): s.box(x+a,0,z+b,x+a+.03,.42,z+b+.03,c,l)
    X=x+d*.18; s.box(X-.015,.46,z-.2,X+.015,.92,z+.2,c,l)
def person(*a): pass
def plant(s,x,z,l,h=1.1,y=0.,n=70):
    s.cyl(x,y,z,.13,.26,'#d8d4cc',l,r2=.17)
    for i in range(n):
        a,b=U(0,6.28),U(.1,1); r=.30*h*math.sin(b*2.6)+.05; X,Y,Z=x+math.cos(a)*r,y+.3+b*h*.8,z+math.sin(a)*r; w=.10*h; c=lin(pick(['#2f6a28','#3c7a30','#255a22','#4a8a3a'])); t=U(0,6.28); dx,dy=math.cos(t)*w,abs(math.sin(t))*w
        s.tri(((X-dx,Y-dy,Z),(X+dx,Y+dy*.4,Z+.03),(X,Y+dy+w*.7,Z)),c,l)
def monitor(s,x,y,z,l,back=False,w=.5): s.box(x-w/2,y+.12,z,x+w/2,y+.12+w*.58,z+.03,'#16181c',l); (not back) and s.box(x-w/2+.012,y+.13,z+.03,x+w/2-.012,y+.11+w*.58,z+.032,pick(['#5a86b8','#88a8c8','#c8d4e0','#3a6a58']),l,e=.5); s.box(x-.03,y,z+.0,x+.03,y+.14,z+.03,'#202226',l); s.box(x-.11,y,z-.06,x+.11,y+.012,z+.1,'#202226',l)
W,D,H=8.,5.,3.4
def base(wall,l=0,m=0):
    s=S(); s.box(-.2,0,-.1,W+.2,H,0,wall,0,m=m); s.box(-.3,-.1,-.1,W+.3,0,D+.4,'#8a8884',9); s.box(-.3,H,-.1,W+.3,H+.1,D+.4,'#e8e8e4',9); s.box(-.3,0,-.1,-.2,H,D,wall,9); s.box(W+.2,0,-.1,W+.3,H,D,wall,9); return s
def conv():
    s=base('#f0f0ec')
    s.box(0,2.35,0,W,2.95,.32,'#1f7a4d',0); s.box(0,2.50,.32,W,2.60,.325,'#ffffff',0,e=.4); s.box(0,2.72,.32,W,2.80,.325,'#e87820',0,e=.4)
    for i in range(10): # 冷蔵棚
        x=i*.8; shelf(s,x+.05,x+.75,.25,2.25,0,.42,5,GOODS,0,'bottle' if i<6 else 'box','#e8eaec','#f8fafc'); s.box(x-.01,.1,.42,x+.05,2.35,.48,'#c0c4c8',0); s.box(x+.07,.35,.44,x+.10,1.6,.47,'#606468',0)
    for x0,x1 in((.3,3.0),(3.4,6.1),(6.5,7.9)): shelf(s,x0,x1,.08,1.38,2.3,.34,4,GOODS,1)
    s.box(.2,1.62,2.4,3.1,1.9,2.42,'#f8d838',1,m=2)
    for x0,x1 in((.15,2.5),(2.8,5.0),(6.4,7.85)):
        for r in range(3): goods(s,x0,x1,.35+r*.33,4.35-.06*r,4.40-.06*r,.31,['#e84060','#f0b030','#3088d0','#40a860','#f4f4f4','#8848a8','#202830','#f08090'],2,'mag')
        s.box(x0-.03,.06,4.1,x1+.03,.34,4.42,'#d8dadc',2); s.box(x0-.03,.06,4.08,x1+.03,1.32,4.12,'#d0d2d4',2)
    for x in(5.35,3.2): poster(s,x,1.5,.6,.85,4.5,2)
    return s
def pharm():
    s=base('#f2f6f4'); s.box(0,2.5,0,W,3.0,.2,'#1d5fb0',0); s.box(3.3,2.55,.2,4.7,2.95,.21,'#ffffff',0,e=.5); 
    for i in range(6): shelf(s,i*1.34+.04,i*1.34+1.30,.1,2.4,0,.34,7,PHARM,0)
    s.box(4.6,0,2.0,7.6,1.0,2.6,'#f4f4f0',1); s.box(4.5,1.0,1.95,7.7,1.04,2.65,'#d8d4c8',1); monitor(s,5.4,1.04,2.3,1,True,.36); monitor(s,6.9,1.04,2.3,1,True,.36)
    s.box(4.6,.35,2.6,7.6,.62,2.61,'#40a070',1)
    shelf(s,.3,2.1,.08,1.5,2.4,.34,5,PHARM,1); shelf(s,2.4,4.1,.08,1.5,2.4,.34,5,GOODS,1)
    for x0 in(.2,2.1,5.9): # 店先の山積み
        for r in range(4):
            for q in range(4-r//2): c=pick(['#f8f8f4','#e8f0f8','#f8e8ec','#f0f4e0']); s.box(x0+.14*r+q*.42,.05+r*.26,3.9,x0+.14*r+q*.42+.40,.05+r*.26+.25,4.35,c,2,m=1)
        s.box(x0+.3,1.25,4.36,x0+1.2,1.62,4.37,'#f8d020',2,m=2)
    s.cyl(4.6,.0,4.1,.18,.9,'#38a068',2); s.ball(4.6,1.05,4.1,.22,'#48b878',2)
    return s
def ramen():
    s=base('#5a3a20',m=5); shelf(s,.4,3.6,1.5,2.3,0,.28,2,['#c8281c','#f0ece0','#283848','#f0ece0'],0,'bowl','#7a5230','#4a2e18'); menu(s,4.0,7.7,1.75,.02,0); menu(s,4.0,7.7,2.45,.02,0)
    s.box(.2,.0,.0,3.8,.92,.6,'#a8acb0',0,m=6); s.cyl(1.0,.92,.3,.24,.34,'#b8bcc0',0); s.cyl(1.7,.92,.3,.24,.34,'#b8bcc0',0); s.cyl(2.5,.92,.3,.18,.2,'#303234',0); s.box(.3,2.5,0,3.7,3.1,.55,'#c8ccd0',0,m=6)
    s.box(.5,0,1.9,7.6,.98,2.05,'#6b4a2e',1,m=5); s.box(.4,.98,1.75,7.7,1.05,2.35,'#a87444',1,m=5)
    for i in range(10): x=.9+i*.72; stool(s,x,2.75,1); (i%3!=1) and s.cyl(x,1.05,2.15,.06,.09,pick(['#c8281c','#f0ece0']),1,r2=.11); s.cyl(x+.24,1.05,2.05,.035,.14,pick(['#c83020','#e0d8c0','#40281c']),1,n=8)
    for x0 in(.4,3.0,5.6): # のれん
        for q in range(4): s.box(x0+q*.48,1.98,4.3,x0+q*.48+.455,2.70,4.31,'#b3261e',2,m=4)
        s.box(x0-.05,2.70,4.28,x0+1.95,2.73,4.33,'#4a2e18',2)
    for x in(2.68,5.28,7.7): lantern(s,x,2.35,4.35,2)
    s.box(.3,.05,4.0,1.8,.95,4.4,'#4a3018',2); [s.cyl(.5+i*.36,.95,4.2,.08,.09,'#e8e4d8',2,r2=.13) for i in range(4)]; poster(s,6.3,.7,.55,.9,4.5,2,'#f8e8b0')
    return s
def izakaya():
    s=base('#3a2616',m=5); shelf(s,.3,4.2,.9,2.5,0,.26,4,BOTTLE,0,'bottle','#5a3a20','#2a1a0e'); menu(s,4.5,7.7,1.9,.02,0); menu(s,4.5,7.7,1.2,.02,0)
    s.box(.2,0,.6,4.3,1.0,.75,'#4a2e18',0,m=5); s.box(.1,1.0,.5,4.4,1.06,1.1,'#7a4e28',0,m=5)
    for x in(.9,2.7,4.7,6.7): table(s,x,2.3,1,'#7a4e2a',r=.45); chair(s,x-.62,2.35,1,d=-1); chair(s,x+.62,2.35,1,d=1); s.cyl(x-.1,.72,2.3,.035,.17,'#c89030',1,n=8); s.cyl(x+.16,.72,2.4,.09,.03,'#e0dcd0',1)
    for x in(1.8,3.7,5.7,7.4): lantern(s,x,2.45,2.4,1)
    for x0 in(.3,4.4):
        for q in range(6): s.box(x0+q*.5,2.05,4.3,x0+q*.5+.48,2.72,4.31,'#1b2a5a',2,m=4)
        s.box(x0-.05,2.72,4.28,x0+3.05,2.75,4.33,'#4a2e18',2)
    for x,y in((.5,0),(1.1,0),(.8,.55)): s.cyl(x,y,4.0,.27,.54,'#d8c8a0',2,n=14); s.cyl(x,y+.12,4.0,.275,.02,'#8a6a38',2,n=14); s.cyl(x,y+.40,4.0,.275,.02,'#8a6a38',2,n=14)
    lantern(s,3.85,1.9,4.4,2); lantern(s,7.7,2.2,4.4,2); poster(s,6.4,.6,.5,.8,4.45,2,'#f0e0b8')
    return s
def estate():
    s=base('#eeece6'); s.box(.5,1.2,0,3.1,2.6,.02,'#d8e4d0',0,m=2); s.box(.45,1.15,0,3.15,2.65,.01,'#6a6a68',0); shelf(s,3.6,6.0,0,2.1,0,.4,5,BOOK,0,'book','#c8c4b8','#a8a498'); s.box(6.5,0,0,7.4,2.1,.04,'#8a6a48',0,m=5); s.box(1.2,0,.1,2.6,.75,.6,'#d0ccc0',0)
    for x in(.9,2.9,4.9,6.9): s.box(x-.75,.68,2.1,x+.75,.72,2.8,'#e8e4da',1); s.box(x-.72,.05,2.75,x+.72,.68,2.78,'#d8d4ca',1); monitor(s,x-.2,.72,2.35,1,True); chair(s,x+.3,1.9,1,'#2a3a50',1); s.box(x+.3,.72,2.4,x+.55,.80,2.7,'#f8f8f4',1)
    plant(s,3.9,2.4,1,1.2)
    for r in range(4):
        for q in range(16):
            if rnd.rand()<.86 and q not in(5,6,11): poster(s,.2+q*.48,.55+r*.50,.40,.44,4.5,2)
    return s
def clean():
    s=base('#e8eef4'); s.box(.2,2.42,.4,7.8,2.45,.43,'#909498',0)
    x=.3
    while x<7.6: w=U(.10,.16); s.box(x,U(1.0,1.5),.2,x+w,2.34,.62,pick(CLOTH),0,m=4); s.box(x+w*.4,2.34,.4,x+w*.6,2.44,.42,'#606468',0); x+=w+.012
    s.box(.2,.05,.1,7.8,.75,.5,'#c8d0d8',0); goods(s,.3,7.6,.75,.15,.45,.2,CLOTH,0)
    s.box(1.0,0,2.0,5.8,.95,2.6,'#f4f6f8',1); s.box(1.0,.30,2.6,5.8,.55,2.61,'#3d8fd1',1); s.box(.95,.95,1.95,5.85,1.0,2.65,'#c8ccd0',1); monitor(s,2.0,1.0,2.3,1,True,.36); [s.box(3+i*.5,1.0,2.15,3.4+i*.5,1.06+.05*(i%3),2.5,pick(CLOTH),1) for i in range(4)]
    s.box(6.3,1.95,2.3,7.7,1.98,2.33,'#909498',1); x=6.35
    while x<7.6: w=U(.09,.14); s.box(x,U(.6,.9),2.1,x+w,1.9,2.5,pick(CLOTH),1,m=4); x+=w+.015
    for x in(.3,3.4,6.6): poster(s,x,1.0,.75,1.05,4.5,2,'#e8f4ff')
    s.box(1.4,.05,4.0,2.9,.5,4.4,'#d0d8e0',2); plant(s,5.6,4.1,2,.9)
    return s
def book():
    s=base('#e0d4bc')
    for i in range(7): shelf(s,i*1.14+.04,i*1.14+1.11,.05,2.55,0,.28,7,BOOK,0,'book','#8a6238','#5a3e22')
    s.box(0,2.62,0,W,2.95,.3,'#7a3e1d',0)
    for x0,x1 in((.3,2.4),(3.0,5.1),(5.7,7.8)):
        shelf(s,x0,x1,.72,1.55,2.2,.26,2,BOOK,1,'book','#9a7244','#6a4a28'); s.box(x0-.1,0,2.3,x1+.1,.62,3.0,'#a87c4c',1,m=5)
        for q in range(int((x1-x0)/.24)):
            n=rnd.randint(2,9); c=pick(BOOK); [s.box(x0+q*.24,.62+i*.022,2.75,x0+q*.24+.19,.64+i*.022,2.98,c,1) for i in range(n)]; s.box(x0+q*.24,.62+n*.022,2.75,x0+q*.24+.19,.625+n*.022,2.98,c,1)
    for x0,x1 in((.2,2.4),(2.9,5.0),(5.9,7.8)):
        for r in range(3): goods(s,x0,x1,.42+r*.34,4.3-.07*r,4.35-.07*r,.32,BOOK+['#f4f4f4','#f0b030'],2,'mag')
        s.box(x0-.04,.05,4.05,x1+.04,.41,4.38,'#8a6238',2,m=5); s.box(x0-.04,.05,4.02,x1+.04,1.42,4.06,'#7a5430',2)
    for x in(2.45,5.2): poster(s,x,1.55,.5,.72,4.5,2)
    return s
def cafe():
    s=base('#6a4c34',m=5); s.box(.3,1.55,0,3.3,2.7,.04,'#22282a',0); s.box(.25,1.5,0,3.35,2.75,.02,'#8a6238',0)
    for i in range(9): s.box(.45+(i%3)*.95,1.72+(i//3)*.30,.04,.45+(i%3)*.95+U(.45,.75),1.78+(i//3)*.30,.045,'#d8d4c8',0)
    for y in(1.6,2.1): s.box(3.8,y,0,7.6,y+.04,.24,'#8a6238',0,m=5); goods(s,3.9,7.5,y+.04,.05,.2,.2,['#f0ece4','#e0d8c8','#386a78','#f0ece4'],0,'cup')
    s.box(.2,0,.7,7.6,1.02,.85,'#4a3222',0,m=5); s.box(.1,1.02,.55,7.7,1.08,1.25,'#a07c54',0,m=5); s.box(1.4,1.08,.7,2.3,1.5,1.1,'#b8bcc0',0,m=6); [s.cyl(3+i*.28,1.08,.9,.07,U(.18,.3),pick(['#e8dcc0','#5a3a20','#c8a060']),0) for i in range(6)]; s.box(5.4,1.08,.7,7.2,1.42,1.2,'#d8e4e8',0); goods(s,5.45,7.1,1.10,.75,1.1,.16,['#c98a3c','#e0b060','#8a4a1a','#f0d8b0','#7a2a2a'],0)
    for x in(1.1,3.1,5.0,6.9): table(s,x,2.5,1); chair(s,x-.6,2.5,1,d=-1); chair(s,x+.6,2.55,1,d=1); s.cyl(x+.1,.72,2.5,.03,.07,'#f4f0e8',1,n=8); s.cyl(x,2.15,2.5,.16,.14,'#d8b070',1,e=.55,r2=.05); s.box(x-.004,2.28,2.496,x+.004,3.35,2.504,'#202020',1)
    for x in(.5,1.25,6.7,7.5): plant(s,x,4.1,2,U(.7,1.),n=90)
    s.box(.2,.03,3.9,1.6,.30,4.35,'#7a5430',2,m=5); s.box(6.35,.03,3.9,7.85,.30,4.35,'#7a5430',2,m=5)
    for i in range(9): s.box(2.3+i*.40,1.92,4.35,2.3+i*.40+.385,2.45,4.36,'#ece4d2',2,m=4)
    s.box(2.2,2.45,4.33,6.0,2.475,4.37,'#8a6238',2); s.box(4.1,.05,4.1,4.7,1.15,4.14,'#2a2e30',2,m=2)
    return s
def office(i):
    W_,H_=6.4,3.55; wall=pick(['#d8d6ce','#cfd2d2','#e0dcd0','#c4cacc']); s=S(); s.box(-.2,0,-.1,W_+.2,H_,0,wall,0); s.box(-.3,-.1,-.1,W_+.3,0,6,'#6a6c6e',9); s.box(-.3,H_,-.1,W_+.3,H_+.1,6,'#e8e8e4',9)
    s.box(0,0,0,W_,.09,.02,'#505254',0); x=.2; k=(i%4)
    while x<W_-1.0:
        r=U(0,1)
        if r<.30: n=rnd.randint(1,4); [(s.box(x+q*.9,0,0,x+q*.9+.89,1.85 if k%2 else 1.1,.45,'#c0c2c0',0),s.box(x+q*.9+.44,.05,.45,x+q*.9+.45,1.05,.455,'#707270',0)) for q in range(n)]; (k%2==0) and goods(s,x,x+n*.9,1.1,.05,.4,.32,BOOK+['#e8e8e4']*4,0,'book'); x+=n*.9+U(.1,.5)
        elif r<.48: s.box(x,1.0,0,x+1.8,2.15,.03,'#f6f8f8',0); s.box(x-.03,.97,0,x+1.83,2.18,.02,'#a0a4a8',0); [s.box(x+.15+q*.3,1.3+U(0,.5),.03,x+.35+q*.3,1.32+U(.4,.7),.032,pick(['#3060b0','#c03028','#303030']),0) for q in range(4)]; x+=2.0
        elif r<.62: s.box(x,0,0,x+.9,2.1,.05,pick(['#7a6a58','#8a9094','#a07848']),0,m=5); s.box(x-.05,0,0,x+.95,2.15,.03,'#e0e0dc',0); s.box(x+.78,1.0,.05,x+.84,1.05,.1,'#c0c0c0',0); x+=1.15
        elif r<.74: shelf(s,x,x+1.1,0,2.0,0,.34,5,BOOK+['#e8e8e4']*3,0,'book','#b8b6b0','#a8a6a0'); x+=1.25
        elif r<.86: poster(s,x+.1,1.3,.6,.85,0,0); s.cyl(x+.4,2.55,.02,.16,.02,'#f4f4f4',0); x+=.9
        else: plant(s,x+.35,.35,0,1.3); x+=.8
    for q in range(4): X=.8+q*1.6+U(-.1,.1); s.box(X-.7,.70,.9,X+.7,.73,1.5,'#dcd8cc',0); s.box(X-.7,0,1.45,X+.7,.70,1.47,'#b8b6ae',0); monitor(s,X-.15,.73,1.15,0,rnd.rand()<.5); s.box(X+.25,.73,1.0,X+.5,.73+U(.05,.2),1.3,'#f0f0ec',0)
    return s,W_,H_
def home(i):
    W_,H_=3.2,2.95; wall=pick(['#e4dcc8','#d8ccb8','#e8e4d8','#ccd0c8','#d8c8b8']); s=S(); s.box(-.2,0,-.1,W_+.2,H_,0,wall,0); s.box(-.3,-.1,-.1,W_+.3,0,5,'#9a7448',9); s.box(-.3,H_,-.1,W_+.3,H_+.1,5,'#e8e4da',9); s.box(0,0,0,W_,.08,.02,'#8a6a48',0)
    k=i%8
    if k==0: shelf(s,.15,1.25,0,2.0,0,.3,5,BOOK,0,'book','#8a6238','#6a4a28'); s.box(1.5,.25,.1,3.0,.45,.9,'#7a4030',0); s.box(1.5,.4,.1,3.0,.95,.3,'#8a4a38',0); poster(s,1.8,1.4,.8,.6,0,0)
    elif k==1: s.box(.2,0,0,3.0,.88,.6,'#e8e4dc',0); s.box(.15,.88,0,3.05,.92,.65,'#8a8478',0); s.box(.2,1.5,0,2.2,2.2,.36,'#e0dcd2',0); s.box(2.35,0,0,3.05,1.9,.65,'#d0d4d8',0); s.cyl(.8,.92,.3,.12,.16,'#b03028',0); goods(s,1.2,2.1,.92,.1,.3,.22,['#f0ece4','#386a78','#c8a060'],0)
    elif k==2: s.box(.7,0,0,2.4,.45,.42,'#5a3e28',0,m=5); s.box(.85,.55,.1,2.25,1.35,.14,'#101214',0); s.box(.88,.58,.14,2.22,1.32,.142,'#3a4a60',0,e=.3); plant(s,2.8,.35,0,1.2); shelf(s,.1,.55,0,1.6,0,.3,4,BOOK,0,'book','#8a6238','#6a4a28')
    elif k==3: s.box(.2,0,0,1.6,2.2,.55,'#c8b090',0,m=5); s.box(.89,.05,.55,.91,2.15,.555,'#6a5438',0); s.box(1.9,0,0,2.75,2.05,.05,'#a07848',0,m=5); poster(s,2.85,1.4,.28,.4,0,0)
    elif k==4: s.box(.2,.0,.1,2.3,.42,1.4,'#e8e4e0',0); s.box(.2,.42,.1,2.3,.55,1.4,'#6a88a8',0); s.box(.15,0,0,2.35,1.0,.08,'#6a4a30',0,m=5); s.box(2.5,0,.05,2.95,.5,.5,'#7a5838',0); s.cyl(2.72,.5,.28,.03,.25,'#b0a890',0); s.cyl(2.72,.75,.28,.15,.2,'#f4e4c0',0,e=.6,r2=.09)
    elif k==5: poster(s,.4,1.2,.9,.65,0,0); poster(s,1.6,1.3,.5,.5,0,0); poster(s,2.3,1.15,.6,.8,0,0); s.box(.3,.4,.1,2.9,.75,.5,'#5a6a58',0); s.box(.3,.0,.1,2.9,.42,.95,'#647862',0)
    elif k==6: [shelf(s,.1+q*1.02,1.1+q*1.02,0,2.3,0,.3,6,BOOK if q!=1 else GOODS,0,'book' if q!=1 else 'box','#d8d4ca','#c0bcb2') for q in range(3)]
    else: s.box(.3,.72,.05,1.9,.76,.65,'#a8845a',0,m=5); s.box(.32,0,.1,.36,.72,.6,'#806040',0); s.box(1.84,0,.1,1.88,.72,.6,'#806040',0); monitor(s,1.0,.76,.25,0); chair(s,1.2,1.0,0,'#38424c'); shelf(s,2.2,3.0,0,1.9,0,.3,5,BOOK+GOODS,0,'book','#e8e4dc','#d0ccc4'); poster(s,.5,1.55,1.0,.7,0,0)
    return s,W_,H_
def enc(a): return np.clip(np.sqrt(np.clip(a,0,1))*255+.5,0,255).astype(np.uint8)
OUT='/home/claude/asset/work/out/x/'
if __name__=='__main__':
    what=sys.argv[1] if len(sys.argv)>1 else 'all'; q=float(os.environ.get('Q','1')); F=2 if q>=1 else 1
    if what in('all','rooms'):
        A=np.zeros((1024,2048,3),np.uint8)
        for i in range(16):
            s,w,h=office(i) if i<8 else home(i-8); L=[(w*.25,h-.03,1.8,1.2,.4,(1.6,1.6,1.55)),(w*.75,h-.03,1.8,1.2,.4,(1.6,1.6,1.55))]; im=render(s,0,w,h,512*F,256*F,L,amb=.5,ns=int(8*q)+2,na=int(16*q)+4); im=down(im,F) if F>1 else im
            y,x=(i//4)*256,(i%4)*512; A[y:y+256,x:x+512]=enc(im[...,:3]*.95); print(i,im[...,:3].mean().round(3),flush=True)
        Image.fromarray(A).save(OUT+'rooms.jpg',quality=86); print(os.path.getsize(OUT+'rooms.jpg')//1024,'KB')
    if what in('all','shops'):
        A=np.zeros((2048,2048,4),np.uint8); K=[conv,pharm,ramen,izakaya,estate,clean,book,cafe]; TW,TH=682,256
        for i,f in enumerate(K):
            s=f(); dark=f in(ramen,izakaya,cafe); L=[(x,H-.04,z,1.2,.3,(1.0,.86,.62) if dark else (1.05,1.05,1.02)) for x in(1.3,4.,6.7) for z in(1.3,3.3)]
            for l in range(3):
                im=render(s,l,W,H,TW*F,TH*F,L,amb=.26 if dark else .42,ns=int(12*q)+6,na=int(16*q)+4); im=down(im,F) if F>1 else im; im=fillrgb(im,24)
                y,x=i*256,l*TW; A[y:y+256,x:x+TW,:3]=enc(im[...,:3]); A[y:y+256,x:x+TW,3]=np.clip(im[...,3]*255+.5,0,255) if l else 255
            print(f.__name__,flush=True)
        Image.fromarray(A).save(OUT+'shops.webp',quality=82,method=5,exact=True); print(os.path.getsize(OUT+'shops.webp')//1024,'KB'); B=Image.new('RGB',(2048,2048),(60,70,80)); B.paste(Image.fromarray(A[...,:3]),(0,0),Image.fromarray(A[...,3])); B.save('/tmp/shops.jpg',quality=88)

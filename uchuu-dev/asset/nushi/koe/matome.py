# 作った声を、ゲームが読む形にまとめる：matome.py 声の場所 出力の場所 番号… [-26 26番の声の場所]
#   → 出力の場所に v<番号>.bin。-26 を付けると、山の主の音 snd.bin の中の声（v: の 30 個）だけを入れかえた snd.bin と、op_8_1.mp3 も作る
import json,struct,os,sys,collections
from ba import SHO,PAGE,PUB
a=sys.argv[1:];S26=None
if '-26' in a:i=a.index('-26');S26=a[i+1]+'/';a=a[:i]+a[i+2:]
S,O=a[0]+'/',a[1]+'/';U=PUB;os.makedirs(O,exist_ok=True)
def rd(p):b=open(p,'rb').read();h=struct.unpack('<I',b[:4])[0];return json.loads(b[4:4+h]),b[4+h:]
def wr(p,I):
    H={};B=b''
    for k,b,x in I:H[k]=[len(B),len(b)]+x;B+=b
    h=json.dumps(H,separators=(',',':'),ensure_ascii=True).encode();open(p,'wb').write(struct.pack('<I',len(h))+h+B);return 4+len(h)+len(B)
def clean(b):   # 頭の ID3 と、前後の、音でない物を落とす
    i=0
    if b[:3]==b'ID3':i=10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|(b[9]&127))
    return b[i:]
tot=[0,0]
for n in map(int,a[2:]):
    p=f'{U}v{n}.bin';H,B=rd(p) if os.path.exists(p) else ({},b'');ks=sorted(H) or sorted(f[:-4] for f in os.listdir(S) if f.endswith('.mp3') and f.split('_')[1]==str(n-1));I=[]   # まだ無い作戦は、声の場所にある分
    for k in ks:
        b=clean(open(f'{S}{k}.mp3','rb').read());assert b[0]==0xff and b[1]&0xe0==0xe0,(k,b[:8]);I.append((k,b,H[k][2:] if k in H else []))
    q=wr(f'{O}v{n}.bin',I);z=os.path.getsize(p) if H else 0;tot[0]+=z;tot[1]+=q;print(n,len(I),'個',z,'→',q)
if S26:
    H,B=rd(U+'snd.bin');I=[];c=0
    for k,v in H.items():
        b=B[v[0]:v[0]+v[1]]
        if k.startswith('v:'):b=clean(open(f'{S26}{k[2:]}.mp3','rb').read());c+=1
        I.append((k,b,v[2:]))
    q=wr(O+'snd.bin',I);print('snd',c,'個',os.path.getsize(U+'snd.bin'),'→',q,'合計',tot,'差',tot[1]-tot[0]+q-os.path.getsize(U+'snd.bin'))
    b=clean(open(S26+'op_8_1.mp3','rb').read());open(O+'op_8_1.mp3','wb').write(b);print('op_8_1',os.path.getsize(SHO+'../../game/op_8_1.mp3'),'→',len(b))
# 読み返して確かめる
for f in sorted(os.listdir(O)):
    if f.endswith('.bin'):
        H,B=rd(O+f);e=0
        for k,v in H.items():assert v[0]==e,(f,k);e+=v[1]
        assert e==len(B),f
print('読み返し OK')

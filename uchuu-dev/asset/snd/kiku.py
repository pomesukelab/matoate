# 音を聞けない環境で、音を確かめる道具：周波数の絵、大きさ（耳の感じ方に近い測り方）、スマホの小さなスピーカーで残る大きさ、音の種類を当てる計算（YAMNet）
#   python3 kiku.py 絵.png 音1.wav 音2.mp3 …　（YN=/tmp/yamnet.tflite があれば「足音」「重い車」などの点数も出す）
#   YAMNet は https://storage.googleapis.com/mediapipe-models/audio_classifier/yamnet/float32/1/yamnet.tflite（約 4MB。コミットしない）と pip install ai-edge-litert
import sys,os,subprocess,zipfile,numpy as np
from scipy import signal
def rd(f,sr=44100,ch=1): x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac',str(ch),'-ar',str(sr),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(float);return x if ch==1 else x.reshape(-1,ch)
def kw(x,sr): x=signal.resample_poly(x,480,int(sr/100));return signal.lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],signal.lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x))
def lufs(x,sr=44100): return -.691+10*np.log10(np.mean(kw(x,sr)**2)+1e-12)
def phone(x,sr=44100): return signal.sosfilt(signal.butter(3,[350,12000],'band',fs=sr,output='sos'),x) # スマホの小さなスピーカーで残る分
def spec(x,sr,w,h,fmin=40,fmax=14000,rng=66,nfft=2048):
    n=min(nfft,max(256,len(x)//2));x=np.concatenate([x,np.zeros(n)]);k=np.linspace(0,len(x)-n,w).astype(int);W=np.hanning(n);A=np.abs(np.fft.rfft(np.stack([x[i:i+n]*W for i in k]),axis=1)).T;P=20*np.log10(A+1e-9);f=np.fft.rfftfreq(n,1/sr);ix=np.interp(np.geomspace(fmax,fmin,h),f,np.arange(len(f))).astype(int);v=np.clip((P[ix]-(P.max()-rng))/rng,0,1)
    return (np.stack([np.clip(v*2.4-.6,0,1),np.clip(v*1.9-.75,0,1)**1.1,np.clip(np.where(v<.5,v*1.7,1.7-v*1.7+np.clip(v*4-3.2,0,1)),0,1)],-1)*255).astype('uint8')
def font(s):
    from PIL import ImageFont
    for f in ('/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf',):
        if os.path.exists(f): return ImageFont.truetype(f,s)
    return ImageFont.load_default()
def sheet(items,out,sr=44100,W=None,H=112):
    from PIL import Image,ImageDraw
    lg=[q for q in items if len(q[1])>sr*1.9];st=[q for q in items if len(q[1])<=sr*1.9];c=6;w=1200;cw=w//c;rows=len(lg)+(len(st)+c-1)//c;im=Image.new('RGB',(w,rows*(H+20)),(18,18,22));d=ImageDraw.Draw(im);ft=font(12)
    def one(nm,x,X,Y,W): im.paste(Image.fromarray(spec(x,sr,W-6,H)),(X+3,Y+18));d.text((X+4,Y+2),f'{nm} {len(x)/sr:.2f}s '+(f'LUFS {lufs(x,sr):.0f} スマホ {lufs(phone(x,sr),sr):.0f} 山 {np.abs(x).max():.2f}' if W>300 else f'山{np.abs(x).max():.2f}'),fill=(235,235,240),font=ft)
    for i,(n,x) in enumerate(lg): one(n,x,0,i*(H+20),w)
    for i,(n,x) in enumerate(st): one(n,x,i%c*cw,(len(lg)+i//c)*(H+20),cw)
    im.save(out)
_y=None
def yam(x,sr=44100): # 521 種類の点数（平均）と、その名前
    global _y
    M=os.environ.get('YN','/tmp/yamnet.tflite')
    if _y is None: from ai_edge_litert.interpreter import Interpreter;it=Interpreter(M,num_threads=4);it.allocate_tensors();_y=(it,it.get_input_details()[0]['index'],it.get_output_details()[0]['index'],zipfile.ZipFile(M).read('yamnet_label_list.txt').decode().split('\n'))
    it,I,O,L=_y;x=signal.resample_poly(x,160,int(sr/100));x=x/(np.abs(x).max()+1e-9)*.7;x=np.concatenate([x,np.zeros(max(0,15600-len(x)))]);S=[]
    for i in range(0,len(x)-15599,7800): it.set_tensor(I,x[i:i+15600].astype(np.float32));it.invoke();S.append(it.get_tensor(O)[0].copy())
    return np.mean(S,0),L
def top(x,sr=44100,k=6): m,L=yam(x,sr);return '、'.join(f'{L[i]} {m[i]:.2f}' for i in np.argsort(-m)[:k])
if __name__=='__main__':
    it=[(os.path.basename(f),rd(f)) for f in sys.argv[2:]];sheet(it,sys.argv[1])
    if os.path.exists(os.environ.get('YN','/tmp/yamnet.tflite')):
        for n,x in it: print(n,'｜',top(x))

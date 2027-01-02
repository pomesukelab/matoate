# 支援に来る隊の無線の声を作る：python3 shien_voice.py 出力.bin
#   **いまのゲームの声は、これではなく `asset/nushi/koe/make_sup.py` で作る**（pub94。前からの声を音の単位に切ってつなぐので、はっきり聞こえる）。台詞の表 L は、そちらもここから読む
#   Open JTalk と HTS voice「Mei」（名古屋工業大学 / CC BY 3.0）で読み上げ、WORLD で高さと声の太さを変える（クレジットはゲームの中に前からある）
#   入れる物：pip install --only-binary :all: pyopenjtalk-plus pyworld-prebuilt（ゲームを動かすのには要らない）
import numpy as np,sys,json,struct,subprocess,pyopenjtalk,pyworld as pw
# 声：高さの倍率、声の太さ（1 より小さいと太い）、抑揚、速さ
V={'A':(.50,.835,1.15,1.10),'B':(.56,.865,1.25,1.16),'C':(.46,.81,1.0,1.02),'O':(.80,.975,1.05,1.08)}
L={'kb0':('C','砲兵隊、了解。撃ち方、はじめ！'),'kb1':('C','座標を受け取った。砲撃を開始する！'),
 'bk0':('A','こちら爆撃隊。目標を確認、投下する！'),'bk1':('A','爆撃機、進入。頭を下げていろ！'),
 'ks0':('B','攻撃機、突入する。離れていろ！'),'ks1':('B','了解、なぎ払う！'),
 'gs0':('A','ガンシップ、配置についた。'),'gs1':('A','目標、とらえた。撃つ！'),'gs2':('A','次弾、発射！'),
 'ms0':('O','巡航ミサイル、発射。衝撃に備えてください。'),'ms1':('O','ミサイル、最終誘導。離れてください。'),
 'el0':('O','衛星、照準よし。照射を開始します。'),'el1':('O','衛星レーザー、出力最大。'),
 'ng0':('O','そこには届きません。空の見える場所を指定してください。')}
def say(v,t):
    q,fm,ex,sp=V[v]; x,sr=pyopenjtalk.tts(t,speed=sp,half_tone=0); x=np.asarray(x,np.float64); x/=32768. if np.abs(x).max()>4 else 1.
    f0,ti=pw.harvest(x,sr,f0_floor=90,f0_ceil=600); s=pw.cheaptrick(x,f0,ti,sr); a=pw.d4c(x,f0,ti,sr); on=f0>0; m=np.exp(np.mean(np.log(f0[on]))); g=f0.copy(); g[on]=m*q*np.exp((np.log(f0[on])-np.log(m))*ex)
    n=s.shape[1]; k=np.minimum(np.arange(n)/fm,n-1); i=k.astype(int); w=k-i; j=np.minimum(i+1,n-1); wp=lambda z:z[:,i]*(1-w)+z[:,j]*w; y=pw.synthesize(np.ascontiguousarray(g),np.ascontiguousarray(np.exp(wp(np.log(s+1e-16)))),np.ascontiguousarray(np.clip(wp(a),0,1)),sr)
    e=np.abs(y); o=np.where(e>e.max()*.012)[0]; y=y[max(0,o[0]-int(.02*sr)):o[-1]+int(.05*sr)]; y=y/np.abs(y).max(); y=np.tanh(y*2.2)/np.tanh(2.2)*.9; return y,sr,m*q
if __name__=='__main__':
    H={};B=b''
    from multiprocessing import Pool
    for (k,(v,t)),(y,sr,m) in zip(L.items(),Pool(4).starmap(say,L.values())):
        p=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','highpass=f=180,lowpass=f=5200','-ar','16000','-c:a','libmp3lame','-b:a','32k','-f','mp3','-'],input=y.astype(np.float32).tobytes(),capture_output=True,check=True).stdout; H[k]=[len(B),len(p)]; B+=p; print(k,v,'%.2f秒 %dHz %dKB'%(len(y)/sr,m,len(p)//1024),t)
    h=json.dumps(H).encode(); h+=b' '*((-len(h)-4)%4); open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B); print(len(B)//1024,'KB')

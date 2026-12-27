# 車両の絵を、ゲームで読む大きさに縮める（GPU で使う量を減らす）：Quest は色 1536・凹凸 1024・影 512、スマホは色 1024・凹凸 512・影 512
import cv2,sys,os
O='out/veh/'; os.makedirs(O+'p',exist_ok=True)
for k in sys.argv[1:] or ('SCB','APH','APT','MLH','MLT','VHW'):
    h=2 if k=='VHW' else 1
    for d,sz in (('',dict(c=1536,n=1024,m=512)),('p/',dict(c=1024,n=512,m=512))):
        for e,s in sz.items():
            im=cv2.imread(f'{O}{k}_{e}.jpg'); s=s//h if not(h==2 and d=='' and e=='c') else 1024; im=cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA) if im.shape[0]!=s else im
            ss=cv2.IMWRITE_JPEG_SAMPLING_FACTOR_420 if e=='c' else cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444; cv2.imwrite(f'{O}{d}v_{k}_{e}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,dict(c=86,n=86,m=84)[e],cv2.IMWRITE_JPEG_SAMPLING_FACTOR,ss])

# 追加した武器と機体の絵を、ゲームで読む大きさに縮める：python3 arms_tex.py air|gun 名前…
#   air: out/air/<名前> → out/air/a_<名前>（色 1024、凹凸 512、影 512）　gun: out/<名前> → out/p/<名前>（スマホと PC）
import cv2,sys,os
B=os.environ.get('OUT','out/'); mode=sys.argv[1]; os.makedirs(B+('air' if mode=='air' else 'p'),exist_ok=True)
for k in sys.argv[2:]:
    src=B+('air/' if mode=='air' else '')+k; dst=B+('air/a_' if mode=='air' else 'p/')+k; tot=0
    for e,s,q in (('c',1024,82),('n',512,86),('m',512,80)):
        im=cv2.imread(f'{src}_{e}.jpg'); s=min(s,im.shape[0]); im=cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA) if im.shape[0]!=s else im
        ss=cv2.IMWRITE_JPEG_SAMPLING_FACTOR_420 if e=='c' else cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444; cv2.imwrite(f'{dst}_{e}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,q,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,ss]); tot+=os.path.getsize(f'{dst}_{e}.jpg')
    print(k,tot//1024,'KB')

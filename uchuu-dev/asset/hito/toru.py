# 人の下見：開いたままのゲーム（game/t/live.mjs）に動きと場所を送って、続けて撮る。1 枚 1〜2 秒
#   先に  cd /home/claude/uvr2/t && BW=560 BH=720 ML=7 AT=0,5,3.6 node live.mjs &   （READY と出るまで約 80 秒。ML=作戦、AT=立つ場所と向き。ML=23 で夜）
#   python3 toru.py 出力.jpg 動き "カメラ|カメラ" [名前,…] [秒,秒,…] [銃] [力]
#     動き：idle run walk fire reload knock die、身ぶりは g_ear g_helm g_pat g_belly g_ok g_stop など　名前：saeki marco azuma lin me
#     カメラ：角度,高さの角度,距離,見る高さ,画角（体のまん中から）。頭の前に h: を付けると、顔の向きに合わせて頭を中心にする（"h:.3,.02,.62,-.03,34"）
#   python3 toru.py hot   作り直した形と絵を、開いたままの画面に入れ替える（絵の並べ方を変えたときは、開き直す）
#   python3 toru.py quit  終わる
import sys,os,json,base64,io,urllib.request; from PIL import Image
O=urllib.request.build_opener(urllib.request.ProxyHandler({})); IX=dict(saeki=0,marco=1,azuma=2,lin=3)
def req(p,b=''): 
    r=O.open(urllib.request.Request('http://127.0.0.1:8123'+p,data=b.encode()),timeout=100).read().decode()
    if r.startswith('ERR'): print(r[:1500])
    return r
ev=lambda js:req('/ev',js)
HEAD="""(()=>{const v=__vr,Q=v.EG_,sk=(TT.m?TT.m.T:v.TP_).sk;sk.root.updateMatrixWorld(true);const h=sk.head.getWorldPosition(new Q.THREE.Vector3()),z=new Q.THREE.Vector3(0,0,1).applyQuaternion(sk.fb.q).applyQuaternion(sk.head.getWorldQuaternion(new Q.THREE.Quaternion()));return JSON.stringify([Math.atan2(z.x,z.z)-AY,h.x-TT.pos.x,h.y-TT.pos.y,h.z-TT.pos.z]);})()"""
SHOT="""(()=>{const c=[%s],o=[%f,%f,%f],Q=__vr.EG_,T=TT;window.ECAM=cam=>{const yw=AY,off=new Q.THREE.Vector3(Math.sin(yw+c[0])*Math.cos(c[1])*c[2],Math.sin(c[1])*c[2],Math.cos(yw+c[0])*Math.cos(c[1])*c[2]),tg=new Q.THREE.Vector3(T.pos.x+o[0],T.pos.y+c[3]+o[1],T.pos.z+o[2]);const cp=tg.clone().add(off);cp.y=Math.max(cp.y,Q.groundY(cp.x,cp.z)+.08);cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tg);cam.fov=c[4];cam.near=.05;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);};STEP(.25);return SHOT();})()"""
def shot(cam):
    o=(0,0,0)
    if cam[0]=='h': c=[float(x) for x in cam[2:].split(',')]; q=json.loads(ev(HEAD)); c[0]+=q[0]; o=q[1:]; cam=','.join(map(str,c))
    return Image.open(io.BytesIO(base64.b64decode(ev(SHOT%((cam,)+tuple(o))).split(',')[1]))).convert('RGB')
ACT="""(()=>{const v=__vr,a='%s',F=%f,n=window.NN;if(n&&n.m)for(const k of ['hpFill','hpBg'])if(n.m[k])n.m[k].visible=false;if(a.startsWith('g_')&&n){n.m.T.sk.sq.ge=null;n.m.T.sk.sq.gI=99;v.SQ_.ges(n,a.slice(2));}
if(a==='knock'){if(n)v.knockNPC(n,HD,F,F*.6);else v.knockPlayer(HD,F,F*.6);}else if(a==='die'&&!n){v.P.invuln=0;v.P.hp=1;v.P.vel.set(HD.x*F*.5,0,HD.z*F*.5);v.hurtP_(99);}else if(a==='die'){n.lastHit=HD.clone();v.hurtNPC(n,1e9,HD,F);}
if(a==='reload'&&n){n.rlT=n.rlD=({ar:2,sg:2.1,sr:2.3})[n.wpn]||2.5;n.fireCd=n.rlT+.1;n.burst=0;}return 1})()"""
HOT="""(async()=>{const v=__vr,H=v.HT_,X=v.HTX_,q='?'+Date.now(),B='fp/hito/',P=/iPhone/.test(navigator.userAgent)?'p/':'';const N=['fuku_c','fuku_n','kao_c','kao_n'];
for(let i=0;i<4;i++){const im=new Image();im.crossOrigin='anonymous';im.src=B+P+N[i]+'.jpg'+q;await im.decode();H.T[i].image=im;H.T[i].needsUpdate=true;}
const [f,k]=await Promise.all(['fuku.bin','kao.bin'].map(async n=>X.htGeo(await new Response((await fetch(B+n+q)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())));H.F=f;H.K=k;H.B={};H.H={};let n=0;
const L=v.npcs_().map(o=>o.m.T);L.push(v.TP_);for(const T of L){if(!T.sk||!T.sk.fb)continue;const w=T===v.TP_?X.HTW.me:X.HTW[T.who]||X.HTN[(T.who|0)%X.HTN.length];T.sk.body.geometry=X.htBody(w[2],w[4]);T.sk.gear.geometry=X.htHead(w[0],w[1]);for(const m of[T.sk.body,T.sk.gear]){m.userData.g0=undefined;m.userData.gl=undefined;}T.sk.phK=undefined;n++;}return n+' 人';})()"""
if __name__=='__main__':
    a=sys.argv[1:]+['']*7
    if a[0]=='hot': print(ev(HOT))
    elif a[0]=='quit': print(req('/quit'))
    else:
        I=[]; ts=[float(x) for x in (a[4] or '.6').split(',')]
        for k in (a[3] or 'saeki,marco,azuma,lin').split(','):
            req('/pose',json.dumps(dict(a='idle' if a[1].startswith('g_') else a[1],wp=a[5] or 'ar',I=IX.get(k,0),pre=.8,who='me' if k=='me' else 'npc',ks=3))); ev(ACT%(a[1],float(a[6] or 12))); t=0
            for x in ts:
                if x>t: ev('STEP(%f)'%(x-t)); t=x
                for c in a[2].split('|'): I.append(shot(c)); t+=.25
        W=Image.new('RGB',(sum(i.size[0] for i in I),I[0].size[1])); x=0
        for i in I: W.paste(i,(x,0)); x+=i.size[0]
        W.save(a[0],quality=90); print(W.size,'エラー',req('/err')[:600])

# 区画ごとの電気（part_den.js）：停電の街で、区画ごとに灯りがもどる・消える。patch_sk.py のあとに exec する
# PWU：街を 56m の区画に分けた 12 列。1 列が 1 つの数で、区画ごとに 1 ビット（1 なら電気が来ている）。使わない作戦では、いつも全部 1
r("const SIGU={value:new Float32Array(10)};","const SIGU={value:new Float32Array(10)},PWU={value:new Float32Array(12).fill(4095)};\nconst PW_GL='uniform float pwM[12];float pwAt(vec2 w){vec2 c=clamp(floor((w+326.)/56.),0.,11.);return mod(floor(pwM[int(c.y)]/exp2(c.x)),2.);}\\n';")
def _in(a,b,n=1): # _A〜_B の中だけで置きかえる
    global s
    t=s[_i:_j];assert t.count(a)==n,(t.count(a),a[:80]);s=s[:_i]+t.replace(a,b)+s[_j:]
# スマホと PC の窓と店
_i=s.index("glassMat.onBeforeCompile=sh=>{");_j=s.index("customProgramCacheKey",_i)
_in("sh.uniforms.rNight=WU.night;","sh.uniforms.rNight=WU.night;sh.uniforms.pwM=PWU;")
_j=s.index("customProgramCacheKey",_i)
_in("sh.vertexShader='attribute vec4 aux;varying vec4 vAux;","sh.vertexShader=PW_GL+'attribute vec4 aux;varying float vPw;varying vec4 vAux;")
_j=s.index("customProgramCacheKey",_i)
_in("vWP2=(modelMatrix*q).xyz;","vWP2=(modelMatrix*q).xyz;vPw=pwAt(vWP2.xz);")
_j=s.index("customProgramCacheKey",_i)
_in("uniform vec4 rNight;varying vec4 vAux;","uniform vec4 rNight;varying float vPw;varying vec4 vAux;")
r("*(1.-rNight.y);\n wLc=of?","*(1.-rNight.y)*vPw;\n wLc=of?")
r("*(1.-.985*rNight.y);}","*(1.-.985*(1.-(1.-rNight.y)*vPw));}")
# 看板
r("sh.uniforms.sgNight={value:REALU.night};sh.fragmentShader='uniform vec4 sgNight;\\n'+sh.fragmentShader.replace(","sh.uniforms.sgNight={value:REALU.night};sh.uniforms.pwM=PWU;sh.vertexShader=PW_GL+'varying float vPw;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\n{vec4 q=vec4(transformed,1.);\\n#ifdef USE_INSTANCING\\nq=instanceMatrix*q;\\n#endif\\nvPw=pwAt((modelMatrix*q).xz);}');sh.fragmentShader='uniform vec4 sgNight;varying float vPw;\\n'+sh.fragmentShader.replace(")
r("sgNight.x*(1.-sgNight.y)*1.15","sgNight.x*(1.-sgNight.y)*vPw*1.15")
# 遠くの壁
r("sh.uniforms.bfE=BFU.e;\n    sh.vertexShader='attribute vec4 aux;varying vec4 vF;varying vec2 vFu;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvF=aux;vFu=uv;');","sh.uniforms.bfE=BFU.e;sh.uniforms.pwM=PWU;\n    sh.vertexShader=PW_GL+'attribute vec4 aux;varying vec4 vF;varying vec2 vFu;varying float vPw;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvF=aux;vFu=uv;{vec4 q=vec4(transformed,1.);\\n#ifdef USE_INSTANCING\\nq=instanceMatrix*q;\\n#endif\\nvPw=pwAt((modelMatrix*q).xz);}');")
r("uniform vec2 bfE;varying vec4 vF;varying vec2 vFu;\\nfloat bfH","uniform vec2 bfE;varying vec4 vF;varying vec2 vFu;varying float vPw;\\nfloat bfH")
r("*mix(1.,.42,smoothstep(.5,1.,bfE.y))*l*bg*","*mix(1.,.42,smoothstep(.5,1.,bfE.y))*l*vPw*bg*")
r("bf.rgb*(bfE.x*.55*step(","bf.rgb*(bfE.x*vPw*.55*step(")
# 街灯、信号、自動販売機などの光る面
r("sh.uniforms.rpSig=SIGU;sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec2 rm;","sh.uniforms.rpSig=SIGU;sh.uniforms.pwM=PWU;sh.vertexShader=PW_GL+sh.vertexShader.replace('void main() {','attribute vec2 rm;")
r("vEm.rgb*=rpSig[int(em.w-1.5)];vEm.w=0.;}');","vEm.rgb*=rpSig[int(em.w-1.5)];vEm.w=0.;}').replace('#include <begin_vertex>','#include <begin_vertex>\\n{vec4 q=vec4(transformed,1.);\\n#ifdef USE_INSTANCING\\nq=instanceMatrix*q;\\n#endif\\nvEm.rgb*=pwAt((modelMatrix*q).xz);}');")
# Quest：看板と壁（VWM）、窓と店（VGM）
_i=s.index("VWM.onBeforeCompile=sh=>{");_j=s.index("VWM.customProgramCacheKey",_i)
_in("sh.vertexShader='attribute vec4 vm;attribute vec4 vc;varying vec4 vVM;","sh.uniforms.pwM=PWU;sh.vertexShader=PW_GL+'attribute vec4 vm;attribute vec4 vc;varying float vPw;varying vec4 vVM;")
_j=s.index("VWM.customProgramCacheKey",_i)
_in("vVU=uv;'","vVU=uv;{vec4 q=vec4(transformed,1.);\\n#ifdef USE_INSTANCING\\nq=instanceMatrix*q;\\n#endif\\nvPw=pwAt((modelMatrix*q).xz);}'")
_j=s.index("VWM.customProgramCacheKey",_i)
_in("uniform float vrEm;varying vec4 vVM;","uniform float vrEm;varying float vPw;varying vec4 vVM;")
_j=s.index("VWM.customProgramCacheKey",_i)
_in("if(vrEm>0.&&mod(vVM.w,128.)>63.5)","if(vrEm>0.&&vPw>.5&&mod(vVM.w,128.)>63.5)")
_i=s.index("VGM.onBeforeCompile=sh=>{");_j=s.index("VGM.customProgramCacheKey",_i)
_in("sh.vertexShader='attribute vec4 aux;attribute vec4 gsz;","sh.uniforms.pwM=PWU;sh.vertexShader=PW_GL+'varying float vPw;attribute vec4 aux;attribute vec4 gsz;")
_j=s.index("VGM.customProgramCacheKey",_i)
_in("vAux=aux;vAux.xy=(floor(aux.xy*256.)+.5)/256.;","{vec4 q=vec4(transformed,1.);\\n#ifdef USE_INSTANCING\\nq=instanceMatrix*q;\\n#endif\\nvPw=pwAt((modelMatrix*q).xz);}vAux=aux;vAux.xy=(floor(aux.xy*256.)+.5)/256.;")
_j=s.index("VGM.customProgramCacheKey",_i);_t=s[_i:_j];_c=_t.count('vrEm');assert _c==10 or _c>6,_c
_t=_t.replace('vrEm','vrEq').replace("uniform float vrEq,wFar;","uniform float vrEm,wFar;varying float vPw;float vrEq;",1).replace("\n wNg=normalize(vWN);","\n vrEq=vrEm*mix(.004,1.,vPw);wNg=normalize(vWN);",1);assert _t.count('vrEm,wFar;varying float vPw')==1 and _t.count('vrEq=vrEm*mix')==1;s=s[:_i]+_t+s[_j:]
# 遠い景色の街：壁の外（北）は、灯りがない
# 街灯の光だまり（スマホと PC は GLT、Quest は奥まりの絵の 3 つめの色）、灯りのまわりのにじみ、信号
r("const L=(BK.lamp?BK.lamp.items:[]).filter(i=>i.alive),E=new Float32Array(S*S),R=21;","const L=(BK.lamp?BK.lamp.items:[]).filter(i=>i.alive&&denOn(i.x,i.z)),E=new Float32Array(S*S),R=21;")

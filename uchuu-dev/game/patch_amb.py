# 街の気配：地図ごとの環境音（part_amb.js）、鳥（part_bird.js）、変わる信号（part_sig.js）をつなぐ
r("function updateWeather(dt,time){\n","function updateWeather(dt,time){\n  ambTick();brdFrame(dt);sigTick();cldFrame(dt);\n")
r("const b=SFX.buf[name];if(!b||!AC)return false;o=o||{};\n  const s=AC.createBufferSource();","const b=SFX.buf[name];if(!b||!AC)return false;o=o||{};ambLoud(name,o.gain||1);\n  const s=AC.createBufferSource();")
r("g.connect(master);s.start();rainSrc=s;}","g.connect(master);s.start();rainSrc=s;AMB.rn=g;}")
# 信号：灯りの頂点に番号を付けて（2〜11。前の 5 つが ph 0 の道、後ろの 5 つが交差する道）、消えている灯りの光は計算式で 0 にする
r("const REALU={sunDir:","const SIGU={value:new Float32Array(10)};\nconst REALU={sunDir:")
r("sh.uniforms.rpNight=RPN;sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec2 rm;attribute vec4 em;\\nvarying vec2 vRM;varying vec4 vEm;\\nvoid main() {\\nvRM=rm;vEm=em;');","sh.uniforms.rpNight=RPN;sh.uniforms.rpSig=SIGU;sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec2 rm;attribute vec4 em;uniform float rpSig[10];\\nvarying vec2 vRM;varying vec4 vEm;\\nvoid main() {\\nvRM=rm;vEm=em;if(em.w>1.5){vEm.rgb*=rpSig[int(em.w-1.5)];vEm.w=0.;}');")
r("(g=>{g.userData.lk=1;return g;})(REALP.signal(ph))","(g=>{g.userData.lk=1;return sigTag(g,ph);})(REALP.signal(ph))")

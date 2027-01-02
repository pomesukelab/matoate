# 作戦を終えて、題字・作戦を選ぶ画面・VR の作戦室にもどったら、戦場の音を残さない。patch.py から読み込む（試験は t/nokorioto.mjs）
# 1. 題字のうしろでは、虫の群れがいつも街を走っている（titleAmbience）。前は、1 回でも遊んだあと（音を読んだあと）は、その鳴き声、噛みつき、木や柵を踏みたおす音が、題字にいる間ずっと鳴った。
#    題字では、場所のある音を鳴らさない。false を返すと「音がまだ無い」と見て前の電子音を鳴らすので、true を返す
r("function playAt(name,pos,o){\n  if(VR.on)return vaPlay(name,pos,o);\n  const L=G.state==='title'?camera.position:P.pos;","function playAt(name,pos,o){\n  if(G.state==='title')return true;if(VR.on)return vaPlay(name,pos,o);\n  const L=P.pos;")
# 2. 1 回だけ鳴る長い音（警報 12 秒、建物が崩れる音 6 秒、山の主の声など）は、戦場を片づけるとき（clearWorld）に、束ごと小さくして外す。次の出撃にも残さない。
#    鳴り続ける音は、前から aLoopEnd と ambSet が止めている
r("function playS(name,o){","""function sfxOne(){if(!SFX.one&&AC){SFX.one=AC.createGain();SFX.one.connect(sfxBus());}return SFX.one;}
function sfxCut(){const g=SFX.one;if(!g)return;SFX.one=null;if(AC.state!=='running'){g.disconnect();return;}g.gain.setTargetAtTime(0,AC.currentTime,.03);setTimeout(()=>g.disconnect(),600);}
function playS(name,o){""")
r("  out.connect(sfxBus());s.start(AC.currentTime+(o.delay||0)","  out.connect(sfxOne());s.start(AC.currentTime+(o.delay||0)")
r("  out.connect(sfxBus());VN.an++;","  out.connect(sfxOne());VN.an++;")
# 3. 前の戦車の音（足回りの音のファイルを読めなかったときだけ使う）は、VR で作戦室へもどったときに止まらなかった。4. 無線の声は、ほどき終わる前にもどると、もどったあとに 1 つ鳴った
r("  removeSquad();stopSong();stopVoice();radioQ=[];","  removeSquad();stopSong();stopVoice();AUD.w=(AUD.w|0)+1;sfxCut();tkSound(false);radioQ=[];")
r("  return voiceClip(key).then(b=>{\n    if(!b)return 0;\n    stopVoice();radioSquelch();","  const w=AUD.w;return voiceClip(key).then(b=>{\n    if(!b||w!==AUD.w)return 0;\n    stopVoice();radioSquelch();")

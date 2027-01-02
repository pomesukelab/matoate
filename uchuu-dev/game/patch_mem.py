# 使い終わった物の控えを返して、ブラウザの記憶を減らす（patch.py の終わり近くで読む）
# iPhone の Safari は、1 つのページが使う記憶が 2GB をこえると、ページごと落とす。前は、作戦 1 つで 1GB ほど使い、声を聞くたびに増え続けていた
# 見た目と音は変えない。決まり：
#   ・計算に使っただけの絵（canvas、ImageBitmap、img）は cvx で、その場で返す。消すだけでは、Safari は片づけの番が来るまで持ち続ける
#   ・GPU へ送り終わった絵の控えは txFree で返す。あとから needsUpdate や dispose をして、もう一度使う絵には付けない（控えが無いので、もう送れない）。t.image を読む物にも付けない（地面の GT、大通りの ART_M・INT_M・INT_B、土の道 dirtTex、迷彩の元）
#   ・声と歌は、鳴らすときだけほどく。ほどいた声は新しい順に 24 個まで
# 記憶の量は t/kioku.mjs で確かめる
r("LITE2=PHONE&&QSET==='low';\n","""LITE2=PHONE&&QSET==='low';
// 送り終わった絵の控えを返してよい端末。VR に入れる端末（Quest と、多くの Android）では返さない：VR の街の組み直しが t.image を読む
const TXF=PHONE&&!QUEST&&(/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)||!navigator.xr);
// 計算に使い終わった絵の入れ物を、その場で返す（canvas、ImageBitmap、img）
function cvx(...a){for(const i of a)if(i)try{if(i.close)i.close();else if(i.getContext)i.width=i.height=0;else if(i.removeAttribute)i.removeAttribute('src');}catch(e){}}
// GPU へ送り終わったら、絵の控えを返す。k：1 なら、送ったらすぐ。無ければ、色の直し（fixMat）で sRGB になってから送った物まで待つ。2 は、返す前に、壁の平均の色（bfWall）を t.av に残す
function txFree(t,k){if(TXF)t.onUpdate=()=>{if(k!==1&&t.encoding!==THREE.sRGBEncoding)return;t.onUpdate=null;const i=t.image;if(k===2)t.av=txAv(i);t.fr=1;t.image={width:0,height:0,complete:false};cvx(i);};return t;}
function txAv(im){const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,8,8);const d=x.getImageData(0,0,8,8).data,r=[0,0,0];for(let i=0;i<256;i+=4)for(let k=0;k<3;k++)r[k]+=Math.pow(d[i+k]/255,2.2)/64;cvx(c);return r;}
""")
# ---- 写実版が計算で作る絵
r("  return {map:tex(c),em:tex(ce)};\n}\nconst shopMats=","  return {map:txFree(tex(c)),em:txFree(tex(ce))};\n}\nconst shopMats=")
r("    const t=tex(c);t.encoding=THREE.sRGBEncoding;return t;}\n  const WT={},WN={};","    const t=tex(c);t.encoding=THREE.sRGBEncoding;return txFree(t,2);}\n  const WT={},WN={};")
r("  return tex(c);}\nconst roofMat=","  return txFree(tex(c),2);}\nconst roofMat=")
r("  const t=tex(c);return mkMat({map:t,normalMap:nrm(t,1.1),roughness:.9,polygonOffset:true,","  const t=txFree(tex(c));return mkMat({map:t,normalMap:nrm(t,1.1),roughness:.9,polygonOffset:true,")
r("  const t=tex(c);DECKM=mkMat(","  const t=txFree(tex(c));DECKM=mkMat(")
r("  x.putImageData(id,0,0);return new THREE.CanvasTexture(c);\n}\nfunction fxMat(map,add){","  x.putImageData(id,0,0);return txFree(new THREE.CanvasTexture(c),1);\n}\nfunction fxMat(map,add){")
# 虫と機械の殻のもよう（3 枚の絵を 1 枚に重ねる。重ね終わった 3 枚は返す）
r("fn();x.restore();}});return x.getImageData(0,0,S,S).data;};","fn();x.restore();}});const q=x.getImageData(0,0,S,S).data;cvx(c);return q;};")
r("d[i+3]=255;}x.putImageData(id,0,0);\n  const t=tex(c);t.anisotropy=MAXANI;return t;})();","d[i+3]=255;}x.putImageData(id,0,0);\n  const t=tex(c);t.anisotropy=MAXANI;return txFree(t,1);})();",2)
r("a.fillRect(rand(0,S),rand(0,S),rand(3,10),90);}\n    return a.getImageData(0,0,S,S).data;})();","a.fillRect(rand(0,S),rand(0,S),rand(3,10),90);}\n    const q=a.getImageData(0,0,S,S).data;cvx(c1);return q;})();")
r("a.fillRect(0,y+S/96,S,2);}return a.getImageData(0,0,S,S).data;})();","a.fillRect(0,y+S/96,S,2);}const q=a.getImageData(0,0,S,S).data;cvx(c1);return q;})();")
r("a.fillRect(i*k+1,j*k+1,k-2,k-2);}return a.getImageData(0,0,S,S).data;})();","a.fillRect(i*k+1,j*k+1,k-2,k-2);}const q=a.getImageData(0,0,S,S).data;cvx(c1);return q;})();")
# ---- 声と歌
# 声の元（文字で 14MB）は、読んだら、ページの中の文字のほうを消す。ページをまだ読み終わっていないうちに呼ばれたら、空のままを覚えない
r("""  try{AUD.raw=JSON.parse(document.getElementById('audiodata').textContent);}catch(e){AUD.raw=null;}
  if(!AUD.raw||typeof AUD.raw!=='object'||!AUD.raw.v)AUD.raw={v:{},s:[]};
  return AUD.raw;""","""  const el=document.getElementById('audiodata');
  try{AUD.raw=JSON.parse(el.textContent);}catch(e){AUD.raw=null;}
  if(!AUD.raw||typeof AUD.raw!=='object'||!AUD.raw.v){if(document.readyState==='loading'){AUD.raw=null;return {v:{},s:[]};}AUD.raw={v:{},s:[]};}else el.textContent='';
  return AUD.raw;""")
# 声は全部で約 850 個、35 分あり、全部ほどくと 400MB になる。歌は 3 曲で 54MB。鳴らすときにほどき（1 つ 10 ミリ秒ほど、別の所で進む）、声は新しい順に 24 個、歌は残さない。元は、文字（base64）か、そのままの中身（作戦だけの声、支援の声）
r("""function getClip(key,src){
  if(AUD.buf[key])return Promise.resolve(AUD.buf[key]);
  if(AUD.pending[key])return AUD.pending[key];
  if(!AC||!src)return Promise.resolve(null);
  const p=new Promise(res=>{
    try{AC.decodeAudioData(b64buf(src),b=>{AUD.buf[key]=b;res(b);},()=>res(null));}catch(e){res(null);}
  });
  AUD.pending[key]=p;return p;
}""","""function clipKeep(key){const L=AUD.vq=(AUD.vq||[]).filter(k=>k!==key&&AUD.buf[k]);L.push(key);while(L.length>24)delete AUD.buf[L.shift()];}
function getClip(key,src){
  const B=AUD.buf[key],vo=key[0]==='v';if(B){if(vo)clipKeep(key);return Promise.resolve(B);}
  if(AUD.pending[key])return AUD.pending[key];
  if(!AC||!src)return Promise.resolve(null);
  let end=0;
  const p=new Promise(res=>{
    const ok=b=>{end=1;delete AUD.pending[key];if(b&&key[0]!=='s'){AUD.buf[key]=b;if(vo)clipKeep(key);}res(b);},ng=()=>{end=1;delete AUD.pending[key];res(null);};
    try{AC.decodeAudioData(typeof src==='string'?b64buf(src):src.slice(0),ok,ng);}catch(e){ng();}
  });
  if(!end)AUD.pending[key]=p;return p;
}""")
r("""  if(!AC)return;audioData();loadSfx();
  // decode the most common lines ahead of time
  for(const k of ['start','spot','engage','kill','clear'])for(const S_ in LINES[k])LINES[k][S_].forEach((_,li)=>voiceClip(`q_${k}_${S_}_${li}`));
  for(let i=0;i<SONGS.length;i++)for(let k=0;k<4;k++)songClip(i,k);
}""","""  if(!AC)return;audioData();loadSfx();
}""")
# 歌い出しの時刻は、前と同じ（最初のひと声が終わって .15 秒あと）。ほどき終わるのが遅れたときだけ、少しあと
r("leadP=playClip(`q_sing_${S_}_${li}`);}\n","leadP=playClip(`q_sing_${S_}_${li}`);}\n  let leadT=AC.currentTime;leadP=leadP.then(d=>{leadT=AC.currentTime;return d;});\n")
r("    const t0=AC.currentTime+Math.max(.1,(d||0)+.15);","    const t0=Math.max(AC.currentTime+.1,leadT+(d||0)+.15);")
# ---- 別の作戦を始めたときに、前の作戦だけの物を返す（同じ作戦をもう一度始めるときは、持ったまま）
# 地下の形（ほどくと 1 つ 33MB）と、作戦だけの音（fp/nu/snd*.bin。ほどくと 1 つ 4〜12MB。読み始めるときに nuSnd で、もう一度読めるようにもどす式を届けておく）
r("  clearMap();setEnv(type);defineBks();defineSuburbBks();","  clearMap();if(TXF){cwDrop();nuDrop();}setEnv(type);defineBks();defineSuburbBks();")
r("function buildWorld(type){\n","""function cwDrop(){if(!CW||CW.keep)return;CW.J=[];CW.lt=[];CW.W=null;const q=CWK[selMission];for(const k in CW.d)if(k!==q)delete CW.d[k];for(const k in CW.b)if(k!==q&&!CW.ld[k])delete CW.b[k];}
var NUS=null;
function nuSnd(f){(NUS||(NUS={m:stageIdx,L:[]})).L.push(f);}
function nuDrop(){if(!NUS||NUS.m===stageIdx)return;for(const f of NUS.L)f();NUS=null;for(const k in SFX.buf)if(k.startsWith('a_nu_'))delete SFX.buf[k];}
function buildWorld(type){
""")

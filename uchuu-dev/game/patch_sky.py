# スマホと PC の空を、立体の雲の絵（VR と同じ物）にする。中身は part_sky.js
r("let WX='clear',groundMesh=null;","let WX='clear',groundMesh=null,psFn=null;")
r("  REALX.weather(w,name);farWeather(w,name);\n}","  REALX.weather(w,name);farWeather(w,name);if(psFn)psFn(name);\n}")
# 太陽の円の明るさ（空の式と同じ値を、1 回だけ計算しておく）
r("    // cloud lighting\n","    {const sE=1000*Math.max(0,1-Math.pow(Math.E,-((1.6110731556870734-Math.acos(Math.max(-1,Math.min(1,skySun.y))))/1.5))),k=Math.max(0,Math.min(1,(R.cover-.45)/.45)),vis=1-k*k*(3-2*k);X.sunD=fx.map(v=>w.night?0:Math.pow(sE*19000*v*vis*.04,1/2.4)*R.skyK);}\n    // cloud lighting\n")
# VR も、曇りと雨は新しい絵を使う。VR を終えたら、いまの天気でスマホの空を描き直す
r("cv<.45?'dusk':cv<.7?'cloudy':''","cv<.45?'dusk':cv<.7?'cloudy':cv<.97?'over':'rain'")
r("if(VSK.old){skyMesh.material=VSK.old;VSK.old=null;}return;}","if(VSK.old){skyMesh.material=VSK.old;VSK.old=null;}if(psFn)psFn(WX);return;}")

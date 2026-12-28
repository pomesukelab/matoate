# 山の主（ヌシ）と、作戦 26「山の灯り」。patch.py の最後（書き出しの直前）から exec する
import json as _j
# ---- 作戦のデータ。クリア記録は作戦の番号なので、必ず後ろに足す
_m={"name":"山の灯り","map":"forest","area":"北の山 ふもとの森","brief":"月の部隊を退けて三日。今夜、消えていた街の灯りが、いっせいに戻った。ところが、だれも住んでいない北の山にも、灯りが並んでいる。ふもとまで進み、灯りの正体を確かめろ。","obj":"山の灯りの正体を確かめる","src":25,"nu":26,
 "open":[["O","第4分隊、ふもとの森に到着。灯りは、まだ見えています。地図では、あの山に家は一軒もありません。"],["H","取り残された者がいるのかもしれん。近づいて確かめろ。"]],
 "close":[["O","巨大な生き物は、南へ向かっています。その先には…街があります。"],["D","この土地では昔から、山の主を「ヌシ」と呼ぶそうです。"],["H","全部隊に告ぐ。あれを、街に入れるな。"]]}
r('[["O", "全目標、沈黙！ 降下部隊、全滅です！"], ["H", "終わった。少なくとも、今は。ありがとう、第4分隊。"]]}];','[["O", "全目標、沈黙！ 降下部隊、全滅です！"], ["H", "終わった。少なくとも、今は。ありがとう、第4分隊。"]]},'+_j.dumps(_m,ensure_ascii=False)+'];')
_w={"name":"山の灯り","dif":4,"waves":[{"msg":m,"groups":[{"t":0,"type":"ant","n":1}],"say":[]} for m in("ふもとへ","目を覚ます山","回収地点まで下がる","回収地点")]}
r('{"msg": "最後の歩行兵器", "groups": [{"t": 0, "type": "robot", "n": 3}, {"t": 6, "type": "drone", "n": 14}, {"t": 14, "type": "beetle", "n": 4}], "say": [["H", "これが最後だ。全てを叩き込め！"]]}]}];','{"msg": "最後の歩行兵器", "groups": [{"t": 0, "type": "robot", "n": 3}, {"t": 6, "type": "drone", "n": 14}, {"t": 14, "type": "beetle", "n": 4}], "say": [["H", "これが最後だ。全てを叩き込め！"]]}]},'+_j.dumps(_w,ensure_ascii=False)+'];')
r('"dusk", "night", "overcast", "night", "dusk"];','"dusk", "night", "overcast", "night", "dusk", "night"];')
# 「最後の作戦」で決めていた所を、作戦の番号にする（後ろに足しても、25 番までの遊びが変わらないように）
r("stageIdx===MISSIONS.length-1?EPILOGUE2","stageIdx===24?EPILOGUE2")
r("final=stageIdx===MISSIONS.length-1;","final=stageIdx===24;")
r("t=stageIdx/Math.max(1,MISSIONS.length-1);","t=Math.min(1,stageIdx/24);")
# ---- 逃げる虫：目あての所まで走りぬける（part_m26.js の m26Flee）
r("    if(!e.aggro){ // idle: wander around the spot it appeared","    if(e.flee&&!e.aggro){const w=m26Flee(e,dt);want=w[0];face=w[1];mvx=w[2];mvz=w[3];}else if(!e.aggro){ // idle: wander around the spot it appeared")
r("else if(k==='wv'){G.wave=e[2]|0;","else if(k==='nu')m26Ev(e);\n  else if(k==='wv'){G.wave=e[2]|0;")
# ---- 部品をつなぐ
import os as _o
_p=''.join(open(f,encoding='utf-8').read()+'\n' for f in ('part_nushi.js','part_heli.js','part_m26.js') if _o.path.exists(f))
r("netInit();cloudInit();\n",_p+"netInit();cloudInit();\n")

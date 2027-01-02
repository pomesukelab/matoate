# 山の主（ヌシ）と、作戦 26「山の灯り」。patch.py の最後（書き出しの直前）から exec する
import json as _j
# ---- 作戦のデータ。クリア記録は作戦の番号なので、必ず後ろに足す
_m={"name":"山の灯り","map":"forest","area":"北の山 ふもとの森","brief":"月の部隊を退けて三日。今夜、街の灯りがようやく戻った。ところが、だれも住んでいない北の山にも、灯りが並んでいる。ふもとまで進み、灯りの正体を確かめろ。","obj":"山の灯りの正体を確かめる","src":25,"nu":26,
 "open":[["O","第4分隊、ふもとの森に到着。灯りは、まだ見えています。地図では、あの山に家は一軒もありません。"],["H","取り残された者がいるのかもしれん。近づいて確かめろ。"]],
 "close":[["O","巨大な生き物は、南へ向かっています。その先には…街があります。"],["D","この土地では昔から、山の主を「ヌシ」と呼ぶそうです。"],["H","全部隊に告ぐ。あれを、街に入れるな。"]]}
r('[["O", "全目標、沈黙！ 降下部隊、全滅です！"], ["H", "終わった。少なくとも、今は。ありがとう、第4分隊。"]]}];','[["O", "全目標、沈黙！ 降下部隊、全滅です！"], ["H", "終わった。少なくとも、今は。ありがとう、第4分隊。"]]},'+_j.dumps(_m,ensure_ascii=False)+'];')
# 波の表は、作戦を選ぶ画面に出す敵の種類と数のため（part_m26.js の M26H・M26R・M26Z の合計）。実際の虫は part_m26.js が出す
_w={"name":"山の灯り","dif":4,"waves":[{"msg":m,"groups":[{"t":0,"type":k,"n":n} for k,n in g],"say":[]} for m,g in(
 ("ふもとへ",[("ant",25),("acid",10)]),("目を覚ます山",[("spider",9),("wasp",5),("beetle",3)]),
 ("回収地点まで下がる",[("ant",20),("acid",8),("spider",7),("wasp",9),("beetle",2)]),("回収地点",[("ant",13),("acid",4),("spider",4),("wasp",5),("beetle",2)]))]}
r('{"msg": "最後の歩行兵器", "groups": [{"t": 0, "type": "robot", "n": 3}, {"t": 6, "type": "drone", "n": 14}, {"t": 14, "type": "beetle", "n": 4}], "say": [["H", "これが最後だ。全てを叩き込め！"]]}]}];','{"msg": "最後の歩行兵器", "groups": [{"t": 0, "type": "robot", "n": 3}, {"t": 6, "type": "drone", "n": 14}, {"t": 14, "type": "beetle", "n": 4}], "say": [["H", "これが最後だ。全てを叩き込め！"]]}]},'+_j.dumps(_w,ensure_ascii=False)+'];')
r('"dusk", "night", "overcast", "night", "dusk"];','"dusk", "night", "overcast", "night", "dusk", "night"];')
# 「最後の作戦」で決めていた所を、作戦の番号にする（後ろに足しても、25 番までの遊びが変わらないように）
r("stageIdx===MISSIONS.length-1?EPILOGUE2+'　':''","stageIdx===24?EPILOGUE2+'　':stageIdx===25?'山は、足もとの人間には目もくれず、逃げた虫を追って歩き出した。その先には、灯りの戻ったばかりの街がある――。　':''")
r("final=stageIdx===MISSIONS.length-1;","final=stageIdx===24;")
r("t=stageIdx/Math.max(1,MISSIONS.length-1);","t=Math.min(1,stageIdx/24);")
# ---- 作戦を選ぶ画面：26 番には「時間で次の波」「全滅後に来る群れ」を付けない。一覧の小さな絵は 5 列 x 10 行（thumbs3.jpg、50 番まで。作り方は asset/nushi/art26.py）
r("if(gi>0&&g.t>0&&(si+gi+wi)%3===0)g.after='clear';}); // waits until the field is clear\n}));","if(gi>0&&g.t>0&&(si+gi+wi)%3===0)g.after='clear';}); // waits until the field is clear\n  if(si===25){delete w.timed;for(const g of w.groups){delete g.amb;delete g.after;}}\n}));")
r("url(art/thumbs.jpg) 0 0/500% 500% no-repeat;background-position:calc(var(--c)*25%) calc(var(--r)*25%)","url(art/thumbs3.jpg) 0 0/500% 1000% no-repeat;background-position:calc(var(--c)*25%) calc(var(--r)*100%/9)")
# ---- 実機で見るためのリンク：…/uchuu/#m26 で開くと、まだ選べない作戦でも、その回だけ選べる（記録は書きかえない）。VR の作戦室では、前からどの作戦も選べる
r("let selMission=0;\n","const TRYM=+(/^#m(\\d+)$/.exec(location.hash)||[])[1]-1;let selMission=0;\n")
r("function unlocked(i){return unlockedRaw(i);}","function unlocked(i){return unlockedRaw(i)||i===TRYM;}")
r("{for(let i=0;i<MISSIONS.length;i++){if(unlockedRaw(i))selMission=i;}}","{for(let i=0;i<MISSIONS.length;i++){if(unlockedRaw(i))selMission=i;}if(MISSIONS[TRYM])selMission=TRYM;}")
# ---- 逃げる虫：目あての所まで走りぬける（part_m26.js の m26Flee）
r("    if(!e.aggro){ // idle: wander around the spot it appeared","    if(e.flee&&!e.aggro){const w=m26Flee(e,dt);want=w[0];face=w[1];mvx=w[2];mvz=w[3];}else if(!e.aggro){ // idle: wander around the spot it appeared")
r("else if(k==='wv'){G.wave=e[2]|0;","else if(k==='nu')m26Ev(e);\n  else if(k==='wv'){G.wave=e[2]|0;")
# ---- 森の大きな岩と丸太は、街の種しだいでどこにでも置かれる。26 番では、回収地点、ヘリの下りる所、ふもとの見晴らしに置かない（木は m26Trees がどける）
r("while(Math.hypot(x,z)<28);const s=rand(2.5,6);addRock(","while(Math.hypot(x,z)<28||m26Keep(x,z));const s=rand(2.5,6);addRock(")
r("if(freeSpot(x,z,3))addProp('log',","if(!m26Keep(x,z)&&freeSpot(x,z,3))addProp('log',")
# ---- 二人プレイ：前の版のページを開いたままの相方は、26 番を知らない（番号をまるめて 25 番を始めてしまう）。相方の作戦の数を受け取り、足りないときは出撃しないで、読み直してもらう（part_m26.js の m26Old）
r("NET.room.presence({g:{nick:nickOf()}});coWake(true);","NET.room.presence({g:{nick:nickOf(),mn:MISSIONS.length}});coWake(true);")
r("presence({g:{nick:nickOf(),out:NET.ep|0||1}})","presence({g:{nick:nickOf(),mn:MISSIONS.length,out:NET.ep|0||1}})")
r("presence({g:{nick:nickOf(),want:1}})","presence({g:{nick:nickOf(),mn:MISSIONS.length,want:1}})")
r("if(g&&!NET.matePeer){NET.matePeer=g.peer;","if(g&&!NET.matePeer){const q=g.presence.g;NET.mateMn=q.mn|0||q.p&&NET.mateMn||25;NET.matePeer=g.peer;") # 作戦中の合図（p がある）には入っていないので、前に聞いた数のまま
r("q=svBest(i);if(q){uB(x,700,660,340,124,","q=svBest(i);if(m26Old(i))uB(x,700,660,540,124,'相方のページが前の版です',{dis:true,sz:40,wt:900});else if(q){uB(x,700,660,340,124,") # VR の作戦室
# ---- 話のつながり（1〜25 番の、26 番につながる所だけ。地震は part_story.js）
# 21 番で崩れた塔は、そのあとの作戦（22〜25 番）の地平線にはもう無い
r("spireGroup.visible=e.spires;","spireGroup.visible=e.spires&&stageIdx<21;")
# 月の構造物の信号（28 番で読める）
r("正体不明の巨大構造物が観測された。宇宙からの脅威に備えて","正体不明の巨大構造物が観測された。構造物は、いまも同じ信号を、くり返し送っている。宇宙からの脅威に備えて")
r("降下部隊は全滅し、月の構造物は再び沈黙した。だが、それが終わりなのか、次の始まりなのか、知る者はまだいない――。","降下部隊は全滅し、月の構造物は再び沈黙した。だが、足もとの小さな揺れだけが、いつまでも止まらない。それが終わりなのか、次の始まりなのか、知る者はまだいない――。")
# 9 番の「航空部隊は全滅した」は、空爆を呼べるいまと合わない。8 番の終わり（航空部隊に確認させる）から続く文にして、声も入れかえる（作り方は voice.py の「直す」）
r("航空部隊は全滅した。空の敵は、君たちで落とすしかない。","確認に出た偵察機は、戻らなかった。空の敵は、君たちで落とすしかない。")
import base64 as _b
_a='"op_8_1":"';assert s.count(_a)==1;_i=s.index(_a)+len(_a);s=s[:_i]+_b.b64encode(open('op_8_1.mp3','rb').read()).decode()+s[s.index('"',_i):]
# 前からあった誤り：物の角を暗くする計算（スマホと PC）が、画素の境目の所で奥行きを読むので、どちらの画素を読むかが行ごとに変わり、斜めの平らな面に横じまの暗がりが出ていた。読む所と計算する所を、画素の真ん中にそろえる
r("vec3 vp(vec2 uv){float d=texture2D(tD,uv).x;vec4 c=vec4(uv*2.-1.,d*2.-1.,1.);vec4 v=pInv*c;return v.xyz/v.w;}","vec3 vp(vec2 uv){uv=(floor(uv*res+.25)+.5)/res;float d=texture2D(tD,uv).x;return vec3((uv.x*2.-1.)*pInv[0][0]+pInv[3][0],(uv.y*2.-1.)*pInv[1][1]+pInv[3][1],-1.)/((d*2.-1.)*pInv[2][3]+pInv[3][3]);}") # 行列のうち 0 でない所だけを使う（答えは同じで、重さは前と変わらない）
r("vec3 N=normalize(cross(dx,dy));\n float ssr","vec3 N=cross(dx,dy);N/=max(length(N),1e-9);\n float ssr")
# 前からあった誤り：VR で、敵が落とす箱（回復など）が初めて見えたコマで計算式が作られ、一瞬止まっていた。出撃の読み込みの終わりに、いっしょに用意する
r("d.frustumCulled=false;g.add(m,l,d);}","d.frustumCulled=false;g.add(m,l,d);for(const k in pickMats){const b=new THREE.Mesh(pickGeo,pickMats[k]);b.frustumCulled=false;g.add(b);}}")
# 火花の線は、遠くでも見えるように、離れるほど太く描いている。100m 先の電線の火花だと、短くて太いので四角に見える。電線の火花だけ、長くする（ml。太さは part_nuwire.js の nwZap で細くしている）
r("const L=Math.max(.12,Math.min(sp*.05,3.2));","const L=Math.max(.12,Math.min(sp*(s.ml||.05),3.2));")
# ---- 部品をつなぐ
import os as _o
_p=''.join(open(f,encoding='utf-8').read()+'\n' for f in ('part_nushi.js','part_heli.js','part_nufx.js','part_nuwire.js','part_m26.js','part_story.js') if _o.path.exists(f))
r("netInit();cloudInit();\n",_p+"netInit();cloudInit();\n")

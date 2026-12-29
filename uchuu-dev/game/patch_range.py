# 武器の射程を、武器の種類ごとに合わせる（計算は part_range.js）。patch.py から読み込む
# 「武器の射程が長く感じます 武器に合わせて変えて」と言われて直した。前は、画面の「射程」の 2.2 倍の所まで弾が当たり、ロケットは射程に関係なく 5 秒飛んでいた
# 数字は、画面に出る射程で、本当に届く限界（m、レベル 0）。前の数字 → 新しい数字。敵の攻撃が届く距離は、酸 58、針 55、糸 62、ドローン 75、ロボット 90
import re as _re
RNG_T={
 # 突撃銃・機関銃：短機関銃 < バルカン < 突撃銃 < 機関銃 < 精密射撃
 'HN':(70,45),'VC':(105,65),'HR':(110,80),'XR':(140,85),'BW':(120,90),'PL':(140,95),'TD':(150,110),'FC':(170,140),
 # 散弾銃：近くだけ。一粒の弾は、もう少し先まで
 'WH':(16,24),'DB':(20,25),'AS':(20,28),'BS':(22,32),'SL':(50,60),
 # 狙撃銃
 'SP':(300,170),'QS':(320,190),'LS':(450,260),'HV':(600,350),'RG':(700,400),
 # ロケット、ミサイル
 'CS':(200,95),'RP':(250,110),'NP':(180,120),'GG':(220,130),'ST':(250,150),'MX':(220,120),'HM':(220,140),'VM':(220,170),
 # てき弾と手榴弾：弧をえがいて飛ぶので、速さと重さで決まる。いちばん遠くへ飛ぶ向きに撃ったときの長さ
 'CB':(120,66),'GL':(120,75),'MN':(40,22),'TH':(60,48),'IM':(60,45),
 # 光線。火炎放射器 24、冷気 22、雷撃 45、自動の銃 45、支援の照準器 400 は、前のまま
 'LZ':(90,70)}
for _k,(_a,_b) in RNG_T.items():
    _m=_re.findall(r"\n \['\w+','%s','[^\n]*?\brange:%d\b"%(_k,_a),s); assert len(_m)==1,(_k,len(_m)); r(_m[0],_m[0][:_m[0].rindex(':')+1]+str(_b))
r("w.range=Math.round(b.range*(1+lv*.003))","w.range=Math.round(b.range*(b.rk==='gl'||b.kind==='throw'&&b.th!=='tg'?1:1+lv*.003))")
# てき弾は少し遅く（突撃銃より先まで届いていた）
r("dmg:75,radius:6.5,speed:42,grav:20","dmg:75,radius:6.5,speed:39,grav:20")
r("nc:6,radius:5.5,speed:42,grav:20","nc:6,radius:5.5,speed:36.5,grav:20")
# 銃：射程の端まで。端で消える弾には印 end を付ける（見え方は part_trc.js）。破裂する弾は、何かに当たったときだけ破裂する
r("let from=cd0*.9,skip=null,hp=null;","let from=cd0*.9,skip=null,hp=null,hk=null;")
r("const hit=rayWorld(o,d,from,cd0+w.range*2.2,skip);","const hit=rayWorld(o,d,from,cd0+w.range,skip);hk=hit.kind;")
r("\n          const rd=hit.t-cd0,fall=rd<=w.range?1:Math.max(.25,1-(rd-w.range)/w.range*.75);","")
r("hurtEnemy(hit.obj,w.dmg*fall,d,w.pierce?12:4)","hurtEnemy(hit.obj,w.dmg,d,w.pierce?12:4)") # 射程の中では、威力は下がらない
r("if(w.ex)armHit(w,hit,hp,d);","if(w.ex&&(hit.kind||w.ex==='db'))armHit(w,hit,hp,d);")
r("SNIPES.push({a:m.clone(),b:hp.clone(),t:0,dur:","SNIPES.push({end:!hk,a:m.clone(),b:hp.clone(),t:0,dur:")
# ロケットとミサイル：射程の端で破裂する。相方の画面でも、同じ時に消える（前の版の相手は、これまでどおり 3 秒）
r("life:w.grav?6:5,R:w.radius","life:rgLife(w,tgt),hl:rgLife(w,tgt)-.15,R:w.radius")
r("r.home&&r.tgt&&!r.tgt.dead&&r.life<4.85","r.home&&r.tgt&&!r.tgt.dead&&r.life<(r.hl||4.85)")
r("const L=v.length();if(L>w.range)continue;const c=v.dot(d0)/L;","const L=v.length();if(L>w.range+(VR.on?0:camOff.dist))continue;const c=v.dot(d0)/L;")
r("w.rk||'rl',w.grav||0];","w.rk||'rl',w.grav||0,0,0,+Math.min(w.home?3:9,rgLife(w,tgt)).toFixed(2)];")
r("life:3,R:0,dmg:0,grav:+a[7]||0,home:false","life:clamp(+a[10]||3,.1,6),R:0,dmg:0,grav:+a[7]||0,home:false")
# 隊員と相方の弾
r("rayWorld(o,d,.3,wp==='sr'?200:100)","rayWorld(o,d,.3,wp==='sr'?200:wp==='sg'?30:90)")
r("if(dist>95)return;","if(dist>85)return;")
r("if(dist<18||dist>130)","if(dist<18||dist>120)")
r("life:5,R:5.5,dmg:60*DF.allyDmg","life:1.8,R:5.5,dmg:60*DF.allyDmg")
r("+(dir.z*72).toFixed(2),'rl',0);","+(dir.z*72).toFixed(2),'rl',0,0,0,1.8);")
r("const hit=rayWorld(o,d,.3,220);trMate(","const hit=rayWorld(o,d,.3,rgMate(RP.ws));trMate(")
r("rayWorld(o,d,.3,120);ARM.rp","rayWorld(o,d,.3,rgMate('LZ'));ARM.rp")
# 車両
r("range:170,vel:640","range:150,vel:640")
r("const hit=rayWorld(o,d,.3,220);addTracer(","const hit=rayWorld(o,d,.3,RGV.mg);addTracer(")
r("rayWorld(m,d,.3,340)","rayWorld(m,d,.3,RGV.apc)")
r("vel:dir.clone().multiplyScalar(TANK.speed),life:4,","vel:dir.clone().multiplyScalar(TANK.speed),life:RGV.tank/TANK.speed,")
r("+(dir.z*TANK.speed).toFixed(2),'rl',.6];","+(dir.z*TANK.speed).toFixed(2),'rl',.6,0,0,+(RGV.tank/TANK.speed).toFixed(2)];")
# 高い屋上の酸アリ：自分がビルの足もとにいると、酸の届かない高さで止まったまま、攻めても降りても来なかった。射程が短くなると、下から撃てない。高さが離れすぎているときは、近づき続ける（端から降りてくる）
r("if(dist<26)want=0;else if(dist<44)want=e.spd*.45;","if(Math.abs(tp.y-e.pos.y)>=24);else if(dist<26)want=0;else if(dist<44)want=e.spd*.45;")
# 印：照準の先の敵が射程の外なら、照準を薄くする。車両の照準器の距離の数字も、届かない所では暗くする。VR の印は、届く敵に重なったときだけ黄色
r("#cross.zoom .l{","#cross.far span,#cross.far .h,#cross.far .v{opacity:.26}\n#cross.zoom .l{")
r("H.cross.classList.toggle('zoom',G.zoom);}","H.cross.classList.toggle('zoom',G.zoom);}rgAim(dt);")
r("gnrNum(x,n,X,87,9.5,A);","gnrNum(x,n,X,87,9.5,R>(RGV[v.kind]||999)?'rgba(255,122,52,.36)':A);")
r("h.kind==='enemy'?0xffc21a:0xffffff);}","h.kind==='enemy'&&h.t<=(W.st[W.cur].range||999)?0xffc21a:0xffffff);}")

# 27 番から先の作戦（試作）。patch.py のいちばん最後の patch_post.py の前に exec する
# 台本（出撃前の文、無線）は sk_daihon.json。もとは、プロジェクトの story/src/toukakansei/dai5sho/daihon.py（全部の作戦の筋が書いてあるので、公開のリポジトリには入れない）。
# 作り直すのは gen_sk.py：`python3 gen_sk.py 27 28`。どの作戦を組みこむかも、この一覧で決まる
import json as _j
_D={int(k):v for k,v in _j.load(open('sk_daihon.json',encoding='utf-8')).items()}
def _add(n,waves,dif):
    d=_D[n];i=n-1
    m={"name":d['name'],"map":d['map'],"area":d['area'],"brief":d['brief'],"obj":d['obj'],"src":i,"sk":n,"open":[list(q) for q in d['open']],"close":[list(q) for q in d['close']]}
    return m,{"name":d['name'],"dif":dif,"waves":[{"msg":a,"groups":[{"t":0,"type":k,"n":c} for k,c in g],"say":[]} for a,g in waves]},d['wx']
_W={27:(("灯りの道",[("ant",24),("wasp",7),("spider",3),("acid",3)]),("見まわす",[("ant",1)]),("灯りで誘う",[("ant",16),("wasp",8),("spider",6),("acid",3),("beetle",1)])),
 28:(("谷の口",[("ant",1)]),("素通り",[("ant",30),("spider",8),("acid",5)]),("足もと",[("ant",24),("spider",6),("acid",4)]),("水を飲む",[("ant",14),("spider",7),("acid",2),("beetle",1)]),("谷の出口",[("ant",20),("spider",5),("acid",3),("beetle",3)])),
 29:(("近づく",[("ant",18),("acid",3),("beetle",2)]),("脇腹",[("ant",20),("acid",4),("beetle",2)]),("あごの前",[("ant",22),("acid",4),("beetle",3)])),
 30:(("列が入る",[("ant",27),("spider",2)]),("二か所",[("ant",36),("wasp",8),("spider",4),("acid",3),("beetle",3)]),("止まったトラック",[("ant",40),("spider",7),("wasp",5),("acid",4),("beetle",3)]),("残り五十台",[("ant",35),("spider",4),("acid",4),("beetle",2)]),("最後のバス",[("ant",12)])),
 31:(("三つの列",[("ant",37),("acid",1)]),("先回り",[("ant",40),("acid",8),("spider",3),("wasp",3),("beetle",1)]),("最後の列",[("ant",12),("acid",3),("beetle",2)])),
 32:(("入口",[("spider",1)]),("駅",[("spider",6)]),("トンネル",[("spider",4)]),("巣",[("spider",6)]),("地上へ",[("spider",12)])),
 33:(("暗いまま",[("ant",1)]),("灯り",[("ant",34),("acid",5),("beetle",2)]),("最後の千人",[("ant",18),("acid",4),("beetle",2)]),("出港",[("ant",1)])),
 34:(("列",[("ant",1)]),("橋の手前",[("ant",36),("acid",6),("beetle",2)]),("六時",[("ant",34),("acid",6),("wasp",6),("beetle",3)]),("最後の一人",[("ant",30),("beetle",3)]),("向こう岸",[("ant",1)])),
 35:(("無視",[("ant",40),("acid",6)]),("蜂",[("ant",40),("acid",6),("wasp",8)]),("番",[("ant",40),("acid",6),("wasp",6),("beetle",4)]),("掘り返す",[("ant",60),("acid",8),("spider",5),("beetle",4)]),("夜明け",[("ant",1)])),
 36:(("目の前の杭",[("ant",30),("drone",4),("spider",4)]),("屋上へ",[("ant",14),("spider",4)]),("四つの町",[("wasp",10),("ant",12),("drone",6),("spider",4)]),("歩行兵器",[("robot",1),("wasp",10),("drone",6),("spider",6),("ant",10)]),("残った杭",[("ant",1)])),
 37:(("二十三時半",[("ant",26)]),("零時",[("ant",36),("acid",5),("spider",3)]),("一時",[("ant",38),("acid",5),("robot",1),("wasp",6),("beetle",2)]),("弾が尽きる",[("ant",38),("acid",6),("robot",1),("beetle",3)]),("夜明け",[("ant",40),("acid",6),("beetle",4)])),
 38:(("消灯",[("ant",6)]),("印だけ",[("ant",8),("spider",6),("beetle",3)]),("止まった車",[("ant",20),("acid",3),("spider",3)]),("森の出口",[("ant",16),("acid",4),("spider",4),("wasp",4)]),("別れ",[("ant",1)])),
 39:(("二十二時",[("ant",1)]),("三時",[("ant",1)]),("五時五十分",[("ant",1)])),
 40:(("準備砲撃",[("ant",1)]),("六時",[("ant",40),("acid",6),("beetle",2),("robot",2)]),("十時",[("ant",44),("acid",8),("spider",6),("wasp",6),("beetle",3)]),("正午",[("ant",1)]),("閉じた穴",[("ant",1)]))}
_N=sorted(_D)
_L=[_add(n,_W[n],4) for n in _N]
r('["H", "全部隊に告ぐ。あれを、街に入れるな。"]]}];','["H", "全部隊に告ぐ。あれを、街に入れるな。"]]}'+''.join(','+_j.dumps(a,ensure_ascii=False) for a,_,_ in _L)+'];')
_k='{"name": "山の灯り", "dif": 4, "waves": ';_i=s.index(_k);_e=s.index('];',_i);s=s[:_e]+''.join(','+_j.dumps(b,ensure_ascii=False) for _,b,_ in _L)+s[_e:]
r('"overcast", "night", "dusk", "night"];','"overcast", "night", "dusk", "night"'+''.join(', "%s"'%c for _,_,c in _L)+'];')
r("if(si===25){delete w.timed;","if(si>=25){delete w.timed;")
# クリアのあとの一行
_E={27:'西の外れの町には、深い足あとだけが残った。街の灯りは、まだ、ついている――。　',28:'谷の底を、けものの道が、まっすぐ南へ続いている――。　',29:'夜が明けると、森の灯りは、一つ残らず消えていた――。　',30:'北の町の体育館に、濡れた毛布が並んだ。ピアノは、廊下に置かれた――。　',31:'街の出口の道に、小さな靴が、片方だけ落ちていた――。　',32:'地下の駅の時計は、三日前の時刻で止まっていた――。　',33:'朝の海に、二本の白い筋が、南へ伸びていた――。　',34:'虫は十日のあいだ、向こう岸のふちに並んで、動かなかった――。　',35:'朝の田んぼに、カエルの声が戻っていた――。　',36:'倒れた杭の根もとは、三日たっても、まだ温かかった――。　',37:'朝の道に、消えた灯りが、点々と、北へ続いていた――。　',38:'その夜から、無線の本部の声は、少しだけ遠くなった――。　',39:'六時に、街の灯りは、一つ残らず消えた――。　',40:'六時間のあいだ、街に、外の風が吹いていた――。　'}
r("その先には、灯りの戻ったばかりの街がある――。　':''","その先には、灯りの戻ったばかりの街がある――。　':"+''.join("stageIdx===%d?'%s':"%(n-1,_E[n]) for n in _N)+"''")
# 走りぬける虫（e.run）：気づいていても、こちらへは来ない。向きと速さは e.run が決める
r("if(e.flee&&!e.aggro){const w=m26Flee(e,dt);","if(e.run||e.flee&&!e.aggro){const w=(e.run||m26Flee)(e,dt);")
# e.nc：壁に触っても登らない（橋脚の根もとをかじる虫が、柱を登って道の上へ出ないように。part_m30.js）
r("    e.climb=false;if(c.hit&&(e.kz||e.kv)","    e.climb=false;if(e.nc)c.hit=null;if(c.hit&&(e.kz||e.kv)")
# e.nr：体の当たりを細くする割合（ビルと高架のすきまを、壁をつたって下りるあいだ。part_m30.js）。0 なら、ふつう
r("    const c=collide(e.pos,e.r*.75,e.r*.8),rb=AT.f===c.floor;","    const c=e.nr?collide(e.pos,e.r*e.nr,e.r*e.nr):collide(e.pos,e.r*.75,e.r*.8),rb=AT.f===c.floor;")
# 左上の「残敵」の代わりに、作戦の数（cnt() → [名前, 数]）を出す
r("setT(H.leftN,'left',String(NET.guest?(NET.left||0):alive+pend));","{const c=SK.D&&SK.D.cnt?SK.D.cnt():null;setT($('enemyLeft').firstChild,'leftL',c?c[0]+' ':'残敵 ');setT(H.leftN,'left',c?c[1]:String(NET.guest?(NET.left||0):alive+pend));}")
# スマホの知らせの字は、右の武器の名前と弾の数に重ねない：横向きは、その行の下（画面のまん中の照準より上）、縦向きは、手前で折り返す
r("body.touch #toast{left:calc(max(16px, env(safe-area-inset-left,0px)) + 214px);top:calc(136px + env(safe-area-inset-top,0px))}","body.touch #toast{left:calc(max(16px, env(safe-area-inset-left,0px)) + 214px);top:calc(158px + env(safe-area-inset-top,0px));max-width:calc(100vw - var(--sl) - var(--sr) - 104*var(--u) - 236px)}")
r("body.touch #toast{bottom:auto;top:calc(172px + env(safe-area-inset-top,0px));}","body.touch #toast{bottom:auto;top:calc(172px + env(safe-area-inset-top,0px));font-size:14px;line-height:1.25;max-width:calc(100vw - 184px);}")
# 名前が長いとき（「　」で 2 つに分けてある物）は、VR の体力の板では 2 行に分ける：上が数の行（板の幅いっぱい）、下が時計の行（右の「隊員」と重ならない幅まで）
r("uT(x,'残敵 '+lf,16,126,42,UC.hz,'left',900);uT(x,wv,368,104,27,UC.tx,'right');","{const c=SK.D&&SK.D.cnt?SK.D.cnt()[0].split('　'):null;if(c&&c[1]){const k=/[0-9]/.test(c[1])?0:1;uT(x,c[k]+' '+lf,16,107,31,UC.hz,'left',900,352);uT(x,c[1-k],16,138,27,UC.tx,'left',700,212);}else{uT(x,(c?c[0]:'残敵')+' '+lf,16,126,c?30:42,UC.hz,'left',900,c?212:0);uT(x,wv,368,104,27,UC.tx,'right');}}")
r("else if(k==='nu')m26Ev(e);","else if(k==='nu')m26Ev(e);else if(k==='sk')skEv(e);")
# 縦に持ったスマホでは、左上の字（時刻と、通った人の数など）が長いと、数を次の行へ送る（前は、レーダーの下にかくれた）
r("#enemyLeft b{font-size:20px;}","#enemyLeft b{font-size:20px;}\n@media (orientation:portrait){body.touch #enemyLeft{max-width:calc(100vw - 172px)}#enemyLeft b{display:inline-block;white-space:nowrap}}")
# 街灯や自動販売機の光る面を、まったく光らせない（REALP.night(-1)。停電の 37 番。0 は、昼と同じ、うすい光）
r("RP.night=v=>{RPN.value=v>.3?1:.12;};","RP.night=v=>{RPN.value=v<0?.003:v>.3?1:.12;};")
# 作戦ごとの記録（part_sk.js の kiOf）：読みこみ、2 つの記録を合わせる（多いほう）、消す、結果の画面、作戦を選ぶ画面
r("let save={mv:2,av:2,cleared:{},best:{},","let save={mv:2,av:2,cleared:{},best:{},hito:{},")
r("save.cleared=o.cleared||{};save.best=o.best||{};","save.cleared=o.cleared||{};save.best=o.best||{};save.hito=o.hito&&typeof o.hito==='object'?o.hito:{};")
r("{save={mv:2,av:2,cleared:{},best:{},armor:0,diff:diffIdx,","{save={mv:2,av:2,cleared:{},best:{},hito:{},armor:0,diff:diffIdx,")
r("  if(o.av!==2){o=Object.assign({},o,{armorLog:[]});ch=true;}","  for(const k in (o.hito||{})){const v=Math.round(+o.hito[k]||0);if(v>0&&v<1e6&&v>(save.hito[k]|0)){save.hito[k]=v;ch=true;}}\n  if(o.av!==2){o=Object.assign({},o,{armorLog:[]});ch=true;}")
r("  recordMission(win);persist();\n","  recordMission(win);const kir=kiEnd(win),kng=SK.D&&P.hp>0&&!P.downed;persist();\n")
r("svEnd(win);hostEv('end',win?1:0);","svEnd(win);hostEv('end',win?1:0,kiNum());") # 二人プレイでは、部屋を作った側の数にそろえる（前の版の相方は、3 番目を読まない）
r("else if(k==='end'){NET.endWin=!!e[2];","else if(k==='end'){NET.endWin=!!e[2];SK.kn=e[3];")
r("+(win?'クリア':'隊員の生命反応が途絶えた');","+(win?'クリア'+kir:kng?'目標を果たせなかった':'隊員の生命反応が途絶えた');")
r('<div class="mrec" id="dRec"></div>','<div class="mrec" id="dRec"></div><p class="note" id="dHito" hidden></p>')
r("  $('dRec').innerHTML=DIFFS.map(","  {const q=kiNow(i);$('dHito').hidden=!q;$('dHito').textContent=q;}\n  $('dRec').innerHTML=DIFFS.map(")
_p=''.join(open(f,encoding='utf-8').read()+'\n' for f in ('part_nuop.js','part_shimin.js','part_den.js','part_sk.js',*('part_m%d.js'%n for n in _N if n<39),'part_zen.js',*('part_m%d.js'%n for n in _N if n>=39)))
for n in _N:
    _q='const M%dL=[];/*M%dL*/'%(n,n);assert _p.count(_q)==1;_p=_p.replace(_q,'const M%dL='%n+_j.dumps(_D[n]['say'],ensure_ascii=False)+';') # 無線は台本（daihon.py）から
r("netInit();cloudInit();\n",_p+"netInit();cloudInit();\n")
# 停電（REALU.night.y）：窓、店、看板の明かりを消す
r("wOn=step(r,nt<.02?.10:mix(.2,.44,nt));","wOn=step(r,nt<.02?.10:mix(.2,.44,nt))*(1.-rNight.y);")
r(" return (c*1.9+vec3(1.,.96,.88)*lp*1.5)*mix(vec3(.80),vec3(.92,.84,.72),nt);}"," return (c*1.9+vec3(1.,.96,.88)*lp*1.5)*mix(vec3(.80),vec3(.92,.84,.72),nt)*(1.-.985*rNight.y);}")
r("totalEmissiveRadiance+=diffuseColor.rgb*(step(vUv.y,.625)*sgNight.x*1.15);","totalEmissiveRadiance+=diffuseColor.rgb*(step(vUv.y,.625)*sgNight.x*(1.-sgNight.y)*1.15);")
r("U.vrEm=N>.9?.34:N>.4?.62:N>.25?.4:0;","U.vrEm=(N>.9?.34:N>.4?.62:N>.25?.4:0)*(REALU.night.y?.004:1);") # Quest の窓・店・看板。0 にすると昼の部屋の明るさになるので、ごく小さい値にする
r("const lp=VL.lamps&&N>.25?(nt?.8:N>.4?1.3:1):0;","const lp=VL.lamps&&N>.25&&!REALU.night.y?(nt?.8:N>.4?1.3:1):0;") # Quest の街灯（停電の町では点かない。高架の街灯は SKG で描く）
# 高架の街灯：27 番だけ、両側に立てる（灯りの道）
r("REALP.lamp(),REALP.M,Math.ceil(L/40));lm.frustumCulled=false;let li=0;","REALP.lamp(),REALP.M,Math.ceil(L/40)*2);lm.frustumCulled=false;let li=0;")
# 32：天井をはうクモ（e.hg32）、まゆに当たった弾（kind 'mayu'。part_m32.js の m32Ray）、相方の弾の合図
r("    if(e.frz>0&&frzStep(e,dt))continue;\n","    if(e.frz>0&&frzStep(e,dt))continue;if(e.hg32&&m32Hang(e,dt))continue;\n")
r("  return {t:best,kind,obj,n:kind==='bld'&&obj.shp||CW.D&&(kind==='wall'||kind==='ground')?N:null};","  if(M32B.up){const t=m32Ray(o,d,tmin,best);if(M32B.hi>=0)return {t,kind:'mayu',obj:M32B.hi,n:null};}\n  return {t:best,kind,obj,n:kind==='bld'&&obj.shp||CW.D&&(kind==='wall'||kind==='ground')?N:null};")
r("if(hit.kind==='enemy'&&!hit.obj.aggro){if(k)continue;n.fireCd=Math.max(n.fireCd,.35);return;}","if(hit.kind==='enemy'&&!hit.obj.aggro||hit.kind==='mayu'){if(k)continue;n.fireCd=Math.max(n.fireCd,.35);return;}")
r("  else if(k==='cmd'){squadCmd();}\n","  else if(k==='cmd'){squadCmd();}\n  else if(k==='sk'){if(SK.D&&SK.D.gev)SK.D.gev(e[2],e.slice(3));}\n")
# 31：街を囲む塀の、北・西・南の大通りの突き当たりを、開いた門にする（part_m31.js の m31Gates）
r("edgeWall(a,a,b,a,H,mat);edgeWall(a,b,b,b,H,mat);edgeWall(a,a,a,b,H,mat);","const gt=MAPTYPE==='suburb'&&m31Is(),ew=gt?m31Edge:edgeWall;ew(a,a,b,a,H,mat);ew(a,b,b,b,H,mat);ew(a,a,a,b,H,mat);if(gt)m31Gates();")
r("{const f=edgeWall(x0,z0,x1,z1,2.2,fm,.08);f.position.y=H+1.1;f.castShadow=false;}","{if(gt&&x0!==x1||gt&&x0===a){m31Edge(x0,z0,x1,z1,2.2,fm,.08,H+1.1);continue;}const f=edgeWall(x0,z0,x1,z1,2.2,fm,.08);f.position.y=H+1.1;f.castShadow=false;}")
r("  const kerb=(x0,z0,w,d)=>{","  const kerb=(x0,z0,w,d)=>{if(gt&&(w>d||x0<0)){const l=Math.max(w,d),c=w>d?x0:z0;for(const [p,q] of [[c-l/2,2.4],[17.6,c+l/2]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w>d?q-p:w,.18,w>d?d:q-p),sw);m.position.set(w>d?(p+q)/2:x0,.09,w>d?z0:(p+q)/2);m.receiveShadow=true;worldGroup.add(m);}return;}")
r("    if(g<.62){pp('ckhut',-6.2,2.7,0,1.3);","    if(ri===5&&(!ax||s>0)&&MAPTYPE==='suburb'&&m31Is()){pp('ckhut',-10.6,2.9,0,1.3);pp('cone3',-6.9,2.2,.2,.5);pp('cone3',6.9,2.2,-.2,.5);pp('cone3',7.1,5.1,-.4,.5);pp('sbag',10.3,3.4,0,.9);pp('sup',13.2,2.4,.2,.8);continue;}\n    if(g<.62){pp('ckhut',-6.2,2.7,0,1.3);")
r("  for(let z=z0+20;z<z1;z+=40){_q.setFromAxisAngle(_v1.set(0,1,0),Math.PI/2);_p.set(xa+.25,H+1,z);","  for(const sd of MISSIONS[stageIdx]&&MISSIONS[stageIdx].sk===27?[1,-1]:[1])for(let z=z0+20;z<z1;z+=40){_q.setFromAxisAngle(_v1.set(0,1,0),Math.PI/2*sd);_p.set(sd>0?xa+.25:xb-.25,H+1,z);")
# 33：貨物船を 2 隻、岸から離れて行けるように別の組に作る（part_m33.js の m33Ships）。o は、乗り口の穴をあける側。はしごと、もやい綱は無い
r("function genShip(B){\n  rs(823);","function genShip(B,W,o,hz,ho){W=W||worldGroup;\n  rs(823);")
r("  hg.setIndex(idx);hg.computeVertexNormals();\n  const ht=shipHullTex(","  hg.setIndex(idx);hg.computeVertexNormals();if(o)ho.push(m33Hole(hg,o,hz));\n  const ht=shipHullTex(")
r("side:THREE.DoubleSide})),true,true);worldGroup.add(hull);","side:THREE.DoubleSide})),true,true);W.add(hull);")
r("worldGroup.add(shade(new THREE.Mesh(dg,mkMat({color:0x4a4f4b,roughness:.85})),false,true));}","W.add(shade(new THREE.Mesh(dg,mkMat({color:0x4a4f4b,roughness:.85})),false,true));}")
r("  {const top=new V3(B+1.75,deckY(-64)-.4,-64)","  if(!o){const top=new V3(B+1.75,deckY(-64)-.4,-64)")
r("  for(const [zs,zq] of [[112,128],[104,118]","  if(!o)for(const [zs,zq] of [[112,128],[104,118]")
r("  const fm=new THREE.Mesh(merge(P_),mkMat({vertexColors:true,roughness:.6,metalness:.25}));worldGroup.add(shade(fm,true,true));","  const fm=new THREE.Mesh(merge(P_),mkMat({vertexColors:true,roughness:.6,metalness:.25}));W.add(shade(fm,true,true));")
r("    worldGroup.add(shade(im,true,true));}\n  rs(824);","    W.add(shade(im,true,true));}\n  rs(824);")
r("  genShip(B);genRTG(B);","  if(m33Is())m33Ships(B);else genShip(B);genRTG(B);")
# Quest：作戦の灯り（SK.D.lamp）が、街灯の代わりに地面を照らす
r("const lp=VL.lamps&&N>.25&&!REALU.night.y?(nt?.8:N>.4?1.3:1):0;U.vrLp.set(lp,lp*.74,lp*.44,lp?8.6:0);","const sl=SK.D&&SK.D.lamp,lp=sl?sl():VL.lamps&&N>.25&&!REALU.night.y?(nt?.8:N>.4?1.3:1):0;U.vrLp.set(lp,lp*.74,lp*.44,lp?sl?SK.D.lampH():8.6:0);")
r("VL.halo.visible=lp>0&&!VR.lobby;","VL.halo.visible=(lp>0||VR.warm>0)&&!sl&&!VR.lobby;") # 出撃の用意の間に 1 回描く（39：途中で灯りがもどる）
# 34：急な斜面は歩いて上がれない（m34Steep）。橋のかたまりは、落ちていくと、谷の斜面の高さで止まる（plan の gt）
r("if(CW.D)cwSteep(P.pos,P.onGround,dt);\n","if(CW.D)cwSteep(P.pos,P.onGround,dt);else if(M34B.up)m34Steep(P.pos,P.onGround,dt);\n")
r("if(CW.D)st=cwSteep(n.pos,n.onGround,dt);\n","if(CW.D)st=cwSteep(n.pos,n.onGround,dt);else if(M34B.up)st=m34Steep(n.pos,n.onGround,dt);\n")
r("||atStick(P,c.floor)&&!(CW.D&&cwGr(P.pos.x,P.pos.z)>CWSM)","||atStick(P,c.floor)&&!(CW.D?cwGr(P.pos.x,P.pos.z)>CWSM:M34B.up&&m34Kyu(P.pos))")
r("||atStick(n,c.floor)&&!(CW.D&&cwGr(n.pos.x,n.pos.z)>CWSM)","||atStick(n,c.floor)&&!(CW.D?cwGr(n.pos.x,n.pos.z)>CWSM:M34B.up&&m34Kyu(n.pos))")
r("for(;fr>0&&S.k<S.N;fr--){S.k++;","for(;fr>0&&S.k<S.N;fr--){S.k++;if(S.gt)S.gt(S);")
r("const S=K.S=koSimNew(D.C,D.J,D.H,D.tm);","const S=K.S=koSimNew(D.C,D.J,D.H,D.tm);if(D.gt)S.gt=D.gt;")
# 34：谷の形（part_m34.js の m34Y）。木・岩・しげみ・草の置き場所（m34Ok）、がけの岩肌（遠くのがけと同じ絵）。下流の赤い橋は出さない
r("function terrRaw(type,x,z){const m=MAP,","function terrRaw(type,x,z){if(type==='gorge'&&m34Is())return m34Y(x,z);const m=MAP,")
r("  rs(841);for(let i=0;i<14;i++){let x,z,t=0;do{x=rand(-MAP+40,MAP-40);z=rand(-MAP+40,MAP-40);t++;}while((Math.hypot(x,z)<45||Math.abs(x-riverX(z))<22)&&t<40);addPillar(","  const k34=m34Is();rs(841);for(let i=0;i<14;i++){let x,z,t=0;do{x=rand(-MAP+40,MAP-40);z=rand(-MAP+40,MAP-40);t++;}while((k34?!m34Ok(x,z,9,2):Math.hypot(x,z)<45||Math.abs(x-riverX(z))<22)&&t<40);if(k34&&t>39)continue;addPillar(")
r("    if(RND$()<.4){x=riverX(z)+rand(-14,14);}const s=rand(1.4,4.6);addRock(","    if(RND$()<.4){x=riverX(z)+rand(-14,14);}const s=rand(1.4,4.6);if(k34&&!m34Ok(x,z,s,2))continue;addRock(")
r("if(Math.abs(cx-riverX(cz))<26||Math.hypot(cx,cz)<22)continue;const v=rand(.72,1.08);","if(k34?!m34Ok(cx,cz,2,1):Math.abs(cx-riverX(cz))<26||Math.hypot(cx,cz)<22)continue;const v=rand(.72,1.08);")
r("const z=rand(-MAP+4,MAP-4);let x=rand(-MAP+4,MAP-4);if(RND$()<.35)x=riverX(z)+(RND$()<.5?-1:1)*rand(10,16);x=nxOff(x,z);_p.set(x,0,z);","let z=rand(-MAP+4,MAP-4);let x=rand(-MAP+4,MAP-4);if(RND$()<.35)x=riverX(z)+(RND$()<.5?-1:1)*rand(10,16);x=nxOff(x,z);if(k34)for(let t=0;t<40&&!m34Ok(x,z,1,3);t++){z=rand(-MAP+4,MAP-4);x=nxOff(rand(-MAP+4,MAP-4),z);}_p.set(x,0,z);")
r("grassTufts(HQ?2200:800,()=>{const z=rand(-MAP,MAP);return","grassTufts(HQ?2200:800,()=>{if(k34)return m34Tuft();const z=rand(-MAP,MAP);return")
r("function nxGorge(){nxDefs();","function nxGorge(){if(m34Is())return m34Nx();nxDefs();")
r("farDam();farArch();","farDam();if(!m34Is())farArch();")
r("const go=MAPTYPE==='gorge',m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,metalness:0,envMapIntensity:.6});","const go=MAPTYPE==='gorge',cl=go&&m34Is(),m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,metalness:0,envMapIntensity:.6});")
r("nRk:nxTex('rk'),nSp:NXG.s,nSk:NXG.k});\n    sh.vertexShader='varying vec3 vWg;\\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\nvWg=(modelMatrix*vec4(transformed,1.)).xyz;');\n    sh.fragmentShader='uniform sampler2D nGa,","nRk:nxTex('rk'),nSp:NXG.s,nSk:NXG.k},cl?{nCl:FTX.cl}:null);\n    sh.vertexShader=(cl?'varying vec3 vNg;':'')+'varying vec3 vWg;\\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\nvWg=(modelMatrix*vec4(transformed,1.)).xyz;'+(cl?'vNg=normal;':''));\n    sh.fragmentShader=(cl?'uniform sampler2D nCl;varying vec3 vNg;vec3 nG3=vec3(0.);':'')+'uniform sampler2D nGa,")
r("c*=(1.-.62*s.b)*(.78+.42*s.a);diffuseColor.rgb*=c;nGN=(an.xy-.5)*2.*(1.-k*.75)*(1.-p*.7);}`)","c*=(1.-.62*s.b)*(.78+.42*s.a);nGN=(an.xy-.5)*2.*(1.-k*.75)*(1.-p*.7);${cl?m34Cliff():''}diffuseColor.rgb*=c;}`)")
r("'normal=normalize(normal+(viewMatrix*vec4(nGN.x,0.,nGN.y,0.)).xyz);');};\n  m.customProgramCacheKey=()=>'nxground'+MAPTYPE;","'normal=normalize(normal+(viewMatrix*vec4(nGN.x,0.,nGN.y,0.)'+(cl?'+viewMatrix*vec4(nG3,0.)':'')+').xyz);');};\n  m.customProgramCacheKey=()=>'nxground'+MAPTYPE+(cl?34:'');")
r("NXG.D=D;const t=NXG.s.value;if(t)t.dispose();","if(m34Is())m34Splat(D,N,S,k);NXG.D=D;const t=NXG.s.value;if(t)t.dispose();")

# 35：夜の水田と溝（part_m35.js の m35Gen）。遠くの景色、地面の絵の地図
r("function terrRaw(type,x,z){if(type==='gorge'&&m34Is())return m34Y(x,z);","function terrRaw(type,x,z){if(type==='gorge'&&m34Is())return m34Y(x,z);if(type==='forest'&&m35Is())return m35G(x,z);if(type==='forest'&&m38Is())return m38G(x,z);")
r("function genForest(){\n","function genForest(){if(m35Is())return m35Gen();if(m38Is())return m38Gen();\n")
r("function farForest(){","function farForest(){if(m35Is())return m35Far();if(m38Is())return m38Far();")
r("if(m34Is())m34Splat(D,N,S,k);","if(m34Is())m34Splat(D,N,S,k);else if(m35Is())m35Splat(D,N,S,k);")
r("  if(type==='forest'||type==='gorge'){for(let i=0;i<(HQ?16:8);i++){","  if(type==='forest'&&m35Is())return;if(type==='forest'||type==='gorge'){for(let i=0;i<(HQ?16:8);i++){")
r("x*x+z*z<30)continue;\n    const e=(clamp((z+S)*k|0,0,N-1)*N+clamp((x+S)*k|0,0,N-1))*4;if(D[e]>30","x*x+z*z<30)continue;if(M35B.up&&!m35Kusa(x,z,1))continue;\n    const e=(clamp((z+S)*k|0,0,N-1)*N+clamp((x+S)*k|0,0,N-1))*4;if(D[e]>30")
r("    if(E&&E.nx){const q=gsH(i,j,3),","    if(E&&E.nx){if(M35B.up&&!m35Kusa(x,z))continue;const q=gsH(i,j,3),")
r("  if(CW.D)cwRadar(rctx,toR,P.pos.x,P.pos.z,range+14);","  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);\n  rctx.beginPath();\n  if(CW.D)cwRadar(rctx,toR,P.pos.x,P.pos.z,range+14);") # beginPath：作戦の印の最後の線が、赤いふちの線といっしょに、もう一度描かれないように
r("if(rdEdge(range+3)){rctx.save();","if(rdEdge(range+3)||M35B.up||M36B.up||M37B.up){rctx.save();")
r("return vtRiv(x,z)?'fw':evSoft(x,z)||vtSoil(x,z)?'fs':'fa';}","if(M35B.up){const k=m35Ji(x,z);if(k)return k==='w'?'fw':k==='r'?'fa':'fs';}return vtRiv(x,z)?'fw':evSoft(x,z)||vtSoil(x,z)?'fs':'fa';}")
r("?DUC.wtr:DUC.cave;if(seaAt(x))return DUC.wtr;","?DUC.wtr:DUC.cave;if(M35B.up){const k=m35Ji(x,z);if(k)return k==='w'?DUC.wtr:k==='r'?M35N3:DUC.soil;}if(seaAt(x))return DUC.wtr;")
r("WTU.r=MAPTYPE==='gorge'||","WTU.r=MAPTYPE==='gorge'||m35Is()||")
r("const vtRiv=(x,z)=>MAPTYPE==='gorge'&&Math.abs(x-riverX(z))<8.8;","const vtRiv=(x,z)=>MAPTYPE==='gorge'&&Math.abs(x-riverX(z))<8.8||!!M35B.up&&m35Ji(x,z)==='w';")
# 36：高層の街の、杭と屋上（part_m36.js）。見通しの線の上のビルを低くする、杭のまわりをあける、屋上のビルに必ず階段を付ける
if 36 in _D:
    r("  planLandmarks(type);\n  if(GRIDMAP[type]){setGround(type);genArterials();genBlocks(type);","  planLandmarks(type);if(m36Is())m36Land();\n  if(GRIDMAP[type]){setGround(type);genArterials();if(m36Is())m36Zone();genBlocks(type);")
    r("genLandmarks(type);genOuterRing(type);","genLandmarks(type);if(m36Is())m36Gen();genOuterRing(type);")
    r("function addBuilding(cx,cz,w,d,h,forceType){","function addBuilding(cx,cz,w,d,h,forceType){if(m36Is())h=m36Low(cx,cz,w,d,h);")
    r("&&Math.hypot((vert?R0+H:a)-SPAWN.x,(vert?a:R0+H)-SPAWN.z)>=25);if(A0==null)continue;","&&Math.hypot((vert?R0+H:a)-SPAWN.x,(vert?a:R0+H)-SPAWN.z)>=25);if(A0==null||m36Is()&&m36Hashi(vert?R0+H:A0,vert?A0:R0+H))continue;")
    r("C.push([Math.hypot((b.minX+b.maxX)/2-SPAWN.x","C.push([b.m36?-1e3:Math.hypot((b.minX+b.maxX)/2-SPAWN.x")
    r("function farTower(b,x,z,w,d,h,f,near){","function farTower(b,x,z,w,d,h,f,near){if(m36Is())h=m36FarH(x,z,h);")
    r("  const h=c>.05?fr(24,50)+c*Math.pow(FR(),1.5)*(hi||120):FR()<.8?fr(10,26):fr(26,56),w=","  const h=(q=>m36Is()?m36FarH(x,z,q):q)(c>.05?fr(24,50)+c*Math.pow(FR(),1.5)*(hi||120):FR()<.8?fr(10,26):fr(26,56)),w=")
    # のぞいて照らすあいだのカメラ、視点の速さ（SK.zf：のぞく広さ）、撃てない印（SK.nf）
    r("function updateCamera(dt){\n","function updateCamera(dt){if(SK.zf&&m36Cam(dt))return;\n")
    r("function updatePlayer(dt){\n  const sens=inputMode==='touch'?(G.zoom?.0012:.0024):(G.zoom?.0011:.0023);","function updatePlayer(dt){\n  const sens=(inputMode==='touch'?(G.zoom?.0012:.0024):(G.zoom?.0011:.0023))*(SK.zf?SK.zf/56:1);")
    r("  if(W.burstN>0){W.burstT-=dt;","  if(SK.nf)W.burstN=0;if(W.burstN>0){W.burstT-=dt;")
    r("  else if(input.fire&&W.fireCd<=0&&","  else if(input.fire&&!SK.nf&&W.fireCd<=0&&")
    r("input.fire=play&&!VR.wait&&B(R,0);if(!play)joy.vx=joy.vy=0;tossTick(raw,play,R);","input.fire=play&&!VR.wait&&!SK.nf&&B(R,0);if(!play)joy.vx=joy.vy=0;tossTick(raw,play&&!SK.nf,R);")
    r("  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);","  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);if(M36B.up)m36Radar(rctx,toR,P.pos.x,P.pos.z,range+14);")
    r("  if(b.state!==0||b.hp===Infinity)return;b.hp-=dmg;","  if(b.state!==0||b.hp===Infinity||M36B.up&&m36Mori(b,dmg))return;b.hp-=dmg;")
# 37：夜の市街地の、北の門（part_m37.js）。塀に口をあける、列の出口の区画を空ける、弾の入れかえ、地面の明るさの絵を北へずらす
if 37 in _D:
    r("planLandmarks(type);","planLandmarks(type);if(m37Is())m37Land();")
    r("genBlocks(type);","if(m37Is())m37Zone();genBlocks(type);")
    r("genOuterRing(type);","if(m37Is())m37Gen();genOuterRing(type);")
    r("ew=gt?m31Edge:edgeWall;ew(a,a,b,a,H,mat);","ew=gt?m31Edge:edgeWall,g7=m37Is();(g7?m31Edge:ew)(a,a,b,a,H,mat);")
    r("if(gt&&x0!==x1||gt&&x0===a){m31Edge(","if(gt&&x0!==x1||gt&&x0===a||g7&&z0===a&&z1===a){m31Edge(")
    r("const kerb=(x0,z0,w,d)=>{if(gt&&(w>d||x0<0)){","const kerb=(x0,z0,w,d)=>{if(gt&&(w>d||x0<0)||g7&&w>d&&z0<0){")
    r("    if(ri===5&&(!ax||s>0)&&MAPTYPE==='suburb'&&m31Is()){","    if(ri===5&&!ax&&s>0&&m37Is()){m37Mono(pp);continue;}\n    if(ri===5&&(!ax||s>0)&&MAPTYPE==='suburb'&&m31Is()){")
    r("if(W.reloadT[W.cur]>0||W.ammo[W.cur]>=w.mag)return;W.reloadT[W.cur]=w.reload;","if(W.reloadT[W.cur]>0||W.ammo[W.cur]>=w.mag||M37B.up&&m37Tama(w))return;W.reloadT[W.cur]=w.reload;")
    r("setT(H.mag,'mag','/ '+w.mag);","setT(H.mag,'mag','/ '+w.mag+m37Mag());")
    r("mg=A?A.b:w.mag,","mg=A?A.b:w.mag+m37Mag(),")
    r("else clampB(e.pos);","else if(!e.o37)clampB(e.pos);")
    r("  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);","  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);if(M37B.up)m37Radar(rctx,toR,P.pos.x,P.pos.z,range+14);")
    r("if(x>ORG&&x<BX_&&z>ORG&&z<BX_)continue;const c=fpick(","if(x>ORG&&x<BX_&&z>ORG&&z<BX_||ns&&i===5&&z<0&&m37Is())continue;const c=fpick(")
    # 門の上では、うしろのカメラを、塀の外まで下げてよい（前は塀の内側に押されて、自分のまうしろ 3.6m の頭の上になり、自分が画面の下へ出てしまった）
    r("  if(G.state!=='title'&&!CW.D)clampB(camera.position,BOUNDS.path?.5:BOUNDS.circle?-5:-1.1);","  if(G.state!=='title'&&!CW.D)clampB(camera.position,BOUNDS.path?.5:BOUNDS.circle?-5:M37B.up&&P.pos.z<-268?-1.1-4.9*nuS(4,8,P.pos.y):-1.1);")
    r("VLU.vrAOo.x=.5-ox/S;","VLU.vrAOo.x=.5-ox/S;const oz=VL.oz||0;VLU.vrAOo.y=.5-oz/S;")
    r("c=clamp(Math.round(z0+W),0,S),d=clamp(Math.round(z1+W),0,S);for(let j=c;j<d;j++)for(let i=a;i<b;i++)if(H[j*S+i]<t)","c=clamp(Math.round(z0+W-oz),0,S),d=clamp(Math.round(z1+W-oz),0,S);for(let j=c;j<d;j++)for(let i=a;i<b;i++)if(H[j*S+i]<t)")
# 38：夜の森の林道（part_m38.js）。先頭の偵察車には乗れない（運転席の人を見せる）、レーダーには、印の出ている虫だけ
if 38 in _D:
    r("if(rdEdge(range+3)||M35B.up||M36B.up||M37B.up){","if(rdEdge(range+3)||M35B.up||M36B.up||M37B.up||M38B.up){")
    r("  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);","  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);if(M38B.up)m38Radar(rctx,toR,P.pos.x,P.pos.z,range+14);")
    r("for(const v of VEH.list){if(v.dead||Math.abs(v.pos.y-P.pos.y)>3||","for(const v of VEH.list){if(v.dead||v.k38||Math.abs(v.pos.y-P.pos.y)>3||")
    r("this.man.visible=!v.dead&&on&&!vkDriver(v);","this.man.visible=!v.dead&&(on||!!v.k38)&&!vkDriver(v);")
    r("  for(const e of enemies)if(!e.dead){const q=e.type==='queen';rdDot(","  for(const e of enemies)if(!e.dead){if(M38B.up){m38Rd(e);continue;}const q=e.type==='queen';rdDot(")
    r("if(w&&w.pools&&!CAVE)for(const [v,T] of VTanks){","if(w&&w.pools&&!CAVE&&!(M38B.up&&SK.dark))for(const [v,T] of VTanks){") # 灯りを消している間は、乗った車両の前照灯も点かない
    r("sea=type==='port'?a=>1-.86*dir(a,0,.95):()=>1;","sea=type==='port'?a=>1-.86*dir(a,0,.95):m38Is()?a=>1-.86*fsm(.2,.75,Math.sin(a)):()=>1;") # 街の灯りが見える南だけ、いちばん奥の山並みを低くする（手前の山が無いので、縦のすじの幕に見えた）
# 39：停電の街（part_m39.js）。街の形をいつも同じにする（種を決める）、壁の立つ道をあける（part_zen.js）、遠い街の灯り（fNz：x より北は暗い、y は境目のばらつき）、灯りがもどる間のカメラ（SK.cm）
if 39 in _D:
    r("R?R.seed:(Math.random()*1e9)|0","R?R.seed:zenIs()?7:(Math.random()*1e9)|0")
    r("NET.seed=SV.res?SV.res.seed:(Math.random()*1e9)|0;","NET.seed=SV.res?SV.res.seed:zenIs(m)?7:(Math.random()*1e9)|0;") # 二人プレイでも、同じ街
    r("genBlocks(type);","if(zenRs())kbZone();genBlocks(type);")
    r("genOuterRing(type);","if(zenRs())kbGen();genOuterRing(type);")
    r("function updateCamera(dt){if(SK.zf&&m36Cam(dt))return;","function updateCamera(dt){if(SK.zf&&m36Cam(dt)||SK.cm&&SK.cm(dt))return;")
    # 前の晩に置いた物（save.zen。part_m39.js の m39Nokosu、確かめるのは zenKire）。ほかの端末からは、新しいほうを残す
    r("save.hito=o.hito&&typeof o.hito==='object'?o.hito:{};","save.hito=o.hito&&typeof o.hito==='object'?o.hito:{};save.zen=zenKire(o.zen);")
    r("  for(const k in (o.hito||{})){const v=","  {const z=zenKire(o.zen);if(z&&(!save.zen||z.d>save.zen.d)){save.zen=z;ch=true;}}\n  for(const k in (o.hito||{})){const v=")
    # 休んでいる間（SK.yk）、自分と相方も、銃を下ろして、ひざをつく
    r("I.aim=q.T-(q.meF||-9)<1.4||G.zoom||(st.hs||0)<3?1:0;I.kn=0;const r=w?","I.aim=!SK.yk&&(q.T-(q.meF||-9)<1.4||G.zoom||(st.hs||0)<3)?1:0;I.kn=SK.yk?1:0;const r=w?")
    r("I.aim=q.T-(q.meF||-9)<1.4||(st.hs||0)<3?1:0;I.kn=0;I.rl=-1;","I.aim=!SK.yk&&(q.T-(q.meF||-9)<1.4||(st.hs||0)<3)?1:0;I.kn=SK.yk?1:0;I.rl=-1;")
    # 壁の上に並ぶ虫（e.h39）、レーダーの印
    r("if(e.hg32&&m32Hang(e,dt))continue;","if(e.hg32&&m32Hang(e,dt))continue;if(e.h39&&m39Hang(e,dt))continue;")
    r("if(rdEdge(range+3)||M35B.up||M36B.up||M37B.up||M38B.up){","if(rdEdge(range+3)||M35B.up||M36B.up||M37B.up||M38B.up||M39B.up){")
    r("  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);","  if(M35B.up)m35Radar(rctx,toR,P.pos.x,P.pos.z,range+14);if(M39B.up)m39Radar(rctx,toR,P.pos.x,P.pos.z,range+14);")
# 40：壁の穴（part_m40.js）。レーダーの印（穴、人の道、置いた物）
if 40 in _D:
    r("||M38B.up||M39B.up){","||M38B.up||M39B.up||M40B.up){")
    r("if(M39B.up)m39Radar(rctx,toR,P.pos.x,P.pos.z,range+14);","if(M39B.up)m39Radar(rctx,toR,P.pos.x,P.pos.z,range+14);if(M40B.up)m40Radar(rctx,toR,P.pos.x,P.pos.z,range+14);")

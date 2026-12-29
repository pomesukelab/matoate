# 勝ちが決まったあと（最後の敵を倒してから、無線が終わるまで）に力尽きても、作戦は成功のまま。patch.py から読まれる
# 前は、「MISSION CLEAR」の字が出たあとでも、自分のロケットなどで力尽きると「作戦失敗」になっていた（二人プレイで、二人とも倒れたときも）
r("// ---- downed / revive (co-op only)\n","""// ---- 勝ちが決まったか：最後の群れまで全部倒した。このあとに倒れても失敗にしない（倒れたまま、無線の終わりを待つ）
function isWon(){if(G.state!=='playing'&&G.state!=='paused')return false;if(G.cleared||G.extract>0)return true;
  if(M26.on)return false; // 山の主の作戦は、途中にも敵のいない場面がある
  if(NET.guest)return !!NET.won||NET.extract>0;
  return WAVES.length>0&&G.wave+1>=WAVES.length&&!G.pending.length&&!enemies.some(e=>!e.dead);}
const downWon=()=>P.downed&&isWon()&&!(NET.on&&RP&&!RP.down),WONTX='作戦は成功。このまま回収を待ちます'; // 勝ったあとに倒れていて、起こしてくれる相方がいない
// ---- downed / revive
""")
# 力尽きたとき
r("if(P.hp<=0){P.hp=0;if(NET.on)downSelf();else endGame(false);}","if(P.hp<=0){P.hp=0;if(NET.on||isWon())downSelf();else endGame(false);}",2)
r("G.dmgTaken=(G.dmgTaken||0)+d;","if(!G.cleared)G.dmgTaken=(G.dmgTaken||0)+d;",2) # 「MISSION CLEAR」のあとの傷は、「無傷の帰還」の数に入れない
r("input.fire=false;banner('戦闘不能','仲間がそばに3秒いると救助されます',3);\n  if(NET.host&&RP&&RP.down)setTimeout(()=>{if(NET.on&&P.downed&&RP&&RP.down)endGame(false);},300);}",
  "input.fire=false;if(!downWon())banner('戦闘不能','仲間がそばに3秒いると救助されます',3); // 勝ったあとは、「MISSION CLEAR」の字を消さない\n  if(NET.host&&RP&&RP.down)setTimeout(()=>{if(NET.on&&P.downed&&RP&&RP.down&&!isWon())endGame(false);},300);}")
r("  if(NET.host&&P.downed&&RP&&RP.down&&G.state==='playing'){endGame(false);return;}\n","  if(NET.host&&P.downed&&RP&&RP.down&&G.state==='playing'&&!isWon()){endGame(false);return;}\n")
r("if(P.downed&&G.state==='playing'){P.downed=false;endGame(false);}}coopMsg(","if(P.downed&&G.state==='playing'&&!isWon()){P.downed=false;endGame(false);}}coopMsg(") # 倒れている間に、相方が抜けた
# 倒れている間：体は爆風で飛ぶ。画面の字
r("if(P.downed){P.downT=1e9;P.vel.x*=.8;P.vel.z*=.8;}","if(P.downed){P.downT=1e9;if(!isWon()){P.vel.x*=.8;P.vel.z*=.8;}}")
r("  const who=NET.on&&RP&&RP.down?RP:NET.on&&P.downed?P:null;\n","  const won=downWon(),who=won?null:NET.on&&RP&&RP.down?RP:NET.on&&P.downed?P:null;\n")
r("  if(!who){if(!el.hidden)el.hidden=true;return;}\n","  if(won){if(G.bannerT>0&&H.bBig.textContent==='戦闘不能'){G.bannerT=0;H.banner.style.opacity=0;}\n    if(el.hidden||el.textContent!==WONTX){el.innerHTML=WONTX.replace(/。(.+)/,'。<span style=display:inline-block>$1</span>');el.hidden=false;}return;}\n  if(!who){if(!el.hidden)el.hidden=true;return;}\n")
# 作戦が終わったとき：空中で終わったら、体が地面に着くまで動かす。VR は、結果の画面で手が見えるようにする
r("hostEv('end',win?1:0);P.downed=false;","hostEv('end',win?1:0);G.fell=P.downed;P.downed=false;if(VR.on)P.downT=0;")
r("if(G.state==='over')SQ.meDie(dt);","if(G.state==='over'||G.fell&&G.state==='win')SQ.meDie(dt);")
r("function knockPlayer(dir,force,up){if(VEH.cur)return;\n","function knockPlayer(dir,force,up){if(VEH.cur||VR.on&&G.state!=='playing')return;\n") # 爆発で力尽きると、このあと「倒れている」印が残り、VR では結果の画面と作戦室で手が消えていた
r("P.invuln=0;P.downT=0;\n  body.rotation.set(0,0,0);","P.invuln=0;P.downT=0;SQ.fresh();\n  body.rotation.set(0,0,0);") # 倒れたまま作戦が終わると、次の出撃の始まりで、寝た姿から起き上がっていた
# 二人プレイで参加した側：最後の群れを倒した知らせ
r("else if(k==='cl'){chatter('clear');if(e[2])setTimeout(","else if(k==='cl'){chatter('clear');if(e[2])NET.won=1;if(e[2])setTimeout(")
r("NET.webs=[];P.downed=false;NET.fireN=0;","NET.webs=[];P.downed=false;NET.won=NET.extract=0;NET.fireN=0;")

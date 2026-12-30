# ================= レーダー（板は part_rad.js、点と形は part_radar.js）=================
# VR では、別の絵（頭に付く板）に描く。スマホと PC は、前からの画面のすみの絵
r("const radar=$('radar'),rctx=radar.getContext('2d');\nfunction drawRadar(){\n  const W2=radar.width,","const radar=$('radar'),rctx0=radar.getContext('2d');\nfunction drawRadar(rctx=rctx0){\n  const W2=rctx.canvas.width,")
# 板と輪は、動かないので毎回は描かない。VR の十字だけは、北に合わせて回るので、点といっしょに描く
r("  rctx.fillStyle='rgba(3,14,28,.66)';rctx.beginPath();rctx.arc(c,c,R,0,7);rctx.fill();\n  rctx.strokeStyle='rgba(58,214,255,.34)';rctx.lineWidth=2;\n  for(const k of [1,.5]){rctx.beginPath();rctx.arc(c,c,R*k,0,7);rctx.stroke();}\n  rctx.beginPath();","  rctx.strokeStyle='rgba(58,214,255,.34)';rctx.lineWidth=2;\n  if(VR.on){rctx.beginPath();")
r("rctx.moveTo(c-R,c);rctx.lineTo(c+R,c);rctx.stroke();\n","rctx.moveTo(c-R,c);rctx.lineTo(c+R,c);rctx.stroke();}\n")
# 作戦の範囲の赤い線は、レーダーに入るときだけ描く（切り抜きが、いちばん時間のかかる所だった）
r("  rctx.save();rctx.beginPath();rctx.arc(c,c,R,0,7);rctx.clip();\n  rctx.strokeStyle='#ff2a1a'","  if(rdEdge(range+3)){rctx.save();rctx.beginPath();rctx.arc(c,c,R,0,7);rctx.clip();\n  rctx.strokeStyle='#ff2a1a'")
r("rctx.closePath();}\n  rctx.stroke();rctx.restore();\n","rctx.closePath();}\n  rctx.stroke();rctx.restore();}\n")
# 物資、隊員、支援、車両、敵、自分を描いていた行を、rdMarks 1 つに替える
i=s.index("  const plot=(x,z,col,s,hollow)=>{const rx=x-P.pos.x"); j=s.index("  // play-area boundary in red\n",i); assert j-i<700; s=s[:i]+"  rdSet(rctx,c,R,sc);\n"+s[j:]
i=s.index("  for(const p of pickups)plot("); j=s.index("  rctx.fillStyle='#ffffff';rctx.beginPath();rctx.moveTo(c,c-9);",i); j=s.index("\n}",j); assert s[i:j].count('plot(')==6 and j-i<1900,(s[i:j].count('plot('),j-i); s=s[:i]+"  rdMarks();"+s[j:]
# 印の見かた（題字の「装備・操作方法」）
r("<dt>分隊</dt><dd>マップのどこかに待機している別の分隊（レーダーの緑）","<dt>レーダー</dt><dd><span style=\"white-space:nowrap\"><b style=\"color:#ff4b3a\">●</b>敵</span>　<span style=\"white-space:nowrap\"><b style=\"color:#7fc4ff\">●</b>隊員</span>　<span style=\"white-space:nowrap\"><b style=\"color:#58e1ff\">車両の形</b>＝乗れる車両</span>　箱は小さな四角：<span style=\"white-space:nowrap\"><b>■</b>回復</span>　<span style=\"white-space:nowrap\"><b style=\"color:#ff9a5c\">■</b>アーマー</span>　<span style=\"white-space:nowrap\"><b style=\"color:#5fe07a\">■</b>武器</span>。半径110mより遠い物は、ふちに出る</dd><dt>分隊</dt><dd>マップのどこかに待機している別の分隊（レーダーの緑の輪）")

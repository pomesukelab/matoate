# ================= VR のレーダー（part_rad.js）=================
# VR では、別の絵に、大きな点とはっきりした線で描く。スマホと PC の描き方は前のまま
r("const radar=$('radar'),rctx=radar.getContext('2d');\nfunction drawRadar(){\n  const W2=radar.width,","const radar=$('radar'),rctx0=radar.getContext('2d');\nfunction drawRadar(rctx=rctx0){\n  const W2=rctx.canvas.width,")
# 板と輪は、回さない別の絵にしてある（VRrad の下地）。毎回描くのは、方角の線から後ろだけ
r("  rctx.fillStyle='rgba(3,14,28,.66)';rctx.beginPath();rctx.arc(c,c,R,0,7);rctx.fill();\n  rctx.strokeStyle='rgba(58,214,255,.34)';rctx.lineWidth=2;\n  for(","  if(!VR.on){rctx.fillStyle='rgba(3,14,28,.66)';rctx.beginPath();rctx.arc(c,c,R,0,7);rctx.fill();}\n  rctx.strokeStyle='rgba(58,214,255,.34)';rctx.lineWidth=2;\n  if(!VR.on)for(")
r("const plot=(x,z,col,s,hollow)=>{const rx=","const plot=VR.on?vrBlips(rctx,c,R,sc):(x,z,col,s,hollow)=>{const rx=")
# plot の 6 番目：1＝敵、2＝人（VR の点の形だけに使う）
r("w?'#7dff9a':'#7fc4ff',w?10:8,w)","w?'#7dff9a':'#7fc4ff',w?10:8,w,2)")
r("e.type==='queen'?18:e.type==='beetle'?11:7);}","e.type==='queen'?18:e.type==='beetle'?11:7,false,1);}")
r("  rctx.fillStyle='#ffffff';rctx.beginPath();rctx.moveTo(c,c-9);","  if(VR.on)return;\n  rctx.fillStyle='#ffffff';rctx.beginPath();rctx.moveTo(c,c-9);")

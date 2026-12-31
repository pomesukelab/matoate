# 日かげの道が、ほぼ真っ黒の青に見えていた直し（VR、スマホ、PC）。どれも計算は増えない
# 1 アスファルトの色：敷いたばかりの真っ黒な色だったので、ふだんの街の道の色にする
r("let v=46+a*22+(g-.5)*10;","let v=66+a*22+(g-.5)*12;")
# 2 暗い所をつぶしすぎない：画面の色の式（ACES）の、暗い側の係数を天気ごとに変える（夜と地下は前のまま）
r("  const G8={ex:.6,","  const G8={toe:.0245786,bn:[0,0,0],ex:.6,")
r("vec3 rrt(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;","uniform float toe;vec3 rrt(vec3 v){vec3 a=v*(v+toe)-0.000090537;")
r("CU.con.value=G8.con;","CU.con.value=G8.con;CU.toe.value=G8.toe;")
r("wb:{value:new V3(1,1,1)},dbg:{value:0},vig:","wb:{value:new V3(1,1,1)},toe:{value:.0245786},dbg:{value:0},vig:")
r("G8.gr=under?0:R.gr;","G8.gr=under?0:R.gr;G8.toe=under||w.night?.0245786:name==='dusk'||name==='rain'?.034:.045;")
# 3 街では、日の当たった壁と道からはね返る光も届く：空の光の青みを弱め（VR とスマホ）、建物の谷間ほど、はね返りの光を足す（VR。lit_chunk.js の vrBn）
r("const amb=[0,1,2].map(k=>up[k]*(1-R.cover)+cAmb[k]*R.cover*1.05);","const amb=[0,1,2].map(k=>up[k]*(1-R.cover)+cAmb[k]*R.cover*1.05);G8.bn=[0,0,0];const lw=!under&&!w.night&&GRIDMAP[MAPTYPE]?Math.pow(1-Math.max(0,sd.y),2):0;if(!under&&!w.night&&GRIDMAP[MAPTYPE]){const l=amb[0]*.2126+amb[1]*.7152+amb[2]*.0722;for(let k=0;k<3;k++){amb[k]+=(l-amb[k])*.35+(VR.on?0:(.02+.045*lw)*sunI*sc[k]);G8.bn[k]=.1*sunI*sc[k];}}")
# 4 夜のヘッドランプ：近くの白い壁や人が真っ白にとんでいたので、近いほど弱く当てる（42m で前と同じ明るさ。地下は前のまま）。decay が 1 のときだけ効く。VR は lit_chunk.js の vrGr.w
r("headlamp.intensity=e.lamp?3.2:0;","headlamp.intensity=e.lamp?3.2:0;headlamp.decay=1.1;")
r("headlamp.intensity=w.night?2.8:0;","headlamp.intensity=w.night?2.8:0;headlamp.decay=w.night?1:1.1;")
# 頭の灯りの光の筋（円すいの板）は、影を落とさない。前は、夜の三人称で、自分の前の地面に黒い三角の影が出ていた（PC では、隊員の前にも）。人の形をまとめて「影を落とす」にする 2 か所で、光の筋だけを外す
# （板に「いつも影なし」の決まりを付ける形も試したが、描く物の中身の形が 1 つだけ変わって、夜の作戦の計算が 8% 重くなった）
r("if(QLV>=2&&!MOB){root.traverse(o=>{if(o.isMesh)o.castShadow=true;});","if(QLV>=2&&!MOB){root.traverse(o=>{if(o.isMesh&&o.material!==beamMat)o.castShadow=true;});")
r("  player.traverse(o=>{if(o.isMesh)o.castShadow=true;});}","  player.traverse(o=>{if(o.isMesh&&o.material!==beamMat)o.castShadow=true;});}")
r("  C.fog_pars_vertex='#ifdef USE_FOG\\n varying float fogDepth;","  C.lights_pars_begin=C.lights_pars_begin.replace('spotLight.distance, spotLight.decay );','spotLight.distance, spotLight.decay )*( spotLight.decay < 1.05 ? min( 1.0, 0.15 + lightDistance * 0.02 ) : 1.0 );');\n  C.fog_pars_vertex='#ifdef USE_FOG\\n varying float fogDepth;")
# 5 スマホと PC の夕方の街：日の低いときは、夕日の当たった壁からはね返る暖かい光が、かげの中の壁と道にも届く（VR は 3 の vrBn）。lw は日の低さ（昼 0.05、夕方 0.74）
r("const gnd=[0,1,2].map(k=>gAlb*(sunI*sc[k]*Math.max(0,sd.y)*.9+amb[k])*[1,.97,.92][k]);","const gnd=[0,1,2].map(k=>gAlb*(sunI*sc[k]*Math.max(0,sd.y)*.9+amb[k])*[1,.97,.92][k]+(VR.on?0:.085*lw*sunI*sc[k]));")
# 駐車場のまわりの、足もとの影の帯をやめる：平らな所なので影はない。向きを回した駐車場では、帯だけが車道に残っていた
r("  PARKLOTS.push({stalls});\n  addAO(cx-15.8,cx+15.8,cz-7.75,cz+7.75,.6);}","  PARKLOTS.push({stalls});}")

# 腕を振って手榴弾を投げる（part_toss.js）。patch.py の最後に読み込む
# ---- 手の動きを覚える。トリガーは、投げる武器のときだけ「離したら投げる」に変える
r("if(pr){VR.R.position.set(pr[0].x,pr[0].y,pr[0].z);","if(pr){tossHand(pr[0],pr[1],raw);VR.R.position.set(pr[0].x,pr[0].y,pr[0].z);")
r("input.fire=play&&!VR.wait&&B(R,0);if(!play)joy.vx=joy.vy=0;","input.fire=play&&!VR.wait&&B(R,0);if(!play)joy.vx=joy.vy=0;tossTick(raw,play,R);")
r("if(B(L,1)&&pl&&G.state==='playing'&&!VEH.cur){","if(B(L,1)&&pl&&G.state==='playing'&&!VEH.cur&&!tossW()){") # 手榴弾は両手で支えない
# ---- 投げた瞬間の場所と速さ。飛んでいく形は、VR では手に持っている物と同じにする
r("  const m=muzzle(new V3());\n  if(w.kind==='flame')","  const m=TOSS.go?TOSS.p.clone():muzzle(new V3());\n  if(w.kind==='flame')")
r("const mesh=new THREE.Mesh(grenadeGeo,WM.accent);mesh.position.copy(m);scene.add(mesh);","const vm=VR.on?tossMesh(w):null,mesh=vm||new THREE.Mesh(grenadeGeo,WM.accent);mesh.position.copy(m);scene.add(mesh);")
r("  const dir=d.clone();dir.y+=.32;dir.normalize();\n  rockets.push({mesh,pos:m.clone(),vel:dir.multiplyScalar(w.speed).add(","  const dir=TOSS.go?TOSS.v.clone():tossFlat(w,d,new V3());\n  rockets.push({mesh,vm:!!vm,h:vm?.045:.16,pos:m.clone(),vel:dir.add(")
# 建物の壁に当たった手榴弾が、一瞬で屋上へ移っていた誤りを直す（床の高さに、その場所の建物の屋上を使っていた）。壁では、当たった面に合わせてはね返る
r("const gy=floorAt(r.pos.x,r.pos.z)+.16;","const gy=tossGY(r)+(r.h||.16);")
r("if(r.impact)boom=true;else if(r.vel.y<-2){r.vel.y*=-.42;","if(r.impact)boom=true;else if(r.vel.y<-2){if(r.vm)tossClink(r);r.vel.y*=-.42;")
r("else{r.pos.addScaledVector(r.vel,-dt/steps);r.vel.x*=-.4;r.vel.z*=-.4;}break;}}","else{r.pos.addScaledVector(r.vel,-dt/steps);if(r.vm)tossClink(r);tossWall(r,b);}break;}}")
r("if(r.throw){r.mesh.position.copy(r.pos);","if(r.throw){r.mesh.position.copy(r.pos);if(r.vm)tossFly(r);")
# ---- 投げて置く物（発煙筒、センサーマイン、センチネル。part_arms.js）も、振った向きと強さで飛ばす。VR では、手に持っている形のまま飛んでいく
if 'function armThrow(' in s:
    r("function armThrow(w,m,d){const v=d.clone();v.y+=.32;v.normalize().multiplyScalar(w.speed);","function armThrow(w,m,d){const v=TOSS.go?TOSS.v.clone():tossFlat(w,d,new V3());")
    r("function armThrown(w,m,v,own){const g=armItem(w.series,w.series==='TG'?2:2.4);","function armThrown(w,m,v,own){const vm=own&&VR.on?tossMesh(w):null,g=vm||armItem(w.series,w.series==='TG'?2:2.4);")
    r("ARM.thr.push({w,g,pos:m.clone(),","ARM.thr.push({w,g,vm:!!vm,pos:m.clone(),")
    r("  if(!h){o.pos.addScaledVector(d,L);o.g.position.copy(o.pos);return","  if(o.vm)tossThr(o);if(!h){o.pos.addScaledVector(d,L);o.g.position.copy(o.pos);return")
# ---- 手の中：ピン、投げたあとの開いた手。反動は付けない
r("FPR.rcl=Math.min(1.6,FPR.rcl*.6+(big?1.35:.42));","FPR.rcl=w&&w.kind==='throw'?0:Math.min(1.6,FPR.rcl*.6+(big?1.35:.42));")
r("if(H.throw)c.g.visible=am>0&&FPR.rcl<.35;else c.g.visible=true;","if(H.throw)tossParts(c,am);else c.g.visible=true;")
r("A.pose('ball',FPR.rcl>.3?'rest':null,FPR.rcl>.3?1:0,mv)","A.pose('ball',TOSS.open>.06?'rest':null,TOSS.open>.06?1:0,mv)")
r("VR.kick=big?1:.4;vrBuzz('gun',big?.9:.35,big?80:25);","VR.kick=big?1:.4;if(w.kind!=='throw')vrBuzz('gun',big?.9:.35,big?80:25);")
# ---- 点線、輪、尾を、出撃前に用意する
r("show(VWU.g);show(VRvig);","show(VWU.g);show(VRvig);tossWarm(show);")
# ---- 投げる武器では、まっすぐ先の白い点を出さない（弧をえがいて飛ぶので、そこには落ちない）
r("&&!VRbar.visible&&(!VEH.cur||!!mg);VRdot.visible=show;","&&!VRbar.visible&&(!VEH.cur||!!mg)&&!tossW();VRdot.visible=show;")
r("vrHud(dt);vrReticle();vrThreat(dt);}","vrHud(dt);vrReticle();vrThreat(dt);}tossFrame(dt);")
r("VRmk.m.visible=VRdot.visible=false;VRhR.m.visible=VRhL.m.visible=VRS.help;} // 一時停止中","VRmk.m.visible=VRdot.visible=false;TOSS.arm=false;TOSS.k=0;tossArc(0);VRhR.m.visible=VRhL.m.visible=VRS.help;} // 一時停止中")
r("VR.rig.visible=VRdot.visible=VRbar.visible=VRmk.m.visible=false;if(VR.room)","VR.rig.visible=VRdot.visible=VRbar.visible=VRmk.m.visible=false;TOSS.arm=false;TOSS.k=0;tossArc(0);if(VR.room)")
# ---- 手元の説明と、一時停止の画面の操作一覧
r("  put(VRhR,'銃を持つ手',[['トリガー','射撃'],['グリップ','リロード'],","  const tw=!!tossW();put(VRhR,'銃を持つ手',[['トリガー',tw?'引いたまま振る':'射撃'],tw?['離す','投げる']:['グリップ','リロード'],")
r("[[gh+'トリガー','射撃'],[gh+'グリップ','リロード'],","[[gh+'トリガー','射撃。手榴弾は、引いたまま振って離す'],['銃を目の前に','照準器をのぞいて狙う'],[gh+'グリップ','リロード'],")
# ---- 作戦室の武器の説明：構え方と投げ方
r("uT(x,'手に持って確かめられます',700,776,23,UC.dim);","uT(x,w.kind==='throw'?'トリガーを引いたまま腕を振り、離すと投げる':'目の前に構えると、照準器をのぞいて狙えます',700,776,23,UC.dim,'left',540);")
r("window.__vr={","window.__vr={get rockets(){return rockets;},get thr(){return typeof ARM==='undefined'?[]:ARM.thr;},TOSS,TARC,tossAim,tossPeak,tossHand,tossPow,")

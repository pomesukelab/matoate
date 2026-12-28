# 弾が壁・道・土・鉄・木・水に当たった所（part_dust.js）をゲームにつなぐ。patch_spl.py のあとに読み込む
r("m.visible=n>0;if(!n&&!q)return;if(CAVE)sbCave();","m.visible=n>0;const du=duDraw();if(!n&&!q&&!du)return;if(CAVE)sbCave();")
r("function sbClear(){","function sbClear(){duClear();")
# 自分の弾：木と土の橙色の点と、灰色のもやをやめる
r("if(wood)for(let i=0;i<2;i++)puff.emit(hp.x,hp.y,hp.z,rand(-1,1)-d.x*1.5,rand(.3,1.6),rand(-1,1)-d.z*1.5,rand(.3,.5),.42,.34,.25);\n          else for(let i=0;i<5;i++)sparks.emit(hp.x,hp.y,hp.z,rand(-4,4)-d.x*3,rand(1,6),rand(-4,4)-d.z*3,rand(.12,.3),1,.8,.45);","duHit(hit,hp,d,duS(w,pel));")
r("const wood=BK_WOOD[hit.obj.d.name];bkShot(hit.obj,hp,d,w.dmg);","bkShot(hit.obj,hp,d,w.dmg);")
r("for(let i=0;i<6;i++)sparks.emit(hp.x,hp.y,hp.z,rand(-5,5)-d.x*3,rand(1,6),rand(-5,5)-d.z*3,rand(.12,.3),1,.85,.5);\n        }else if(hit.kind){","duHit(hit,hp,d,duS(w,pel));\n        }else if(hit.kind){")
r("for(let i=0;i<(pel>1?2:4);i++)sparks.emit(hp.x,hp.y,hp.z,rand(-4,4),rand(1,6),rand(-4,4),rand(.15,.3),1,.75,.35);\n          if(RND$()<.5)puff.emit(hp.x,hp.y,hp.z,rand(-.5,.5),rand(.4,1.2),rand(-.5,.5),.45,.55,.5,.44);","duHit(hit,hp,d,duS(w,pel));")
# 隊員の弾
r("hitProp(hit.obj,hp,d,Math.max(7,dmg),.8);sparks.emit(hp.x,hp.y,hp.z,rand(-3,3),rand(1,4),rand(-3,3),.2,1,.85,.5);}","hitProp(hit.obj,hp,d,Math.max(7,dmg),.8);duHit(hit,hp,d,wp==='sr'?1:wp==='sg'?.5:.65);}")
r("bkShot(hit.obj,hp,d,dmg);sparks.emit(hp.x,hp.y,hp.z,rand(-3,3),rand(1,4),rand(-3,3),.2,1,.8,.45);}","bkShot(hit.obj,hp,d,dmg);duHit(hit,hp,d,wp==='sr'?1:wp==='sg'?.5:.65);}")
r("if(hit.kind==='bld')objShot(hit.obj,dmg);sparks.emit(hp.x,hp.y,hp.z,rand(-3,3),rand(1,4),rand(-3,3),.2,1,.75,.35);}}","if(hit.kind==='bld')objShot(hit.obj,dmg);duHit(hit,hp,d,wp==='sr'?1:wp==='sg'?.5:.65);}}")
# 二人プレイの相方の弾と、相方が撃つ車両の機銃
r("if(hit.kind==='enemy'&&!hit.obj.dead)bleed(hit.obj,o.clone().addScaledVector(d,hit.t),d,10,false);","if(hit.kind==='enemy'){if(!hit.obj.dead)bleed(hit.obj,o.clone().addScaledVector(d,hit.t),d,10,false);}else duHit(hit,o.clone().addScaledVector(d,hit.t),d,.75);")
r("if(hit.kind==='enemy'&&!hit.obj.dead)bleed(hit.obj,o.clone().addScaledVector(d,hit.t),d,20,false);mgKick(T,m);","if(hit.kind==='enemy'){if(!hit.obj.dead)bleed(hit.obj,o.clone().addScaledVector(d,hit.t),d,20,false);}else duHit(hit,o.clone().addScaledVector(d,hit.t),d,1.2);mgKick(T,m);")
# 自動の銃とガンシップ
r("if(T.own&&h.kind==='enemy'){hurtEnemy(h.obj,w.dmg,q,3);","if(h.kind&&h.kind!=='enemy')duHit(h,p,q,.6);if(T.own&&h.kind==='enemy'){hurtEnemy(h.obj,w.dmg,q,3);")
r("else if(h.kind){for(let j=0;j<3;j++)sparks.emit(b.x,b.y,b.z,rand(-5,5),rand(2,8),rand(-5,5),rand(.12,.3),1,.75,.4);if(RND$()<.5)puff.emit(b.x,b.y,b.z,rand(-1,1),rand(1,3),rand(-1,1),.5,.5,.46,.4);}","else if(h.kind)duHit(h,b,d,.95);")
# 当たった瞬間の光は、鉄に当たったときだけ
r("if(l.ht!==0)trFx(0,p.x-d.x*.1,p.y-d.y*.1,p.z-d.z*.1,.07,(l.ht||.42)*(l.pn?.7:1),.1,l.c,1,l);","if(l.ht!==0){const f=duFlash(hit,p);if(f>0)trFx(0,p.x-d.x*.1,p.y-d.y*.1,p.z-d.z*.1,.07,(l.ht||.42)*(l.pn?.7:1)*f,.1,l.c,1,l);}")
# 葉をかすめた弾と、プリズムの光線が当たった所。灰色の点の集まり（puff）は、もう使わない
r("if(bi){for(let i=0;i<2;i++)puff.emit(o.x+d.x*bt,o.y+d.y*bt,o.z+d.z*bt,rand(-1,1),rand(-.3,1),rand(-1,1),rand(.25,.45),.3,.42,.2);bkShot(bi,null,d,dmg);}","if(bi){duAdd(o.x+d.x*bt,o.y+d.y*bt,o.z+d.z*bt,-d.x,.3-d.y,-d.z,.9,DUC.leaf,1);bkShot(bi,null,d,dmg);}")
r("if(RND$()<.3)puff.emit(hp.x,hp.y,hp.z,0,rand(.8,2),0,rand(.4,.7),.5,.5,.5);","if(RND$()<.3)duHit(hit,hp,d,.5);")
i=s.index("const puff=new PSys(420,");j=s.index("\n",i);s=s[:i]+s[j+1:]
r("puff.update(dt);","");r("puff.clear();","");r("puff.pts.material.size=1.5*k;","")
# 爆発などの火花（STREAK）：太くて短い棒に見えていたので、細くする
r("const w=Math.max(.06*s.w,dist*.0034)*(.6+.4*h);","const w=Math.max(.024,dist*.0019)*s.w*(.6+.4*h);")

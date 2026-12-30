# ================= 砲手のモニター（Quest の車両。part_mon.js）=================
r("VSC.g.visible=!!sr;VSC.on=false;if(!sr)return false;","VSC.g.visible=!!sr;VSC.on=false;if(!sr)return monDraw();")
r("sgWarm(show,tiny);","sgWarm(show,tiny);monWarm(tiny);")
r("vlAim(VL.dy,_vlC,R,90,60,VLU.vrDhM);VLU.vrShK.z=VL.dy.n;VLU.vrShK.w=R;vlPass(VL.dy,vwDyn(_vlC,R),null,true);}","if(!VL.skip){vlAim(VL.dy,_vlC,R,90,60,VLU.vrDhM);VLU.vrShK.z=VL.dy.n;VLU.vrShK.w=R;vlPass(VL.dy,vwDyn(_vlC,R),null,true);}}VL.skip=false;")
r("function sgVr(dt){","function sgVr(dt){monTick(dt);")

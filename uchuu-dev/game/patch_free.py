# 出撃と帰還をくり返しても、前の街と隊員の形が残らないようにする（patch.py の最後で読む。描くときの控えの後始末は patch_three2.py の lostGeometries）
# 粗い形の控え（VSM）は、元の形が片づけられたら捨てる。元の形そのものを控えにすると、いつまでも片づかないので、代わりに null を入れる
r("const VSM=new Map();","const VSM=new Map(),VSF=typeof FinalizationRegistry==='function'?new FinalizationRegistry(k=>VSM.delete(k)):null,vsSet=(g,k,q)=>{VSM.set(k,q===g?null:q);if(VSF)VSF.register(g,k);return q;};")
r("if(VSM.has(key))return VSM.get(key);let out=g;","if(VSM.has(key))return VSM.get(key)||g;let out=g;")
r("const key=g.uuid+'|t';if(VSM.has(key))return VSM.get(key);","const key=g.uuid+'|t';if(VSM.has(key))return VSM.get(key)||g;")
r("out.userData.keep=true;VSM.set(key,out);return out;}","out.userData.keep=true;return vsSet(g,key,out);}")
r("\n  VSM.set(key,out);return out;}","\n  return vsSet(g,key,out);}",2)
# スマホの「見えている物だけの一覧」（part_phone.js の PH.vis）が、捨てた街をつかんだままだった（作戦から戻ったあとも、街 1 つ分、約 78MB が残っていた）
r("function clearMap(){\n","function clearMap(){\n  if(phSeen)phSeen.length=0;\n")
# ヘルメットの明かりの一覧（LAMPS）が、いなくなった隊員をつかんだままだった
r("function removeSquad(){for(const n of npcs){scene.remove(n.m.root);scene.remove(n.m.sh);}npcs=[];}",
  "function lampCut(o){for(let i=LAMPS.length-1;i>=0;i--){let p=LAMPS[i].l;while(p&&p!==o)p=p.parent;if(p)LAMPS.splice(i,1);}}\nfunction removeSquad(){for(const n of npcs){scene.remove(n.m.root);scene.remove(n.m.sh);lampCut(n.m.root);}npcs=[];}")
r("function removeRP(){if(!RP)return;scene.remove(RP.m.root);scene.remove(RP.m.sh);RP=null;}","function removeRP(){if(!RP)return;scene.remove(RP.m.root);scene.remove(RP.m.sh);lampCut(RP.m.root);RP=null;}")

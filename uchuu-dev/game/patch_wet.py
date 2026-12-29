# 雨の日の、ぬれた道（part_wet.js）。前の wetify（大通りだけ。空だけが映る）を入れ替えて、細い道と歩道にも付ける
i=s.index("function wetify(m){");j=s.index("function setWeather(name){",i);s=s[:i]+open('part_wet.js',encoding='utf-8').read()+s[j:]
i=s.index("  WETU.value=w.rain&&!under?1:0;\n");j=s.index("  if(under){REALX.weather(w,name);return;}",i)
if s[i:j].count('\n')!=4:raise SystemExit('天気のぬれた道の所が変わっています')
s=s[:i]+"  wtSet(!!w.rain&&!under);\n"+s[j:]
r("    run(compMat,rtL);\n","    run(compMat,rtL);if(WETU.value>0||WTU.r)wtKeep(bd[Math.min(1,bd.length-1)].texture,rtA.texture);\n")
r("  if(!rainMesh.visible)return;\n","  if(!rainMesh.visible)return;wtTick();\n")

# 神社と給水塔（part_shrine.js）。前の形を作る所を、新しい形に置きかえる
i=s.index("function farFrame"); s=s[:i]+open('part_shrine.js',encoding='utf-8').read()+s[i:]
i=s.index("    else if(k==='shrine'){const g=new THREE.PlaneGeometry(31,31)"); j=s.index("    else if(k==='water'){const H=16;",i)
s=s[:i]+"    else if(k==='shrine')shAdd(cx,cz,x0,z0,cm);\n"+s[j:]
i=s.index("    else if(k==='water'){const H=16;"); j=s.index("      addFlatBuilding(cx,cz,10,10,H+8,true);",i)
s=s[:i]+"    else if(k==='water'){const H=16;wtAdd(cx,cz);\n"+s[j:]

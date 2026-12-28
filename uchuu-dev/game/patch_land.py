# 目印の建物の足もと（part_land.js）
i=s.index("function farFrame"); s=s[:i]+open('part_land.js',encoding='utf-8').read()+s[i:]
r("  return RB;\n})();\nfunction addBuilding(","  RB.kit={GB,sides,P_,fq,reveal};return RB;\n})();\nfunction addBuilding(")
r("const base=new THREE.Mesh(new THREE.BoxGeometry(30,4,30),cm);base.position.set(cx,2,cz);worldGroup.add(shade(base,true,true));","ldTower(cx,cz);")
i=s.index("      const cabs=[];for(let q=0;q<12;q++){const a=q/12*Math.PI;"); j=s.index("      addFlatBuilding(cx,cz,34,34,17,true);}",i)
s=s[:i]+"      ldDome(cx,cz);\n"+s[j:]
# ドーム：当たり判定が 34m 四方の箱 1 つで、入口の前に見えない壁があった。円に合わせて分ける
r("      addFlatBuilding(cx,cz,34,34,17,true);}","      for(const [w,d,h] of [[34.4,13,5.2],[13,34.4,5.2],[31,21,8],[21,31,8],[25,25,11.5],[17,17,14.2]])addFlatBuilding(cx,cz,w,d,h,true);}")
# ホテル：下の階の円（半径 15m）に、当たり判定の箱を合わせる（前は 24m 四方で、壁の中へ 3m 入れた）
r("const pod=new THREE.Mesh(new THREE.CylinderGeometry(15,15,5,HQ?28:16),cm);pod.position.set(cx,2.5,cz);worldGroup.add(shade(pod,true,true));addFlatBuilding(cx,cz,24,24,H+2,true);","ldHotel(cx,cz);addFlatBuilding(cx,cz,24,24,H+2,true);addFlatBuilding(cx,cz,29.6,11.4,5,true);addFlatBuilding(cx,cz,11.4,29.6,5,true);")

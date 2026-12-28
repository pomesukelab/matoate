# 止まっている車（道と駐車場の乗用車、ワゴン車、トラック、バス）。形と絵は asset/town/cars.py と trucks.py、描き方は part_car.js
# 前の、寸法の表から作る車（vehicle）は使わないので、まるごと取り除く
i=s.index("  function pw(tab,z){ // piecewise-linear lookup");j=s.index("  return RP;\n})();\n\n/* ---------- Dynamic props",i);s=s[:i]+open('part_cardat.js',encoding='utf-8').read()+open('part_trkdat.js',encoding='utf-8').read()+open('part_car.js',encoding='utf-8').read()+s[j:]
r("addProp('car',g,REALP.M,x,z,yaw,","addProp('car',g,g.mat,x,z,yaw,");r("addProp('car',g,REALP.M,st.x,st.z,","addProp('car',g,g.mat,st.x,st.z,")
r("function resetProps(type){\n  rs(700);","function resetProps(type){\n  rs(700);REALP.carSky();")
r("    if(VX)vrAfter(dt);else{coFrame(dt);updateCamera(dt);phLod(dt);}","    REALP.carFloor(props,camera.position,dt);if(VX)vrAfter(dt);else{coFrame(dt);updateCamera(dt);phLod(dt);}")
# 爆発して焼けた車
r("p.burnt=true;p.mesh.material=burntMat;p.fireT=rand(9,14);","p.burnt=true;p.mesh.material=REALP.burnt(p.mesh.material)||burntMat;p.fireT=rand(9,14);")
r("p.burnt=true;p.mesh.material=burntMat;p.fireT=0;}","p.burnt=true;p.mesh.material=REALP.burnt(p.mesh.material)||burntMat;p.fireT=0;}")
r("const c=props.find(p=>p.kind==='car');if(c)add(c.mesh.geometry,burntMat);","for(const m of new Set(props.filter(p=>p.kind==='car').map(p=>p.mesh.material))){const b=REALP.burnt(m),c=b&&props.find(p=>p.mesh.material===m);if(c)add(c.mesh.geometry,b);}",2)
# 遠くの形は、車が自分で持っている（1 は 11m から、2 は 32m から）
r("g.geo.userData.keep=true;g.geo.userData.vkey=type;","g.geo.userData.keep=true;g.geo.userData.vkey=vt;g.geo.userData.lods=[1,2].map(q=>{const h=REALP.car(vt,vi,q).geo;h.userData.keep=true;return h;});")
r("function vwSimp(g,ratio,err){","function vwSimp(g,ratio,err){const LD=g.userData.lods;if(LD)return LD[ratio>.1?0:1]; // 遠くの形を自分で持っている物（車）\n  ")
r("phSim=(g,k,e)=>{if(!VSM.has(","phSim=(g,k,e)=>{if(!g.userData.lods&&!VSM.has(")
# どの車種にするかは、いままで引いていた乱数（carGeo の k）から決めて、街の並びと、小さな物の場所を変えない
r("function carGeo(type){","""// 車種の割合（百分率）。もとの 4 種類（乗用車、軽、トラック、バス）の枠を、その中の車種に分ける。lot は駐車場
const CARK={sedan:{sedan:22,hatch:23,mini:19,suv:15,hiace:9,taxi:8,police:2,ambu:2},van:{van:62,ktruck:38},truck:{truck:44,dump:30,mixer:26},bus:{bus:100}},CARKM={highrise:{taxi:18,hatch:16,hiace:7,suv:14},suburb:{taxi:3,mini:24,ktruck:55,van:45},port:{taxi:0,police:0,hiace:26,mini:9,ktruck:60,van:40}};
function carKind(type,pi,k,lot){const M=CARK[type],O=CARKM[MAPTYPE]||{},w=t=>lot&&(t==='taxi'||t==='police'||t==='ambu')?0:O[t]!==undefined?O[t]:M[t];let n=0;for(const t in M)n+=w(t);let u=(k%9973)/9973*n;for(const t in M){u-=w(t);if(u<0)return [t,REALP.carN[t]?pi%REALP.carN[t]:pi];}return [type,pi];}
function carGeo(type,lot){""")
r("k=(RND$()*1e9)|0,key=type+'|'+pi;let g=CARGC[key];if(!g){g=CARGC[key]=REALP.car(type,pi);","k=(RND$()*1e9)|0,[vt,vi]=carKind(type,pi,k,lot),key=vt+'|'+vi;let g=CARGC[key];if(!g){g=CARGC[key]=REALP.car(vt,vi);const b0={sedan:[.89,2.25],van:[.74,1.7],truck:[1.1,3.3],bus:[1.25,5.25]}[type];g.l0=b0[1];g.r0=Math.hypot(b0[0],b0[1]);")
r("if(!freeSpot(x,z,g.he[2]+.6)){","if(!freeSpot(x,z,g.l0+.6)){")
r("const ct=RND$()<.78?'sedan':'van';const g=carGeo(ct);","const ct=RND$()<.78?'sedan':'van';const g=carGeo(ct,1);")
r("r:Math.hypot(he[0],he[2])*s,fireT:0,","r:(g.r0||Math.hypot(he[0],he[2]))*s,fireT:0,")
# 灯火の色（VR）。とても明るい色は、VR の明るさの変換で白くなる（信号の赤がクリーム色、青が白に見えていた）。色のある灯りだけ、明るさを抑えて色を残す
r("totalEmissiveRadiance += srgbL(vEm.rgb)*mix(1.,rpNight,vEm.w);","""#ifdef VRLIT\\n {vec3 eL=srgbL(vEm.rgb);float eM=max(eL.r,max(eL.g,eL.b));eL*=mix(1.,.5/max(eM,.5),1.-min(eL.r,min(eL.g,eL.b))/max(eM,1e-4));totalEmissiveRadiance += eL*mix(1.,rpNight,vEm.w);}\\n#else\\n totalEmissiveRadiance += srgbL(vEm.rgb)*mix(1.,rpNight,vEm.w);\\n#endif\\n""")
# 信号の灯りの丸は、遠くの粗い形でも削らない（VR で、16m より遠い信号の丸が欠けていた）
r("defBkG(n,REALP.signal(ph),","defBkG(n,(g=>{g.userData.lk=1;return g;})(REALP.signal(ph)),")
r("[.25,.25,.25,.7,.7,.7],null,T,err,","[.25,.25,.25,.7,.7,.7],g.userData.lk&&A.em?Uint8Array.from({length:n},(_,i)=>A.em.array[i*4]+A.em.array[i*4+1]+A.em.array[i*4+2]>.5?1:0):null,T,err,")
# つぶれて面積のない三角形は入れない（向きが決まらず、黒い点と白いにじみが出る）
r("const l=Math.hypot(...n)||1;n=n.map(v=>v/l);\n      S.p.push(...a,...b,...c);","const l=Math.hypot(...n);if(l<1e-9)return;n=n.map(v=>v/l);\n      S.p.push(...a,...b,...c);")

# 外の景色（part_far.js）を、街を作る処理より前に入れる。遠くの限界と、かすみも合わせて変える
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_far.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("bgBuild();resetProps(type);\n  rsEnd();\n","bgBuild();resetProps(type);\n  rsEnd();farBuild(type);\n")
r("viewSize()[0]/viewSize()[1],0.1,800)","viewSize()[0]/viewSize()[1],0.1,3600)")
r("scene.fog.near*=1.35;scene.fog.far*=1.5;","scene.fog.near*=1.35;scene.fog.far*=({clear:3,cloudy:2.7,overcast:2.2,dusk:2.6,night:2.4}[name]||1.5);")
r("  REALX.weather(w,name);\n}","  REALX.weather(w,name);farWeather(w,name);\n}")
r("  SKYU.time.value=time;skyMesh.position.copy(camera.position);","  SKYU.time.value=time;skyMesh.position.copy(camera.position);farFrame();")
# 地平線より下：反射の絵だけ地面の色にし、見える空はかすみの色のままにする（遠くに茶色の帯が出ないように）
r("else{vec3 hz=col;col=mix(hz,ground,smoothstep(0.,.05,-y));}","else{vec3 hz=col;col=envMode>.5?mix(hz,ground,smoothstep(0.,.05,-y)):mix(hz,hazeC,smoothstep(0.,.02,-y));}")
r("uniform vec3 sunDir,ground,cSun,cAmb,moonDir,glow;uniform float mieG","uniform vec3 sunDir,ground,cSun,cAmb,moonDir,glow,hazeC;uniform float mieG")
r("ground:{value:new THREE.Color(.04,.04,.04)},","ground:{value:new THREE.Color(.04,.04,.04)},hazeC:{value:REALU.fogB},")
# 街の地面を、塀の外まで続ける
r("size=(GN+2)*PITCH;t.repeat.set(GN+2,GN+2);ns=1.4;","size=(GN+26)*PITCH;t.repeat.set(GN+26,GN+26);ns=1.4;")
r("sx=xe+(GN/2+1)*PITCH;ox=(xe-(GN/2+1)*PITCH)/2;t=t.clone();t.needsUpdate=true;t.repeat.set(sx/PITCH,GN+2);","sx=xe+(GN/2+13)*PITCH;ox=(xe-(GN/2+13)*PITCH)/2;t=t.clone();t.needsUpdate=true;t.repeat.set(sx/PITCH,GN+26);")
# 塀：防護壁の絵と、金網
i=s.index("  const [c,x]=cv(256,64);x.fillStyle='#8d8a83';"); j=s.index("  const port=MAPTYPE==='port';edgeWall(a,a,b,a,H,mat);",i); s=s[:i]+"  const mat=farWallMat();\n"+s[j:]
r("  const fm=mkMat({color:0x5d625e,roughness:.6,metalness:.5,transparent:true,opacity:.55});\n  for(const [x0,z0,x1,z1] of [[a,a,b,a]","  const fm=farFenceMat();\n  for(const [x0,z0,x1,z1] of [[a,a,b,a]")

import re
s=open('index.html',encoding='utf-8').read(); vr=''.join(open(f'part_{k}.js',encoding='utf-8').read() for k in ('a','rad','radar','fp','fpg','aim','toss','b','cull','lit','world','win','grass','under','fkg','hole','fx','env','enemy','en','act','hm','nerai','tank','veh','rut','vlamp','hangar','stair','phys','c','warm','net','crew','tumble','phone','arms','air','sky','road','trc','sight','gnr','lock','nav','mon','hit','amb','bird','sig','cld','sea','refl','spl','dust','acid','rkt','flame','fire','save','sync','ally','sq','hito','evo','ashi','gare','full','range','mech','d'))
def r(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
r('<title>宇宙防衛軍 写実版</title>','<title>宇宙防衛軍 VR試作</title>')
r('<button class="go" id="enterBtn" type="button">作戦を選ぶ<i class="chev" aria-hidden="true"></i></button>','<button class="go" id="vrBtn" type="button" hidden>VRで遊ぶ</button> <button class="go" id="enterBtn" type="button">作戦を選ぶ<i class="chev" aria-hidden="true"></i></button>\n        <p class="note" id="vrNote" hidden style="white-space:pre-line;max-width:34em">VR版（試作）。Quest のコントローラーで遊びます。\n押すと作戦室に入ります。作戦、難易度、武器、設定は、VRの中で光線を当ててトリガーで選べます。操作は手元に表示されます。\n周りに物や人がいない場所で遊んでください。座ったままでも遊べます。気分が悪くなったら、すぐにやめてください。</p>')
# 回復の箱は、赤い箱に白い十字（本人が選んだ。白地に赤い十字＝赤十字の標章は、法律で、許しなく使えない）。アーマーの箱も赤いので、回復の箱は、角を白くふちどる
r("boxTex('#f6f3ec',x=>{x.fillStyle='#d7232a';x.fillRect(25,10,14,44);x.fillRect(10,25,44,14);})","boxTex('#c9151e',x=>{x.fillStyle='#c9151e';x.fillRect(4,27,6,10);x.fillRect(54,27,6,10);x.fillStyle=x.strokeStyle='#f6f3ec';x.lineWidth=5;x.strokeRect(2.5,2.5,59,59);x.fillRect(25.5,13,13,38);x.fillRect(13,25.5,38,13);x.strokeStyle='rgba(40,0,0,.3)';x.lineWidth=1;x.strokeRect(5.5,5.5,53,53);})")
r("draw(x);return new THREE.CanvasTexture(c);}","draw(x);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}") # 前からあった誤り：色の直し（X.scan）が来るまでの間（Quest で 8 秒まで）、はじめて落ちた箱が白っぽく見えていた
r('白い箱（赤十字）で回復、赤い箱「アーマー」で最大アーマーが上がる','赤い箱は2種類。白い十字（ふちも白い）で回復、白い矢印「アーマー」で最大アーマーが上がる')
r("const V3=THREE.Vector3, Q=THREE.Quaternion, M4=THREE.Matrix4;","const V3=THREE.Vector3, Q=THREE.Quaternion, M4=THREE.Matrix4;\nconst VR={on:false,aim:new V3(0,0,1)}; // VR の状態。本体は「VR」の節\nconst QUEST=/OculusBrowser|Quest/i.test(navigator.userAgent);")
r("const PHONE=coarse||/iPhone","const PHONE=coarse||QUEST||/iPhone")
r("antialias:QLV>=2,","antialias:QLV>=2||QUEST,")
r("function aimDir(o){","function aimDir(o){if(VR.on){if(VEH.cur&&mgMuzzle(null,o))return o;return o.copy(VR.aim);}")
r("function tryLock(){","function tryLock(){if(VR.on)return;")
r("()=>{if(document.hidden)pause();}","()=>{if(document.hidden&&!VR.on)pause();}")
r("(G.zoom?4.8:8.8)*bindK(P)","(G.zoom?4.8:8.8)*(VR.on?VRC.speed:1)*bindK(P)")
r("  if(TP.sk){if(FP.on&&gunPivot","  if(VR.on)player.visible=false;\n  if(TP.sk&&!VR.on){if(FP.on&&gunPivot")
r("function muzzle(o){\n","function muzzle(o){\n  if(VR.on){if(VEH.cur)return mgMuzzle(o)?o:VR.R.getWorldPosition(o);if(FPR.cur){const z=FPR.cur.h.meta.mz;return FPR.inn.localToWorld(o.set(z[0],z[1],z[2]));}let g=null;for(const k in WVAR)if(WVAR[k].visible){g=WVAR[k];break;}gunPivot.updateMatrixWorld(true);if(g&&g.userData.mz)return o.copy(g.userData.mz).applyMatrix4(gunPivot.matrixWorld);return VR.R.getWorldPosition(o);}\n")
# 照準の起点を銃口に
i=s.index("function shoot(w){"); j=s.index("const o=camera.position.clone(),d0=aimDir(new V3());",i); a="const o=camera.position.clone(),d0=aimDir(new V3());"
s=s[:j]+"const o=VR.on?muzzle(new V3()):camera.position.clone(),d0=aimDir(new V3());"+s[j+len(a):]
r("g.n*COUNTMUL*DF.cnt","g.n*COUNTMUL*(VR.on?VRC.count:1)*DF.cnt")
r("  if(fpsAvg<40)ALIVE_CAP=","  if(VR.on){ALIVE_CAP=fpsAvg<42?Math.max(CAP_MIN,Math.min(ALIVE_CAP,alive)-10):fpsAvg>56&&alive>=ALIVE_CAP-10?Math.min(200,ALIVE_CAP+10):ALIVE_CAP;return;}\n  if(fpsAvg<40)ALIVE_CAP=")
r("function onResize(){\n","function onResize(){if(VR.on)return;\n")
r("  PHYS.step(1/60,dt,3);","  if(!VRB.bp)vrPhysOn();vrPhys(dt);")
r(">LOD_D*1.2;",">(VR.on?(e.dead?9:VR.lodA||24):LOD_D*1.2);")
# 隊員の体と銃は、いつも同じコマに動かす。VR で動きの計算を休むコマ（vrAnim）に、銃や向きだけを替えると、毎コマ行ったり来たりして震えて見える
r("    m.root.position.copy(n.pos);m.root.rotation.y=n.yaw;\n    const hs=","    const sdt=VR.on?vrAnim(n,dt):dt;if(VR.on&&m.root.userData.vrSkip){m.root.position.x=n.pos.x;m.root.position.z=n.pos.z;}else{m.root.position.copy(n.pos);m.root.rotation.y=n.yaw;}\n    const hs=")
r("    m.gp.rotation.x=gpx;\n    if(m.T&&m.T.sk)SKIN.update(m.T.sk,dt,skinSt(hs,n.vel.x,n.vel.z,n.yaw,{air:!n.onGround","    if(sdt||!VR.on)m.gp.rotation.x=gpx;\n    if(sdt&&m.T&&m.T.sk)SKIN.update(m.T.sk,sdt,skinSt(hs,n.vel.x,n.vel.z,n.yaw,{air:!n.onGround")
# 戦車・被弾
r("function driveVehicle(dt){\n  const v=VEH.cur;","function driveVehicle(dt){\n  const v=VEH.cur;if(VR.on&&VTanks.has(v)){tkDrive(v,dt);return;}")
i=s.index("function vehFire(){"); a="const o=camera.position.clone(),d0=aimDir(new V3());"; j=s.index(a,i); assert j-i<700
s=s[:j]+"const o=VR.on?VR.R.getWorldPosition(new V3()):camera.position.clone(),d0=aimDir(new V3());"+s[j+len(a):]
r("v.ammo--;v.rl=TANK.reload;\n","v.ammo--;v.rl=VR.on&&VTanks.has(v)?2.4:TANK.reload;\n")
r("const hp=o.clone().addScaledVector(d0,hit.t);const dir=hp.sub(m).normalize();","const hp=o.clone().addScaledVector(d0,hit.t);const dir=hp.sub(m).normalize();const TV=VR.on&&tkMuzzle(m,dir);")
r("  if(!playS('boom1',{gain:.7,rate:1.3}))sfx.rocket();G.shake=Math.max(G.shake,.3);v.spd-=Math.cos(v.turYaw-v.yaw)*1.5;","  if(TV)tkFired(v,m,dir);else{if(!playS('boom1',{gain:.7,rate:1.3}))sfx.rocket();G.shake=Math.max(G.shake,.3);v.spd-=Math.cos(v.turYaw-v.yaw)*1.5;}")
r("P.hp-=d;G.dmgFlash=Math.min(1,G.dmgFlash+d/55);","P.hp-=d;if(VR.on)vrHurt();G.dmgFlash=Math.min(1,G.dmgFlash+d/55);")
r("function hurtVehicle(d){const v=VEH.cur;if(!v)return false;","function hurtVehicle(d){const v=VEH.cur;if(!v)return false;if(VR.on)vrHurt();")
r("  P.vel.set(dir.x*force,up,dir.z*force);P.onGround=false;P.downT=1.1;","  if(VR.on){force*=.4;up*=.5;}P.vel.set(dir.x*force,up,dir.z*force);P.onGround=false;P.downT=1.1;")
r("  drawRadar();\n}","  if(!VR.on)drawRadar();\n}")
# クレジット：手袋のモデル、足音と車両の音の元の録音（CC0 なので書かなくてもよいが、お礼に。一覧は asset/snd/cc0/README.md）
r('<p class="note">音声合成：Open JTalk','<p class="note">VRの手袋の3Dモデル：SteamVR Unity Plugin（© Valve Corporation、BSD 3-Clause）を改変。遠くの形の簡略化：meshoptimizer（MIT）。足音、車両、建物が崩れる音の元の録音：Kenney ほか（CC0）。音声合成：Open JTalk')
# 当たり判定：配列を作らない。線から離れた敵は、部位ごとの判定をしない
i=s.index("function rayBox(o,d,b){"); j=s.index("\nfunction raySphere(",i)
s=s[:i]+"""function rayBox(o,d,b){
  let t0=-Infinity,t1=Infinity,u=0,v=0,t=0;const y0=b.y0||0;
  if(d.x<1e-8&&d.x>-1e-8){if(o.x<b.minX||o.x>b.maxX)return -1;}else{u=(b.minX-o.x)/d.x;v=(b.maxX-o.x)/d.x;if(u>v){t=u;u=v;v=t;}t0=u;t1=v;if(t1<0)return -1;}
  if(d.z<1e-8&&d.z>-1e-8){if(o.z<b.minZ||o.z>b.maxZ)return -1;}else{u=(b.minZ-o.z)/d.z;v=(b.maxZ-o.z)/d.z;if(u>v){t=u;u=v;v=t;}if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1)return -1;}
  if(d.y<1e-8&&d.y>-1e-8){if(o.y<y0||o.y>b.top)return -1;}else{u=(y0-o.y)/d.y;v=(b.top-o.y)/d.y;if(u>v){t=u;u=v;v=t;}if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1)return -1;}
  if(t1<0)return -1;return t0>0?t0:0;
}
const ENR=[];
function enemyReach(e){const mi=e.def.mesh,qi=e.type==='queen'?6:mi;if(ENR[qi]===undefined){if(!_lsOK){buildLegSpheres();_lsOK=true;}let m=0;for(const a of enSph(e))m=Math.max(m,Math.hypot(a[0],a[1],a[2])+a[3]);for(const a of LEGSPH[mi]||[])m=Math.max(m,Math.hypot(a[0],a[1],a[2])+a[3]);ENR[qi]=m+.1;}return ENR[qi]*e.s;}"""+s[j:]
r("continue;}if(skip&&skip.has(e))continue;\n    const n=enemySpheres(e,sphBuf);","continue;}if(skip&&skip.has(e))continue;\n    if(raySphere(o,d,e.pos,enemyReach(e))<0)continue;\n    const n=enemySpheres(e,sphBuf);")
# ---- VR の光の方式と、街の組み直し
r("})();\nlet PR=PR_MAX;renderer.setPixelRatio(PR);","})();\n"+open('lit_chunk.js',encoding='utf-8').read()+"let PR=PR_MAX;renderer.setPixelRatio(PR);")
r('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>','<script src="three-vr.min.js"></script>\n<script src="meshopt.js"></script>')
r("function wetify(m){if(!m||!m.userData||m.userData.wet||!('roughness' in m))return;m.userData.wet=true;","function wetify(m){if(!m||!m.userData||m.userData.wet||!('roughness' in m))return;m.userData.wet=true;m.userData.vrPlain=m.onBeforeCompile===THREE.Material.prototype.onBeforeCompile;")
r("function unbatchB(b){if(!b||!b.bt)return;","function unbatchB(b){if(VR.on&&b){vwUnbatch(b);b.bt=null;if(!CULL.live.includes(b.mesh))CULL.live.push(b.mesh);return;}if(!b||!b.bt)return;")
r("if(t&&t.encoding===THREE.LinearEncoding){t.encoding=THREE.sRGBEncoding;ch=true;}","if(t&&t.encoding===THREE.LinearEncoding){t.encoding=THREE.sRGBEncoding;if(t.image)t.needsUpdate=true;ch=true;}")
r("const t=m[k];if(t&&t.encoding===THREE.LinearEncoding)","const t=m[k];if(t&&t.image&&(t.image.nodeName||t.image.data||t.image instanceof ImageBitmap)&&t.encoding===THREE.LinearEncoding)")
r("  const NOISE=`float rbH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n","  const NOISE=`float rbH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n#ifdef VRLIT\nuniform sampler2D vrTN;float rbN(vec2 p){return texture2D(vrTN,p*.015625).r;}\n#define rbN_ rbN\n#else\n")
r("mix(rbH(i+vec2(0.,1.)),rbH(i+vec2(1.,1.)),f.x),f.y);}\\n`;","mix(rbH(i+vec2(0.,1.)),rbH(i+vec2(1.,1.)),f.x),f.y);}\\n#endif\\n`;")
r("cs:sp.cs*1.55}));lo.userData.keep=true;","cs:sp.cs*1.55}));lo.userData.keep=true;const lo2=QUEST||VR.on?build(Object.assign({},sp,sp.cone?{nb:5,per:2,fill:Math.round(sp.fill*.32),cs:sp.cs*2.5}:{nb:3,per:2,fill:Math.max(16,Math.round(sp.fill*.3)),cs:sp.cs*1.85})):null;if(lo2)lo2.userData.keep=true;")
r("BK[name]={name,base:g,baseLo:lo,ctr,","BK[name]={name,base:g,baseLo:lo,baseLo2:lo2,ctr,")
r("g=CARGC[key]=REALP.car(type,pi);g.geo.userData.keep=true;","g=CARGC[key]=REALP.car(type,pi);g.geo.userData.keep=true;g.geo.userData.vkey=type;")
r("granite:wallMat('granite',.4)};","granite:wallMat('granite',.4)};if(QUEST||VR.on){MW.trim=wallMat('conc');MW.trimG=wallMat('granite',.4);}")
r("shopMats[shopI],type==='glass'||type==='office'?MW.granite:MW.conc];","shopMats[shopI],type==='glass'||type==='office'?MW.trimG||MW.granite:MW.trim||MW.conc];")
r("  const CS=128,cells=new Map();","  const CS=VR.on?64:128,cells=new Map();")
r("  X.scan=scan;","  X.scan=scan;X.up=()=>{if(frameN%600===0)scan();frameN++;linLights();SK.time.value=time;REALU.time.x=time;};X.skyMat=skyMatR;")
# 敵の当たり判定：新しい模型の脚のひざと足先、女王の大きな腹に合わせる
r("fz=Math.cos(e.yaw),mi=e.def.mesh,list=SPH[mi];","fz=Math.cos(e.yaw),mi=e.def.mesh,list=enSph(e);")
r("const F=LEGREACH[mi];\n","const F=LEGREACH[mi],J=(meshes[mi]&&meshes[mi][0].geometry.userData.legs)||null;\n  if(J)for(const q of J){const k=q.k,f=q.f;L.push([k[0]*.94,k[1]*.94,k[2],.62],[k[0]*.42+f[0]*.58,k[1]*.42+f[1]*.58,k[2]*.42+f[2]*.58,.55]);}else\n")
# 敵：VR では細かさ別に描く
i=s.index("function syncEnemyMeshes(time){"); j=s.index("  shadowMesh.count=sh;shadowMesh.instanceMatrix.needsUpdate=true;\n",i); b=s[i+len("function syncEnemyMeshes(time){\n"):j+len("  shadowMesh.count=sh;shadowMesh.instanceMatrix.needsUpdate=true;\n")]
s=s[:i]+"function syncEnemyMeshes(time){\n  if(EN.wq&&!VR.on)enWarm();if(EN.ok)enSync(time);else if(VR.on&&VE.ok)vrEnemies(time);else{\n"+b+"  }\n"+s[i+len("function syncEnemyMeshes(time){\n")+len(b):]
# 敵の殻の凹凸：画素の差分で作ると VR では粒々に見えるので、傾きの絵を先に作って読む
r("const bugInject=sh=>{\n","""const _bnT=new Map();function bugNrmOf(t){let q=_bnT.get(t);if(q)return q;const im=t.image,S=im.width,d=im.getContext('2d').getImageData(0,0,S,S).data,o=new Uint8Array(S*S*4),H=(x,y,c)=>d[((y&(S-1))*S+(x&(S-1)))*4+c]/255,E=v=>Math.round(clamp(v,-1,1)*127+128);
  for(let y=0;y<S;y++){const r=(S-1-y);for(let x=0;x<S;x++){const k=(y*S+x)*4;for(const c of [0,1]){o[k+c*2]=E((H(x-1,r,c)-H(x+1,r,c))*3);o[k+c*2+1]=E((H(x,r+1,c)-H(x,r-1,c))*3);}}}
  q=new THREE.DataTexture(o,S,S,THREE.RGBAFormat);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.magFilter=THREE.LinearFilter;q.minFilter=THREE.LinearMipmapLinearFilter;q.generateMipmaps=true;q.anisotropy=4;q.needsUpdate=true;_bnT.set(t,q);return q;}
const bugInject=sh=>{
""")
r("varying float vMat;\\n'+sh.vertexShader;sh.uniforms.bugTex={value:BUGTEX};","varying float vMat;\\n#ifdef VRLIT\\nvarying vec3 vBX,vBY;\\n#endif\\n'+sh.vertexShader;sh.uniforms.bugTex={value:BUGTEX};if(VR.on)sh.uniforms.bugNrm={value:bugNrmOf(BUGTEX)};")
r("'#include <begin_vertex>\\nvOP=position;vON=normal;vMat=aMat;\\n{'+calc+","'#include <begin_vertex>\\nvOP=position;vON=normal;vMat=aMat;\\n#ifdef VRLIT\\nmat3 bIm=mat3(1.);\\n#ifdef USE_INSTANCING\\nbIm=mat3(instanceMatrix);\\n#endif\\nvBX=normalize(normalMatrix*(bIm*vec3(1.,0.,0.)));vBY=normalize(normalMatrix*(bIm*vec3(0.,1.,0.)));\\n#endif\\n{'+calc+")
r("  'vec3 bugTri(vec3 p,vec3 n){","  '#ifdef VRLIT\\nvarying vec3 vBX,vBY;uniform sampler2D bugNrm;vec2 bugUV(vec3 p,vec3 a){return a.x>a.y&&a.x>a.z?p.yz:a.y>a.z?p.xz:p.xy;}\\nvec3 bugTri(vec3 p,vec3 n){return texture2D(bugTex,bugUV(p,abs(n))).rgb;}\\n'+\n  'vec3 bugN(vec3 n,float m,vec3 V){vec3 a=abs(normalize(vON));vec2 s;if(m>2.5&&m<3.5)s=(texture2D(bugNrm,bugUV(vOP*vec3(.9,.45,.9),a)).ba*2.-1.004)*.45;else if(m>.5&&m<1.5)return n;else if(m>1.5&&m<2.5){return normalize(n+vBY*cos(vOP.y*55.+vOP.x*20.)*.28);}else s=(texture2D(bugNrm,bugUV(vOP*.45,a)).rg*2.-1.004)*.8+(texture2D(bugNrm,bugUV(vOP*1.35+.21,a)).rg*2.-1.004)*.45;'+\n  'vec3 d=a.x>a.y&&a.x>a.z?vec3(0.,s):a.y>a.z?vec3(s.x,0.,s.y):vec3(s,0.);return normalize(n+(d.x*vBX+d.y*vBY+d.z*cross(vBX,vBY))*(1.-smoothstep(14.,40.,length(V))));}\\n#else\\n'+\n  'vec3 bugTri(vec3 p,vec3 n){")
r("+texture2D(bugTex,p.xy).rgb*w.z;}\\n'+\n  'float bugLow=.5;","+texture2D(bugTex,p.xy).rgb*w.z;}\\n#endif\\n'+\n  'float bugLow=.5;")
r("'#include <normal_fragment_maps>\\n'+\n    'normal=bugBump(","'#include <normal_fragment_maps>\\n#ifdef VRLIT\\nnormal=bugN(normal,vMat,vViewPosition);\\n#else\\n'+\n    'normal=bugBump(")
r("(vMat>2.5&&vMat<3.5?.2:vMat>.5&&vMat<1.5?.1:.6)*.1);');","(vMat>2.5&&vMat<3.5?.2:vMat>.5&&vMat<1.5?.1:.6)*.1);\\n#endif\\n');")
r("bugInject(sh);sh.uniforms.bugTex={value:MECHTEX};","bugInject(sh);sh.uniforms.bugTex={value:MECHTEX};if(VR.on)sh.uniforms.bugNrm={value:bugNrmOf(MECHTEX)};")
r("'#include <normal_fragment_maps>\\n{vec3 w2=pow(abs(normalize(vBN)),vec3(4.));","'#include <normal_fragment_maps>\\n#ifndef VRLIT\\n{vec3 w2=pow(abs(normalize(vBN)),vec3(4.));")
r("normal=rbPerturbT(-vViewPosition,normal,vec2(dFdx(hh),dFdy(hh))*'+bump.k.toFixed(2)+');}');}","normal=rbPerturbT(-vViewPosition,normal,vec2(dFdx(hh),dFdy(hh))*'+bump.k.toFixed(2)+');}\\n#endif\\n');}")
# 葉：VR では少し落ち着いた色にし、下側と内側を暗く。ふちは MSAA でなめらかに抜く
A2C="\\n#ifdef VRLIT\\ndiffuseColor.a=clamp((diffuseColor.a-ALPHATEST)/max(fwidth(diffuseColor.a),.0001)+.5,0.,1.);if(diffuseColor.a<.03)discard;\\n#else\\nif(diffuseColor.a<ALPHATEST)discard;\\n#endif\\n"
r("lod*.28;}\n #endif\n if(diffuseColor.a<ALPHATEST)discard;`)","lod*.28;}\n #endif\n#ifdef VRLIT\n diffuseColor.a=clamp((diffuseColor.a-ALPHATEST)/max(fwidth(diffuseColor.a),.0001)+.5,0.,1.);if(diffuseColor.a<.03)discard;\n {float ly=(vec4(normalize(vNormal),0.)*viewMatrix).y;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.74)*vec3(1.04,.94,.9)*mix(.32,.70,smoothstep(-.7,.8,ly));}\n#else\n if(diffuseColor.a<ALPHATEST)discard;\n#endif\n`)")
r("diffuseColor.a*=1.+lod*.45;}\\nif(diffuseColor.a<ALPHATEST)discard;","diffuseColor.a*=1.+lod*.45;}"+A2C)
# ---- 非常階段（VR）
r("  if(type!=='shed'&&h>=7&&h<=30&&RND$()<.7)extStairs(cx,cz,w,d,h,b);","  if(VR.on||NET.seed!=null){b.vt=type;b.vs=shopOK;}else if(type!=='shed'&&h>=7&&h<=30&&RND$()<.7)extStairs(cx,cz,w,d,h,b);")
r("genStreets();genPlants();","if(VR.on||NET.seed!=null)vstAll();genStreets();genPlants();")
r("    for(const f of sides(w,d)){fq(g,0,f,0,f.L,h,h+ph,0);g.quad(0,P_(f,f.L-th,h,-th),P_(f,th,h,-th),P_(f,th,h+ph,-th),P_(f,f.L-th,h+ph,-th),-f.n[0],0,-f.n[2]);fbox(g,7,f,0,f.L,h+ph,h+ph+.1,-th-.03,.05);}","""    for(const f of sides(w,d)){const gp=RB.gap&&Math.abs(RB.gap.n[0]-f.n[0])<.01&&Math.abs(RB.gap.n[1]-f.n[2])<.01?RB.gap:null;let S_=[[0,f.L]];
      if(gp){const k=gp.ax==='x'?2:0,A=v=>(v-gp.c-f.o[k])*f.t[k],a=Math.min(A(gp.s),A(gp.e)),b=Math.max(A(gp.s),A(gp.e));S_=[[0,a],[b,f.L]];g.quad(0,P_(f,a,h,0),P_(f,a,h,-th),P_(f,a,h+ph,-th),P_(f,a,h+ph,0),f.t[0],0,f.t[2]);g.quad(0,P_(f,b,h,-th),P_(f,b,h,0),P_(f,b,h+ph,0),P_(f,b,h+ph,-th),-f.t[0],0,-f.t[2]);fq(g,7,f,a,b,h-.02,h,.0);}
      for(const [a0,a1] of S_){if(a1-a0<.05)continue;fq(g,0,f,a0,a1,h,h+ph,0);const i0=Math.max(a0,th),i1=Math.min(a1,f.L-th);g.quad(0,P_(f,i1,h,-th),P_(f,i0,h,-th),P_(f,i0,h+ph,-th),P_(f,i1,h+ph,-th),-f.n[0],0,-f.n[2]);fbox(g,7,f,a0,a1,h+ph,h+ph+.1,-th-.03,.05);}}""")
r("  for(const br of bridges){if(!br.alive||pos.x<br.minX-floorR","  for(const br of brNear(pos.x,pos.z)){if(!br.alive||pos.x<br.minX-floorR")
r("  const c=collide(P.pos,.55,.3);collideBk(P.pos,.55);c.floor=Math.max(c.floor,pushFromProps(P.pos,.55,1.5));","  if(VR.on)vstWalls(P.pos,.55);const c=collide(P.pos,VR.on&&VST.on?.36:.55,.3);collideBk(P.pos,.55);c.floor=Math.max(c.floor,pushFromProps(P.pos,.55,1.5));")
r("  const spd=(G.zoom?4.8:8.8)*(VR.on?VRC.speed:1)*bindK(P)","  VST.on=VR.on?vstOn():null;const spd=(G.zoom?4.8:8.8)*(VR.on?VRC.speed*(VST.on?.42:1):1)*bindK(P)")
r("function clearMap(){\n","function clearMap(){\n  if(VR.on)vstClear();\n")
r("  for(const e of enemies){if(e.dead)continue;plot(e.pos.x,e.pos.z,","  if(VR.on)for(const q of VST.list)if(q.b.state===0&&Math.abs(q.gate.x-P.pos.x)+Math.abs(q.gate.z-P.pos.z)<95)plot(q.gate.x,q.gate.z,'#37e08a',6,true);\n  for(const e of enemies){if(e.dead)continue;plot(e.pos.x,e.pos.z,")
# 炎と煙の色：色と位置の取り違えで NaN（真っ黒）になっていたのを直す
r("_fc=new THREE.Color(),_zAxis=","_fc=new THREE.Color(),_fcB=new THREE.Color(),_zAxis=")
r("lerp(_v2.set(1.5,.85,.3),t/.12)","lerp(_fcB.setRGB(1.5,.85,.3),t/.12)")
r("lerp(_v2.set(.7,.68,.64),Math.min(1,t*1.2))","lerp(_fcB.setRGB(.7,.68,.64),Math.min(1,t*1.2))")
# 爆発と煙（VR も、スマホと PC も part_fx.js。絵を読めないときは、前の点の煙と火）
r("function boomFX(p,R){\n","function boomFX(p,R){\n  if(xfOn()){xfBoom(p,R);return;}\n")
r("    if(RND$()<.9){\n      for(let k=0;k<3;k++){\n        const ex=RND$()<.5, side","    if(xfOn())xfFall(b,dt);else if(RND$()<.9){\n      for(let k=0;k<3;k++){\n        const ex=RND$()<.5, side")
r("function updateFX(dt){\n","function updateFX(dt){\n  xfUpdate(dt);\n")
r("function clearFX(){clearSparks();","function clearFX(){xfClear();clearSparks();")
r("r.m.material.opacity=(1-r.t)*.75;","r.m.material.opacity=(1-r.t)*(VR.on?.25:.75);")
# 路面の絵を細かく（ヘッドセットでは足元を間近に見るため）。同じ雑音は使い回す
r("function fbmTile(S,octs,seed){const out=new Float32Array(S*S);","const FBMC=new Map();function fbmTile(S,octs,seed){if(!QUEST||seed==null)return fbmTile0(S,octs,seed);const k=S+'|'+octs+'|'+seed;let o=FBMC.get(k);if(!o){if(FBMC.size>3)FBMC.delete(FBMC.keys().next().value);FBMC.set(k,o=fbmTile0(S,octs,seed));}return o;}\nfunction fbmTile0(S,octs,seed){const out=new Float32Array(S*S);")
r("  const T=PITCH,S=HQN?1024:512,k=S/T,E=BS+32;","  const T=PITCH,S=QUEST?2048:HQN?1024:512,k=S/T,E=BS+32;")
r("  const W=512,H=W*PITCH/RW|0,k=W/RW;const [c,x]=cv(W,H);","  const W=QUEST?1024:512,H=W*PITCH/RW|0,k=W/RW;const [c,x]=cv(W,H);")
r("  const S=512,k=S/RW;const [c,x]=cv(S,S);x.fillStyle='#a8a399';x.fillRect(0,0,S,S);","  const S=QUEST?1024:512,k=S/RW;const [c,x]=cv(S,S);x.fillStyle='#a8a399';x.fillRect(0,0,S,S);",2)
# 補修あとの四角：ふちの太い黒線をやめて、なじませる
r(",.5)`;x.fillRect(px,py,w,h);x.strokeStyle='rgba(10,10,10,.8)';x.lineWidth=2.5;x.strokeRect(px,py,w,h);}",",.34)`;x.fillRect(px,py,w,h);x.strokeStyle='rgba(12,12,13,.38)';x.lineWidth=Math.max(1,.05*k);x.strokeRect(px,py,w,h);}")
# 街灯の光だまり：VR では光の計算に含めるので、板は出さない
r("  if(poolMesh)poolMesh.visible=w.pools;","  if(poolMesh)poolMesh.visible=w.pools&&!VR.on;")
# ひび割れを、まっすぐな折れ線ではなく細かくうねる線にする
r("for(let s=0;s<5;s++){px+=(horiz?rand(-20,20):rand(-12,12))*k/10;py+=(horiz?rand(-12,12):rand(-20,20))*k/10;x.lineTo(px,py);}x.stroke();}","for(let s=0;s<5;s++){const qx=px,qy=py;px+=(horiz?rand(-20,20):rand(-12,12))*k/10;py+=(horiz?rand(-12,12):rand(-20,20))*k/10;for(let j=1;j<=12;j++){const w=j<12?.07*k:0;x.lineTo(qx+(px-qx)*j/12+rand(-w,w),qy+(py-qy)*j/12+rand(-w,w));}}x.stroke();}")
# 物の押し出し：遠い物は並べた数だけを見て飛ばす
r("  let floor=-1e9;\n  for(const p of props){\n    const pp=propPos(p);","  let floor=-1e9;const PV=VR.on;\n  for(let pi=0;pi<props.length;pi++){if(PV&&pi<PPN.n){const a=pos.x-PPN.x[pi],b=pos.z-PPN.z[pi],c=PPN.r[pi]+r;if(a*a+b*b>c*c)continue;}const p=props[pi];\n    const pp=propPos(p);")
# 音の立体化（VR）
r("function playAt(name,pos,o){\n","function playAt(name,pos,o){\n  if(VR.on)return vaPlay(name,pos,o);\n")
r("  if(L.positionX){setAP(L,'positionX',cp.x,now);","  if(VR.on);else if(L.positionX){setAP(L,'positionX',cp.x,now);")
# 銃口の火（VR）
r("function muzzleFlash(p,dir,big){","function muzzleFlash(p,dir,big){if(VR.on&&XF.ok){vsFlash(p,dir,big);return;}")
r("    for(let i=0;i<2;i++)sparks.emit(m.x,m.y,m.z,rand(-2,2)+d0.x*6,","    for(let i=0;i<(VR.on?0:2);i++)sparks.emit(m.x,m.y,m.z,rand(-2,2)+d0.x*6,")
# 庭の地面：くっきりした楕円の土・砂利を、にじんだ自然な形に
r("for(let i=0;i<26;i++){x.fillStyle=RND$()<.5?'rgba(110,88,60,.5)':'rgba(170,165,150,.55)';","for(let i=0;i<26;i++){if(QUEST){const br=RND$()<.6,X=(BS+rand(2,30))*k,Y=(BS+rand(2,30))*k,W_=rand(.8,2.6)*k,H_=rand(.6,1.8)*k,A_=rand(0,3),ca=Math.cos(A_),sa=Math.sin(A_);for(let q=0;q<260;q++){const u=RND$()*6.283,s=Math.pow(RND$(),.62)*1.25,p=Math.cos(u)*W_*s,z=Math.sin(u)*H_*s,e=clamp(1.3-s,.05,1);x.fillStyle=br?`rgba(${96+RND$()*24|0},${76+RND$()*18|0},${50+RND$()*14|0},${(.10+.12*RND$())*e})`:`rgba(${128+RND$()*30|0},${122+RND$()*26|0},${98+RND$()*20|0},${(.07+.10*RND$())*e})`;x.beginPath();x.ellipse(X+p*ca-z*sa,Y+p*sa+z*ca,rand(.10,.42)*k,rand(.08,.28)*k,RND$()*3,0,7);x.fill();}continue;}x.fillStyle=RND$()<.5?'rgba(110,88,60,.5)':'rgba(170,165,150,.55)';")
# 街路樹に、根元の枠（植樹桝）を付けるための印
r("bk(kind,s.x,s.z,rand(0,6),rand(.85,1.2),new THREE.Color(v,v*rand(.95,1.08),v));}","{const it=bk(kind,s.x,s.z,rand(0,6),rand(.85,1.2),new THREE.Color(v,v*rand(.95,1.08),v));it.st=vert?1:2;}}")
# 街の草の株は、実物の大きさに合わせて小さく（VR では 1 m の株が目の前に立って見える）
r("const [x,z]=pos(i);_q.setFromAxisAngle(_v1.set(0,1,0),rand(0,6));_p.set(x,0,z);_s.setScalar(rand(.6,1.4));","const [x,z]=pos(i);_q.setFromAxisAngle(_v1.set(0,1,0),rand(0,6));_p.set(x,0,z);_s.setScalar(rand(.6,1.4)*(QUEST&&GRIDMAP[MAPTYPE]?parks.some(p=>x>p[0]&&x<p[0]+32&&z>p[1]&&z<p[1]+32)?.45:.27:QUEST?.62:1));")
# 玄関のドア：黒い穴に見えないよう、木やアルミの色と、縦長のすりガラスを付ける。生け垣の葉は面の色に合わせて明るく
r("fq(g,3,fd,a0,a1,0,2.15,-.1,null,[.22,.17,.12]);","if(QUEST){const dc=[[.62,.40,.24],[.40,.27,.17],[.26,.31,.33],[.70,.66,.58]][(w*7|0)%4],dk=dc.map(v=>v*.62);fq(g,7,fd,a0,a1,0,2.15,-.1,null,dc);for(const y of [.32,.74,1.16,1.58])fbox(g,7,fd,a0+.05,a1-.05,y,y+.012,-.1,-.094,dk);g.aux=[0,0,0,.92];fq(g,1,fd,a0+.16,a0+.30,.45,1.95,-.09,[0,0,1,0,1,1,0,1]);g.aux=[0,0,0,0];fbox(g,2,fd,a0+.13,a0+.16,.42,1.98,-.1,-.082);fbox(g,2,fd,a0+.30,a0+.33,.42,1.98,-.1,-.082);}else fq(g,3,fd,a0,a1,0,2.15,-.1,null,[.22,.17,.12]);")
r("c=[.28*sh,.42*sh,.2*sh]","hk=QUEST?1.9:1,c=[.28*sh*hk,.42*sh*hk,.2*sh*hk]")
r("col=[.33*v,.46*v,.22*v]","col=QUEST?[.60*v,.86*v,.40*v]:[.33*v,.46*v,.22*v]")
# 隊員の服：袖と同じ迷彩としわ（自作の絵）。装備にも、うすく迷彩のむらを付ける
r("function triplanar(mat,scale,bump){mat.extensions=Object.assign(mat.extensions||{},{derivatives:true});mat.onBeforeCompile=sh=>{\n  if(bump&&HQ){","function triplanar(mat,scale,bump){mat.extensions=Object.assign(mat.extensions||{},{derivatives:true});mat.onBeforeCompile=sh=>{\n  if(bump&&(HQ||QUEST)){")
r("vec4 c=texture2D(map,p.yz)*w.x+texture2D(map,p.xz)*w.y+texture2D(map,p.xy)*w.z;diffuseColor*=mapTexelToLinear(c);}`);};","vec4 c=texture2D(map,p.${QUEST?'zy':'yz'})*w.x+texture2D(map,p.xz)*w.y+texture2D(map,p.xy)*w.z;${QUEST&&bump&&bump.g?'diffuseColor.rgb*=mix(vec3(1.),mapTexelToLinear(c).rgb*vec3(9.3,9.4,18.),.5);':'diffuseColor*=mapTexelToLinear(c);'}}`);};")
r("const t=camo(S_.camo[0],S_.camo[1].map(([c,n,a,b])=>[c,Math.round(n*1.4),a*1.3,b*1.3]));const m=triplanar(mk({map:t,skinning:true}),.95);","const t=QUEST?skTex('fp/x/camo.jpg',true):camo(S_.camo[0],S_.camo[1].map(([c,n,a,b])=>[c,Math.round(n*1.4),a*1.3,b*1.3]));const m=QUEST?triplanar(mk({map:t,skinning:true}),1.05,{tex:()=>skTex('fp/x/cloth.jpg'),s:1.7,k:.0075}):triplanar(mk({map:t,skinning:true}),.95);")
r("gearMat=triplanar(mk({map:wear('#ffffff'),vertexColors:true,skinning:true,roughness:.8,metalness:.12}),2.2);","gearMat=QUEST?triplanar(mk({map:skTex('fp/x/camo.jpg',true),vertexColors:true,skinning:true,roughness:.8,metalness:.12}),1.35,{tex:()=>skTex('fp/x/cloth.jpg'),s:2.6,k:.0035,g:1}):triplanar(mk({map:wear('#ffffff'),vertexColors:true,skinning:true,roughness:.8,metalness:.12}),2.2);")
# ヘルメットから頭がのぞかないように、かくれる所の肌はヘルメットの色にする
r("else if(vK>.5)diffuseColor.rgb=vec3(.42,.22,.14);');","else if(vK>.5)diffuseColor.rgb='+(QUEST?'(vBP.y>1.735||(vBP.z<-.01&&vBP.y>1.62))?vec3(.069,.091,.040):':'')+'vec3(.42,.22,.14);');")
# 遠くの山：かすみに完全には溶けないようにして、山ひだと色が見えるように
r("const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}));m.frustumCulled=false;worldGroup.add(m);","const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}));if(QUEST){m.material.defines=Object.assign({},m.material.defines,{VRFOGK:'.66'});m.material.userData.vrPlain=false;}m.frustumCulled=false;worldGroup.add(m);")
# 針葉樹：中くらいの距離の形を、枝先の葉を少し増やして大きく（すき間だらけに見えないように）
r("per:Math.max(1,Math.round(sp.per*.35)),fill:Math.round(sp.fill*.35),cs:sp.cs*1.55}));","per:Math.max(1,Math.round(sp.per*(QUEST&&sp.cone?.5:.35))),fill:Math.round(sp.fill*.35),cs:sp.cs*(QUEST&&sp.cone?1.95:1.55)}));")
# 森と洞窟の地面の絵：くり返しの境目が線に見えないように、端をなじませる
r("speckle(x,0,0,S,S,2500*k,.14);return tex(c);","speckle(x,0,0,S,S,2500*k,.14);if(QUEST)tileFix(c,x);return tex(c);")
r("speckle(x,0,0,S,S,4000,.18);speckle(x,0,0,S,S,1200,.08,true);\n  return tex(c);","speckle(x,0,0,S,S,4000,.18);speckle(x,0,0,S,S,1200,.08,true);if(QUEST)tileFix(c,x);\n  return tex(c);")
# 洞窟の入口の光：まっ白な板に見えないように、中心から外へ暗くなる絵にする
r("lit?new THREE.MeshBasicMaterial({color:0xd9e4ea,fog:false}):","lit?new THREE.MeshBasicMaterial(QUEST?{map:Q$(()=>{const [c,x]=cv(256,256),q=x.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'#f2f8fb');q.addColorStop(.28,'#cfe0ea');q.addColorStop(.5,'#8ea9b9');q.addColorStop(.72,'#465a68');q.addColorStop(1,'#10171c');x.fillStyle=q;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c);})(),fog:false}:{color:0xd9e4ea,fog:false}):")
r("m.lookAt(p.x,p.y+p.h*.35,p.z);worldGroup.add(m);\n    if(lit){","m.lookAt(p.x,p.y+p.h*.35,p.z);m.userData.vrGlow=lit;worldGroup.add(m);\n    if(lit){")
# 弾の跡
r("function bulletHole(hit,hp,big){if(hit.kind==='slab'){","function bulletHole(hit,hp,big){if(VR.on&&vdHole(hit,hp,big))return;if(hit.kind==='slab'){")
r("function clearDecals(){","function clearDecals(){if(VR.on)vdhClear();")
# がれきの塊ごとの座標（割れた面の描き分け）
r("P_.push(part(chunkGeo(),[x,sy*.5+rand(0,1.1)*cen,z],[sx,sy,sz],","const cg=chunkGeo();if(QUEST){const q=cg.attributes.position.array;for(let u=0;u<q.length;u+=3){const w=(u/3|0)%36;LR.push(q[u]*sx+i*.7,q[u+1]*sy,q[u+2]*sz+i*1.3,w>=12&&w<24?0:1);}}P_.push(part(cg,[x,sy*.5+rand(0,1.1)*cen,z],[sx,sy,sz],")
r("const P_=[],g=new THREE.Color().copy(b.col).lerp(_gray,.6),","const LR=[],P_=[],g=new THREE.Color().copy(b.col).lerp(_gray,.6),")
r("const m=shade(new THREE.Mesh(merge(P_),RUBM),true,true);worldGroup.add(m);b.rubble=m;","const m=shade(new THREE.Mesh(merge(P_),RUBM),true,true);if(LR.length)m.geometry.setAttribute('rl',new THREE.Float32BufferAttribute(LR,4));worldGroup.add(m);b.rubble=m;")
# VR では形の配列を捨てない（まとめた形と共有しているので、作り直すときに要る）
r("if(MOB)lod.traverse(n=>{if(n.isMesh&&n.geometry){const at=n.geometry.attributes;","if(MOB&&!QUEST)lod.traverse(n=>{if(n.isMesh&&n.geometry){const at=n.geometry.attributes;")
# 窓の描き方のために、まとめた形の各部分が、どの壁・どの店の物かを残しておく
r("if(!E)byMat.set(mat,E=[]);E.push({b,g,","if(!E)byMat.set(mat,E=[]);E.push({wm:mats[0],sh:mats[6],b,g,")
r("recs.push([p.b,vo,p.vn]);vo+=p.vn;","recs.push([p.b,vo,p.vn]);if(mat===REALB.mats.glassMat)(recs.wn=recs.wn||[]).push([vo,p.vn,p.wm,p.sh]);vo+=p.vn;")
r("const mm=new THREE.Mesh(mg,mat);mm.castShadow=!lvl;","const mm=new THREE.Mesh(mg,mat);if(recs.wn)mm.userData.wn=recs.wn;mm.castShadow=!lvl;")
# 戦車の機銃：B で席を替え、引き金で撃つ
r("  if(VEH.cur){if(input.fire)vehFire();return;}","  if(VEH.cur){if(VR.on&&VEH.cur.mg)mgTick(dt);else if(input.fire)vehFire();return;}")
r("function gunSound(w){\n","function gunSound(w){\n  if(w.snd==='hmg'){mgSound();return;}\n")
r("VEH.cur=v;G.zoom=false;v.turYaw=P.yaw;","VEH.cur=v;G.zoom=false;v.mg=false;if(!VR.on||!VTanks.has(v))v.turYaw=P.yaw;")
r("toast(`${v.name}に乗車（もう一度押すと降車）`)","toast(VR.on&&VTanks.has(v)?`${VRS.lefty?'Y':'B'} で、主砲と機銃を切り替え`:`${v.name}に乗車（もう一度押すと降車）`)")
# ループ
r("\nfunction frame(now){\n  requestAnimationFrame(frame);\n",vr+"\nfunction frame(now,xf){\n")
r("tuneCap(dt,rawDt);\n  if(G.state==='paused'){REALX.render();return;}","tuneCap(dt,rawDt);\n  const VX=VR.on&&xf;if(VX){vrRead(xf,dt,rawDt);uiTick(dt);vrMessage(dt);if(VR.warm>0&&!NET.on)dt=Math.min(dt,.001);}\n  if(G.state==='paused'){if(VX){vrStill();vrDraw();}else REALX.render();return;}")
r("titleAmbience(dt);updateEnemies(dt,time);","if(VX){P.pos.set(0,600,0);P.vel.set(0,0,0);P.onGround=true;vrAfter(dt);}else{titleAmbience(dt);updateEnemies(dt,time);}")
r("    updateCamera(dt);\n    if(G.state==='playing'||","    if(VX)vrAfter(dt);else updateCamera(dt);\n    if(G.state==='playing'||")
r("  if(!(G.state==='title'&&TVIEW==='brief'&&(TTL.sk=!TTL.sk)))REALX.render();\n","  if(VX)vrDraw();else if(!(G.state==='title'&&TVIEW==='brief'&&(TTL.sk=!TTL.sk)))REALX.render();\n")
r("\nrequestAnimationFrame(frame);\n","\nrenderer.setAnimationLoop((t,xf)=>{const t0=performance.now();try{frame(t,xf);if(VR.on)VR.js+=(performance.now()-t0-VR.js)*.05;}catch(e){if(!frame.err){frame.err=e;console.error(e);}}}); // VR ではヘッドセットの描画に合わせて呼ばれる\n")
# スマホで開いたとき：画面ごと動く・拡大する・文字が選ばれる、を止める。作戦の一覧など、中で送る所はそのまま
r('content="width=device-width,initial-scale=1,viewport-fit=cover"','content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"')
r("\n</style>","""
/* スマホで開いたとき：画面ごと動く・拡大する・文字が選ばれる、を止める。一覧などの中だけは指で送れる */
html{overscroll-behavior:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.overlay,#codexBody,#title .mfoot{overscroll-behavior:contain}
#title .mlist ol,#title .mdetail,#title .msortie,#title .tpanel,#title .mright,#title .mfoot,#codexBody{touch-action:pan-x pan-y}
input,textarea{-webkit-user-select:text;user-select:text}
</style>""")
r("document.addEventListener('gesturestart',e=>e.preventDefault());","""document.addEventListener('gesturestart',e=>e.preventDefault());
// 指でなぞり始めた所が、送れる一覧の中でなければ、画面ごと動かさない（端で弾む・下に引いて読み直す・つまんで拡大する）
{let inList=false;const list=n=>{for(;n&&n.nodeType===1&&n!==document.body;n=n.parentElement){if(/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName))return true;const y=n.scrollHeight>n.clientHeight+1,x=n.scrollWidth>n.clientWidth+1;if(x||y){const s=getComputedStyle(n);if(y&&/auto|scroll/.test(s.overflowY)||x&&/auto|scroll/.test(s.overflowX))return true;}}return false;};
 document.addEventListener('touchstart',e=>{if(e.touches.length===1)inList=list(e.target);},{passive:true,capture:true});
 document.addEventListener('touchmove',e=>{if(e.cancelable&&(e.touches.length>1||!inList))e.preventDefault();},{passive:false,capture:true});
 addEventListener('focusout',()=>setTimeout(()=>{if(scrollX||scrollY)scrollTo(0,0);},80));} // 文字を入れ終えてキーボードが閉じたら、ずれを戻す""")
# 二人プレイ：公開ページでは WebRTC でつなぐ
r("else if(window.claude&&window.claude.use){try{R=await window.claude.use('room');}catch(e){R=null;}}","else if(window.claude&&window.claude.use){try{R=await window.claude.use('room');}catch(e){R=null;}}\n  if(!R&&window.RTCPeerConnection)R=p2pLobby();")
r("""  NET.code=String(1000+(RND$()*9000|0));NET.role='host';
  NET.room=await NET.R.join('coop-'+NET.code).catch(()=>null);
  if(!NET.room){NET.role=null;coopMsg('部屋を作れませんでした。');return;}""","""  NET.role='host';coopMsg('部屋を準備しています…');
  for(let k=0;k<5&&!NET.room;k++){NET.code=String(1000+(Math.random()*9000|0));NET.room=await NET.R.join('coop-'+NET.code).catch(()=>null);if(!P2P.taken)break;}
  if(!NET.room){NET.role=null;coopMsg('部屋を作れませんでした。'+(P2P.err||''));return;}""")
r("""  NET.code=code;NET.role='guest';
  NET.room=await NET.R.join('coop-'+code).catch(()=>null);
  if(!NET.room){NET.role=null;coopMsg('参加できませんでした。');return;}""","""  NET.code=code;NET.role='guest';coopMsg('部屋 '+code+' につないでいます…');
  NET.room=await NET.R.join('coop-'+code).catch(()=>null);
  if(!NET.room){NET.role=null;coopMsg('参加できませんでした。'+(P2P.err||''));return;}""")
r("function renderCoop(){\n  const el=$('coop');if(!el)return;","function renderCoop(){if(VR.on)UI.dirty=true;if(NET.on&&NET.matePeer&&G.state==='playing')return;\n  const el=$('coop');if(!el)return;")
r("p.textContent='開いている部屋が見つかりません。相手の画面に出ている部屋番号を入れて「番号で参加」でも入れます。';","p.textContent=NET.R&&NET.R.p2p?'相手の画面に出ている4桁の番号を入れて、「番号で参加」を押してください。Quest の人は、VRの作戦室の「二人」で部屋を作れます。':'開いている部屋が見つかりません。相手の画面に出ている部屋番号を入れて「番号で参加」でも入れます。';")
r("st.textContent='この画面では通信が使えません。claude.aiで公開されたこのページを、相手にも共有して開いてもらってください（相手もClaudeにログインし、このページに招待されている必要があります）。';","st.textContent='このブラウザでは通信が使えません。';")
# 隊員の手と腰の計算：同じ答えのまま、骨の位置の計算し直しを減らす（元は指 1 節ごとに、手と腕の骨を全部計算し直していた）
r('''function rotWorld(bone,q){bone.getWorldQuaternion(_q2);_q2.premultiply(q);const pq=new THREE.Quaternion();bone.parent.getWorldQuaternion(pq);bone.quaternion.copy(pq.invert().multiply(_q2));bone.updateMatrixWorld(true);}''','''function rotWorld(bone,q){bone.getWorldQuaternion(_q2);_q2.premultiply(q);const pq=new THREE.Quaternion();bone.parent.getWorldQuaternion(pq);bone.quaternion.copy(pq.invert().multiply(_q2));bone.updateMatrixWorld(true);}
// rotWorld と同じ答え。親の位置が最新のときに使い、先の骨は計算し直さない（あとでまとめて）
const _rp=new V3(),_rs=new V3(),_rq=new THREE.Quaternion(),_rq2=new THREE.Quaternion(),_c1=new V3(),_c2=new V3(),_c3=new V3(),_c4=new V3();
function rotLite(bone,q){bone.updateWorldMatrix(false,false);bone.matrixWorld.decompose(_rp,_q2,_rs);_q2.premultiply(q);bone.parent.matrixWorld.decompose(_rp,_rq,_rs);bone.quaternion.copy(_rq.invert().multiply(_q2));bone.updateWorldMatrix(false,false);}''')
r('''function curl(fi,sign,amt){for(const ch of fi){for(let k=0;k<ch.length;k++){const b=ch[k];if(!b)continue;b.parent.updateMatrixWorld(true);b.updateMatrixWorld(true);
  const nx=ch[k+1]||b.children[0];if(!nx)continue;const d=wp(nx).sub(wp(b)).normalize();const h=ch[0].parent;const fd=wp(ch[0]).sub(wp(h));
  const hp=wp(h),f1=wp(fi[1][0]).sub(hp),ac=wp(fi[0][0]).sub(wp(fi[3][0]));const pn=new V3().crossVectors(f1,ac).normalize().multiplyScalar(sign);
  const ax=new V3().crossVectors(d,pn).normalize();rotWorld(b,new THREE.Quaternion().setFromAxisAngle(ax,amt*(k===0?.45:.55)));}}}''','''function curl(fi,sign,amt){const P=(v,o)=>v.setFromMatrixPosition(o.matrixWorld);let h=null;const pn=new V3();for(const ch of fi){const h0=ch[0].parent;if(h0!==h){h=h0;h.updateMatrixWorld(true);P(_c4,h);P(_c1,fi[1][0]).sub(_c4);P(_c2,fi[0][0]).sub(P(_c3,fi[3][0]));pn.crossVectors(_c1,_c2).normalize().multiplyScalar(sign);}
  for(let k=0;k<ch.length;k++){const b=ch[k];if(!b)continue;const nx=ch[k+1]||b.children[0];if(k)b.updateMatrixWorld(true);if(!nx)continue;
  P(_c1,nx).sub(P(_c2,b)).normalize();rotLite(b,_rq2.setFromAxisAngle(_c3.crossVectors(_c1,pn).normalize(),amt*(k===0?.45:.55)));}ch[0].updateMatrixWorld(true);}}''')
r('''    rotWorld(b.pelvis,_yq.setFromAxisAngle(_Y,sk.tw));rotWorld(b.spine_01,_yq.setFromAxisAngle(_Y,-sk.tw*.35));rotWorld(b.spine_02,_yq.setFromAxisAngle(_Y,-sk.tw*.35));rotWorld(b.spine_03,_yq.setFromAxisAngle(_Y,-sk.tw*.3));}''','''    rotLite(b.pelvis,_yq.setFromAxisAngle(_Y,sk.tw));rotLite(b.spine_01,_yq.setFromAxisAngle(_Y,-sk.tw*.35));rotLite(b.spine_02,_yq.setFromAxisAngle(_Y,-sk.tw*.35));rotLite(b.spine_03,_yq.setFromAxisAngle(_Y,-sk.tw*.3));b.pelvis.updateMatrixWorld(true);}''')
# 最後の群れを倒したあとの「MISSION CLEAR」と勝利の曲が、2 回に 1 回出ていなかった（同じ残り時間 G.bannerT を画面の字の側でも減らしていて、そちらが先に 0 にすると、ここへ来なかった）。勝ちの待ち時間 G.breakT（6 秒）で決める
r("if(G.bannerT>0&&G.clearing&&!G.cleared&&G.wave+1>=WAVES.length){G.bannerT-=dt;if(G.bannerT<=0){missionCleared();}}","if(G.clearing&&!G.cleared&&G.wave+1>=WAVES.length&&G.breakT<=4.3)missionCleared();")
exec(open('patch_net.py',encoding='utf-8').read())
exec(open('patch_tum.py',encoding='utf-8').read())
exec(open('patch_fpv.py',encoding='utf-8').read())
exec(open('patch_veh.py',encoding='utf-8').read())
exec(open('patch_act.py',encoding='utf-8').read())
exec(open('patch_far.py',encoding='utf-8').read())
exec(open('patch_town.py',encoding='utf-8').read())
exec(open('patch_sign.py',encoding='utf-8').read())
exec(open('patch_nat.py',encoding='utf-8').read())
exec(open('patch_cave.py',encoding='utf-8').read())
exec(open('patch_house.py',encoding='utf-8').read())
exec(open('patch_ground.py',encoding='utf-8').read())
exec(open('patch_leaf.py',encoding='utf-8').read())
exec(open('patch_port.py',encoding='utf-8').read())
exec(open('patch_bld.py',encoding='utf-8').read())
exec(open('patch_rub.py',encoding='utf-8').read())
exec(open('patch_petal.py',encoding='utf-8').read())
exec(open('patch_wind.py',encoding='utf-8').read())
exec(open('patch_tex.py',encoding='utf-8').read())
exec(open('patch_land.py',encoding='utf-8').read())
exec(open('patch_shrine.py',encoding='utf-8').read())
exec(open('patch_car.py',encoding='utf-8').read())
exec(open('patch_air.py',encoding='utf-8').read())
exec(open('patch_save.py',encoding='utf-8').read()) # 作戦の途中のセーブ
exec(open('patch_sync.py',encoding='utf-8').read()) # 記録をほかの端末へ引き継ぐ
exec(open('patch_stair.py',encoding='utf-8').read()) # 高架道路と歩道橋の階段
exec(open('patch_aim.py',encoding='utf-8').read())
exec(open('patch_toss.py',encoding='utf-8').read())
exec(open('patch_trc.py',encoding='utf-8').read()) # 弾の見え方
exec(open('patch_view.py',encoding='utf-8').read()) # 画面の形とカメラの寄り
exec(open('patch_sight.py',encoding='utf-8').read()) # 車両の照準
exec(open('patch_hit.py',encoding='utf-8').read()) # 機銃と砲の煙
exec(open('patch_mon.py',encoding='utf-8').read()) # 砲手のモニター
exec(open('patch_rut.py',encoding='utf-8').read()) # 車両の走った跡
exec(open('patch_sky.py',encoding='utf-8').read()) # スマホと PC の空の雲
exec(open('patch_grass.py',encoding='utf-8').read()) # スマホと PC の足もとの草
exec(open('patch_fkg.py',encoding='utf-8').read()) # 遠くまで届く影
exec(open('patch_tone.py',encoding='utf-8').read()) # 日かげの明るさ
exec(open('patch_env.py',encoding='utf-8').read()) # 空の映りの計算を軽くする
exec(open('patch_hwy.py',encoding='utf-8').read()) # 高架道路の柱と裏側
exec(open('patch_road.py',encoding='utf-8').read()) # 道の上の印とふた
exec(open('patch_wet.py',encoding='utf-8').read()) # 雨の日の、ぬれた道
exec(open('patch_room.py',encoding='utf-8').read()) # スマホと PC の窓の奥の部屋
exec(open('patch_amb.py',encoding='utf-8').read()) # 地図ごとの環境音
exec(open('patch_sea.py',encoding='utf-8').read()) # 海と川の波
exec(open('patch_cld.py',encoding='utf-8').read()) # 雲の影
exec(open('patch_refl.py',encoding='utf-8').read()) # 窓に映る向かいの街
exec(open('patch_ally.py',encoding='utf-8').read()) # 隊員は、気づいていない敵を撃たない
exec(open('patch_sq.py',encoding='utf-8').read()) # 隊員の撃つ・倒れる・起き上がる動き
exec(open('patch_evo.py',encoding='utf-8').read()) # 敵の声と足音
exec(open('patch_link.py',encoding='utf-8').read()) # 二人プレイのつなぎ方（VPN ごし、止まった所の文）
exec(open('patch_won.py',encoding='utf-8').read()) # 勝ったあとに力尽きても、作戦は成功のまま
exec(open('patch_free.py',encoding='utf-8').read()) # 出撃をくり返しても、前の街と隊員が残らないように
exec(open('patch_nushi.py',encoding='utf-8').read()) # 山の主と作戦 26
exec(open('patch_hito.py',encoding='utf-8').read()) # 人の体、服、装備、顔
exec(open('patch_spl.py',encoding='utf-8').read()) # 敵に当たったときのしぶき
exec(open('patch_dust.py',encoding='utf-8').read()) # 壁・道・土・鉄・木・水に当たった所
exec(open('patch_acid.py',encoding='utf-8').read()) # 敵が飛ばす酸・針・光線・砲弾
exec(open('patch_rkt.py',encoding='utf-8').read()) # ロケットとミサイルの煙と炎
exec(open('patch_flame.py',encoding='utf-8').read()) # 火炎放射と、燃えている敵の炎
exec(open('patch_fire.py',encoding='utf-8').read()) # 火炎系の武器の、大きな炎
exec(open('patch_kami.py',encoding='utf-8').read()) # 噛みつき・体当たり・踏みつけで、乗っている車両の装甲が減る
exec(open('patch_lock.py',encoding='utf-8').read()) # 誘導ミサイルのロックオン
exec(open('patch_atari.py',encoding='utf-8').read()) # 当たり判定を見た目に合わせる
exec(open('patch_full.py',encoding='utf-8').read()) # 画面いっぱい（iPhone のバーを消す、「全画面」のボタン）
exec(open('patch_range.py',encoding='utf-8').read()) # 武器ごとの射程
exec(open('patch_noaim.py',encoding='utf-8').read()) # 自動エイムを全部なくす（弾が当たる広さ、稲妻の銃、車両の印）
exec(open('patch_nav.py',encoding='utf-8').read()) # 誘導ミサイルが、壁をよけて飛ぶ
exec(open('patch_mech.py',encoding='utf-8').read()) # 歩行兵器の手ごたえと大爆発
exec(open('patch_rad.py',encoding='utf-8').read()) # VR のレーダー
exec(open('patch_cw.py',encoding='utf-8').read()) # 地下ステージを、作戦ごとに奥へ進む形に
exec(open('patch_gare.py',encoding='utf-8').read()) # 建物が崩れる音と、瓦礫が落ちる音
exec(open('patch_nerai.py',encoding='utf-8').read()) # ロケット弾が、狙いより上へ飛ばないように
exec(open('patch_kowa.py',encoding='utf-8').read()) # 高架道路、神社、塔などが壊れる
exec(open('patch_sk.py',encoding='utf-8').read()) # 27 番から先の作戦
exec(open('patch_mem.py',encoding='utf-8').read()) # 使い終わった絵と声を返して、iPhone の記憶を減らす
exec(open('patch_kidou.py',encoding='utf-8').read()) # 起動に失敗したときの備え
exec(open('patch_post.py',encoding='utf-8').read()) # 画面の仕上げを軽くする（いつもいちばん後。山の主の直しと同じ計算式を書き直すため）
open('t/index.html','w',encoding='utf-8').write(s)

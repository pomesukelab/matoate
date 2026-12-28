# 銃を目の前に持ってきて狙う（part_aim.js）。patch.py の最後に読み込む
# ---- 手の場所を読んだ直後に、銃を目に寄せる量を決める。構えている間は、手ぶれを強めにならす
r("VR.R.quaternion.slerp(_vq,clamp((VSC.on?.1:.38)+an*(VSC.on?9:22),0,1));}","VR.R.quaternion.slerp(_vq,clamp((VSC.on?.1:.38-.18*ADS.k)+an*(VSC.on?9:22-8*ADS.k),0,1));}adsEyes(vp.views);adsTick(dt);")
r("FXV[0].set(0,-r*.015,k*.030).applyQuaternion(VR.R.quaternion);","FXV[0].set(0,-r*.015,k*.030*(1-.6*ADS.k)).applyQuaternion(VR.R.quaternion);")
r("FPR.gun.position.copy(VR.R.position).add(FXV[0]);FPR.gun.quaternion.copy(VR.R.quaternion);FXQ[1].setFromEuler(FPR.eu||(FPR.eu=new THREE.Euler()));FPR.eu.set(k*.045+r*.16,","FPR.gun.position.copy(VR.R.position).add(FXV[0]).add(ADS.off);FPR.gun.quaternion.copy(VR.R.quaternion);FXQ[1].setFromEuler(FPR.eu||(FPR.eu=new THREE.Euler()));FPR.eu.set(k*.045*(1-.75*ADS.k)+r*.16,")
# ---- 当たる所の白い点は、照準器の印と重なるので、のぞいている間は消す
r("const show=G.state==='playing'&&P.downT<=0&&!VSC.on&&!VRbar.visible","const see=ADS.on&&ADS.s&&ADS.s.see||VSC.on,show=G.state==='playing'&&P.downT<=0&&(!see||G.hitT>0)&&!VRbar.visible") # 当たった瞬間だけは、白い輪で知らせる
r("VRdot.material.color.setHex(G.hitT>0?0xff4b3a:h.kind==='enemy'?0xffc21a:0xffffff);}","VRdot.material.color.setHex(see?0xffffff:G.hitT>0?0xff4b3a:h.kind==='enemy'?0xffc21a:0xffffff);}")
r("VRdot.scale.setScalar(Math.max(.012,VRdot.position.distanceTo(camera.position)*(VEH.cur?.018:.011)));","VRdot.scale.setScalar(Math.max(.012,VRdot.position.distanceTo(camera.position)*(VEH.cur?.018:see?.022:.011)));")
# ---- 弾の散らばりは、スマホで「狙う」を押したときと同じにする
r("const pel=w.pellets||1,zoomK=G.zoom?.12:1;","const pel=w.pellets||1,zoomK=G.zoom||ADS.on?.12:1;")
# ---- 腕を大きく伸ばしたとき：まず肩が 12cm 前へ出て、それでも足りない分は、ひじから上を伸ばす（袖の切れ目が目の前に出ないように）
r("const mx=L+U-.004,mn=.16;if(d>mx){S.multiplyScalar(mx/d);d=mx;}","const mx=L+U-.004,mn=.16,ex=clamp((d-mx-.12)/U,0,.8);if(d>mx){S.multiplyScalar(mx/d);d=mx;}")
r("Math.atan2(u.dot(Y),u.dot(f))-this.h.bend);}","Math.atan2(u.dot(Y),u.dot(f))-this.h.bend);\n  const w=bk[24],c=Math.cos(this.h.bend),s=Math.sin(this.h.bend);w.matrixAutoUpdate=false;w.matrix.compose(w.position,w.quaternion,w.scale);if(ex>0)w.matrix.multiply(FXM[1].set(1,0,0,0,0,1+ex*s*s,-ex*s*c,0,0,-ex*s*c,1+ex*c*c,0,0,0,0,1));w.matrixWorldNeedsUpdate=true;}")
# ---- 照準器のレンズ：狙撃銃のほか、ファルコン、ロケット砲、ミサイルにも出す（狙撃銃より後ろの 3 つは、のぞいたときだけ描く）
r("const w=W.st[W.cur],sr=w&&w.model==='sr'&&!VEH.cur&&P.downT<=0&&(VR.lobby||G.state==='playing');VSC.g.visible=!!sr;VSC.on=false;if(!sr)return false;","const w=W.st[W.cur],s=ADS.s,ms=w&&w.model==='sr',sr=w&&(ms||s&&s.r)&&!VEH.cur&&P.downT<=0&&(VR.lobby||G.state==='playing');VSC.g.visible=!!sr;VSC.on=false;if(!sr)return false;")
r("VSC.on=d<.5&&a>.88&&!VR.lobby;","VSC.on=d<.5&&a>.88&&(ms&&!VR.lobby||ADS.k>.35);")
r("const f=clamp((w.zoomFov||13)*.4,3.5,8);","const f=s&&s.fov||clamp((s&&s.zf||w.zoomFov||13)*.4,3.5,8);")
r("if(ok&&H.scope&&w.model==='sr'){const q=H.scope,k=q.r/.038;if(VSC.g.parent!==FPR.gun)FPR.gun.add(VSC.g);VSC.g.scale.setScalar(k);VSC.g.position.set(0,q.y,-q.z-.046*k+.0006);VSC.g.children[2].visible=false;}else if(VSC.g.parent!==VR.R)","if(ok&&ADS.s&&ADS.s.r)adsLens(ADS.s);else if(VSC.g.parent!==VR.R)")
# ---- 構えたときは、ひじを下げる（袖が下の景色をふさがないように）
r("o=m?.95:.60,dn=m?-.45:-.75,k=m?-.35:-.25;","o=m?.95:.60-.30*ADS.k,dn=m?-.45:-.75-.25*ADS.k,k=m?-.35:-.25+.25*ADS.k;")
r("for(const h of [R,L]){if(!h.g.visible)continue;const x=.185*h.side;","for(const h of [R,L]){if(!h.g.visible)continue;h.pw=.55+(m?0:1.6*ADS.k);const x=.185*h.side;")
r("po.multiplyScalar(.55).add(st);","po.multiplyScalar(this.pw||.55).add(st);")
# ---- 構えている間は、銃のうち、のぞく線より大きく下（30 度くらいから）を消していく。目の下の銃床と、その中の暗い所が見えないように
r("uniform float uExp,uEnv,uDepth,uSh,uEmi;varying vec2 vU;","uniform vec4 uCut;uniform float uExp,uEnv,uDepth,uSh,uEmi;varying vec2 vU;")
r("void main(){if(uDepth<.5){float cd=distance(cameraPosition,vP);if(cd<.075){vec2 gp=mod(gl_FragCoord.xy,4.);float di=mod(gp.x*5.+gp.y*7.+floor(gp.x*.5)*3.,16.)/16.+.03;if(di>(cd-.052)/.023)discard;}}","void main(){if(uDepth<.5){vec3 cv=vP-cameraPosition;float cd=length(cv),fk=(cd-.052)/.023;\n#ifdef PARTS\nfk=min(fk,(dot(cv,uCut.xyz)/cd+uCut.w)*6.);\n#endif\nif(fk<1.){vec2 gp=mod(gl_FragCoord.xy,4.);float di=mod(gp.x*5.+gp.y*7.+floor(gp.x*.5)*3.,16.)/16.+.03;if(di>fk)discard;}}")
r("uDepth:{value:0},uSh:{value:1}};","uDepth:{value:0},uCut:{value:new THREE.Vector4(0,0,0,1)},uSh:{value:1}};")
# ---- 銃に落ちる影のふちを、なめらかにする（目の前に持ってくると、のこぎりの歯のように見えていた）。3×3 の重みつきで混ぜ、斜めの面ほど余裕を大きくする
r("float shad(){vec3 s=vS.xyz/vS.w*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>.999)return 1.;const float e=1./1024.;float z=s.z-.0035;vec2 f=fract(s.xy*1024.-.5),b=(floor(s.xy*1024.-.5)+.5)*e;\n float a0=sh1(b+vec2(0.,0.),z),a1=sh1(b+vec2(e,0.),z),a2=sh1(b+vec2(0.,e),z),a3=sh1(b+vec2(e,e),z);float p=mix(mix(a0,a1,f.x),mix(a2,a3,f.x),f.y);\n float q=sh1(b+vec2(-1.6*e,.6*e),z)+sh1(b+vec2(2.4*e,.8*e),z)+sh1(b+vec2(.4*e,-1.7*e),z)+sh1(b+vec2(.7*e,2.5*e),z);return p*.5+q*.125;}",
"float shad(float k){vec3 s=vS.xyz/vS.w*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>.999)return 1.;const float e=1./1024.;float z=s.z-.0035-.0011*min(8.,sqrt(1.-k*k)/max(k,.1));vec2 p=s.xy*1024.,c=floor(p),f=p-c-.5,o=(c+.5)*e,A=.5*(.5-f)*(.5-f),B=.75-f*f,D=.5*(.5+f)*(.5+f);\n return A.y*(A.x*sh1(o+vec2(-e,-e),z)+B.x*sh1(o+vec2(0.,-e),z)+D.x*sh1(o+vec2(e,-e),z))+B.y*(A.x*sh1(o+vec2(-e,0.),z)+B.x*sh1(o,z)+D.x*sh1(o+vec2(e,0.),z))+D.y*(A.x*sh1(o+vec2(-e,e),z)+B.x*sh1(o+vec2(0.,e),z)+D.x*sh1(o+e,z));}")
r("if(s>.01)s*=shad();}","if(s>.01)s*=shad(min(1.,dot(n,uSunDir)));}")
# ---- 設定と説明
r("const VRS={turn:30,","const VRS={ads:1,turn:30,")
r("['手元の操作説明','help',","['銃を目の前に構えたとき','ads',[['目に合わせる',1],['合わせない',0]]],['手元の操作説明','help',")
r("R.forEach(([n,k,O],q)=>{const y=116+q*66;uT(x,n,44,y+40,28,UC.tx,'left',700,400);O.forEach(([t,v],j)=>uB(x,470+j*184,y,176,56,t,","R.forEach(([n,k,O],q)=>{const y=108+q*60;uT(x,n,44,y+36,27,UC.tx,'left',700,410);O.forEach(([t,v],j)=>uB(x,470+j*184,y,176,52,t,")
# ---- 試験から見えるようにする
r("window.__vr={","window.__vr={ADS,")

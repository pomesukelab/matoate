# 雲の影（part_cld.js）の計算式。gCa＝太陽の傾き（高さ 1 m で影が横に何 m ずれるか。x, z）と、流れた分。gCb＝影になりはじめる値、濃さ（0 なら使わない）
CLD="uniform vec4 gCa;uniform vec2 gCb;float cldW(float x){x=abs(fract(x)*2.-1.);return x*x*(6.-4.*x)-1.;}float cldS(vec3 w){if(gCb.y<=0.)return 0.;vec2 q=(w.xz-gCa.xy*w.y)*.0054+gCa.zw;return gCb.y*smoothstep(gCb.x,gCb.x+.8,cldW(q.x+.22*cldW(q.y*.73))+cldW(q.y*1.07+.22*cldW(q.x*.61+.27)));}"
r("const REALFOGU={gHt:","const GCA={x:0,y:0,z:0,w:0},GCB={x:1,y:0};\nconst REALFOGU={gCa:{value:GCA},gCb:{value:GCB},gHt:")
r("uniform sampler2D gLt,gHt;uniform vec4 gLp,gHp;uniform vec2 gLq;uniform vec3 fogColor;","uniform sampler2D gLt,gHt;uniform vec4 gLp,gHp;uniform vec2 gLq;"+CLD+"uniform vec3 fogColor;")
r(" #ifdef USE_FOG\n if(gHp.w>0.){vec2 fq="," #ifdef USE_FOG\n directLight.color*=1.-cldS(vFogW);\n if(gHp.w>0.){vec2 fq=")
# VR：同じ式を、VR の光の計算（lit_chunk.js）にも入れる
r("varying vec3 vVR;uniform vec3 vrSun;uniform vec4 vrFogA,vrFogB,vrFogC,vrFogN;\n`+C.vr_pars);","varying vec3 vVR;uniform vec3 vrSun;uniform vec4 vrFogA,vrFogB,vrFogC,vrFogN;"+CLD+"\n`+C.vr_pars);")
r("{vrSh=vrShadow(vVR,VRSH,vrD);\n  if(vrSh>0.){","{vrSh=vrShadow(vVR,VRSH,vrD)*(1.-cldS(vVR));\n  if(vrSh>0.){")
r("vrLp:new THREE.Vector4()};","vrLp:new THREE.Vector4(),gCa:GCA,gCb:GCB};")
# 外の景色（山、がけ、地面、街の続き、木）
r("#define F_SC vrSunC\n","#define F_SC (vrSunC*gCs)\n");r("#define F_SC fSunC\n","#define F_SC (fSunC*gCs)\n")
r("vec3 fLin(vec3 c){return c*(c*(c*.305306011","float gCs=1.;vec3 fLin(vec3 c){return c*(c*(c*.305306011")
r("void main(){vec3 n=normalize(vN);float st=floor(vC.a*255.+.5)","void main(){gCs=(1.-cldS(vW))*farSh(vW);vec3 n=normalize(vN);float st=floor(vC.a*255.+.5)")
r("void main(){vec3 c=FTX_(texture2D(map,vU).rgb)*(F_SC*max(fSun.y,0.)*.92","void main(){gCs=(1.-cldS(vW))*farSh(vW);vec3 c=FTX_(texture2D(map,vU).rgb)*(F_SC*max(fSun.y,0.)*.92")
r("void main(){vec3 N=normalize(vN);bool X=abs(N.x)>abs(N.z);","void main(){gCs=1.-cldS(vW);vec3 N=normalize(vN);bool X=abs(N.x)>abs(N.z);",2)

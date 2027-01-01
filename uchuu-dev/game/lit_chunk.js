// ---- VR 用の軽い光の方式（VRLIT）。太陽（影つき）＋空と地面の明るさ（奥まり）＋映り込み＋近くの光を、材質 1 回の描画で計算する
(()=>{const C=THREE.ShaderChunk,W=(k,v)=>{C[k]='#ifdef VRLIT\n'+v+'\n#else\n'+C[k]+'\n#endif\n';};
C.vr_pars=`uniform vec4 vrEx;uniform vec4 vrGr;
vec3 vrOut(vec3 c){
#ifdef VRFLAT
 c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(.0031308,c));
#else
 if(vrEx.w>0.)return sqrt(clamp(c*vrEx.w,0.,1.));
 c=max(c,vec3(0.))*vrEx.rgb;
 c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;
 c=(c*(c+vrGr.z)-.000090537)/(c*(.983729*c+.4329510)+.238081);
 c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
 vec3 a=sqrt(c),b=sqrt(a),d=sqrt(b);c=.662002687*a+.684122060*b-.323583601*d-.0225411470*c;
 c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,vrGr.x);return clamp((c-.5)*vrGr.y+.5,0.,1.);
#endif
}
`;
W('alphatest_fragment','#ifdef ALPHATEST\ndiffuseColor.a=clamp((diffuseColor.a-ALPHATEST)/max(fwidth(diffuseColor.a),.0001)+.5,0.,1.);if(diffuseColor.a<.03)discard;\n#endif');W('tonemapping_fragment','');W('encodings_fragment','');
W('fog_pars_vertex','varying vec3 vVR;');
W('fog_vertex',' vVR=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);');
W('fog_pars_fragment',`varying vec3 vVR;uniform vec3 vrSun;uniform vec4 vrFogA,vrFogB,vrFogC,vrFogN;
`+C.vr_pars);
W('fog_fragment',`
#ifdef USE_FOG
 {vec3 q=vVR-cameraPosition;float D=length(q);vec3 r=q/max(D,1e-3);float B=vrFogA.y,Y=clamp(q.y*B,-30.,30.),K=abs(Y)>1e-3?(1.-exp(-Y))/Y:1.;
  float L=smoothstep(vrFogN.x,vrFogN.y,D),F=1.-(1.-L*vrFogB.w)*exp(-vrFogA.x*vrFogA.z*K*max(D-vrFogA.w,0.)),s=max(dot(r,vrSun),0.);s*=s;s*=s*s;
  
#ifdef VRFOGK
  F*=VRFOGK;
#endif
  gl_FragColor.rgb=mix(gl_FragColor.rgb,vrFogB.rgb+vrFogC.rgb*s,F);}
#endif
 gl_FragColor.rgb=vrOut(gl_FragColor.rgb);`);
W('bsdfs','');W('lights_physical_pars_fragment','');W('lights_fragment_maps','');W('lights_fragment_end','');W('aomap_fragment','');W('shadowmap_pars_fragment','');
W('lights_pars_begin',`uniform vec3 vrSunC,vrSkyC,vrGndC,vrBn;uniform mat4 vrShM,vrDhM;uniform vec4 vrShK,vrAOk;uniform vec2 vrAOo;uniform vec4 vrPL[4];uniform vec3 vrPC[4];uniform int vrPN;uniform vec4 vrSpP,vrSpD;uniform vec3 vrSpC;uniform vec4 vrLp;uniform float envMapIntensity;float vrLm=0.;
uniform highp sampler2DShadow vrTS,vrTD;uniform sampler2D vrTA;uniform samplerCube vrTE;
float vrTent(highp sampler2DShadow t,vec3 c,float n){vec2 u=c.xy*n,b=floor(u+.5),s=u+.5-b;b=(b-.5)/n;float e=1./n;
 vec2 w0=3.-2.*s,w1=1.+2.*s,o0=(2.-s)/w0-1.,o1=s/w1+1.;
 return (w0.x*w0.y*texture(t,vec3(b+o0*e,c.z))+w1.x*w0.y*texture(t,vec3(b+vec2(o1.x,o0.y)*e,c.z))+w0.x*w1.y*texture(t,vec3(b+vec2(o0.x,o1.y)*e,c.z))+w1.x*w1.y*texture(t,vec3(b+o1*e,c.z)))*.0625;}
float vrShadow(vec3 P,vec3 N,float D){vec3 c=(vrShM*vec4(P+N*vrShK.y,1.)).xyz;float s=1.;vec2 e=abs(c.xy-.5);
 if(max(e.x,e.y)<.4995&&c.z<1.)s=D<34.?vrTent(vrTS,c,vrShK.x):texture(vrTS,c);
 if(s>0.&&D<vrShK.w+20.){vec3 d=(vrDhM*vec4(P+N*.05,1.)).xyz;e=abs(d.xy-.5);float m=max(e.x,e.y);if(m<.495)s=min(s,mix(D<9.?vrTent(vrTD,d,vrShK.z):texture(vrTD,d),1.,smoothstep(.40,.495,m)));}
 return s;}
float vrAO(vec3 P,vec3 N){vec3 h=texture2D(vrTA,(P.xz+N.xz*vrAOk.w)*vrAOk.x+vrAOo).rgb;vrLm=h.b*h.b*1.4;h.xy*=vrAOk.y;return 1.-vrAOk.z*(.5*clamp((h.x-P.y)/9.,0.,1.)+.5*clamp((h.y-P.y)/30.,0.,1.));}
vec3 vrEnv(vec3 R,float r){vec3 e=textureLod(vrTE,R,r*(1.7-.7*r)*6.).rgb;return e*e*8.;}
`);
W('lights_physical_fragment','');
W('lights_fragment_begin',`
#ifndef VRSN
#define VRSN vrN
#endif
#ifndef VRSX
#define VRSX 1.
#endif
#ifndef VRSH
#define VRSH VRSN
#endif
#ifdef VRDET
 {float dk=1.-smoothstep(VRDETR*.45,VRDETR,length(cameraPosition-vVR));if(dk>0.)vrDetail(vVR,dk,diffuseColor.rgb,normal,roughnessFactor);}
#endif
 vec3 vrN=normalize((vec4(normal,0.)*viewMatrix).xyz),vrV=cameraPosition-vVR;float vrD=length(vrV);vrV/=vrD;
 float vrR=clamp(roughnessFactor,.07,1.),vrNV=clamp(dot(vrN,vrV),0.,1.),vrNL=dot(vrN,vrSun),vrO=vrAO(vVR,VRSN);
 vec3 vrAl=diffuseColor.rgb*(1.-metalnessFactor),vrF=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);
 vec3 vrC=vrAl*(mix(vrGndC,vrSkyC,vrN.y*.5+.5)*vrO+vrBn*(1.-vrO)),vrS=vec3(0.);float vrSh=0.;
 if(vrNL>0.&&vrSunC.g>.001){vrSh=vrShadow(vVR,VRSH,vrD);
  if(vrSh>0.){vec3 E=vrSunC*(vrNL*vrSh*VRSX),H=normalize(vrV+vrSun);float nh=clamp(dot(vrN,H),0.,1.),lh=clamp(dot(vrSun,H),0.,1.),a=vrR*vrR,a2=a*a,d=nh*nh*(a2-1.)+1.;vrC+=vrAl*E;vrS+=vrF*E*min(a2/(max(.1,lh*lh)*(vrR*4.+2.)*d*d),30.);}}
#ifdef VRLF
 // 葉：日の当たらない側にも、葉を通りぬけた光が少しとどく
 vrC+=vrAl*vrSunC*(VRLF*(1.-max(vrNL,0.))*vrO);
#endif
 {vec4 r=vrR*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);vec2 ab=vec2(-1.04,1.04)*(min(r.x*r.x,exp2(-9.28*vrNV))*r.x+r.y)+r.zw;
#ifdef VRWTR
 // 海と川：町の中で撮った映りの絵ではなく、空の色を映す（地平線はかすみの色、上は空の色）
 vec3 vrWr=reflect(-vrV,vrN);
#ifdef VRRIV
 // 渓谷の川：出撃の場所で撮った映りの絵（がけ、木、空）を、318m 四方のがけの箱に貼ったつもりで、場所のずれを直して映す
 {vec2 e=mix(vec2(1e-4),vrWr.xz,step(1e-4,abs(vrWr.xz)));e=(sign(e)*318.-vVR.xz)/e;vrWr.y=max(abs(vrWr.y),.012);vrWr=vVR+vrWr*min(e.x,e.y)-vec3(0.,3.,0.);}
 vrS+=vrEnv(vrWr,.07)*(vrF*ab.x+ab.y)*envMapIntensity;
#else
 vrS+=mix(vrFogB.rgb*.9,vrSkyC*.42,sqrt(clamp(vrWr.y,0.,1.)))*(vrF*ab.x+ab.y)*envMapIntensity;
#endif
#elif !defined( VRWET ) // ぬれた道は、part_wet.js があとで映りを足す
 vrS+=vrEnv(reflect(-vrV,vrN),vrR)*(vrF*ab.x+ab.y)*(envMapIntensity*mix(vrO,1.,.25));
#endif
 }
 for(int i=0;i<4;i++){if(i>=vrPN)break;
#ifdef VRCAVE
 if(fract(vrPL[i].w)>.3)continue; // 地底：先に計算した光と重なる
#endif
 vec3 l=vrPL[i].xyz-vVR;float d=length(l),k=max(0.,1.-d/vrPL[i].w);k*=k*max(0.,dot(vrN,l)/max(d,.05)*.85+.15);vrC+=vrAl*vrPC[i]*k;}
 if(vrLp.w>0.)vrC+=vrAl*vrLp.rgb*(vrLm*clamp(vrN.y*.5+.55,0.,1.)*clamp((vrLp.w-vVR.y)*.45,0.,1.));
 if(vrSpD.w>0.){vec3 l=vrSpP.xyz-vVR;float d=length(l);l/=d;float k=max(0.,1.-d/vrSpP.w);k*=k*(1.-vrGr.w*max(0.,1.-d*.0235))*smoothstep(vrSpD.w,mix(vrSpD.w,1.,.45),dot(-l,vrSpD.xyz));if(k>0.){vec3 E=vrSpC*(k*max(0.,dot(vrN,l)));float nh=clamp(dot(vrN,normalize(l+vrV)),0.,1.),a=vrR*vrR,a2=a*a,q=nh*nh*(a2-1.)+1.;vrC+=vrAl*E;vrS+=vrF*E*min(a2/((vrR*4.+2.)*q*q*.25),12.);}}
#ifdef CLEARCOAT
 if(clearcoat>0.){float F=(.04+.96*pow(1.-vrNV,5.))*clearcoat,cr=clamp(clearcoatRoughness,.07,1.),a=cr*cr,a2=a*a;vec3 H=normalize(vrV+vrSun);float nh=clamp(dot(vrN,H),0.,1.),d=nh*nh*(a2-1.)+1.;vrC*=1.-F;vrS=vrS*(1.-F)+vrEnv(reflect(-vrV,vrN),cr)*F*vrO+vrSunC*(clearcoat*.04*max(vrNL,0.)*vrSh*min(a2/((cr*4.+2.)*d*d*.35),40.));}
#endif
 reflectedLight.directDiffuse=vrC;reflectedLight.directSpecular=vrS;`);
{const L=THREE.ShaderLib.points;L.vertexShader=L.vertexShader.replace(/}\s*$/,'\n#ifdef VRLIT\n gl_PointSize=min(gl_PointSize,96.);\n#endif\n}');} // 顔のすぐ前の粒が視界をおおわないように
C.common=C.common.replace('vec3 srgbL(vec3 c){','vec3 srgbL(vec3 c){\n#ifdef VRLIT\nreturn c*(c*(c*.305306011+.682171111)+.012522878);\n#endif\n');
})();

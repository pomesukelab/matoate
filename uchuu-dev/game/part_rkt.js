// ================= ロケットとミサイルの煙と炎 =================
// 前は、1 コマごとに丸い煙を 1 つずつ置いていた。飛ぶ途中では数珠のように並び、撃った人の前では重なって、的をかくしていた
// 飛んだ道すじを 2〜5m ずつに区切り、1 区切りを板 1 枚の「煙の筒」で描く。となりの筒とは、端をなめらかに重ねる。筒は、時間とともに太く、薄くなり、ゆれながら風で流れる
// 筒を端からのぞく向き（撃った人から見た向き）では薄くして（RK_E）、的をかくさない。噴き出す炎と、砲弾の光の尾も同じ板の集まりで描く。描画は全部で 1 回
const RKN=MOB?190:320,RKT={m:null,a:null,b:null,e:null,i:0,w:3,on:[],x:[]};
// iA：始まりの場所と時刻、iB：終わりの場所と時刻、iC：太さ m（はじめ、広がる分）・消えるまでの秒・濃さ、iD：乱数・日なたか・炎（0 なし、1 噴射、2 砲弾の光の尾）・大きさ
const RK_VS=`attribute vec4 iA,iB,iC,iD;attribute float aK;uniform float uT,uM;uniform vec4 uLp,uLd;uniform vec3 uLc;varying vec4 vP,vR,vQ;varying vec3 vS,vU,vH;varying vec2 vF;
#include <fog_pars_vertex>
${FAR_LIT}
#ifdef VRLIT
#define RK_E .85
#define RK_N smoothstep(.6,2.2,n)
#else
#define RK_E .30
#define RK_N smoothstep(1.4,5.,n)
#endif
float rr(float t){return iC.x+iC.y*(1.-exp(-t*1.7));}
vec3 dr(vec3 p,float t){float s=iC.y*.75*(1.-exp(-t*1.3));return p+vec3(sin(p.z*.83+p.y*1.31),sin(p.x*.71+p.z*.77)*.6,sin(p.x*.89-p.y*1.13))*s+vec3(.45,.22,.20)*t;}
void main(){vec4 mvPosition=vec4(0.,0.,1.,1.),cp=vec4(2.,2.,2.,1.);vP=vR=vQ=vec4(0.);vH=vec3(0.);vF=vec2(1.,0.);vS=mat3(viewMatrix)*fSun;vU=viewMatrix[1].xyz;vec2 q=position.xy;float ta=uT-iA.w,tb=max(uT-iB.w,0.),px=uM/projectionMatrix[1][1];
 if(iC.z>0.&&tb<iC.z&&(aK<.5?iC.w>0.:iD.z>.5)){vec3 a,b,d=normalize(iB.xyz-iA.xyz+vec3(1e-5));float ra,rb,k=iD.w;
  if(aK<.5){a=dr(iA.xyz,ta);b=dr(iB.xyz,tb);ra=rr(ta);rb=rr(tb);}else{bool s=iD.z>1.5;b=iB.xyz-d*(s?0.:.42*k);a=b-d*(s?2.6:1.5+.35*fract(uT*31.7+iD.x))*k;ra=rb=(s?.085:.17)*k;}
  a=(viewMatrix*vec4(a,1.)).xyz;b=(viewMatrix*vec4(b,1.)).xyz;const float N=-.35;
  if(a.z<N||b.z<N){if(a.z>N)a=mix(b,a,(N-b.z)/(a.z-b.z));if(b.z>N)b=mix(a,b,(N-a.z)/(b.z-a.z));
   vec2 A=a.xy/-a.z,B=b.xy/-b.z,e=B-A;float L=length(e),Ra=ra/-a.z,Rb=rb/-b.z,Wa=clamp(Ra,px*.7,.45),Wb=clamp(Rb,px*.7,.45),x=q.x>0.?L+Wb:-Wa,D=q.x>0.?-b.z:-a.z,W=q.x>0.?Wb:Wa;e=L>1e-5?e/L:vec2(1.,0.);
   vec2 p=A+e*x+vec2(-e.y,e.x)*(q.y*W*1.05);mvPosition=vec4(p*D,-D,1.);cp=projectionMatrix*mvPosition;cp=vec4(cp.xyz/cp.w,1.);vF=e;
   float n=min(-a.z,-b.z),al=(q.x>0.?min(1.,Rb/Wb):min(1.,Ra/Wa));
   if(aK<.5){float u=(q.x>0.?tb:ta)/iC.z;al*=iC.w*mix(RK_E,1.,smoothstep(0.,1.3,L/min(Wa,Wb)))*RK_N*(1.-smoothstep(.25,1.,u));float g=q.x>0.?tb:ta;vQ=vec4(al*mix(.4,1.,smoothstep(0.,.03,g)),iD.y,exp(-g*13.),clamp(u,0.,1.));}
   else vQ=vec4(al*smoothstep(.5,1.6,n),iD.y,0.,iD.z);
   vP=vec4(x,q.y*W*1.05,L,aK);vR=vec4(Wa,Wb,iD.x,uT);
   vec3 h=(aK<.5?iA.xyz:iB.xyz)-uLp.xyz;float hl=length(h);if(uLd.w>0.)vH=uLc*smoothstep(uLd.w-.10,uLd.w+.06,dot(h/max(hl,.01),uLd.xyz))*clamp(1.-hl/uLp.w,0.,1.);}}
 gl_Position=cp;
#include <fog_vertex>
}`,RK_FS=`${FAR_LIT}uniform sampler2D uN;varying vec4 vP,vR,vQ;varying vec3 vS,vU,vH;varying vec2 vF;
#include <fog_pars_fragment>
void main(){float x=vP.x,l=vP.z,t=clamp(x/max(l,1e-5),0.,1.),R=mix(vR.x,vR.y,t),y=vP.y/R,al=vQ.x,ad=1.;vec3 c;
 if(vP.w<.5){float ea=vR.x*.9,eb=vR.y*.9;al*=smoothstep(-ea,ea,x)*(1.-smoothstep(l-eb,l+eb,x));
  vec2 g=vec2(x/R,y)*.19+vR.z*vec2(7.31,3.17);vec4 a=texture2D(uN,g+vec2(0.,vQ.w*.16)),b=texture2D(uN,g*2.6+(a.yz-.5)*.35-vec2(vQ.w*.5,0.));float n=a.x*.62+b.x*.38,er=mix(.02,.42,vQ.w),d=smoothstep(er,er+.62,(1.-y*y)*.86+(n-.5)*1.5);al=min(al*d,.96);if(al<.008)discard;
  vec2 s=-(a.yz-.5)*1.5-(b.yz-.5)*1.1+vec2(0.,y*.75);vec3 N=normalize(vec3(vF*s.x+vec2(-vF.y,vF.x)*s.y,.75));float nl=dot(N,vS),up=dot(N,vU)*.5+.5;
  c=vec3(.62,.61,.60)*(mix(F_GD,F_SK,up)*(1.02+.45*up)+F_SC*vQ.y*max(0.,nl*.62+.38)*(1.-.22*d)+vH*(.07+.17*N.z))+vec3(1.,.36,.08)*vQ.z*(.35+.5*d);
 }else{float u=1.-t,w=vQ.w>1.5?pow(t,.6):(.30+.85*smoothstep(0.,.22,u))*pow(max(0.,1.-u),.65),v=y/max(w,.04);al*=exp(-v*v*2.6)*(vQ.w>1.5?t*t:(1.-u*u)*(.86+.14*sin(u*26.-vR.w*90.+vR.z*40.)))*smoothstep(-vR.x,0.,x)*(1.-smoothstep(l,l+vR.y,x));if(al<.01)discard;
  c=vQ.w>1.5?mix(vec3(1.,.24,.05),vec3(1.,.72,.42),al*al)*1.5:mix(vec3(1.,.27,.045),vec3(1.,.80,.50),al*al*al)*(1.+.9*al);ad=.4;}
 gl_FragColor=vec4(c,1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*al,al*ad);
}`;
// くり返しつなげられる雲のもよう（r：濃さ、g・b：かたむき）
function rkNoise(){const N=128,H=new Float32Array(N*N),d=new Uint8Array(N*N*4);let am=1,su=0;for(let f=4;f<=64;f*=2){const G=new Float32Array(f*f);for(let i=0;i<G.length;i++)G[i]=sbR();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x*f/N,v=y*f/N,i=u|0,j=v|0,a=u-i,b=v-j,p=a*a*(3-2*a),q=b*b*(3-2*b),I=(i+1)%f,J=(j+1)%f;H[y*N+x]+=am*((G[j*f+i]*(1-p)+G[j*f+I]*p)*(1-q)+(G[J*f+i]*(1-p)+G[J*f+I]*p)*q);}su+=am;am*=.55;}
  for(let i=0;i<N*N;i++)H[i]=clamp((H[i]/su-.5)*1.7+.5,0,1);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4,h=(a,b)=>H[((b+N)%N)*N+(a+N)%N];d[o]=h(x,y)*255;d[o+1]=clamp(.5+(h(x+1,y)-h(x-1,y))*3,0,1)*255;d[o+2]=clamp(.5+(h(x,y+1)-h(x,y-1))*3,0,1)*255;d[o+3]=255;}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
function rkInit(){const g=new THREE.InstancedBufferGeometry(),b=RKT.b=new THREE.InstancedInterleavedBuffer(RKT.a=new Float32Array(RKN*16),16,1),U=SB.m.material.uniforms;b.setUsage(THREE.DynamicDrawUsage);RKT.e=new Float32Array(RKN);RKT.o=new Array(RKN).fill(null);
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('aK',new THREE.Float32BufferAttribute([0,0,0,0,1,1,1,1],1));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);['iA','iB','iC','iD'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=0;g.userData.keep=true;
  const m=RKT.m=new THREE.Mesh(g,farMat(RK_VS,RK_FS,{u:{uT:U.uT,uM:U.uM,uLp:U.uLp,uLd:U.uLd,uLc:U.uLc,uN:{value:rkNoise()}},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;m.matrixAutoUpdate=false;m.name='rocket';scene.add(m);}
function rkClear(){if(RKT.e)RKT.e.fill(0);RKT.w=3;RKT.on.length=RKT.x.length=0;}
// 飛んでいる物 r（pos と vel を持つ）の、このコマの分をのばす。k：大きさ、T1：煙が消えるまでの秒、al：煙の濃さ（0 で煙なし）、fl：炎の種類
function rkPut(r,k,T1,al,fl,n){const R=RKT,A=R.a,T=SB.T,p=r.pos,v=r.vel;let s=r.sg,o;
  if(VR.on){T1*=.8;al*=1.3;} // VR は、煙のすぐ後ろに目があるので、細く、濃く、短くする
  if(s===undefined||R.o[s]!==r||r.sf){const q=s!==undefined&&r.sf;s=r.sg=R.i;R.i=(R.i+1)%RKN;R.o[s]=r;o=s*16;if(q){A[o]=r.sx;A[o+1]=r.sy;A[o+2]=r.sz;A[o+3]=r.st;}else{A[o]=p.x-v.x*.016;A[o+1]=p.y-v.y*.016;A[o+2]=p.z-v.z*.016;A[o+3]=T-.016;}
    const V=VR.on;A[o+8]=(V?.07:.10)*k;A[o+9]=(V?.25:.50)*k;A[o+10]=T1;A[o+11]=al;A[o+12]=sbR();A[o+13]=sbSun(p.x,p.y,p.z);A[o+15]=k;r.sf=0;}
  o=s*16;A[o+4]=p.x;A[o+5]=p.y;A[o+6]=p.z;A[o+7]=T;A[o+14]=fl;R.on.push(s);R.e[s]=T+T1;const L=Math.hypot(p.x-A[o],p.y-A[o+1],p.z-A[o+2]);if(L>=Math.max(2.3,r.spd*.03)*Math.max(1,n/4)){r.sf=1;r.sx=p.x;r.sy=p.y;r.sz=p.z;r.st=T;}}
// 毎コマ（part_spl.js の sbDraw の終わりから）。はじめに 1 回、見えない形で描いて、計算式を先に作る
function rkDraw(){if(!RKT.m)rkInit();const R=RKT,A=R.a,m=R.m,T=SB.T;let up=0;
  if(T!==R.t){R.t=T;up=R.on.length;for(const s of R.on)A[s*16+14]=0;R.on.length=0;let c=0;for(const r of rockets)if(!r.throw)c++;for(const r of rockets){if(r.throw)continue;const k=r.mesh.scale.x*(r.path?1.15:r.R&&r.R<4&&r.smoke!==false?.8:1);rkPut(r,k,1.75*clamp(80/(r.spd||80),.5,1.25)*(c>3?.7:1),r.smoke===false?0:c>3?.5:.62,r.smoke===false?2:1,c);up=1;}
    for(const q of R.x){rkPut(q[0],q[1],q[2],q[3],1,1);up=1;}R.x.length=0;}
  let n=0;for(let i=0;i<RKN;i++)if(R.e[i]>T)n=i+1;const q=n;if(!n&&(R.w>0||VR.warm>0)){if(R.w>0)R.w--;n=1;A.fill(0,0,16);up=1;}m.visible=n>0;m.geometry.instanceCount=n;if(up)R.b.needsUpdate=true;return q;}

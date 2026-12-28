// ================= 敵が飛ばす物：酸、ハチの針、ドローンの光線、ロボットの砲弾 =================
// 前は、どれも平らな色の丸い玉だった。酸は、ゆれながら糸を引いて飛ぶ液のかたまりにする。落ちた所では、しぶきが上がって、しみが残る
// 1 つを板 1 枚で描き、形（頭、糸、ちぎれたしずく）は画素の計算で作る。描画は全部で 1 回。当たりの大きさ、速さ、威力は変えない
const ACM={m:null,a:null,b:null,w:3,t:-1,x:0,z:0};
// f：酸の色（飛び散るしぶき）、s：しみの色、d：はねた霧（part_dust.js の「水」と同じ形）
const ACC={f:[.36,.47,.035],c:[.36,.47,.035]},ACS={f:[.52,.70,.03],c:[0,0,0]},ACD={k:4,d:[.40,.50,.07],c:[.42,.55,.05],a:.6,z:1,t:.6};
// iP：場所と半径 m、iV：進む向きと種類（0 酸、1 針、2 光線、3 砲弾）、iC：乱数・日なたか・飛んだ秒・長さ m
const AC_VS=`attribute vec4 iP,iV,iC;uniform float uM;uniform vec4 uLp,uLd;uniform vec3 uLc;varying vec4 vP,vQ;varying vec3 vS,vU,vH;varying vec2 vF;
#include <fog_pars_vertex>
${FAR_LIT}
void main(){vec4 mvPosition=vec4(0.,0.,1.,1.);vP=vQ=vec4(0.);vH=vec3(0.);vF=vec2(1.,0.);vS=mat3(viewMatrix)*fSun;vU=viewMatrix[1].xyz;vec3 h=(viewMatrix*vec4(iP.xyz,1.)).xyz,o=(viewMatrix*vec4(iP.xyz-iV.xyz*iC.w,1.)).xyz;
 if(iP.w>0.&&h.z<-.3){if(o.z>-.3)o=mix(h,o,(h.z+.3)/(h.z-o.z));vec2 q=position.xy,f=h.xy-o.xy;float L=length(f),k=iV.w,m=k<.5?2.1:k<1.5?1.6:k<2.5?3.2:2.6,W=max(iP.w,-uM/projectionMatrix[1][1]*h.z*(k<.5?1.:.9));f=L>1e-3?f/L:vec2(1.,0.);
  vec3 c=q.x>0.?h:o;c.xy+=(f*q.x+vec2(-f.y,f.x)*q.y)*W*m;mvPosition.xyz=c;vP=vec4(q.x>0.?m:-L/W-m,q.y*m,L/W,k);vQ=vec4(iC.xyz,smoothstep(.4,1.6,-h.z)*mix(1.,iP.w/W,.5));vF=f;
  vec3 hd=iP.xyz-uLp.xyz;float hl=length(hd);if(uLd.w>0.)vH=uLc*smoothstep(uLd.w-.10,uLd.w+.06,dot(hd/max(hl,.01),uLd.xyz))*clamp(1.-hl/uLp.w,0.,1.);}
 gl_Position=mvPosition.z<0.?projectionMatrix*mvPosition:vec4(2.,2.,2.,1.);
#include <fog_vertex>
}`,AC_FS=`${FAR_LIT}varying vec4 vP,vQ;varying vec3 vS,vU,vH;varying vec2 vF;
#include <fog_pars_fragment>
vec3 sm(vec3 a,vec3 b,float k){float h=clamp(.5+.5*(b.x-a.x)/k,0.,1.);return vec3(mix(b.x,a.x,h)-k*h*(1.-h),mix(b.yz,a.yz,h));}
vec3 ci(vec2 p,float r){float l=length(p);return vec3(l-r,p/max(l,1e-3));}
void main(){vec2 p=vP.xy;float L=max(vP.z,.01),sd=floor(vQ.x*1000.+.5),s=sd*.0062832,t=vQ.z,al=vQ.w,ad=1.,x=clamp(-p.x/L,0.,1.);vec3 c;
 if(vP.w<.5){ // 酸：ゆれる頭、うしろのふくらみ、細くなる糸、ちぎれたしずくを、なめらかにつなぐ
  float a=atan(p.y,p.x+1e-4),n=min(1.,.25+t*1.6);vec3 D=ci(p,.80*(1.+.12*sin(2.*a+s+t*13.)+.075*sin(3.*a-s*3.-t*19.)));
  D=sm(D,ci(p-vec2(-min(L,1.7)*.5,.26*sin(t*9.+s*5.)),.50),.42);
  float w=.40*pow(1.-x,1.3)*(.62+.38*sin(x*(7.+L)+t*21.+s*2.)),y=p.y-.16*sin(x*5.+t*8.+s)*x;vec2 tv=vec2(max(p.x+.55,0.)+min(p.x+L,0.),y);float tl=length(tv);D=sm(D,vec3(tl-w,tv/max(tl,1e-3)),.36);
  for(int i=0;i<4;i++){float k=float(i);vec3 h=fract(sin((k+1.)*vec3(12.98,39.35,73.16)+sd*.317)*43758.5);float g=h.x*6.2832+t*2.;vec2 o=vec2(-L*(.2+.95*h.y),0.)+vec2(cos(g),sin(g))*(.55+.75*h.z)*n;D=sm(D,ci(p-o,.09+.17*h.y*h.y),.22);}
  float d=D.x,e0=max(length(vec2(dFdx(p.y),dFdy(p.y))),.02);al*=clamp(.5-d/e0,0.,1.);if(al<.01)discard;
  float e=clamp(-d/.62,0.,1.),z=sqrt(e*(2.-e)),sf=clamp(.9/e0-.4,0.,1.);vec2 q=vF*D.y+vec2(-vF.y,vF.x)*D.z;q+=.22*vec2(sin(p.x*4.3+t*12.+s),cos(p.y*5.1-t*10.+s*2.))*z;vec3 N=normalize(vec3(q*(1.-e*.85)*sf,max(z,1.-sf))),su=F_SC*vQ.y;
  float th=mix(.55,z,sf),nl=dot(N,vS),tr=clamp(.5-.5*dot(N.xy,vS.xy)/max(length(vS.xy),.2),0.,1.);vec3 b=mix(vec3(.58,.68,.07),vec3(.20,.31,.010),th);
  c=b*(mix(F_GD,F_SK,dot(N,vU)*.5+.5)+su*(clamp(nl*.6+.3,0.,1.)*.7+mix(.4,1.1*tr*tr,sf)*(1.-.35*th))+vH*(.05+.11*N.z)+.34*clamp(F_SK.g*1.2+.3,.42,1.));
  c=mix(c,F_SK*.9,(.02+.30*pow(1.-N.z,4.))*sf)+(su*pow(max(dot(N,normalize(vS+vec3(0.,0.,1.))),0.),70.)*.7+vH*pow(N.z,30.)*.03+F_SK*pow(max(dot(N,normalize(vU+vec3(0.,0.,.9))),0.),24.)*.45)*sf;al*=mix(.97,.84,(1.-th)*sf);
 }else if(vP.w<1.5){ // 針：先がとがった、こはく色の針
  float u=clamp((p.x+L)/(L+.6),0.,1.),w=.80*pow(1.-u,.8)*smoothstep(0.,.10,u)+.10,d=max(abs(p.y)-w,max(p.x-.6,-p.x-L)),e=max(length(vec2(dFdx(p.y),dFdy(p.y))),.02);al*=clamp(.5-d/e,0.,1.);if(al<.01)discard;float n=clamp(p.y/w,-1.,1.);vec3 N=normalize(vec3(vec2(-vF.y,vF.x)*n,sqrt(max(.05,1.-n*n))));
  c=mix(vec3(.10,.045,.014),vec3(.80,.55,.20),smoothstep(.1,.95,u))*(mix(F_GD,F_SK,dot(N,vU)*.5+.5)+F_SC*vQ.y*clamp(dot(N,vS)*.6+.4,0.,1.)+vH*.12+.45*clamp(F_SK.g*1.2+.3,.45,1.))+(F_SK*.5+F_SC*vQ.y+vH*.05)*pow(max(dot(N,normalize(vS+vec3(0.,0.,1.))),0.),40.)*.7;
 }else if(vP.w<2.5){ // 光線：白く熱い芯と、うすい赤
  float d=length(vec2(max(max(p.x,-p.x-L),0.),p.y)),k=exp(-d*d*3.2),g=exp(-d*1.5)*.30*smoothstep(3.2,1.2,d);al*=min(1.,k+g);if(al<.01)discard;c=mix(vec3(1.,.035,.015),vec3(1.,.36,.22),k*k*k)*(1.1+.9*k);ad=.85;
 }else{ // 砲弾：黒い弾体と、うしろの炎
  float ax=clamp((p.x+.85)/1.75,0.,1.),bw=.33*sqrt(max(0.,1.-pow(ax,3.2)))*smoothstep(-.12,.22,ax),fn=.40*step(p.x,-.55)*step(-1.02,p.x),e=max(length(vec2(dFdx(p.y),dFdy(p.y))),.02),d=max(abs(p.y)-max(bw,fn*clamp((-.45-p.x)*2.6,.3,1.)),max(p.x-.9,-p.x-1.02)),b=clamp(.5-d/e,0.,1.),n=clamp(p.y/max(bw,.06),-1.,1.);vec3 N=normalize(vec3(vec2(-vF.y,vF.x)*n,sqrt(max(.05,1.-n*n))));
  float u=clamp((-p.x-.85)/max(L-.4,.3),0.,1.),w=.62*(1.-u)*(.8+.2*sin(u*14.-t*60.+s))+.05,f=p.x<-.7?exp(-p.y*p.y/(w*w)*1.6)*(1.-u*u)*smoothstep(-.7,-1.1,p.x):0.;
  c=mix(mix(vec3(1.,.22,.04),vec3(1.,.66,.28),f*f)*(1.1+1.2*f),mix(vec3(.10,.105,.11),vec3(.42,.27,.05),step(.60,ax)*step(ax,.70))*(mix(F_GD,F_SK,dot(N,vU)*.5+.5)+F_SC*vQ.y*clamp(dot(N,vS),0.,1.)+vH*.12)+F_SC*vQ.y*pow(max(dot(N,normalize(vS+vec3(0.,0.,1.))),0.),30.)*.25+vec3(.9,.30,.06)*smoothstep(-.4,-1.,p.x)*.7,b);ad=mix(.8,1.,b);al*=max(b,f);if(al<.01)discard;}
 gl_FragColor=vec4(c,1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*al,al*ad);
}`;
function acInit(){const g=new THREE.InstancedBufferGeometry(),b=ACM.b=new THREE.InstancedInterleavedBuffer(ACM.a=new Float32Array(MAXG*12),12,1),U=SB.m.material.uniforms;b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);['iP','iV','iC'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=0;g.userData.keep=true;
  const m=ACM.m=new THREE.Mesh(g,farMat(AC_VS,AC_FS,{u:{uM:U.uM,uLp:U.uLp,uLd:U.uLd,uLc:U.uLc},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;m.matrixAutoUpdate=false;m.name='acid';scene.add(m);}
// 毎コマ（part_spl.js の sbDraw の終わりから）。はじめに 1 回、見えない形で描いて、計算式を先に作る
function acDraw(){if(!ACM.m)acInit();const a=ACM.a,m=ACM.m;let n=0;for(const g of globs){if(n>=MAXG)break;if(g.sd===undefined){g.sd=sbR();g.t0=SB.T;g.sn=0;}if(--g.sn<0){g.sn=7;g.su=sbSun(g.pos.x,g.pos.y,g.pos.z);}
    const o=n++*12,v=g.vel,l=Math.hypot(v.x,v.y,v.z)||1,k=g.laser?2:g.needle?1:g.shell?3:0,t=SB.T-g.t0;a[o]=g.pos.x;a[o+1]=g.pos.y;a[o+2]=g.pos.z;a[o+3]=k===0?(g.big?.72:.36)*(.85+.3*g.sd):k===1?.075:k===2?.10:.42;a[o+4]=v.x/l;a[o+5]=v.y/l;a[o+6]=v.z/l;a[o+7]=k;a[o+8]=g.sd;a[o+9]=g.su;a[o+10]=t;a[o+11]=k===0?Math.min(l*t,(g.big?2.1:1.35)*(.7+.6*g.sd)):k===1?1.25:k===2?3.2:Math.min(l*t,1.7);}
  const q=n;if(!n&&(ACM.w>0||VR.warm>0)){if(ACM.w>0)ACM.w--;n=1;a.fill(0,0,12);}m.visible=n>0;m.geometry.instanceCount=n;if(n){ACM.b.updateRange.count=n*12;ACM.b.needsUpdate=true;}return q;}
// 吐いた瞬間に、口もとから散るしずく（続けて何発も吐いても 1 回）
function acSpit(p,v,big){if(!SB.m||SB.T-ACM.t<.05&&Math.abs(p.x-ACM.x)+Math.abs(p.z-ACM.z)<1)return;ACM.t=SB.T;ACM.x=p.x;ACM.z=p.z;sbAdd(p.x,p.y,p.z,v.x,v.y,v.z,big?1.7:.85,ACC,.45,.42,0);}
// 落ちた所：しぶきと、しみ。建物に当たったら、壁を伝ってたれる
const _acp=new V3(),_acd=new V3(),ACN=new Set();
function acHit(g){if(!SB.m)return;const p=g.pos,v=g.vel,L=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);if(L>140)return;
  if(g.needle){const y=groundY(p.x,p.z);if(p.y<=y+.4)duAdd(p.x,y+.03,p.z,-v.x*.006,1,-v.z*.006,g.laser?.6:.5,g.laser?DUC.iron:duGround(p.x,p.z),1);else sbAdd(p.x,p.y,p.z,-v.x,-v.y+9,-v.z,g.laser?.7:.45,SBC.mech,.35,.25,1);return;}
  const b=g.big?1.9:1,y=floorAt(p.x,p.z),l=Math.hypot(v.x,v.y,v.z)||1;
  if(p.y<=y+.9){sbAdd(p.x,y+.05,p.z,v.x/l*.35,1,v.z/l*.35,b*1.15,ACC,.6,.5,0);duAdd(p.x,y+.03,p.z,v.x/l*.25,1,v.z/l*.25,b*.75,ACD,1);if(L<80&&!stFull(p.x,y,p.z,.6*b,2))stFloor(p.x,p.z,v.x,v.z,(1.5+.9*sbR())*b,sbR()<.5?sbR()*2|0:2+(sbR()*2|0),ACS,0,.08,9+5*sbR());return;}
  sbAdd(p.x,p.y,p.z,-v.x/l,-v.y/l+.35,-v.z/l,b*1.15,ACC,.7,.5,0);if(L<80)stWall(ACN,_acp.copy(p).addScaledVector(v,-.07),_acd.copy(v).multiplyScalar(1/l),1.7*b,ACS);}
// 地面から虫が出てくるときの土けむり
function acDig(x,z){const c=duGround(x,z);for(let i=0;i<5;i++){const a=(i+sbR())*1.2566,r=.6+1.5*sbR(),u=x+Math.cos(a)*r,w=z+Math.sin(a)*r;duAdd(u,groundY(u,w)+.03,w,Math.cos(a)*.45,1,Math.sin(a)*.45,2.2+1.4*sbR(),c,1);}}
// ---- クモの糸：平らな白い棒から、より合わさった細い糸にする。飛ぶ間は波うって先が広がり、からむと、たるんで震える。描画は全部で 1 回
// iA：根もとと乱数、iB：先とからんだ割合、iC：日なたか。aS：何本目の糸か
const WBS=3,WBK=MOB?9:14,WBM={m:null,a:null,b:null,w:3};
const WB_VS=`attribute vec4 iA,iB;attribute float iC,aS;uniform float uM,uT;uniform vec4 uLp,uLd;uniform vec3 uLc;varying vec4 vP;varying vec3 vT,vS,vH;
#include <fog_pars_vertex>
${FAR_LIT}
vec3 pt(float u,float L,vec3 X,vec3 Y){float e=sin(3.1416*u),k=iB.w,s=iA.w*6.2832+aS*2.0944,q=s+u*L*mix(.7,1.5,k),r=mix(.03+.34*u*u,.035+.06*e,k);vec3 p=mix(iA.xyz,iB.xyz,u)+(X*cos(q)+Y*sin(q))*r;
 p+=(X*sin(u*L*.6-uT*21.+iA.w*9.)+Y*cos(u*L*.45-uT*17.+iA.w*7.))*.13*e*(1.-k);p+=(X*sin(uT*43.+s+u*11.)+Y*sin(uT*37.+s*2.-u*8.))*.022*e*k;p.y-=k*e*min(L*.05,.55)*(.7+.3*sin(s));return p;}
void main(){vec4 mvPosition=vec4(0.,0.,1.,1.);vP=vec4(0.);vT=vec3(1.,0.,0.);vH=vec3(0.);vS=mat3(viewMatrix)*fSun;vec3 d=iB.xyz-iA.xyz;float L=length(d);
 if(L>.1){vec3 D=d/L,X=normalize(abs(D.y)<.9?cross(D,vec3(0.,1.,0.)):vec3(1.,0.,0.)),Y=cross(X,D);float u=position.x,h=.5/${WBK}.;vec3 w=pt(u,L,X,Y),a=(viewMatrix*vec4(w,1.)).xyz,b=(viewMatrix*vec4(pt(u+h,L,X,Y),1.)).xyz;
  if(a.z<-.25){vT=normalize(b-a);vec3 n=cross(vT,normalize(a));n/=max(length(n),.05);float w0=.019,W=max(w0,-uM/projectionMatrix[1][1]*a.z*.78);mvPosition=vec4(a+n*position.y*W,1.);vP=vec4(position.y,u*L,w0/W,smoothstep(.3,1.3,-a.z)*mix(1.,w0/W,.4));
   vec3 g=w-uLp.xyz;float l=length(g);if(uLd.w>0.)vH=uLc*smoothstep(uLd.w-.10,uLd.w+.06,dot(g/max(l,.01),uLd.xyz))*clamp(1.-l/uLp.w,0.,1.);vS*=iC;}}
 gl_Position=mvPosition.z<0.?projectionMatrix*mvPosition:vec4(2.,2.,2.,1.);
#include <fog_vertex>
}`,WB_FS=`${FAR_LIT}varying vec4 vP;varying vec3 vT,vS,vH;
#include <fog_pars_fragment>
void main(){float y=abs(vP.x),b=smoothstep(.55,1.,sin(vP.y*8.3)*.6+sin(vP.y*21.7+1.)*.4),w=mix(1.,mix(.42,1.,b),vP.z),al=vP.w*clamp((w-y)/max(fwidth(vP.x),.05)+.35,0.,1.);if(al<.02)discard; // ところどころに、ねばりの玉
 float su=length(vS);vec3 T=normalize(vT),S=vS/max(su,.01),H=normalize(S+vec3(0.,0.,1.));float t=dot(T,S),q=dot(T,H);
 vec3 c=vec3(.70,.69,.64)*(mix(F_GD,F_SK,.7)*1.15+F_SC*su*(.22+.50*sqrt(max(0.,1.-t*t)))+vH*.12+.05)+(F_SC*su*.55+vH*.05)*pow(sqrt(max(0.,1.-q*q)),70.)*(.4+.6*b);
 gl_FragColor=vec4(c,1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*al,al*.96);
}`;
function wbInit(){const P=[],S=[],I=[],g=new THREE.InstancedBufferGeometry(),b=WBM.b=new THREE.InstancedInterleavedBuffer(WBM.a=new Float32Array(WEBN*9),9,1),U=SB.m.material.uniforms;b.setUsage(THREE.DynamicDrawUsage);
  for(let s=0;s<WBS;s++)for(let i=0;i<=WBK;i++){const o=P.length/3;P.push(i/WBK,-1,0,i/WBK,1,0);S.push(s,s);if(i<WBK)I.push(o,o+1,o+2,o+1,o+3,o+2);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,1));g.setIndex(I);g.setAttribute('iA',new THREE.InterleavedBufferAttribute(b,4,0));g.setAttribute('iB',new THREE.InterleavedBufferAttribute(b,4,4));g.setAttribute('iC',new THREE.InterleavedBufferAttribute(b,1,8));g.instanceCount=0;g.userData.keep=true;
  const m=WBM.m=new THREE.Mesh(g,farMat(WB_VS,WB_FS,{u:{uM:U.uM,uT:U.uT,uLp:U.uLp,uLd:U.uLd,uLc:U.uLc},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));m.frustumCulled=false;m.visible=false;m.renderOrder=3;m.matrixAutoUpdate=false;m.name='web';scene.add(m);}
// sp：クモ、a・b：根もとと先、sd：乱数、k：からんだ割合
function wbAdd(n,sp,a,b,sd,k){if(!WBM.m)return n;if((sp.wsn=(sp.wsn|0)-1)<0){sp.wsn=9;sp.wsu=sbSun((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);}const A=WBM.a,o=n*9;A[o]=a.x;A[o+1]=a.y;A[o+2]=a.z;A[o+3]=sd;A[o+4]=b.x;A[o+5]=b.y;A[o+6]=b.z;A[o+7]=k;A[o+8]=sp.wsu;return n+1;}
function wbDraw(n){if(!WBM.m){if(!SB.m)return;wbInit();n=0;}if(!n&&(WBM.w>0||VR.warm>0)){if(WBM.w>0)WBM.w--;n=1;WBM.a.fill(0,0,9);}WBM.m.visible=n>0;WBM.m.geometry.instanceCount=n;if(n){WBM.b.updateRange.count=n*9;WBM.b.needsUpdate=true;}}

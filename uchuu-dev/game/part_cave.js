// ================= 地底：岩肌、床、鍾乳石、水晶、卵、作業灯 =================
// 太陽が届かないので、明かり（入口、作業灯、水晶、光るきのこ、卵、発煙筒）の一覧から、岩と床の頂点ごとに「届く光の色と向き」を先に計算しておく（cvBake）。
// 毎コマ計算する光は、動く物のための 2 つだけ（cvFrame）。形は 48m ごとの区画に分けて、近い所だけを描く。
// Quest は区画ごとに描く。ほかは描く回数を減らすため、材質ごとに 1 つの形にまとめて、近い区画の範囲だけを 1 回で描く（cvJoin）
const UG={ch:[],src:[],F:[],t:0,n:0},CVM=[],CVR=[],CVN=24,UGT=()=>VR.on||QUEST?[1.2,1.35,1.55]:[6,7,8];
const cvSm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
// 奥へ行くほど岩の色が変わる：灰茶 → 青みの灰（水晶） → 赤茶（巣）
const CVT=[[0,[1.04,.96,.86]],[.2,[1,.93,.86]],[.36,[.80,.91,1.02]],[.55,[.88,.85,1.02]],[.74,[1.02,.80,.69]],[1,[1.02,.69,.55]]];
function cvTint(t){let i=0;while(i<CVT.length-2&&t>CVT[i+1][0])i++;const [a,A]=CVT[i],[b,B]=CVT[i+1],k=clamp((t-a)/(b-a),0,1);return A.map((v,j)=>v+(B[j]-v)*k);}
function cvNorm(P,I){const N=new Float32Array(P.length);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const o of [a,b,c]){N[o]+=x;N[o+1]+=y;N[o+2]+=z;}}
  for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return N;}
// 形をためる入れ物。C 色、K 材質の混ざり方（岩：巣の膜・ぬれ、床：石の多さ・ぬれ、光る物：光る強さ・ふちの光）、A 奥まった所の暗さ
const cvG=()=>({P:[],N:[],C:[],K:[],A:[],I:[]});
const cvV=(G,x,y,z,nx,ny,nz,c,k0,k1,a)=>{G.P.push(x,y,z);G.N.push(nx,ny,nz);G.C.push(c[0],c[1],c[2]);G.K.push(k0,k1);G.A.push(a);return G.A.length-1;};
// ---- 岩：角ばった形を 6 つ
function cvRock(k,lo){const id=k+(lo?6:0);if(CVR[id])return CVR[id];const R=mulberry32(310+k),b=new THREE.IcosahedronGeometry(1,lo?1:3).attributes.position,V=new Map(),Q=[],I=[];
  for(let i=0;i<b.count;i++){const q=[b.getX(i),b.getY(i),b.getZ(i)],s=q.map(v=>Math.round(v*500)).join();let j=V.get(s);if(j===undefined){V.set(s,j=Q.length);Q.push(q);}I.push(j);}
  const F=[];for(let i=0,n=8+(R()*4|0);i<n;i++){const a=i*2.4+R(),y=(R()-.3)*1.6;F.push([Math.cos(a)*Math.cos(y),Math.sin(y),Math.sin(a)*Math.cos(y),.58+R()*.22]);}
  const o=R()*40;for(const p of Q){const f=1+.36*(NAT.fbm(p[0]*1.1+o,p[1]*1.1,p[2]*1.1+o,3)-.5);for(let e=0;e<3;e++)p[e]*=f;for(const [x,y,z,d] of F){const t=p[0]*x+p[1]*y+p[2]*z;if(t>d){const c=(t-d)*.96;p[0]-=x*c;p[1]-=y*c;p[2]-=z*c;}}if(p[1]<-.4)p[1]=-.4+(p[1]+.4)*.2;}
  const P=new Float32Array(Q.flat());return CVR[id]={P,N:cvNorm(P,I),I};}
function cvPut(G,g,x,y,z,q,sx,sy,sz,c,k0,k1){const o=G.A.length;for(let i=0;i<g.P.length;i+=3){_v1.set(g.P[i]*sx,g.P[i+1]*sy,g.P[i+2]*sz).applyQuaternion(q);_v2.set(g.N[i]/sx,g.N[i+1]/sy,g.N[i+2]/sz).applyQuaternion(q).normalize();cvV(G,x+_v1.x,y+_v1.y,z+_v1.z,_v2.x,_v2.y,_v2.z,c,k0,k1,.42+.58*cvSm(-.35,.55,g.P[i+1]));}for(const i of g.I)G.I.push(o+i);}
// 鍾乳石（s=-1 で上から下がる）と、床から天井までつながった柱
function cvCone(G,x,y,z,h,r,s,c,k0,R,col){const m=col?11:7,n=r>.7?10:7,o=G.A.length,f=R()*6,w=(R()-.5)*h*.10,w2=(R()-.5)*h*.10;for(let i=0;i<=m;i++){const t=i/m,e=col?.42+.58*Math.pow(Math.abs(2*t-1),1.7)*(t<.5?1:.9):Math.pow(1-t,1.25)*.96+.03,q=r*e*(1+.13*Math.sin(t*17+f)+.07*Math.sin(t*41+f*2)),d=col?0:(1.25*Math.pow(1-t,.25)*r/h);
    for(let j=0;j<=n;j++){const a=j/n*6.28319,u=(j%n)*1.7+f,k=1+.16*Math.sin(u*2.1+t*3)+.10*Math.sin(u*5.3+t*7),X=Math.cos(a),Z=Math.sin(a),l=Math.hypot(1,d),v=.82+.34*t;cvV(G,x+w*t*t+X*q*k,y+s*h*t,z+w2*t*t+Z*q*k,X/l,s*d/l,Z/l,[c[0]*v,c[1]*v,c[2]*v],k0,.72,.45+.55*cvSm(0,.22,t));}
    if(i)for(let j=0;j<n;j++){const a=o+(i-1)*(n+1)+j,b=a+1,e=a+n+1,g=e+1;if(s>0)G.I.push(a,e,b,b,e,g);else G.I.push(a,b,e,b,g,e);}}}
// 巣の膜：壁から床や天井へ張った、太い糸
function cvWeb(G,a,b,r,c){const m=7,n=5,o=G.A.length,d=_v1.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length()||1;d.multiplyScalar(1/L);const u=_v2.set(0,1,0);if(Math.abs(d.y)>.9)u.set(1,0,0);const X=new V3().crossVectors(d,u).normalize(),Y=new V3().crossVectors(d,X);
  for(let i=0;i<=m;i++){const t=i/m,e=r*(.22+1.5*Math.pow(Math.abs(2*t-1),2.4)),g=-L*.10*4*t*(1-t);for(let j=0;j<=n;j++){const q=j/n*6.28319,A=Math.cos(q),B=Math.sin(q),x=X.x*A+Y.x*B,y=X.y*A+Y.y*B,z=X.z*A+Y.z*B;cvV(G,a[0]+(b[0]-a[0])*t+x*e,a[1]+(b[1]-a[1])*t+g+y*e,a[2]+(b[2]-a[2])*t+z*e,x,y,z,c,1.4,.5,.8);}
    if(i)for(let j=0;j<n;j++){const p=o+(i-1)*(n+1)+j,q=p+n+1;G.I.push(p,p+1,q,p+1,q+1,q);}}}
// ---- 光る物：水晶、きのこ、卵。K は [光る強さ, ふちの光]（卵は 2 つ目が負で、内側から光る）
const _cq=new THREE.Quaternion(),_cq2=new THREE.Quaternion(),_cu=new V3(0,1,0);
function cvCryst(G,x,y,z,dir,h,r,c,R){_cq.setFromUnitVectors(_cu,_v1.set(dir[0],dir[1],dir[2]).normalize());_cq2.setFromAxisAngle(_cu,R()*6);_cq.multiply(_cq2);const n=6,ra=[];for(let j=0;j<n;j++)ra.push(.78+.44*R());const sh=.66+.14*R(),tx=(R()-.5)*r*.7,tz=(R()-.5)*r*.7,
    pt=(j,t)=>{const a=j/n*6.28319,q=r*ra[j%n]*(t<.5?1:.86);return [Math.cos(a)*q,(t<.5?-.18:sh)*h,Math.sin(a)*q];},pu=(p,N,k,v)=>{_v2.set(...p).applyQuaternion(_cq);return cvV(G,x+_v2.x,y+_v2.y,z+_v2.z,N.x,N.y,N.z,[c[0]*v,c[1]*v,c[2]*v],k,1.15,1);};
  for(let j=0;j<n;j++){const a=pt(j,0),b=pt(j+1,0),d=pt(j,1),e=pt(j+1,1),T=[tx,h,tz],A=new V3(...a),E1=new V3(...d).sub(A),E2=new V3(...b).sub(A),N=new V3().crossVectors(E1,E2).normalize().applyQuaternion(_cq),v=.72+.5*R();
    const i=pu(a,N,.16,v*.55);pu(b,N,.16,v*.55);pu(d,N,.42,v);pu(e,N,.42,v);G.I.push(i,i+2,i+1,i+1,i+2,i+3);
    const D=new V3(...d),M=new V3().crossVectors(new V3(...T).sub(D),new V3(...e).sub(D)).normalize().applyQuaternion(_cq),o=pu(d,M,.45,v*1.1);pu(e,M,.45,v*1.1);pu(T,M,.95,1.25);G.I.push(o,o+2,o+1);}}
function cvShroom(G,x,y,z,h,c,R){const n=7,r=h*(.34+.16*R()),lx=(R()-.5)*h*.35,lz=(R()-.5)*h*.35,o=G.A.length,st=[.62,.70,.62];for(let i=0;i<2;i++)for(let j=0;j<=n;j++){const a=j/n*6.28319,q=h*(i?.055:.085);cvV(G,x+lx*i+Math.cos(a)*q,y+(i?h*.8:-.05),z+lz*i+Math.sin(a)*q,Math.cos(a),0,Math.sin(a),[c[0]*.5+st[0]*.2,c[1]*.5+st[1]*.2,c[2]*.5+st[2]*.2],.20+.4*i,.2,1);}
  for(let j=0;j<n;j++){const p=o+j,q=p+n+1;G.I.push(p,q,p+1,p+1,q,q+1);}
  const P=[[1,.0,-.55,1.05],[.93,.22,.30,.62],[.55,.46,.75,.40],[0,.56,1,.34]],b=G.A.length;P.forEach(([u,v,ny,e],i)=>{for(let j=0;j<=n;j++){const a=j/n*6.28319,l=Math.sqrt(1-ny*ny);cvV(G,x+lx+Math.cos(a)*r*u,y+h*.74+v*r,z+lz+Math.sin(a)*r*u,Math.cos(a)*l,ny,Math.sin(a)*l,c,e,.55,1);}if(i)for(let j=0;j<n;j++){const p=b+(i-1)*(n+1)+j,q=p+n+1;G.I.push(p,q,p+1,p+1,q,q+1);}});
  const m=cvV(G,x+lx*.8,y+h*.70,z+lz*.8,0,-1,0,c,.5,.3,1);for(let j=0;j<n;j++)G.I.push(m,b+j,b+j+1);}
function cvEgg(G,x,y,z,r,q,c,R){const n=9,m=7,o=G.A.length,f=R()*30;for(let i=0;i<=m;i++){const t=i/m*3.14159,Y=Math.cos(t),l=Math.sin(t);for(let j=0;j<=n;j++){const a=j/n*6.28319,X=Math.cos(a)*l,Z=Math.sin(a)*l,k=1+.24*(NAT.n3(X*1.7+f,Y*1.7,Z*1.7)-.5);_v1.set(X*r*k,Y*r*k*1.34,Z*r*k).applyQuaternion(q);_v2.set(X,Y*.75,Z).normalize().applyQuaternion(q);const v=.62+.38*cvSm(-.9,.7,-Y);cvV(G,x+_v1.x,y+_v1.y,z+_v1.z,_v2.x,_v2.y,_v2.z,[c[0]*v,c[1]*v,c[2]*v],.95,-1,1);}
    if(i)for(let j=0;j<n;j++){const p=o+(i-1)*(n+1)+j,w=p+n+1;G.I.push(p,p+1,w,p+1,w+1,w);}}}
// ---- 材質。k=0 岩、1 床、2 光る物
const CVB=(f)=>`#include <emissivemap_fragment>
 {vec3 V=normalize(cameraPosition-vRW);float dl=length(vD),g=1.-cvR;g*=g;totalEmissiveRadiance+=diffuseColor.rgb*vL*max(.2,1.+1.9*(dot(nRN,vD)-dot(normalize(vRN),vD)));
  totalEmissiveRadiance+=vL*(pow(max(dot(nRN,normalize(V+vD/max(dl,.02))),0.),mix(8.,170.,g))*g*dl*.62);${f}}`;
function cvMat(k){if(CVM[k])return CVM[k];const m=new THREE.MeshStandardMaterial({color:k===2?0x5a5a5a:0xffffff,roughness:k===2?.16:.9,metalness:0,envMapIntensity:k===2?.7:.35,vertexColors:true});m.userData.vrPlain=false;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{nRk:nxTex('rk'),nTm:NXG.t});if(k<2)sh.uniforms.nRn=nxTex('rn');if(k===1){sh.uniforms.nGa=nxTex('gv');sh.uniforms.nGn=nxTex('gvn');}
    sh.vertexShader=(k<2?'attribute vec3 aL,aD;varying vec3 vL,vD;':'')+'attribute vec2 aK;varying vec3 vRW,vRN;varying vec2 vK;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvRW=(modelMatrix*vec4(transformed,1.)).xyz;vRN=objectNormal;vK=aK;'+(k<2?'vL=aL;vD=aD;':''));
    let f=sh.fragmentShader;const H='#define VRCAVE\nuniform sampler2D nRk;uniform vec4 nTm;varying vec3 vRW,vRN;varying vec2 vK;';
    // 動く物のための光（減り方 1.7 の印）は、先に計算した光と重なるので、岩と床では使わない
    const LF=THREE.ShaderChunk.lights_fragment_begin.replace('getPointDirectLightIrradiance( pointLight, geometry, directLight );','getPointDirectLightIrradiance( pointLight, geometry, directLight );\n\t\tif(pointLight.decay<1.9)directLight.color=vec3(0.);');
    if(k===0)f=H+'uniform sampler2D nRn;varying vec3 vL,vD;vec3 nRN;float cvR,cvE;\n'+f.replace('#include <map_fragment>',`
 nRN=normalize(vRN);{vec3 b=abs(nRN);b*=b;b*=b;b/=b.x+b.y+b.z;vec3 p=vRW+1.5*sin(vRW.yzx*.23+vec3(0.,2.1,4.2))+.7*sin(vRW.zxy*.61+vec3(1.3,0.,2.6));vec2 uX=p.zy*.19+.37,uY=p.xz*.19,uZ=p.xy*.19+.71;
  vec3 cX=texture2D(nRk,uX).rgb,cY=texture2D(nRk,uY).rgb,cZ=texture2D(nRk,uZ).rgb,nX=texture2D(nRn,uX).rgb,nY=texture2D(nRn,uY).rgb,nZ=texture2D(nRn,uZ).rgb;
  vec3 c=cX*cX*b.x+cY*cY*b.y+cZ*cZ*b.z;float ao=nX.b*b.x+nY.b*b.y+nZ.b*b.z,q=texture2D(nRk,vec2(p.x+p.y*.83,p.z-p.y*.71)*.043+.2).g,q3=texture2D(nRk,vec2(p.z-p.y*.62,p.x+p.y*.79)*.087+.6).g,y=vRW.y*.46+q*3.4+sin(vRW.x*.13+vRW.z*.11)*.9;
  nRN=normalize(nRN+(vec3(0.,nX.y-.5,nX.x-.5)*b.x+vec3(nY.x-.5,0.,nY.y-.5)*b.y+vec3(nZ.xy-.5,0.)*b.z)*2.6);
  c=mix(c,vec3(.118,.110,.100),.34+.34*smoothstep(12.,55.,length(cameraPosition-vRW)))*(.55+1.0*q3);c*=ao*1.24*(.42+1.24*q)*(.84+.16*smoothstep(-.7,.7,sin(y*2.)+.6*sin(y*5.3)));
  float w=smoothstep(.34,.80,vK.y+(q-.42)*.9);c*=mix(1.,.66,w);cvR=mix(.86,.24,w*(.4+.6*ao));
  float rs=smoothstep(.40,.64,vK.x+(q-.42)*1.2+(c.g-.10)*1.3);{float e1=abs(sin(p.x*.62+1.9*sin(p.y*.47+p.z*.31)+p.y*.35)),e2=abs(sin(p.z*.57+1.7*sin(p.y*.52-p.x*.36)-p.y*.41)),e3=abs(sin(p.y*1.1+1.5*sin(p.x*.7+p.z*.6)));cvE=(exp(-e1*13.)+exp(-e2*13.)+.45*exp(-e3*17.))*rs;}
  c=mix(c,vec3(.150,.066,.036)*(.30+3.2*c.g)*(1.-.45*min(cvE,1.)),rs);cvR=mix(cvR,.30,rs);diffuseColor.rgb*=c;}`)
      .replace('#include <emissivemap_fragment>',CVB('totalEmissiveRadiance+=vec3(1.,.24,.05)*(cvE*(.050+.034*sin(nTm.x*1.6-vRW.y*.55+vRW.x*.13+vRW.z*.17)));'));
    else if(k===1)f=H+'uniform sampler2D nRn,nGa,nGn;varying vec3 vL,vD;vec3 nRN;float cvR,cvE;\n'+f.replace('#include <map_fragment>',`
 nRN=normalize(vRN);{vec2 u=vRW.xz;vec3 a=texture2D(nGa,u*.31).rgb,an=texture2D(nGn,u*.31).rgb,r=texture2D(nRk,u*.21).rgb,rn=texture2D(nRn,u*.21).rgb;float q=texture2D(nRk,u*.043+.2).g,q2=texture2D(nRk,u*.017+.6).g;a*=a;r*=r;
  float k=smoothstep(.34,.66,vK.x+(q-.42)*1.0+(an.b-.5)*.45),s=smoothstep(.40,.60,q2+(r.g-.12)*.8);
  vec3 c=mix(vec3(.122,.093,.064)*(.42+2.9*r.g),mix(a*vec3(1.,.95,.88),r*rn.b*1.35,s),k)*(.52+1.05*q);vec2 n=mix((rn.xy-.5)*1.1,mix((an.xy-.5)*2.,(rn.xy-.5)*2.4,s),k);
  float w=vK.y+(q-.42)*.95-(an.b-.5)*.22*k,m=smoothstep(.40,.64,w);cvE=smoothstep(.66,.74,w);c*=mix(1.,.46,m);cvR=mix(mix(.94,.30,m),.045,cvE);n*=1.-cvE;
  n+=cvE*vec2(sin(u.x*3.1+nTm.x*1.1+u.y),cos(u.y*2.7-nTm.x*.9+u.x))*.006;nRN=normalize(mix(nRN,vec3(0.,1.,0.),cvE*.9)+vec3(n.x,0.,n.y));diffuseColor.rgb*=c;}`)
      .replace('#include <emissivemap_fragment>',CVB('totalEmissiveRadiance+=vL*(cvE*(.006+.15*pow(1.-max(dot(nRN,V),0.),4.)));'));
    else f=H+'\n'+f.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 V=normalize(cameraPosition-vRW);float nv=abs(dot(normalize((vec4(normal,0.)*viewMatrix).xyz),V)),e;
  if(vK.y<0.){float t=texture2D(nRk,vec2(vRW.x+vRW.z*.6,vRW.y*.8+vRW.z*.5)*.23).g,w=abs(sin(vRW.y*3.1+1.6*sin(vRW.x*2.3+vRW.z*1.9))*sin(vRW.x*2.7-vRW.z*2.2+1.4*sin(vRW.y*2.6)));e=vK.x*(.05+.95*nv*nv*nv)*(.45+.95*t)*(1.-.62*exp(-w*9.))*(.84+.16*sin(nTm.x*1.5+vRW.x*.7+vRW.z*.9));e*=.86;}
  else e=vK.x+vK.y*(1.-nv)*(1.-nv)*(.6+.4*sin(dot(vRW,vec3(5.1,2.3,4.7))));totalEmissiveRadiance+=(vK.y<0.?mix(vec3(.62,.05,.015),vColor,nv*nv):vColor)*e;}`);
    if(k<2)f=f.replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(nRN,0.)).xyz);').replace('#include <roughnessmap_fragment>','float roughnessFactor=cvR;').replace('#include <lights_fragment_begin>',LF);
    sh.fragmentShader=f;};m.customProgramCacheKey=()=>'cave'+k;return CVM[k]=m;}
const cvIron=()=>{if(CVM[4])return CVM[4];const m=new THREE.MeshStandardMaterial({map:SGT,roughness:.6,metalness:.1});m.userData.vrPlain=false;m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec3 aL;varying vec3 vL;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvL=aL;');sh.fragmentShader='varying vec3 vL;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vL;');};m.customProgramCacheKey=()=>'cave4';return CVM[4]=m;};
// 光のにじみ（作業灯、水晶、入口）：いつもこちらを向く、ふちのぼけた丸
function cvHalo(L){const n=L.length;if(!n)return null;const P=[],O=[],C=[],I=[];L.forEach(([x,y,z,s,c],i)=>{for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,z);O.push(a,b,s);C.push(...c);}const o=i*4;I.push(o,o+1,o+2,o,o+2,o+3);});
  if(!CVM[3])CVM[3]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,vertexShader:'attribute vec3 aO,aC;varying vec2 vO;varying vec3 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=max(-mv.z,.01);mv.xy+=aO.xy*aO.z;mv.xyz*=1.-min(.5,aO.z*.4/d);vO=aO.xy;vC=aC*smoothstep(150.,60.,d)*smoothstep(.6,4.,d);gl_Position=projectionMatrix*mv;}',fragmentShader:'varying vec2 vO;varying vec3 vC;void main(){float r=1.-min(1.,length(vO));gl_FragColor=vec4(vC*(r*r*(.55+.45*r*r)),1.);}'});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aO',new THREE.Float32BufferAttribute(O,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const m=new THREE.Mesh(g,CVM[3]);m.frustumCulled=false;m.renderOrder=5;m.userData.vrGlow=true;return m;}
const cvShaft=()=>CVM[5]||(CVM[5]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide,vertexShader:'varying vec3 vN,vV;varying float vT;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-mv.xyz;vT=uv.y;gl_Position=projectionMatrix*mv;}',fragmentShader:'varying vec3 vN,vV;varying float vT;void main(){float f=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(vec3(.80,.92,1.)*(.135*f*f*f*(.22+.78*vT)*smoothstep(0.,.12,vT)*smoothstep(2.,9.,length(vV))),1.);}'}));
function cvSpore(n){const R=mulberry32(5),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=R()*36;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));
  if(!CVM[6])CVM[6]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:NXG.t,c:{value:new THREE.Color()},o:{value:new V3()},s:{value:30}},
    vertexShader:'uniform vec4 t;uniform vec3 o;uniform float s;varying float a;void main(){vec3 B=vec3(36.,12.,36.),p=position+vec3(sin(t.x*.23+position.z*3.1),.4*sin(t.x*.31+position.x*2.7)-t.x*.06,cos(t.x*.19+position.y*2.3))*.9;p=mod(p-o+B*.5,B)-B*.5+o;vec4 mv=viewMatrix*vec4(p,1.);float d=-mv.z;a=smoothstep(18.,7.,d)*smoothstep(.5,1.8,d)*(.5+.5*sin(t.x*1.3+position.x*9.));gl_PointSize=clamp(s/d,1.,s*.3);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;varying float a;void main(){float r=1.-min(1.,length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(c*(a*r*(.4+r)),1.);}'});
  const m=new THREE.Points(g,CVM[6]);m.frustumCulled=false;m.renderOrder=6;m.userData.vrGlow=true;return m;}
// ---- 明るさの計算：1 つの形の全部の頂点に、近くの明かりを足す
function cvBake(G,S,am){const n=G.A.length,L=new Float32Array(n*3),D=new Float32Array(n*3),P=G.P,N=G.N;
  for(let i=0;i<n;i++){const o=i*3,x=P[o],y=P[o+1],z=P[o+2],nx=N[o],ny=N[o+1],nz=N[o+2],A=G.A[i];let r=am[0],g=am[1],b=am[2],X=0,Y=am[1]*.35,Z=0,w=am[1];
    if(UG.sh){const s=UG.sh,h=(s.y1-y)/(s.y1-s.y0),q=Math.hypot(x-s.x-s.lx*h,z-s.z-s.lz*h),R=s.r0+(s.r1-s.r0)*h;if(h>0&&h<1.3&&q<R*1.3){const e=s.k*cvSm(R*1.3,R*.55,q)*Math.max(0,ny);r+=s.c[0]*e;g+=s.c[1]*e;b+=s.c[2]*e;Y+=e;w+=e;}}
    for(const s of S){const dx=s.x-x,dy=s.y-y,dz=s.z-z,d2=dx*dx+dy*dy+dz*dz;if(d2>s.R2)continue;const d=Math.sqrt(d2)+1e-3,q=1-d2/s.R2,e=q*q*s.k/(1+d2/s.r2)*Math.max(0,(dx*nx+dy*ny+dz*nz)/d*.74+.26);r+=s.c[0]*e;g+=s.c[1]*e;b+=s.c[2]*e;X+=dx/d*e;Y+=dy/d*e;Z+=dz/d*e;w+=e;}
    L[o]=r*A;L[o+1]=g*A;L[o+2]=b*A;w=1/Math.max(w,1e-4);D[o]=X*w;D[o+1]=Y*w;D[o+2]=Z*w;}
  G.L=L;G.D=D;}
function cvMesh(G,k){const n=G.A.length;if(!n)return null;const g=new THREE.BufferGeometry(),f=(a,s)=>new THREE.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),s);g.setAttribute('position',f(G.P,3));g.setAttribute('normal',f(G.N,3));g.setAttribute('color',f(G.C,3));g.setAttribute('aK',f(G.K,2));if(G.L){g.setAttribute('aL',f(G.L,3));g.setAttribute('aD',f(G.D,3));}g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(G.I):new Uint16Array(G.I),1));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,cvMat(k));m.renderOrder=k===1?-1:-2;return m;}
// 入口の外の景色
function cvSky(){const [c,x]=cv(512,256),R=mulberry32(91),g=x.createLinearGradient(0,0,0,170);g.addColorStop(0,'#b9d3e6');g.addColorStop(.6,'#e4eef2');g.addColorStop(1,'#fbfaf2');x.fillStyle=g;x.fillRect(0,0,512,256);
  for(let i=0;i<26;i++){const X=R()*512,Y=20+R()*90,r=16+R()*40,q=x.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(X-r,Y-r,r*2,r*2);}
  [['#b8c6cc',150,26],['#93a6a2',164,20],['#6f8470',180,13]].forEach(([k,y,h],j)=>{x.fillStyle=k;x.beginPath();x.moveTo(0,256);for(let i=0;i<=512;i+=4)x.lineTo(i,y-h*(NAT.fbm(i*.012*(j+1)+j*9,2,3,4)*2-.6));x.lineTo(512,256);x.fill();});
  const e=x.createLinearGradient(0,176,0,256);e.addColorStop(0,'#8b8a72');e.addColorStop(1,'#b5a88c');x.fillStyle=e;x.fillRect(0,190,512,66);for(let i=0;i<160;i++){const y=192+R()*R()*60,s=(y-184)*.16;x.fillStyle=`rgba(${70+R()*50|0},${80+R()*40|0},${50+R()*30|0},.35)`;x.beginPath();x.ellipse(R()*512,y,s*2.4,s*.6,0,0,7);x.fill();}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
// 区画の形を、材質ごとに 1 つにつなぐ。userData.cvS は、区画ごとの始まりの番号
function cvJoin(ch){UG.J=[];const K=new Map();ch.forEach((h,k)=>{for(const m of h.o){let L=K.get(m.material);if(!L)K.set(m.material,L=[]);L[k]=m;}h.o=[];});
  for(const [mt,L] of K){const G=ch.map((h,k)=>L[k]&&L[k].geometry),F=G.filter(Boolean),nv=F.reduce((a,g)=>a+g.attributes.position.count,0),ni=F.reduce((a,g)=>a+g.index.count,0),g=new THREE.BufferGeometry(),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),S=[];
    for(const k in F[0].attributes){const a=F[0].attributes[k],A=new a.array.constructor(nv*a.itemSize);let o=0;for(const q of F){A.set(q.attributes[k].array,o);o+=q.attributes[k].array.length;}g.setAttribute(k,new THREE.BufferAttribute(A,a.itemSize,a.normalized));}
    let o=0,v=0;for(const q of G){S.push(o);if(!q)continue;const J=q.index.array;for(let i=0;i<J.length;i++)I[o+i]=J[i]+v;o+=J.length;v+=q.attributes.position.count;}S.push(o);g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,mt);m.renderOrder=L.find(Boolean).renderOrder;m.frustumCulled=false;m.userData.cvS=S;worldGroup.add(m);UG.J.push(m);if(mt===CVM[1])groundMesh=m;}}
// ---- 奥の行き止まりの壁。形（cvBuild）と、弾とカメラの当たり（caveOut）の両方で使う。e は 0（トンネルのはし）〜1（まん中の縦の線）
const cvRel=(X,Y,Z)=>{const n3=NAT.n3,g=Math.abs(n3(X*.10+9,Y*.15,Z*.10+4)*2-1);return .15*(NAT.fbm(X*.17,Y*.2,Z*.17,3)-.5)+.055*(n3(X*.7,Y*.8,Z*.7)-.5)-(g<.22?.055*(1-g/.22):0);}; // 岩のでこぼこ
const cvEndD=(e,h,X,Y,Z)=>12.65*Math.pow(e,.8)+cvSm(0,.35,e)*((NAT.fbm(X*.07+3,Y*.10,Z*.07,3)-.5)*20+h*26); // 道の終わりから、壁までの奥行き
function cvPast(x,y,z,pad){const p=CAVE.end,al=(x-p.x)*p.tx+(z-p.z)*p.tz;if(al<=0)return false;const X=x-p.tx*al,Z=z-p.tz*al,l=Math.hypot(X-p.x,Z-p.z)/(p.w+4),v=Math.max(0,y-p.y+1);
  let a=0,b=1;for(let k=0;k<8;k++){const s=(a+b)/2;if(Math.hypot(l/(1.001-s),v/(p.h*(1-s)+(p.h*.34+1)*s))<1)a=s;else b=s;}return al>cvEndD(Math.pow(a,1/.62),cvRel(X,y,Z),X,y,Z)-(pad||0);}
// ---- 洞くつ全体
function cvBuild(C){NXG.on=false;nxDefs();const S=C.smp,N=S.length,LN=C.L,R=mulberry32(7700),q=MOB?.9:1.3,SEG=HQN?68:48,COL=HQN?52:38,nf=NAT.fbm,n3=NAT.n3,J=12,NR=N+J*2,halo=[],K=Math.ceil((N-1)/CVN),ch=[];
  UG.src=[];UG.F=[];UG.n=0;UG.sh=null;UG.wm=[];UG.wn=30;for(let k=0;k<K;k++)ch.push({r:cvG(),f:cvG(),g:cvG(),m:new SgB(),s:[]});UG.ch=ch;
  const at=i=>ch[clamp(i/CVN|0,0,K-1)],idx=s=>clamp(Math.round(s/LN*(N-1)),0,N-1),tr=i=>i/(N-1),xz=(i,o)=>{const p=S[i];return [p.x-p.tz*o,p.z+p.tx*o];},
    src=(i,x,y,z,c,k,r)=>UG.src.push({i,x,y,z,c,k,r,r2:r*r,R2:r*r*27,R:r*5.2}),sd=()=>R()<.5?-1:1,pk=(a,b)=>clamp(Math.floor((a+(b-a)*R())*(N-1)),0,N-1);
  // 床と壁の網。前後に J 段ずつ足して、入口は岩の口、奥は行き止まりにする
  const FW=COL+1,WW=SEG+1,FP=new Float32Array(NR*FW*3),WP=new Float32Array(NR*WW*3),FA=new Float32Array(NR*FW),WA=new Float32Array(NR*WW),FI=[],WI=[],mw=10.5,mh=8.6,MD=11,AL=[];
  for(let k=0,s=66;s<LN-60;k++){const i=idx(s);if(S[i].ch<.35)AL.push({s,i,e:R()<.5?-1:1,d:.42+.34*R(),l:4.6+2.4*R(),h:.34+.14*R()});s+=30+34*R();}
  const al=(p,a)=>{let v=0;for(const A of AL){const d=(p.s-A.s)/A.l;if(d>3||d<-3)continue;const q=(A.e>0?a:Math.PI-a)/A.h;v+=A.d*Math.exp(-d*d*d*d*.6-q*q*q*q*.7);}return v;};
  for(let r=0;r<NR;r++){const e=r<J?(J-r)/J:r>=N+J?(r-N-J+1)/J:0,p=S[clamp(r-J,0,N-1)],dz=e?(r<J?-1:1)*MD*(r<J?e:Math.pow(e,.8)*1.15):0,nx=-p.tz,nz=p.tx,en=r>=N+J,fz=en?e*24:dz,ox=p.x+p.tx*fz,oz=p.z+p.tz*fz,sq=e?Math.pow(e,.62):0; // 奥（en）の床は、同じ幅のまま壁の下をくぐるまでのばす
    for(let c=0;c<=COL;c++){const u=c/COL*2-1,w=((p.w+3)*(1-(en?0:sq))+(en?0:mw+3)*sq+(c===0||c===COL?(p.w+4)*al(p,c?0:Math.PI)*1.15:0))*u,x=ox+nx*w,z=oz+nz*w,o=(r*FW+c)*3;FP[o]=x;FP[o+1]=p.y+(Math.abs(u)>.85?(Math.abs(u)-.85)*6:0)+C.bump(x,z)+.10*(n3(x*1.3,3,z*1.3)-.5);FP[o+2]=z;FA[r*FW+c]=1-.55*cvSm(.84,1,Math.abs(u));}
    for(let c=0;c<=SEG;c++){const a=Math.PI*c/SEG,ca=Math.cos(a),sa=Math.sin(a),bx=p.x+nx*ca*(p.w+4),bz=p.z+nz*ca*(p.w+4),by=p.y+sa*p.h,o=(r*WW+c)*3,mi=nf(bx*.17,by*.2,bz*.17,3)-.5,hi=n3(bx*.7,by*.8,bz*.7)-.5,rg=Math.abs(n3(bx*.10+9,by*.15,bz*.10+4)*2-1);
      let f=.15*mi+.055*hi-(rg<.22?.055*(1-rg/.22):0);const n=1+.32*(nf(bx*.04,by*.055,bz*.04,4)-.5)+f+(e?0:al(p,a));let x=nx*ca*(p.w+4)*n,y=-1+sa*p.h*n,z=nz*ca*(p.w+4)*n,d=dz;
      if(en){x*=1-sq;z*=1-sq;y=-1+sa*(p.h*n*(1-sq)+(p.h*.34+1)*sq);const X=p.x+x,Y=p.y+y,Z=p.z+z,h=cvRel(X,Y,Z);f+=(h-f)*cvSm(0,.25,e);d=cvEndD(e,h,X,Y,Z);} // 奥：下のはしは床の高さのまま、まん中の縦の線まで縮めて閉じる
      else if(e){const g=1+.34*(n3(ca*2.3+7,sa*2.3+r*.21,e*1.4)-.5),tx=nx*ca*mw*g,ty=-1+sa*(mh+1)*g,tz=nz*ca*mw*g,k=clamp(sq+.5*mi*e*(1-e)*4,0,1);x+=(tx-x)*k;y+=(ty-y)*k;z+=(tz-z)*k;d+=(nf(bx*.07+3,by*.10,bz*.07,3)-.5)*26*e*(1-e)*3;}
      WP[o]=p.x+p.tx*d+x;WP[o+1]=p.y+y;WP[o+2]=p.z+p.tz*d+z;WA[r*WW+c]=clamp(.98-3.2*f,.42,1.2)*(.46+.54*cvSm(-.5,2.8,y))*(1-.45*Math.min(1,e?0:al(p,a)*1.4));}}
  for(let r=0;r<NR-1;r++){for(let c=0;c<COL;c++){const a=r*FW+c,d=a+FW;FI.push(a,a+1,d,a+1,d+1,d);}for(let c=0;c<SEG;c++){const a=r*WW+c,d=a+WW;WI.push(a,a+1,d,a+1,d+1,d);}}
  const FN=cvNorm(FP,FI),WN=cvNorm(WP,WI);for(let c=0;c<=SEG/2;c++){const a=((NR-1)*WW+c)*3,b=((NR-1)*WW+SEG-c)*3,q=[0,1,2].map(j=>WN[a+j]+WN[b+j]),l=Math.hypot(...q)||1;for(let j=0;j<3;j++)WN[a+j]=WN[b+j]=q[j]/l;} // 閉じた線の左右で、面の向きをそろえる
  const wv=(i,c)=>{const o=((i+J)*WW+c)*3;return [WP[o],WP[o+1],WP[o+2],WN[o],WN[o+1],WN[o+2]];};
  ch.forEach((h,k)=>{const r0=k?k*CVN+J:0,r1=k===K-1?NR-1:Math.min(NR-1,k*CVN+CVN+J);for(let r=r0;r<=r1;r++){const p=S[clamp(r-J,0,N-1)],t=tr(clamp(r-J,0,N-1)),T=cvTint(t),ns=cvSm(.50,.80,t),wz=.30*cvSm(.22,.40,t)*(1-cvSm(.62,.75,t));
      for(let c=0;c<=COL;c++){const o=(r*FW+c)*3,x=FP[o],z=FP[o+2],u=Math.abs(c/COL*2-1),b=C.bump(x,z),v=.9+.2*n3(x*.21,5,z*.21);cvV(h.f,x,FP[o+1],z,FN[o],FN[o+1],FN[o+2],[T[0]*v,T[1]*v,T[2]*v],cvSm(.12,.66,u)*.9+.5*(n3(x*.13+4,1,z*.13)-.5),.10+wz+.62*cvSm(-.06,-.42,b),FA[r*FW+c]);}
      for(let c=0;c<=SEG;c++){const o=(r*WW+c)*3,x=WP[o],y=WP[o+1],z=WP[o+2],a=Math.PI*c/SEG,st=cvSm(.60,.80,n3(p.s*.17+3,a*.9,7.5)),v=(.88+.24*n3(x*.11,y*.13,z*.11))*(1+.5*st);
        cvV(h.r,x,y,z,WN[o],WN[o+1],WN[o+2],[T[0]*v,T[1]*v*(1-.04*st),T[2]*v*(1-.12*st)],ns*(-.15+1.5*nf(x*.055+20,y*.055,z*.055,3))+.35*cvSm(.86,1,t),.16+wz*.8+.55*st,WA[r*WW+c]);}}
    const nr=r1-r0+1;for(let r=0;r<nr-1;r++){for(let c=0;c<COL;c++){const a=r*FW+c,d=a+FW;h.f.I.push(a,a+1,d,a+1,d+1,d);}for(let c=0;c<SEG;c++){const a=r*WW+c,d=a+WW;h.r.I.push(a,a+1,d,a+1,d+1,d);}}});
  const col=(i,v)=>cvTint(tr(i)).map(x=>x*v),rz=i=>cvSm(.55,.85,tr(i));
  // 岩：人が通る所は小さく、壁ぎわは大きく
  for(let k=0,n=Math.round(430*q);k<n;k++){const i=R()*N|0,p=S[i],u=sd()*(.2+.82*Math.sqrt(R())),e=Math.abs(u)>.80,[x,z]=xz(i,p.w*u),s=.14+Math.pow(R(),2.6)*(e?2.7:.62);_q.setFromEuler(_e.set((R()-.5)*.5,R()*6.28,(R()-.5)*.5));cvPut(at(i).r,cvRock(R()*6|0,s<.5),x,C.y(x,z)+s*.14,z,_q,s*(.8+.5*R()),s*(.75+.4*R()),s*(.8+.5*R()),col(i,.86+.3*R()),rz(i)*(R()<.5?.9:.2),.2+.35*R());}
  for(let k=0,n=Math.round(34*q);k<n;k++){const i=R()*N|0,[x0,z0]=xz(i,sd()*S[i].w*(.74+.26*R())),W=1.6+2.6*R();for(let j=0,m=7+(R()*9|0);j<m;j++){const a=R()*6.28,d=W*Math.sqrt(R()),x=x0+Math.cos(a)*d,z=z0+Math.sin(a)*d,s=(.16+.9*Math.pow(R(),2))*(1.25-d/W*.8);_q.setFromEuler(_e.set((R()-.5)*.8,R()*6.28,(R()-.5)*.8));cvPut(at(i).r,cvRock(R()*6|0,s<.6),x,C.y(x,z)+s*.1+(1-d/W)*.35*R(),z,_q,s*(.8+.5*R()),s*(.7+.4*R()),s*(.8+.5*R()),col(i,.86+.3*R()),rz(i)*(R()<.5?.9:.2),.2+.3*R());}}
  // 床から伸びる石、天井から下がる石、つながった柱
  for(let k=0,n=Math.round(80*q);k<n;k++){const i=R()*N|0,p=S[i],s=sd(),u=s*(.86+.14*R()),[x,z]=xz(i,p.w*u),h=(1.3+3.2*Math.pow(R(),1.6))*(1+.5*p.ch),c=col(i,1.02+.2*R());for(let j=0,m=1+(R()*4|0);j<m;j++){const a=R()*6.28,d=j?.5+1.3*R():0,H=j?h*(.2+.45*R()):h,X=x+Math.cos(a)*d*h*.3,Z=z+Math.sin(a)*d*h*.3;cvCone(at(i).r,X,C.y(X,Z)-.15,Z,H,H*(.17+.07*R()),1,c,rz(i)*.9*R(),R);}}
  for(let k=0,n=Math.round(120*q);k<n;k++){const i=R()*N|0,c0=clamp(Math.round(SEG*(.2+.6*R())),1,SEG-1),p=S[i],c=col(i,1.02+.2*R()),h=(1.2+4.2*Math.pow(R(),1.8))*(1+.8*p.ch);for(let j=0,m=1+(R()*4|0);j<m;j++){const w=wv(clamp(i+(j?Math.round((R()-.5)*3):0),0,N-1),clamp(c0+(j?Math.round((R()-.5)*2.4):0),1,SEG-1)),H=j?h*(.2+.5*R()):h;cvCone(at(i).r,w[0]+(R()-.5)*(j?1.2:0),w[1]+.5,w[2]+(R()-.5)*(j?1.2:0),H,H*(.13+.05*R()),-1,c,rz(i)*.9*R(),R);}}
  for(let k=0,n=26;k<n;k++){const i=k<14?idx(C.cs[1+k%5]+(R()-.5)*44):R()*N|0,s=R()<.5?0:1,a=.30+.16*R(),c0=Math.round(a/Math.PI*SEG),w=wv(i,s?SEG-c0:c0),b=C.y(w[0],w[2])-.4,h=w[1]+2.6-b;if(h>4)cvCone(at(i).r,w[0],b,w[2],h,(.75+.8*R())*(1+.5*S[i].ch),1,col(i,1.05),rz(i)*.8,R,true);}
  // 巣：壁から張った糸と、卵
  for(let k=0,n=Math.round(90*q);k<n;k++){const i=pk(.56,1),s=R()<.5?0:1,c0=Math.round((.30+.75*R())/Math.PI*SEG),w=wv(i,s?SEG-c0:c0),i2=clamp(i+Math.round((R()-.5)*7),0,N-1),[x,z]=xz(i2,(s?-1:1)*S[i2].w*(.84+.16*R()));if(R()<.72)cvWeb(at(i).r,w,[x,C.y(x,z)-.1,z],.10+.22*R(),col(i,.9));else{const v=wv(i2,s?SEG-c0-3:c0+3);cvWeb(at(i).r,w,v,.08+.18*R(),col(i,.9));}}
  const eg=(i,x,y,z,nx,ny,nz,r)=>{_cq2.setFromUnitVectors(_cu,_v2.set(nx,ny,nz).normalize());const v=.8+.4*R();cvEgg(at(i).g,x+nx*r*(ny>.9?.85:.42),y+ny*r*(ny>.9?.85:.42),z+nz*r*(ny>.9?.85:.42),r,_cq2,[1.25*v,(.36+.16*R())*v,.07*v],R);};
  for(let k=0,n=54;k<n;k++){const last=k>=30,i=last?pk(k&1?.90:.70,k&1?1:.82):pk(.40,1),p=S[i],s=sd(),m=Math.round((3+5*R())*(MOB?.75:1)),wl=R()<.45;let X=0,Y=0,Z=0;for(let j=0;j<m;j++){const r=(.45+.75*R())*(last?1.15:1);if(wl){const a=(.16+.5*R())/Math.PI*SEG|0,i2=clamp(i+Math.round((R()-.5)*4),0,N-1),w=wv(i2,s>0?a:SEG-a);eg(i,w[0],w[1],w[2],w[3],w[4],w[5],r*.8);X+=w[0]+w[3]*2;Y+=w[1]+w[4]*2;Z+=w[2]+w[5]*2;}else{const [x,z]=xz(i,s*p.w*(.86+.15*R())),x2=x+(R()-.5)*4,z2=z+(R()-.5)*4,y=C.y(x2,z2);eg(i,x2,y,z2,(R()-.5)*.3,1,(R()-.5)*.3,r);X+=x2;Y+=y+2;Z+=z2;}}
    src(i,X/m,Y/m,Z/m,[1,.36,.10],1.5+.25*m,3.2);if(k%2===0)halo.push([X/m,Y/m,Z/m,4.5,[.035,.012,.003]]);}
  // 水晶：壁ぎわの群れと、広間の大きな群れ
  const CC=[[.22,.80,1.0],[.60,.36,1.0],[.30,1.0,.86]];
  const cr=(i,x,y,z,D,h,n,c,k,r)=>{const T=new V3(...D).normalize(),A=new V3().crossVectors(T,Math.abs(T.y)>.9?new V3(1,0,0):_cu).normalize(),B=new V3().crossVectors(T,A);for(let j=0;j<n;j++){const a=j*2.4+R(),f=j?.25+.55*R():0,H=h*(j?.30+.50*R():1),d=j?h*(.07+.13*R()):0,ca=Math.cos(a),sa=Math.sin(a);cvCryst(at(i).g,x+(A.x*ca+B.x*sa)*d,y+(A.y*ca+B.y*sa)*d,z+(A.z*ca+B.z*sa)*d,[T.x+(A.x*ca+B.x*sa)*f,T.y+(A.y*ca+B.y*sa)*f,T.z+(A.z*ca+B.z*sa)*f],H,H*(.085+.045*R()),c,R);}
    src(i,x+T.x*h*.7,y+T.y*h*.7+.3,z+T.z*h*.7,c,k,r);halo.push([x+T.x*h*.5,y+T.y*h*.5,z+T.z*h*.5,h*1.5+1,c.map(v=>v*.055)]);};
  for(let k=0;k<50;k++){const i=k<40?pk(.13,.70):pk(.70,.95),p=S[i],s=sd(),c=CC[R()<.55?0:R()<.75?1:2],h=.7+1.5*R()*R()+.5*p.ch;if(R()<.30){const a=Math.round((.35+.9*R())/Math.PI*SEG),w=wv(i,s>0?a:SEG-a);cr(i,w[0]-w[3]*.2,w[1]-w[4]*.2,w[2]-w[5]*.2,[w[3],w[4],w[5]],h*1.1,Math.round(4+4*R()),c,1.7,3.4);}
    else{const [x,z]=xz(i,s*p.w*(.86+.13*R()));cr(i,x,C.y(x,z)-.1,z,[p.tz*s*.35,1,-p.tx*s*.35],h,Math.round(4+4*R()),c,1.6+h*.35,3.2+h*.4);}}
  [[1,-.80,3.4,0],[1,.88,2.6,1],[2,.90,10.5,0],[2,-.90,4.2,2],[2,.93,3.6,1],[3,-.92,11.5,1],[3,.88,4.6,0],[3,-.93,3.2,0],[4,.92,3.4,1],[2,-.97,7.5,2],[3,.97,8,0]].forEach(([g,u,h,c],j)=>{const i=idx(C.cs[g]+(j%3-1)*17),p=S[i],[x,z]=xz(i,p.w*u),s=Math.sign(u);cr(i,x,C.y(x,z)-.3,z,[p.tz*s*.3,1,-p.tx*s*.3],h,Math.round(9*(MOB?.8:1)),CC[c],3.4+h*.35,5.5+h*.7);});
  // 光るきのこ
  for(let k=0,n=64;k<n;k++){const i=pk(.05,.80),p=S[i],s=sd(),c=R()<.68?[.16,1.0,.60]:[.24,.62,1.0],[x,z]=xz(i,s*p.w*(.84+.16*R())),big=R()<.16;for(let j=0,m=Math.round((big?3:4+5*R())*(MOB?.8:1));j<m;j++){const X=x+(R()-.5)*2.6,Z=z+(R()-.5)*2.6;cvShroom(at(i).g,X,C.y(X,Z),Z,(big?.9+1.0*R():.16+.36*R()),c,R);}src(i,x,C.y(x,z)+(big?1.4:.6),z,c,big?1.5:.95,big?2.8:1.9);}
  AL.forEach((A,k)=>{const p=S[A.i],o=A.e*(p.w+4)*(1+A.d*.55),[x,z]=xz(A.i,o),y=p.y,t=tr(A.i);if(t>.62&&k&1){for(let j=0;j<4;j++)eg(A.i,x+(R()-.5)*3,y,z+(R()-.5)*3,(R()-.5)*.3,1,(R()-.5)*.3,.6+.5*R());src(A.i,x,y+2.4,z,[1,.36,.10],2.6,3.4);}else if(k%3===0&&t>.12)cr(A.i,x,y-.2,z,[p.tz*A.e*.2,1,-p.tx*A.e*.2],2.2+1.2*R(),6,CC[k%2],3,4.2);else{const c=[.16,1.0,.60];for(let j=0;j<5;j++)cvShroom(at(A.i).g,x+(R()-.5)*3.4,y-.1,z+(R()-.5)*3.4,.5+1.1*R(),c,R);src(A.i,x,y+1.7,z,c,2.0,3.2);}});
  // 広間とトンネルの、うすい明るさ
  C.cs.forEach((s,k)=>{const i=idx(s),p=S[i],c=k<1?[.95,.95,1]:k<2?[1,.88,.72]:k<4?[.42,.72,1]:[1,.50,.30];src(i,p.x,p.y+p.h*.62,p.z,c,[.55,.55,.85,.80,.70,.85][k],15);});
  for(let s=60;s<LN;s+=34){const i=idx(s),p=S[i],t=tr(i);if(p.ch<.5)src(i,p.x,p.y+p.h*.6,p.z,t<.3?[1,.88,.74]:t<.6?[.5,.74,1]:[1,.52,.34],.42,8);}
  // 2 つ目の広間：崩れた天井の穴から、外の光が差しこむ。下にがれきと草
  {const i=idx(C.cs[1]+3),w=wv(i,Math.round(SEG*.40)),lx=2.5,lz=-3,gy=C.y(w[0]+lx,w[2]+lz),n=18,P=[0,0,0],I=[],hr=3.4;UG.sh={x:w[0],z:w[2],y1:w[1]-.5,y0:gy,r0:hr*.9,r1:6.2,lx,lz,k:3.4,c:[.92,1.0,1.02]};
    const N_=new V3(w[3],w[4],w[5]),A=new V3().crossVectors(N_,new V3(1,0,0)).normalize(),B=new V3().crossVectors(N_,A);for(let k=0;k<=n;k++){const a=(k%n)/n*6.28319,q=hr*(.50+.95*n3(Math.cos(a)*2.3+4,Math.sin(a)*2.3,2.2));P.push(A.x*Math.cos(a)*q+B.x*Math.sin(a)*q,A.y*Math.cos(a)*q+B.y*Math.sin(a)*q,A.z*Math.cos(a)*q+B.z*Math.sin(a)*q);if(k)I.push(0,k,k+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xa9c3d2,fog:false,side:THREE.DoubleSide}));m.position.set(w[0]+w[3]*.9,w[1]+w[4]*.9,w[2]+w[5]*.9);m.userData.vrGlow=true;m.userData.ci=i;worldGroup.add(m);UG.wm.push(m);
    const h=w[1]-gy,cg=new THREE.CylinderGeometry(hr*.8,6.0,h,24,1,true);{const p=cg.attributes.position;for(let k=0;k<p.count;k++){const t=.5-p.getY(k)/h;p.setX(k,p.getX(k)+lx*t);p.setZ(k,p.getZ(k)+lz*t);}}const cm=new THREE.Mesh(cg,cvShaft());cm.position.set(w[0],gy+h/2,w[2]);cm.renderOrder=6;cm.userData.vrGlow=true;cm.userData.ci=i;worldGroup.add(cm);UG.wm.push(cm);halo.push([m.position.x,m.position.y,m.position.z,7,[.10,.115,.12]]);
    src(i,w[0]+lx,gy+1.6,w[2]+lz,[.86,.96,.98],1.7,7);src(i,w[0],w[1]-2,w[2],[.86,.96,1.0],1.6,5);
    for(let k=0;k<13;k++){const a=k/13*6.28319+.2*R(),q=hr*(.78+.35*R()),x=w[0]+(A.x*Math.cos(a)+B.x*Math.sin(a))*q,y=w[1]+(A.y*Math.cos(a)+B.y*Math.sin(a))*q,z=w[2]+(A.z*Math.cos(a)+B.z*Math.sin(a))*q,H=1.2+3.6*R()*R();cvCone(at(i).r,x+w[3]*.4,y+w[4]*.2+.5,z+w[5]*.4,H,H*.06+.05,-1,[.42,.50,.30],0,R);} // 穴のふちから下がる根
    for(let j=0;j<26;j++){const a=R()*6.28,d=5.4*Math.sqrt(R()),x=w[0]+lx+Math.cos(a)*d,z=w[2]+lz+Math.sin(a)*d,s=(.18+1.1*Math.pow(R(),2))*(1.2-d/8);_q.setFromEuler(_e.set((R()-.5)*.8,R()*6.28,(R()-.5)*.8));cvPut(at(i).r,cvRock(R()*6|0,s<.6),x,C.y(x,z)+s*.1,z,_q,s*(.8+.5*R()),s*(.7+.4*R()),s*(.8+.5*R()),col(i,1),0,.2);}
    nxCards('flower',46,()=>{const a=R()*6.28,d=6.4*Math.sqrt(R());return [w[0]+lx+Math.cos(a)*d,w[2]+lz+Math.sin(a)*d];},R,VR.on||QUEST?1.9:5);nxCards('reed',14,()=>{const a=R()*6.28,d=5*Math.sqrt(R());return [w[0]+lx+Math.cos(a)*d,w[2]+lz+Math.sin(a)*d];},R,VR.on||QUEST?1.4:3.6);}
  // 作業灯：入口から、2 つ目の広間まで。電線でつながっている
  const put=(m,x,y,z,fx,fz)=>m.at([x,y,z],[fz,-fx],[fx,fz]),lamp=(i,o,ah)=>{const p=S[i],[x,z]=xz(i,o),y=C.y(x,z),s=o<0?1:-1;let fx=-p.tz*s+p.tx*ah,fz=p.tx*s+p.tz*ah;const l=Math.hypot(fx,fz);fx/=l;fz/=l;const m=put(at(i).m,x,y,z,fx,fz);for(const [a,b] of [[-.5,.32],[.5,.32],[0,-.6]])m.beam([0,1.15,0],[a,0,b],.02,3);m.beam([0,1.0,0],[0,2.25,0],.025,13);m.beam([-.42,2.25,0],[.42,2.25,0],.025,13);
      const g=at(i).g;for(const a of [-.26,.26]){m.box(a-.19,2.18,-.10,a+.19,2.50,.06,13,47);m.box(a-.19,2.18,.05,a+.19,2.50,.055,3,16);const w=(X,Y,Z)=>[x+fz*X+fx*Z,y+Y,z-fx*X+fz*Z],o0=g.A.length;for(const [X,Y] of [[a-.165,2.205],[a+.165,2.205],[a+.165,2.475],[a-.165,2.475]])cvV(g,...w(X,Y,.062),fx,0,fz,[1,.86,.62],7,0,1);g.I.push(o0,o0+1,o0+2,o0,o0+2,o0+3);}
      src(i,x+fx*1.3,y+2.5,z+fz*1.3,[1,.77,.48],4.6,4.6);halo.push([x+fx*.2,y+2.35,z+fz*.2,2.5,[.34,.25,.14]]);};
  const e1=C.cs[1]+26;for(let s=9,k=0;s<e1;s+=14.5,k++){const i=idx(s),p=S[i];lamp(i,(k&1?-1:1)*Math.min(p.w*.80,17+4*(k%3)),.35);}
  for(const s of [-1,1])for(let i=1;i<idx(e1)-3;i+=3){const m=at(i).m.at([0,0,0],[1,0],[0,1]),P_=k=>{const p=S[k],[x,z]=xz(k,s*Math.min(p.w*.86,24)+.4*Math.sin(k*.9+s));return [x,C.y(x,z)+.05,z];};m.beam(P_(i),P_(i+3),.028,3);}
  // 入口の先のせまい所に、鉄の支え
  for(const s of [46,57,68,79,90]){const i=idx(s),p=S[i],m=at(i).m.at([0,0,0],[1,0],[0,1]),P_=a=>{const w=(p.w+4)*.86,h=p.h*.85;return [p.x-p.tz*Math.cos(a)*w,p.y-.5+Math.sin(a)*h,p.z+p.tx*Math.cos(a)*w];};for(let k=0;k<14;k++)m.beam(P_(k/14*Math.PI),P_((k+1)/14*Math.PI),.15,13);const [x,y,z]=P_(Math.PI/2);src(i,x,y-1,z,[1,.80,.55],2.6,4.2);halo.push([x,y-.4,z,1.7,[.24,.18,.10]]);const g=at(i).g,o=g.A.length;m.box(x-.35,y-.42,z-.12,x+.35,y-.2,z+.12,3,63);for(const [a,b] of [[-.3,-.1],[.3,-.1],[.3,.1],[-.3,.1]])cvV(g,x+a,y-.43,z+b,0,-1,0,[1,.88,.66],7,0,1);g.I.push(o,o+1,o+2,o,o+2,o+3);}
  // 発煙筒：先に入った隊が置いていった目じるし
  for(let s=e1+24,k=0;s<LN*.9;s+=41,k++){const i=idx(s),[x,z]=xz(i,(k&1?-1:1)*(4+3*R())),y=C.y(x,z);cvCryst(at(i).g,x,y+.06,z,[1,.12,R()-.5],.34,.034,[6,.9,.3],R);src(i,x,y+.5,z,[1,.20,.10],1.5,2.6);halo.push([x,y+.45,z,1.1,[.26,.045,.016]]);}
  // 野営地（壊せる物。二人プレイでも同じ所）
  {const pb=(n,s,o,a,k)=>{const i=idx(Math.max(0,s)),p=S[i],b=Math.min(0,s),[x,z]=xz(i,o);bk(n,x+p.tx*b,z+p.tz*b,Math.atan2(p.tx,p.tz)+a,k);};
   for(const [n,s,o,a] of [['mtent',12,-25,1.7],['mtent',23,-23,1.45],['mtent',9,24,-1.5],['sup',18,-16,.3],['sup',20.6,-17,-.1],['sup',4,-18,1.5],['sup',14,18,.2],['sup',16.2,19.6,1.2],['gen',25,21,2.8],['mast',19,27,.4],['sup',30,17,.1],['barr',38,-15.5,.25],['barr',38,15.5,-.25],['barr',-5,-6.5,.1],['barr',-5.4,-3.2,-.05],['barr',-5.4,3.2,.05],['barr',-5,6.5,-.1],['csign',39.5,-7.6,Math.PI],['csign',39.5,7.6,Math.PI]])pb(n,s,o,a);
   for(let k=0;k<4;k++)for(const e of [-1,1])pb('sbag',37.2-.45*k,e*(5.4+k*2.05),e*.12*k);
   const h=C.cs[1];for(const [n,s,o,a] of [['mtent',h-4,-24,1.6],['sup',h+3,-21,.2],['sup',h+5,-23,.9],['gen',h-9,22,-2.6],['sup',h-6,20,.5],['barr',h+18,-11,.1],['barr',h+18,11,-.1],['csign',h+20,-8.4,Math.PI],['csign',h+20,8.4,Math.PI]])pb(n,s,o,a);for(let k=0;k<3;k++)for(const e of [-1,1])pb('sbag',h+18-.4*k,e*(3.6+k*2.05),e*.12*k);}
  // 入口：外の景色と、差しこむ光
  {const p=S[0],bx=p.x-p.tx*MD,bz=p.z-p.tz*MD,m=new THREE.Mesh(new THREE.PlaneGeometry(64,32),new THREE.MeshBasicMaterial({map:cvSky(),color:0xb4b4b4,fog:false}));m.position.set(bx-p.tx*9,p.y+7.4,bz-p.tz*9);m.lookAt(p.x,p.y+7.4,p.z);m.userData.vrGlow=true;m.userData.ci=0;worldGroup.add(m);UG.wm.push(m);
   src(0,bx+p.tx*2,p.y+5,bz+p.tz*2,[.80,.92,1.08],6.5,8);src(0,p.x+p.tx*15,p.y+8,p.z+p.tz*15,[.74,.88,1.06],1.5,15);halo.push([bx+p.tx*2,p.y+4.5,bz+p.tz*2,15,[.085,.10,.115]]);}
  const gt=UGT();for(const n in BK)for(const t of BK[n].items){const y=C.y(t.x,t.z)+1.2;let a=0,b=0,c=0;for(const s of UG.src){const d2=(s.x-t.x)**2+(s.y-y)**2+(s.z-t.z)**2;if(d2>s.R2)continue;const q=1-d2/s.R2,e=q*q*s.k/(1+d2/s.r2)*.5;a+=s.c[0]*e;b+=s.c[1]*e;c+=s.c[2]*e;}t.tint=new THREE.Color(1+Math.min(9,a*gt[0]),1+Math.min(9,b*gt[1]),1+Math.min(9,c*gt[2]));}
  // 明るさを計算して、区画ごとの形にする
  groundMesh=null;ch.forEach((h,k)=>{const t=(k+.5)/K,am=[cvMix(.050,.044,t)+.020*cvSm(.6,.9,t),.046-.012*t,cvMix(.050,.030,t)+.022*cvSm(.2,.45,t)*(1-cvSm(.6,.8,t))],i0=k*CVN,i1=i0+CVN,L=UG.src.filter(s=>s.i>i0-s.R*.62-4&&s.i<i1+s.R*.62+4);
    cvBake(h.f,L,am);cvBake(h.r,L,am);h.o=[cvMesh(h.f,1),cvMesh(h.r,0),cvMesh(h.g,2)];if(h.m.I.length){const b=h.m,G={P:b.P,N:b.N,A:new Array(b.P.length/3).fill(1)};cvBake(G,L,am);const g=b.geo();g.setAttribute('aL',new THREE.BufferAttribute(G.L,3));const m=new THREE.Mesh(g,cvIron());m.renderOrder=-1;h.o.push(m);}h.o=h.o.filter(Boolean);if(QUEST){for(const m of h.o)worldGroup.add(m);if(!groundMesh)groundMesh=h.o[0];}h.f=h.r=h.g=h.m=null;h.i=i0+CVN/2;});
  UG.J=null;if(!QUEST)cvJoin(ch);
  const H=cvHalo(halo);if(H)worldGroup.add(H);UG.sp=cvSpore(MOB?170:320);worldGroup.add(UG.sp);
  for(let k=0;k<2;k++){const L=new THREE.PointLight(0xffffff,0,30.5,1.7);L.userData.realLin=true;worldGroup.add(L);UG.F.push({L,s:null,k:0});}}
const cvMix=(a,b,t)=>a+(b-a)*t;
// 毎コマ：遠い区画を隠し、いちばん近い明かり 2 つを、動く物を照らす本物の光にする（入れ替わるときは、弱めてから移す）
function cvFrame(){if(!UG.F.length)return;const T=REALU.time.x,dt=clamp(T-UG.t,0,.1),p=camera.position;UG.t=T;
  if(UG.n++%8===0||Math.abs(p.x-UG.px)+Math.abs(p.z-UG.pz)>6){UG.px=p.x;UG.pz=p.z;const i=CAVE.near(p.x,p.z).i;UG.ci=i/CAVE.smp.length;for(const h of UG.ch){const v=Math.abs(h.i-i)<100;for(const m of h.o)m.visible=v;}
    if(UG.J){const n=UG.ch.length,a=UG.ch.findIndex(h=>Math.abs(h.i-i)<100);let b=n-1;while(b>a&&Math.abs(UG.ch[b].i-i)>=100)b--;for(const m of UG.J){const S=m.userData.cvS;m.geometry.setDrawRange(S[a],S[b+1]-S[a]);}}for(const m of UG.wm)m.visible=UG.wn>0||Math.abs(m.userData.ci-i)<130;
    let a=null,b=null,A=0,B=0;for(const s of UG.src){const w=s.k/(1+((s.x-p.x)**2+(s.y-p.y)**2+(s.z-p.z)**2)/(s.r2*3));if(w>A){b=a;B=A;a=s;A=w;}else if(w>B){b=s;B=w;}}UG.w=[a,b];}
  if(UG.wn>0){const on=--UG.wn>0;for(const m of UG.wm)m.frustumCulled=!on;} // 奥で初めて見える物の計算式を、始めのうちに作っておく
  if(UG.sp){const u=UG.sp.material.uniforms,t=UG.ci||0,a=cvSm(.14,.34,t),b=cvSm(.55,.78,t);u.o.value.copy(p);u.c.value.setRGB(cvMix(cvMix(.050,.020,a),.20,b),cvMix(cvMix(.044,.120,a),.060,b),cvMix(cvMix(.036,.105,a),.014,b));u.s.value=VR.on?46:Math.max(16,renderer.domElement.height*.026);}
  const W=UG.w||[];for(const f of UG.F){const keep=W.includes(f.s);f.k=clamp(f.k+(keep?dt*2.5:-dt*4),0,1);if(!keep&&f.k<=0){const s=W.find(s=>s&&!UG.F.some(g=>g.s===s));if(s){f.s=s;f.L.position.set(s.x,s.y,s.z);f.L.color.setRGB(...s.c);f.L.updateMatrix();f.L.matrixWorld.copy(f.L.matrix);}}f.L.intensity=f.s?f.k*Math.min(2.2,cvPow(f.s)):0;}}
const cvPow=s=>s.k*.42*Math.min(1.5,s.r/3.4);

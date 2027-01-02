// ================= 弾が、壁・道・土・鉄・木・水に当たった所 =================
// 前は、どこに当たっても橙色のぼけた光だった。当たった物に合わせて、粉じんと破片、土のかたまり、火花、木くず、水しぶきを出す
// 1 回の当たりを、粉の板 1 枚（流れの計算の絵 fp/x/jet.webp。作り方は asset/fx/jet.c と pack_j.py）と、粒の板 13 枚で描く。動きは頂点の計算式。描画は全部で 1 回
// 時計、日なたの判定、地下の光は、敵のしぶき（part_spl.js）と同じ物を使う。見た目だけで、当たりと威力は変えない
const DUP=13,DUN=MOB?48:80,DU={m:null,a:null,b:null,e:null,w:3,up:0,sf:null};
// k：0 石（壁、道、岩）、1 土、2 鉄、3 木、4 水。d：粉の色、c：かけらの色（光が当たる前の色）、a：粉の濃さ、z：大きさ、t：消えるまでの秒
const DUC={road:{k:0,d:[.36,.345,.33],c:[.09,.09,.095],a:.75,z:.9,t:.8},pave:{k:0,d:[.46,.44,.41],c:[.30,.29,.27],a:.85,z:1,t:.9},rock:{k:0,d:[.34,.30,.26],c:[.20,.18,.16],a:.8,z:1,t:.9},cave:{k:0,d:[.80,.62,.45],c:[.32,.24,.17],a:.72,z:1,t:.9},wall:{k:0,d:[.5,.47,.43],c:[.4,.38,.35],a:.95,z:1,t:.95},
  yard:{k:1,d:[.20,.140,.090],c:[.085,.058,.036],a:.95,z:1.2,t:.9},soil:{k:1,d:[.135,.092,.058],c:[.055,.036,.022],a:.95,z:1.3,t:.95},turf:{k:1,d:[.125,.095,.055],c:[.045,.050,.018],a:.95,z:1.25,t:.9},sand:{k:1,d:[.40,.32,.23],c:[.15,.112,.074],a:.95,z:1.25,t:.95},
  iron:{k:2,d:[.22,.22,.22],c:[.16,.17,.17],a:.38,z:.75,t:.5},wood:{k:3,d:[.38,.28,.17],c:[.46,.31,.16],a:.6,z:.9,t:.75},leaf:{k:3,d:[.12,.17,.05],c:[.085,.17,.030],a:.18,z:.9,t:.8},cloth:{k:0,d:[.34,.33,.29],c:[.20,.20,.16],a:.35,z:.6,t:.5},wtr:{k:4,d:[.62,.68,.72],c:[.45,.52,.56],a:.9,z:1.35,t:.85},wet:{k:4,d:[.70,.74,.77],c:[.62,.68,.72],a:.95,z:1.05,t:.62},mud:{k:1,d:[.085,.062,.042],c:[.045,.031,.020],a:.75,z:1.05,t:.7}}; // wet・mud：雨の日の、ぬれた道と土
const DU_VS=`attribute vec4 aR,iP,iD,iC,iE,iS;attribute float aK;uniform float uT,uM;uniform vec4 uLp,uLd;uniform vec3 uLc;varying vec4 vP,vQ;varying vec3 vC,vX,vY,vS,vU,vH;
#include <fog_pars_vertex>
${FAR_LIT}
void main(){vec4 mvPosition=vec4(0.,0.,1.,1.);vP=vQ=vec4(0.);vC=vH=vec3(0.);vX=vec3(1.,0.,0.);vY=vec3(0.,1.,0.);vS=mat3(viewMatrix)*fSun;vU=viewMatrix[1].xyz;float t=uT-iD.w,life=iE.w,k=iE.z,S=iP.w;
 if(t>0.&&t<life){vec2 q=position.xy;vec3 A=normalize(iD.xyz),hd=iP.xyz-uLp.xyz,p;float hl=length(hd),u=t/life,px=uM/projectionMatrix[1][1];if(uLd.w>0.)vH=uLc*smoothstep(uLd.w-.10,uLd.w+.06,dot(hd/max(hl,.01),uLd.xyz))*clamp(1.-hl/uLp.w,0.,1.);
  vec4 r=fract(aR+iC.w*vec4(.731,.419,.573,.287));
  if(aK<.5){ // 粉：横から見た絵は壁や地面から立て、正面から見た絵はこちらへ向ける
   vec3 V=cameraPosition-iP.xyz;float L=length(V),f;V/=max(L,.01);f=dot(A,V);bool up=k>.5&&k<1.5||k>3.5,top=f>.74&&!up;float b=step(.5,fract(iC.w*7.7)),fl=fract(iC.w*13.1)<.5?-1.:1.,Q=S*1.55*(1.+.30*u);vec3 X,Y;
   if(top){float a=iC.w*6.2832;vec3 x=normalize(cross(abs(V.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.),V)),y=cross(V,x);X=x*cos(a)+y*sin(a);Y=y*cos(a)-x*sin(a);p=iP.xyz+A*S*(.12+.25*u)+(X*q.x*fl+Y*q.y)*Q*.5;}
   else{Y=normalize(A-V*f+1e-5);X=cross(Y,V);p=iP.xyz-A*.03*S+(X*q.x*fl*.5+Y*(q.y*.5+.5)*mix(1.,.72,f*f))*Q;}
   p+=vec3(.42,k>3.5?-1.6:up?-.35:.12,.20)*u*u*S;
   vec4 c=viewMatrix*vec4(p,1.);if(c.z<-.3){c.xyz*=1.-min(.6,(top?.5:.10)*S/L);mvPosition=c;}
   vP=vec4(q.x*.5+.5,q.y*.5+.5,7.*pow(u,.42),up?4.+b:b*2.+(top?1.:0.));vQ=vec4(0.,iE.y,iS.w*(1.-u)*(1.-u*u)*smoothstep(.5,1.8,L)*(1.+1.5*smoothstep(10.,42.,L)),k);vX=mat3(viewMatrix)*X*fl;vY=mat3(viewMatrix)*Y;vC=iC.rgb;
  }else{ // 粒：0 かけら、1 土のかたまり、2 火花、3 木くず、4 しずく
   float n=aK,ph=r.x*6.2832,g=k>1.5&&k<2.5?(n<8.5?2.:0.):k>2.5&&k<3.5?3.:k>3.5?4.:k>.5?1.:0.,th=g==1.?mix(.05,.75,r.y):g==4.?mix(.04,.6,r.y):mix(.15,1.35,pow(r.y,.8)),v=S*(g==2.?mix(5.,22.,r.z):g==1.?mix(2.2,7.4,r.z):g==4.?mix(2.6,8.,r.z):mix(1.8,8.5,r.z*r.z)),dr=g==2.?3.5:1.3,e=(1.-exp(-dr*t))/dr,lf=g==2.?life*(.25+.5*r.w):life;
   vec3 X=normalize(abs(A.y)<.9?vec3(-A.z,0.,A.x):vec3(0.,A.z,-A.y)),d=A*cos(th)+(X*cos(ph)+cross(A,X)*sin(ph))*sin(th);p=iP.xyz+d*v*e-vec3(0.,4.9*t*t*(g==2.?.6:1.),0.);
   if(t<lf){float fy=iE.x,al=1.-smoothstep(.75,1.,t/lf),z,w,W;
    if(g==2.){float s=max(0.,t-.020);vec3 o=iP.xyz+d*v*(1.-exp(-dr*s))/dr-vec3(0.,2.94*s*s,0.);p.y=max(p.y,fy+.02);vec3 h=(viewMatrix*vec4(p,1.)).xyz,y=(viewMatrix*vec4(o,1.)).xyz;
     if(h.z<-.3&&y.z<-.3){w=S*mix(.005,.011,r.w);W=max(w,-px*.8*h.z);al*=mix(1.,w/W,.35);vec2 f=h.xy-y.xy;float L=length(f);f=L>1e-4?f/L:vec2(0.,1.);vec3 c=q.x>0.?h:y;c.xy+=f*(q.x*W)+vec2(-f.y,f.x)*(q.y*W);mvPosition.xyz=c;vP=vec4(q.x*.5+.5,q.y,1.-t/lf,0.);vQ=vec4(3.,0.,al*(.45+.75*r.x),k);}
    }else{float gd=step(p.y,fy+.02);p.y=max(p.y,fy+.02);z=-(viewMatrix*vec4(p,1.)).z;vec3 a=normalize(r.xyz-.499),b=normalize(cross(a,vec3(.31,.9,.2)));float an=r.w*6.28+t*mix(8.,34.,r.x)*(1.-gd);X=b*cos(an)+cross(a,b)*sin(an);vec3 c=mix(a,vec3(a.x,.05,a.z),gd);
     w=S*(g==1.?mix(.018,.085,r.w*r.w):g==4.?mix(.010,.036,r.w*r.w):g==3.?mix(.008,.022,r.w):mix(.012,.055,r.w*r.w));W=max(w,px*.8*z);al*=mix(1.,w/W,.75)*smoothstep(.4,1.4,z)*(g==4.?1.-gd:1.);
     if(z>.3){float ln=g==3.?mix(2.5,6.5,r.z):1.;if(g==4.){mvPosition=viewMatrix*vec4(p,1.);mvPosition.xy+=q*W;}else mvPosition=viewMatrix*vec4(p+(X*q.x*ln+c*q.y*.66)*W,1.);
      vec3 N=normalize(cross(X,c));vP=vec4(q,r.xy);vQ=vec4(g==4.?2.:g==3.?4.:g==1.?5.:1.,iE.y,al,k);vC=mix(iS.rgb,iC.rgb,g==4.?0.:step(.72,r.z)*.6)*(g==4.?vec3(1.):(mix(F_GD,F_SK,N.y*.5+.5)+F_SC*iE.y*abs(dot(N,fSun))+vH*.35));}}}
  }
 }
 gl_Position=mvPosition.z<0.?projectionMatrix*mvPosition:vec4(2.,2.,2.,1.);
#include <fog_vertex>
}`,DU_FS=`${FAR_LIT}uniform sampler2D uJ;varying vec4 vP,vQ;varying vec3 vC,vX,vY,vS,vU,vH;
#include <fog_pars_fragment>
void main(){float al=vQ.z,ad=1.;vec3 c;
 if(vQ.x<.5){float f=min(floor(vP.z),7.),b=vP.z-f,h=min(f+1.,7.);vec2 u=vec2(clamp(vP.x,.02,.98),vP.w+clamp(1.-vP.y,.02,.98)),K=vec2(.125,1./6.);vec3 a=mix(texture2D(uJ,(u+vec2(f,0.))*K).rgb,texture2D(uJ,(u+vec2(h,0.))*K).rgb,b);al=min(al*smoothstep(.02,vP.w>3.5?.62:.9,a.r),.96);if(al<.008)discard;
  vec2 n=(a.gb-.5)*2.6;float z=sqrt(max(.08,1.-dot(n,n)));vec3 N=normalize(vX*n.x+vY*n.y+vec3(0.,0.,z));float nl=dot(N,vS),up=dot(N,vU)*.5+.5;
  c=vC*(mix(F_GD,F_SK,up)*(1.02+.45*up)+F_SC*vQ.y*(vQ.w>3.5?.55+.45*nl:max(0.,nl*.62+.38)*(1.-.18*a.r))+vH*(.07+.17*z));if(vQ.w>3.5)c=mix(c,F_SK*.7+F_SC*vQ.y*.35,.25);
 }else if(vQ.x<1.5){vec2 p=vP.xy;float d=max(max(p.x*.8+p.y*(.35+vP.z*.5),-p.x*(.5+.5*vP.w)+p.y*.75),-p.y*.95-p.x*.25)-.62;al*=clamp(.5-d/max(fwidth(d),.02),0.,1.);c=vC;
 }else if(vQ.x<2.5){float r=dot(vP.xy,vP.xy),z=sqrt(max(0.,1.-r));if(r>1.)discard;vec3 N=vec3(vP.xy,z);al*=clamp((1.-r)/max(fwidth(r),.02),0.,1.)*(.35+.5*r);c=mix(F_GD,F_SK,dot(N,vU)*.5+.5)*.8+F_SC*vQ.y*(.25+pow(max(dot(N,normalize(vS+vec3(0.,0.,1.))),0.),24.)*.9)+vH*(.1+.5*pow(z,12.));
 }else if(vQ.x<3.5){float x=vP.x;al*=(1.-vP.y*vP.y)*mix(.05,1.,x*x);c=mix(vec3(1.,.20,.03),vec3(1.,.70,.34),clamp(vP.z*1.2+x*.4-.5,0.,1.))*2.0;ad=.35;
 }else if(vQ.x<4.5){vec2 p=abs(vP.xy);float d=max(p.y-(1.-p.x*p.x*.75)*.85,p.x-1.);al*=clamp(.5-d/max(fwidth(d),.02),0.,1.);c=vC;
 }else{float d=length(vP.xy*vec2(.95,1.15))+.22*sin(vP.x*4.+vP.z*9.)*sin(vP.y*5.+vP.w*7.)-.78;al*=clamp(.5-d/max(fwidth(d),.03),0.,1.);c=vC*(.75+.5*clamp(vP.y*.5+.5,0.,1.));}
 if(al<.008)discard;gl_FragColor=vec4(c,1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*al,al*ad);
}`;
function duInit(){const P=[],K=[],R=[],I=[],g=new THREE.InstancedBufferGeometry(),F=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));for(let i=0;i<=DUP;i++){const r=[sbR(),(i+sbR())/DUP%1,sbR(),sbR()];for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,0);K.push(i);R.push(...r);}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);}
  F('position',P,3);F('aK',K,1);F('aR',R,4);g.setIndex(I);const b=DU.b=new THREE.InstancedInterleavedBuffer(DU.a=new Float32Array(DUN*20),20,1);b.setUsage(THREE.DynamicDrawUsage);['iP','iD','iC','iE','iS'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=0;g.userData.keep=true;DU.e=new Float32Array(DUN);
  const U=SB.m.material.uniforms,x=new THREE.DataTexture(new Uint8Array([0,128,128,255]),1,1,THREE.RGBAFormat);x.needsUpdate=true;
  const m=DU.m=new THREE.Mesh(g,farMat(DU_VS,DU_FS,{u:{uT:U.uT,uM:U.uM,uLp:U.uLp,uLd:U.uLd,uLc:U.uLc,uJ:{value:x}},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;m.matrixAutoUpdate=false;m.name='dust';scene.add(m);
  fetch('fp/x/jet.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{const t=new THREE.Texture(i);t.flipY=false;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;txFree(t,1);m.material.uniforms.uJ.value=t;x.dispose();}).catch(()=>{});}
function duClear(){rkClear();if(DU.e)DU.e.fill(0);DU.w=ACM.w=WBM.w=sparks.wm=3;if(DU.m)DU.m.visible=false;}
// 毎コマ（part_spl.js の sbDraw の終わりから）
function duDraw(){if(!DU.m){duInit();skInit();}const T=SB.T,m=DU.m;let n=0;for(let i=0;i<DUN;i++)if(DU.e[i]>T)n=i+1;if(DU.w>0||VR.warm>0){if(DU.w>0)DU.w--;if(!n){n=1;DU.a.fill(0,0,20);DU.up=1;}}m.visible=n>0;m.geometry.instanceCount=n;if(DU.up){DU.up=0;DU.b.needsUpdate=true;}return n;} // はじめに 1 回、見えない形で描いて、計算式を先に作る
function duAdd(x,y,z,nx,ny,nz,S,c,am){if(!DU.m)return;const e=DU.e,T=SB.T;let i=0,w=1e9;for(let j=0;j<DUN;j++){if(e[j]<=T){i=j;break;}if(e[j]<w){w=e[j];i=j;}}const a=DU.a,o=i*20,l=Math.hypot(nx,ny,nz)||1,v=.86+.28*sbR(),q=c.t*(.85+.3*sbR());
  a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=S*c.z;a[o+4]=nx/l;a[o+5]=ny/l;a[o+6]=nz/l;a[o+7]=T;a[o+8]=c.d[0]*v;a[o+9]=c.d[1]*v;a[o+10]=c.d[2]*v;a[o+11]=sbR();a[o+12]=c.k===4?y:Math.min(y,groundY(x+nx*.6,z+nz*.6));a[o+13]=sbSun(x+nx*.3,y+ny*.3+.05,z+nz*.3);a[o+14]=c.k;a[o+15]=q;a[o+16]=c.c[0];a[o+17]=c.c[1];a[o+18]=c.c[2];a[o+19]=c.a*(am||1);e[i]=T+q;DU.up=1;}
// 地面の材質：街は道・歩道・公園・庭、森と渓谷は地面の絵を作ったときの割合（草、土の道）から
function duGround(x,z){if(CAVE)return DUC.cave;if(seaAt(x))return DUC.wtr;
  if(TERR.on){if(MAPTYPE==='gorge'&&Math.abs(x-riverX(z))<8.3*(1+.18*Math.sin(z/23)))return DUC.wtr;const D=NXG.D;if(!D)return DUC.soil;const N=NXG.N,k=N/(2*(MAP+60)),o=(clamp((z+MAP+60)*k|0,0,N-1)*N+clamp((x+MAP+60)*k|0,0,N-1))*4;return D[o]>128?DUC.sand:D[o+1]>120?DUC.turf:DUC.soil;}
  for(const p of parks)if(x>p[0]&&x<p[0]+32&&z>p[1]&&z<p[1]+32)return DUC.turf;const m=v=>((v-ORG)%PITCH+PITCH)%PITCH,u=m(x),w=m(z);return u<RW-.2||w<RW-.2?DUC.road:MAPTYPE==='suburb'&&u>BS+.3&&w>BS+.3&&u<PITCH-2.3&&w<PITCH-2.3?DUC.yard:DUC.pave;}
const DUW={k:0,d:[0,0,0],c:[0,0,0],a:.95,z:1,t:.95},DU_BK={bwall:'pave',cwall:'pave',pole:'pave',planter:'pave',sbag:'sand',stump:'wood',flog:'wood',lpile:'wood',nboard:'wood',bench:'wood',sup:'wood',mtent:'cloth',tent:'cloth'};
function duSurf(hit,p){const b=hit.obj;switch(hit.kind){
  case 'ground':return duGround(p.x,p.z);case 'wall':return DUC.cave;case 'slab':return DUC.pave;
  case 'bld':{if(!b)return DUC.wall;if(b.insts)return b.obj?DUC.iron:DUC.wall;if(b.ty==='shed')return DUC.iron;const q=b.col,D=DUW.d,C=DUW.c;if(!q)return DUC.wall;D[0]=.24+q.r*.55;D[1]=.225+q.g*.55;D[2]=.205+q.b*.55;C[0]=q.r*.8;C[1]=q.g*.8;C[2]=q.b*.8;return DUW;} // 壁の色の粉
  case 'prop':return b&&b.kind==='scrap'?DUC.pave:DUC.iron;
  case 'bk':{const n=b&&b.d&&b.d.name;if(BK_WOOD[n])return n==='wfence'?DUC.wood:n==='hedgeW'||p.y-groundY(p.x,p.z)>2.3?DUC.leaf:DUC.wood;return DUC[DU_BK[n]||'iron'];}}
  return null;}
// 弾が当たったとき。S：大きさ m（小銃 .85）。近くでは小さく、遠くでは当たったのが分かるように少し大きくする
const _dun=new V3(),_dup=new V3();
function duHit(hit,p,d,S){if(!DU.m||!hit.kind||hit.kind==='enemy'||hit.kind==='corpse')return;const c=duSurf(hit,p);if(!c)return;const L=Math.hypot(p.x-camera.position.x,p.y-camera.position.y,p.z-camera.position.z);if(L>220)return;let n=_dun;const q=_dup.copy(p);
  if(hit.kind==='slab'){const s=hit.obj;n.set(0,Math.abs(p.y-s.top)<Math.abs(p.y-s.y0)?1:-1,0);}else if(hit.kind==='bk'||hit.kind==='prop'||hit.kind==='wall'||!hitNormal(hit,p,n))n.set(-d.x,Math.max(-.2,-d.y*.6+.15),-d.z);
  if(hit.kind==='ground'){if(c.k===4){const o=seaAt(p.x),y=o?-1.7:.07;q.addScaledVector(d,-clamp((p.y-y)/(d.y||-1),o?-60:0,30));q.y=y+.01;}else if(TERR.on||CAVE){const h=.8;n.set(groundY(p.x-h,p.z)-groundY(p.x+h,p.z),2*h,groundY(p.x,p.z-h)-groundY(p.x,p.z+h)).normalize();}}
  const w=WETU.value>0,k=2*(d.x*n.x+d.y*n.y+d.z*n.z),r=.22;S*=clamp(L/8,.5,1)*(1+clamp((L-10)/40,0,1.4));duAdd(q.x+n.x*.02,q.y+n.y*.02,q.z+n.z*.02,n.x+(d.x-k*n.x)*r,n.y+(d.y-k*n.y)*r,n.z+(d.z-k*n.z)*r,S,w&&c.k<2&&n.y>.5?c.k?DUC.mud:DUC.wet:c,(L>90?.8:1)*(w&&n.y<=.5?.6:1));}
// 当たった瞬間の小さな光（part_trc.js の trHit）は、鉄だけに残す
const duFlash=(hit,p)=>{const c=hit.kind==='enemy'||hit.kind==='corpse'?null:duSurf(hit,p);return !c?1:c.k===2?.8:c.k===0?.35:0;};
// 銃ごとの大きさ
const duS=(w,pel)=>pel>1?.5:w.model==='sr'?1.35:w.model==='hmg'?1.2:w.ex==='xr'?.6:.85;
// ---- 火花：前からある点の集まり（PSys の sparks。こわれた機械、車両が受けた傷、新しい武器など）を、ぼけた丸から、飛ぶ向きへのびた細い光の筋にする。数と動きはそのまま
const SK_VS=`attribute vec3 iP,iV,iC;uniform float uM;varying vec3 vC;varying vec2 vQ;
#include <fog_pars_vertex>
void main(){vec4 mvPosition=vec4(0.,0.,1.,1.);vQ=position.xy;vC=iC;
 if(iP.y>-999.){vec3 h=(viewMatrix*vec4(iP,1.)).xyz,o=(viewMatrix*vec4(iP-iV*.026,1.)).xyz;if(h.z<-.3&&o.z<-.3){vec2 f=h.xy-o.xy;float L=length(f),W=max(.012,-uM/projectionMatrix[1][1]*h.z*.8);f=L>1e-4?f/L:vec2(0.,1.);vec3 c=position.x>0.?h:o;c.xy+=(f*position.x+vec2(-f.y,f.x)*position.y)*W;mvPosition.xyz=c;vC*=smoothstep(.4,1.2,-h.z);}}
 gl_Position=mvPosition.z<0.?projectionMatrix*mvPosition:vec4(2.,2.,2.,1.);
#include <fog_vertex>
}`,SK_FS=`varying vec3 vC;varying vec2 vQ;
#include <fog_pars_fragment>
void main(){float I=max(vC.r,max(vC.g,vC.b)),x=vQ.x*.5+.5,a=(1.-vQ.y*vQ.y)*mix(.05,1.,x*x)*min(1.,I*1.6);if(a<.01)discard;vec3 c=vC/max(I,.01);c*=mix(vec3(1.),mix(vec3(1.,.42,.18),vec3(1.),min(1.,I*1.2)),step(c.b,c.r)); // 冷めると赤くなる（青い火花は、そのまま）
 gl_FragColor=vec4(mix(c,vec3(1.),.30*x*x*I)*2.,1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a*.35);
}`;
function skInit(){const s=sparks,g=new THREE.InstancedBufferGeometry(),A=(k,a)=>{const b=new THREE.InstancedBufferAttribute(a,3);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);return b;};s.wm=3;g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=1;g.userData.keep=true;
  scene.remove(s.pts);s.pts.geometry.dispose();s.pts.material.dispose();s.pa=A('iP',s.pos);s.ca=A('iC',s.col);const v=A('iV',s.vel),B=[s.pa,s.ca,v];
  const m=s.pts=new THREE.Mesh(g,farMat(SK_VS,SK_FS,{u:{uM:SB.m.material.uniforms.uM},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));m.frustumCulled=false;m.renderOrder=5;m.matrixAutoUpdate=false;m.name='spark';scene.add(m);
  s.update=function(dt){PSys.prototype.update.call(this,dt);let n=0;if(this.active){const L=this.life;for(let i=this.max;i--;)if(L[i]>0){n=i+1;break;}v.needsUpdate=true;}else this.i=0;if(this.wm>0||VR.warm>0){if(this.wm>0)this.wm--;n=Math.max(n,1);}g.instanceCount=n;m.visible=n>0;for(const b of B)b.updateRange.count=n*3;};}

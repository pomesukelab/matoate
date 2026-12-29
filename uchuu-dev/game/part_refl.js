// ================= 窓に映る向かいの街（スマホと PC） =================
// 前の窓ガラスは、空と地面のぼけた色だけを映していた。上から見た街の地図（1 マス 1.25 m。壁の色と、屋上の高さ）を作っておき、近くの窓では、折り返した視線をその地図の上でたどって、
// 向かいのビルや家、道を映す。歩くと、映りも奥行きどおりに動く。ガラス 1 枚ごとに向きをほんの少し変えて、映りをずらす。
// 地図は、街を作り終えたときと、建物がこわれたあとに作り直す（1〜2 ミリ秒）
const RFL={N:512,S:640,t:{value:null},k:{value:new THREE.Vector4(0,640,191.25,0)},key:'',at:0};
function rfBake(){const F=RFL,N=F.N,c=N/F.S;if(!F.t.value){const t=F.t.value=new THREE.DataTexture(new Uint8Array(N*N*4),N,N,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;}
  const D=F.t.value.image.data;D.fill(0);let n=0;for(const b of buildings){const y=b.top===undefined?b.h:b.top;if(b.state||!(y>2.4)||(b.hp===Infinity&&!b.solid&&b.noClimb))continue;
    const m=b.rb&&b.rb.material,w=m&&(b.ty==='glass'?[.30,.40,.50]:bfWall(Array.isArray(m)?m[0]:m)),k=b.ty==='brick'?.45:b.ty==='office'||b.ty==='glass'?.5:.6,q=b.col?[b.col.r,b.col.g,b.col.b]:[.55,.52,.47],C=[0,1,2].map(i=>clamp(Math.round(Math.sqrt(w?w[i]*q[i]/k:q[i]*.9)*255),0,255)),H=clamp(Math.round(y/F.k.value.z*255),1,255);
    const x0=Math.round((b.minX+F.S/2)*c),x1=Math.round((b.maxX+F.S/2)*c),z0=Math.round((b.minZ+F.S/2)*c),z1=Math.round((b.maxZ+F.S/2)*c);
    for(let z=Math.max(0,z0);z<Math.min(N,Math.max(z1,z0+1));z++)for(let x=Math.max(0,x0),o=(z*N+x)*4;x<Math.min(N,Math.max(x1,x0+1));x++,o+=4)if(D[o+3]<H){D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=H;}n++;}
  F.t.value.needsUpdate=true;F.k.value.x=n?1:0;F.k.value.w=MAPTYPE==='suburb'?1:0;return n;}
function rfTick(){const F=RFL,t=performance.now();if(VR.on||QUEST||CAVE||!GRIDMAP[MAPTYPE]){F.k.value.x=0;F.key='';return;}if(t<F.at)return;F.at=t+900;let n=0;for(const b of buildings)if(b.state)n++;const k=SV.run+'/'+buildings.length+'/'+n;if(k!==F.key){F.key=k;rfBake();}}
// 計算式。P 窓の場所、N 窓の向き、V 見る向き、px 窓での 1 画素の大きさ（m）、ds 目からの距離
const RFLS=`
uniform sampler2D rfT;uniform vec4 rfK;
vec4 rfCity(vec3 P,vec3 N,vec3 V,float px,float ds,vec3 sC,vec3 am){
 vec3 R=reflect(V,N);R/=max(length(R.xz),.04);vec2 d=R.xz/rfK.y,o=(P.xz+N.xz*1.4)/rfK.y+.5;float t=1.6,p=0.,h=0.;vec4 c=vec4(0.);
 for(int i=0;i<11;i++){c=textureLod(rfT,o+d*t,0.);h=c.a*rfK.z;if(P.y+R.y*t<h)break;p=t;t=t*1.3+1.5;}
 if(P.y+R.y*t>=h){ // 建物に当たらない：下向きなら道、上向きなら空のまま
  if(R.y>-.004)return vec4(0.);t=P.y/-R.y;if(t>130.)return vec4(0.);vec2 q=P.xz+R.xz*t;vec3 g=rfK.w>.5?mix(vec3(.17,.20,.10),vec3(.16),smoothstep(5.,9.,t)):mix(vec3(.36,.35,.32),vec3(.15),smoothstep(3.4,3.7,t));
  return vec4(g*(.8+.4*rbN(q*.6))*(sC*max(realSunDir.y,0.)*.8+am),smoothstep(130.,70.,t));}
 for(int i=0;i<4;i++){float m=(p+t)*.5;vec4 q=textureLod(rfT,o+d*m,0.);if(P.y+R.y*m<q.a*rfK.z){t=m;c=q;}else p=m;}
 h=c.a*rfK.z;vec2 a=o+d*t,b=o+d*p;float n=1./512.,y=P.y+R.y*t;bool X=textureLod(rfT,vec2(a.x,b.y),0.).a*rfK.z>y;
 // 壁の面は、マスの境目にある
 if(X)t=((d.x>0.?floor(a.x/n):ceil(a.x/n))*n-o.x)/d.x;else t=((d.y>0.?floor(a.y/n):ceil(a.y/n))*n-o.y)/d.y;t=max(t,.5);y=P.y+R.y*t;
 vec3 Q=vec3(P.x+R.x*t,y,P.z+R.z*t),fn=X?vec3(-sign(d.x),0.,0.):vec3(0.,0.,-sign(d.y));float u=X?Q.z:Q.x,f=px/ds*(ds+t*length(vec3(R.x,R.y,R.z)));
 vec3 al=c.rgb*c.rgb;float sl=max(dot(fn,realSunDir),0.);
 #ifdef USE_FOG
 if(gHp.w>0.&&sl>0.){vec2 fo=Q.xz+gHp.xy*1.9+fn.xz*1.3;sl*=1.-smoothstep(.1,1.5,texture2DLodEXT(gHt,vec2(fo.x,-fo.y)*gHp.w+.5,0.).r-y-gHp.z*1.9);}
 #endif
 // 窓のならび（階の高さ 3.4 m）と、屋上のふち
 vec2 w=vec2(u/2.7,y/3.4),e=abs(fract(w)-vec2(.5,.56));float gy=f/3.4+.02,gx=f/2.7+.02,wi=smoothstep(.31+gx,.31-gx,e.x)*smoothstep(.25+gy,.25-gy,e.y)*step(y,h-1.);wi=mix(wi,.31,smoothstep(.5,1.4,f));
 vec3 L=(al*(sC*sl+am*(.55+.45*smoothstep(0.,14.,y))))*(1.-.14*smoothstep(1.,.7,h-y));
 L=mix(L,vec3(.035,.045,.055)*(.6+.8*rbH(floor(w)))+am*(.10+.14*rbH(floor(w)+3.7)),wi);
 L+=vec3(.95,.62,.33)*(wi*rNight.x*.35*step(.74,rbH(floor(w)+1.3)));
 return vec4(L,smoothstep(150.,90.,t));}
`;

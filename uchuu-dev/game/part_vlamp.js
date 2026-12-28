// ================= 車両の前照灯と尾灯 =================
// 夕方・夜・雨の作戦で、人が乗っている車両だけ点く。灯りのにじみと、前へのびる薄い光の筋を、1 つの形・1 回の描画で描く。ブレーキをかけると尾灯が明るくなる
// 道や壁は照らさない（夜の足もとは、隊員のヘッドランプが照らす）。にじみは控えめに：大きくすると「光りすぎ」に見える
// h 前照灯、t 尾灯：車体の中の場所 [左右, 高さ, 前後]。r＝灯りの半径
const VHL={m:null,n:0,K:{tank:{h:[1.485,1.24,3.17],t:[1.56,1.27,-3.55],r:.07},scout:{h:[.535,1.005,2.21],t:[.93,1.235,-2.25],r:.09},apc:{h:[.88,1.505,3.13],t:[1.06,1.425,-3.60],r:.07},mlrs:{h:[.96,.945,4.00],t:[1.13,1.07,-3.71],r:.09}}};
function vhlMake(){const N=24,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  for(const k of ['A','D','C']){const a=VHL[k]=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,a);}g.instanceCount=0;
  const m=VHL.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,uniforms:{uH:{value:new V3()}},
    // iA＝場所と大きさ、iD＝向きと長さ（0 なら、にじみ）、iC＝色と強さ
    vertexShader:`attribute vec4 iA,iD,iC;uniform vec3 uH;varying vec3 vU,vC;
void main(){vec3 E=uH-iA.xyz;float d=length(E);E/=max(d,.01);vec3 P;float f=iC.a*exp(-d*.007);
 if(iD.w>0.){float t=position.y*.5+.5;P=iA.xyz+iD.xyz*t*iD.w;vec3 S=cross(iD.xyz,uH-P);S/=max(length(S),.01);P+=S*position.x*(iA.w+t*iD.w*.13);f*=1.-smoothstep(.72,.97,abs(dot(E,iD.xyz)));vU=vec3(position.x,t,1.);}
 else{vec3 X=normalize(vec3(E.z+.0001,0.,-E.x)),Y=cross(E,X);f*=smoothstep(-.05,.5,dot(E,iD.xyz));P=iA.xyz+E*.10+(X*position.x+Y*position.y)*iA.w*(1.+d*.012);vU=vec3(position.xy,0.);}
 vC=iC.rgb*f;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader:`varying vec3 vU,vC;void main(){float a;if(vU.z>.5){float x=1.-vU.x*vU.x,t=1.-vU.y;a=x*x*t*t*t*smoothstep(0.,.05,vU.y);}else{float r=length(vU.xy),h=max(0.,1.-r);a=exp(-r*r*46.)+h*h*h*.16;}if(a<.002)discard;gl_FragColor=vec4(vC*a,1.);}`}));
  m.frustumCulled=false;m.renderOrder=7;m.name='vlamp';scene.add(m);}
function vhlPut(p,s,d,l,r,g,b,a){const o=VHL.n++*4;if(o>=96)return;VHL.A.array.set([p.x,p.y,p.z,s],o);VHL.D.array.set([d.x,d.y,d.z,l],o);VHL.C.array.set([r,g,b,a],o);}
function vhlFrame(dt){if(!VHL.m)vhlMake();VHL.n=0;const w=WEATHER[WX],g=VHL.m.geometry;if(w&&w.pools&&!CAVE)for(const [v,T] of VTanks){const K=VHL.K[v.kind];if(!K||v.dead||!(VEH.cur===v||coAboard(v))){T.vhS=null;continue;}
    const ac=T.vhS==null||!dt?0:(Math.abs(T.vhS)-Math.abs(v.spd))/dt;T.vhS=v.spd;T.vhB=(T.vhB||0)+((ac>1.2&&Math.abs(v.spd)>.4?1:0)-(T.vhB||0))*Math.min(1,dt*10);
    T.body.updateWorldMatrix(true,false);const M=T.body.matrixWorld,F=_w1.setFromMatrixColumn(M,2).normalize(),B=_w2.copy(F).negate(),k=VR.on?.62:1,n=w.night?1:.72;
    for(const s of [1,-1]){const p=_w3.set(K.h[0]*s,K.h[1],K.h[2]).applyMatrix4(M);vhlPut(p,.62,F,0,1,.90,.74,1.5*k*n);vhlPut(p,K.r,F,11,1,.90,.74,(w.night?.085:w.rain?.075:.04)*k);
      p.set(K.t[0]*s,K.t[1],K.t[2]).applyMatrix4(M);vhlPut(p,.42*(1+.25*T.vhB),B,0,1,.07,.03,(.85+1.5*T.vhB)*k*n);}}
  const n=Math.min(24,VHL.n);if(n||g.instanceCount){for(const q of ['A','D','C']){VHL[q].updateRange.count=n*4;VHL[q].needsUpdate=true;}VHL.m.material.uniforms.uH.value.copy(camera.position);}g.instanceCount=n;}

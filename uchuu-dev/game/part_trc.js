// ================= 弾の見え方 =================
// 銃の種類ごとに描き分ける：光る弾（突撃銃、機関銃）、冷めていく熱い粒（散弾）、燃える火の粉（ドラゴン）、空気の輪を残す速い弾（狙撃銃）、煙を引く重い弾（スラッグ、バースター、機関砲）、緑の針（パイル）。
// 画面の中での大きさには、上と下の限りがある（遠くでも見えて、照準器をのぞいたときも的をかくさない）。
// 線にはしない：弾 1 つを、明るい頭と、すぐ細く暗くなる短い尾で描く。真後ろから見ると、遠ざかる光の点になる。
// 弾の速さ、当たる時刻、威力は shoot() のまま。ここは見た目だけ。全部を 1 つの形（板の集まり）にまとめて、描画は 1 回。スマホ、PC、VR で同じ物を使う
const TRMAX=420,TRC={m:null,b:null,a:null,n:0,w:3,k:1,r:1,i:1,z:1,fi:0,sq:0,fx:[],end:[],s:7};
const trR=()=>(TRC.s=TRC.s*16807%2147483647)/2147483647; // 見た目だけの乱数（ゲームの乱数の並びを変えない）
// k 0：光る弾 2：燃える弾。r：光の半径 m、L：尾の長さ m、c：色（光の量）、h：まわりの光の強さ、i：芯の強さ、w：芯の白さ、tw：尾の先の太さ（頭を 1 として）
// ev：何発に 1 発が明るい弾か（ほかは小さく暗い）。cl：飛ぶうちに冷めて赤くなる距離 m。fl：ちらつき
// rg：通ったあとに残る空気の輪 [間隔 m, はじめの半径, 終わりの半径, 秒数, 濃さ]。sm：煙 [間隔 m, はじめの半径, 終わりの半径, 秒数, 濃さ]。sp：1 m ごとの火花の数
// ht：当たった所の光の大きさ m。rc：浅い角度で当たったときに、はねる割合。pn：相方の画面で見せる粒の数と散らばり
const TRL={
  // 光る弾が、短い尾を引いて飛ぶ
  HR:{r:.46,L:2.6,c:[1,.40,.07],h:4,i:8,w:.72,rc:.3},
  HN:{r:.33,L:1,c:[1,.24,.03],h:3.8,i:5.5,w:.5,rc:.15},
  TD:{r:.40,L:3.2,c:[.45,.62,1.25],h:3,i:8,w:.85,rc:.3},
  BW:{r:.58,L:3.4,c:[1.25,.10,.04],h:4.2,i:8,w:.55,ev:3,rc:.4},
  VC:{r:.50,L:2.8,c:[1.2,.27,.04],h:3.8,i:7.5,w:.65,ev:3,rc:.25},
  // 速い弾。細く光り、通ったあとに空気の輪が残る
  FC:{r:.36,L:4,c:[.28,.62,1.3],h:3.2,i:8.5,w:.85,rg:[11,.06,.30,.18,.30]},
  LS:{r:.48,L:6,c:[.16,.75,1.3],h:3.8,i:12,w:.9,rg:[7,.10,.74,.38,.72],ht:1.4},
  QS:{r:.40,L:4.6,c:[.40,.75,1.3],h:3.2,i:9,w:.9,rg:[9,.08,.48,.25,.55]},
  HV:{r:.70,L:11,c:[1.3,.16,.85],h:4.6,i:16,w:.85,rg:[5,.20,1.3,.60,.75],v:900,ht:2.6},
  SP:{r:.36,L:3.4,c:[.20,1.15,.38],h:3.2,i:8,w:.8,rg:[14,.06,.32,.20,.35]},
  // 散弾。熱い鉄の粒が、飛ぶうちに冷めて赤く暗くなる
  BS:{r:.25,L:.6,c:[1.1,.50,.14],h:3.6,i:7.5,w:.8,cl:46,pn:[5,.07]},
  WH:{r:.21,L:.5,c:[1.1,.58,.10],h:3.4,i:6,w:.75,cl:34,pn:[7,.12]},
  AS:{r:.23,L:.6,c:[1.1,.42,.06],h:3.4,i:6,w:.7,cl:40,pn:[4,.075]},
  // 火の散弾。燃える粒が、ちらつきながら火の粉をこぼす
  DB:{k:2,r:.46,L:1.8,c:[1.2,.26,.03],h:5,i:4.5,w:.4,cl:60,sp:.10,fl:.5,pn:[5,.085]},
  // 重い弾。煙を引く
  SL:{r:.62,L:2.2,c:[1.2,.30,.05],h:4.3,i:10,w:.7,sm:[2.4,.16,.62,.7,.6],sp:.08,ht:1.5},
  XR:{r:.52,L:1.5,c:[1.25,.20,.02],h:4.3,i:7,w:.5,sm:[2.8,.13,.46,.5,.5],sp:.05},
  APC:{r:.80,L:4,c:[1.25,.30,.04],h:4.5,i:11,w:.7,sm:[4.5,.22,.8,.6,.5],ht:0},
  // 貫通弾。緑の針
  PL:{r:.40,L:5,c:[.22,1.2,.14],h:3.6,i:10,w:.8,rg:[16,.06,.34,.2,.30]},
  // 戦車などの機銃、自動の銃、味方の銃（自分の弾より控えめに）
  MG:{r:.54,L:4,c:[1.3,.19,.03],h:4.2,i:9,w:.6,ev:2,rc:.4},
  TG:{r:.36,L:2.2,c:[.95,.85,.10],h:3.1,i:6,w:.7},
  ar:{r:.34,L:2.2,c:[1,.36,.08],h:2.6,i:4.5,w:.6,rc:.12},
  sg:{r:.20,L:.6,c:[1,.48,.14],h:2.6,i:4.5,w:.7,cl:46,v:200},
  sr:{r:.36,L:4.4,c:[.28,.70,1.2],h:2.6,i:5.5,w:.85,v:520,rg:[14,.06,.34,.22,.3]},
  LG:{r:.46,L:7,c:[.35,.62,1.4],h:3.6,i:10,w:.9,v:900}, // 雷撃は、相方の画面では、速い青白い弾で見せる
  ric:{r:.25,L:1.6,c:[1,.30,.04],h:3,i:5,w:.5,cl:30,v:150},
};
for(const k in TRL){const l=TRL[k];l.k=l.k||0;l.tw=l.tw||.35;l.fl=l.fl||.12;l.id=k;}
const trLook=w=>w.tl||(w.tl=TRL[w.model==='hmg'?'MG':w.series]||TRL[w.model]||TRL.HR);
function trInit(){
  const g=new THREE.InstancedBufferGeometry(),b=TRC.b=new THREE.InstancedInterleavedBuffer(TRC.a=new Float32Array(TRMAX*16),16,1);b.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  ['iA','iB','iC','iD'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=0;g.userData.keep=true;
  // iA：頭の場所と光の半径、iB：尾の場所と尾の先の太さ（輪では、弾の向きと輪の太さ）、iC：色と、後ろを隠す強さ、iD：種類、芯の強さ、ちらつきの種、芯の白さ
  const m=TRC.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uM:{value:.026},uT:{value:0},uV:{value:0},uR:{value:4.5},uN:{value:0},uX:{value:new THREE.Vector2(.06,.04)},uF:{value:new THREE.Vector2(.5,2.6)}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,
    vertexShader:`attribute vec4 iA,iB,iC,iD;uniform float uM,uR,uN;uniform vec2 uF,uX;varying vec4 vP,vC,vD;varying float vK;
void main(){float K=iD.x;vC=iC;vD=iD;vP=vec4(0.);vK=34.;gl_Position=vec4(2.,2.,2.,1.);vec3 h=(viewMatrix*vec4(iA.xyz,1.)).xyz;
 if(K==0.||K==2.){vec3 t=(viewMatrix*vec4(iB.xyz,1.)).xyz;const float N=-.15;
  if(h.z<N||t.z<N){if(t.z>N)t=mix(h,t,(h.z-N)/(h.z-t.z));else if(h.z>N)h=mix(t,h,(t.z-N)/(t.z-h.z));
   float P=projectionMatrix[1][1],a=-h.z,b=-t.z,m=uM/P,rh=clamp(iA.w/(a+uN),m,mix(uX.x,uX.y,smoothstep(2.5,6.,P))/P),rt=min(max(iA.w/(b+uN),m),rh*3.);vec2 p=h.xy/a,e=p-t.xy/b;float L=length(e);e=L>1e-5?e/L:vec2(1.,0.);L=min(L,rh*9.);
   float w=iB.w*rt/rh,q=min(L/(rh*4.),1.);bool H=position.x>0.;vec2 o=vec2(H?rh:-max(L,rh),position.y*rh*(H?1.:mix(1.,w,q)));
   p+=e*o.x+vec2(-e.y,e.x)*o.y;float d=H?a:b;vec4 c=projectionMatrix*vec4(p*d,-d,1.);gl_Position=vec4(c.xyz/c.w,1.);vP=vec4(o/rh,L/rh,w);vK=mix(14.,34.,clamp(rh/m*.8-.8,0.,1.));vC*=smoothstep(uF.x,uF.y,a);}
 }else if(h.z<-.4){vec2 q=position.xy;vec3 o=vec3(q,0.);
  if(K==1.){vec3 v=-normalize(h),n=mat3(viewMatrix)*iB.xyz;n*=dot(n,v)<0.?-1.:1.;n=normalize(n+v*.4);vec3 X=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.)));o=X*q.x+cross(n,X)*q.y;}
  else{vec3 v=mat3(viewMatrix)*iB.xyz;float l=length(v.xy);vec2 e=l>1e-4?v.xy/l:vec2(1.,0.);o=vec3(e*q.x+vec2(-e.y,e.x)*q.y,0.);h+=v*(iB.w*q.x);}
  gl_Position=projectionMatrix*vec4(h+o*iA.w,1.);vP=vec4(q,iB.w,0.);vC*=smoothstep(1.2,K==1.?uR:4.5,-h.z)*(1.-smoothstep(.15,.34,iA.w/-h.z*projectionMatrix[1][1]));}
}`,
    fragmentShader:`uniform float uT,uV;varying vec4 vP,vC,vD;varying float vK;
void main(){float K=vD.x,a;vec3 c;
 if(K<.5||(K>1.5&&K<2.5)){float s=clamp(-vP.x/max(vP.z,.001),0.,1.),f=1.-s;vec2 q=vP.xy+vec2(s*vP.z,0.),r=vP.xy;f*=f*f;
  if(K>1.){float n=1.12+.36*(sin(vP.x*3.1+vD.z*19.+uT*41.)*sin(vP.y*3.7-vD.z*31.+uT*33.)+.6*sin(vP.x*6.7-uT*57.+vD.z*7.)*sin(vP.y*7.3+uT*49.));q*=n;r*=n;}
  float e=length(q)/mix(.40,vP.w,s),h=max(0.,1.-length(r)),t=max(0.,1.-e),o=exp(-dot(r,r)*vK)+exp(-e*e*7.)*f*.26;h*=h;t*=t*f;float g=h+t*.75*(1.-h);if(uV>.5)g*=g*1.2;
  c=vC.rgb*g+mix(vC.rgb/max(max(vC.r,vC.g),max(vC.b,.001)),vec3(1.),vD.w)*o*vD.y;a=min(1.,(g*1.1+o)*vC.a);
 }else{float d=length(vP.xy);
  if(K<1.5){float r=(d-.80)/vP.z;a=exp(-r*r)*step(d,1.)*vC.a;c=vC.rgb*a;a*=vD.w;}
  else{float g=max(0.,1.-d*d);a=g*g*vC.a;c=vC.rgb*a;}}
 if(a<.002&&max(c.r,max(c.g,c.b))<.002)discard;gl_FragColor=vec4(c,a);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}));
  m.frustumCulled=false;m.visible=false;m.renderOrder=5;m.matrixAutoUpdate=false;scene.add(m);
  for(let i=0;i<170;i++)TRC.fx.push({k:0,t:1,T:0,x:0,y:0,z:0,dx:0,dy:0,dz:0,vx:0,vy:0,vz:0,r0:0,r1:0,g:0,c:null,a:0,l:null});}
function trPut(ax,ay,az,ar,bx,by,bz,bw,r,g,b,cv,k,i,sd,w){if(TRC.n>=TRMAX)return;const a=TRC.a,o=TRC.n++*16;a[o]=ax;a[o+1]=ay;a[o+2]=az;a[o+3]=ar;a[o+4]=bx;a[o+5]=by;a[o+6]=bz;a[o+7]=bw;a[o+8]=r;a[o+9]=g;a[o+10]=b;a[o+11]=cv;a[o+12]=k;a[o+13]=i;a[o+14]=sd;a[o+15]=w;}
// 全体の大きさと光り方。銃ごとの違いは TRL、全部をまとめて変えるときはここ。「光りすぎです」「球の軌道がまだ大きいです」と 2 回言われて小さくしたので、大きくしない
// r：光の粒の大きさ、l：尾の長さ、w：尾の先の太さ、m：いちばん小さいときの半径（画面の高さの半分を 1 として）、x：すぐ前にあるときの、いちばん大きい半径 [ふつう, のぞいているとき]、o：輪と煙の太さ
// h：まわりのにじむ光、i：芯、c：後ろの絵を隠す強さ、g：空気の輪の濃さ、s：煙の濃さ、p：芯の白さ（小さい粒は、芯そのものに銃の色を残す）
const TRP={r:.30,l:.45,w:.7,m:.012,x:[.055,.035],o:.45,h:.15,i:.24,c:.45,g:.34,s:.6,p:.6},TRV={r:.36,l:.45,w:.7,m:.0038,x:[.05,.03],o:.45,h:.22,i:.45,c:.75,g:.4,s:.6,p:.75};let TRG=TRP; // TRP：スマホと PC（あとで、にじむ光が足されるので弱くする）　TRV：VR（足されない。照準の輪に重なるので、少し強くする）
// 何にも当たらずに射程の端で終わる弾（end）は、急に消えて見えないよう、終わりの 2 割で小さく暗くなる
const trEnd=(s,L)=>Math.max(0,Math.min(1,(L-s)/(L*.2)));
// 弾 1 つを描く。a から d の向きへ s m 進んだ所に頭、そこから尾。sc：大きさ、br：明るさ、n：何発目か、c：色（はねた弾は、もとの弾の色）
function trOne(l,a,d,s,sc,br,n,c){c=c||l.c;
  const q=Math.max(0,s-l.L*sc*TRG.l),h=l.cl?Math.max(0,1-s/l.cl):1,sd=n%97*.137;if(l.ev&&n%l.ev){sc*=.75;br*=.45;}
  br*=1-l.fl*(.5+.5*Math.sin(TRC.t*83+n*2.4));const H=l.h*TRG.h*br*TRC.k*(.35+.65*h),I=l.i*TRG.i*br*TRC.k*TRC.i*(.12+.88*h*h);
  trPut(a.x+d.x*s,a.y+d.y*s,a.z+d.z*s,l.r*sc*TRC.r*TRG.r,a.x+d.x*q,a.y+d.y*q,a.z+d.z*q,l.tw*TRG.w,c[0]*H,c[1]*H*(.45+.55*h),c[2]*H*(.25+.75*h),.9*TRG.c*Math.min(1,br*1.4),l.k,I,sd,l.w*TRG.p*(.4+.6*h));}
function trFx(k,x,y,z,T,r0,r1,c,a,l){const f=TRC.fx[TRC.fi=(TRC.fi+1)%TRC.fx.length];if(!f)return null;f.k=k;f.x=x;f.y=y;f.z=z;f.t=0;f.T=T;f.r0=r0;f.r1=r1;f.c=c;f.a=a;f.l=l;f.vx=f.vy=f.vz=0;return f;}
// 弾が s0 から s1 m へ進む間に通った所へ、輪・煙・火花を残す。v：速さ（通ってからの時間を合わせる）
const TRSM=[1,1,1];
function trTrail(l,a,d,s0,s1,v,sc,n){if(!TRC.m)return;
  if(l.rg&&s0<130){const g=l.rg,o=g[0]*(.35+.1*(n%5));for(let p=(Math.floor(Math.max(0,s0-o)/g[0])+(s0>=o?1:0))*g[0]+o;p<=s1;p+=g[0]){const f=trFx(1,a.x+d.x*p,a.y+d.y*p,a.z+d.z*p,g[3],g[1]*sc*TRG.o,g[2]*sc*TRG.o,l.c,g[4],l);if(f){f.t=(s1-p)/v;f.dx=d.x;f.dy=d.y;f.dz=d.z;}}}
  // 煙は、銃口から 14m までの、すぐ消える短い筋だけ（通り道の全部に残すと、白い線や丸い煙の列に見えて、「球の軌道がまだ大きいです」と言われた）。向きを少しずつずらして、まっすぐな線にしない
  if(l.sm&&s0<14){const g=l.sm,j=()=>(trR()-.5)*.16;for(let p=(Math.floor(s0/g[0])+1)*g[0];p<=s1&&p<14;p+=g[0]){const f=trFx(3,a.x+d.x*p,a.y+d.y*p,a.z+d.z*p,g[3]*(.7+.5*trR()),g[1]*sc*TRG.o,g[2]*sc*TRG.o*(.8+.5*trR()),TRSM,g[4]*TRG.s*(1-p/14)*(.7+.6*trR()),l);if(f){f.t=(s1-p)/v;f.dx=d.x+j();f.dy=d.y+j();f.dz=d.z+j();f.g=g[0]*(.45+.35*trR());f.vx=(trR()-.5)*.6+d.x*3;f.vy=trR()*.5+d.y*3;f.vz=(trR()-.5)*.6+d.z*3;}}}
  if(l.sp&&s0<60&&trR()<(s1-s0)*l.sp){const p=s0+(s1-s0)*trR(),q=Math.min(v*.12,14);sparks.emit(a.x+d.x*p,a.y+d.y*p,a.z+d.z*p,d.x*q+(trR()-.5)*4,d.y*q+trR()*2,d.z*q+(trR()-.5)*4,.18+trR()*.22,1,.62,.22);}}
// 弾を進める。着いたら、当たったときの計算をまとめて行う
function updateSnipes(dt){for(let i=SNIPES.length-1;i>=0;i--){const b=SNIPES[i],s0=b.s||0;b.t+=dt;const u=Math.min(1,b.t/b.dur),s1=b.s=u*b.L;if(!b.lk){b.lk=TRL.HR;}if(!b.n){b.n=++TRC.sq;b.d=b.b.clone().sub(b.a).divideScalar(b.L||1);}
    trTrail(b.lk,b.a,b.d,s0,s1,b.L/b.dur,b.z||1,b.n);if(u<1)while(b.acts.length&&b.acts[0].s<=s1)b.acts.shift()();else{TRC.end.push(b);for(const f of b.acts)f();SNIPES.splice(i,1);}}}
// ↑ 貫通する弾は、着くのを待たずに、敵を貫いた所を通ったときに計算する（acts の s＝銃口からの距離）
// 見た目だけの弾（味方、相方、機銃など）
function addTracer(a,b,l,sc){if(tracers.length>=MAXT)tracers.shift();const d=b.clone().sub(a),L=d.length();tracers.push({a:a.clone(),dir:d.divideScalar(L||1),L,t:0,s:0,l:l||TRL.ar,z:sc||1,n:++TRC.sq});}
// 撃った向き（銃口から、ねらった所へ。散弾は平均）。二人プレイで相方に送る。スマホでは、カメラが兵士の後ろの上にあるので、体の向きだけだと 8 度ほどずれる
const TRA={v:new V3(),n:0};
function trAim(m,hp,pi){if(!pi)TRA.v.set(0,0,0);TRA.v.add(_v1.copy(hp).sub(m).normalize());TRA.n=1;}
function trAd(){if(!TRA.n)return undefined;const v=_v1.copy(TRA.v).normalize();return [+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)];}
// 相方の 1 発：持っている銃の見え方で描く
function trMate(k,o,d,t){const l=typeof k==='string'&&k.length<4&&TRL[k]||TRL.HR,e=o.clone().addScaledVector(d,t);addTracer(o,e,l);if(l.pn)for(let i=1;i<l.pn[0];i++){const s=l.pn[1];_v1.set(d.x+(trR()-.5)*2*s,d.y+(trR()-.5)*2*s,d.z+(trR()-.5)*2*s).normalize();addTracer(o,_v2.copy(o).addScaledVector(_v1,Math.min(t,45)),l);}}
// 当たった所：銃の色の小さな光。浅い角度で硬い所に当たった光る弾は、ときどきはねて飛ぶ
const _tn=new V3();
function trHit(l,hit,p,d,own){if(!TRC.m||!hit.kind)return;if(l.ht!==0)trFx(0,p.x-d.x*.1,p.y-d.y*.1,p.z-d.z*.1,.07,(l.ht||.42)*(l.pn?.7:1),.1,l.c,1,l);
  if(l.rc&&hit.kind!=='enemy'&&hit.kind!=='corpse'&&tracers.length<40&&trR()<l.rc){if(hit.kind==='ground'||hit.kind==='slab')_tn.set(0,1,0);else if(hit.kind!=='bld'||!hitNormal(hit,p,_tn))return;const c=d.dot(_tn);if(c>-.02||c<-.42)return;
    _v1.copy(d).addScaledVector(_tn,-2*c);_v1.x+=(trR()-.5)*.25;_v1.y+=trR()*.18;_v1.z+=(trR()-.5)*.25;_v1.normalize();const h=rayWorld(p,_v1,.4,16+trR()*22);addTracer(p,_v2.copy(p).addScaledVector(_v1,h.t),TRL.ric);tracers[tracers.length-1].c=l.c;}}
function trClear(){SNIPES.length=TRC.end.length=0;for(const f of TRC.fx)f.t=f.T+1;if(TRC.m)TRC.m.visible=false;}
// 毎コマ、いまある弾と残った輪・煙を集めて描く（syncEnemyMeshes の終わりから）
function trDraw(dt){if(!TRC.m)trInit();const m=TRC.m,U=m.material.uniforms;TRC.n=0;TRC.t=G.time||0;
  TRG=VR.on?TRV:TRP;TRC.k=1/Math.pow(Math.max(.4,VR.on?VLU.vrEx.y/.9:REALX.grade.ex/.6),.5);TRC.r=1+.12*REALU.night.x;TRC.i=1+1.6*REALU.night.x; // 夜は、照明で明るい道の上でも見えるように、芯だけを明るくする（まわりのにじむ光は増やさない）
  U.uT.value=TRC.t%20;{const q=VR.on?1:Math.sqrt(Math.min(1,camera.aspect));U.uM.value=VR.on?TRG.m:Math.max(TRG.m*q,5/renderer.domElement.height);U.uX.value.set(TRG.x[0]*q,TRG.x[1]*q);}U.uV.value=VR.on?1:0;const F=VR.on||FP.on;const Z=VR.on?ADS.on:FP.on&&G.zoom;if(Z)U.uF.value.set(4,15);else U.uF.value.set(.5,2.6);U.uR.value=Z?24:F?9:5;TRC.z=F?.65:1;U.uN.value=F?3.5:0; // 銃口が目に近い VR と一人称では、すぐ前を小さく、遠くを大きめに描く（遠ざかる光の点が、照準の輪に隠れない大きさ）。照準器をのぞいている間は、目の前の弾が的をかくすので、近くを消す
  for(const b of SNIPES)if(b.d&&b.s>.6){const e=b.end?trEnd(b.s,b.L):1;if(e>.02)trOne(b.lk,b.a,b.d,b.s,(b.z||1)*(.5+.5*e),e,b.n);}
  for(const b of TRC.end)if(!b.end)trOne(b.lk,b.a,b.d,b.L,b.z||1,.8,b.n);TRC.end.length=0; // 着いたコマも、着いた所に描く。近くを撃っても、1 回は見える
  for(let i=tracers.length-1;i>=0;i--){const r=tracers[i],v=r.l.v||380,s=1.2+r.t*v,L=r.l.L*r.z;if(r.e||r.t>.7){tracers.splice(i,1);continue;}const e=Math.min(s,r.L);trTrail(r.l,r.a,r.dir,r.s,e,v,r.z,r.n);r.s=e;if(s>=r.L)r.e=1;trOne(r.l,r.a,r.dir,e,r.z,1,r.n,r.c);}
  const A=REALU.fxA,S=REALU.fxS;for(const f of TRC.fx){if(f.t>=f.T)continue;f.t+=dt;const u=Math.min(1,f.t/f.T),e=1-u,q=f.r0+(f.r1-f.r0)*(f.k===3?Math.sqrt(u):1-e*e);
    if(f.k===0){const h=5*TRG.h*e*TRC.k;trPut(f.x,f.y,f.z,f.r0*(.5+.5*e)*TRC.r*TRG.r,f.x,f.y,f.z,1,f.c[0]*h,f.c[1]*h,f.c[2]*h,.7*TRG.c*e,0,12*TRG.i*e*e*TRC.k,0,.8);}
    else if(f.k===1){const h=f.a*TRG.g*e*e*TRC.k*(VR.on?.8:1),w=.55;trPut(f.x,f.y,f.z,q*TRC.z,f.dx,f.dy,f.dz,.15+.10*u,(f.c[0]*(1-w)+w)*2,(f.c[1]*(1-w)+w)*2,(f.c[2]*(1-w)+w)*2,h,1,0,0,.35);}
    else{const h=f.a*Math.min(1,f.t*30)*e;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;const g=1-dt*4;f.vx*=g;f.vy*=g;f.vz*=g;trPut(f.x,f.y,f.z,q,f.dx,f.dy,f.dz,f.g,.42*(A.x+S.x*.45),.40*(A.y+S.y*.45),.38*(A.z+S.z*.45),h,3,0,0,0);}}
  if(!TRC.n&&(TRC.w>0||VR.warm>0)){if(TRC.w>0)TRC.w--;trPut(0,-999,0,0,0,-999,0,0,0,0,0,0,3,0,0,0);} // はじめに 1 回、見えない大きさで描いて、計算式を先に作る
  const n=TRC.n;m.visible=n>0;if(!n)return;m.geometry.instanceCount=n;TRC.b.updateRange.offset=0;TRC.b.updateRange.count=n*16;TRC.b.needsUpdate=true;}

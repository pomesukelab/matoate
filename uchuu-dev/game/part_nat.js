// ================= 森と渓谷の中：岩、川原、切り株、野営地 =================
// 岩の絵は asset/nat/rock.py。どの岩も、同じ絵を 3 方向から貼る（置き方と大きさが違っても、模様の大きさがそろう）。上を向いた面には苔が付く
const NXF={rk:['rock','#767470'],rn:['rock_n','rgb(128,128,235)'],gl:['gl','#4e3d2a'],gln:['gl_n','rgb(128,128,128)'],gg:['gg','#3a4722'],gv:['gv','#6b6760'],gvn:['gv_n','rgb(128,128,128)']},NXU={n:0,ok:0};
function nxTex(k){if(NXU[k])return NXU[k];const [u,c0]=NXF[k],c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle=c0;x.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.LinearEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.flipY=false;t.anisotropy=MOB?(k[0]==='g'?4:2):8;t.needsUpdate=true;NXU.n++;
  fetch('fp/x/'+u+'.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{t.dispose();t.image=i;t.needsUpdate=true;txFree(t,1);NXU.ok++;}).catch(()=>{});return NXU[k]={value:t};}
const nxRock=ms=>{const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.94,metalness:0,envMapIntensity:.6});m.onBeforeCompile=sh=>{sh.uniforms.nRk=nxTex('rk');sh.uniforms.nRn=nxTex('rn');
    sh.vertexShader='varying vec3 vRW,vRN;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 rw=vec4(transformed,1.);vec3 rn=objectNormal;
 #ifdef USE_INSTANCING
  rw=instanceMatrix*rw;{mat3 q=mat3(instanceMatrix);rn=q*(rn/vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2])));}
 #endif
  rw=modelMatrix*rw;{mat3 q=mat3(modelMatrix);rn=q*(rn/vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2])));}vRW=rw.xyz;vRN=rn;}`);
    sh.fragmentShader='uniform sampler2D nRk,nRn;varying vec3 vRW,vRN;vec3 nRN;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 nRN=normalize(vRN);{vec3 b=abs(nRN);b*=b;b*=b;b/=b.x+b.y+b.z;vec2 uX=vRW.zy*.30+.37,uY=vRW.xz*.30,uZ=vRW.xy*.30+.71;
  vec3 cX=texture2D(nRk,uX).rgb,cY=texture2D(nRk,uY).rgb,cZ=texture2D(nRk,uZ).rgb,nX=texture2D(nRn,uX).rgb,nY=texture2D(nRn,uY).rgb,nZ=texture2D(nRn,uZ).rgb;
  vec3 c=cX*cX*b.x+cY*cY*b.y+cZ*cZ*b.z;float up=nRN.y;nRN=normalize(nRN+(vec3(0.,nX.y-.5,nX.x-.5)*b.x+vec3(nY.x-.5,0.,nY.y-.5)*b.y+vec3(nZ.xy-.5,0.)*b.z)*2.2);
  c*=(nX.b*b.x+nY.b*b.y+nZ.b*b.z)*1.22*(.58+.42*smoothstep(-.8,.3,up));
  {float q=texture2D(nRk,vec2(vRW.x+vRW.y*.83,vRW.z-vRW.y*.71)*.043+.2).g,y=vRW.y*.62+q*3.1+sin(vRW.x*.21+vRW.z*.17)*.7;c*=(.50+1.08*q)*(.90+.10*smoothstep(-.7,.7,sin(y*2.)+.6*sin(y*5.3)));}
  float g=c.g*3.2-.62+.35*sin(vRW.x*.9+sin(vRW.z*1.3)*1.7)*sin(vRW.z*.8);float ms=${ms.toFixed(2)}*smoothstep(.42,.80,nRN.y*.55+up*.45+g*.42);
  c*=vec3(1.07,1.,.88);diffuseColor.rgb*=mix(c,vec3(.078,.112,.030)*(.55+c.g*2.6),ms);}`).replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(nRN,0.)).xyz);');};
  m.customProgramCacheKey=()=>'nxrock'+ms;return m;};
// [普通に描く用, 並べて描く用]（r128 は、同じ材質を両方に使うと毎コマ作り直しになる）
const NXM={};const nxMat=(k,i)=>(NXM[k]||(NXM[k]=[nxRock(k),nxRock(k)]))[i?1:0],nxMoss=()=>MAPTYPE==='forest'?.92:.45;
// スマホと PC では、岩を形ごとにまとめ、見えている分だけ描く（前は 1 つずつ描いていた）
let NXL=[],NXR=[];
function nxAdd(o){NXR.push([o.position.x,o.position.z,o.isMesh?Math.max(o.scale.x,o.scale.z):0]);if(!twOn()){worldGroup.add(o);return;}o.updateMatrixWorld(true);o.traverse(m=>{if(m.isMesh)NXL.push([m.geometry,m.matrixWorld.clone(),m.material]);});}
function nxFlush(){if(!NXL.length)return;const G_=new Map();for(const q of NXL){let L=G_.get(q[0]);if(!L)G_.set(q[0],L=[]);L.push(q);}NXL=[];
  for(const [g,L] of G_){const S=new TwSet({n:L.length,hi:g,mat:nxMat(nxMoss(),1),cast:HQ,d0:MOB?38:110,tr:.2,te:.05,name:'岩'});L.forEach(([,m],i)=>{S.setMatrixAt(i,m);const e=m.elements,r=sgRnd(e[12],e[14],3),v=.86+.3*r(),w=(r()-.5)*.10;S.setColorAt(i,_col.setRGB(v*(1+w),v,v*(1-w)));});}}
// ---- 形を作る道具（木の皮の材質。枝、切り株、丸太）
const nxB=()=>{const P=[],N=[],U=[],C=[],I=[],V=(p,n,u,v,c)=>{P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);U.push(u,v);C.push(c[0],c[1],c[2]);return P.length/3-1;};
  // 点をたどる管。切り口は明るい木の色
  return {tube(pts,rad,seg,col,cut,moss){let L=0,b0=-1;const T=[],q=pts.map(p=>new V3(...p));q.forEach((p,i)=>{const d=(i<q.length-1?q[i+1].clone().sub(p):p.clone().sub(q[i-1])).normalize(),s=Math.abs(d.y)>.9?new V3(1,0,0):new V3(0,1,0),ax=new V3().crossVectors(d,s).normalize(),ay=new V3().crossVectors(d,ax);if(i)L+=p.distanceTo(q[i-1]);T.push([d,ax,ay]);const o=P.length/3;
        for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,n=ax.clone().multiplyScalar(Math.cos(a)).addScaledVector(ay,Math.sin(a)),k=moss?clamp((n.y-.25)*1.6,0,1)*moss:0,c=[col[0]*(1-k*.55),col[1]*(1+k*.15),col[2]*(1-k*.55)];V(p.clone().addScaledVector(n,rad[i]*(1+.10*Math.sin(j*2.7+i*1.9))),n,j/seg*Math.max(1,Math.round(rad[i]*9)),L*.6,c);}
        if(b0>=0)for(let j=0;j<seg;j++){const a=b0+j,b=o+j;I.push(a,a+1,b,a+1,b+1,b);}b0=o;});
      if(cut)for(const e of cut){const i=e?q.length-1:0,[d,ax,ay]=T[i],n=d.clone().multiplyScalar(e?1:-1),m=V(q[i],n,.5,.5,[2.1,1.7,1.15]),o=P.length/3;for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2;V(q[i].clone().addScaledVector(ax,Math.cos(a)*rad[i]).addScaledVector(ay,Math.sin(a)*rad[i]),n,.5+.4*Math.cos(a),.5+.2*Math.sin(a),[1.55,1.2,.8]);}for(let j=0;j<seg;j++)e?I.push(m,o+j,o+j+1):I.push(m,o+j+1,o+j);}},
    geo(){const g=new THREE.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));g.setIndex(I);g.computeBoundingSphere();return g;}};};
const NXA=(x,y,w,h)=>[(x+1)/512,(y+1)/512,(x+w-1)/512,(y+h-1)/512],NXTX={tent:NXA(0,0,256,256),roof:NXA(256,0,256,256),dark:NXA(0,256,64,64),strap:NXA(64,256,64,64),wood:NXA(0,320,256,64),end:NXA(128,256,64,64),s:[0,1,2,3].map(i=>NXA(256+(i>>2)*0,256+i*64,256,64)),red:NXA(192,256,64,64),mesh:NXA(0,384,128,64),haz:NXA(128,384,128,64),cave:NXA(0,448,256,64)};let NXTM=null;
function nxCampMat(){if(NXTM)return NXTM;const [c,x]=cv(512,512),R=mulberry32(5511),bl=(X,Y,W,H,cs,n,r0,r1)=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();for(let i=0;i<n;i++){x.fillStyle=cs[R()*cs.length|0];const a=X+R()*W,b=Y+R()*H;x.beginPath();for(let k=0;k<9;k++){const q=k/9*6.283,l=r0+(r1-r0)*R();k?x.lineTo(a+Math.cos(q)*l*1.7,b+Math.sin(q)*l*.8):x.moveTo(a+Math.cos(q)*l*1.7,b+Math.sin(q)*l*.8);}x.closePath();x.fill();}x.restore();};
  for(const [X,b] of [[0,'#454b35'],[256,'#4b5139']]){x.fillStyle=b;x.fillRect(X,0,256,256);bl(X,0,256,256,['#3a412c','#5a5a40','#4d4633','#363a2a'],46,8,30);for(let i=0;i<256;i+=2){x.fillStyle=`rgba(0,0,0,${.05+.05*R()})`;x.fillRect(X,i,256,1);x.fillStyle=`rgba(255,250,230,${.02+.03*R()})`;x.fillRect(X+i,0,1,256);}
    for(let i=0;i<=4;i++){x.fillStyle='rgba(18,20,12,.55)';x.fillRect(X+i*64-1,0,2,256);x.fillStyle='rgba(190,186,150,.20)';x.fillRect(X+i*64+3,0,1,256);}const g=x.createLinearGradient(0,150,0,256);g.addColorStop(0,'rgba(74,60,40,0)');g.addColorStop(1,'rgba(74,60,40,.55)');x.fillStyle=g;x.fillRect(X,150,256,106);for(let i=0;i<26;i++){const w=2+R()*7,g=x.createLinearGradient(0,0,0,220);g.addColorStop(0,`rgba(20,20,14,${.10+.2*R()})`);g.addColorStop(1,'rgba(20,20,14,0)');x.fillStyle=g;x.fillRect(X+R()*250,0,w,220);}}
  x.fillStyle='#15160f';x.fillRect(0,256,64,64);x.fillStyle='#5c573f';x.fillRect(64,256,64,64);x.fillStyle='#8d2f22';x.fillRect(192,256,64,64);
  x.fillStyle='#b8986a';x.fillRect(128,256,64,64);for(let i=1;i<11;i++){x.strokeStyle=`rgba(96,66,36,${.35+.3*R()})`;x.lineWidth=1.5;x.beginPath();x.ellipse(160,288,i*3,i*2.8,0,0,7);x.stroke();}
  const wood=(X,Y,W,H,b)=>{x.fillStyle=b;x.fillRect(X,Y,W,H);for(let i=0;i<H*1.4;i++){x.strokeStyle=`rgba(${R()<.6?'38,24,14':'190,160,120'},${.08+.22*R()})`;x.lineWidth=.6+R()*1.6;const y=Y+R()*H;x.beginPath();x.moveTo(X,y);x.bezierCurveTo(X+W*.3,y+R()*5-2.5,X+W*.6,y+R()*5-2.5,X+W,y+R()*4-2);x.stroke();}for(let i=0;i<3;i++){x.fillStyle='rgba(40,26,16,.6)';x.beginPath();x.ellipse(X+R()*W,Y+8+R()*(H-16),4+R()*3,2.4,0,0,7);x.fill();}};
  wood(0,320,256,64,'#6e5237');['展望台　1.2km','登山口　0.8km','吊り橋　0.6km','野営場　この先'].forEach((t,i)=>{wood(256,256+i*64,256,64,'#7a5a3a');x.strokeStyle='rgba(30,18,10,.7)';x.lineWidth=5;x.strokeRect(258.5,258.5+i*64,251,59);x.fillStyle='#f0e8d4';x.font='700 31px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,372,289+i*64,196);x.beginPath();const y=288+i*64;if(i&1){x.moveTo(496,y);x.lineTo(476,y-13);x.lineTo(476,y+13);}else{x.moveTo(264,y);x.lineTo(284,y-13);x.lineTo(284,y+13);}x.fill();});
  x.fillStyle='#6c6f58';x.fillRect(0,384,128,64);x.fillStyle='#1d1f17';for(let i=0;i<128;i+=6)for(let j=0;j<64;j+=6)x.fillRect(i+1,385+j,4,4);
  x.save();x.beginPath();x.rect(128,384,128,64);x.clip();x.fillStyle='#d9a520';x.fillRect(128,384,128,64);x.fillStyle='#17160f';for(let i=-2;i<9;i++){x.beginPath();x.moveTo(128+i*28,448);x.lineTo(142+i*28,448);x.lineTo(174+i*28,384);x.lineTo(160+i*28,384);x.fill();}x.restore();
  x.fillStyle='#d9a520';x.fillRect(0,448,256,64);x.fillStyle='#17160f';x.font='900 34px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('この先 交戦区域',128,481,238);x.lineWidth=4;x.strokeStyle='#17160f';x.strokeRect(4,452,248,56);bl(128,384,128,64,['rgba(60,40,20,.35)'],14,3,9);bl(0,448,256,64,['rgba(60,40,20,.28)'],22,3,10);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4;const m=()=>new THREE.MeshStandardMaterial({map:t,roughness:.95,metalness:0,envMapIntensity:.45});return NXTM=[m(),m()];}
function nxDefs(){sgLoad();sgDefs();if(BK.stump)return;
  const def=(name,b,he,mass,mat,o)=>{b.userData.keep=true;const ctr=b.clone();ctr.translate(0,-he[1],0);ctr.userData.keep=true;BK[name]=Object.assign({name,base:b,ctr,he,mass,mat:mat[0],smat:mat[1],solid:true,items:[],inst:null,chunk:160},o||{});},
    BM=[TREEX.barkMat,TREEX.barkMat.clone()],SM=[SGI,SGM],CM=nxCampMat(),G=(f,m)=>{const g=m?nxB():new SgB();f(g);return g.geo();},br=[1.05,.94,.82],dk=[.86,.77,.67];BM[1].userData={};
  // 切り株：根が張り出し、上は切り口
  def('stump',G(g=>{g.tube([[0,-.15,0],[0,.12,0],[.01,.34,.01],[.02,.58,.02]],[.52,.40,.345,.33],11,br,[1],0);for(let k=0;k<5;k++){const a=k*1.2566+.4,c=Math.cos(a),s=Math.sin(a);g.tube([[c*.26,.20,s*.26],[c*.48,.07,s*.48],[c*.78,-.10,s*.78]],[.13,.10,.05],6,br,null,.5);}},1),[.42,.3,.42],2,BM,{hb:[[-.42,0,-.42,.42,.6,.42]]});
  // 倒れた木：折れた枝が残り、上に苔
  def('flog',G(g=>{g.tube([[-3.1,.30,.05],[-1.6,.29,-.04],[0,.27,.03],[1.6,.24,-.02],[2.9,.20,.06]],[.36,.33,.30,.26,.21],11,dk,[0,1],1);for(const [x,z,y,l,r] of [[-1.9,.5,.7,1.0,.06],[-.4,-.6,.35,.8,.055],[1.0,.35,.75,.9,.05],[2.1,-.4,.45,.6,.04]])g.tube([[x,.3,0],[x+.18,.3+y*.5,z*.5],[x+.42,.3+y*l*.8,z*l]],[r,r*.8,r*.45],6,dk,[1],.4);},1),[2.9,.3,.34],7,BM,{box:true});
  // 積んだ丸太
  def('lpile',G(g=>{let q=0;for(let r=0;r<3;r++)for(let k=0;k<3-r;k++){const z=(k-(2-r)/2)*.43,y=.21+r*.37,o=((q++*37)%7-3)*.05;g.tube([[-1.8+o,y,z],[0,y+.01,z+.01],[1.8+o,y,z]],[.215,.21,.20],10,q&1?br:dk,[0,1],r===2?.5:0);}for(const x of [-1.2,1.2])for(const z of [-.72,.72])g.tube([[x,-.1,z],[x,1.0,z*.93]],[.05,.045],6,dk,[1]);},1),[1.85,.55,.7],7,BM,{box:true});
  // 軍のテント：迷彩の布、開いた入口、窓の網
  def('mtent',G(g=>{const W=2.6,D=1.85,e=1.0,t=2.45,T=NXTX,F=T.tent,A=T.roof,Q=(r,a,b,c,d)=>[r[0]+(r[2]-r[0])*a,r[1]+(r[3]-r[1])*b,r[0]+(r[2]-r[0])*c,r[1]+(r[3]-r[1])*d];for(const k of [1,-1]){const p=(x,y,z)=>[x*k,y,z*k];g.q(p(-W,0,D+.06),p(W,0,D+.06),p(W,e,D),p(-W,e,D),Q(F,0,.55,1,1));for(const [a,b] of [[-W-.12,0],[0,W+.12]]){const m=(e-.12+t)/2+.02,y=D*.5+.1;g.q(p(a,e-.12,D+.16),p(b,e-.12,D+.16),p(b,m-.05,y),p(a,m-.05,y),Q(A,0,.5,1,1));g.q(p(a,m-.05,y),p(b,m-.05,y),p(b,t,0),p(a,t,0),Q(A,0,0,1,.5));}
      g.q(p(W+.12,e-.13,D+.15),p(-W-.12,e-.13,D+.15),p(-W-.12,t-.03,0),p(W+.12,t-.03,0),T.dark);for(const x of [-W*.55,W*.55])g.q(p(x-.42,.42,D+.075),p(x+.42,.42,D+.075),p(x+.42,.82,D+.035),p(x-.42,.82,D+.035),T.mesh);
      const q=(u,y,o)=>[k*(W+(o||0)),y,-k*u];g.q(q(-D,0),q(D,0),q(D,e),q(-D,e),Q(F,0,.5,1,1));g.q(q(-D,e),q(D,e),q(.02,t),q(-.02,t),Q(F,0,0,1,.5));g.q(q(-.66,0,.012),q(.66,0,.012),q(.30,1.86,.012),q(-.30,1.86,.012),k>0?T.dark:T.strap);if(k>0)for(const f of [-1,1])g.q(q(f*.50-.24,0,.05),q(f*.50+.24,0,.05),q(f*.36+.09,1.9,.03),q(f*.36-.09,1.9,.03),Q(F,.1,.2,.3,.9));}
    for(const x of [-W,0,W])for(const z of [-1,1]){const a=[x,e,z*D],b=[x*1.12,.02,z*(D+1.15)];g.q([a[0]-.012,a[1],a[2]],[a[0]+.012,a[1],a[2]],[b[0]+.012,b[1],b[2]],[b[0]-.012,b[1],b[2]],T.strap);g.q([a[0]+.012,a[1],a[2]],[a[0]-.012,a[1],a[2]],[b[0]-.012,b[1],b[2]],[b[0]+.012,b[1],b[2]],T.strap);}
    for(const [a,b,c,d,e_,f] of [[-W-.2,t-.05,-.05,W+.2,t+.05,.05]]){g.q([a,b,f],[d,b,f],[d,e_,f],[a,e_,f],T.wood);g.q([d,b,c],[a,b,c],[a,e_,c],[d,e_,c],T.wood);g.q([a,e_,f],[d,e_,f],[d,e_,c],[a,e_,c],T.wood);}}),[2.6,1.15,1.85],9,CM,{box:true});
  // 通信の柱：張り綱と皿
  def('mast',G(g=>{g.box(-.35,0,-.35,.35,.12,.35,13,55);for(const [x,z] of [[.14,0],[-.07,.12],[-.07,-.12]])g.cyl(x,z,.1,9,.028,.022,6,3);for(let i=0;i<12;i++){const y=.5+i*.7,c=[[.14,0],[-.07,.12],[-.07,-.12]],a=c[i%3],b=c[(i+1)%3];g.beam([a[0],y,a[1]],[b[0],y+.7,b[1]],.012,3);}for(let k=0;k<3;k++){const a=k*2.094+.5;g.beam([0,7.4,0],[Math.cos(a)*3.6,0,Math.sin(a)*3.6],.012,1);g.box(Math.cos(a)*3.6-.05,0,Math.sin(a)*3.6-.05,Math.cos(a)*3.6+.05,.22,Math.sin(a)*3.6+.05,3,55);}
    g.disc(0,8.1,.26,.52,14,SGA.c(1),1);g.disc(0,8.1,.22,.52,14,SGA.c(2),-1);g.beam([0,8.1,.26],[0,8.1,.72],.02,3);g.cyl(.05,0,9,10.6,.014,.008,5,3);g.box(.16,1.1,-.2,.46,1.7,.2,12,63);g.box(.458,1.2,-.12,.47,1.5,.12,8,1);}),[.3,4.5,.3],2,SM,{hb:[[-.25,0,-.25,.25,9,.25]]});
  // 発電機と燃料
  def('gen',G(g=>{g.box(-.85,.1,-.5,.85,1.05,.5,12,63);g.box(-.95,0,-.55,.95,.1,.55,13,55);for(let i=0;i<7;i++)g.box(-.7+i*.1,.3,.5,-.64+i*.1,.9,.515,4,16);g.box(.15,.45,.5,.7,.92,.52,3,16);g.box(.22,.7,.52,.42,.84,.53,8,16);g.cyl(.55,-.2,1.05,1.55,.05,.05,8,13,1);const s=SGA.yb;g.pan(.42,.24,.506,.8,.14,[s[0],s[1],s[2],s[1]+(s[3]-s[1])*.2],1);for(const [x,z,c] of [[1.35,.1,6],[1.35,-.42,12],[1.72,-.1,12]]){g.box(x-.16,0,z-.09,x+.16,.44,z+.09,c,63);g.box(x-.05,.44,z-.03,x+.05,.5,z+.03,4,63);}}),[.95,.6,.55],6,SM,{box:true});
  // 山道の道しるべ：丸太の柱に、木の板が 2 枚
  for(let v=0;v<2;v++)def('tsign'+(v||''),G(g=>{const T=NXTX,bx=(x0,y0,z0,x1,y1,z1,f,e)=>{g.q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],f);g.q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],e||f);g.q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],T.end);g.q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],T.end);g.q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],T.wood);g.q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],T.wood);};
    const W=T.wood,V=[W[0],W[1],W[0]+(W[2]-W[0])*.2,W[3]];for(const [a,b,c,d] of [[-.07,.07,.07,.07],[.07,.07,.07,-.07],[.07,-.07,-.07,-.07],[-.07,-.07,-.07,.07]])g.q([a,-.15,b],[c,-.15,d],[c,2.35,d],[a,2.35,b],V);g.q([-.07,2.35,.07],[.07,2.35,.07],[.07,2.35,-.07],[-.07,2.35,-.07],T.end);
    bx(-1.05,1.78,.07,.30,2.12,.12,T.s[v*2],W);bx(-.30,1.34,.07,1.05,1.68,.12,T.s[v*2+1],W);}),[.4,1.15,.12],.7,CM);
  // 地底の立て札：しま模様の板と「この先 交戦区域」
  def('csign',G(g=>{const T=NXTX;for(const x of [-.72,.72]){g.q([x-.03,-.1,.03],[x+.03,-.1,.03],[x+.03,2.05,.03],[x-.03,2.05,.03],T.strap);g.q([x+.03,-.1,-.03],[x-.03,-.1,-.03],[x-.03,2.05,-.03],[x+.03,2.05,-.03],T.strap);g.q([x+.03,-.1,.03],[x+.03,-.1,-.03],[x+.03,2.05,-.03],[x+.03,2.05,.03],T.dark);g.q([x-.03,-.1,-.03],[x-.03,-.1,.03],[x-.03,2.05,.03],[x-.03,2.05,-.03],T.dark);}
    g.q([-1.05,1.42,.045],[1.05,1.42,.045],[1.05,1.96,.045],[-1.05,1.96,.045],T.cave);g.q([1.05,1.42,.03],[-1.05,1.42,.03],[-1.05,1.96,.03],[1.05,1.96,.03],T.strap);g.q([-.95,.92,.045],[.95,.92,.045],[.95,1.30,.045],[-.95,1.30,.045],T.haz);g.q([.95,.92,.03],[-.95,.92,.03],[-.95,1.30,.03],[.95,1.30,.03],T.strap);}),[.8,1.0,.12],.8,CM);
  Object.assign(BK_SHOT,{csign:60,stump:200,flog:240,lpile:260,mtent:160,mast:120,gen:200,tsign:40,tsign1:40});}
// ---- 針葉樹の枝：まん中の軸から左右に小枝が出て、細い葉が並ぶ。右が枝先。前の絵は枝が縦向きで、葉の札が破れた布のように見えていた
function nxBough(x,ox,oy,Q,t){const R=mulberry32(880+t),cy=oy+Q/2;x.clearRect(ox,oy,Q,Q);x.lineCap='round';const bend=(R()-.5)*50,st=u=>[ox+4+u*(Q-26),cy+bend*u*u+Math.sin(u*5+t)*7],tw=[];
  const n=13;for(let i=0;i<n;i++){const u=.03+.92*i/n,e=(Q*.45)*Math.pow(1-u,.74)*(.55+.45*Math.min(1,u*5))*(.74+.46*R());for(const s of [-1,1]){const [a,b]=st(u+(s>0?.02:0)),q=(1.02-.42*u)*(.88+.24*R());tw.push([a,b,s*q,e,u]);}}
  const needle=(px,py,a,l,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke();};
  for(let pass=0;pass<3;pass++){for(const [a,b,q,e,u] of tw){const m=Math.ceil(e/(pass===2?4.2:5));for(let k=0;k<m;k++){const v=k/m,d=q*(1-.22*v),px=a+Math.cos(d)*e*v,py=b+Math.sin(d)*e*v;for(const s of [-1,1]){const na=d+s*(.55+.45*R()),l=(pass?17:18)*(1-.45*v)*(.75+.5*R()),g=(pass===0?24+R()*18:pass===1?42+R()*28:58+R()*36+38*v)*(.72+.34*u);needle(px+(R()-.5)*4,py+(R()-.5)*4,na,l,pass===0?3.6:pass===1?2.5:2,`rgb(${g*(pass===2?.74:.62)|0},${g*1.24+8|0},${g*.52+6|0})`);}}
      if(pass===1)needle(a,b,q*.93,e*.92,2.6,'rgb(58,44,30)');}
    for(let k=0;k<70;k++){const u=k/70,[px,py]=st(u),g=pass===0?30:52+R()*36;for(const s of [-1,1])needle(px,py,s*(.5+.5*R()),24*(1-.2*u),2.4,`rgb(${g*.68|0},${g*1.22+6|0},${g*.5+6|0})`);}
    if(pass===1){x.strokeStyle='rgb(66,50,34)';x.lineWidth=6;x.beginPath();for(let k=0;k<=12;k++){const [a,b]=st(k/12);k?x.lineTo(a,b):x.moveTo(a,b);}x.stroke();}}}
// ---- 地面。どこに何があるかは、地図 1 枚（NXG.D）にまとめて作る：赤＝土の道　緑＝草の多さ（少ない所は落ち葉か川原の石）　青＝木や岩のそばの暗さ　透明度＝枯れ具合
const NXG={on:false,N:512,s:{value:null},k:{value:1},t:{value:REALU.time},D:null,P:[],C:[]};const gsHash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
function nxGround(){NXG.on=true;NXG.P=[];NXG.C=[];NXR=[];const go=MAPTYPE==='gorge',m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,metalness:0,envMapIntensity:.6});m.userData.vrPlain=false;
  if(!NXG.s.value){const t=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);t.needsUpdate=true;NXG.s.value=t;}NXG.k.value=1/(2*(MAP+60));
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{nGa:nxTex(go?'gv':'gl'),nGn:nxTex(go?'gvn':'gln'),nGg:nxTex('gg'),nRk:nxTex('rk'),nSp:NXG.s,nSk:NXG.k});
    sh.vertexShader='varying vec3 vWg;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWg=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='uniform sampler2D nGa,nGn,nGg,nRk,nSp;uniform float nSk;varying vec3 vWg;vec2 nGN=vec2(0.);\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 {vec4 s=texture2D(nSp,vWg.xz*nSk+.5);vec2 u=vWg.xz*${go?'.31':'.27'};vec3 a=texture2D(nGa,u).rgb,an=texture2D(nGn,u).rgb,g=texture2D(nGg,vWg.xz*.36+.2).rgb,d=texture2D(nRk,vWg.xz*.62).rgb;a*=a;g*=g;d*=d;
  float k=smoothstep(.36,.64,s.g+(g.g*5.2-an.b)*.30),p=smoothstep(.34,.66,s.r+(an.b-.45)*.34);
  g*=mix(vec3(1.02,1.,.9),vec3(${go?'2.15,1.52,1.55':'1.75,1.28,1.3'}),s.a);${go?`
  float wd=abs(vWg.x-(75.+38.*sin(vWg.z/85.)+14.*sin(vWg.z/31.+1.)))-8.5*(1.+.18*sin(vWg.z/23.)),wt=1.-smoothstep(.2,2.6,wd+an.b*.9);a*=mix(vec3(1.02,1.,.94),vec3(.40,.43,.42),wt);`:''}
  vec3 c=mix(a,g,k);c=mix(c,vec3(${go?'.180,.142,.094':'.112,.077,.046'})*(.52+2.6*d.g),p*.94);c*=(1.-.62*s.b)*(.78+.42*s.a);diffuseColor.rgb*=c;nGN=(an.xy-.5)*2.*(1.-k*.75)*(1.-p*.7);}`).replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(nGN.x,0.,nGN.y,0.)).xyz);');};
  m.customProgramCacheKey=()=>'nxground'+MAPTYPE;return m;}
// 川の水：岸へ行くほど浅くすき通り、水ぎわに細い波が寄る
// 川の映り（スマホと PC）：折り返した先にある木・岩・がけを、ひとつ前のコマの画面と奥行きからたどる（part_wet.js の wtKeep）。見つからなければ、がけ（318m 四方）の所の画面を映す。画面の外は、前のまま空の色
const NXRV=`
#ifndef VRLIT
 if(uWk.x>0.){vec3 wR=inverseTransformDirection(reflect(-geometry.viewDir,normal),viewMatrix);wR.y=max(abs(wR.y),.012);vec4 a=uWp*vec4(vWr,1.),b=uWp*vec4(wR,0.),q;
  vec2 e=mix(vec2(1e-4),wR.xz,step(1e-4,abs(wR.xz)));e=(sign(e)*318.-vWr.xz)/e;float s=clamp(min(e.x,e.y),20.,640.),p=0.,t=2.5;
  for(int i=0;i<7;i++){q=a+b*t;if(t>s||max(abs(q.x),abs(q.y))>q.w)break;float d=q.w-textureLod(uWd,q.xy/q.w*.5+.5,0.).g;if(d>0.&&d<1.5+t*.35){s=max(p,t-d/max(b.w,.05));break;}p=t;t*=1.95;}
  q=a+b*s;if(q.w>.1){vec2 u=q.xy/q.w*.5+.5;vec3 c=textureLod(uWt,u,0.).rgb*.5+textureLod(uWt,u+vec2(0.,.012),0.).rgb*.25+textureLod(uWt,u-vec2(0.,.009),0.).rgb*.25;
   radiance=mix(radiance,min(c,vec3(9.)),smoothstep(1.12,.92,max(abs(u.x*2.-1.),u.y*2.-1.)));}}
#endif`;
function nxRiver(m){m.userData.vrPlain=false;m.defines=Object.assign({},m.defines,{VRRIV:''});WTU.r=1;const pk=m.customProgramCacheKey;m.onBeforeCompile=sh=>{sh.uniforms.nTm=NXG.t;const U=sh.uniforms;U.uWt=WTU.t;U.uWd=WTU.d;U.uWp=WTU.pv;U.uWk=WTU.k;sh.vertexShader='varying vec3 vWr;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWr=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='uniform vec4 nTm;varying vec3 vWr;\n#ifndef VRLIT\nuniform sampler2D uWt,uWd;uniform mat4 uWp;uniform vec4 uWk;\n#endif\n'+sh.fragmentShader.replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>'+NXRV).replace('#include <map_fragment>',`#include <map_fragment>
 {float d=8.5*(1.+.18*sin(vWr.z/23.))-abs(vWr.x-(75.+38.*sin(vWr.z/85.)+14.*sin(vWr.z/31.+1.))),w=sin(vWr.z*.83+vWr.x*.31)*.22+sin(vWr.z*2.1-vWr.x*1.3)*.12+sin(vWr.z*5.3+vWr.x*3.7)*.05;d+=w-.35;if(d<0.)discard;
  float q=d+.10*sin(nTm.x*1.3+vWr.z*.7),br=smoothstep(.15,.85,.5+.32*sin(vWr.z*.47+nTm.x*.21)+.26*sin(vWr.z*1.9-nTm.x*.37+vWr.x)),f=((1.-smoothstep(.0,.18,abs(q-.17)))*.34+(1.-smoothstep(0.,.10,abs(q-.62+.12*sin(vWr.z*1.7+nTm.x*.6))))*.15)*br;diffuseColor.a*=smoothstep(-.25,3.4,d);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.68,.68),f);diffuseColor.a=max(diffuseColor.a,f);}`);};m.customProgramCacheKey=()=>'nxriver'+(pk?pk.call(m):'');m.needsUpdate=true;return m;}
const nxOff=(x,z)=>{const c=riverX(z),d=x-c;return Math.abs(d)<10.5?c+(d<0?-1:1)*(10.5+Math.abs(d)*.3):x;};
// 道：a から b へ、ゆるく曲がりながら
function nxPath(a,b,w,R){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,n=Math.ceil(L/1.2),A=L*.09*(R()-.5)*2,B=L*.05*(R()-.5)*2,q=R()*6;for(let i=0;i<=n;i++){const t=i/n,e=Math.sin(t*Math.PI),o=e*(A*Math.sin(t*3.1+q)+B*Math.sin(t*9+q*2)+1.2*Math.sin(t*L*.16+q));NXG.P.push([a[0]+dx*t-dz/L*o,a[1]+dz*t+dx/L*o,w*(.86+.28*Math.sin(i*.31+q)*Math.sin(i*.13))]);}}
// 道の上の木をどける
function nxClear(){const C=new Map(),K=(x,z)=>(x>>3)*4096+(z>>3);for(const p of NXG.P)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=K(p[0]+i*8,p[1]+j*8);let L=C.get(k);if(!L)C.set(k,L=[]);L.push(p);}
  for(const n of ['conifer','broad']){const D=BK[n],k=D.items.length;D.items=D.items.filter(t=>!(C.get(K(t.x,t.z))||[]).some(p=>Math.hypot(p[0]-t.x,p[1]-t.z)<p[2]+.7));if(D.items.length!==k)D.items.forEach((t,i)=>{t.i=i;});}}
function nxSplat(){const N=NXG.N,S=MAP+60,k=N/(2*S),A=new Float32Array(N*N*4),go=MAPTYPE==='gorge',sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
  const M=N/2+1,F=new Float32Array(M*M*3);for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=i*2/k-S,z=j*2/k-S,o=(j*M+i)*3;F[o]=NAT.fbm(x/38+5,0,z/38+9,3);F[o+1]=NAT.fbm(x/11+1,2,z/11,2);F[o+2]=NAT.fbm(x/62+20,3,z/62,3);}
  const fz=(i,j,e)=>{const o=((j>>1)*M+(i>>1))*3,u=(i&1)*.5+.25,v=(j&1)*.5+.25;return (F[o+e]*(1-u)+F[o+3+e]*u)*(1-v)+(F[o+M*3+e]*(1-u)+F[o+M*3+3+e]*u)*v;};
  for(let j=0;j<N;j++){const z=(j+.5)/k-S;for(let i=0;i<N;i++){const x=(i+.5)/k-S,o=(j*N+i)*4,f=fz(i,j,0),h=fz(i,j,1);let g;if(go){const d=Math.abs(x-riverX(z)),nz=f*.65+h*.35;g=sm(13,30,d+nz*12)*sm(.30,.52,nz+.13*sm(40,90,d));}else g=sm(.36,.60,f*.66+h*.34);
      const e=gsHash(i,j)*.5+gsHash(i>>1,j>>1)*.5-.5;A[o+1]=g+e*.16;A[o+3]=sm(.26,.74,fz(i,j,2)*.62+h*.38+e*.30);}}
  const disc=(x,z,r,fn)=>{const cx=(x+S)*k,cz=(z+S)*k,R=r*k;for(let j=Math.max(0,Math.floor(cz-R));j<=Math.min(N-1,Math.ceil(cz+R));j++)for(let i=Math.max(0,Math.floor(cx-R));i<=Math.min(N-1,Math.ceil(cx+R));i++){const d=Math.hypot(i+.5-cx,j+.5-cz)/R;if(d<1)fn((j*N+i)*4,d);}};
  for(const n of ['conifer','broad'])for(const t of BK[n].items){const s=t.s||1,r=(n==='broad'?4.6:3.9)*s;disc(t.x,t.z,r,(o,d)=>{const e=1-sm(.45,1,d);if(go)A[o]=Math.max(A[o],.52*(1-sm(.15,1,d)));else A[o+1]*=1-e*.88;A[o+2]=Math.max(A[o+2],.42*(1-d));A[o+3]*=1-.6*e;});}
  for(const [x,z,r] of NXR)if(r>0)disc(x,z,r*1.5+1,(o,d)=>{A[o+2]=Math.max(A[o+2],.9*(1-sm(.45,1,d)));A[o+1]*=.45+.55*d;});
  for(const [x,z,w] of NXG.P)disc(x,z,w+1.5,(o,d)=>{A[o]=Math.max(A[o],1-sm(w/(w+1.5)*.72,1,d));});
  for(const [x,z] of NXG.C)disc(x,z,13,(o,d)=>{A[o]=Math.max(A[o],.62*(1-sm(.35,1,d))+.10);});
  const D=new Uint8Array(N*N*4);for(let i=0;i<D.length;i++)D[i]=clamp(A[i],0,1)*255;NXG.D=D;const t=NXG.s.value;if(t)t.dispose();const T=NXG.s.value=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.flipY=false;T.needsUpdate=true;}
// 木を切り開いて、野営地を作る。場所は地図ごとに決まっている（二人プレイでも同じ）
function nxCamp(cx,cz,yaw,R){NXG.C.push([cx,cz]);const c=Math.cos(yaw),s=Math.sin(yaw),P=(x,z)=>[cx+x*c+z*s,cz-x*s+z*c],put=(n,x,z,a)=>{const [X,Z]=P(x,z);if(Math.abs(X)>MAP-16||Math.abs(Z)>MAP-16)return;for(const b of buildings)if(X>b.minX-1.6&&X<b.maxX+1.6&&Z>b.minZ-1.6&&Z<b.maxZ+1.6)return;bk(n,X,Z,yaw+(a||0));};
  for(const n of ['conifer','broad']){const D=BK[n],k=D.items.length;D.items=D.items.filter(t=>Math.hypot(t.x-cx,t.z-cz)>13.5);if(D.items.length!==k)D.items.forEach((t,i)=>{t.i=i;});}
  put('mtent',-5.2,-3.4,.12);put('mtent',1.6,-4.6,-.05);if(R()<.7)put('mtent',7.6,-2.6,-.35);put('mast',-1.8,1.4,R());put('gen',4.4,1.6,.4);put('sup',-6.6,2.4,.25);put('sup',-4.4,3.2,-.2);put('sup',8.4,2.6,1.4);
  for(let k=-2;k<=2;k++){const a=k*.36;put('sbag',Math.sin(a)*9.6,Math.cos(a)*9.6,a);}put('barr',-7.6,7.4,-.7);put('barr',7.4,7.6,.7);put('tsign',10.4,5.2,.3);}
// 岸の小石、草、流木など
function nxStones(n,at,k){const L=[];for(let j=0;j<3;j++){const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=1+.42*(NAT.fbm(x*1.2+j*9,y*1.2,z*1.2+j*5,3)-.5);p.setXYZ(i,x*q,y*q*.62,z*q);}g.computeVertexNormals();
    const V=new Map(),N=g.attributes.normal,A=[];for(let i=0;i<p.count;i++){const s=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();let e=V.get(s);if(!e)V.set(s,e=new V3());e.x+=N.getX(i);e.y+=N.getY(i);e.z+=N.getZ(i);A.push(e);}A.forEach((e,i)=>{const l=e.length()||1;N.setXYZ(i,e.x/l,e.y/l,e.z/l);});
    const m=Math.ceil(n/3),im=new THREE.InstancedMesh(g,nxMat(nxMoss()*.6,1),m);for(let i=0;i<m;i++){const [x,z,s]=at(),w=(k()-.5)*.16,v=.8+.45*k();_q.setFromEuler(_e.set((k()-.5)*.5,k()*6.28,(k()-.5)*.5));_p.set(x,groundY(x,z)+s*.12,z);_s.set(s*(.8+.5*k()),s,s*(.8+.5*k()));_m.compose(_p,_q,_s);im.setMatrixAt(i,_m);im.setColorAt(i,_col.setRGB(v*(1+w),v,v*(1-w)));}
    shade(im,false,true);im.frustumCulled=false;if(twTake(im,{name:'小石',d0:MOB?16:50,d1:MOB?75:220,tr:.25,te:.08}))worldGroup.add(im);}}
const NXC={};
// 草花のカード：葦（背の高い草）と、野の花。絵は part_leaf.js の lfc
function nxCard(k){return NXC[k]||(NXC[k]=k==='reed'?{g:lfTuft('reed',1.7,1.95,3),m:TREEX.leafMats[3]}:{g:lfTuft('flower',.95,.70,3),m:TREEX.leafMats[3]});}
function nxCards(k,n,at,R,br){br=br||1;const {g,m}=nxCard(k),im=new THREE.InstancedMesh(g.clone(),m,n);for(let i=0;i<n;i++){const [x,z]=at(),v=.8+.4*R();_q.setFromAxisAngle(_v1.set(0,1,0),R()*6.28);_p.set(x,groundY(x,z),z);_s.setScalar(.7+.6*R());_m.compose(_p,_q,_s);im.setMatrixAt(i,_m);im.setColorAt(i,_col.setRGB(v*br,v*br,v*.95*br));}
  shade(im,false,true);im.frustumCulled=false;if(twTake(im,{name:k==='reed'?'葦':'野の花',d1:MOB?(k==='reed'?110:55):(k==='reed'?260:130)}))worldGroup.add(im);}
// 森
const nxLoop=()=>{const c=MAP-7;for(let i=0;i<4;i++)for(let u=-c;u<=c;u+=1.6){const o=1.1*Math.sin(u*.043+i*2)+.5*Math.sin(u*.19+i);NXG.P.push([i===0?u:i===1?u:i===2?c+o:-c+o,i===0?c+o:i===1?-c+o:u,3.1+.5*Math.sin(u*.11+i)]);}};
function nxForest(){nxDefs();const R=mulberry32(5150),E=MAP-20,sp=(r0)=>{let x,z,t=0;do{x=(R()*2-1)*E;z=(R()*2-1)*E;t++;}while(t<30&&(Math.hypot(x,z)<r0||nxHit(x,z,2)));return [x,z];};
  const Q=[[74,.7,2.2],[118,2.75,-.6],[104,4.6,.9]].map(([r,a,y])=>{const c=[Math.cos(a)*r,Math.sin(a)*r];nxCamp(c[0],c[1],y,R);return c;}),c=MAP-7;nxLoop();nxPath([0,0],Q[0],1.5,R);nxPath([0,0],Q[1],1.5,R);nxPath([0,0],Q[2],1.5,R);nxPath(Q[0],[c,Q[0][1]+30],1.4,R);nxPath(Q[1],[Q[1][0]-20,c],1.4,R);nxPath(Q[2],[Q[2][0]+40,-c],1.4,R);nxPath(Q[1],[-c,-30],1.3,R);nxClear();
  const n=HQ?46:30;for(let i=0;i<n;i++){const [x,z]=sp(15);bk('stump',x,z,R()*6.28,.75+.6*R());}for(let i=0;i<(HQ?34:22);i++){const [x,z]=sp(18);bk('flog',x,z,R()*6.28,.8+.45*R());}for(let i=0;i<7;i++){const [x,z]=sp(24);bk('lpile',x,z,R()*6.28);}
  for(let i=0;i<10;i++){const a=i/10*6.283+.3,r=MAP-15;bk(i&1?'tsign1':'tsign',clamp(Math.cos(a)*r*1.25,-r,r),clamp(Math.sin(a)*r*1.25,-r,r),-a+Math.PI/2+Math.PI);}
  nxStones(HQN?420:210,()=>{const [x,z]=sp(6);return [x,z,.12+.42*R()*R()];},R);nxCards('flower',HQN?420:200,()=>{const [x,z]=sp(4),k=R();return [x+k,z];},R);}
const nxHit=(x,z,r)=>{for(const b of buildings)if(x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r)return true;return false;};
// 渓谷
function nxGorge(){nxDefs();const R=mulberry32(6160),E=MAP-20,sd=()=>R()<.5?-1:1,land=r0=>{let x,z,t=0;do{x=(R()*2-1)*E;z=(R()*2-1)*E;t++;}while(t<40&&(Math.abs(x-riverX(z))<19||Math.hypot(x,z)<r0||nxHit(x,z,2)));return [x,z];},bank=(a,b)=>{const z=(R()*2-1)*(MAP-6);return [riverX(z)+sd()*(a+(b-a)*Math.pow(R(),1.4)),z];};
  for(const [x,z,y] of [[-62,54,.6],[-88,-92,2.4],[8,-124,-1.2]])nxCamp(x,z,y,R);{const c=MAP-7;nxLoop();nxPath([0,0],[-62,54],1.6,R);nxPath([0,0],[-88,-92],1.6,R);nxPath([-88,-92],[8,-124],1.5,R);nxPath([-62,54],[-90,c],1.5,R);nxPath([-88,-92],[-c,-70],1.5,R);nxPath([8,-124],[0,-c],1.5,R);nxClear();}
  for(let i=0;i<(HQ?16:11);i++){const [x,z]=bank(9.5,16);if(!nxHit(x,z,1.5))bk('flog',x,z,R()*6.28,.75+.4*R());}for(let i=0;i<14;i++){const [x,z]=land(16);bk('stump',x,z,R()*6.28,.8+.5*R());}for(let i=0;i<9;i++){const [x,z]=land(18);bk('flog',x,z,R()*6.28,.8+.4*R());}
  for(let i=0;i<8;i++){const a=i/8*6.283+.3,r=MAP-15;const x=clamp(Math.cos(a)*r*1.25,-r,r),z=clamp(Math.sin(a)*r*1.25,-r,r);if(Math.abs(x-riverX(z))>17)bk(i&1?'tsign1':'tsign',x,z,-a+Math.PI/2+Math.PI);}
  let q=0;nxStones(HQN?1500:720,()=>{if(q++%10<8){const [x,z]=bank(7.2,19);return [x,z,.10+.55*Math.pow(R(),2.4)];}const [x,z]=land(6);return [x,z,.12+.5*R()*R()];},R);
  nxCards('reed',HQN?380:190,()=>bank(8.3,12.5),R);nxCards('flower',HQN?620:300,()=>{const [x,z]=land(4);return [x,z];},R);}

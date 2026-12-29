// ================= ビル：遠くの外壁と、近くの形 =================
// 遠く：前は、市松もようの絵を貼った箱だった（材質 21 種類）。近くのビルと同じ階の高さ・窓の数・壁の色で、外壁の絵（fp/x/fac.webp、asset/town/fac.py）を 1 つの材質で貼る。屋上の塔屋、柱、1 階の店も付ける
//   絵は 1024×512 の 8 枚重ね。頂点の aux＝(何枚目, 窓明かりの分け方, 建物ごとの番号, 金属の映りこみ)
// 近く：柱、ひさし、たての羽、階段室の壁、玄関、軒、室外機、ダクト、屋上の設備を足す。どれを付けるかは建物の大きさから決めるので、遠くの形とそろい、二人プレイでも同じになる。敵と車両の当たり判定は箱のまま（出っぱりは、手の届く高さでは 30cm まで）。それより出た物と屋上の設備は、人だけが見えている形に当たる（atBlds）
const BFU={t:{value:null},e:{value:new THREE.Vector2(.25,0)}};
function bfTex(){const W=1024,H=512,N=8,p=new Uint8Array(4*4*N*4);for(let i=0;i<p.length;i+=4){p[i]=p[i+1]=p[i+2]=178;p[i+3]=70;}
  const t=new THREE.DataTexture2DArray(p,4,4,N);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;BFU.t.value=t;
  fetch('fp/x/fac.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(im=>{const o=new Uint8Array(W*H*4*N),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});let k=0;
    const go=()=>{x.drawImage(im,(k&1)*W,(k>>1)*H,W,H,0,0,W,H);const a=x.getImageData(0,0,W,H).data,q=k*W*H*4;x.drawImage(im,(k&3)*W/2,H*4+(k>>2)*H/2,W/2,H/2,0,0,W,H);const m=x.getImageData(0,0,W,H).data;for(let i=0;i<a.length;i+=4){o[q+i]=a[i];o[q+i+1]=a[i+1];o[q+i+2]=a[i+2];o[q+i+3]=m[i];}
      if(++k<N){setTimeout(go,0);return;}c.width=c.height=1;t.dispose();t.image={data:o,width:W,height:H,depth:N};t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=MOB?4:8;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;if(MOB)t.image={data:null,width:W,height:H,depth:N};};};go();}).catch(()=>{});}
const BFM=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,envMapIntensity:1.15});m.userData.vrPlain=false;m.userData.vwAux=true;
  m.onBeforeCompile=sh=>{if(!BFU.t.value)bfTex();sh.uniforms.bfT=BFU.t;sh.uniforms.bfE=BFU.e;
    sh.vertexShader='attribute vec4 aux;varying vec4 vF;varying vec2 vFu;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=aux;vFu=uv;');
    sh.fragmentShader='uniform highp sampler2DArray bfT;uniform vec2 bfE;varying vec4 vF;varying vec2 vFu;\nfloat bfH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n'+sh.fragmentShader
      .replace('#include <map_fragment>',`vec4 bf=texture(bfT,vec3(vFu,floor(vF.x+.5)));float bg=bf.a;bf.rgb*=bf.rgb*(bf.rgb*.305306011+.682171111)+.012522878;`)
      .replace('#include <color_fragment>','{float k=step(.5,vF.x)*step(vF.x,1.5);diffuseColor.rgb=bf.rgb*mix(vColor.rgb*1.25,vec3(1.),bg*(1.-k));}')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.10,bg);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=bg*vF.w;')
      .replace('#include <emissivemap_fragment>',`if(vF.y>.5){float sd=floor(vF.z)*.37;vec2 c=floor(vFu*vec2(floor(vF.y+.5),8.));float h=bfH(c+sd),of=step(48.,vF.y),l=step(mix(h,bfH(vec2(floor(c.x/6.),c.y)*1.7+sd),of*.85),mix(.12,.55,bfE.y));totalEmissiveRadiance+=mix(vec3(.56,.44,.30)*(.6+.8*h),vec3(.50,.51,.49)*(.85+.3*h),of)*(l*bg*(.35+bf.g*1.6));}
 else if(vF.y<-.5)totalEmissiveRadiance+=bf.rgb*(bfE.x*.55*step(bf.g*.3+bf.b*.3,2.));`);};
  m.customProgramCacheKey=()=>'bfm';return m;})();
// 壁の絵の平均の色（遠くの壁を、近くの壁と同じ色にする）
const BFW=new Map();function bfWall(m){let r=BFW.get(m);if(r)return r;r=[.45,.44,.42];const im=m&&m.map&&m.map.image;if(im&&im.width){const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,8,8);const d=x.getImageData(0,0,8,8).data;r=[0,0,0];for(let i=0;i<256;i+=4)for(let k=0;k<3;k++)r[k]+=Math.pow(d[i+k]/255,2.2)/64;}BFW.set(m,r);return r;}
// 階の高さ：前は 3.9m か 3.1m のままで、いちばん上の階の窓が屋上の手すりの壁で切れていた。残りの高さが階の数で割り切れるようにする
const bdFH=(H,off)=>H/Math.max(1,Math.round(H/(off?3.9:3.1)));
// 建物ごとの形の決め方
function bdSty(w,d,h,type){const R=mulberry32(Math.round(w*977+d*613+h*89)+type.length*7),r=Array.from({length:14},R),S={r,seed:Math.floor(r[0]*61)+.5,pil:0,eave:0,fin:0,gl:r[1]<.6,tall:h>48};
  if(type==='office'){if(r[2]<.40)S.pil=4;else if(r[2]<.66)S.eave=.42;else if(r[2]<.88)S.fin=1;}
  else if(type==='glass')S.fin=r[2]<.5?2:r[2]<.8?4:0;else if(type==='brick')S.pil=r[2]<.6?2:0;else if(type==='tile')S.pil=r[2]<.35?3:0;
  S.core=(type==='office'||type==='glass')&&r[3]<.55||(type==='apart'&&h>30&&r[3]<.6);S.ce=r[4]<.5;                                        // 階段室・エレベーターの縦の壁
  S.lou=(type==='office'||type==='glass')&&h>24&&r[5]<.6;                                                                                  // いちばん上の、設備の階（羽板）
  S.corn=!(type==='office'||type==='glass')&&h<34&&r[6]<.6;                                                                              // 軒の出っぱり
  if(w>9&&d>9){const big=S.tall||(h>30&&r[7]<.5),pw=big?w*(.40+.14*r[8]):3.2,pd=big?d*(.42+.12*r[9]):4;S.ph=[(r[10]-.5)*Math.max(0,w-pw-(big?5:4)),(r[11]-.5)*Math.max(0,d-pd-(big?5:4)),pw,pd,big?3.6+2.2*r[12]:3,big];}
  S.vt=[[1,1,1],[.80,1,.96],[.92,.98,1.08],[1.12,1.0,.86],[1.25,1.28,1.3]][Math.floor(r[13]*5)];return S;}
// となりの建物とくっついて見えない面（blank）、下の方だけ見えない面（low：[向き x, 向き z, 見えない高さ]）、すぐ後ろに別の建物がある面（tight：バルコニーや大きな出っぱりを付けない）。どれも realBlock で決める。前は、見えない面にも窓や柱を作っていて、出っぱりどうしがめり込んで、ちらついていた
const bdBal=(type,si,L,tg)=>(type==='concrete'||type==='apart')&&si<2&&L>9&&!tg,bdCore=(S,L,si)=>S.core&&L>13&&si===(S.ce?2:0);
function bdLow(low,f,H0,FH){const q=low&&low.find(n=>bdSide(n,f));return q?Math.max(0,H0+Math.floor((q[2]+.05-H0)/FH)*FH):0;}
const bdSide=(n,f)=>n&&Math.abs(n[0]-f.n[0])<.01&&Math.abs(n[1]-f.n[2])<.01;
// 非常階段から屋上に出る所（gap：part_stair.js の vstGap）の前。ここに重なる屋上の設備は作らない
function bdClr(gp,w,d){if(!gp)return()=>false;const [nx,nz]=gp.n,a=gp.s-gp.c-.35,b=gp.e-gp.c+.35,q=(nx?w:d)/2,I=(nx||nz)>0?[q-3.2,q]:[-q,-q+3.2],X=nx?I:[a,b],Z=nx?[a,b]:I;return(x0,z0,x1,z1)=>x1>X[0]&&x0<X[1]&&z1>Z[0]&&z0<Z[1];}
// ---- 遠くの形
function bdFar(w,d,h,type,shop,tint,MW,wk,blank,front,helo,tight,gap){const S=bdSty(w,d,h,type),P=[],N=[],U=[],C=[],A=[],I=[],sd=S.seed,hw=w/2,hd=d/2,y_=-h/2,glz=type==='glass',off=glz||type==='office',H0=shop?4.4:0,FH=bdFH(h-H0,off),ph=glz?1.6:1.05,wc=bfWall(MW[wk]).map((v,i)=>Math.min(1,v*tint[i])),tr=bfWall(off?MW.trimG||MW.granite:MW.trim||MW.conc);
  const SS=[{o:[-hw,hd],t:[1,0],n:[0,1],L:w},{o:[hw,-hd],t:[-1,0],n:[0,-1],L:w},{o:[hw,hd],t:[0,-1],n:[1,0],L:d},{o:[-hw,-hd],t:[0,1],n:[-1,0],L:d}];
  const Q=(p,n,uv,L,ce,me,col)=>{const b=P.length/3;for(let k=0;k<4;k++){P.push(p[k][0],p[k][1]+y_,p[k][2]);N.push(n[0],n[1],n[2]);U.push(uv[k*2],uv[k*2+1]);C.push(col[0],col[1],col[2]);A.push(L,ce,sd,me);}I.push(b,b+1,b+2,b,b+2,b+3);};
  const fq=(f,a0,a1,y0,y1,o,u0,v0,u1,v1,L,ce,me,col)=>{const p=(a,y)=>[f.o[0]+f.t[0]*a+f.n[0]*o,y,f.o[1]+f.t[1]*a+f.n[1]*o];Q([p(a0,y0),p(a1,y0),p(a1,y1),p(a0,y1)],[f.n[0],0,f.n[1]],[u0,v0,u1,v0,u1,v1,u0,v1],L,ce,me,col);};
  const row=(f,a0,a1,y0,y1,o,n,col,ce,u)=>{u=u||0;fq(f,a0,a1,y0,y1,o,u+a0/64,(n*64+63)/512,u+a1/64,(n*64+1)/512,6,ce||0,0,col);};                          // 帯の絵（6 枚目）の n 段目
  const box=(x0,y0,z0,x1,y1,z1,n,col)=>{const V0=(n*64+(n===5?28:63))/512,V1=(n*64+(n===5?6:1))/512,g=(a,b,c,e,nx,nz,l)=>Q([a,b,c,e],[nx,0,nz],[0,V0,l/64,V0,l/64,V1,0,V1],6,0,0,col);g([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,1,x1-x0);g([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,-1,x1-x0);g([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,z1-z0);g([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,z1-z0);
    Q([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[.05,.1,.05+(x1-x0)/64,.1,.05+(x1-x0)/64,.1+(z1-z0)/32,.05,.1+(z1-z0)/32],7,0,0,[.5,.5,.5]);};
  const fin=()=>{const g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3],['aux',A,4]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.setIndex(I);g.computeBoundingSphere();return g;};
  if(type==='shed'){const lx=w>=d,FR=lx?[SS[0],SS[1]]:[SS[2],SS[3]],GA=lx?[SS[2],SS[3]]:[SS[0],SS[1]],R=mulberry32(Math.round(w*971+d*577+h*131)),dh=Math.min(4.8,h-3.6),yc=dh+1.32;R();   // 倉庫（形は part_port.js の ptShed と同じ寸法）
    for(const f of SS){row(f,0,f.L,0,h,0,5,wc);row(f,0,f.L,0,1.1,.03,5,[.50,.49,.46]);}
    for(const f of FR){const L=f.L,n=Math.max(2,Math.floor(L/9.2)),dw=Math.min(5,L/n-2.6);for(let i=0;i<n;i++){const c=(i+.5)*L/n,r=R(),k=r<.5?0:r<.76?1:2;R();R();row(f,c-dw/2,c+dw/2,0,dh,.05,4,k===0?[1,1,1]:k===1?[.38,.80,.86]:[.10,.10,.10]);}
      row(f,.5,L-.5,h-1.65,h-.75,.03,4,[.85,.95,1]);row(f,.25,L-.25,yc-.1,yc+.24,2.6,5,[.40,.44,.48]);const e=(a,o)=>[f.o[0]+f.t[0]*a+f.n[0]*o,yc+.14,f.o[1]+f.t[1]*a+f.n[1]*o];Q([e(.25,2.6),e(L-.25,2.6),e(L-.25,0),e(.25,0)],[0,1,0],[0,.68,.5,.68,.5,.66,0,.66],6,0,0,[.36,.42,.47]);}
    const hx=(lx?w:d)/2+.12,hz=(lx?d:w)/2+.22,pt=(a,y,b)=>lx?[a,y,b]:[b,y,-a];for(const s of [1,-1])Q([pt(-hx*s,h+.05,hz*s),pt(hx*s,h+.05,hz*s),pt(hx*s,h+.61,0),pt(-hx*s,h+.61,0)],lx?[0,1,s*.06]:[s*.06,1,0],[0,.74,1,.74,1,.65,0,.65],6,0,0,[.78,.80,.82]);
    for(const f of GA){const L=f.L,m=[f.o[0]+f.t[0]*L/2,h+.61,f.o[1]+f.t[1]*L/2];Q([[f.o[0],h,f.o[1]],[f.o[0]+f.t[0]*L,h,f.o[1]+f.t[1]*L],m,m],[f.n[0],0,f.n[1]],[0,.70,.5,.70,.25,.66,.25,.66],6,0,0,wc);}return fin();}
  SS.forEach((f,si)=>{const L=f.L,bk=blank&&blank.some(n=>bdSide(n,{n:[f.n[0],0,f.n[1]]})),fr=front?bdSide(front,{n:[f.n[0],0,f.n[1]]}):(si===0||si===2||L>14),tg=tight&&tight.some(n=>bdSide(n,{n:[f.n[0],0,f.n[1]]})),gp=gap&&bdSide(gap.n,{n:[f.n[0],0,f.n[1]]});let yb=0,PS=[[0,L]];
    if(shop&&!bk){yb=H0;const u=Math.floor(sd+si*3)%8/8,n=Math.floor(sd*3+si)%3;if(fr)fq(f,0,L,0,H0,.1,u,(n*64+63)/512,u+L/64,(n*64+1)/512,6,-1,0,[.8,.8,.8]);else row(f,0,L,0,H0,0,7,wc,0,u);}
    const top=S.lou&&!bk?h-FH:h;
    if(bk)row(f,0,L,0,h,0,5,wc);
    else{let l,nb,B;if(off){l=glz?1:0;nb=Math.max(1,Math.round(L/1.6));B=64;}else if(bdBal(type,si,L,tg)){l=type==='concrete'&&S.gl?3:2;nb=Math.max(1,Math.round(L/3.6));B=16;}else{l=type==='apart'?5:4;nb=Math.max(1,Math.round(L/(type==='brick'?2.4:2.6)));B=32;}
      const u=Math.floor((sd*7+si*5)%B)/B,v=Math.floor(sd*3+si)%8/8,dp=l===2||l===3?1.1:0;fq(f,0,L,yb,top,0,u,v,u+nb/B,v-(top-yb)/(FH*8),l,B,glz?.45:0,glz?S.vt.map(q=>q*.8):wc);
      if(top<h)row(f,0,L,top,h,.05,4,tr.map(q=>q*1.1));}
    if(gp){const k=gap.ax==='x'?1:0,q=v=>(v-gap.c-f.o[k])*f.t[k],a=Math.min(q(gap.s),q(gap.e)),b=Math.max(q(gap.s),q(gap.e));PS=[[0,a],[b,L]];}   // 屋上の壁。非常階段の出口は開ける
    for(const [a,b] of PS){if(b-a<.05)continue;row(f,a,b,h,h+ph+.1,.03,5,wc);
      if(gap&&LITE2){const p=(s,y,o)=>[f.o[0]+f.t[0]*s+f.n[0]*o,y,f.o[1]+f.t[1]*s+f.n[1]*o],Y=h+ph+.1,u=(b-a)/64;Q([p(b,h,-.25),p(a,h,-.25),p(a,Y,-.25),p(b,Y,-.25)],[-f.n[0],0,-f.n[1]],[0,383/512,u,383/512,u,321/512,0,321/512],6,0,0,wc);Q([p(a,Y,.03),p(b,Y,.03),p(b,Y,-.25),p(a,Y,-.25)],[0,1,0],[0,.70,u,.70,u,.69,0,.69],6,0,0,wc);}}   // 画質「低」では、この形のまま屋上に立つので、壁の内側と上も作る
    if(bk||gp)return;const nb=Math.max(1,Math.round(L/1.6)),tc=tr.map(q=>Math.min(1,q*1.15));
    if(S.pil){const st=S.pil*(off?L/nb:L/Math.max(1,Math.round(L/(type==='brick'?2.4:2.6)))),q=off?.33:.24,o=off?.28:.16;for(let a=0;a<=L+.01;a+=st){const c=clamp(a,q,L-q);row(f,c-q,c+q,H0,h+.8,o,5,off?tc:wc);if(off&&L-a>.1){const p=[f.o[0]+f.t[0]*(c+q),f.o[1]+f.t[1]*(c+q)],e=[p[0]+f.n[0]*o,p[1]+f.n[1]*o];Q([[e[0],H0,e[1]],[p[0],H0,p[1]],[p[0],h,p[1]],[e[0],h,e[1]]],[f.t[0],0,f.t[1]],[0,.65,.01,.65,.01,.66,0,.66],6,0,0,tc);}}}
    if(bdCore(S,L,si)&&!tg){const W=type==='apart'?3:4.2,a=S.r[5]<.5?0:L-W;fq(f,a,a+W,H0,h+ph+(type==='apart'?1.2:0),.34,.02,(6*64+63)/512,.02+W/64,(6*64+1)/512,6,0,0,tc);}});
  const ro=S.r[9]<.62?0:.5;Q([[-hw,h+.02,hd],[hw,h+.02,hd],[hw,h+.02,-hd],[-hw,h+.02,-hd]],[0,1,0],[ro+.01,.02,ro+.01+w/64*.98,.02,ro+.01+w/64*.98,.02+d/32*.98,ro+.01,.02+d/32*.98],7,0,0,[.5,.5,.5]);
  if(S.ph&&!helo){const [x,z,pw,pd,H,big]=S.ph;box(x-pw/2,h,z-pd/2,x+pw/2,h+H,z+pd/2,big?4:5,big?tr:wc);}
  return fin();}
// 玄関のひさしが道の上に出ている所 [x0,x1,z0,z1]。下の bdTrim と同じ決め方（歩道橋の階段を、ここに重ねない）
function bdPorch(b){const off=b.vt==='office'||b.vt==='glass',w=b.maxX-b.minX,d=b.maxZ-b.minZ,A=[];if(!b.vt||b.vs||b.vt==='shed'||b.vt==='house')return A;[[0,1,w],[0,-1,w],[1,0,d],[-1,0,d]].forEach(([nx,nz,L],si)=>{const f={n:[nx,0,nz]},has=l=>l&&l.some(n=>bdSide(n,f));if(L<=6||has(b.bk)||has(b.tg)||!(b.fr?bdSide(b.fr,f):si===0||si===2||L>14)||bdBal(b.vt,si,L,false)||bdLow(b.lw,f,0,bdFH(b.h,off)))return;
    const nb=Math.max(1,Math.round(L/1.6)),c=off?Math.round(nb/2)*L/nb-L/2:0,u=off?3.25:1.6,q=off?1.9:1.1,x=(b.minX+b.maxX)/2+nx*w/2+nz*c,z=(b.minZ+b.maxZ)/2+nz*d/2-nx*c;A.push(nx?[Math.min(x,x+nx*q),Math.max(x,x+nx*q),z-u,z+u]:[x-u,x+u,Math.min(z,z+nz*q),Math.max(z,z+nz*q)]);});return A;}
// バルコニーと玄関のひさしが、壁から出ている所。となりのビルの非常階段（part_stair.js）を、ここに重ねない
function bdOut(b){const A=bdPorch(b);for(const s of [1,-1]){const f={n:[0,0,s]},has=l=>l&&l.some(n=>bdSide(n,f));if(bdBal(b.vt,s>0?0:1,b.maxX-b.minX,has(b.tg))&&!has(b.bk))A.push(s>0?[b.minX,b.maxX,b.maxZ,b.maxZ+1.35]:[b.minX,b.maxX,b.minZ-1.35,b.minZ]);}return A;}
// ---- 近くの形に足す部品。g＝形をためる入れ物、T＝面の道具、置き場は 0 壁 1 ガラス 2 金属 3 暗い色 7 石やコンクリート
function bdTrim(g,T,w,d,h,type,o){const {SS,P_,fq,RB}=T,{H0,FH,shop}=o,S=bdSty(w,d,h,type),glz=type==='glass',off=glz||type==='office',ph=glz?1.6:1.05,R=mulberry32(Math.round(S.seed*999+h*7)),DKM=[.42,.44,.47];
  const vb=(s,f,a0,a1,y0,y1,q,c,cap)=>{fq(g,s,f,a0,a1,y0,y1,q,null,c);g.quad(s,P_(f,a0,y0,0),P_(f,a0,y0,q),P_(f,a0,y1,q),P_(f,a0,y1,0),-f.t[0],0,-f.t[2],null,c);g.quad(s,P_(f,a1,y0,q),P_(f,a1,y0,0),P_(f,a1,y1,0),P_(f,a1,y1,q),f.t[0],0,f.t[2],null,c);
    if(cap&1)g.quad(s,P_(f,a0,y1,q),P_(f,a1,y1,q),P_(f,a1,y1,0),P_(f,a0,y1,0),0,1,0,null,c);if(cap&2)g.quad(s,P_(f,a0,y0,0),P_(f,a1,y0,0),P_(f,a1,y0,q),P_(f,a0,y0,q),0,-1,0,null,c);};
  const hb=(s,f,a0,a1,y0,y1,q,c)=>{fq(g,s,f,a0,a1,y0,y1,q,null,c);g.quad(s,P_(f,a0,y1,q),P_(f,a1,y1,q),P_(f,a1,y1,0),P_(f,a0,y1,0),0,1,0,null,c);g.quad(s,P_(f,a0,y0,0),P_(f,a1,y0,0),P_(f,a1,y0,q),P_(f,a0,y0,q),0,-1,0,null,c);};
  const win=(f,a0,a1,y0,y1,q,n)=>{g.aux=[R(),R(),0,0];fq(g,1,f,a0,a1,y0,y1,q,[0,0,n||1,0,n||1,1,0,1]);g.aux=[0,0,0,0];};let ac=MOB?7:14;
  SS.forEach((f,si)=>{const L=f.L;if(bdSide(RB.gap&&RB.gap.n,f)||(RB.blank&&RB.blank.some(n=>bdSide(n,f))))return;
    const front=RB.front?bdSide(RB.front,f):(si===0||si===2||L>14),tg=RB.tight&&RB.tight.some(n=>bdSide(n,f)),lw=bdLow(RB.low,f,H0,FH),bal=bdBal(type,si,L,tg),core=bdCore(S,L,si)&&!tg,cW=type==='apart'?3:4.2,cA=S.r[5]<.5?0:L-cW,bl=k=>RB.blank&&RB.blank.some(n=>Math.abs(n[0]-k*f.t[0])<.01&&Math.abs(n[1]-k*f.t[2])<.01)?0:1,e0=bl(-1),e1=bl(1),nb=Math.max(1,Math.round(L/1.6)),nw=Math.max(1,Math.round(L/(type==='brick'?2.4:2.6))),y0=lw||(shop?H0:0),top=S.lou?h-FH:h;
    if(S.pil&&!bal){const st=off?S.pil*L/nb:S.pil*L/nw,q=off?.33:.24;for(let a=0;a<=L+.01;a+=st){const c=clamp(a,q,L-q);if(core&&c-q>cA-.01&&c+q<cA+cW+.01)continue;vb(off?7:0,f,c-q,c+q,y0,h+.8,off?.28:.16,off?[1.08,1.08,1.08]:null,1);}}
    if(S.fin&&!tg){const e=glz?S.fin:1,q=glz?.07:.045,z=glz?.24:.30;for(let i=0;i<=nb;i+=e){const c=clamp(i*L/nb,q,L-q);vb(2,f,c-q,c+q,y0,top,z,glz?[.36,.38,.41]:[.86,.88,.90]);}}
    if(S.eave&&!tg)for(let y=y0,e=(FH-2.1)*.55+2.13;y<top-1;y+=FH)hb(7,f,-S.eave*e0,L+S.eave*e1,y+e,y+e+.14,S.eave);
    if(S.lou){fq(g,3,f,0,L,top,h,.05,null,[.8,.8,.8]);const n=MOB?5:10;for(let k=0;k<n;k++){const y=top+(k+.35)*FH/n;hb(2,f,0,L,y,y+.13,.17,[.62,.64,.66]);}hb(7,f,-.12*e0,L+.12*e1,top-.14,top+.06,.2);}
    if(core){const W=cW,a=cA;vb(7,f,a,a+W,y0,h+ph+(type==='apart'?1.2:0),.34,[1.1,1.1,1.1],3);for(let y=y0;y<h-2;y+=FH)win(f,a+W/2-.32,a+W/2+.32,y+.95,y+3.0,.35);}
    if(S.corn&&!tg)hb(7,f,-.3*e0,L+.3*e1,h-.34,h+.02,.30);
    if(bal){for(const a of [0,L-.14])vb(0,f,a,a+.14,y0,h,1.25,null,3);hb(7,f,0,L,h-.18,h+.01,1.32);}
    else if(!off&&!tg)for(let y=y0+FH;y<h-2&&ac>0;y+=FH)for(let i=0;i<nw&&ac>0;i++)if(R()<.13){ac--;const bw=L/nw,ww=type==='apart'?1.6:1.3,a=Math.min(L-.9,(i+.5)*bw+ww/2+.10),b=y+.42,C=[.92,.92,.89];vb(7,f,a,a+.76,b,b+.56,.30,C,3);fq(g,3,f,a+.07,a+.50,b+.07,b+.49,.305,null,[.7,.7,.7]);}
    // 玄関（1 階が店ではないビル）
    if(front&&!shop&&!bal&&!lw&&!tg&&L>6){const e=off?2.4:1.0,H=off?3.0:2.3,q=.30,c=off?Math.round(nb/2)*L/nb:L/2,z=off?.5:.25,m=off?7:7,k=off?[.8,.8,.8]:[.95,.93,.9];vb(m,f,c-e-z,c-e,0,H,q,k);vb(m,f,c+e,c+e+z,0,H,q,k);hb(m,f,c-e-z,c+e+z,H,H+(off?.55:.32),q,k);win(f,c-e,c+e,.02,H,.05,off?3:2);
      const u=e+z+.35,yy=H+(off?.10:.02),t=.15;vb(2,f,c-u,c+u,yy,yy+t,off?1.9:1.1,DKM,3);}
    // 店の換気のダクト
    if(shop&&!front&&!bal&&!lw&&S.r[8]<.6&&L>5){const p=P_(f,.7,0,.30);g.cyl(7,p[0],2.6,p[2],.19,h+1.2-2.6,MOB?6:8,[.86,.88,.89]);const p2=P_(f,.7,0,.30);g.cyl(7,p2[0],h+1.2,p2[2],.27,.35,MOB?6:8,[.74,.76,.77],true);}});
  // 屋上：室外機の列、受変電の箱、携帯電話の基地局、塔屋、冷却塔
  if(RB.helo)return;const clr=bdClr(RB.gap,w,d),hw=w/2,hd=d/2,B=(s,x0,y0,z0,x1,y1,z1,c)=>g.box(s,x0,y0,z0,x1,y1,z1,55,c);
  if(S.ph){const [x,z,pw,pd,H,big]=S.ph;if(big){B(7,x-pw/2,h,z-pd/2,x+pw/2,h+H,z+pd/2,[.96,.97,.98]);g.box(7,x-pw/2-.15,h+H,z-pd/2-.15,x+pw/2+.15,h+H+.18,z+pd/2+.15,63,[.9,.9,.9]);
      for(const s of [1,-1]){const zz=z+s*(pd/2+.03),a=x-pw/2+.8,b=x+pw/2-.8,y=h+.9,Y=h+H-.7,l=s>0?a:b,q=s>0?b:a;g.quad(3,[l,y,zz],[q,y,zz],[q,Y,zz],[l,Y,zz],0,0,s,null,[.8,.8,.8]);const n=MOB?4:8;for(let k=0;k<n;k++){const v=y+(k+.5)*(Y-y)/n;g.box(2,a,v-.05,Math.min(zz,zz+s*.1),b,v+.05,Math.max(zz,zz+s*.1),s>0?20:36,[.62,.64,.66]);}}
      const n=pw>9?3:2;for(let k=0;k<n;k++){const cx=x+(k-(n-1)/2)*3;g.cyl(2,cx,h+H+.18,z,1.15,1.5,MOB?10:16,[.82,.84,.85]);g.cyl(3,cx,h+H+1.4,z,.98,.22,MOB?10:16,[.8,.8,.8],true);}}
    else{B(0,x-pw/2,h,z-pd/2,x+pw/2,h+H,z+pd/2,[.82,.8,.76]);g.quad(3,[x-.45,h,z+pd/2+.01],[x+.45,h,z+pd/2+.01],[x+.45,h+2.05,z+pd/2+.01],[x-.45,h+2.05,z+pd/2+.01],0,0,1);g.box(7,x-pw/2-.1,h+H,z-pd/2-.1,x+pw/2+.1,h+H+.12,z+pd/2+.1,63);}}
  if(w>7&&d>7){let e=Math.floor(S.r[10]*4);for(let k=0;k<3&&bdSide(RB.gap&&RB.gap.n,SS[e]);k++)e=(e+1)%4;const f=SS[e],n=Math.min(MOB?4:8,Math.floor((f.L-3)/1.25)),C=[.90,.90,.87];for(let i=0;i<n;i++){const a=1.6+i*1.25,p=P_(f,a,0,-1.05),t=Math.abs(f.t[0])>.5,X=t?.45:.36,Z=t?.36:.45,H=S.tall?1.5:.98;if(clr(p[0]-X,p[2]-Z,p[0]+X,p[2]+Z))continue;B(7,p[0]-X,h+.12,p[2]-Z,p[0]+X,h+H,p[2]+Z,C);g.quad(3,[p[0]-.27,h+H+.01,p[2]+.27],[p[0]+.27,h+H+.01,p[2]+.27],[p[0]+.27,h+H+.01,p[2]-.27],[p[0]-.27,h+H+.01,p[2]-.27],0,1,0,null,[.7,.7,.7]);}
    if(S.r[12]<.55&&h>9){const f2=SS[(e+2)%4];if(!bdSide(RB.gap&&RB.gap.n,f2)){const p=P_(f2,f2.L*.5,0,-1.5),t=Math.abs(f2.t[0])>.5,X=t?1.25:.6,Z=t?.6:1.25;if(!clr(p[0]-X,p[2]-Z,p[0]+X,p[2]+Z))B(7,p[0]-X,h+.1,p[2]-Z,p[0]+X,h+2.1,p[2]+Z,[.84,.86,.82]);}}
    if(S.r[11]<.32&&h>16){const p=P_(SS[(e+1)%4],.7,0,-.7);if(!clr(p[0]-.6,p[2]-.6,p[0]+.6,p[2]+.6)){g.cyl(2,p[0],h,p[2],.07,4.2,6,[.8,.82,.84]);for(let k=0;k<3;k++){const a=k*2.094+.4,x=p[0]+Math.cos(a)*.42,z=p[2]+Math.sin(a)*.42;B(7,x-.13,h+2.5,z-.13,x+.13,h+4.1,z+.13,[1.15,1.15,1.15]);}}}}}

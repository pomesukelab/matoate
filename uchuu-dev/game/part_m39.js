// ================= 作戦 39「前夜」（停電の街に、灯りがもどる。明日の戦場を、自分で作る） =================
// 戦わない作戦。流れは SK.ph：0 真っ暗な街、1 南から順に灯りがもどる、2 旗を立てて、罠と砲を置く（仲間と話すと、手が増える）、3 たき火のそばで朝を待つ（夜が明けて、灯りが消えていく）
// 灯りは part_den.js（区画ごとの電気）、街をふさぐ壁は part_zen.js。街の種は、いつも 7（次の作戦も同じ街で続く。だから、人と物の場所を、じかに書いてある）
// 様子は全部 SK.v の中：f 言った無線の印、tm 22:00 からの分、h 空いている手、fl 旗を立てた所（-1 は、まだ）、pl 杭 10 か所（0 なし、1 地雷、2 自動の銃、3 砲の目標、4 箱）、tk 話した人の印、wk 壁の上の虫、rs 休んだか。相方へは、まとめて 1 つの合図 v で送り、m39Show() が、そのとおりに並べ直す（何回でも同じ答え）
// 「歌」の操作が、この作戦の間だけ、そばにある物で変わる：旗の台「旗」、杭「置く」「替える」、たき火「休む」
const M39L=[];/*M39L*/
// X・Z 始まりの場所、UP 灯りがもどるときのカメラの高さ、H0 始めの手、F たき火、Q 破る所 [x, 名前]、FZ 旗の z、S 杭（破る所からの x と、z）、K 置ける物、RD 無線機、T0・T1・TE 三時、虫が出る時刻、朝（22:00 からの分）
const M39C={X:10,Z:-141,UP:66,H0:5,F:[-16.1,-133.6],Q:[[-158,'西'],[10,'まん中'],[178,'東']],FZ:-148.2,S:[[-7.4,-143],[7.4,-143],[-7.4,-132.5],[7.4,-132.5],[-7.4,-121],[7.4,-121],[-22,-150.4],[22,-150.4],[-9.5,-110.5],[9.5,-110.5]],K:['杭','地雷の束','自動の銃','砲の目標','弾と救急の箱'],RD:[-19.3,-136.4],T0:300,T1:150,TE:470};
// 人の立つ所：[x, z, 高さ, 向き, たき火のそばの場所（火からの x・z）, ひざをつくか]。0 佐伯、1 マルコ、2 東、3 リン、4 戸田、5・6 戸田の班、7〜9 休んでいる班
const M39N=[[2.6,-150.4,0,Math.PI,-1.9,1.1,0],[23.4,-99.3,0,1.2,2.2,-.8,0],[27.1,-94.4,0,0,-.6,1.6,1],[36,-148.9,4.2,Math.PI,.9,1.5,1],[5.9,-136.6,0,.9,3.3,-1.6,1],[3.1,-139.6,0,2.2,-3.4,-1.7,1],[7.4,-131.4,0,-.6,4.7,-.7,0],[0,0,0,0,-2.9,1.3,0],[0,0,0,0,4.5,-2.9,1],[0,0,0,0,-3.7,-3.2,1]];
const M39P=['佐伯','マルコ','東','リン','戸田','オペレーター'];
const M39B={up:0,fr:0,N:new Map()};
// 灯りのもどる順番：遠い南の街から、この街の南の端、そして壁のそばへ。[秒, 列, 行, 1, ちらつき]
function m39Nami(){const R=mulberry32(390),L=[];for(let j=11;j>=3;j--)for(let i=0;i<12;i++){const t=2.6+(11-j)*.92+R()*.85+(i===6||i===5?-.25:0);L.push([t,i,j,1,0]);if(R()<.45)L.push([t-.34,i,j,1,1],[t-.24,i,j,0,1]);}return L;}
// 消える順番：南から。sp 1 行の秒
function m39Kesu(){const R=mulberry32(391),L=[];for(let j=11;j>=3;j--)for(let i=0;i<12;i++)L.push([.6+(11-j)*.78+R()*.7,i,j,0,0]);return L;}
const _m39a=new V3(),_m39b=new V3();
// 灯りがもどる間、スマホと PC のカメラは、上がって南の街を見わたす（操作すると、すぐもどる）
function m39Cam(dt){const B=M39B;if(VR.on||!B.up||!(B.cm>0))return false;const k=B.cm=Math.max(0,Math.min(1,B.cm+(B.cd?-dt*.55:dt*.34)));const e=k*k*(3-2*k);if(!SK.dark)headlamp.intensity=2.8*(1-Math.min(1,e*5));if(k<=0)return false;const yaw=P.yaw,c=camera;
  const px=P.pos.x,pz=P.pos.z,f=8.2;_m39a.set(px-Math.sin(yaw)*f-Math.cos(yaw),P.pos.y+4.3,pz-Math.cos(yaw)*f+Math.sin(yaw));_m39b.set(M39C.X+2,M39C.UP,M39C.Z+14);c.position.copy(_m39a).lerp(_m39b,e);
  const a=e*(wrapPi(0-yaw)),y=yaw+a,pt=P.pitch*(1-e)-.27*e;c.rotation.set(pt,y+Math.PI,0,'YXZ');c.updateMatrixWorld();return true;}
const m39Toki=t=>{const m=(22*60+Math.round(t))%1440;return (m/60|0)+':'+String(m%60).padStart(2,'0');};
const m39Up=()=>{let n=0;for(const q of SK.v.pl)if(q)n++;return n;}; // 置いた数
const m39Kui=(i,f)=>{const q=M39C.S[i],b=M39C.Q[f==null?SK.v.fl:f];return b?[b[0]+q[0],q[1]]:null;};
// ---- 形。点の色だけの 1 つの材質で、種類ごとに 1 回で描く
function m39Mat(){return m39Mat.m||(m39Mat.m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,side:THREE.DoubleSide}));}
function m39Geo(){if(m39Geo.g)return m39Geo.g;const Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cy=(a,b,h,n,o)=>new THREE.CylinderGeometry(a,b,h,n||12,1,!!o),OL=[.20,.22,.13],OD=[.13,.145,.085],WD=[.40,.29,.18],W2=[.30,.21,.13],RE=[.62,.07,.04],WH=[.80,.80,.76],BK=[.05,.05,.05],GY=[.30,.31,.31],SB=[.42,.37,.27],AK=[.72,.09,.10];
  const sb=(x,y,z,r)=>part(new THREE.SphereGeometry(.5,9,6),[x,y,z],[.62,.26,.36],SB.map(v=>v*(.86+.28*((x*7.3+z*3.1)%1+1)%1)),[0,r,0]);
  // 杭：木の棒に、だいだい色の帯と、番号の札
  const k0=merge([part(Cy(.045,.06,1.3,7),[0,.62,0],null,WD),part(Cy(.062,.062,.20,7),[0,1.13,0],null,[.86,.28,.05]),part(Cy(.060,.060,.05,7),[0,.99,0],null,WH),part(Bx(.34,.21,.02),[0,.80,.06],null,[.70,.69,.62]),part(Bx(.20,.035,.024),[0,.82,.062],null,BK)]);
  // 地雷の束：半分うまった 5 つと、三角の札 2 本
  const mi=[];for(const [x,z] of [[0,0],[1.7,.9],[-1.5,1.3],[1.3,-1.5],[-1.6,-1.2]])mi.push(part(Cy(.21,.24,.10,14),[x,.05,z],null,OL),part(Cy(.10,.12,.05,10),[x,.12,z],null,OD),part(Cy(.035,.035,.03,8),[x,.155,z],null,RE));
  for(const [x,z,r] of [[2.3,-.3,.4],[-2.2,.1,-.3]])mi.push(part(Cy(.018,.018,.72,6),[x,.36,z],null,GY),part(new THREE.CylinderGeometry(.24,.24,.02,3),[x,.74,z+.02],null,RE,[Math.PI/2,r,0]),part(new THREE.CylinderGeometry(.15,.15,.026,3),[x,.74,z+.022],null,WH,[Math.PI/2,r,0]));
  // 自動の銃のまわりの土のうと弾の箱（銃そのものは、武器の模型）
  const gu=[];for(let j=0;j<2;j++)for(let i=0;i<6-j;i++){const a=(i-(5-j)/2)*.46;gu.push(sb(Math.sin(a)*1.25,.12+j*.22,Math.cos(a)*1.25,a));}gu.push(part(Bx(.56,.30,.30),[-.85,.15,-.35],null,OL),part(Bx(.58,.04,.32),[-.85,.31,-.35],null,OD));
  // 砲の目標：三脚の上の発信機と、地面の白い印
  const tg=[];for(let i=0;i<3;i++){const a=i*2.0944+.4;tg.push(part(Cy(.018,.022,1.12,6),[Math.sin(a)*.23,.53,Math.cos(a)*.23],null,GY,[Math.cos(a)*-.42,0,Math.sin(a)*.42]));}tg.push(part(Bx(.30,.22,.20),[0,1.13,0],null,OL),part(Bx(.16,.10,.02),[0,1.14,.105],null,BK),part(Cy(.05,.05,.10,10),[0,1.29,0],null,RE));
  {const g=new THREE.RingGeometry(2.25,2.5,36);g.rotateX(-Math.PI/2);tg.push(part(g,[0,.035,0],null,WH));for(const r of [0,Math.PI/2])for(const s of [1,-1])tg.push(part(Bx(.20,.02,.9),[Math.sin(r)*s*2.35,.03,Math.cos(r)*s*2.35],null,WH,[0,r,0]));}
  // 弾の箱と、救急の箱（白い箱に赤い十字。回復の箱と同じ）
  const bo=[part(Bx(1.05,.42,.52),[-.35,.21,0],null,OL),part(Bx(1.09,.05,.56),[-.35,.44,0],null,OD),part(Bx(.74,.34,.42),[-.42,.64,.02],null,OL,[0,.24,0]),part(Bx(.78,.04,.46),[-.42,.83,.02],null,OD,[0,.24,0]),part(Bx(.62,.42,.40),[.66,.21,.08],null,WH,[0,-.3,0]),part(Bx(.64,.04,.42),[.66,.44,.08],null,[.66,.66,.62],[0,-.3,0])];
  for(const [a,b] of [[.26,.085],[.085,.26]])bo.push(part(Bx(a,b,.012),[.66-Math.sin(.3)*.205,.23,.08+Math.cos(.3)*.205],null,AK,[0,-.3,0]),part(Bx(a,.012,b),[.66,.466,.08],null,AK,[0,-.3,0]));
  // 旗の台：土のうと、鉄の輪
  const fb=[];for(let i=0;i<6;i++)fb.push(sb(Math.sin(i*1.047)*.44,.12,Math.cos(i*1.047)*.44,i*1.047));fb.push(part(Cy(.06,.06,.5,10,1),[0,.25,0],null,GY));
  const fp=merge([part(Cy(.032,.04,3.9,8),[0,1.95,0],null,[.55,.55,.52]),part(new THREE.SphereGeometry(.06,8,6),[0,3.93,0],null,[.80,.66,.20])]);
  return m39Geo.g={k:[k0,merge(mi),merge(gu),merge(tg),merge(bo)],fb:merge(fb),fp};}
// 旗の布：風でゆれる（頂点の計算だけ）
function m39Nuno(){const g=new THREE.PlaneGeometry(1.7,1.05,14,5);g.translate(.89,0,0);const u={uT:{value:0}},m=new THREE.MeshStandardMaterial({color:0xff5a10,roughness:.8,side:THREE.DoubleSide,emissive:0x501400,emissiveIntensity:.9});m.onBeforeCompile=sh=>{sh.uniforms.uT=u.uT;sh.vertexShader='uniform float uT;varying float vS;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','float w0=position.x*.62,ph=position.x*3.6-uT*6.2+position.y*.8,sw=sin(ph)*.17*w0;vS=position.x;vec3 objectNormal=normalize(vec3(-cos(ph)*.55*w0,.12,1.));').replace('#include <begin_vertex>','vec3 transformed=vec3(position.x*(1.-.05*w0),position.y-.10*w0*w0,position.z+sw);');sh.fragmentShader='varying float vS;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(vS>1.18&&vS<1.42)diffuseColor.rgb=vec3(.82,.82,.78);');};m.customProgramCacheKey=()=>'hata39';const q=new THREE.Mesh(g,m);q.position.y=3.3;q.userData.ko=q.userData.cw=1;B39().fu=u.uT;return q;}
const B39=()=>M39B;
function m39Make(){const B=M39B,G=m39Geo(),mt=m39Mat(),add=m=>{m.userData.ko=m.userData.cw=1;scene.add(m);B.M.push(m);return m;};B.M=[];
  B.im=G.k.map((g,i)=>{const m=add(new THREE.InstancedMesh(g,mt,10));m.count=0;m.castShadow=!!i;m.receiveShadow=true;m.frustumCulled=false;m.name='oki39';return m;});
  B.fb=M39C.Q.map(q=>{const m=add(shade(new THREE.Mesh(G.fb,mt),true,true));m.position.set(q[0],0,M39C.FZ);return m;});
  const f=B.fg=add(new THREE.Group()),p=shade(new THREE.Mesh(G.fp,mt),true,false);f.add(p,m39Nuno());f.visible=false;B.fk=0;
  B.gn=null;armModel('SENTRY','air/').then(a=>{if(!a||!B.up||B.gn)return;const L=[];for(let k=0;k<2;k++){const P=a.parts.get(k),m=add(new THREE.InstancedMesh(P[Math.min(1,P.length-1)],a.mat,10));m.count=0;m.castShadow=true;m.frustumCulled=false;m.name='ju39';L.push(m);}B.gn=L;B.gp=a.h.meta.piv||[0,.74,0];m39Show();}).catch(()=>{});
  m39Hiba();m39Hoso();m39Haha();}
// ---- たき火：半分に切ったドラムかん、まきの束、木の箱、やかん、無線機
function m39Hiba(){const B=M39B,[fx,fz]=M39C.F,Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cy=(a,b,h,n,o)=>new THREE.CylinderGeometry(a,b,h,n||12,1,!!o),OL=[.20,.22,.13],OD=[.13,.145,.085],WD=[.36,.26,.16],W2=[.24,.17,.11],RU=[.20,.105,.06],BK=[.045,.045,.045],GY=[.34,.35,.35],L=[];
  L.push(part(Cy(.34,.31,.62,18,1),[0,.33,0],null,RU),part(Cy(.352,.352,.035,18,1),[0,.63,0],null,[.13,.07,.045]),part(Cy(.345,.345,.03,18,1),[0,.34,0],null,[.13,.07,.045]),part(Cy(.30,.30,.02,16),[0,.44,0],null,[.10,.05,.03]));
  for(let i=0;i<7;i++){const a=i*.9+.3;L.push(part(Cy(.045,.055,.80,6),[Math.sin(a)*.10,.64+.03*(i%3),Math.cos(a)*.10],null,i&1?W2:[.10,.07,.05],[Math.cos(a)*1.02,0,-Math.sin(a)*1.02]));}
  const crate=(x,z,r,c,h)=>{L.push(part(Bx(.84,h||.40,.46),[x,(h||.40)/2,z],null,c,[0,r,0]),part(Bx(.88,.045,.50),[x,(h||.40)+.02,z],null,c.map(v=>v*.72),[0,r,0]));};
  crate(-2.7,2.9,.6,OL);crate(2.9,2.4,-.9,OL);crate(-3.5,.9,1.4,WD);crate(3.5,-.2,1.3,WD);crate(.9,3.5,.1,OL);crate(-3.2,-2.8,.2,OL,.52);
  // まきの山
  for(let j=0;j<3;j++)for(let i=0;i<5-j;i++)L.push(part(Cy(.06,.065,.95,7),[3.9+(i-(4-j)/2)*.135,.07+j*.115,-2.2],null,(i+j)&1?WD:W2,[Math.PI/2,0,0]));
  // 無線機（箱の上）：本体、つまみ、アンテナ、小さな緑の灯り
  L.push(part(Bx(.50,.24,.34),[-3.2,.68,-2.8],null,[.17,.19,.12],[0,.2,0]),part(Bx(.40,.13,.012),[-3.2+.035,.69,-2.8+.17],null,BK,[0,.2,0]),part(Cy(.006,.010,1.5,5),[-3.4,1.5,-2.9],null,GY,[0,0,.10]),part(Cy(.05,.05,.12,10),[-2.86,.60,-2.72],null,BK,[Math.PI/2,0,.4]));
  // やかん
  L.push(part(new THREE.SphereGeometry(.14,12,8),[2.9,.58,2.35],[1,.82,1],[.50,.44,.28]),part(Cy(.05,.07,.05,10),[2.9,.71,2.35],null,[.50,.44,.28]),part(Cy(.016,.030,.18,7),[3.06,.63,2.35],null,[.50,.44,.28],[0,0,-.9]));
  const m=shade(new THREE.Mesh(merge(L),m39Mat()),true,true);m.position.set(fx,0,fz);m.userData.ko=m.userData.cw=1;m.name='takibi39';scene.add(m);B.M.push(m);}
// ---- 放送局：南の、高さ 33m のビルの屋上。大きな窓、看板、赤い灯りの付いた鉄の塔。窓は uO（1 点いている、0 消えている）
function m39Ji(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return txFree(t);}
function m39Hoso(){const B=M39B,b=buildings.find(b=>b.hp!==Infinity&&b.state===0&&Math.abs((b.minX+b.maxX)/2+16)<3&&Math.abs((b.minZ+b.maxZ)/2+61)<4);B.hb=b||null;if(!b)return;b.hp=Infinity;const y=b.top!=null?b.top:b.h,x=(b.minX+b.maxX)/2,z=b.minZ+2.9,g=B.hg=new THREE.Group(),Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cy=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||6),CO=[.42,.43,.43],GY=[.26,.27,.28],RE=[.50,.09,.06],WH=[.62,.62,.60],L=[part(Bx(9.4,3.5,4.6),[0,1.75,0],null,CO),part(Bx(9.8,.22,5.0),[0,3.6,0],null,GY),part(Bx(9.2,.16,.10),[0,.78,-2.34],null,GY),part(Bx(.9,2.1,.06),[3.9,1.05,2.33],null,GY),part(Bx(1.5,1.1,1.2),[-3.4,4.2,1.0],null,GY)];
  for(const s of [-1,1])L.push(part(Bx(.14,1.9,.14),[s*3.9,4.6,-2.1],null,GY));
  for(let k=0;k<9;k++){const y0=3.7+k*1.9,y1=y0+1.9,w0=1.05-k*.10,w1=1.05-(k+1)*.10,c=k&1?WH:RE;for(const [a,d] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const A=[a*w0,y0,1.2+d*w0],E=[a*w1,y1,1.2+d*w1],dx=E[0]-A[0],dy=E[1]-A[1],dz=E[2]-A[2],l=Math.hypot(dx,dy,dz),q=new THREE.Euler().setFromQuaternion(new Q().setFromUnitVectors(new V3(0,1,0),new V3(dx/l,dy/l,dz/l)));L.push(part(Cy(.05,.05,l,5),[(A[0]+E[0])/2,(A[1]+E[1])/2,(A[2]+E[2])/2],null,c,[q.x,q.y,q.z]));}
    for(const d of [1,-1]){L.push(part(Bx(w0*2,.06,.06),[0,y0,1.2+d*w0],null,c),part(Bx(.06,.06,w0*2),[d*w0,y0,1.2],null,c));const s=k&1?1:-1,l=Math.hypot(w0*2,1.9);L.push(part(Bx(.05,l,.05),[0,y0+.95,1.2+d*(w0+w1)/2],null,c,[0,0,s*Math.atan2(w0*2,1.9)]));}}
  L.push(part(Cy(.05,.07,5.2),[0,23.2,1.2],null,WH));const m=shade(new THREE.Mesh(merge(L),m39Mat()),true,true);g.add(m);
  const U=B.hu={value:1},tx=m39Ji(1024,256,(c,w,h)=>{const d=c.createLinearGradient(0,0,0,h);d.addColorStop(0,'#ffe9bd');d.addColorStop(.55,'#ffd48a');d.addColorStop(1,'#a9763c');c.fillStyle=d;c.fillRect(0,0,w,h);c.fillStyle='rgba(70,46,26,.55)';c.fillRect(0,h*.78,w,h*.22);for(let i=0;i<7;i++){c.fillStyle=i%3?'rgba(60,44,30,.75)':'rgba(40,70,60,.8)';c.fillRect(60+i*140,h*(.52+.1*(i%2)),62,h*.27);}
     c.fillStyle='#1d1512';const px=430;c.beginPath();c.ellipse(px,h*.37,25,31,0,0,7);c.fill();c.beginPath();c.ellipse(px,h*.36,33,30,0,Math.PI,0);c.fill();c.fillRect(px-36,h*.33,10,34);c.beginPath();c.moveTo(px-66,h*.80);c.quadraticCurveTo(px-60,h*.55,px,h*.52);c.quadraticCurveTo(px+60,h*.55,px+66,h*.80);c.fill();c.fillStyle='#181512';for(let i=1;i<5;i++)c.fillRect(i*w/5-5,0,10,h);c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8);}),
   sg=m39Ji(1024,160,(c,w,h)=>{c.fillStyle='#10202c';c.fillRect(0,0,w,h);c.fillStyle='#eef6ff';c.font='700 104px "Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('第七市街地 放送局',w/2,h/2+4,w-60);});
  const em=(t,k)=>{const q=new THREE.MeshBasicMaterial({map:t});q.onBeforeCompile=sh=>{sh.uniforms.uO=U;sh.fragmentShader='uniform float uO;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.015,'+k.toFixed(2)+',uO);');};q.customProgramCacheKey=()=>'hoso'+k;return q;};
  const w=new THREE.Mesh(new THREE.PlaneGeometry(8.6,2.15),em(tx,1.05)),n=new THREE.Mesh(new THREE.PlaneGeometry(8.4,1.31),em(sg,1.1));w.rotation.y=n.rotation.y=Math.PI;w.position.set(0,2.05,-2.32);n.position.set(0,5.0,-2.2);g.add(w,n);g.position.set(x,y,z);g.userData.ko=g.userData.cw=1;g.traverse(o=>{o.userData.ko=o.userData.cw=1;});g.name='hoso39';scene.add(g);B.M.push(g);B.hp=[x,y,z];}
// ---- 東の母の部屋：壁のそばの 4 階建て。四階の、右から二番目の窓に、暖かい灯りと、人のかげ
function m39Haha(){const B=M39B,b=buildings.find(b=>b.hp!==Infinity&&b.state===0&&Math.abs(b.minX-22.93)<1.5&&Math.abs(b.minZ+80.85)<1.5);B.mb=b||null;if(!b)return;b.hp=Infinity;
  const t=m39Ji(256,256,(c,w,h)=>{const d=c.createRadialGradient(w*.5,h*.16,8,w*.5,h*.5,w*.8);d.addColorStop(0,'#fff0c8');d.addColorStop(.4,'#ffcf85');d.addColorStop(1,'#b87434');c.fillStyle=d;c.fillRect(0,0,w,h);c.fillStyle='rgba(120,70,34,.45)';c.fillRect(w*.62,h*.34,w*.2,h*.22);c.fillStyle='rgba(74,44,24,.6)';c.fillRect(0,h*.80,w,h*.2);
     for(const s of [0,1])for(let i=0;i<5;i++){const x=s?w-15*(i+1):15*i;c.fillStyle=i&1?'rgba(226,206,170,.95)':'rgba(190,164,124,.95)';c.fillRect(x,0,15,h);}
     c.fillStyle='#2a1810';const px=w*.46;c.beginPath();c.ellipse(px,h*.44,21,25,0,0,7);c.fill();c.beginPath();c.ellipse(px+10,h*.36,13,11,0,0,7);c.fill();c.beginPath();c.moveTo(px-45,h);c.quadraticCurveTo(px-44,h*.60,px,h*.56);c.quadraticCurveTo(px+44,h*.60,px+45,h);c.fill();c.strokeStyle='#4a4036';c.lineWidth=9;c.strokeRect(4,4,w-8,h-8);c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.lineWidth=6;c.stroke();}),
   U=B.mu={value:0},q=new THREE.MeshBasicMaterial({map:t});q.onBeforeCompile=sh=>{sh.uniforms.uO=U;sh.fragmentShader='uniform float uO;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.01,.78,uO);');};q.customProgramCacheKey=()=>'haha39';
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.62,1.42),q);m.rotation.y=Math.PI;m.position.set(27.07,10.38,b.minZ-.06);m.userData.ko=m.userData.cw=1;m.name='haha39';scene.add(m);B.M.push(m);}
// ---- 灯りの点：たき火、旗の先、杭と置いた物（緑 救急の箱、赤 地雷と目標、だいだい 空いている杭）、放送局の塔
function m39Hikari(){const B=M39B,C=M39C,L=SKG.L=[],at=(x,y,z,s,c,a,on)=>{const o={x,y,z,s,c,a,on:on?1:0,k:on?1:0};L.push(o);return o;},[fx,fz]=C.F;B.l1=at(fx,1.0,fz,2.5,[1,.46,.14],.5,1);B.l2=at(fx,.04,fz,-5.5,[1,.46,.15],.34,1);B.lr=at(fx-3.02,.74,fz-2.62,.12,[.25,1,.35],.9,1);
  B.lk=C.S.map(()=>at(0,-50,0,.4,[1,.5,.12],1,0));B.lf=at(0,-50,0,.7,[1,.42,.10],1.2,0);B.lq=C.Q.map(q=>at(q[0],.62,C.FZ,.5,[1,.46,.10],1.1,1));
  B.lh=[];if(B.hp){const [x,y,z]=B.hp;for(const k of [8.4,14.3,20.6,25.9])B.lh.push(at(x,y+k,z+1.2,k>20?2.1:1.4,[1,.10,.05],1.2,0));B.lw=at(x,y+2.1,z-3.2,5.4,[1,.78,.46],.34,0);}SKG.d=1;}
// いまの様子（SK.v）のとおりに、旗と、置いた物を並べ直す。q：音も動きも出さない
const _m39m=new THREE.Matrix4();
function m39Show(q){const B=M39B,v=SK.v,C=M39C;if(!B.up||!B.im)return;const n=[0,0,0,0,0],O=B.S0||{},f=v.fl,G=B.gn;let g=0;
  for(let i=0;i<10;i++){const k=v.pl[i]|0,L=B.lk[i],w=f>=0?m39Kui(i):null;if(!w){L.on=L.k=0;L.y=-50;continue;}const y=groundY(w[0],w[1]),a=k===1?i*1.7:k===4?(C.S[i][0]<0?1:-1)*1.2:k===0?(C.S[i][0]<0?1:-1)*.9:Math.PI;_m39m.makeRotationY(a);_m39m.setPosition(w[0],y,w[1]);B.im[k].setMatrixAt(n[k]++,_m39m);
    if(k===2&&G){const s=TURS,o=B.gp;_m39m.scale(_m39a.set(s,s,s));G[0].setMatrixAt(g,_m39m);G[1].setMatrixAt(g,_m39m);g++;}
    L.x=w[0];L.z=w[1];L.y=y+(k===0?1.34:k===1?.2:k===2?.62:k===3?1.36:.9);L.s=k===3?.75:k===0?.42:.3;L.c=k===4?[.25,1,.40]:k===0?[1,.50,.12]:[1,.16,.06];L.a=k===3?1.5:1;L.on=L.k=1;
    if(!q&&O.pl&&O.fl===f&&O.pl[i]!==k){playAt('a_nu_oku',{x:w[0],y:y+.5,z:w[1]},{gain:.75,ref:16,rate:k===1?1.06:k===2?.90:k===3?1.16:1});if(!O.pl[i])for(let j=0;j<7;j++)smoke.emit(w[0]+rand(-.5,.5),y+.15,w[1]+rand(-.5,.5),rand(-.8,.8),rand(.2,.7),rand(-.8,.8),rand(.5,.9),.40,.38,.34);}}
  B.im.forEach((m,k)=>{m.count=n[k];m.visible=n[k]>0||VR.warm>0;m.instanceMatrix.needsUpdate=true;});if(G)for(const m of G){m.count=g;m.visible=g>0||VR.warm>0;m.instanceMatrix.needsUpdate=true;}
  B.wm=VR.warm>0?1:0;if(B.fg){B.fg.visible=f>=0||VR.warm>0;if(f>=0){const X=C.Q[f][0];B.fg.position.set(X,0,C.FZ);B.lf.x=X;B.lf.z=C.FZ;B.lf.y=4.05;if(!q&&O.fl!==undefined&&O.fl!==f){B.fk=.001;playAt('a_nu_hata',{x:X,y:2,z:C.FZ},{gain:1,ref:22});}else if(q)B.fk=1;}B.lf.on=B.lf.k=f>=0?1:0;B.lq.forEach((l,i)=>{l.on=l.k=i===f?0:1;});}
  if(!q&&O.tk!==undefined&&!(O.tk&32)&&v.tk&32)B.bk=.001;if(!q&&O.rs!==undefined&&v.rs===2&&O.rs<2){m39Owari();m39Nokosu();}
  B.S0={fl:f,pl:v.pl.slice(),tk:v.tk,rs:v.rs};SKG.d=1;}
const m39Pack=v=>[v.tm,v.h,v.fl,v.pl.join(''),v.tk,v.wk,v.rs];
function m39Send(){if(NET.host)hostEv('sk','v',m39Pack(SK.v));m39Show();}
// ---- 「歌」の操作で、いま何ができるか
function m39Can(){const S=SK,v=S.v,C=M39C,p=P.pos;if(!M39B.up||S.ph!==2||S.end||P.downed||VEH.cur||p.y>3)return null;const d=(x,z)=>Math.hypot(x-p.x,z-p.z);let b=2.7,r=null;
  if(v.fl>=0)for(let i=0;i<10;i++){const q=m39Kui(i),e=d(q[0],q[1]);if(e<b){b=e;r={k:'p',i,t:v.pl[i]?'替える':'置く'};}}if(r)return r;
  for(let i=0;i<3;i++)if(v.fl!==i&&d(C.Q[i][0],C.FZ)<3.4)return {k:'f',i,t:'旗'};
  return d(C.F[0],C.F[1])<4.4?{k:'r',i:0,t:'休む'}:null;}
function m39Btn(){const b=$('bSing'),B=M39B;if(!b)return;const on=B.up&&SK.D===SKD[39];if(!on){if(B.bt){B.bt=0;b.textContent='歌';b.setAttribute('aria-label','歌う');b.style.cssText='';}return;}const c=m39Can(),t=c?c.t:'置く',q=t+(c?1:0);if(B.bt===q)return;B.bt=q;b.textContent=t;b.setAttribute('aria-label',t);b.style.fontSize=t.length>2?'13px':'15px';b.style.opacity=c?'':'.38';b.style.background=c?'rgba(255,140,40,.88)':'';b.style.color=c?'#fff':'';}
// 部屋を作った側が決める。k：'f' 旗（i 破る所）、'p' 杭（i 番号）、'r' 休む
function m39Press(k,i){const S=SK,v=S.v,B=M39B,C=M39C;if(NET.guest||S.end||S.ph!==2)return;i=clamp(i|0,0,9);
  if(k==='f'){if(i>2||v.fl===i)return;const n=m39Up();if(n&&!(B.af>0&&B.ai===i)){B.af=6;B.ai=i;skTellAll('置いた物 '+n+' つを外して、旗を移す。もう一度押すと決まる');return;}B.af=0;const f=v.fl<0;v.h+=n;v.pl.fill(0);v.fl=i;if(!f)v.tm=Math.min(C.T0,v.tm+30);m39Send();skSay(16,{top:1});if(!(v.f&65536)){v.f|=65536;skSay(2);B.hg=1;}return;}
  if(k==='p'){if(v.fl<0)return;if(!v.pl[i]){if(v.h<=0){if(!(B.nh>0)){B.nh=30;skSay(19);}skTellAll(v.tk===63?'空いている手が無い':'空いている手が無い。仲間と話すと、手を貸してくれる');return;}v.h--;v.pl[i]=1;v.tm=Math.min(C.T0,v.tm+30);}else v.pl[i]=v.pl[i]%4+1;B.ki=i;B.kt=1.4;m39Send();return;}
  if(k==='r'){if(v.fl<0){skTellAll('先に、突破口を決めて、旗を立てる');return;}if(v.h>0&&m39Up()<10&&!(B.ar>0)){B.ar=6;skTellAll('空いている手が、まだ '+v.h+' ある。もう一度押すと、朝まで休む');return;}skGo(3);}}
// ---- 話す（3.4m まで近づくと、向こうから話し始める）。0〜4 隊員、5 無線機（オペレーター）
function m39Basho(i){if(i===5){const C=M39C;return _m39b.set(C.RD[0],0,C.RD[1]);}const n=npcs[i];return n&&n.alive!==false?n.pos:null;}
function m39Near(dt){const B=M39B,v=SK.v;if(SK.ph!==2||SK.end||P.downed||VEH.cur||!skQuiet())return;if((B.nt=(B.nt||0)-dt)>0)return;B.nt=.2;for(let i=0;i<6;i++){if(v.tk>>i&1)continue;const q=m39Basho(i);if(!q||Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>(i===5?2.9:3.4)||Math.abs(q.y-P.pos.y)>2)continue;B.nt=1.5;if(NET.guest)guestEv('sk','t',i);else m39Talk(i);return;}}
function m39Talk(i){const S=SK,v=S.v,B=M39B;if(NET.guest||S.ph!==2||S.end||i<0||i>5||v.tk>>i&1)return;v.tk|=1<<i;v.h++;skSay(3+i);B.tw=i;B.tt=3;m39Send();const q=m39Basho(i);if(q){const a=Math.atan2(P.pos.x-q.x,P.pos.z-q.z)+1.1;dropPickup(q.x+Math.sin(a)*2,q.z+Math.cos(a)*2,'weapon',false,q.y);}S.ev.push([1.4,()=>{if(SK.D===SKD[39]&&!SK.end)skTellAll(M39P[i]+'が、手を貸してくれる。空いている手 '+v.h);}]);}
// ---- 隊員の立つ所：話す前は持ち場、話したあとは たき火のそば（リンは、歩道橋から下りない）
function m39Tai(dt,now){const B=M39B,C=M39C,v=SK.v;if((B.nn=(B.nn||0)-dt)>0&&!now)return;B.nn=.8;if(!NET.guest)NPCCMD.hold=true;const hi=SK.ph>=3;npcs.forEach((n,i)=>{const q=M39N[i];if(!q)return;if(i===4&&n.name!=='戸田')n.name='戸田';B.N.set(n,i);const m=n.m;if(m&&m.hpFill)m.hpFill.visible=m.hpBg.visible=false;if(NET.guest)return;n.wait=false;
    const fire=i>6||hi||i!==3&&i!==5&&i!==6&&v.tk>>i&1&&!(B.tw===i),x=fire?C.F[0]+q[4]:q[0],z=fire?C.F[1]+q[5]:q[1],y=fire?0:q[2];if(!n.hold)n.hold=new V3();n.hold.set(x,y,z);const far=Math.hypot(n.pos.x-x,n.pos.z-z);
    if(now||hi&&far>9&&SK.t<.9||i===3&&!fire&&Math.abs(n.pos.y-y)>1.5){n.pos.set(x,y+.02,z);if(n.vel)n.vel.set(0,0,0);n.yaw=fire?Math.atan2(-q[4],-q[5]):q[3];}});}
// 立ち止まっているときの向き：話している人は こちらへ、たき火のそばでは火へ、持ち場では決まった方へ
function m39Muki(n){const B=M39B,i=B.N.get(n);if(i===undefined)return null;const q=M39N[i],C=M39C;if(B.tw===i&&Math.hypot(P.pos.x-n.pos.x,P.pos.z-n.pos.z)<12)return i===2&&SK.T%9<3.4?q[3]:Math.atan2(P.pos.x-n.pos.x,P.pos.z-n.pos.z);const fx=C.F[0]-n.pos.x,fz=C.F[1]-n.pos.z;if(fx*fx+fz*fz<42)return Math.atan2(fx,fz);return q[3];}
{const T=SQ.tick,F=SQ.face;SQ.tick=(n,dt,lk)=>{T(n,dt,lk);if(M39B.up&&n.onGround&&n.downT<=0&&Math.hypot(n.vel.x,n.vel.z)<.6){const i=M39B.N.get(n);if(i!==undefined){if(Math.hypot(n.pos.x-M39C.F[0],n.pos.z-M39C.F[1])<6.5)n.kn=M39N[i][6];else if(SK.dark)n.kn=0;}}};
 SQ.face=(n,dt)=>{const a=M39B.up?m39Muki(n):null;return a==null?F(n,dt):a;};}
// ---- たき火：小さな炎、火の粉、うすい煙、ゆれる光
function m39Hi(dt){const B=M39B,[x,z]=M39C.F,c=VR.on?camera.position:P.pos,d=Math.hypot(c.x-x,c.z-z);if(!(dt>0))return;const t=G.time,k=.82+.10*Math.sin(t*9.1)+.07*Math.sin(t*15.7+1)+.05*Math.sin(t*3.3);B.l1.a=.5*k;B.l2.a=.34*k;SKG.d=1;
  if(!rockets.length){rocketLight.position.set(x+.15*Math.sin(t*7),1.25,z+.15*Math.cos(t*6.1));rocketLight.intensity=1.75*k;}
  if(d>120)return;if((B.ht=(B.ht||0)-dt)<=0){B.ht=rand(.07,.12)*(d>50?2.2:1);const a=rand(0,6.283),u=rand(0,.17);flAdd({k:Math.random()<.5?0:1,x:x+Math.cos(a)*u,y:.60,z:z+Math.sin(a)*u,vx:0,vy:.25,vz:0,s0:.40,s1:rand(.62,1.05),life:rand(.55,.95),roll:rand(-.16,.16)});}
  if((B.hk=(B.hk||0)-dt)<=0){B.hk=rand(.25,1.1);for(let i=0;i<2;i++)sparks.emit(x+rand(-.15,.15),1,z+rand(-.15,.15),rand(-.5,.5),rand(1.2,2.8),rand(-.5,.5),rand(.5,1.1),1,.52,.14);}
  if((B.hs=(B.hs||0)-dt)<=0){B.hs=rand(.5,.8);xfAdd({k:1,f0:.05,x,y:1.5,z,vx:rand(-.1,.3),vy:rand(1.1,1.6),vz:rand(-.1,.1),drag:.2,rise:.3,s0:.5,s1:rand(1.5,2.3),life:rand(3,4.4),al:.20,roll:rand(-3,3),spin:rand(-.2,.2),r:.055,g:.05,b:.045,gy:-1e4});}}
// ---- 街の人：灯りがもどるまで、道ばたにしゃがんでいる。灯りがつくと立ち上がって、見上げる。歩きまわる人もいる（見た目だけ。相方とは合わせない）
const M39H=[[1.0,-97,5],[19.6,-92,4],[-27,-92.5,4],[33,-110.5,4],[-41,-112,5],[20.5,-116,3],[-.2,-76,4],[46,-93,3],[-58,-92,3],[4,-60,3]];
function m39Hito(){const B=M39B,R=mulberry32(3907);B.H=[];M39H.forEach(([x,z,n],g)=>{for(let i=0;i<n;i++){const a=i/n*6.283+R()*.8,r=.75+R()*.75,p=smNew(390000+g*20+i,i&&R()<.24?1:0);Object.assign(p,{x:x+Math.sin(a)*r,z:z+Math.cos(a)*r,y:0,yaw:R()<.55?a+Math.PI:R()*6.283,v:0,hide:0,cr:1,hg:0,g,dl:R()*1.6,wl:!p.ch&&R()<.34?1:0,sx:x,sz:z,nt:R()*6,tt:0,wt:R()*5,k:1});p.y0=p.yaw;p.y=groundY(p.x,p.z);B.H.push(p);}});}
function m39Hitos(dt){const B=M39B;if(!B.H||!(dt>0))return;for(const p of B.H){const on=denOn(p.x,p.z)&&SK.ph>0;if(on&&p.dl>0)p.dl-=dt;p.k+=((on&&p.dl<=0?0:1)-p.k)*Math.min(1,dt*1.8);p.cr=clamp(p.k*1.2-.1,0,1);if((p.nt-=dt)<0){p.nt=rand(2,7);p.tt=rand(-.9,.9);}p.lk+=(p.tt-p.lk)*Math.min(1,dt*2);
    if(!p.wl||p.cr>.02){p.v=0;continue;}if((p.wt-=dt)<0){if(p.v>0){p.v=0;p.wt=rand(3,8);}else{p.v=.01;p.wt=rand(3,6.5);const d=Math.hypot(p.x-p.sx,p.z-p.sz);p.y0=d>4.5?Math.atan2(p.sx-p.x,p.sz-p.z):rand(0,6.283);}}if(p.v>0){p.v+=(.95-p.v)*Math.min(1,dt*2);p.yaw=angLerp(p.yaw,p.y0,Math.min(1,dt*2.4));const a=p.x+Math.sin(p.yaw)*p.v*dt,b=p.z+Math.cos(p.yaw)*p.v*dt;if(Math.hypot(a-p.sx,b-p.sz)<6&&!isBlocked(a,b,.4)){p.x=a;p.z=b;}else p.wt=0;}}}
// ---- 壁の上の虫：三時が近づくと、いつのまにか、壁のてっぺんに、同じ間をあけて並んでいる。街の灯りの方を向いて、動かない
function m39Mushi(dt){const B=M39B,v=SK.v;if(NET.guest||!v.wk||SK.ph>3)return;if(!B.wl){const X=M39C.Q[Math.max(0,v.fl)][0];B.wl=KB.b.map(b=>{let h=0,x=0;for(let q=Math.round((b.minX-KB.x0)/KB.dx)*KB.dx+KB.x0;q<=b.maxX+.01;q+=KB.dx){const y=kbH(q);if(y>h){h=y;x=q;}}return [x,h];}).sort((a,b)=>Math.abs(a[0]-X)-Math.abs(b[0]-X)).slice(0,MOB?17:25);B.wi=enemies.filter(e=>e.h39).length;B.wt=0;}
  if(B.wi>=B.wl.length||v.wk>1)return;B.wt+=dt;const [x,h]=B.wl[B.wi],c=camera;c.getWorldDirection(_m39a);_m39b.set(x,h,KB.z).sub(c.position);const l=_m39b.length(),s=_m39b.dot(_m39a)/l;if(s>.55&&l<150&&B.wt<2.6)return;B.wt=0;m39Umu(B.wi++);}
function m39Umu(i){const q=M39B.wl[i],e=spawnEnemy('ant',q[0],KB.z);e.h39={x:q[0],h:q[1],i,t:rand(0,9)};e.nc=1;e.aggro=false;e.run=m39Run;e.yaw=0;e.hp=e.maxhp=Math.min(e.maxhp,120);m39Hang(e,0);return e;}
const M39R=[0,0,0,0];function m39Run(e){M39R[1]=e.yaw;return M39R;}
function m39Hang(e,dt){const h=e.h39,B=M39B;if(e.tum||e.down>0||e.hp<e.maxhp-.5||e.burnT>0){m39Ochi(e);return false;}const y=h.h*KB.k;e.pos.set(h.x,y-2.5,KB.z+1.9);e.vel.set(0,0,0);e.onGround=true;e.climb=false;e.floor=y-2.5;e.roll=0;e.vp=0;e.moving=0;e.crouch=(e.crouch||0)+(.35-(e.crouch||0))*Math.min(1,dt*3);h.t+=dt;
  const a=B.mk>0?Math.atan2(P.pos.x-h.x,P.pos.z-KB.z-1):.10*Math.sin(h.t*.21+h.i);e.yaw=angLerp(e.yaw,clamp(a,-1.1,1.1),Math.min(1,dt*(B.mk>0?5:.8)));e.pitch=.95;e.aggro=false;return true;}
// 撃たれた虫は、壁の向こうへ落ちる。ほかの虫は、いっせいに、こちらを向く。それだけ
function m39Ochi(e){const B=M39B;e.h39=null;e.run=null;e.nc=0;e.onGround=false;e.pos.z=KB.z-3.6;e.pos.y+=1.5;e.vel.set(rand(-1,1),2,-9);if(!NET.guest)hurtEnemy(e,1e9,new V3(0,.2,-1),9,true);B.mk=3.2;m39Ute(e.pos.x);}
// 壁か、壁の上の虫を撃った：街じゅうの灯りが、一度またたく
function m39Ute(x){const B=M39B,v=SK.v;if(!B.up||B.uc>0)return;B.uc=5;if(NET.guest){guestEv('sk','u',Math.round(x));return;}hostEv('sk','u',Math.round(x));m39Mata(x);if(!(v.f&32768)&&SK.ph===2){v.f|=32768;skSay(20,{top:1});}}
function m39Mata(x){if(SK.ph>0&&!DEN.q.length)denMabataki(1);kbHikari(1,1.3,x);kbHikari(-1,1.3,x);playAt('a_nu_kira',{x,y:6,z:KB.z},{gain:1.1,ref:40});}
{const w=duHit;duHit=function(h,p,d,S){if(M39B.up&&h.obj&&h.obj.kb)m39Ute(p.x);return w(h,p,d,S);};}
// ---- 夜明け：たき火のそばで休むと、三時から五時五十分までが、早回しで過ぎる。空は part_m33.js の m33Sky。終わったら m39SoraOff で必ずもどす
function m39Sora(dt){const B=M39B,v=SK.v,M=M33B;if(!B.hc){B.hc=hemi.color.clone();B.h0=hemi.intensity;B.s0=sun.intensity;B.g3=M.sky;M.sky=null;B.dw=-1;}const T=SK.ph>=3&&v.rs?nuS(316,470,v.tm):0;B.dw=B.dw<0?T:B.dw+(T-B.dw)*Math.min(1,dt*2);const d=B.dw;if(d<.001&&!B.dz&&!(VR.warm>0||B.fr<4)){if(M.sky)M.sky.visible=false;return;}B.dz=d>.001?1:0;
  hemi.intensity=B.h0*(1+1.7*d);hemi.color.copy(B.hc).lerp(_col.setRGB(.62,.66,.78),d*.8);sun.intensity=B.s0*(1-.8*d);skEye(1+.16*d,dt);REALU.ibl.y=1+9*d*d;M.dw=d;M.fr=B.fr;m33Sky();if(M.sky&&B.sky!==M.sky)B.sky=M.sky;}
function m39SoraOff(){const B=M39B,M=M33B;if(B.hc){hemi.color.copy(B.hc);hemi.intensity=B.h0;sun.intensity=B.s0;B.hc=null;}if(M.sky){scene.remove(M.sky);M.sky.geometry.dispose();M.sky.material.dispose();M.sky=null;}B.sky=null;M.dw=0;REALU.ibl.y=1;starPts.material.uniforms.fK.value=1;}
// 灯りが、壁のそばから、遠い南へ、順番に消えていく
function m39Owari(){const B=M39B;B.o=.001;const R=mulberry32(391),L=[];for(let j=3;j<12;j++)for(let i=0;i<12;i++)L.push([1.2+(j-3)*.62+R()*.55,i,j,0,0]);denNami(L);}
// 朝を待つ間のカメラ（スマホと PC）：たき火の北から、火のまわりの人と、南の街を見る。終わりに、うしろの壁をふり返る
function m39Cam3(dt){const B=M39B;if(VR.on||!B.up||SK.ph<3)return false;const [fx,fz]=M39C.F,c=camera;B.c3=Math.min(1,(B.c3||0)+dt*.5);const e=B.c3*B.c3*(3-2*B.c3);if(B.o>9.4)B.c4=Math.min(1,(B.c4||0)+dt*.42);const u=(B.c4||0),w=u*u*(3-2*u),yaw=P.yaw;
  if(!B.cq){B.cq=c.position.clone();B.cy=yaw;B.cp=P.pitch;}_m39a.set(fx+1.9,2.25-.5*w,fz-7.4+1.5*w);c.position.copy(B.cq).lerp(_m39a,e);const y=B.cy+wrapPi(-.10-B.cy)*e+Math.PI*w*.98,p=B.cp+((.075+.15*w)-B.cp)*e;c.rotation.set(p,y+Math.PI,0,'YXZ');c.updateMatrixWorld();return true;}
// ---- 目じるしと札
function m39Goal(){const S=SK,v=S.v,C=M39C,p=P.pos;let g=null;const near=L=>{let b=1e9,r=null;for(const q of L){const d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<b){b=d;r=q;}}return r;};
  if(S.ph===2&&!S.end){if(v.fl<0){const q=near(C.Q.map(q=>[q[0],C.FZ,q[1]]));g=[q[0],q[1],q[2]+'に旗を立てる'];}
    else if(v.h>0&&m39Up()<10){const L=[];for(let i=0;i<10;i++)if(!v.pl[i])L.push(m39Kui(i));const q=near(L);g=[q[0],q[1],'杭に置く'];}
    else{const L=[];if(m39Up()<10)for(let i=0;i<6;i++)if(!(v.tk>>i&1)){const q=m39Basho(i);if(q)L.push([q.x,q.z,i===5?'無線機':M39P[i]+'と話す']);}g=L.length?near(L):[C.F[0],C.F[1],'たき火で休む'];}
    if(g&&Math.hypot(g[0]-p.x,g[1]-p.z)<4.4)g=null;}
  if(g)skGoal(g[0],g[1],g[2]);else skGoal(null);}
function m39Tags(){const S=SK,v=S.v,C=M39C,B=M39B,L=SKT.L;let n=0;const put=(x,y,z,t,hot,a)=>{if(n>=8||a<.02)return;const o=L[n]||(L[n]={});n++;o.x=x;o.y=y;o.z=z;o.t=t;o.v=null;o.hot=hot;o.a=a;};
  if(S.ph===2&&!S.end){const c=m39Can(),p=P.pos;if(v.fl>=0){const A=[];for(let i=0;i<10;i++){const q=m39Kui(i);A.push([Math.hypot(q[0]-p.x,q[1]-p.z),i,q]);}A.sort((a,b)=>a[0]-b[0]);for(const [d,i,q] of A.slice(0,4))put(q[0],groundY(q[0],q[1])+2.25,q[1],C.K[v.pl[i]],!!(c&&c.k==='p'&&c.i===i),nuS(30,18,d));}
    C.Q.forEach((q,i)=>{if(v.fl===i)return;const d=Math.hypot(q[0]-p.x,C.FZ-p.z);put(q[0],1.7,C.FZ,q[1]+'の突破口',!!(c&&c.k==='f'&&c.i===i),v.fl<0?nuS(60,40,d):nuS(16,9,d));});
    for(let i=0;i<6;i++){if(v.tk>>i&1)continue;const q=m39Basho(i);if(!q)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);put(q.x,q.y+(i===5?1.7:2.5),q.z,i===5?'無線機':M39P[i],false,nuS(34,22,d)*nuS(1.2,3,d));}
    {const d=Math.hypot(C.F[0]-p.x,C.F[1]-p.z);put(C.F[0],2.5,C.F[1],'たき火',!!(c&&c.k==='r'),nuS(26,16,d));}}
  SKT.L.length=Math.min(SKT.L.length,n);}
// レーダー：街をふさぐ壁（青白い線）、破る所、旗、杭、たき火
function m39Radar(c,toR,x,z,R){const B=M39B,v=SK.v,C=M39C;if(!B.up)return;const W=c.canvas.width/2;c.save();c.beginPath();c.arc(W,W,W-6,0,7);c.clip();
  if(Math.abs(KB.z-z)<R+6){const a=toR(Math.max(x-R-8,KB.x0),KB.z),b=toR(Math.min(x+R+8,KB.x1),KB.z);c.lineCap='butt';c.lineWidth=9;c.strokeStyle='rgba(150,205,235,.55)';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();}
  const at=(X,Z)=>{const d=Math.hypot(X-x,Z-z),k=d>R-5?(R-5)/d:1;return toR(x+(X-x)*k,z+(Z-z)*k);};
  if(SK.ph===2){C.Q.forEach((q,i)=>{if(v.fl>=0&&v.fl!==i)return;const [a,b]=at(q[0],C.FZ);c.fillStyle='#ff8a2a';c.beginPath();c.moveTo(a-4,b+11);c.lineTo(a-4,b-11);c.lineTo(a+11,b-5);c.lineTo(a-1,b+1);c.lineTo(a-1,b+11);c.closePath();c.fill();});
    if(v.fl>=0)for(let i=0;i<10;i++){const q=m39Kui(i);if(Math.hypot(q[0]-x,q[1]-z)>R)continue;const [a,b]=toR(q[0],q[1]);c.beginPath();c.moveTo(a,b-5);c.lineTo(a+5,b);c.lineTo(a,b+5);c.lineTo(a-5,b);c.closePath();if(v.pl[i]){c.fillStyle='#ffd27a';c.fill();}else{c.strokeStyle='#ff9a40';c.lineWidth=2;c.stroke();}}}
  {const [a,b]=at(C.F[0],C.F[1]);c.fillStyle='#ff6a20';c.beginPath();c.arc(a,b,4.5,0,7);c.fill();}c.beginPath();c.restore();}
// ---- 音（fp/nu/snd39.bin。作り方は asset/nushi/snd39.py）
async function m39SndLoad(){const B=M39B;if(B.sl||!AC)return;B.sl=1;nuSnd(()=>B.sl=0);try{const b=await fetch('fp/nu/snd39.bin').then(r=>{if(!r.ok)throw new Error('snd39');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('前夜の音',e);}}
function m39Oto(){const C=M39C,c=VR.on?camera.position:P.pos;if(Math.hypot(c.x-C.F[0],c.z-C.F[1])<60)aLoop('hi39','nu_hiL',.8,1,{x:C.F[0],y:.8,z:C.F[1]},9);
  if(Math.abs(c.z-KB.z)<75)aLoop('kabe39','nu_kabeL',.55+.25*Math.min(1,SK.v.tm/300),1,{x:clamp(c.x,KB.x0,KB.x1),y:4,z:KB.z+3},15);
  if(SK.ph>0&&!(M39B.o>7))aLoop('mati39','nu_matiL',.34*Math.min(1,SK.ph>1?1:SK.t/12)*(M39B.o>0?Math.max(0,1-M39B.o/7):1),1,{x:c.x,y:12,z:c.z+70},60);}
// ---- 置いた物、旗、車両の場所を、次の作戦のために残す（save.zen）
function m39Nokosu(){const v=SK.v;if(v.fl<0)return;const r=x=>Math.round(x*10)/10;save.zen={v:1,d:Date.now(),f:v.fl,p:v.pl.slice(),t:v.tk,c:VEH.list.map(c=>[c.kind,r(c.pos.x),r(c.pos.z),r(c.yaw)])};persist();}
// 残した物を確かめる（ページを開いた瞬間にも呼ばれるので、ほかの表は読まない）：旗 f、杭 p、話した人 t、車両 c、残した時刻 d。おかしければ null
function zenKire(o){if(!o||typeof o!=='object'||!Array.isArray(o.p)||o.p.length!==10)return null;const I=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;if(!I(o.f,0,2)||!o.p.every(q=>I(q,0,4))||!(o.d>0&&o.d<1e14))return null;const c=(Array.isArray(o.c)?o.c:[]).slice(0,4).filter(q=>Array.isArray(q)&&/^(tank|scout|apc|mlrs)$/.test(q[0])&&[q[1],q[2],q[3]].every(v=>typeof v==='number'&&Math.abs(v)<400)).map(q=>q.slice(0,4));return {v:1,d:Math.min(o.d,Date.now()),f:o.f,p:o.p.slice(),t:I(o.t,0,63)?o.t:0,c};}
// ---- 車両：大通りの両わきに 4 台。X 破る所（次の作戦でも使う。人が歩く東西の道と、大通りのまん中には置かない）
function m39Cars(X=10){for(const [k,dx,z0] of [['tank',8.6,-84],['apc',8.6,-72],['mlrs',-8.6,-72],['scout',-8.6,-85]]){const c=VEH.list.find(v=>v.kind===k);if(!c)continue;const D=vkD(c),L=VEH.list.filter(q=>q!==c);let f=null;for(let r=0;r<36&&!f;r+=1.5)for(let i=0,n=r?Math.ceil(r*2.2):1;i<n&&!f;i++){const a=i/n*6.2832,x=X+dx+Math.sin(a)*Math.min(r,3),z=z0+Math.cos(a)*r;if(Math.abs(x-X)<6||z<-93||z>-34||M39H.some(q=>Math.abs(x-q[0])<D.hw+2&&Math.abs(z-q[1])<D.hl+2))continue;if(vkFree(x,z,Math.PI,D,L))f=[x,z];}if(f){c.pos.set(f[0],floorAt(f[0],f[1]),f[1]);c.yaw=c.turYaw=Math.PI;placeVeh(c);}}}
// 杭のそばのガードパイプは、始めに片づけておく（置いた物と重なる）。40 番も同じ
function m39Waki(){for(const [X] of M39C.Q)for(const [x,z] of M39C.S)bkNear(X+x,z,2,it=>{if(it.d.name==='guard')breakBk(it,null);});}
SKD[39]={L:M39L,gm:{'2_0':'pt g','2_1':'- g','3_0':'- P','4_0':'- g','4_1':'- P','4_2':'- P','5_1':'- P','5_2':'- P','6_0':'pt g','6_1':'- g','6_2':'- P','7_0':'ear g','7_1':'- g','7_2':'- P','8_0':'- P','8_1':'pt g','8_2':'- P','10_0':'ok P','11_0':'pump P','13_0':'- P','15_0':'pt g','17_0':'pt g','20_0':'here P','21_0':'stop P','22_1':'- P','24_0':'- P','25_0':'- g','25_1':'- g'},wave:[0,0,1,2],calm:true,sgBtn:1,
 pre(){smLoad();},wait:()=>!!(SM.ld&&!SM.ok&&!SM.bad),
 eye(n){const C=M39C,w=n&&n.name,p=M39B.ey||(M39B.ey={pos:new V3(),s:1}),q=p.pos;if(w==='東')q.set(27,10,-80.9);else if(w==='マルコ'&&SK.ph<2)q.set(C.X,8,C.Z+70);else q.set(n?n.pos.x:C.X,5,KB.z);return p;},
 cnt(){return [m39Toki(SK.v.tm||0)+'　空いている手',String(SK.v.h||0)];},
 st:()=>({f:0,tm:0,h:M39C.H0,fl:-1,pl:[0,0,0,0,0,0,0,0,0,0],tk:0,wk:0,rs:0,fin:0}),
 paint(D,ch,S){const [x,z]=M39C.F,cx=x+256,cz=z+256;for(let j=Math.floor(cz-15);j<=cz+15;j++)for(let i=Math.floor(cx-15);i<=cx+15;i++){if(i<0||j<0||i>=S||j>=S)continue;const r2=((i+.5-cx)**2+(j+.5-cz)**2)/16,c=Math.max(0,1-Math.sqrt(r2)*4/15);if(c<=0)continue;const o=(j*S+i)*4+ch,e=D[o]/255;D[o]=Math.min(255,Math.sqrt(e*e+.55*Math.pow(1+r2,-1.3)*c/1.4)*255);}},
 on(){const S=SK,B=M39B,C=M39C;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{up:KB.up,fr:0,cm:0,cd:0,nm:0,sm:0,H:null,S0:null,wl:null,tw:-1,tt:0,mk:0,uc:0,bk:0,o:0,c3:0,c4:0,cq:null,af:0,ar:0,kt:0,nh:0,gt:0,hg:0,hc:null,dz:0,nn:0,sg:0});if(!B.up)return;smLoad();B.N.clear();DEN.ex=()=>{if(GLP.w)glPut(Math.floor(C.F[0]+256),Math.floor(C.F[1]+256),.55);};denAll(0);FU.fNz.value.set(1e6,0);kbSet(.57,1);M35U.uB.value=.10;P.pos.set(C.X,0,C.Z);P.vel.set(0,0,0);P.yaw=0;P.pitch=.02;
  m39Cars();m39Waki();m39Make();m39Hikari();m39Show(1);m39Tai(0,1);},
 off(){m26Off();skDark(0);SK.yk=0;const B=M39B;m39SoraOff();B.up=0;m39Btn();DEN.ex=null;denOff();FU.fNz.value.set(-1e6,0);kbOff();SK.cm=null;SK.nf=0;rocketLight.intensity=0;if(B.sm)smStop();B.H=null;for(const m of B.M||[]){scene.remove(m);if(m.name==='takibi39'||m.name==='haha39')m.geometry.dispose();}B.M=[];B.im=B.gn=B.fg=null;B.N.clear();NPCCMD.hold=false;for(const n of npcs)n.hold=null;},
 go(ph,net){const B=M39B;if(!B.up)return;if(ph===2)skDark(1);if(ph===1){denNami(m39Nami());B.nm=.001;if(!VR.on){B.cm=.001;B.cd=0;SK.cm=m39Cam;}}
  if(ph===3){skDark(1);SK.yk=1;if(!VR.on){B.cm=0;B.cq=null;B.c3=B.c4=0;SK.cm=m39Cam3;const [x,z]=M39C.F;P.pos.set(x-2.1,0,z-2.5);P.vel.set(0,0,0);P.yaw=Math.atan2(2.1,2.5);}SK.nf=1;m39Tai(0);}},
 waves(dt){const S=SK,v=S.v,B=M39B;if(!B.up)return;const f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();return true;}return false;},q=skQuiet(),p=P.pos;for(const k of ['af','ar','nh','uc','mk'])if(B[k]>0)B[k]-=dt;
  if(S.ph===0){f(1,S.T>3&&q,()=>skSay(0));if(v.f&1&&q&&S.T>5)skGo(1);return;}
  if(S.ph===1){f(2,S.t>7,()=>skSay(1));if(S.t>15.5&&q)skGo(2);return;}
  if(S.ph===2){if(f(4,S.t>1,()=>skSay(23)))return;
    if(B.tw>=0&&(B.tt-=dt)<0&&q){B.tw=-1;B.nn=0;}
    if(v.pl.some(k=>k)||v.fl>=0){if(B.kt>0&&(B.kt-=dt)<=0){const k=v.pl[B.ki]|0;if(k)f(512<<k,true,()=>skSay(8+k));}
      f(256,v.tm>=120&&q,()=>skSay(17));f(512,v.tm>=C39T0()&&q,()=>skSay(18));}
    if(!v.wk&&v.tm>=M39C.T1){v.wk=1;m39Send();}if(v.wk)f(16384,q&&(B.wi||0)>5,()=>skSay(24));
    if(q){if(v.fl<0)for(let i=0;i<3;i++)if(Math.hypot(M39C.Q[i][0]-p.x,M39C.FZ-p.z)<21&&f(32<<i,true,()=>skSay(13+i)))return;f(8,p.z<-149.5&&Math.abs(p.y)<3,()=>skSay(22));}
    return;}
  if(S.ph===3){f(131072,S.t>1.4,()=>skSay(21));if(!v.rs&&S.t>5&&q){v.rs=1;m39Send();}
    if(v.rs===1&&v.tm>=M39C.TE){v.rs=2;v.fin=1;v.wk=2;m39Send();S.ev.push([1.1,()=>{if(SK.D===SKD[39]&&!SK.end)skClose();}]);}}},
 sing(){if(G.state!=='playing'||!M39B.up)return;const n=performance.now();if(n-(M39B.ck||0)<280)return;M39B.ck=n;const c=m39Can();if(!c)return;if(NET.guest)guestEv('sk','b',c.k,c.i);else m39Press(c.k,c.i);},
 bgm(){return 'silence';},chat:k=>false,
 boom(p,R){if(Math.abs(p.z-KB.z)<R+3)m39Ute(p.x);},
 frame(dt){const S=SK,v=S.v,B=M39B,on=G.state==='playing'||G.state==='win';if(!B.up)return;B.fr++;const D=on?dt:0;m39SndLoad();if(SM.ok&&!B.sm&&smStart()){B.sm=1;m39Hito();}
  if(NET.guest)for(const k of ['uc','mk'])if(B[k]>0)B[k]-=dt;
  {const k=S.ph>=3&&v.rs?1:.57+.43*clamp(v.tm/300,0,1),d=k-KB.k;if(d)kbSet(Math.abs(d)<.0015||D<=0?KB.k:KB.k+Math.sign(d)*Math.min(Math.abs(d),D*.035));}
  if(S.ph===1&&S.t>11.5&&!S.dark)skDark(1);
  kbFrame(dt);denFrame(D);m39Hi(D);m39Sora(dt);m39Tai(D);
  if(B.nm>0&&D>0){B.nm+=dt;const t=B.nm;FU.fNz.value.set(1500-Math.min(1,t/3.4)*1174,120);if(t>12){B.nm=0;FU.fNz.value.set(KB.z,0);}}
  if(B.o>0&&D>0){B.o+=dt;const t=B.o-6.6;if(t>0)FU.fNz.value.set(326+t*700,90);if(B.lw&&B.o>3)B.lw.on=0;if(B.hu)B.hu.value=B.o>3?Math.max(0,B.hu.value-dt*4):B.hu.value;if(B.mu)B.mu.value=B.o>4?Math.max(0,B.mu.value-dt*3):B.mu.value;}
  else if(D>0){if(B.mu)B.mu.value+=((denOn(27,-81)&&DEN.k>.5?1:0)-B.mu.value)*Math.min(1,dt*8);if(B.hu){let k=denOn(-16,-61)&&DEN.k>.5?1:0;if(B.bk>0){B.bk+=dt;const u=B.bk-4.4;if(u>0&&u<3.3&&u%1.1<.55)k=0;if(u>4)B.bk=0;}B.hu.value+=(k-B.hu.value)*Math.min(1,dt*16);if(B.lw)B.lw.on=k;for(const l of B.lh||[])l.on=denOn(-16,-61)&&(G.time+l.y*.1)%2.4<1.3?1:0;}}
  if(v.rs===1&&D>0&&v.tm<M39C.TE)v.tm=Math.min(M39C.TE,Math.max(v.tm,180)+dt*24);
  if(B.wm&&!(VR.warm>0))m39Show(1); // Quest：出撃の用意が終わったら、用意のために見せていた旗をかくす
  if(D>0){m39Hitos(dt);m39Near(dt);m39Mushi(dt);m39Oto();if(B.fk>0&&B.fk<1)B.fk=Math.min(1,B.fk+dt*.7);if(B.fg&&B.fg.visible){const c=B.fg.children[1];c.position.y=.9+2.4*B.fk*B.fk*(3-2*B.fk);if(B.fu)B.fu.value=G.time%1000;}B.lk.forEach((l,i)=>{if(v.pl[i]===3||v.pl[i]===1)l.on=l.k=G.time*(v.pl[i]===3?1.6:.7)%1<.45?1:0;});}
  if(B.sm)smDraw(B.H,D);if(B.fr%6===0)m39Btn();if(G.state==='playing'){m39Goal();m39Tags();}else SKT.L=[];
  if(B.cm>0&&!VR.on){const mv=Math.hypot(joy.vx||0,joy.vy||0)>.2||P.vel.lengthSq()>1||input.fire;if(S.ph>1||S.t>1&&mv&&S.ph===1)B.cd=1;if(B.cm<=0)SK.cm=null;}
  if(S.ph>=3&&!VR.on&&D>0){P.vel.set(0,0,0);P.pos.x=M39C.F[0]-2.1;P.pos.z=M39C.F[1]-2.5;}
  if(!B.gt&&S.ph===2&&S.t>5&&G.state==='playing'){B.gt=1;toastSafe(VR.on?'突破口を一つ選び、土のうのそばで左スティックを押し込むと、旗が立つ':MOB?'突破口を一つ選び、土のうのそばで「旗」を押す':'突破口を一つ選び、土のうのそばで G キー：旗');}
  if(B.hg===1||NET.guest&&!B.hg&&v.fl>=0){B.hg=2;B.ht2=S.T+5;}if(B.hg===2&&S.T>B.ht2&&G.state==='playing'){B.hg=3;toastSafe(VR.on?'杭のそばで左スティックを押し込むと置く。もう一度押すと、別の物に替わる':MOB?'杭のそばで「置く」。もう一度押すと、別の物に替わる':'杭のそばで G キー：置く。もう一度押すと、別の物に替わる');}},
 gev(k,a){if(k==='b')m39Press(String(a[0]),a[1]|0);else if(k==='t')m39Talk(a[0]|0);else if(k==='u'){if(!(M39B.uc>0))m39Ute(+a[0]||0);}},
 ev(k,a){const B=M39B,v=SK.v;if(!B.up)return;if(k==='v'){const q=a[0];if(!Array.isArray(q))return;v.tm=+q[0]||0;v.h=q[1]|0;v.fl=q[2]|0;v.pl=Array.from(String(q[3]).padEnd(10,'0').slice(0,10),c=>clamp(+c||0,0,4));v.tk=q[4]|0;v.wk=q[5]|0;v.rs=q[6]|0;m39Show();}else if(k==='m')toastSafe(String(a[0]||''));else if(k==='u'){B.uc=4;m39Mata(+a[0]||0);}},
 save(){return {w:enemies.filter(e=>!e.dead).map(e=>e.h39?[e.h39.x,Math.round(e.h39.h*100)/100,e.h39.i]:0)};},
 load(R,nt){const S=SK,B=M39B,v=S.v=Object.assign(this.st(),S.v&&typeof S.v==='object'?S.v:{});if(!B.up)return;if(!Array.isArray(v.pl)||v.pl.length!==10)v.pl=[0,0,0,0,0,0,0,0,0,0];B.nm=0;B.cm=0;B.cd=0;SK.cm=null;B.o=0;B.tw=-1;B.wl=null;DEN.q.length=0;
  if(S.ph===0){denAll(0);FU.fNz.value.set(1e6,0);}else{denAll(0);for(let j=3;j<12;j++)for(let i=0;i<12;i++)DEN.b[j]|=1<<i;denShow();denLamp();FU.fNz.value.set(KB.z,0);}
  kbSet(S.ph>=3&&v.rs?1:.57+.43*clamp(v.tm/300,0,1),1);if(v.rs===2){if(NET.guest)m39Owari();else{v.rs=1;v.fin=0;}}m39Show(1);if(S.ph>=2)skDark(1);if(S.ph>=3)this.go(3);m39Tai(0,1);if(v.f&65536)B.hg=3;if(S.ph===2&&S.t>5)B.gt=1;
  if(!NET.guest&&Array.isArray(R.w)){const E=enemies.filter(e=>!e.dead);R.w.forEach((q,i)=>{const e=E[i];if(!e||!q)return;e.h39={x:+q[0],h:+q[1],i:q[2]|0,t:rand(0,9)};e.nc=1;e.aggro=false;e.run=m39Run;e.maxhp=Math.min(e.maxhp,120);e.hp=e.maxhp;m39Hang(e,0);});}}};
const C39T0=()=>M39C.T0;

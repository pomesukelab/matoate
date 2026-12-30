// ---- VR のレーダー。画面に固定なので、頭を向けても近づかない。だから、目を少し動かすだけで読める所に、大きく置く
// 正面から見て右上（VRR.a の向き）に、ふちが正面から g 度より内へ入らないように置く。r＝半径（度。設定「レーダーの大きさ」の順）、d＝目からの距離（m）
// 左上の体力の板、上のまん中の案内（vrMessage）、車両の席の右下のモニターと重ならない場所。動かしたら t/radar.mjs で確かめる
const VRR={a:34,g:[9.1,9.5,10],r:[7,9,11.2],d:1.25};
const VRrad=(()=>{const g=new THREE.Group(),bm=o=>new THREE.MeshBasicMaterial(Object.assign({transparent:true,fog:false,depthWrite:false},o)),q=new THREE.CircleGeometry(1,60),R=122;
  const pl=(x,o)=>{const t=new THREE.CanvasTexture(x.canvas);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const m=vrOver(vrOnly(new THREE.Mesh(q,bm({map:t}))),o);g.add(m);return m;},cx=()=>{const x=cv(256,256)[1];x.translate(128,128);return x;};
  // 下地（1 回だけ描く。回さない）：濃い板、見ている向きの扇（左右 45 度）、半分の輪、ふちの輪
  {const x=cx(),T=6.2832,ring=(r,w,s)=>{x.lineWidth=w;x.strokeStyle=s;x.beginPath();x.arc(0,0,r,0,T);x.stroke();};x.fillStyle='rgba(4,13,22,.72)';x.beginPath();x.arc(0,0,R+3,0,T);x.fill();
    const v=x.createRadialGradient(0,0,4,0,0,R);v.addColorStop(0,'rgba(190,240,255,.34)');v.addColorStop(1,'rgba(190,240,255,.10)');x.fillStyle=v;x.beginPath();x.moveTo(0,0);x.arc(0,0,R,-T*3/8,-T/8);x.closePath();x.fill();ring(R*.5,2,'rgba(120,215,240,.5)');ring(R+2.5,3,'rgba(150,232,255,.85)');pl(x,56);}
  const [c,x]=cv(256,256),d=pl(x,57); // 点の絵：北を上にして描いておき、板のほうを毎コマ回す
  // 自分の三角
  const A=[],C=[],ar=(k,n)=>{for(const i of [0,1,2,0,2,3]){const p=[[0,.088],[-.06,-.062],[0,-.032],[.06,-.062]][i];A.push(p[0]*k,p[1]*k,0);C.push(...n);}};ar(1.45,[.02,.05,.08]);ar(1,[1,1,1]);
  const me=vrOver(vrOnly(new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(A,3)).setAttribute('color',new THREE.Float32BufferAttribute(C,3)),bm({vertexColors:true}))),58);
  g.add(me);VRhd.add(g);return {g,d,t:d.material.map,x};})();
function vrRadPos(){const i=VRR.r[VRS.rad]?VRS.rad:1,r=VRR.r[i],a=VRR.a*Math.PI/180;vrFix(VRrad.g,Math.cos(a)*(VRR.g[i]+r),Math.sin(a)*(VRR.g[i]+r),VRR.d);VRrad.g.scale.setScalar(Math.tan(r*Math.PI/180)*VRR.d);}vrRadPos();
// 頭に付く表示を、両目のまん中に置く。three は VR.cam を左目に合わせるので、目と目の間の半分だけ右へずらす（ずらさないと、全部が左へ 1.2 度寄る）
function vrEyes(vp){const w=vp.views;if(w.length<2)return;const a=w[0].transform.position,b=w[1].transform.position;VRhd.position.x=VRarc.position.x=VRthr.position.x=Math.min(.04,Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/2)*(w[0].eye==='right'?-1:1);}
// 点を打つ計算（drawRadar が使う）。敵は大きく、味方と物は小さく。暗いふちを付けて、重なっても 1 つずつ見える。敵、隊員、相方（黄色）は丸、まだ合流していない隊員は輪、物は四角。レーダーより遠い敵は、ふちの三角
// s はスマホと同じ数字（256 の絵での大きさ）、k＝1 敵、2 人。塗るだけで描く（小さな絵を貼るより、敵 130 体で 2 倍速い）
function vrBlips(x,c,R,sc){return (X,Z,col,s,hollow,k)=>{let u=(P.pos.x-X)*sc,v=(P.pos.z-Z)*sc;const L=Math.hypot(u,v),foe=k===1,far=L>R-6,q=far?(R-(foe?7:6))/L:1,h=s*(foe?.75:.49)*(far?.8:1);u=u*q+c;v=v*q+c;
  if(hollow){x.beginPath();if(k===2)x.arc(u,v,h,0,7);else x.rect(u-h,v-h,h*2,h*2);x.strokeStyle='#040a10';x.lineWidth=5;x.stroke();x.strokeStyle=col;x.lineWidth=2.5;x.stroke();return;}
  if(foe&&far){const a=(u-c)/(R-7),b=(v-c)/(R-7),e=h*1.24,f=h*.87;x.beginPath();x.moveTo(u+a*e,v+b*e);x.lineTo(u-a*f-b*e,v-b*f+a*e);x.lineTo(u-a*f+b*e,v-b*f-a*e);x.closePath();x.strokeStyle='#040a10';x.lineWidth=3.2;x.stroke();x.fillStyle=col;x.fill();return;}
  x.fillStyle='#040a10';x.beginPath();x.arc(u,v,h+1.6,0,7);x.fill();x.fillStyle=col;x.beginPath();x.arc(u,v,h,0,7);x.fill();};}

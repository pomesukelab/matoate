// ================= 回収ヘリの描画（作戦 26）。模型は fp/air/a_HELI（作り方は asset/nushi/heli.py、heli.sh） =================
const HLI={g:null,dt:null,F:.92,c:{value:new THREE.Color(1.5,.34,.12)},S:[[.60,.92,.30,1.57],[.98,.92,1.62,1.9],[.55,.92,-1.42,1.1],[-.70,.92,-1.30,.5],[-.72,.92,.62,-1.57],[-.60,.92,1.66,2.6]]}; // S 立つ所（機体の座標と向き）。0 が自分
function heliPre(){armModel('HELI','air/');}
function heliDisc(){if(HLI.dt)return HLI.dt;const n=128,cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=(i+.5)/n*2-1,b=(j+.5)/n*2-1,r=Math.hypot(a,b),t=Math.atan2(b,a),k=r<.06||r>1?0:(.15+.12*Math.pow(.5+.5*Math.cos(t*4+r*.7),3))*Math.min(1,(1-r)*14),o=(j*n+i)*4;d.data[o]=r>.92?60:46;d.data[o+1]=r>.92?54:50;d.data[o+2]=r>.92?44:56;d.data[o+3]=k*255;}x.putImageData(d,0,0);return HLI.dt=new THREE.CanvasTexture(cv);}
// 機内の赤い灯：影の絵（m）の青に、灯の届き方が書いてある
function heliMat(m){if(m.userData.hl)return;m.userData.hl=1;const f=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{f(sh,r);sh.uniforms.hlC=HLI.c;sh.fragmentShader='uniform vec3 hlC;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=(diffuseColor.rgb+.012)*tkA.b*hlC;');};m.customProgramCacheKey=()=>'heli';m.needsUpdate=true;}
function heliNew(){if(HLI.g){const o=HLI.g.userData.o;o.l=-1;for(const [m] of o.M)m.castShadow=HQ&&!VR.on&&m.parent===HLI.g;HLI.g.scale.setScalar(1);return HLI.g;}const g=HLI.g=new THREE.Group(),o={M:[],R:null,T:null,l:-1,ok:false,L:[]};g.userData.o=o;g.rotation.order='YXZ';
  armModel('HELI','air/').then(a=>{if(!a)return;heliMat(a.mat);const h=a.h.meta,ax=(p)=>{const q=new THREE.Group();q.position.set(p[0],p[1],p[2]);g.add(q);return q;};o.h=h;o.R=ax(h.hub);o.T=ax(h.tail);
    for(const [id,L] of a.parts){const m=new THREE.Mesh(L[0],a.mat),c=id===1?h.hub:id===2?h.tail:null;if(c){m.position.set(-c[0],-c[1],-c[2]);(id===1?o.R:o.T).add(m);}else{g.add(m);if(HQ&&!VR.on)m.castShadow=true;m.receiveShadow=true;}o.M.push([m,L]);}
    const d=new THREE.Mesh(new THREE.CircleGeometry(h.span,36),new THREE.MeshBasicMaterial({map:heliDisc(),color:WX==='night'?0x303438:0xffffff,transparent:true,depthWrite:false,side:THREE.DoubleSide}));d.rotation.x=-Math.PI/2;d.position.y=.03;d.renderOrder=3;o.R.add(d);o.D=d;
    const b=new THREE.Mesh(beamGeo,beamMat);b.position.set(h.lamp[0],h.lamp[1],h.lamp[2]);b.scale.set(4.2,4.2,4.6);b.renderOrder=6;g.add(b);o.B=b;
    // 位置を知らせる灯：左が赤、右が緑、尾と腹は点滅する白
    const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32);const t=new THREE.CanvasTexture(cv);
    for(const [c,p,s,f] of [[0xff2a18,[1.86,2.92,-7.72],.5,0],[0x20ff70,[-1.86,2.92,-7.72],.5,0],[0xffffff,[0,.72,-2.6],1.5,1],[0xff3018,[0,5.0,-10.5],.7,2]]){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));m.position.set(p[0],p[1],p[2]);m.scale.setScalar(s);g.add(m);o.L.push([m,f]);}
    o.ok=true;});return g;}
// 出撃の読み込み（VR）か、はじめの数秒のうちに、見えない大きさで 1 回描いて、計算式と絵を用意しておく（飛んで来たコマで止まらないように）
function heliTiny(on){const g=heliNew(),o=g.userData.o;if(on){scene.add(g);g.position.copy(camera.position).add(camera.getWorldDirection(_hs).multiplyScalar(2));g.scale.setScalar(1e-5);if(o.B)o.B.visible=true;for(const [m] of o.L)m.visible=true;g.traverse(x=>{x.frustumCulled=false;});g.updateMatrixWorld(true);}else{scene.remove(g);g.scale.setScalar(1);g.traverse(x=>{x.frustumCulled=true;});}return o.ok;}
function heliStep(H,dt){const o=H.g.userData.o;if(!o||!o.ok)return;const c=camera.position,d=Math.hypot(H.x-c.x,H.y-c.y,H.z-c.z),l=d<26?0:d<90?1:2;if(o.l!==l){o.l=l;for(const [m,L] of o.M)m.geometry=L[Math.min(l,L.length-1)];}
  o.R.rotation.y=(o.R.rotation.y+dt*(dt>.03?7:25))%6.2832;o.T.rotation.x=(o.T.rotation.x+dt*41)%6.2832;const t=G.time;for(const [m,f] of o.L)m.visible=!f||(f===1?t%1.3<.07||t%1.3>.17&&t%1.3<.24:t%1<.5);
  for(const [m] of o.M)if(m.parent===o.R)m.visible=!M26.ride; // 機内から見上げる羽根は、速くて目に止まらない（うすい円だけにする。山の顔の前を黒い板が横切らないように）
  o.B.visible=H.st!==2&&!M26.ride;o.B.rotation.set(.62+.12*Math.sin(t*.9),.22*Math.sin(t*.63),0);}
// 乗っている隊員を、立つ所に置く
const _hs=new V3();
// k：扉のふちに近づいて、腰を落とす割合（立ったままだと、扉の上のふちで山の顔がかくれる）
function heliSeat(H,i,out,k){const s=HLI.S[Math.min(i,HLI.S.length-1)];return H.g.localToWorld(out.set(s[0]+(k||0)*.22,s[1]-(k||0)*.36,s[2]));}
function heliCrew(H,dt){let i=NET.on?2:1;for(const n of npcs){const m=n.m;m.sh.visible=m.hpFill.visible=m.hpBg.visible=false;if(!n.alive||i>=HLI.S.length||n.wait){m.root.visible=false;continue;}heliSeat(H,i,_hs);n.pos.copy(_hs);n.vel.set(0,0,0);n.floor=n.pos.y;n.onGround=true;n.yaw=H.yaw+HLI.S[i][3];i++;
    m.root.visible=true;m.root.position.copy(n.pos);m.root.rotation.y=n.yaw;m.lL.rotation.x=.04;m.lR.rotation.x=-.04;poseKnees(m.lL,m.lR,.04);m.body.rotation.x=0;m.body.position.y=.95;m.gp.rotation.x=.55;if(m.T&&m.T.sk)SKIN.update(m.T.sk,dt,skinSt(0,0,0,n.yaw,{air:false,down:false,far:false}));}}

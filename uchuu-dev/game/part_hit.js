// ================= 弾が当たったときのしぶきと、機銃の煙 =================
// 前は、敵に 1 発当たるたびに 1.25m の橙の玉を 14 個と 4m の橙の煙を、撃った人のほうへ飛ばしていた。機銃ではそれが雲になって、敵も照準も隠していた
// いまは 1 発に、0.2 秒で消えるしぶき 1 枚と、細い滴を数本。色は体液の暗い色で、明るさは日なたと夜に合わせる（煙の光の計算を使う）
// 単位は m と秒。SPL＝しぶきと滴（まとめて 1 回で描く）
const SPL={p:null,L:[],n:110};
// 絵の升：0 と 1＝しぶき、2＝滴（動く向きに伸ばして使う）、3＝霧（煙の絵を写す）
function splTex(){const [c,x]=cv(512,512),R=Math.random,gy=(v,a)=>`rgba(${v|0},${v|0},${v|0},${a})`;
  const blob=(X,Y,r,v,a)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,gy(v,a));g.addColorStop(.55,gy(v,a*.6));g.addColorStop(1,gy(v,0));x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();};
  for(let t=0;t<2;t++){x.save();x.beginPath();x.rect(t*256,0,256,256);x.clip();x.translate(t*256+128,128);
    for(let i=0;i<34;i++){const a=R()*6.283,r=R()*R()*70;blob(Math.cos(a)*r,Math.sin(a)*r,12+R()*22,150+R()*60,.20);} // まん中の細かい霧
    const n=t?30:24,L=[];for(let i=0;i<n;i++)L.push(i/n*6.283+rand(-.2,.2));
    for(const a of L){const l=30+Math.pow(R(),1.9)*84,w=3+R()*7,v=150+R()*95,b=rand(-7,7);x.save();x.rotate(a);x.fillStyle=gy(v,.55+R()*.4);x.beginPath();x.moveTo(4,-w*.6);x.quadraticCurveTo(l*.5,-w*.35+b,l,b*.4-.7);x.lineTo(l,b*.4+.7);x.quadraticCurveTo(l*.5,w*.35+b,4,w*.6);x.fill(); // 外へ細くなる筋
      for(let k=0,d=l;k<4;k++){d+=4+R()*13;if(d>119)break;const s=(1.2+R()*3.4)*(1-k*.15);x.fillStyle=gy(v+rand(-20,10),.6+R()*.4);x.beginPath();x.ellipse(d,b*.4+rand(-4,4),s*rand(1,1.9),s,0,0,7);x.fill();}x.restore();} // 筋の先でちぎれた滴
    for(let i=0;i<9;i++){const a=R()*6.283,r=R()*26,s=5+R()*9,v=165+R()*80;x.fillStyle=gy(v,.5);x.beginPath();x.ellipse(Math.cos(a)*r,Math.sin(a)*r,s,s*rand(.5,.9),a,0,7);x.fill();}
    x.restore();}
  {const g=x.createRadialGradient(128,384,0,128,384,126);g.addColorStop(0,gy(225,1));g.addColorStop(.5,gy(190,.95));g.addColorStop(.78,gy(150,.5));g.addColorStop(1,gy(140,0));x.fillStyle=g;x.fillRect(0,256,256,256);}
  const S=SMOKE.m.material.uniforms.map.value.image;x.drawImage(S,0,0,S.width/2,S.height/2,256,256,256,256);
  const t=new THREE.CanvasTexture(c);t.flipY=false;return t;}
function splInit(){const P=SPL.p=fxPool(SPL.n,false,splTex());P.m.visible=false;P.m.renderOrder=3.5;return P;}
splInit();
function splAdd(v,x,y,z,vx,vy,vz,s0,s1,life,c,a,g){const L=SPL.L;if(L.length>=SPL.n)L.shift();const f={v,x,y,z,vx,vy,vz,s0,s1,life,c,a,g,t:0,r:rand(0,6.283),gy:v===2?groundY(x,z)+.03:-1e4};L.push(f);return f;}
const splDrop=(x,y,z,vx,vy,vz,c,k)=>splAdd(2,x,y,z,vx,vy,vz,rand(.09,.19)*(k||1),0,rand(.35,.8),c,.95,19);
const _sr=new V3(),_su=new V3(),_sf=new V3();
function splFrame(dt){const L=SPL.L,P=SPL.p,m=P.m;if(!L.length){if(m.visible){m.visible=false;m.count=0;}return;}
  const Q=camera.quaternion;_sr.set(1,0,0).applyQuaternion(Q);_su.set(0,1,0).applyQuaternion(Q);_sf.set(0,0,1).applyQuaternion(Q);let n=0,j=0;const M=m.instanceMatrix.array,C=m.instanceColor.array,A=P.a.array,V=P.va.array;
  for(let i=0;i<L.length;i++){const f=L[i];if(f.s)f.t+=dt;f.s=1;if(f.t>=f.life||f.y<f.gy)continue;L[j++]=f;const t=f.t/f.life,q=Math.exp(-(f.v===2?.9:3.4)*dt);f.vx*=q;f.vz*=q;f.vy=f.vy*q-f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;
    let sx,sy,r=f.r,a;if(f.v===2){const X=f.vx*_sr.x+f.vy*_sr.y+f.vz*_sr.z,Y=f.vx*_su.x+f.vy*_su.y+f.vz*_su.z;r=Math.atan2(Y,X);sy=f.s0;sx=sy+Math.hypot(X,Y)*.02;a=f.a*Math.min(1,(1-t)*4);} // 滴は、動いている向きへ、速さの分だけ伸びる
    else{const u=1-(1-t)*(1-t)*(1-t);sx=sy=f.s0+(f.s1-f.s0)*u;a=f.a*(f.v===3?Math.min(1,t*8)*(1-t):1-t*t);}
    const c=Math.cos(r),s=Math.sin(r),k=n*16;M[k]=(_sr.x*c+_su.x*s)*sx;M[k+1]=(_sr.y*c+_su.y*s)*sx;M[k+2]=(_sr.z*c+_su.z*s)*sx;M[k+3]=0;M[k+4]=(_su.x*c-_sr.x*s)*sy;M[k+5]=(_su.y*c-_sr.y*s)*sy;M[k+6]=(_su.z*c-_sr.z*s)*sy;M[k+7]=0;M[k+8]=_sf.x;M[k+9]=_sf.y;M[k+10]=_sf.z;M[k+11]=0;M[k+12]=f.x;M[k+13]=f.y;M[k+14]=f.z;M[k+15]=1;
    C[n*3]=f.c[0];C[n*3+1]=f.c[1];C[n*3+2]=f.c[2];A[n]=a;V[n]=f.v;n++;}
  L.length=j;m.count=n;m.visible=n>0;for(const [b,z] of [[m.instanceMatrix,16],[m.instanceColor,3],[P.a,1],[P.va,1]]){b.updateRange.count=n*z;b.needsUpdate=true;}}
function splClear(){SPL.L.length=0;SPL.p.m.count=0;SPL.p.m.visible=false;}
// ---- 体液の色：前の色を暗く、少しくすませる。w は霧の色（明るめ）
const SPC={};function spc(k){if(SPC[k])return SPC[k];const c=BLOODC[k]||BLOODC.ant,l=(c[0]+c[1]+c[2])/3,f=(m,s)=>c.map(v=>(l+(v-l)*s)*m);return SPC[k]={c:f(1.08,1),w:f(1.15,.6),s:f(.62,.85)};}
// p＝当たった所、dir＝弾の向き、n＝もとの粒の数（14＝銃の 1 発、3〜5＝散弾や味方の弾）、big＝倒れたとき
function bleed(e,p,dir,n,big){
  if(e.def&&e.def.mech){for(let k=0;k<Math.min(10,n);k++)sparks.emit(p.x,p.y,p.z,rand(-6,6)+dir.x*3,rand(1,7),rand(-6,6)+dir.z*3,rand(.12,.3),1,.85,.4);return;}
  const c=spc(e.type),k=clamp(e.s||1,.7,2),far=camera.position.distanceToSquared(p)>8100,x=p.x-dir.x*.12,y=p.y,z=p.z-dir.z*.12;
  if(big){const q=e.type==='queen'?2:1;for(let i=0;i<6*q;i++){const a=rand(0,6.283),u=rand(1.5,5);splAdd(i&1,p.x+Math.cos(a)*k*.7*q,p.y+rand(-.3,.7)*k*q,p.z+Math.sin(a)*k*.7*q,Math.cos(a)*u+dir.x*2,rand(1,4.5),Math.sin(a)*u+dir.z*2,.8*k,rand(2.4,3.8)*k*q,rand(.28,.46),c.c,.9,9);}
    for(let i=0;i<2*q;i++)splAdd(3,p.x+rand(-1,1)*q,p.y+rand(0,1),p.z+rand(-1,1)*q,rand(-1,1),rand(.3,1),rand(-1,1),1.2*k,3.6*k*q,rand(.5,.8),c.w,.24,0);
    for(let i=0;i<(far?6:16)*q;i++){const a=rand(0,6.283),u=rand(2,8);splDrop(p.x,p.y+rand(0,.6),p.z,Math.cos(a)*u+dir.x*3,rand(3,9),Math.sin(a)*u+dir.z*3,c.c,1.7);}}
  else{const g=n>=10;if(g||RND$()<.6)splAdd(RND$()<.5?0:1,x,y,z,-dir.x*1.2,rand(.2,1.4),-dir.z*1.2,.35,(g?rand(1.8,2.6):rand(1,1.5))*k,rand(.17,.27),c.c,.95,5);
    if(!far)for(let i=0,m=g?4:1;i<m;i++){const u=rand(1,5);splDrop(x,y,z,-dir.x*u+rand(-3.5,3.5),rand(1,5.5),-dir.z*u+rand(-3.5,3.5),c.c,1);}
    if(g&&RND$()<.3)splAdd(3,x,y,z,-dir.x*.6,rand(.1,.6),-dir.z*.6,.5,rand(1.5,2.2)*k,rand(.3,.5),c.w,.20,0);}
  if(big||RND$()<.22)splat(p.x-dir.x*rand(0,2)+rand(-1.2,1.2),floorAt(p.x,p.z),p.z-dir.z*rand(0,2)+rand(-1.2,1.2),rand(.8,1.7)*(big?2.2:1)*Math.max(1,(e.s||1)*.6),c.s);
}
// ---- 銃口の煙：薄い 1 つ。al＝濃さ。Quest は流れの計算の絵、スマホと PC はいつもの煙の絵
function gunPuff(x,y,z,vx,vy,vz,s0,s1,life,al,c){c=c||.42;if(VR.on&&XF.ok){xfAdd({k:1,f0:.1,x,y,z,vx,vy,vz,drag:3.2,rise:.5,s0,s1,life,al:al*.8,roll:rand(-3,3),spin:rand(-.5,.5),r:c,g:c*.99,b:c*.97,gy:-1e4,nf:.25});return;}
  addFX(SMOKE,x,y,z,vx*.6,vy,vz*.6,s0,s1,life,'gun');const f=SMOKE.list[SMOKE.list.length-1];f.al=al;f.c=[c*1.72,c*1.70,c*1.66];}
// 機銃の 1 発ごと。前と左右へ薄く流し、照準の見える所には残さない
const _hm=new V3(),_hd=new V3();
function mgSmoke(m){m.sn=(m.sn||0)+1;m.sq=0;m.hot=Math.min(1.5,(m.hot||0)+.055);if(m.sn%2)return;mgAt(m,_hm,_hd);const k=m.S.k,s=m.sn%4?1:-1,u=rand(2.2,4.4)*k,w=rand(.9,2)*s*k;
  gunPuff(_hm.x+_hd.x*.12,_hm.y+_hd.y*.12-.02,_hm.z+_hd.z*.12,_hd.x*u+_hd.z*w,_hd.y*u+rand(-.1,.25),_hd.z*u-_hd.x*w,.12*k,rand(.55,.95)*k,rand(.32,.55),.24);}
// 長く撃ったあと、熱い銃身から細く立ちのぼる。照準の先をかくさないように、右ななめ上へ流す
function mgWisp(m,dt){if(!m.hot)return;m.sq=(m.sq||0)+dt;if(m.sq<.16)return;m.hot-=dt*.75;if(m.hot<=.25){m.hot=0;return;}if((m.sw=(m.sw||0)-dt)>0)return;m.sw=.075;mgAt(m,_hm,_hd);const k=m.S.k,b=rand(.02,.5)*k,u=rand(.55,.95);
  gunPuff(_hm.x-_hd.x*b,_hm.y-_hd.y*b+.03,_hm.z-_hd.z*b,-_hd.z*u+rand(-.06,.06),rand(.32,.55),_hd.x*u+rand(-.06,.06),.06*k,rand(.26,.46)*k,rand(.8,1.3),.46*Math.min(1,m.hot),.47);}
// 機関砲の 1 発ごと：左右へ交互に、薄く
function cannonSmoke(m,d){const s=SPL.cs=SPL.cs>0?-1:1,u=rand(3,6),w=rand(3.5,6)*s;gunPuff(m.x+d.x*.2,m.y+d.y*.2,m.z+d.z*.2,d.x*u+d.z*w,d.y*u+rand(0,.5),d.z*u-d.x*w,.28,rand(1.1,1.6),rand(.35,.55),.18);}
// 戦車砲：砲口の左右へ強く噴き出し、照準の先は空ける。前は、砲口の前に白い煙の玉が 1 秒あまり残って、的をかくしていた
function tankSmoke(m,d){const X=d.z,Z=-d.x,V=VR.on&&XF.ok;for(const s of [-1,1])for(let i=0;i<(V?2:3);i++){const w=rand(8,15)*s,u=rand(-1,3);gunPuff(m.x+X*s*.3,m.y,m.z+Z*s*.3,X*w+d.x*u,rand(-.2,1.1),Z*w+d.z*u,.6,V?rand(3.2,4.6):rand(2.2,3.4),rand(.8,1.2),V?.30:.36,.46);}
  for(let i=0;i<3;i++){const u=rand(14,28);gunPuff(m.x+d.x*.4,m.y+d.y*.4,m.z+d.z*.4,d.x*u+rand(-1,1),d.y*u+rand(-.2,.7),d.z*u+rand(-1,1),.45,rand(1.5,2.3),rand(.28,.45),.20,.46);}
  const g=groundY(m.x,m.z)+.2;for(let i=0,n=V?6:14;i<n;i++){const a=(i+rand(-.3,.3))/n*6.283,s=rand(5,9),x=m.x+Math.cos(a)*1.6,z=m.z+Math.sin(a)*1.6,t=rand(.8,1.3); // 地面を走る砂ぼこり
    if(V)xfAdd({k:1,f0:0,x,y:g,z,vx:Math.cos(a)*s,vy:rand(.1,.5),vz:Math.sin(a)*s,drag:2.2,s0:1,s1:rand(3.4,4.8),life:t*1.2,al:.24,roll:rand(-.6,.6),r:.30,g:.265,b:.21,gy:g-.3});else{addFX(SMOKE,x,g,z,Math.cos(a)*s*.7,rand(.1,.5),Math.sin(a)*s*.7,.6,rand(1.8,2.8),t,'dust');SMOKE.list[SMOKE.list.length-1].al=.40;}}}
// ---- 機関砲の弾が破裂した所。前は大きな爆発と同じ煙（1 発に 29 枚、4〜10 秒残る）が重なって、的の前に壁ができていた
function popFX(p,R){const gy=groundY(p.x,p.z),low=p.y-gy<1.4;addFX(GLOW,p.x,p.y+.2,p.z,0,0,0,R*.6,R*1.4,.08,'flash');for(let i=0;i<9;i++){const a=rand(0,6.283),s=rand(5,16);addSpark(p.x,p.y+.2,p.z,Math.cos(a)*s,rand(2,12),Math.sin(a)*s,rand(.25,.6),rand(.6,1),rand(.8,1));}
  if(VR.on&&XF.ok){xfAdd({k:0,x:p.x,y:p.y+R*.08,z:p.z,vx:0,vy:R*.3,vz:0,drag:2,s0:R*1.15,s1:R*1.4,life:.6,al:.9,heat:.9,roll:rand(-.5,.5),r:.12,g:.11,b:.10,gy:gy-1});xfAdd({k:1,f0:.12,delay:.12,x:p.x,y:p.y+R*.3,z:p.z,vx:rand(-.6,.6),vy:rand(.8,1.6),vz:rand(-.6,.6),drag:1.2,rise:.5,s0:R*.5,s1:R*rand(.9,1.2),life:rand(.7,1.1),al:.30,roll:rand(-3,3),r:.22,g:.21,b:.20,gy:gy-1});}
  else{for(let i=0;i<4;i++)addFX(FIRE,p.x+rand(-.3,.3),p.y+rand(.1,.6),p.z+rand(-.3,.3),rand(-4,4),rand(2,6),rand(-4,4),R*.26,R*rand(.5,.75),rand(.22,.38),'hot');for(let i=0;i<2;i++){addFX(SMOKE,p.x+rand(-.4,.4),p.y+rand(.3,.9),p.z+rand(-.4,.4),rand(-1,1),rand(1.2,2.6),rand(-1,1),R*.3,R*rand(.8,1.15),rand(.7,1.1),'soot');SMOKE.list[SMOKE.list.length-1].al=.26;}}
  if(low){for(const s of [-1,1]){const a=rand(0,3.14)+(s>0?0:3.14),u=rand(3,6),x=p.x+Math.cos(a)*.4,z=p.z+Math.sin(a)*.4;gunPuff(x,gy+.3,z,Math.cos(a)*u,rand(.4,1.2),Math.sin(a)*u,.4,rand(1.4,2),rand(.5,.8),.26,.36);}if(RND$()<.35)splat(p.x,floorAt(p.x,p.z),p.z,R*rand(.5,.8),[.06,.05,.045],14);}}

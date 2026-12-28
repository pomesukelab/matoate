// ================= 機銃、機関砲、戦車砲の煙と、機関砲の弾の破裂 =================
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
// ロケット砲を撃ったときの、うしろへの噴き出し（スマホと PC）。前は、カメラの前で重なって、茶色い丸いもやが自分をかくしていた。左右の低い所へ流す
function backBlast(p,f,big){for(let i=0,n=big?6:3;i<n;i++){const s=i%2?1:-1,b=rand(5,11),w=rand(2.5,7)*s;xfAdd({k:1,f0:.08,x:p.x-f.x*1.5,y:p.y+1.5,z:p.z-f.z*1.5,vx:-f.x*b+f.z*w,vy:rand(-1.4,.3),vz:-f.z*b-f.x*w,drag:3.2,rise:.4,s0:.5,s1:rand(1.7,2.7),life:rand(.45,.8),al:.34,roll:rand(-3,3),spin:rand(-.4,.4),r:.30,g:.28,b:.25,gy:groundY(p.x,p.z)-.2,nf:1.2});}}
// 機関砲の 1 発ごと：左右へ交互に、薄く
function cannonSmoke(m,d){const s=_hm.cs=_hm.cs>0?-1:1,u=rand(3,6),w=rand(3.5,6)*s;gunPuff(m.x+d.x*.2,m.y+d.y*.2,m.z+d.z*.2,d.x*u+d.z*w,d.y*u+rand(0,.5),d.z*u-d.x*w,.28,rand(1.1,1.6),rand(.35,.55),.18);}
// 戦車砲：砲口の左右へ強く噴き出し、照準の先は空ける。前は、砲口の前に白い煙の玉が 1 秒あまり残って、的をかくしていた
function tankSmoke(m,d){const X=d.z,Z=-d.x,V=VR.on&&XF.ok;for(const s of [-1,1])for(let i=0;i<(V?2:3);i++){const w=rand(8,15)*s,u=rand(-1,3);gunPuff(m.x+X*s*.3,m.y,m.z+Z*s*.3,X*w+d.x*u,rand(-.2,1.1),Z*w+d.z*u,.6,V?rand(3.2,4.6):rand(2.2,3.4),rand(.8,1.2),V?.30:.36,.46);}
  for(let i=0;i<3;i++){const u=rand(14,28);gunPuff(m.x+d.x*.4,m.y+d.y*.4,m.z+d.z*.4,d.x*u+rand(-1,1),d.y*u+rand(-.2,.7),d.z*u+rand(-1,1),.45,rand(1.5,2.3),rand(.28,.45),.20,.46);}
  const g=groundY(m.x,m.z)+.2,W=xfOn();for(let i=0,n=W?6:14;i<n;i++){const a=(i+rand(-.3,.3))/n*6.283,s=rand(5,9),x=m.x+Math.cos(a)*1.6,z=m.z+Math.sin(a)*1.6,t=rand(.8,1.3); // 地面を走る砂ぼこり
    if(W)xfAdd({k:1,f0:0,x,y:g,z,vx:Math.cos(a)*s,vy:rand(.1,.5),vz:Math.sin(a)*s,drag:2.2,s0:1,s1:rand(3.4,4.8)*(V?1:.85),life:t*(V?1.2:1),al:.24,roll:rand(-.6,.6),r:.30,g:.265,b:.21,gy:g-.3});else{addFX(SMOKE,x,g,z,Math.cos(a)*s*.7,rand(.1,.5),Math.sin(a)*s*.7,.6,rand(1.8,2.8),t,'dust');SMOKE.list[SMOKE.list.length-1].al=.40;}}}
// ---- 機関砲の弾が破裂した所。前は大きな爆発と同じ煙（1 発に 29 枚、4〜10 秒残る）が重なって、的の前に壁ができていた
function popFX(p,R){const gy=groundY(p.x,p.z),low=p.y-gy<1.4;addFX(GLOW,p.x,p.y+.2,p.z,0,0,0,R*.6,R*1.4,.08,'flash');for(let i=0;i<9;i++){const a=rand(0,6.283),s=rand(5,16);addSpark(p.x,p.y+.2,p.z,Math.cos(a)*s,rand(2,12),Math.sin(a)*s,rand(.25,.6),rand(.6,1),rand(.8,1));}
  if(xfOn()){xfAdd({k:0,x:p.x,y:p.y+R*.08,z:p.z,vx:0,vy:R*.3,vz:0,drag:2,s0:R*1.15,s1:R*1.4,life:.6,al:.9,heat:.9,roll:rand(-.5,.5),r:.12,g:.11,b:.10,gy:gy-1});xfAdd({k:1,f0:.12,delay:.12,x:p.x,y:p.y+R*.3,z:p.z,vx:rand(-.6,.6),vy:rand(.8,1.6),vz:rand(-.6,.6),drag:1.2,rise:.5,s0:R*.5,s1:R*rand(.9,1.2),life:rand(.7,1.1),al:.30,roll:rand(-3,3),r:.22,g:.21,b:.20,gy:gy-1});}
  else{for(let i=0;i<4;i++)addFX(FIRE,p.x+rand(-.3,.3),p.y+rand(.1,.6),p.z+rand(-.3,.3),rand(-4,4),rand(2,6),rand(-4,4),R*.26,R*rand(.5,.75),rand(.22,.38),'hot');for(let i=0;i<2;i++){addFX(SMOKE,p.x+rand(-.4,.4),p.y+rand(.3,.9),p.z+rand(-.4,.4),rand(-1,1),rand(1.2,2.6),rand(-1,1),R*.3,R*rand(.8,1.15),rand(.7,1.1),'soot');SMOKE.list[SMOKE.list.length-1].al=.26;}}
  if(low){for(const s of [-1,1]){const a=rand(0,3.14)+(s>0?0:3.14),u=rand(3,6),x=p.x+Math.cos(a)*.4,z=p.z+Math.sin(a)*.4;gunPuff(x,gy+.3,z,Math.cos(a)*u,rand(.4,1.2),Math.sin(a)*u,.4,rand(1.4,2),rand(.5,.8),.26,.36);}if(RND$()<.35)splat(p.x,floorAt(p.x,p.z),p.z,R*rand(.5,.8),[.06,.05,.045],14);}}

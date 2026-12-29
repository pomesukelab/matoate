// ================= 話のつながり：前ぶれの地震 =================
// 15・21・25 番を終えたあと、地の底で眠る山の主が、寝返りを打つ。地鳴りと揺れだけで、だれも理由を知らない。25 番のあとは、終わりの画面まで止まらない。
// 音は、26 番で山が起き上がるときと同じ物（fp/nu/snd.bin の nu_rumL）。あとで聞き比べると、つながっていたと分かる
// 画面の揺れ G.shake は 1 秒に 1.4 ずつ消える。続く揺れは、その 1 コマ分を足して、画面の速さによらず同じ強さにする。強さ .15 で、近くの爆発のおよそ 1/4
function stqShake(a,dt){G.shake=Math.max(G.shake,a+dt*1.4);}
const STQ={M:{14:[5,3.6,.8],20:[6,3.8,.85],24:[5,99,1]},w:0,d:0,k:0,t:0}; // 作戦の番号（0 から）：[始まるまでの秒, 長さ, 強さ]
function stqGo(){const q=STQ.M[stageIdx];STQ.d=0;if(!q)return;m26SndLoad();[STQ.w,STQ.d,STQ.k]=q;STQ.t=0;}
function stqStep(dt){const Q=STQ;if(!Q.d)return;if(G.state!=='playing'&&G.state!=='paused'){Q.d=0;return;}if(G.state==='paused'||(Q.w-=dt)>0)return;
  const t=Q.t+=dt;if(t>Q.d){Q.d=0;return;}const e=nuS(0,.9,t)*(1-nuS(Q.d-1.6,Q.d,t))*Q.k*(Q.d>50?1-.55*nuS(3.5,7,t):1),j=.62+.38*Math.sin(t*5.3)*Math.sin(t*1.9); // 長い揺れは、だんだん弱まって続く
  stqShake(.15*e*j,dt);
  if(SFX.buf.a_nu_rumL)aLoop('stq','nu_rumL',.55*e,1);else if(t<dt*1.5)nz({f:80,f2:36,vol:.5,dur:Math.min(3.6,Q.d),att:.8});
  if(VR.on&&(Q.b=(Q.b||0)-dt)<=0){Q.b=.16;vrBuzz('gun',.22*e*j,120);vrBuzz('sup',.22*e*j,120);}}
{const w=(f,g)=>g(f);
 missionCleared=w(missionCleared,f=>function(){f();stqGo();});
 resetGame=w(resetGame,f=>function(){STQ.d=0;f();});
 armFrame=w(armFrame,f=>function(dt){f(dt);if(STQ.d)stqStep(dt);});}

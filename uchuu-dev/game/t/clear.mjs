// 最後の群れを倒したあと、「MISSION CLEAR」の字と勝利の曲が 1 回だけ出て、作戦の成功も 1 回だけ進むか（コマの長さを変えて、くり返す）
// N=12 NODRAW=1 LAZY=1 node soloph_run.mjs ./clear.mjs（「全部 OK」なら通過。PAGE=前の版.html で前の版）
import {J,init} from './alib.mjs';const {S}=X;await init();const N=+(process.env.N||12);let ng=0;
await J("(()=>{knockPlayer=()=>{};const M=missionCleared,E=endGame,B=bgmSwitch,X_=startExtract;window.CL={};missionCleared=function(){CL.m++;CL.at=CL.t;return M();};endGame=function(w){CL.e++;CL.w=w;return E(w);};bgmSwitch=function(k){if(k==='victory')CL.b++;return B(k);};startExtract=function(){CL.x++;return X_();};return 1;})()");
for(let i=0;i<N;i++){const dt=[1/60,1/30,1/45,1/72,1/90,.05][i%6]+(i/6|0)*.0007;
  // 毎コマの流れのうち、群れと画面の字の計算だけを、決まった長さで進める（ゲームと同じ順番）。無線は読み終わったことにして、早く終わらせる
  const r=JSON.parse(await J(`(()=>{const W0=G.wave;G.state='playing';G.cleared=false;G.extract=0;G.ext=null;G.extDone=false;G.clearing=false;G.bannerT=0;H.banner.style.opacity=0;G.wave=WAVES.length-1;G.waveT=5;G.pending=[];for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);P.hp=P.maxhp;
    Object.assign(CL,{m:0,e:0,b:0,x:0,t:0,at:-1,w:null,show:0,big:''});const dt=${dt};
    for(let k=0;k<60/dt&&G.state==='playing';k++){CL.t+=dt;updateWaves(dt);if(G.state!=='playing')break;updateHUD(dt);if(CL.m&&H.banner.style.opacity==1&&H.bBig.textContent==='MISSION CLEAR')CL.show+=dt;if(G.extract>0){radioQ=[];subT=0;}}
    const o=Object.assign({},CL,{st:G.state});G.state='playing';document.querySelector('#result').hidden=true;return JSON.stringify(o);})()`));
  const ok=r.m===1&&r.b===1&&r.x===1&&r.e===1&&r.w===true&&r.show>3;if(!ok)ng++;console.log(ok?'OK':'NG',`1 コマ ${(dt*1000).toFixed(1)}ms`,`字 ${r.m} 回（${r.at.toFixed(2)} 秒後、${r.show.toFixed(1)} 秒間）`,`曲 ${r.b}`,`帰りの場面 ${r.x}`,`成功 ${r.e}`,`終わるまで ${r.t.toFixed(1)} 秒`);await S(200);}
console.log(ng?`NG ${ng} 件`:'全部 OK');

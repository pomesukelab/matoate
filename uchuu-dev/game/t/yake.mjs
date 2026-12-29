// 燃えた地面が敵を焼くか：火炎放射器で燃えた地面、インフェルノの火の海の広さ、相方の炎では傷が付かないこと、火が消えたら終わること（火炎系の武器の数字、part_fire.js を変えたとき）
// NODRAW=1 LAZY=1 node soloph_run.mjs ./yake.mjs　「全部 OK」なら通過
import {J,init,step,gun,look} from './alib.mjs';let ng=0;const ok=(n,b,v)=>{if(!b)ng++;console.log(b?'OK':'NG',n,v===undefined?'':v);};
await init();await J('(()=>{for(const n of npcs){n.fireCd=1e9;n.pos.set(n.pos.x-90,0,n.pos.z-90);}dropFrom=()=>{};window.RSEED&&RSEED(5);fgLoad();return 1;})()');for(let i=0;i<100&&!(await J('FG.ok'));i++)await X.S(100);ok('炎の絵が読めた',await J('FG.ok'));
// その場に立たせたアリの、t 秒の間の傷。逃げないように、毎コマもどす
const put=(x,z)=>J(`(()=>{for(const e of enemies){e.dead=true;scene.remove(e.mesh||e.g||new THREE.Group());}enemies.length=0;const e=spawnEnemy('ant',${x},${z});e.hp=e.maxhp=1e6;window.YE=[e,${x},${z}];return 1;})()`);
const wait=async t=>{for(let i=0;i<Math.round(t*30);i++){await J('(()=>{const [e,x,z]=YE;e.pos.x=x;e.pos.z=z;e.vel.set(0,0,0);e.stag=1;return 1;})()');await step(2);}};
const hurt=async(x,z,t)=>{await put(x,z);const a=await J('YE[0].hp');await wait(t);return Math.round((a-await J('YE[0].hp'))/t);};
const big=()=>J('(()=>{let b=null;for(const f of FG.list)if(!f.k&&!f.e&&(!b||f.t>b.t))b=f;return b?JSON.stringify([+b.x.toFixed(2),+b.z.toFixed(2),+b.S.toFixed(1),+b.t.toFixed(2),b.hd||0]):"null";})()').then(JSON.parse);
const clear=async()=>{await J('(()=>{input.fire=false;for(const e of enemies)e.dead=true;enemies.length=0;armClear();clearFX();W.reloadT[0]=0;W.ammo[0]=W.st[0].mag;return 1;})()');await step(6);};
await look(0,-.2);await gun('FL0');await X.S(500);await step(20);
await J('(()=>{input.fire=true;return 1;})()');await step(60);await J('(()=>{input.fire=false;return 1;})()');await step(20);
{const b=await big();ok('地面が燃えている',!!b&&b[4]>0,JSON.stringify(b));const d=await hurt(b[0],b[1],1);ok('燃えた地面のアリが焼ける（1 秒の傷）',d>15&&d<80,d);
 const f=await hurt(b[0]+16,b[1],.6);ok('16m 離れたアリは焼けない',f===0,f);await step(330);const g=await hurt(b[0],b[1],1);ok('火が消えたあとは焼けない',g===0,g);}
await clear();
await J('(()=>{const d=new V3(0,-.2,1).normalize(),m=new V3(P.pos.x,P.pos.y+2.2,P.pos.z+1);window.YT=0;for(let i=0;i<20;i++)fgJet(m,d,1);return 1;})()');await step(20);
{const b=await big();const d=b?await hurt(b[0],b[1],1):-1;ok('相方の炎は、こちらでは傷を付けない',!!b&&d===0,JSON.stringify([b,d]));}
await clear();
// 道に沿って、手前へ離す（横へ離すと、ビルに押しもどされて、火の海に入ることがある）
for(const [r,w] of [[3,1],[9,1],[14,0]]){await J(`(()=>{const x=P.pos.x,z=P.pos.z+30,y=groundY(x,z),w=wstat('NP0');zoneAdd(x,y,z,w.r2,w.zt,w.dmg*w.k2,true);window.YZ=[x,z];return 1;})()`);await step(4);const [x,z]=JSON.parse(await J('JSON.stringify(YZ)'));const d=await hurt(x,z-r,1);ok(`インフェルノの火の海：まん中から ${r}m のアリは${w?'焼ける':'焼けない'}（1 秒の傷）`,w?d>40&&d<130:d===0,d);await clear();}
{const e=await J('frame.err?String(frame.err.stack).slice(0,300):""');ok('エラーなし',!e,e);}
console.log(ng?`NG ${ng} 件`:'全部 OK');

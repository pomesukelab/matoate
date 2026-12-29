// 二人プレイ：敵を全部たおしたあとに、二人とも自爆したり、倒れている間に相方が抜けたりしても、作戦失敗にならないか。クリア前に二人とも倒れたら、これまでどおり失敗になるか
// HOST=ph DRAW=none node coop.mjs ./jibakunet.mjs（付けないと Quest が部屋を作る。「全部 OK」なら通過。K=二人とも,抜ける で選ぶ。PAGE2=前の版.html で、参加する側だけ前の版）
import {go,wait,pl} from './go.mjs';const {A,B,S}=C;let ng=0;const ok=(n,v,x='')=>{if(!v)ng++;console.log(v?'OK':'NG',n,x);};const K=(process.env.K||'').split(',').filter(Boolean),OLD=process.env.PAGE2;
const ev=p=>s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),h=ev(A),g=ev(B),both=s=>Promise.all([h(s),g(s)]);
const SET=`(()=>{if(window.JB)return 1;const E=endGame,U=updateRadio;window.JB={e:[]};endGame=function(w){const a=G.state;E(w);if(a!==G.state)JB.e.push(!!w);};
 updateRadio=function(dt){if(G.extract>0||NET.extract>0){radioQ=[];subT=0;return;}U(dt);}; // 終わりの無線は、読み終わったことにする
 JB.boom=R=>explode(new V3(P.pos.x,P.pos.y+.6,P.pos.z+.4),R,1e5);
 JB.last=()=>{G.wave=WAVES.length-1;G.waveT=5;G.pending=[];G.clearing=false;for(const e of enemies)if(!e.dead)hurtEnemy(e,1e6,new V3(0,0,1),1);};
 JB.hold=()=>{G.pending=[{type:'ant',n:1,t:99999}];for(const e of enemies)if(!e.dead)hurtEnemy(e,1e6,new V3(0,0,1),1);};return 1;})()`;
const now=f=>f(`JSON.stringify({s:G.state,dn:!!P.downed,hp:P.hp|0,e:JB.e,tip:$('reviveTip').hidden?'':$('reviveTip').textContent,big:+H.banner.style.opacity?H.bBig.textContent:'',vr:typeof VRmsg==='object'?VRmsg.key:'',res:$('result').hidden?'':$('resTitle').textContent,clr:!!save.cleared[diffIdx+':'+stageIdx],on:NET.on,rd:!!(RP&&RP.down),dT:P.downT,err:frame.err?String(frame.err.stack).slice(0,300):''})`).then(JSON.parse);
let first=true;
const begin=async()=>{if(first){await go(1);first=false;await both(SET);}else{await A.evaluate(()=>__vr.VRstart(1));await S(600);const w=await wait(pl,90000);if(/切れ/.test(w))throw new Error('出撃できない');}
 await both('(()=>{JB.e=[];save.cleared={};P.invuln=0;P.hp=P.maxhp;return 1;})()');await h('(()=>{JB.hold();return 1;})()');await S(700);};
const T=async(n,f)=>{if(K.length&&!K.some(k=>n.includes(k)))return;try{await f(n);}catch(e){ok(n,false,'試験の失敗 '+String(e.message).slice(0,300));}};
const clear=async()=>{await h('JB.last()');return wait(()=>h('G.cleared'),20000);};
const fin=async(who=[h,g])=>{await wait(async()=>(await Promise.all(who.map(f=>f("G.state!=='playing'")))).every(Boolean),40000);await S(2300);return Promise.all(who.map(now));};
const res=(n,q,w,m='')=>{const N=['作る側','参加する側'];q.forEach((a,i)=>ok(`${n}：${N[i]}は${w?'成功':'失敗'}`,a.s===(w?'win':'over')&&a.e.length===1&&a.e[0]===w&&a.clr===w&&(a.res===(w?'作戦成功':'作戦失敗')||a.vr!==''&&!a.res)&&!a.err,`${JSON.stringify(a.e)} ${a.res} ${a.err} ${m}`));};
const TIP=/作戦は成功/;
await T('二人とも自爆（同じ爆発で）',async n=>{await begin();await clear();await S(300);await h('(()=>{P.invuln=0;JB.boom(12);return 1;})()');const w=await wait(async()=>(await now(h)).dn&&(await now(g)).dn,8000);await S(700);const [a,b]=await Promise.all([now(h),now(g)]);
 ok(n+'：二人とも倒れるが、作戦は続く',a.s==='playing'&&b.s==='playing'&&a.dn&&b.dn,`${w} 作る側 ${a.s} ${a.dn} 参加する側 ${b.s} ${b.dn}`);ok(n+'：「成功」の案内',TIP.test(a.tip)&&(OLD||TIP.test(b.tip)),`「${a.tip}」「${b.tip}」 VR「${a.vr}」`);res(n,await fin(),true);});
await T('作る側だけ自爆',async n=>{await begin();await clear();await h('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');await S(900);const [a,b]=await Promise.all([now(h),now(g)]);
 ok(n+'：相方が起こせる',a.dn&&!b.dn&&/救助/.test(a.tip)&&/相方が戦闘不能/.test(b.tip),`「${a.tip}」「${b.tip}」`);res(n,await fin(),true);});
await T('二人とも、べつべつに自爆',async n=>{await begin();await clear();await g('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');const w=await wait(()=>g('P.downed'),8000);await S(500);const b0=await now(g);await h('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');await S(900);const [a,b]=await Promise.all([now(h),now(g)]);
 ok(n+'：参加する側が自分の爆発で倒れる',b0.dn&&/救助/.test(b0.tip),`${w} 「${b0.tip}」`);ok(n+'：二人とも倒れるが、作戦は続く',a.s==='playing'&&b.s==='playing'&&a.dn&&b.dn,`「${a.tip}」「${b.tip}」`);res(n,await fin(),true);});
await T('クリア前に作る側が倒れ、相方が最後の敵を倒してから倒れる',async n=>{await begin();await h('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');await S(900);const a0=await now(h);await clear();await g('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');await wait(()=>g('P.downed'),8000);res(n,await fin(),true,`先に倒れた ${a0.dn} `);});
await T('クリア前に、二人とも自爆',async n=>{await begin();await h('(()=>{P.invuln=0;JB.boom(12);return 1;})()');res(n,await fin(),false);});
await T('次の作戦がふつうに始まる',async n=>{await begin();await clear();await h('(()=>{P.invuln=0;JB.boom(12);return 1;})()');await wait(async()=>(await now(h)).dn&&(await now(g)).dn,8000);res(n+'（1 回目）',await fin(),true);await begin();const [a,b]=await Promise.all([now(h),now(g)]);
 if(!OLD){const w=await both('isWon()||!!G.cleared||!!NET.won');ok(n+'：勝ちの印が残っていない',!w[0]&&!w[1],w.join());}
 ok(n+'：二人とも立っている',a.s==='playing'&&b.s==='playing'&&!a.dn&&!b.dn&&a.hp>0&&b.hp>0&&a.dT<=0&&b.dT<=0&&!a.tip&&!b.tip,`体力 ${a.hp}・${b.hp}　倒れる残り ${a.dT}・${b.dT}`);
 await g('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');await wait(()=>g('P.downed'),8000);await S(400);const c=await now(g);ok(n+'：クリア前に倒れた案内は、これまでどおり',/救助/.test(c.tip),c.tip);await h('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');res(n+'：クリア前に二人とも倒れる',await fin(),false);});
await T('作る側が倒れている間に、相方が作戦室へ戻って抜ける',async n=>{await begin();await clear();await h('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');await S(700);await B.evaluate(()=>__vr.toTitle());const w=await wait(async()=>!(await h('NET.on')),20000);await S(300);const a=await now(h);
 ok(n+'：倒れたまま続く',a.s==='playing'&&a.dn&&TIP.test(a.tip),`抜けた ${w}　「${a.tip}」`);res(n,await fin([h]),true);});
if(!K.length||K.some(k=>'作る側が倒れている間に、相方の画面が閉じる'.includes(k)))await T('作る側が倒れている間に、相方の画面が閉じる',async n=>{if(!first){await B.evaluate(()=>{const e=document.querySelector('#coopWant');if(e&&!e.hidden)e.click();});await A.evaluate(()=>__vr.VRstart(1));const w=await wait(pl,60000);if(/切れ/.test(w))throw new Error('もう一度つなげない');await both('(()=>{JB.e=[];P.invuln=0;P.hp=P.maxhp;return 1;})()');await h('(()=>{save.cleared={};JB.hold();return 1;})()');await S(500);}else await begin();
 await clear();await h('(()=>{P.invuln=0;JB.boom(2.2);return 1;})()');await S(700);await B.goto('about:blank');const w=await wait(async()=>!(await h('NET.on')),20000);await S(300);const a=await now(h);ok(n+'：倒れたまま続く',a.s==='playing'&&a.dn&&!a.on&&TIP.test(a.tip),`抜けた ${w}　「${a.tip}」`);res(n,await fin([h]),true);});
console.log(ng?`NG ${ng} 件`:'全部 OK');

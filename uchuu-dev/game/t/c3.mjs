// 二人プレイの通し：入る・撃つ・救助・全滅・もう一度・作戦室・途中参加・切断・読み直し
const {A,B,S,st}=C;const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));
const wait=async(f,ms=40000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return ((Date.now()-t)/1000).toFixed(1)+'秒';await S(250);}return '時間切れ';};
const ui=id=>A.evaluate(id=>{const U=__vr.UI;U.dirty=true;return new Promise(r=>setTimeout(()=>{const b=U.hits.find(h=>h.s===id);if(b)b.fn();r(!!b);},250));},id);
const pl=async()=>{const a=await st(A),b=await st(B);return a.s==='playing'&&!a.load&&b.s==='playing'&&b.on&&a.on&&!!a.rp&&!!b.rp;};
L('札',await ui('tab_c'));L('作る',await ui('部屋を作る'));L('部屋',await wait(()=>A.evaluate(()=>!!__vr.NET.room&&__vr.NET.role==='host')));const code=await A.evaluate(()=>__vr.NET.code);
await B.tap('#coBtn');await S(500);L('スマホの二人プレイ',await B.evaluate(()=>[!document.querySelector('#coop').hidden,document.activeElement.id].join()));
await B.evaluate(c=>{document.querySelector('#coopCode').value=c;},code);await B.tap('#coopJoin');L('参加',await wait(async()=>(await st(B)).mate&&(await st(A)).mate));
await ui('作戦を選ぶ');await S(300);L('出撃を押す',await ui('二人で出撃')||await ui('出撃'));L('二人とも作戦中',await wait(pl,120000));L('  ',await st(A));L('  ',await st(B));
// スマホ側が撃って倒す
await B.evaluate(()=>{window.AIM=setInterval(()=>{const v=__vr,P=v.P,e=v.enemies.filter(e=>!e.dead&&!e.hidden).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];if(!e||v.G.state!=='playing')return;const dx=e.pos.x-v.camera.position.x,dz=e.pos.z-v.camera.position.z,dy=e.pos.y+1-v.camera.position.y;P.yaw=Math.atan2(dx,dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));v.input.fire=true;},60);});
await A.evaluate(()=>{const v=__vr;v.G.pending=[];for(const e of v.enemies)if(!e.dead)v.hurtEnemy(e,1e6,{x:0,y:0,z:1,normalize(){return this;},lengthSq:()=>1},1);});await S(500);
const k0=await A.evaluate(()=>{const v=__vr;for(let i=0;i<8;i++)v.spawnEnemy('ant',v.RP_().pos.x+(i-4)*3,v.RP_().pos.z+22);v.P.invuln=1e9;return v.G.kills;});await B.evaluate(()=>{__vr.P.invuln=1e9;});
L('スマホの射撃で倒す',await wait(async()=>(await A.evaluate(()=>__vr.G.kills))>=k0+6,30000));L('  撃破',[k0,(await st(A)).kills,(await st(B)).kills].join());await B.evaluate(()=>{clearInterval(AIM);__vr.input.fire=false;__vr.P.invuln=0;});
// ホストが倒れる → スマホが助ける
await A.evaluate(()=>{const v=__vr;v.G.pending=[{type:'ant',n:1,t:9999}];for(const e of v.enemies)if(!e.dead)v.hurtEnemy(e,1e6,{x:0,y:0,z:1,normalize(){return this;},lengthSq:()=>1},1);v.P.invuln=0;v.hurtPlayer(99999);});await S(600);
L('Quest 戦闘不能',await A.evaluate(()=>[__vr.P.downed,__vr.G.state].join()));L('スマホから見て',await B.evaluate(()=>[__vr.RP_().down,document.querySelector('#reviveTip').textContent].join()));
await B.evaluate(()=>{const v=__vr,r=v.RP_();v.P.pos.set(r.pos.x+1,r.pos.y,r.pos.z);});L('救助',await wait(()=>A.evaluate(()=>!__vr.P.downed&&__vr.P.hp>0),15000));
// スマホが倒れる → ホストが助ける
await B.evaluate(()=>{__vr.P.invuln=0;__vr.hurtPlayer(99999);});await S(600);L('スマホ 戦闘不能',await B.evaluate(()=>[__vr.P.downed,__vr.G.state].join())+' / Quest の案内 '+await A.evaluate(()=>__vr.VRmsg_()));
await A.evaluate(()=>{const v=__vr,r=v.RP_();v.P.pos.set(r.pos.x+1,r.pos.y,r.pos.z);});L('救助',await wait(()=>B.evaluate(()=>!__vr.P.downed&&__vr.P.hp>0),15000));
// 二人とも倒れる → 失敗 → もう一度
await S(3500);await A.evaluate(()=>{__vr.P.pos.x+=30;__vr.P.invuln=0;__vr.hurtPlayer(99999);});await B.evaluate(()=>{__vr.P.invuln=0;__vr.hurtPlayer(99999);});L('全滅',await wait(async()=>(await st(A)).s==='over'&&(await st(B)).s==='over',15000));
L('Quest の結果',await wait(()=>A.evaluate(()=>__vr.UI.view==='result'),15000));L('もう一度',await ui('もう一度'));L('二人とも作戦中',await wait(pl,120000));
// 作戦室へ
await A.evaluate(()=>__vr.lobby_());L('スマホも戻る',await wait(async()=>(await st(B)).s==='title',10000));L('  ',await B.evaluate(()=>__vr.NET.msg+' / '+[...document.querySelectorAll('#coopActs button')].filter(b=>!b.hidden).map(b=>b.textContent).join()));
// もう一度出撃 → スマホが抜ける → 建物を壊す → 途中から参加
await ui('tab_m');await ui('二人で出撃');L('出撃2',await wait(pl,120000));await B.evaluate(()=>__vr.toTitle());L('抜けた',await wait(()=>A.evaluate(()=>!__vr.NET.on&&!__vr.RP_()&&__vr.G.state==='playing'),8000));
await A.evaluate(()=>{const v=__vr;v.P.invuln=1e9;let n=0;v.buildings.forEach((b,i)=>{if(b.state===0&&b.lod&&n<3){n++;v.damageBuilding(b,1e9);}});});await S(3500);
L('  スマホの表示',await B.evaluate(()=>__vr.NET.msg+' / '+[...document.querySelectorAll('#coopActs button')].filter(b=>!b.hidden).map(b=>b.textContent).join()));await B.tap('#coopWant');L('途中から参加',await wait(pl,60000));
await S(1500);const br=p=>p.evaluate(()=>__vr.buildings.map((b,i)=>b.state?i:-1).filter(i=>i>=0).join());L('  壊れた建物',await br(A)+' / '+await br(B));L('  ',await st(A));L('  ',await st(B));
// 切断 → 自動でつなぎ直す
await B.evaluate(()=>{for(const c of window.PCS||[])try{c.close();}catch(e){}});await S(1500);L('切断',await B.evaluate(()=>__vr.NET.room.connected()+'')+' '+await A.evaluate(()=>__vr.NET.room.connected()+''));L('つなぎ直し',await wait(async()=>await B.evaluate(()=>__vr.NET.room.connected())&&await A.evaluate(()=>__vr.NET.room.connected())&&await pl(),40000));
await A.evaluate(()=>{__vr.G.kills=0;});const sp=await A.evaluate(()=>{const v=__vr;return v.P.pos.x=v.P.pos.x+5;});L('  位置が伝わる',await wait(()=>B.evaluate(x=>Math.abs(__vr.RP_().pos.x-x)<2,sp),8000));

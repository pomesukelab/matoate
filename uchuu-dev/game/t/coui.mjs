// 二人プレイの画面（スマホ）を、場面ごとに撮る。HOST=ph DRAW=none node coop.mjs ./coui.mjs（BW・BH で画面の大きさ）。絵は co_*.png
const {A,B,S,st,shot}=C,P=process.env.TAG||'';const wait=async(f,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await S(200);}return false;};
await A.tap('#coBtn');await S(500);await shot(A,`co_${P}1_ひらく`);await A.tap('#coopHost');await wait(()=>A.evaluate(()=>!!__vr.NET.room));await S(400);await shot(A,`co_${P}2_番号`);const code=await A.evaluate(()=>__vr.NET.code);
await B.tap('#coBtn');await S(300);await B.evaluate(c=>{document.querySelector('#coopCode').value=c;},code);await B.tap('#coopJoin');await wait(async()=>(await st(B)).mate&&(await st(A)).mate);await S(500);await shot(A,`co_${P}3_相方がきた`);await shot(B,`co_${P}4_参加した側`);
console.log(await A.evaluate(()=>document.querySelector('#goBtn').textContent),'／',await B.evaluate(()=>document.querySelector('#goBtn').textContent+' '+document.querySelector('#goBtn').disabled));
await A.evaluate(()=>document.querySelector('#coop .pclose').click());await S(300);await shot(A,`co_${P}5_作戦を選ぶ`);
await B.tap('#coopLeave');await S(600);console.log('出たあと',await B.evaluate(()=>document.querySelector('#goBtn').textContent+' '+document.querySelector('#goBtn').disabled));

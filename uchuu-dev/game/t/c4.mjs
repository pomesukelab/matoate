// 絵：作戦室の「二人」の札、スマホの入口
const {A,B,S,st,shot}=C;const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));
const ui=id=>A.evaluate(id=>{const U=__vr.UI;U.dirty=true;return new Promise(r=>setTimeout(()=>{const b=U.hits.find(h=>h.s===id);if(b)b.fn();r(!!b);},400));},id);
const panel=async n=>{await S(500);const d=await A.evaluate(()=>__vr.UI.panel.c.toDataURL('image/png'));(await import('fs')).writeFileSync('/home/claude/uvr2/t/'+n+'.png',Buffer.from(d.split(',')[1],'base64'));};
await ui('tab_c');await panel('p_c1');await shot(B,'ph_hero');await ui('部屋を作る');for(let i=0;i<20;i++){await S(300);if(await A.evaluate(()=>!!__vr.NET.room))break;}await panel('p_c2');
await B.tap('#coBtn');await S(700);await shot(B,'ph_coop');const code=await A.evaluate(()=>__vr.NET.code);await B.evaluate(c=>{document.querySelector('#coopCode').value=c;document.querySelector('#coopNick').value='ポメ';document.querySelector('#coopNick').dispatchEvent(new Event('input'));},code);await B.tap('#coopJoin');for(let i=0;i<30;i++){await S(300);if((await st(B)).mate)break;}await S(500);await shot(B,'ph_joined');await A.evaluate(()=>{__vr.UI.dirty=true;});await panel('p_c3');await ui('tab_m');await panel('p_m');
await B.setViewportSize({width:390,height:844});await S(800);await shot(B,'ph_coop_p');

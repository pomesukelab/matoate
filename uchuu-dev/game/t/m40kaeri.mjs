// 作戦のあと、題字の画面にもどったとき、壁と灯りと旗が残らないか（1人）
const {p,S}=X,O=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
for(let i=0;i<60&&!(await O('!!(KB.up&&G.state==="playing")'));i++)await S(500);
console.log('作戦中',await O('JSON.stringify([KB.up,M39B.up,M40B.up,DEN.up,KB.b.length,VEH.list.map(u=>[u.kind,u.pos.x.toFixed(0),u.pos.z.toFixed(0)].join()).join(" ")])'));
await p.evaluate(()=>__vr.toTitle());await S(1500);
const a=JSON.parse(await O('JSON.stringify([KB.up,M39B.up,M40B.up,DEN.up,FU.fNz.value.x,buildings.filter(b=>b.kb).length,NPCCMD.hold,document.querySelector("#bSing").textContent,Array.from(PWU.value).every(v=>v===4095)])'));
console.log('題字',JSON.stringify(a));console.log(!a[0]&&!a[1]&&!a[2]&&!a[3]&&a[4]<-9e5&&!a[5]&&!a[6]&&a[7]==='歌'&&a[8]?'全部 OK':'× NG');

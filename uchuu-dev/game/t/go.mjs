// 部屋を作って、すぐ 2 人で出撃する（共通）
const {A,B,S,st}=C;
export const wait=async(f,ms=40000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return ((Date.now()-t)/1000).toFixed(1)+'秒';await S(250);}return '時間切れ';};
export const pl=async()=>{const a=await st(A),b=await st(B);return a.s==='playing'&&!a.load&&b.s==='playing'&&b.on&&a.on&&!!a.rp&&!!b.rp;};
export async function go(ml){await A.evaluate(()=>{__vr.hostRoom();});await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);await B.evaluate(c=>{__vr.NET.nick='ポメ';__vr.joinRoom(c);},code);await wait(async()=>(await st(B)).mate&&(await st(A)).mate);await A.evaluate(m=>__vr.VRstart(m),ml);console.log('出撃',await wait(pl,200000));}
export const calm=()=>A.evaluate(()=>{const v=__vr;v.G.pending=[{type:'ant',n:1,t:99999}];for(const e of v.enemies)if(!e.dead)v.hurtEnemy(e,1e6,{x:0,y:0,z:1,normalize(){return this;},lengthSq:()=>1},1);v.G.bannerT=0;});

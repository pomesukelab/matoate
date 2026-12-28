// セーブの画面を撮る。K=ph|pc、V=横x縦、DRAW=1 で後ろの絵も、DPR=2 で細かく
import {open} from './svlib.mjs';
const [w,h]=(process.env.V||'844x390').split('x').map(Number),K=process.env.K||'ph',N=process.env.N||('u'+w),only=(process.env.S||'pause,saved,title,brief,over').split(',');
const T=await open(K,{art:true,fonts:true,ctx:{viewport:{width:w,height:h},...(process.env.DPR?{deviceScaleFactor:+process.env.DPR}:{})},nodraw:process.env.DRAW!=='1'}),{X,S,ev}=T,shot=async n=>{if(only.includes(n)){await S(500);await T.shot(`sv_${N}_${n}`);}};
await T.boot();if(only.includes('title0')){await S(1500);await shot('title0');}
await ev(()=>{__vr.save_().cleared['1:0']=true;__vr.save_().cleared['1:1']=true;__vr.save_().cleared['2:1']=true;__vr.startGame(2);});await T.until('G.time>1.5',90000);
await X("startWave(1),G.kills=37,armorGet(true),P.invuln=1e9,1");await S(2500);await X('pause(),1');await shot('pause');await ev(()=>document.getElementById('saveBtn').click());await shot('saved');
await ev(()=>document.getElementById('quitBtn').click());await S(1200);await shot('brief');await ev(()=>document.getElementById('backHero').click());await S(1500);await shot('title');
if(only.includes('over')){await ev(()=>document.getElementById('contBtn').click());await T.until('G.state==="playing"&&G.time>SV.t0+1',60000);await X('endGame(false),1');await S(2600);await shot('over');console.log('負けたあとの保存',await X('svList()'));}
console.log('はみ出し',await ev(()=>[...document.querySelectorAll('.hact button,.gobar button,#pause .btns button,#result .btns button')].filter(b=>!b.hidden&&b.offsetWidth).map(b=>[b.id,b.offsetWidth+'x'+b.offsetHeight,b.scrollWidth>b.offsetWidth?'はみ出し':''].join(' '))),'エラー',[...new Set(T.errs)].slice(0,4));await T.close();

const {p,ev,S}=X;for(let i=0;i<60;i++){if(await ev(()=>__vr.VTanks_.size)===4)break;await S(1000);}await S(1500);
console.log(await ev(()=>new Promise(r=>{let n=0,a=__vr.PH_.nu;const f=()=>{if(++n<60)requestAnimationFrame(f);else r('60 コマの間の全体の計算 '+(__vr.PH_.nu-a)+' 回');};requestAnimationFrame(f);})));

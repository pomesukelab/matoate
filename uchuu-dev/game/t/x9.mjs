const {p,ev,S,shot,view}=X;for(let i=0;i<60;i++){if(await ev(()=>__vr.VTanks_.size)>0)break;await S(1000);}await ev(()=>{__vr.P.invuln=1e9;});
for(let k=0;k<4;k++){await ev(k=>{const v=__vr,P=v.P.pos,a=k*1.7;for(let i=0;i<3;i++)v.explode_(new v.THREE_.Vector3(P.x+Math.sin(a+i)*(14+i*8),1.5,P.z+Math.cos(a+i)*(14+i*8)),12,4000,'me');},k);await S(950);}
await S(600);await view(.8,-.05);await S(300);await shot(process.env.OUT||'x_w0');await S(3000);await shot((process.env.OUT||'x_w0')+'b');

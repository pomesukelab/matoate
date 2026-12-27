import {l,clk,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
const M=+(process.env.M||0);
await ev(m=>{window.__m=m;},M);
await ev(m=>{__vr.startGame;},0);
await l('lobby');console.log(errs.splice(0));
await ev(m=>{vrStartT=performance.now();},0).catch(()=>{});

// 場面の木の内訳：毎コマ行列を計算し直している物の数
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,p,errs}=X;
await clk(process.env.DIFF||'EASY');await clk(process.env.MIS||'mis1');await clk('出撃');await waitPlay();await S(1500);
console.log(await ev(()=>{const v=__vr;let sc=v.worldGroup;while(sc.parent)sc=sc.parent;const out=[];
 const cnt=o=>{let n=0,a=0,vis=0;const w=(x,on)=>{n++;if(x.matrixAutoUpdate)a++;const u=on&&x.visible;if(u)vis++;x.children.forEach(c=>w(c,u));};w(o,true);return [n,a,vis];};
 out.push('全体 '+cnt(sc).join('/'));for(const c of sc.children){const k=cnt(c);if(k[0]>12)out.push((c.name||c.type)+' vis'+c.visible+' '+k.join('/'));}
 out.push('--世界');const m=new Map();for(const c of v.worldGroup.children){const k=cnt(c),nm=c.type+(c.isInstancedMesh?'I':'')+' '+(c.userData.kind||c.name||'')+' vis'+c.visible+' auto'+c.matrixAutoUpdate;const e=m.get(nm)||[0,0,0,0];e[0]++;e[1]+=k[0];e[2]+=k[1];e[3]+=k[2];m.set(nm,e);}
 for(const [k,e] of [...m].sort((a,b)=>b[1][1]-a[1][1]).slice(0,20))out.push(k+' '+e.join('/'));return out.join('\n');}));

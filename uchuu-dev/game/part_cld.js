// ================= 雲の影 =================
// 晴れとくもりの日は、雲の影が街と山の上をゆっくり流れる。影の形は絵ではなく、波を重ねた式（patch_cld.py の cldS）で、日の光の当たり方だけが変わる。
// 見た目だけの物なので、二人プレイで合わせない。始めにいる所は、日なたから始める
const CLDK={clear:[.62,.6],cloudy:[.3,.62]}; // 影になりはじめる値（小さいほど影が多い）、影の濃さ
let CLDT='';
const cldW=x=>{x=Math.abs((x-Math.floor(x))*2-1);return x*x*(6-4*x)-1;};
function cldAt(x,z){const k=.0054,a=x*k+GCA.z,b=z*k+GCA.w;return cldW(a+.22*cldW(b*.73))+cldW(b*1.07+.22*cldW(a*.61+.27));}
function cldFrame(dt){const k=MAPTYPE==='underground'?null:CLDK[WX];if(!k){GCB.y=0;CLDT='';return;}
  const y=Math.max(45,SUN_OFF.y);GCA.x=SUN_OFF.x/y;GCA.y=SUN_OFF.z/y;GCB.x=k[0];GCB.y=k[1];
  if(CLDT!==MAPTYPE+WX+SV.run){CLDT=MAPTYPE+WX+SV.run;const p=camera.position;for(let i=0;i<40;i++){GCA.z=i*.37;GCA.w=i*.17;if(cldAt(p.x,p.z)<k[0]-.5)break;}}
  GCA.z-=dt*.024;GCA.w-=dt*.0095;}

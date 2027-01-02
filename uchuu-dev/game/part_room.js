// ================= 窓の奥の部屋（スマホと PC） =================
// 前は、部屋の絵を 1 枚ずらして見せるだけで、夜は窓が真っ白な板に見えた。部屋を箱と考えて、奥の壁・横の壁・天井の明かり・床を、見る向きから求める（VR の part_win.js と同じ考え方の、軽い形）。
// 絵は VR の rooms.jpg を半分に縮めた物（横 4 × たて 4。上の 2 段が事務所、下の 2 段が住まい）。46m より遠い窓は、部屋の平均の明るさだけにする
const WNR={value:(()=>{const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle='#8c8a86';x.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.flipY=false;t.encoding=THREE.LinearEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;return t;})()};
function wrLoad(){if(WNR.ld||QUEST||VR.on)return;WNR.ld=true;fetch('fp/x/rooms_s.jpg').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(i=>{const t=WNR.value;t.dispose();t.image=i;t.needsUpdate=true;txFree(t,1);}).catch(()=>{});}
const WNRS=`
vec3 wLc=vec3(0.);float wOn=0.;vec2 wKr=vec2(0.);
// 明かりの色と、付いているか。a 窓（階）ごとの番号、g 部屋の番号
void wnLamp(bool of,vec2 a,float g,float nt){vec2 k=wKr=a+vec2(g*.37,g*.11);float r=rbH(k*4.7+.9),q=of?rbH(a*5.3+.17):rbH(k*8.3+.5);wOn=step(r,nt<.02?.10:mix(.2,.44,nt));
 wLc=of?(q<.5?vec3(1.16,1.10,.96):q<.78?vec3(.90,1.05,1.16):vec3(1.32,1.02,.70)):(q<.60?vec3(1.55,.98,.50):q<.85?vec3(1.34,1.16,.88):vec3(.88,1.04,1.18));
 wLc*=(.45+.8*rbH(k*6.1+.2))*mix(1.,.36,smoothstep(.5,1.,nt));}
// X 部屋の左下（窓の下）からの場所（m）、S 窓 1 ますの大きさ（m）、d 見る向き（横、縦、奥）、px 1 画素の大きさ、ds 目からの距離
vec3 wnRoom(vec2 X,vec2 S,float ty,vec3 d,float px,float ds,float day){bool of=ty>.5;float r2=rbH(wKr*8.3+.5),w1=rbH(wKr*2.9+.3);vec3 lo,hi;
 if(of){lo=vec3(0.,ty<1.5?-1.:0.,-1.);hi=vec3(S.x*4.,S.y+(ty<1.5?.45:-.60),4.6+3.*w1);}else{lo=vec3(-.4-.9*w1,S.y>1.85?0.:-.9,-1.);hi=vec3(max(S.x*2.+.6,3.6)-.9*w1,S.y+.42,2.7+2.*r2);}
 vec3 o=vec3(X,0.),D=mix(vec3(-1.),vec3(1.),step(0.,d))*max(abs(d),vec3(1e-4)),tt=(mix(lo,hi,step(0.,d))-o)/D;float t=min(min(tt.x,tt.y),tt.z),lp=0.;vec3 p=o+D*t,c;
 if(tt.z<=tt.x&&tt.z<=tt.y){vec2 u=(p.xy-lo.xy)/(hi.xy-lo.xy);float n=(of?0.:8.)+floor(r2*7.99);vec2 a=vec2(mod(n,4.),floor(n*.25));c=texture2DLodEXT(ia,(a+vec2(clamp(u.x,.012,.988),clamp(1.-u.y,.02,.98)))*.25,clamp(log2(px*(1.+t/ds)*50.)-.2,0.,5.)).rgb;c*=c;}
 else if(tt.y<tt.x){float f=px*1.6;if(d.y>0.){if(of){vec2 q=abs(vec2(fract(p.x/2.4),fract(p.z/1.9+.2))-.5)*vec2(2.4,1.9);lp=clamp((.60-q.x)/f+.5,0.,1.)*clamp((.14-q.y)/f+.5,0.,1.);c=vec3(.62);}else{lp=clamp((.24-length(vec2(p.x-(lo.x+hi.x)*.5,p.z-hi.z*.5)))/f+.5,0.,1.);c=vec3(.66,.65,.62);}}
  else c=of?vec3(.17,.18,.19):mix(vec3(.30,.19,.11),vec3(.36,.28,.19),w1);}
 else c=of?mix(vec3(.54,.54,.51),vec3(.45,.48,.50),r2):mix(vec3(.56,.50,.41),vec3(.52,.52,.50),r2);
 float e=min(min(p.y-lo.y,hi.y-p.y),min(min(p.x-lo.x,hi.x-p.x),hi.z-p.z+.3));c*=.70+.30*smoothstep(0.,.6,e);
 return c*(day*(.030+.20/(1.+.42*p.z+.22*p.z*p.z))+.004)+(c*.75*(1.25-.09*p.z)+lp*2.6)*wLc*wOn;}
`;

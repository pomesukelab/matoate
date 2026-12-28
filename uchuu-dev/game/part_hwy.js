// ================= 高架道路の柱と裏側 =================
// 前は、もようのない灰色の箱（根元がすぼまった柱、色だけのけた）だった。T の形の橋脚、番号と「貼紙禁止」の札、黄と黒のしま、雨どい、支え、
// けた（補強の板、ボルト、塗装の記録）、床の裏、道の外側の面を、1 枚の絵（fp/x/hwy.webp。作り方は asset/town/hwy.py）で描く。
// 当たり判定（見えない箱）は patch_hwy.py で前のまま残す。乱数は使わない。最初の街は、この部品より先に作られるので、ここには const や let を置かない
function hwMat(){return hwMat.m||(hwMat.m=(()=>{const m=new THREE.MeshStandardMaterial({map:ptImg('fp/x/hwy.webp','#918d85'),roughness:.86,metalness:0,envMapIntensity:.5});m.userData.vrPlain=false;return m;})());}
function hwBuild(xa,xb,H,z0,z1,PZ,GA){const cx=(xa+xb)/2,w=xb-xa,W0=H-2.45,GB=H-2.3,SB=H-.8,Z=[],cell=z=>{const k=Math.floor((z-z0)/64);return Z[k]||(Z[k]=[[],[],[],[]]);};let S=null;
  const uv=(x0,y0,x1,y1)=>[(x0+1.5)/1024,(y0+1.5)/1024,(x1-1.5)/1024,(y1-1.5)/1024];
  // 四角：a 左上 b 左下 c 右下 d 右上（表から見て）。絵の範囲は [左,上,右,下]
  const q=(a,b,c,d,n,t)=>{const o=S[0].length/3;S[0].push(...a,...b,...c,...d);for(let i=0;i<4;i++)S[1].push(n[0],n[1],n[2]);S[2].push(t[0],t[1],t[0],t[3],t[2],t[3],t[2],t[1]);S[3].push(o,o+1,o+2,o,o+2,o+3);};
  const wall=(x,z,nx,nz,hw,y0,y1,t)=>{const rx=nz*hw,rz=-nx*hw;q([x-rx,y1,z-rz],[x-rx,y0,z-rz],[x+rx,y0,z+rz],[x+rx,y1,z+rz],[nx,0,nz],t);}; // 立った面。(x,z) は面の真ん中
  const down=(x0,x1,za,zb,y,t)=>q([x0,y,za],[x1,y,za],[x1,y,zb],[x0,y,zb],[0,-1,0],t);                                 // 下を向いた面。絵の横が z、縦が x
  const mesh=cast=>{for(const c of Z){if(!c||!c[0].length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(c[0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute(c[1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute(c[2],2));g.setIndex(c[3]);worldGroup.add(shade(new THREE.Mesh(g,hwMat()),cast,true));}Z.length=0;};
  // ---- 橋脚
  const F=uv(0,0,384,666),B=uv(384,0,691,666),C=uv(384,0,412,666),CP=uv(691,320,1024,400),PIPE=uv(871,544,911,664),GUM=uv(920,548,956,660),SOIL=uv(691,400,1024,440),KERB=uv(691,442,1024,466);
  PZ.forEach((z,i)=>{S=cell(z);const a=1.5,b=1.2,c=.16,h=W0-1.9,k=Math.SQRT1_2;
    for(const s of [-1,1]){wall(cx,z+s*b,0,s,a-c,0,h,F);wall(cx+s*a,z,s,0,b-c,0,h,B);for(const e of [-1,1])wall(cx+s*(a-c/2),z+e*(b-c/2),s*k,e*k,c*k,0,h,C);
      // 根元の縁石
      wall(cx,z+s*1.6,0,s,1.6,0,.2,KERB);wall(cx+s*1.6,z,s,0,1.6,0,.2,KERB);const n=s*1.6,m=s*b;q([cx-s*1.6,.2,z+m],[cx-s*1.6,.2,z+n],[cx+s*1.6,.2,z+n],[cx+s*1.6,.2,z+m],[0,1,0],SOIL);q([cx+s*a,.2,z-s*b],[cx+n,.2,z-s*b],[cx+n,.2,z+s*b],[cx+s*a,.2,z+s*b],[0,1,0],uv(691,400,1024,412));
      // 梁：真ん中が厚く、はしへ薄くなる
      const zf=z+s*1.3,X=[0,1.9,7.3],Y=[W0-2,W0-2,W0-.75],P=x=>691+x/7.3*333,Q=y=>200+(W0-y)/2*120;
      for(const e of [-1,1]){for(let j=0;j<2;j++){const l=e*s>0?[X[j],Y[j],X[j+1],Y[j+1]]:[X[j+1],Y[j+1],X[j],Y[j]],o=S[0].length/3;   // 表から見て左から右へ
          for(const [x,y] of [[l[0],W0],[l[0],l[1]],[l[2],l[3]],[l[2],W0]]){S[0].push(cx+e*x,y,zf);S[1].push(0,0,s);S[2].push((P(x)+(x?-1.5:1.5))/1024,(Q(y)+(y===W0?1.5:-1.5))/1024);}S[3].push(o,o+1,o+2,o,o+2,o+3);}
      }
      wall(cx+s*7.3,z,s,0,1.3,W0-.75,W0,uv(691,320,824,360));
      const nx=1.25/Math.hypot(5.4,1.25),ny=-5.4/Math.hypot(5.4,1.25);{const A=[cx+s*1.9,W0-2,z-s*1.3],D=[cx+s*1.9,W0-2,z+s*1.3],E=[cx+s*7.3,W0-.75,z+s*1.3],G=[cx+s*7.3,W0-.75,z-s*1.3];q(A,G,E,D,[s*nx,ny,0],[CP[0],CP[1],CP[2],CP[3]]);}
      // 札：番号（柱の正面）、高さの制限（車が向かってくる側の、梁の正面）
      {const pn=i%10,u0=691+pn%5*66+1,v0=466+(pn/5|0)*36;wall(cx-s*(a-.68),z+s*(b+.02),0,s,.31,2.2,2.52,uv(u0-1,v0-1,u0+67,v0+35));}
      wall(cx-s*4.9,z+s*1.32,0,s,.40,W0-1.02,W0-.22,uv(752,543,862,653));}
    q([cx-1.9,W0-2,z-1.3],[cx+1.9,W0-2,z-1.3],[cx+1.9,W0-2,z+1.3],[cx-1.9,W0-2,z+1.3],[0,-1,0],CP);
    for(const g of [-.32,0,.32])for(const s of [-1,1]){wall(cx+g*w,z+s*.5,0,s,.5,W0,GB,GUM);wall(cx+g*w+s*.5,z,s,0,.5,W0,GB,GUM);}
    // 雨どい
    {const px=cx+1.22,pz=z+1.41,R=.08,N=6;for(let j=0;j<3;j++){const y0=.12+j*(SB-.12)/3,y1=.12+(j+1)*(SB-.12)/3;for(let e=0;e<N;e++){const p=e/N*6.2832,p1=(e+1)/N*6.2832,o=S[0].length/3;for(const [t,y] of [[p1,y1],[p1,y0],[p,y0],[p,y1]]){S[0].push(px+Math.cos(t)*R,y,pz+Math.sin(t)*R);S[1].push(Math.cos(t),0,Math.sin(t));S[2].push(PIPE[0]+(PIPE[2]-PIPE[0])*Math.abs(((t/6.2832+.25)%1)*2-1),y===y1?PIPE[1]:PIPE[3]);}S[3].push(o,o+1,o+2,o,o+2,o+3);}}}
  });mesh(true);
  // ---- けた、横のつなぎ、床の裏、外側の面。8m ごと
  const GS=[-.32,0,.32].map(g=>cx+g*w),TG=uv(0,666,1024,810),TB=uv(0,810,1024,874),TX=uv(98,672,432,806),TU=(d)=>uv(691,0,1024,Math.min(200,d/4*200)),n=Math.max(1,Math.round((z1-z0)/8)),st=(z1-z0)/n;
  const side=(x,nx,za,zb,y0,y1,t)=>wall(x,(za+zb)/2,nx,0,(zb-za)/2,y0,y1,t);
  for(let i=0;i<n;i++){const a=z0+i*st,b=a+st;S=cell((a+b)/2);
    for(const x of GS){side(x-.65,-1,a,b,GB,SB,TG);side(x+.65,1,a,b,GB,SB,TG);down(x,x+.65,a,b,GB,TB);const o=S[0].length/3;/* 反対の半分は、絵を裏返す */S[0].push(x-.65,GB,a,x,GB,a,x,GB,b,x-.65,GB,b);for(let e=0;e<4;e++)S[1].push(0,-1,0);S[2].push(TB[0],TB[3],TB[0],TB[1],TB[2],TB[1],TB[2],TB[3]);S[3].push(o,o+1,o+2,o,o+2,o+3);}
    const zc=a+4*st/8;for(let j=0;j<2;j++){const x0=GS[j]+.65,x1=GS[j+1]-.65;for(const s of [-1,1])wall((x0+x1)/2,zc+s*.02,0,s,(x1-x0)/2,H-1.95,H-1.05,TX);}
    const E=[xa,GS[0]-.65,GS[0]+.65,GS[1]-.65,GS[1]+.65,GS[2]-.65,GS[2]+.65,xb];for(let j=0;j<8;j+=2)down(E[j],E[j+1],a,b,SB-.1,TU(E[j+1]-E[j]));
    const FY=y=>874+(H+1.05-y)/1.85*150,fas=(x,nx,za,zb,y1)=>{if(zb-za<.05)return;const u0=(za-a)/st*1024,u1=(zb-a)/st*1024;side(x,nx,za,zb,SB,y1,nx>0?uv(1024-u1,FY(y1),1024-u0,1024):uv(u0,FY(y1),u1,1024));};
    fas(xb+.03,1,a,b,H+1.05);let p=a;for(const [g0,g1] of GA){const s=Math.max(a,g0),e=Math.min(b,g1);if(e<=s)continue;fas(xa-.03,-1,p,s,H);fas(xa-.03,-1,s,e,H+1.05);p=e;}fas(xa-.03,-1,p,b,H);}
  mesh(false);}

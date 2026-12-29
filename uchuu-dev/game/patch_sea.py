# 海と川の波（part_sea.js）
r("let waterMats=[],WATERN;","let waterMats=[],WATERN,seaFn=null;")
r("const wm=new THREE.Mesh(wg,waterMat());wm.position.set(B+1800,-1.7,0);","const wm=new THREE.Mesh(wg,waterMat());if(seaFn)seaFn(wm.material,B+1.2);wm.position.set(B+1800,-1.7,0);")
# 川：流れの向きにそろった波にする
r("sh.fragmentShader='uniform vec4 nTm;varying vec3 vWr;\\n#ifndef VRLIT","seaTex();sh.uniforms.sWv=SEAU.w;sh.fragmentShader='uniform vec4 nTm;varying vec3 vWr;\\n'+SEAN+'#ifndef VRLIT")
r(".replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>'+NXRV)",".replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>'+NXRV).replace('#include <normal_fragment_maps>',` {float c=.447*cos(vWr.z/85.)+.452*cos(vWr.z/31.+1.);vec2 F=normalize(vec2(c,1.));vec2 p=vec2(vWr.x-(75.+38.*sin(vWr.z/85.)+14.*sin(vWr.z/31.+1.)),vWr.z);vec3 w=seaW(p*1.7,vec2(0.,1.5),nTm.x);float D=length(cameraPosition-vWr);normal=normalize((viewMatrix*vec4(-w.x*.75,1.,-w.y*.75,0.)).xyz);roughnessFactor=mix(.07,.26,smoothstep(8.,220.,D));}`)")
# 港の海の上には、弾の跡とこげ跡を残さない（水面より 1.7m 高い所に浮いて見えていた）
r("function bulletHole(hit,hp,big){","function bulletHole(hit,hp,big){if(hit.kind==='ground'&&seaAt(hp.x))return;")
r("function splat(x,y,z,size,c,life){","function splat(x,y,z,size,c,life){if(seaAt(x))return;")

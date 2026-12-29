# 窓に映る向かいの街（part_refl.js）。スマホと PC の、近くの窓とショーウィンドーだけ。ガラス 1 枚ごとに、向きをほんの少し変える。
# 日かげの道や壁が映っても、真っ黒にはしない（前のぼけた映りの 0.42 倍より暗くしない）
r("cldFrame(dt);\n","cldFrame(dt);rfTick();\n")
r("    sh.uniforms.ia=WNR;sh.uniforms.rNight=WU.night;","    sh.uniforms.ia=WNR;sh.uniforms.rfT=RFL.t;sh.uniforms.rfK=RFL.k;sh.uniforms.rNight=WU.night;")
r("+NOISE+WNS+WNRS+sh.fragmentShader\n","""+NOISE+WNS+WNRS+sh.fragmentShader
      .replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\\n#if defined(USE_FOG)&&!defined(VRLIT)'+RFLS+'#endif\\n')
      .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
#if defined(USE_FOG)&&!defined(VRLIT)&&NUM_DIR_LIGHTS>0
 if(rfK.x>0.&&frameM<.99&&wShut<.5){vec3 rN=normalize(vWN),rE=vWP2-cameraPosition;float rD=length(rE);
  if(abs(rN.y)<.3&&rD<88.){vec2 ti=ax*7.+gc*vec2(3.1,5.7)+vec2(step(.5,gf.x)*(vAux.z<.5?1.:0.),0.);rN=normalize(rN+vec3(rN.z,0.,-rN.x)*((rbH(ti)-.5)*.030)+vec3(0.,(rbH(ti+4.3)-.5)*.018,0.));
   vec4 rc=rfCity(vWP2,rN,rE/rD,wPx,rD,directionalLights[0].color,(irradiance+iblIrradiance)*RECIPROCAL_PI);radiance=mix(radiance,max(rc.rgb,radiance*.42),rc.a*smoothstep(88.,62.,rD));}}
#endif`)
""")

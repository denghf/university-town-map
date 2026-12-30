// One beam shape for the hero car on both campuses and the island roads.
export const carUniforms = ` uniform vec4 headVector;
 uniform vec3 headlights;
 uniform float headReach[25];
`
export const carBeam = ` if(headlights.x>.001){
  vec2 relative=site-headVector.xy;
  float fwd=dot(relative,headVector.zw);
  float across=dot(relative,headVector.wz*vec2(-1.,1.));
  float side=abs(across);
  if(fwd>1.68&&fwd<45.&&side<16.){
   float advance=fwd-1.68;
   float u=abs(side-.64);
   float v=height-headlights.y-.56-headlights.z*advance;
   float throwWidth=.73+.286*advance;
   float cone=1.-smoothstep(throwWidth*.51,throwWidth,u);
   float cutoff=1.-smoothstep(.05+advance*.018,.25+advance*.057,v);
   float below=smoothstep(-1.0-advance*.3,-.24-advance*.062,v);
   float beam=cone*cutoff*below*smoothstep(0.,3.,advance)*(1.-smoothstep(13.,41.,advance));
   float ray=clamp(12.+24.*across/fwd,0.,23.999);
   int k=int(ray);
   vec2 gap=vec2(headReach[k],headReach[k+1])-fwd;
   vec2 visible=smoothstep(vec2(-.36),vec2(.14),gap);
   beam*=mix(visible.x,visible.y,fract(ray));
   float angle=clamp(dot(normal,mat3(viewMatrix)*normalize(vec3(-relative.x,-v,-relative.y)+vec3(0.,advance*.3,0.))),.22,1.);
   outgoingLight+=vec3(.89,.92,1.)*headlights.x*beam*angle*(albedo*3.35+.15);
  }
 }
`
export function lightFromCar(m, d) {
  const uniforms = d.carLight
  if (!uniforms) return
  const hook = m.onBeforeCompile,
    key = m.customProgramCacheKey()
  m.customProgramCacheKey = () => key + '-headlight'
  m.onBeforeCompile = function (shader, renderer) {
    hook.call(this, shader, renderer)
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      'varying vec3 roadPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n roadPoint=position;\n #ifdef USE_INSTANCING\n roadPoint=(instanceMatrix*vec4(position,1.)).xyz;\n #endif\n'
      )
    shader.fragmentShader =
      'varying vec3 roadPoint;\n' +
      carUniforms +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `{
      vec2 site=roadPoint.xz;
      float height=roadPoint.y;
      vec3 albedo=diffuseColor.rgb;
      ${carBeam}
    }
    #include <opaque_fragment>`
      )
  }
}

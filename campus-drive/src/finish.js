import { coverShader } from './sysu/cover.js'
import { groundRain } from './gateClimate.js'
import { temporal } from './rendering/temporal.js'
import { beads, wetGlass, highlights } from './rendering/optics.js'
// Small screen-space ambient occlusion pass. 12 depth samples plus spatial,
// depth-aware reconstruction avoid a second render of all campus geometry.
import * as T from 'three'
const vert = `varying vec2 screenUV;
void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}`
export function finishing(renderer, camera, cover, soak = { value: 1 }) {
  const output = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: 2,
  })
  const ao = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const stage = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const projection = new T.Matrix4()
  const pin = new T.Vector3(),
    solar = { value: new T.Vector4() }
  const dim = new T.Vector2(),
    rain = { value: false },
    clock = { value: 0 }
  const range = { value: 133 }
  const shade = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      range,
      solar,
      colorBuffer: { value: output.texture },
      invView: { value: camera.matrixWorld },
      toClip: { value: camera.projectionMatrix },
      cover,
      soak,
      rain,
      clock,
      zbuf: { value: output.depthTexture },
      proj: { value: projection },
      pixel: { value: dim },
    },
    vertexShader: vert,
    fragmentShader: `
 varying vec2 screenUV;
 uniform highp sampler2D zbuf;
 uniform mat4 proj,invView,toClip;
 uniform sampler2D colorBuffer,cover;
 uniform bool rain;
 uniform vec4 solar;
 uniform float clock,range,soak;
 ${groundRain}
 uniform vec2 pixel;
 vec3 eye(vec2 uv){
  uv=(floor(uv/pixel+0.02)+0.5)*pixel;
  vec4 v=proj*vec4(uv*2.-1.,texture2D(zbuf,uv).x*2.-1.,1.);
  return v.xyz/v.w;
 }
 void main(){
  vec3 P=eye(screenUV);
  if(P.z < -range){gl_FragColor=vec4(1.,0.,0.,0.);return;}
  vec3 dx=eye(screenUV+vec2(2.*pixel.x,0.))-P,dx2=P-eye(screenUV-vec2(2.*pixel.x,0.));
  vec3 dy=eye(screenUV+vec2(0.,2.*pixel.y))-P,dy2=P-eye(screenUV-vec2(0.,2.*pixel.y));
  vec3 N=normalize(cross(abs(dx.z)<abs(dx2.z)?dx:dx2,abs(dy.z)<abs(dy2.z)?dy:dy2));
  float angle=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 u=vec2(cos(angle),sin(angle));float sum=0.;
  float radius=clamp(1.9/(-P.z),pixel.y*3.,.125);
  for(int i=0;i<12;i++){
   float r=(float(i)+.7)/12.;
   vec2 uv=screenUV+u*(r*r*radius+pixel.y*1.4)*vec2(pixel.x/pixel.y,1.);
   vec3 D=eye(uv)-P;
   float L=length(D);
   sum+=max(0.,dot(D,N)/max(L,.005)-.065)*max(0.,1.-L*.36);
   u=mat2(-.73737,.67549,-.67549,-.73737)*u;
  }
  float ao=clamp(1.-sum*.154*(1.-smoothstep(range*.54,range,-P.z)),.33,1.);
  vec3 reflected=vec3(0.);
  // Short, half-resolution ray march. Only exposed, wet, horizontal ground
  // receives a reflection. GBA carries the reflected radiance back to the
  // existing composite, so no second scene draw is needed.
  if(rain&&P.z> -42.){
   vec3 wp=(invView*vec4(P,1.)).xyz;
   if(wp.y>.017&&wp.y<.115&&(mat3(invView)*N).y>.94&&${coverShader('wp.xz', 'wp.y')}<.5){
    vec3 D=reflect(normalize(P),N);
    float strength=smoothstep(.08,.65,1.+dot(normalize(P),N))*(1.-smoothstep(28.,42.,-P.z));
    vec2 low=gateRain(wp.xz);
    strength*=mix(1.,soak*(.11+.83*low.y),low.x);
    float len=.29;
    for(int i=0;i<11;i++){
     vec3 q=P+D*len;
     vec4 hit=toClip*vec4(q,1.);
     vec2 uv=.5+.5*hit.xy/hit.w;
     if(min(uv.x,uv.y)<.002||max(uv.x,uv.y)>.998)break;
     float gap=eye(uv).z-q.z;
     if(gap>.018){
      if(gap<.17+len*.37){
       vec2 ripple=vec2(sin(wp.x*58.+clock*1.12),sin(clock*4.+wp.z*38.))*.0019;
       float edge=smoothstep(.0,.15,1.-uv.y);
       reflected=min(vec3(.8),texture2D(colorBuffer,uv+ripple).rgb)*strength*edge;
      }
      break;
     }
     len=len*1.46+.13;
    }
   }
  }
  // Only when the sun is in view. Trace short, jittered segments through
  // gaps in the canopy. Foreground silhouettes cut off the warm aerial veil.
  if(solar.z>0.){
   vec2 toward=solar.xy-screenUV;
   float r=length(toward*vec2(pixel.y/pixel.x,1.));
   if(r<.65){
    float shaft=0.,jitter=angle*.159154943;
    for(int j=0;j<10;j++){
     float t=(float(j)+jitter)*.1;
     vec2 ray=screenUV+toward*t;
     float depth=texture2D(zbuf,ray).r;
     shaft+=smoothstep(.999985,1.,depth)*(.6+.8*t);
    }
    float front=smoothstep(1.,13.,-P.z);
    float falloff=(1.-smoothstep(.07,.65,r))/(1.+28.*r*r);
    vec3 solarTint=mix(vec3(.87,.93,1.),vec3(1.,.60,.27),solar.w);
    reflected=solarTint*shaft*mix(.028,.068,solar.w)*solar.z*front*falloff;
   }
  }
  gl_FragColor=vec4(ao,reflected);
 }`,
  })
  const taa = temporal(output.texture, output.depthTexture, dim, vert)
  const glow = highlights(output.texture, vert)
  const optics = {
    clock,
    water: { value: 0 },
    dropAtlas: { value: beads() },
    wipe: { value: new T.Vector4(-1, 0.315, 1, 1) },
    glare: { value: null },
    bloom: { value: 0 },
  }
  const display = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...optics,
      source: { value: output.texture },
      occl: { value: ao.texture },
      pixel: { value: dim },
    },
    vertexShader: vert,
    fragmentShader: `
 varying vec2 screenUV;
 uniform sampler2D source,occl,glare;
 uniform float bloom,clock;
 ${wetGlass}
 uniform vec2 pixel;
 void main(){
  vec2 uv=screenUV;
  vec3 rgb=wipe.x<0.?texture2D(source,uv).rgb:windshield(uv);
  vec4 light=texture2D(occl,uv);
  float ao=light.r;
  vec2 st=pixel*1.58;
  ao=(ao*3.+texture2D(occl,uv+st).r+texture2D(occl,uv-st).r
   +texture2D(occl,uv+vec2(-st.x,st.y)).r+texture2D(occl,uv+vec2(st.x,-st.y)).r)/7.;
  float lum=dot(rgb,vec3(.2126,.7152,.0722));
  rgb=mix(vec3(lum),rgb,1.09)*ao;
  rgb+=light.gba*.295;
  if(bloom>.0)rgb+=texture2D(glare,uv).rgb*bloom;
  rgb*=1.-.32*dot(uv-.5,uv-.5);
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=clamp((gl_FragColor.rgb-vec3(.46))*1.062+vec3(.462,.462,.468),.0,1.);
 }`,
  })
  // Mobile: keep the material output in linear space when the governor
  // drops MSAA and post effects. Drawing the campus straight to the canvas
  // would relink the visible shader set on the most overloaded frame.
  const single = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  })
  const present = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { source: { value: single.texture } },
    vertexShader: vert,
    fragmentShader: `varying vec2 screenUV;
      uniform sampler2D source;
      void main() {
        gl_FragColor = vec4(texture2D(source, screenUV).rgb, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  function lean(scene) {
    const { width, height } = renderer.domElement
    single.setSize(width, height)
    taa.reset()
    renderer.setRenderTarget(single)
    try {
      renderer.render(scene, camera)
    } finally {
      renderer.setRenderTarget(null)
    }
    quad.material = present
    renderer.render(stage, ortho)
  }
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), shade)
  quad.frustumCulled = false
  stage.add(quad)
  function render(
    scene,
    wet = false,
    hour = 0,
    shine = false,
    cab = null,
    direction = null,
    temporalMode = 0,
    mobileNight = false
  ) {
    if (single.width > 1) single.setSize(1, 1)
    range.value = mobileNight ? 68 : 133
    rain.value = wet
    clock.value = performance.now() * 0.001
    let w = renderer.domElement.width,
      h = renderer.domElement.height
    if (output.width !== w || output.height !== h) {
      output.setSize(w, h)
      ao.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1))
      dim.set(1 / w, 1 / h)
    }
    projection.copy(camera.projectionMatrixInverse)
    renderer.setRenderTarget(output)
    renderer.render(scene, camera)
    solar.value.z = 0
    if (direction) {
      pin.copy(direction).transformDirection(camera.matrixWorldInverse)
      if (pin.z < -0.28) {
        pin.applyMatrix4(camera.projectionMatrix)
        const edge = 1 - Math.max(Math.abs(pin.x), Math.abs(pin.y))
        if (edge > 0)
          solar.value.set(0.5 + 0.5 * pin.x, 0.5 + 0.5 * pin.y, T.MathUtils.smoothstep(edge, 0, 0.16), hour)
      }
    }
    optics.water.value = cab?.water ?? 0
    optics.wipe.value.set(cab ? cab.phase : -1, cab?.rake || 0.315, w / h, hour === 2 ? 0.37 : 1)
    optics.bloom.value = shine ? (hour === 2 ? 0.176 : hour === 1 ? 0.064 : 0.037) : 0
    quad.material = shade
    renderer.setRenderTarget(ao)
    renderer.render(stage, ortho)
    if (!temporalMode) taa.reset()
    display.uniforms.source.value = temporalMode
      ? taa.resolve(renderer, camera, stage, quad, ortho, w, h, temporalMode === 1)
      : output.texture
    // Extract light from the stabilised image so a subpixel window cannot
    // flash into a large halo when it crosses the quarter-size bloom grid.
    if (shine)
      optics.glare.value = glow(
        renderer,
        stage,
        ortho,
        quad,
        w,
        h,
        hour === 2 ? 0.63 : 1.57,
        display.uniforms.source.value
      )
    quad.material = display
    renderer.setRenderTarget(null)
    renderer.render(stage, ortho)
  }
  function queue(group, target = group) {
    const prev = renderer.getRenderTarget()
    renderer.setRenderTarget(output)
    try {
      renderer.compile(group, camera, target)
    } finally {
      renderer.setRenderTarget(prev)
    }
  }
  function queueScreen() {
    const previous = renderer.getRenderTarget(),
      mat = quad.material
    try {
      renderer.setRenderTarget(ao)
      quad.material = taa.material
      renderer.compile(stage, ortho)
      quad.material = shade
      renderer.compile(stage, ortho)
      quad.material = glow.material
      renderer.compile(stage, ortho)
      renderer.setRenderTarget(null)
      quad.material = display
      renderer.compile(stage, ortho)
      quad.material = present
      renderer.compile(stage, ortho)
    } finally {
      renderer.setRenderTarget(previous)
      quad.material = mat
    }
  }
  // The governor changes levels on sustained misses. Retire disconnected
  // targets once per change, never on each flicker between sun and shade.
  function trim(pressure) {
    if (pressure < 4) single.setSize(1, 1)
    if (pressure >= 2) {
      optics.glare.value = null
      glow.release()
    }
    if (pressure >= 3) {
      display.uniforms.source.value = output.texture
      taa.release()
    }
    if (pressure >= 4) {
      output.setSize(1, 1)
      ao.setSize(1, 1)
    }
  }
  return {
    trim,
    // Allocation estimate. Colour + depth plus the requested MSAA buffers.
    get targets() {
      const scene =
        single.width > 1
          ? single.width * single.height * 12
          : output.width > 1
            ? output.width * output.height * 12 * (1 + output.samples)
            : 0
      const occlusion = ao.width > 1 ? ao.width * ao.height * 4 : 0
      return { scene, occlusion, history: taa.bytes(), bloom: glow.bytes() }
    },
    render,
    lean,
    queue,
    queueScreen,
    reset: taa.reset,
    release() {
      // Recreate the attachments lazily if the player leaves low mode.
      single.setSize(1, 1)
      trim(4)
    },
  }
}

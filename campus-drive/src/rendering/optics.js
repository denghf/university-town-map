import * as T from 'three'
import { random } from '../shared/math.js'

// Generate optical normals in glass space once. Each drop also has a
// different arrival time after the last passage of a wiper blade.
export function beads() {
  const N = 384,
    tile = new Uint8Array(N * N * 4),
    rng = random(6139)
  for (let i = 0; i < 944; i++) {
    const x = rng() * N,
      y = rng() * N
    const r = 1.1 + Math.pow(rng(), 4) * 4.6,
      stretch = 1 + rng() * r * 0.12
    const seed = Math.round(255 * rng()),
      dx = (rng() - 0.55) * 0.25
    for (let j = Math.floor(y - r * stretch); j <= y + r * stretch; j++)
      for (let k = Math.floor(x - r); k <= x + r; k++) {
        const v = (j - y) / (r * stretch),
          u = (k - x) / r + dx * v
        const d = Math.sqrt(v * v + u * u * (1 + 0.29 * v))
        if (d > 1) continue
        const pixel = (((j + N) % N) * N + ((k + N) % N)) * 4
        tile[pixel] = Math.max(0, Math.min(255, Math.round(128 + u * 108)))
        tile[pixel + 1] = Math.max(0, Math.min(255, Math.round(128 + v * 116)))
        tile[pixel + 2] = seed
        tile[pixel + 3] = Math.round(255 * Math.min(1, r * 0.381) * Math.min(1, (1 - d) * 4.5))
      }
  }
  const tex = new T.DataTexture(tile, N, N)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.minFilter = tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}
export const wetGlass = `
 uniform sampler2D dropAtlas;
 uniform vec4 wipe;
 uniform float water;
 // The actual cockpit uses two 68 cm blades and two rake angles.
 // Compute the time since the last outward or return crossing.
 float crossing(vec2 p){
  float r=length(p);
  if(r>.70||p.y<0.||p.x<0.)return 1.;
  float angle=atan(p.y,p.x);
  float tick=acos(clamp(1.-angle/.735,-1.,1.))*.159155;
  float age=wipe.x>=1.-tick?wipe.x+tick-1.:wipe.x>=tick?wipe.x-tick:wipe.x+tick;
  float path=smoothstep(.08,.107,r)*(1.-smoothstep(.672,.692,r))*(1.-smoothstep(1.42,1.49,angle));
  return mix(1.,smoothstep(.01,.63,age),path);
 }
 vec3 windshield(vec2 uv){
  vec2 slope=(uv-.5)*vec2(wipe.z,1.)*1.298815;
  float tilt=wipe.y,ca=cos(tilt),sa=sin(tilt);
  float t=(1.018+.045/ca-.315*sa/ca)/(1.+slope.y*sa/ca);
  vec2 glass=vec2(slope.x*t,(slope.y*t+.315-.045*sa)/ca);
  vec2 coords=glass*1.48;
  float age=min(crossing(glass+vec2(.529,0.)),crossing(glass-vec2(.113,0.)));
  // Refraction is evaluated only under a droplet. Drift on the unswept
  // corners is gravity driven, independent of the steering animation.
  vec4 drop=texture2D(dropAtlas,coords+vec2(.002*clock,.015*clock));
  float opacity=drop.a*smoothstep(drop.b*.73,.25+drop.b*.74,age*water);
  vec3 result=texture2D(source,uv).rgb;
  if(opacity>.03){
   vec2 n=drop.rg*2.-1.;
   vec2 offset=n*vec2(.006/wipe.z,.006);
   vec3 refraction=texture2D(source,uv-offset).rgb;
   float edge=smoothstep(.49,.78,dot(n,n));
   float light=1.-smoothstep(.0,.31,length(n-vec2(-.27,.39)));
   float sky=.05+.33*uv.y;
   vec3 glint=vec3(.77,.90,1.)*(.61*light+.11*edge)*sky*wipe.w;
   result=mix(result,.89*refraction+glint,opacity*.81);
  }
  return result;
 }`

// Reduced-resolution highlight spread. Linear light is filtered before
// tonemapping so a lamp can glow across a dark silhouette.
export function highlights(input, vertexShader) {
  const buffer = () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false, type: T.HalfFloatType })
  const x = buffer(),
    y = buffer()
  const uniforms = { image: { value: input }, stepSize: { value: new T.Vector2() }, threshold: { value: 0 } }
  const pass = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms,
    vertexShader,
    fragmentShader: `
  varying vec2 screenUV;
  uniform vec2 stepSize;
  uniform sampler2D image;
  uniform float threshold;
  vec3 bright(float dx){
   vec3 c=texture2D(image,screenUV+stepSize*dx).rgb;
   if(threshold<0.)return c;
   float a=max(c.r,max(c.g,c.b));
   return clamp(c,vec3(0.),vec3(4.))*smoothstep(.5*threshold,threshold*1.7,a);
  }
  void main(){
   vec3 shine=bright(0.)*.227027;
   shine+=(bright(-1.3846)+bright(1.3846))*.316216;
   shine+=(bright(-3.2308)+bright(3.2308))*.070270;
   gl_FragColor=vec4(shine,1.);
  }`,
  })
  function blur(renderer, stage, camera, quad, w, h, dim, source = input) {
    const a = Math.max(1, w >> 2),
      b = Math.max(1, h >> 2)
    if (x.width !== a || x.height !== b) {
      x.setSize(a, b)
      y.setSize(a, b)
    }
    quad.material = pass
    uniforms.image.value = source
    uniforms.threshold.value = dim
    uniforms.stepSize.value.set(0.97 / a, 0)
    renderer.setRenderTarget(x)
    renderer.render(stage, camera)
    uniforms.image.value = x.texture
    uniforms.threshold.value = -1
    uniforms.stepSize.value.set(0, 0.97 / b)
    renderer.setRenderTarget(y)
    renderer.render(stage, camera)
    return y.texture
  }
  blur.release = () => {
    x.setSize(1, 1)
    y.setSize(1, 1)
    uniforms.image.value = input
  }
  blur.bytes = () => (x.width > 1 ? x.width * x.height * 16 : 0)
  blur.material = pass
  return blur
}

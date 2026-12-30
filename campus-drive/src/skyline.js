import * as T from 'three'
import { random } from './shared/math.js'

// Position and height anchors in WGS84. Widths are estimated silhouettes
// in metres, not collision hulls. See art/skyline.md for source notes.
const landmarks = [
  [23.1092, 113.319147, 600, 82, 1], // 广州塔
  [23.120347, 113.318075, 438.6, 89, 2], // 国际金融中心
  [23.120277, 113.32056, 530, 91, 3], // 周大福金融中心
  [23.12675, 113.3176, 309.6, 73, 4], // 珠江城
  [23.14444, 113.31944, 391, 83, 5], // 中信广场
  [23.10613, 113.37964, 311, 71, 6], // 琶洲保利发展广场
]
function horizon() {
  const rng = random(20577),
    blocks = []
  function place(lat, lon, h, w, kind = 0) {
    const x = (lon - 113.3911895) * 102510,
      z = (23.0360795 - lat) * 110745
    blocks.push({ x, z, h, w, kind, seed: rng(), distance: Math.hypot(x + 430, z + 615) })
  }
  for (const b of landmarks) place(...b)
  // Fainter, illustrative context in the main urban districts. Keep low
  // residential groups free of artificial spires, especially in Haizhu.
  for (const [lat, lon, dx, dz, n, min, span] of [
    [23.123, 0.32, 0.019, 0.01, 111, 69, 187],
    [23.135, 0.323, 0.04, 0.016, 96, 50, 134],
    [23.112, 0.306, 0.054, 0.008, 68, 42, 70],
    [23.099, 0.298, 0.039, 0.014, 71, 34, 86],
    [23.1, 0.336, 0.011, 0.004, 43, 60, 157],
    [23.103, 0.372, 0.017, 0.004, 48, 53, 148],
    [23.121, 0.397, 0.045, 0.012, 66, 36, 114],
    [23.085, 0.329, 0.024, 0.006, 74, 33, 77],
    [23.086, 0.359, 0.013, 0.006, 56, 27, 61],
    [23.083, 0.299, 0.033, 0.016, 51, 22, 71],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = rng() * 2 - 1,
        b = rng() * 2 - 1,
        k = 1 - 0.44 * Math.max(Math.abs(a), Math.abs(b))
      const h = min + span * k * rng() ** 1.24
      place(lat + b * dz, 113 + lon + a * dx, h, 44 + rng() * 70)
    }
  }
  // Back-to-front within one indexed draw. A real projected ray, not a
  // camera-centred panorama, preserves parallax when crossing the island.
  blocks.sort((a, b) => b.distance - a.distance)
  const positions = [],
    corners = [],
    params = [],
    indices = []
  // Carry the haze below the skyline to the island's clipping distance.
  // Otherwise a strip of open sky is visible below the towers at 200 m.
  for (let i = 0; i < 32; i++) {
    const v = positions.length / 3
    for (const [a, r] of [
      [i, 1460],
      [i + 1, 1460],
      [i + 1, 14300],
      [i, 14300],
    ]) {
      const x = r * Math.sin((a * Math.PI) / 16),
        z = -r * Math.cos((a * Math.PI) / 16)
      positions.push(x, 0, z)
      corners.push(x, z)
      params.push(0, 0, -1, 0)
    }
    indices.push(v, v + 1, v + 2, v + 2, v + 3, v)
  }
  for (const { x, z, h, w, kind, seed } of blocks) {
    const v = positions.length / 3
    for (const [i, j] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      positions.push(x, 0, z)
      corners.push(i * (w * 0.5 + 32), j ? h + 32 : -120)
      params.push(h, w * 0.5, kind, seed)
    }
    indices.push(v, v + 1, v + 2, v + 2, v + 3, v)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(corners, 2))
  g.setAttribute('profile', new T.Float32BufferAttribute(params, 4))
  g.setIndex(indices)
  return g
}

const vertexShader = `
 attribute vec4 profile;
 uniform float midnight,cloudOver;
 varying vec4 shape;
 varying vec2 metres;
 varying float contrast;
 varying vec3 tint;
 void main(){
  bool terrain=profile.z<0.;
  vec2 delta=terrain?position.xz:position.xz-cameraPosition.xz;
  float d=length(delta);
  vec2 axis=vec2(-delta.y,delta.x)/d;
  vec3 ray=vec3(delta.x,uv.y-cameraPosition.y,delta.y);
  if(terrain)ray.y=-cameraPosition.y;
  else ray.xz+=axis*uv.x;
  gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*ray,1.)).xyww;
  metres=terrain?cameraPosition.xz+delta:uv;
  shape=profile;
  float warm=step(.1,midnight)*(1.-step(.8,midnight))*(1.-cloudOver);
  tint=mix(vec3(.062,.114,.169),vec3(.18,.12,.13),warm)*(.84+.34*shape.w);
  contrast=smoothstep(9.,42.,cameraPosition.y)*(1.-cloudOver*.71)
          *clamp(1.37-d*.000048,.53,.99);
 }`
const fragmentShader = `
 uniform float midnight,cloudOver;
 uniform sampler2D cityGrid;
 varying vec4 shape;
 varying vec2 metres;
 varying float contrast;
 varying vec3 tint;
 void main(){
  if(shape.z<0.){
   vec2 offset=metres-cameraPosition.xz;
   float d=length(offset);
   float warm=step(.1,midnight)*(1.-step(.8,midnight))*(1.-cloudOver);
   vec3 haze=mix(vec3(.35,.427,.495),vec3(.60,.395,.229),warm);
   float lod=clamp(log2(length(fwidth(metres))/41.),.0,2.95);
   float field=textureLod(cityGrid,mat2(.94,.34,-.34,.94)*metres/7100.,lod).r;
   float light=smoothstep(.108,.32,field);
   float close=1.-smoothstep(4100.,9800.,d);
   haze*=.664+.345*close+(.38*field-.041)*close;
   if(midnight>.8){
    haze=mix(vec3(.012,.026,.061),vec3(.022,.037,.069),1.-close);
    haze+=mix(vec3(.24,.345,.51),vec3(.62,.32,.147),field)*light*.206;
   }
   float gate=smoothstep(1460.,1610.,d)*(1.-smoothstep(5150.,14300.,d));
   gl_FragColor=vec4(haze,gate*min(1.,contrast*1.16));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;
  }
  float x=metres.x,y=metres.y,h=shape.x,r=shape.y,s=shape.w;
  int type=int(shape.z+.5);
  vec2 px=max(fwidth(metres),vec2(.25));
  float v=max(0.,y/h);
  float top=h;
  vec3 c=tint;
  if(type==1){
   // Hyperboloid silhouette, observation pod and mast.
   float q=(y-266.)*.127;
   r=sqrt(190.+q*q);
   if(y>420.)r=max(r,27.);
   r=mix(r,2.5+1.9*(1.-v),smoothstep(448.,457.,y));
  }else if(type==2){
   r*=1.-.98*(v-.41)*(v-.41);
   top-=6.*pow(abs(x)/r,3.);
  }else if(type==3){
   if(v>.55&&x>0.)r*=.84;
   if(v>.73&&x<0.)r*=.76;
   if(v>.91&&x>0.)r*=.65;
   top-=max(x,0.)*.48;
  }else if(type==5&&y>322.){
   x=abs(x)-22.;r=1.75;
  }else if(type==6){
   r*=1.-v*.24;
   top-=max(x,0.)*.77;
  }
  // Integrate the silhouette over one pixel so even the narrow antenna
  // can be seen at phone resolution without widening the actual tower.
  float u=abs(x);
  float a=clamp((r-u)/px.x+.5,0.,1.)-clamp((-r-u)/px.x+.5,0.,1.);
  a*=clamp((top-y)/px.y+.5,0.,1.);

  float night=step(.8,midnight);
  float edge=smoothstep(r-max(px.x,6.),r,u);
  if(night>.5){
   c=vec3(.009,.021,.05);
   if(type==1){
    vec3 led=mix(vec3(.03,.52,1.36),vec3(.83,.104,.79),smoothstep(.28,.60,v));
    led=mix(led,vec3(1.45,.51,.21),smoothstep(.59,.74,v));
    c+=mix(led,vec3(1.,.39,.23),step(.76,v))*(.71+edge*.29);
   }else{
    vec3 cell=fract(vec3(floor(x/9.),floor(y/7.),s*87.)*.1173);
    cell+=dot(cell,cell.yzx+33.33);
    float pane=fract((cell.x+cell.y)*cell.z);
    float lit=mix(smoothstep(.72,.86,pane),.135,smoothstep(2.,16.,max(px.x,px.y)));
    vec3 bulbs=mix(vec3(.29,.45,.68),vec3(.93,.495,.17),s);
    c+=bulbs*lit*(.12+.2*s);
    if(type>0){
     c+=mix(vec3(.23,.48,.92),vec3(1.,.63,.32),step(2.5,shape.z))
       *(.5*edge+.62*smoothstep(h-22.,h,y));
    }
   }
  }else{
   float bright=type==1?.18:.35;
   if(type>0)c*=.74;
   c*=1.+bright*smoothstep(-px.x,px.x,x-r*.19)-.08*edge;
  }
  float veil=smoothstep(-114.,112.,y);
  float opacity=type==0?.72:.99;
  a*=contrast*veil*opacity;
  gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

export function skyline(scene, d) {
  const { midnight, cloudOver, rain, snow } = d.weather
  // Mipmapped points of light, grouped loosely along streets. At the
  // outer edge several cells merge into a single pixel on small screens.
  const rand = random(127),
    lights = new Uint8Array(256 * 256)
  for (let i = 0; i < lights.length; i++) {
    const street = !(i % 16) || !((i >> 8) % 16)
    lights[i] = rand() < (street ? 0.54 : 0.072) ? 70 + rand() * 182 : rand() * 14
  }
  const tile = new T.DataTexture(lights, 256, 256, T.RedFormat)
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.generateMipmaps = true
  tile.magFilter = T.LinearFilter
  tile.minFilter = T.LinearMipmapLinearFilter
  tile.needsUpdate = true
  const mat = new T.ShaderMaterial({
    uniforms: { midnight, cloudOver, cityGrid: { value: tile } },
    transparent: true,
    depthWrite: false,
    vertexShader,
    fragmentShader,
  })
  const root = new T.Mesh(horizon(), mat)
  root.name = '广州远景 · 珠江两岸'
  // Opaque sky has already drawn at depth 1. The skyline tests at that
  // same depth, ahead of transparent clouds, glass and cockpit overlays.
  root.renderOrder = -20
  root.layers.set(1)
  root.frustumCulled = false
  root.visible = false
  scene.add(root)
  root.updateMatrixWorld(true)
  function update(st) {
    root.visible = !!st.flight && st.alt > 3 && !rain.value && !snow.value
  }
  return { root, update }
}

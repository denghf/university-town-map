// Daytime colours and the library frontage were checked against the university
// album https://photo.gdut.edu.cn/info/1294/1962.htm. The depth gradient is an
// artistic estimate from the shoreline, not a bathymetric survey.
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { Batch, mat, random } from './geometry.js'
import { specimens } from './lakeside.js'

// Four thin vertical silhouettes over the northern bank share the spare
// alpha channel of the wave texture. The RGB island and lake slopes are
// untouched. Only the non-mirror fallback looks up this packed canopy.
function canopySilhouettes(values, trees) {
  function crown(x, z, h) {
    if (x > -7 || x < -221 || z < -379 || z > -299 || !h) return
    const strip = Math.round((-z - 309) / 20)
    const center = ((x + 224) * 256) / 224
    const r = h * 0.46
    for (let i = Math.max(1, Math.floor(center - r)); i <= Math.min(254, center + r); i++) {
      const dx = (i + 0.5 - center) / r
      for (let j = 1; j < Math.min(62, h * 4); j++) {
        const y = j / (4 * h)
        const f = (y - 0.645) / 0.345
        const k = 4 * (256 * (strip * 64 + j) + i) + 3
        const density = Math.min(1, Math.max(0, 2.5 * (1 - dx * dx - f * f)))
        const trunk = y < 0.57 && Math.abs(dx) < 0.125 ? 0.74 : 0
        values[k] = Math.max(values[k], 255 * Math.max(density, trunk))
      }
    }
  }
  for (const [x, z, , h] of trees) crown(x, z, h)
  for (const [x, z, h] of specimens) crown(x, z, h)
}

// Periodic slopes in RG, larger cloud / gust variations in B. Mipmaps average
// the small waves away on long oblique sightlines and from flight altitude.
function windTexture(trees) {
  const N = 256,
    random01 = random(81419)
  const values = new Uint8Array(N * N * 4)
  const lut = Float32Array.from({ length: N }, (_, i) => Math.sin((2 * Math.PI * i) / N))
  const spectrum = Array.from({ length: 19 }, (_, i) => {
    const angle = (random01() - 0.5) * (i < 12 ? 1.28 : 3)
    const k = 10 + random01() * 33
    return [
      Math.round(k * Math.cos(angle)),
      Math.round(k * Math.sin(angle)),
      (random01() * N) | 0,
      Math.cos(angle) * 20,
      Math.sin(angle) * 29,
    ]
  })
  for (let v = 0; v < N; v++)
    for (let u = 0; u < N; u++) {
      let dx = 0,
        dz = 0
      for (let i = 0; i < spectrum.length; i++) {
        const a = spectrum[i],
          f = lut[(u * a[0] + v * a[1] + a[2]) & 255]
        dx += a[3] * f
        dz += a[4] * f
      }
      const j = 4 * (v * N + u)
      values[j] = Math.min(255, Math.max(0, 128 + dx))
      values[j + 1] = Math.min(255, Math.max(0, 128 + dz))
      values[j + 2] =
        128 +
        38 * lut[(u + v) & 255] +
        26 * lut[(2 * u - 3 * v) & 255] +
        25 * lut[(5 * v + u) & 255] +
        16 * lut[(7 * u + 3 * v) & 255] +
        12 * lut[(13 * u + 17 * v) & 255]
    }
  canopySilhouettes(values, trees)
  const texture = new T.DataTexture(values, N, N, T.RGBAFormat)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}

// Store distance to the bank and the broad shadows of trees / buildings once.
// World metres map into this local image; no screen-space depth reconstruction.
function shoreline(data, lights) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1152
  const g = canvas.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.scale(canvas.width / 1440, canvas.height / 1620)
  g.translate(1380, 1420)
  function polygon(p) {
    g.moveTo(...p[0])
    for (let j = 1; j < p.length; j++) g.lineTo(...p[j])
    g.closePath()
  }
  g.beginPath()
  for (const s of data.shore) {
    polygon(s.p)
    for (const hole of s.holes || []) polygon(hole)
  }
  g.lineJoin = 'round'
  for (const [w, r] of [
    [46, 243],
    [32, 221],
    [23, 193],
    [16, 164],
    [11, 132],
    [7, 91],
    [4, 58],
    [2, 24],
    [1, 0],
  ]) {
    g.strokeStyle = 'rgb(' + r + ',255,255)'
    g.lineWidth = w
    g.stroke()
  }
  g.globalCompositeOperation = 'multiply'
  g.fillStyle = '#ffbaff'
  g.beginPath()
  for (const [x, z, , height] of data.trees) {
    const h = height || 8
    g.moveTo(x + 1.45 * h, z - 0.26 * h)
    g.ellipse(x + 0.49 * h, z - 0.26 * h, 0.95 * h, 0.63 * h, -0.28, 0, Math.PI * 2)
  }
  g.fill()
  for (const b of data.buildings) {
    const h = Math.min(40, b.h || 18)
    g.beginPath()
    polygon(b.p)
    g.lineJoin = 'round'
    g.strokeStyle = '#ffd6ff'
    g.lineWidth = h * 1.64
    g.stroke()
    g.strokeStyle = '#ffb0ff'
    g.lineWidth = h * 0.76
    g.stroke()
  }
  // The blue channel is free. Bake the falloff of the recessed path studs
  // in it using the same positions as the coping shader, with no light list
  // or extra render target to maintain at night.
  for (const [x, z] of lights) {
    const radius = 2.6
    const pool = g.createRadialGradient(x, z, 0, x, z, radius)
    pool.addColorStop(0, '#ffff00')
    pool.addColorStop(0.45, '#ffffa8')
    pool.addColorStop(1, '#ffffff')
    g.fillStyle = pool
    g.fillRect(x - radius, z - radius, radius * 2, radius * 2)
  }
  const tx = new T.CanvasTexture(canvas)
  tx.flipY = false
  tx.colorSpace = T.NoColorSpace
  return tx
}

const vertex = `
 varying vec3 wp;
 varying vec4 projected;
 uniform mat4 lakeMatrix;
 #include <common>
 #include <fog_pars_vertex>
 void main(){
  wp=position;
  projected=lakeMatrix*vec4(wp.x,-wp.z,wp.y,1.);
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`
const fragment = `
 varying vec3 wp;
 varying vec4 projected;
 uniform sampler2D slopeMap,bankMap,mirrorMap,openSky;
 uniform float skyYaw,skyScale;
 uniform vec3 keyDir;
 uniform vec2 librarySite;
 uniform float time,wind,rain,snow,evening,hasMirror,midnight;
 #include <common>
 #include <fog_pars_fragment>

 // Expanding crests. The support stays inside one jittered grid cell, so
 // neighbouring cells can use different delay, speed and radius without seams.
 vec3 drops(vec2 uv,float tick){
  vec2 key=floor(uv);
  vec3 n=fract(key.xyx*vec3(.1031,.11369,.13787));
  n+=dot(n,n.yzx+19.19);
  vec3 rnd=fract((n.xxy+n.yzz)*n.zyx);
  vec2 p=fract(uv)-.5+(rnd.xy-.5)*.25;
  float age=fract(tick*(1.14+rnd.z*.73)+rnd.x);
  float r=length(p),s=r-age*.362;
  float fade=(1.-age)*smoothstep(0.,.07,age)*(1.-smoothstep(.028,.084,abs(s+.024)));
  return vec3(p/max(.01,r)*sin(s*124.)*fade,fade*(.5+.5*cos(s*124.)));
 }

 void main(){
  vec2 p=wp.xz;
  vec3 eye=cameraPosition-wp;
  float dist=length(eye);
  vec3 v=eye/max(.01,dist);
  float cloud=smoothstep(.46,.94,wind);
  float gold=evening*(1.-cloud*.96);
  float t=time*(.82+wind*.53);

  vec3 bank=texture2D(bankMap,(p+vec2(1380.,1420.))/vec2(1440.,1620.)).rgb;
  // Joint wind field with the gallery flags and the hanging willow sprays.
  vec2 uv=mat2(-.967,-.255,.255,-.967)*p;
  vec3 swell=texture2D(slopeMap,uv*.0084-vec2(.0053,.0007)*t).rgb;
  vec3 riffle=texture2D(slopeMap,mat2(.74,-.673,.673,.74)*uv*.026-vec2(.014,-.0028)*t+swell.rg*.003).rgb;
  vec2 small=texture2D(slopeMap,p*.124+vec2(.021,-.0049)*t+riffle.rg*.004).rg-.5;
  float gust=.71+.54*swell.b;
  vec2 slope=((swell.rg-.5)*.121+(riffle.rg-.5)*.182+small*.184);
  slope*=gust*(.27+.72*wind)*( .64+.36*bank.r);
  float rainGlow=0.;
  if(rain>.01&&dist<35.){
   vec2 impact=p+.021*small;
   vec3 a=drops(impact*2.34,t)+drops(mat2(.8,.6,-.6,.8)*impact*1.73,t*.86+.17);
   float f=rain*(1.-smoothstep(9.,35.,dist));
   slope+=a.xy*(.14*f);
   rainGlow=a.z*f*(.29+.51*swell.r)*(.91+small.x);
  }
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  float cosine=clamp(dot(v,n),0.,1.);
  vec3 reflected=reflect(-v,n);
  float fresnel=.043+.93*pow(1.-cosine,4.6);
  float mask=mix(.49,1.,bank.g);

  // Graduated transmission, shifting from wet silt and green shallows
  // through jade to the darker centre of the pond.
  float depth=clamp(bank.r+(riffle.b-.5)*.108+(swell.r-.5)*.068,0.,1.);
  vec3 shallows=mix(vec3(.124,.104,.064),vec3(.064,.095,.058),smoothstep(.04,.44,depth));
  vec3 deep=mix(vec3(.014,.036,.031),vec3(.041,.082,.062),swell.b);
  vec3 body=mix(shallows,deep,smoothstep(.21,.98,depth));
  body*=.83+.137*riffle.b+.18*swell.b+.071*small.y;
  body*=1.+(swell.r+riffle.r-1.)*.17;
  body*=mix(vec3(1.),vec3(1.18,.88,.62),gold);
  body*=mix(vec3(1.),vec3(.78,.86,.95),cloud);
  body*=mask*(.48+.52*smoothstep(.015,.20,depth));

  // Distant reflections use a softened sky with moving cloud bands.
  vec3 sky=mix(vec3(.225,.266,.296),vec3(.087,.148,.222),smoothstep(-.05,.8,reflected.y));
  sky*=.72+.3*riffle.b+.26*swell.b;
  sky=mix(sky,vec3(.36,.435,.51)*(.63+.62*swell.b),cloud);
  sky=mix(sky,mix(vec3(.76,.465,.217),vec3(.205,.27,.32),smoothstep(0.,.84,reflected.y)),gold);
  sky*=mix(.55,1.,mask);
  sky=mix(sky,vec3(.014,.033,.068)*(.68+swell.g*.44),midnight);
  body*=1.-.921*midnight;
  // At flight altitude and on low-end devices the full scene is never
  // redrawn for the mirror. Reuse the sky panorama with the same yaw.
  if(hasMirror<.995&&cloud<.5&&midnight<.8){
   vec2 q=vec2((atan(reflected.z,reflected.x)+skyYaw)*.15915494309+.5,asin(clamp(reflected.y,0.,1.))*.318309886+.5);
   q.y=1.-(1.-max(.535,q.y))*skyScale;
   vec3 env=textureLod(openSky,q,2.75+1.2*wind).rgb;
   sky=mix(sky,env*vec3(.69,.63,.56),.86*mask*(1.-hasMirror));
  }
  // A reflected ray against the same 82 m library envelope keeps the main
  // landmark legible when mobile driving / low quality skips the mirror.
  // Distant water and the other lakes never evaluate the window pattern.
  float clarity=0.;
  float proxy=(1.-hasMirror)*(1.-smoothstep(26.,79.,cameraPosition.y));
  vec2 from=p-librarySite;
  if(proxy>.001&&abs(from.x)<250.&&abs(from.y)<397.){
   vec3 ray=normalize(vec3(-v.x,v.y,-v.z)+vec3(slope.x*.29,slope.y*.41,slope.y*.16));
   vec2 invDir=(step(vec2(0.),ray.xz)*2.-1.)/max(abs(ray.xz),vec2(.0001));
   vec2 nearHit=-from*invDir-41.*abs(invDir);
   vec2 farHit=-from*invDir+41.*abs(invDir);
   float hit=max(nearHit.x,nearHit.y);
   float h=hit*ray.y;
   float coverage=smoothstep(-.6,.6,min(farHit.x,farHit.y)-hit)*step(.01,hit)
                 *smoothstep(-1.,2.,h)*(1.-smoothstep(37.,39.,h));
   float visibility=proxy*coverage*(1.-smoothstep(125.,356.,hit))*(1.-cloud*.67);
   if(visibility>.001){
    vec2 panel=from+hit*ray.xz;
    float side=step(nearHit.x,nearHit.y);
    float bay=mix(panel.y,panel.x,side)/8.08;
    float course=(h-14.76)/4.19;
    float lit=step(.37,fract(floor(bay)*.741+floor(course)*.392));
    float window=1.-smoothstep(.12,.24,abs(fract(course)-.5));
    float col=1.-smoothstep(.054,.13,abs(fract(bay+.5)-.5));
    vec3 hue=mix(vec3(.079,.119,.15),vec3(.049,.074,.096),side);
    hue=mix(hue,vec3(.23,.253,.247),smoothstep(35.4,36.4,h));
    hue=mix(mix(vec3(.038,.049,.059),vec3(.36,.38,.37),col),hue,smoothstep(12.8,14.2,h));
    hue*=mix(vec3(1.),vec3(1.42,1.08,.77),gold);
    hue*=.85+.18*lit+.16*window;
    hue=mix(hue,hue*.038+vec3(.24,.162,.094)*lit*window*(.77-.62*col),midnight);
    sky=mix(sky,hue,visibility*.86);
    clarity=visibility*.88;
   }
   if(ray.z<-.12&&p.y> -369.&&p.x> -224.){
    float tree=0.;
    for(int i=0;i<4;i++){
     float tPlane=(-309.-20.*float(i)-p.y)/ray.z;
     float level=tPlane*ray.y;
     if(tPlane>0.&&level>0.&&level<15.6){
      vec2 uvTree=vec2(1.+(p.x+tPlane*ray.x)/224.,float(i)*.25+level/64.);
      if(uvTree.x>0.&&uvTree.x<1.){
       float shape=textureLod(slopeMap,uvTree,.47).a;
       tree=max(tree,shape*(1.-smoothstep(101.,270.,tPlane)));
      }
     }
    }
    vec3 canopy=vec3(.049,.075,.018)*(.51+.52*riffle.g+.25*swell.b)*(1.-.937*midnight);
    sky=mix(sky,canopy,tree*.84*proxy*(1.-.76*cloud));
   }
  }
  if(hasMirror>.001&&projected.w>.01){
   vec2 q=projected.xy/projected.w;
   // Smooth broad reflections survive at grazing angles during a lull.
   // Ripples and raindrops scatter them again as the wind picks up.
   q+=vec2(slope.x*.11,slope.y*.21)*(.54+.46*bank.r)*(.36+.78*wind);
   vec2 gate=min(q,1.-q);
   float eligible=smoothstep(.001,.037,min(gate.x,gate.y))*hasMirror;
   vec3 sceneColor=texture2D(mirrorMap,q).rgb;
   sceneColor=sceneColor/(1.+.52*sceneColor);
   clarity=min(1.,clarity+eligible*(1.-.34*cloud));
   sky=mix(sky,sceneColor*vec3(.78,.735,.68),eligible*(.99-rain*.22));
  }
  vec3 water=mix(body,sky,.06+.49*fresnel+clarity*(.18+.22*fresnel));
  // Damp silt just beneath the capstones and a thin brighter strand.
  water*=.68+.32*smoothstep(.018,.23,depth);

  // Keep the solar path aligned with the outdoor key light. A broad lobe
  // and a much narrower glint leave the rest of the water readable.
  vec3 sun=keyDir;
  vec3 halfWay=normalize(v+sun);
  float lobe=max(0.,dot(halfWay,n));
  float spec=pow(lobe,73.)*.063+pow(lobe,890.)*.79;
  vec3 shine=mix(vec3(1.,.935,.78),vec3(1.,.55,.184),gold);
  water+=shine*spec*mask*(1.-midnight*.82)*(1.-cloud*.963)*(1.-.24*smoothstep(40.,98.,cameraPosition.y));
  // Shallow water picks up warm pin lights without adding point lights or
  // an extra reflective scene pass. Break the pools up with the wave field.
  float glimmer=(1.-bank.b)*midnight;
  water+=vec3(.17,.088,.029)*glimmer*glimmer*(.69+.45*small.y+.48*riffle.g);
  water+=vec3(.078,.094,.11)*rainGlow;
  water+=vec3(.12,.161,.19)*snow*(1.-smoothstep(.03,.29,depth));
  gl_FragColor=vec4(max(water,vec3(.001)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`

export function campusBridges(d) {
  return d.roads.filter((r) => ['839298389', '1365749515', '1365749516'].includes(r.id))
}

// The lake boundary passes underneath two roads. Sink the stone cap under
// the asphalt between the rails, keeping the water and collision rings intact.
// Extra points confine each ramp to the verge even on long shore segments.
export function copingRings(d) {
  const spans = []
  for (const { p, w } of campusBridges(d)) {
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        dx = p[i][0] - x,
        dz = p[i][1] - z
      const len = Math.hypot(dx, dz)
      if (len < 0.008) continue
      spans.push({
        along: ([a, b]) => ((a - x) * dx + (b - z) * dz) / len,
        across: ([a, b]) => ((b - z) * dx - (a - x) * dz) / len,
        len,
        inner: w / 2 + 0.24,
        outer: w / 2 + 0.62,
      })
    }
  }
  return d.shore.map(({ p }) => {
    const ring = []
    for (let j = 0; j < p.length; j++) {
      const a = p[j],
        b = p[(j + 1) % p.length],
        dx = b[0] - a[0],
        dz = b[1] - a[1]
      const knots = [0]
      for (const { along, across, len, inner, outer } of spans) {
        const side = across(a),
          delta = across(b) - side
        if (Math.abs(delta) < 1e-6) continue
        for (const edge of [-outer, -inner, inner, outer]) {
          const t = (edge - side) / delta
          if (t <= 0 || t >= 1) continue
          const u = along(a) + t * (along(b) - along(a))
          if (u >= -0.5 && u <= len + 0.5) knots.push(t)
        }
      }
      for (const t of knots.sort((a, b) => a - b)) {
        const point = [a[0] + dx * t, a[1] + dz * t]
        let height = 0.16
        for (const { along, across, len, inner, outer } of spans) {
          const u = along(point)
          if (u < -0.5 || u > len + 0.5) continue
          height = Math.min(
            height,
            0.024 + 0.136 * T.MathUtils.smoothstep(Math.abs(across(point)), inner, outer)
          )
        }
        ring.push([...point, height])
      }
    }
    return { p: ring }
  })
}

// Both the game and Blender use the same capped extrusion. The bisector
// meets the two adjacent tangent lines. Short bends and sharp returns limit
// the mitre so the inside edge cannot fold back across the previous stone.
export function bankCoping(data) {
  const edge = new Batch(),
    lights = []
  for (const { p } of copingRings(data)) {
    const spans = []
    let length = 0
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        d = Math.hypot(dx, dz)
      if (d < 0.008) continue
      spans.push({ a, d, nx: -dz / d, nz: dx / d, along: length })
      length += d
    }
    // A whole number of six-stone lighting periods around the closed ring.
    // Keep the grain, joints and studs continuous through every turn.
    const factor = (6 * Math.max(1, Math.round(length / 6.24))) / length
    const corners = spans.map(({ a, d, nx, nz }, i) => {
      const q = spans[(i + spans.length - 1) % spans.length]
      const k = 0.33 / Math.max(0.001, 1 + q.nx * nx + q.nz * nz)
      const x = k * (nx + q.nx),
        z = k * (nz + q.nz)
      const scale = Math.min(
        1,
        (0.433 * Math.min(d, q.d)) / (Math.abs(nz * x - nx * z) + 0.00001),
        0.97 / (Math.hypot(x, z) + 0.00001)
      )
      return [1, -1].map((sign) => [a[0] + sign * x * scale, a[2], a[1] + sign * z * scale])
    })
    for (let i = 0; i < spans.length; i++) {
      const [a, b] = corners[i],
        [c, f] = corners[(i + 1) % corners.length]
      const { along, d } = spans[i]
      const u = (along * factor) / 2.5,
        width = (d * factor) / 2.5
      edge.quad(a, c, f, b, 0xc1bdb0, width, 0.254, u, 0)
      const below = (v) => [v[0], -0.016, v[2]]
      edge.quad(below(a), below(c), c, a, 0x97948c, width, 0.07, u, 0.61)
      edge.quad(below(f), below(b), b, f, 0x97948c, -width, 0.07, u + width, 0.61)
      for (let j = 6 * Math.ceil((along * factor - 0.5) / 6) + 0.5; j < (along + d) * factor; j += 6) {
        const t = (j / factor - along) / d
        const x = b[0] + (f[0] - b[0]) * t,
          z = b[2] + (f[2] - b[2]) * t
        if (x > -209 && z < -61 && z > -393) lights.push([x, z])
      }
    }
  }
  return { edge, lights }
}

export function lakeWater(scene, d, solid) {
  const surface = new Batch()
  const { edge, lights } = bankCoping(d)
  for (const s of d.shore) surface.poly(s, 0.017, 0x598689, 10)
  for (const s of d.pond) solid.poly(s, '水岸')
  // Reuse the loaded, tileable concrete colour map. Per-joint roughness
  // and darkened lower courses share a single material across the shore.
  const coping = mat({ map: d.tex.concrete, side: T.DoubleSide })
  coping.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, d.weather, { bankNight: d.weather.midnight || { value: 0 } })
    s.vertexShader =
      'varying vec3 bankSite;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
   bankSite=position;`
      )
    s.fragmentShader =
      'uniform float snow,rain,bankNight; varying vec3 bankSite;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
   float block=vMapUv.x*2.5;
   float spacing=abs(fract(block+.5)-.5);
   float footprint=fwidth(block);
   float crisp=1.-smoothstep(.06,.44,footprint);
   float seam=1.-crisp*(1.-smoothstep(.002,.009+min(.06,footprint*.48),spacing));
   float top=smoothstep(.024,.158,bankSite.y);
   float grain=fract(sin(mod(floor(block),83.)*14.149)*274.13);
   float worn=abs(vMapUv.y-.127)/.127;
   float bevel=1.-smoothstep(.935,1.,worn);
   float ledge=1.-step(.45,vMapUv.y);
   float colour=.91+.18*mix(.5,grain,crisp);
   diffuseColor.rgb*=mix(vec3(.29,.44,.22),vec3(2.53,2.53,2.46),top)*colour*(.55+.45*seam);
   diffuseColor.rgb*=1.-.25*(1.-bevel)*ledge*crisp;
   diffuseColor.rgb*=1.-rain*.36;
   bool promenade=bankSite.x> -209. && bankSite.z< -61. && bankSite.z> -393.;
   if(promenade){
    float along=abs(mod(block+2.5,6.)-3.);
    float across=abs(vMapUv.y-.211)*2.6;
    vec2 pixel=min(fwidth(vec2(block,vMapUv.y*2.6))*.44,vec2(.15,.06));
    vec2 stud=1.-smoothstep(vec2(.158,.038)-pixel,vec2(.167,.045)+pixel,vec2(along,across));
    float metal=(1.-smoothstep(.18,.195+pixel.x,along))*(1.-smoothstep(.052,.061+pixel.y,across));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.098,.062),metal*crisp);
    float lens=stud.x*stud.y*crisp;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.52,.43),lens);
    float spill=1./(1.+along*along*10.+across*across*19.);
    totalEmissiveRadiance+=vec3(1.,.625,.28)*bankNight*(lens*2.35+spill*.085);
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.67,.71),snow*top*.78);`
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
   roughnessFactor=mix(.86,.42,rain);`
        )
  }
  edge.build(scene, coping, false, true, '湖岸 · 水痕与护岸石')
  // Keep the StandardMaterial, real lake footprint and metallic marker for the
  // static Blender exporter. WebGL substitutes a single-pass water shader.
  const material = mat({ color: 0xb8d2d0, roughness: 0.23, metalness: 0.38 })
  const water = surface.build(scene, material, false, false, '校园水面')
  const geom = water.geometry.clone().rotateX(Math.PI / 2)
  const lake = new Reflector(geom, { textureWidth: 768, textureHeight: 432, multisample: 0, clipBias: 0.001 })
  lake.rotation.x = -Math.PI / 2
  lake.position.y = 0.004
  const u = lake.material.uniforms
  u.time = { value: 0 }
  const library = scene.getObjectByName('工大魔方 · 图书馆')?.position
  const fx = {
    librarySite: { value: new T.Vector2(library?.x ?? -147, library?.z ?? -451) },
    time: u.time,
    keyDir: d.weather.keyDir || { value: new T.Vector3(0, 1, 0) },
    midnight: d.weather.midnight || { value: 0 },
    wind: d.weather.wind || { value: 0.28 },
    rain: d.weather.rain,
    snow: d.weather.snow,
    evening: { value: 0 },
    hasMirror: { value: 0 },
    slopeMap: { value: windTexture(d.trees) },
    bankMap: { value: shoreline(d, lights) },
    skyScale: { value: d.tex.skyDay?.userData?.probe ? 1.6 : 1 },
    openSky: { value: d.tex.skyDay },
    skyYaw: { value: 0 },
    mirrorMap: u.tDiffuse,
    lakeMatrix: u.textureMatrix,
  }
  d.slopeMap = fx.slopeMap
  material.customProgramCacheKey = () => 'campus-lake-water'
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, fx)
    s.vertexShader = vertex
    s.fragmentShader = fragment
  }
  // Keep the existing Reflector as an early camera pass only. The opaque lake
  // shader samples its last completed render target, avoiding a second blend
  // over the entire lake. Never sample an active framebuffer during its update.
  lake.renderOrder = -1
  lake.material.colorWrite = false
  lake.material.depthWrite = false
  geom.setDrawRange(0, 0)
  const render = lake.onBeforeRender
  let last = -Infinity,
    lastSky = '',
    lastYaw = new T.Quaternion()
  const lastEye = new T.Vector3()
  lake.onBeforeRender = function (...args) {
    const now = performance.now()
    const eye = args[2],
      sky = lake.userData.sky
    if (
      !lake.userData.refresh &&
      sky === lastSky &&
      now - last < (lake.userData.interval || 48) &&
      Math.abs(lastYaw.dot(eye.quaternion)) > 0.998 &&
      lastEye.distanceToSquared(eye.position) < 5
    )
      return
    water.visible = false
    try {
      render.apply(this, args)
      last = now
      lastSky = sky
      lastYaw.copy(eye.quaternion)
      lastEye.copy(eye.position)
      lake.userData.refresh = false
    } finally {
      water.visible = true
    }
  }
  water.onBeforeRender = (_, world, camera) => {
    fx.evening.value = world.environment === d.tex.warm && !d.weather.cloudOver.value ? 1 : 0
    fx.openSky.value = fx.evening.value ? d.tex.skyWarm : d.tex.skyDay
    fx.skyYaw.value = world.backgroundRotation.y
    fx.hasMirror.value = lake.visible && last > -Infinity ? lake.userData.mirrorWeight : 0
  }
  scene.add(lake)
  return lake
}

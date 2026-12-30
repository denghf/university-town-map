// Small local horizon map for lacquer and glazing. The sky is still lit by the
// world PMREM. We rasterize only the foreground occluders from campus geometry,
// never a second scene pass. R = daylight, G = canopy tint, B = night lights.
import * as T from 'three'
const { PI, sin, cos, sqrt, atan2, floor, min, max, abs } = Math
const W = 256,
  H = 80,
  scale = W / (2 * PI),
  horizon = 26,
  extent = 52
const xray = Float32Array.from({ length: W }, (_, i) => cos((i + 0.5) / scale))
const zray = Float32Array.from({ length: W }, (_, i) => sin((i + 0.5) / scale))
const row = (s) => horizon + (extent * s) / sqrt(1 + s * s)
const slope = Float32Array.from({ length: H }, (_, i) => {
  const y = (i + 0.5 - horizon) / extent
  return y / sqrt(max(0.0001, 1 - y * y))
})
const contexts = new WeakMap()
export function glazing(body, m) {
  let p = body
  while (p.parent) p = p.parent
  contexts.get(p)?.coat(m, 'clear')
}
function horizonMap(d) {
  const cells = new Map(),
    walls = [],
    sides = [],
    ranges = new Float32Array(W)
  const sheet = new Uint8Array(W * H * 8),
    raster = sheet.subarray(0, W * H * 4),
    previous = sheet.subarray(W * H * 4)
  const map = new T.DataTexture(sheet, W, H * 2)
  map.name = '校内车漆 · 局部环境'
  map.wrapS = T.RepeatWrapping
  map.magFilter = map.minFilter = T.LinearFilter
  const key = (x, z) => floor(x / 50) * 1000 + floor(z / 50)
  function add(x, z, h, r) {
    const id = key(x, z)
    if (!cells.has(id)) cells.set(id, [])
    cells.get(id).push({ x, z, h, r, d: 0 })
  }
  for (const [x, z, type, h] of d.trees) add(x, z, h, h * (type === 2 ? 0.238 : 0.311))
  for (const [x, z, a] of d.lights) add(x + sin(a) * 1.49, z + cos(a) * 1.49, 7.055, 0)
  for (const b of d.buildings) {
    const p = b.p,
      x = p.map((q) => q[0]),
      z = p.map((q) => q[1])
    walls.push({
      p,
      h: 3.67 * (b.levels || 5),
      x: min(...x) - 98,
      X: max(...x) + 98,
      z: min(...z) - 98,
      Z: max(...z) + 98,
    })
  }
  const sky = new Uint8Array(raster.length)
  for (let i = 0; i < sky.length; i += 4) {
    const v = floor(i / (W * 4))
    sky[i] = v < horizon ? 15 + v : 236 - (v - horizon) * 1.2
  }
  // Rasterize frontmost facades in cylindrical projection. The windows and
  // spandrels follow the building height, without storing any extra meshes.
  function edge(x, z, X, Z, h) {
    const a = X - x,
      b = Z - z,
      k = b * x - a * z
    if (abs(k) < 0.02) return
    const from = atan2(z, x) * scale,
      to = atan2(Z, X) * scale
    const width = to - from - W * floor((to - from) / W + 0.5)
    const start = floor(min(from, from + width) + 0.5),
      end = floor(max(from, from + width) + 0.5)
    for (let i = start; i < end; i++) {
      const u = i & (W - 1),
        dist = k / (xray[u] * b - zray[u] * a)
      if (dist < 0.5 || dist > ranges[u]) continue
      ranges[u] = dist
      const bottom = max(0, floor(row(-1.03 / dist))),
        top = min(H, floor(row((h - 1.03) / dist)))
      const span = abs(a) > abs(b) ? dist * xray[u] - x : dist * zray[u] - z
      const bay = abs(span) * 0.303,
        glass = bay - floor(bay) > 0.165
      for (let v = bottom; v < top; v++) {
        const y = (slope[v] * dist + 1.03) * 0.272,
          j = (v * W + u) * 4
        const pane = glass && y - floor(y) > 0.25 && y - floor(y) < 0.92
        raster[j] = pane ? 55 : 177
        raster[j + 2] = pane && (floor(bay) * 17 + floor(y) * 31) % 7 < 3 ? 97 : 0
      }
    }
  }
  function draw(x, z, reset) {
    previous.set(raster)
    raster.set(sky)
    ranges.fill(105)
    for (const b of walls)
      if (x >= b.x && x <= b.X && z >= b.z && z <= b.Z) {
        const p = b.p
        for (let i = 0, j = p.length - 1; i < p.length; j = i++)
          edge(p[j][0] - x, p[j][1] - z, p[i][0] - x, p[i][1] - z, b.h)
      }
    sides.length = 0
    const center = key(x, z)
    for (let k = -1; k <= 1; k++)
      for (let j = -1; j <= 1; j++) {
        const bucket = cells.get(center + k * 1000 + j)
        if (!bucket) continue
        for (const p of bucket) {
          p.d = (x - p.x) ** 2 + (z - p.z) ** 2
          if (p.d < 47 ** 2 && p.d > 1.6) sides.push(p)
        }
      }
    // Far to near, clipping each tree against the building depth profile.
    sides.sort((a, b) => b.d - a.d)
    for (const p of sides) {
      const range = sqrt(p.d),
        u0 = atan2(p.z - z, p.x - x) * scale
      const width = p.r ? max(1, atan2(p.r, range) * scale) : 1.65
      for (let i = floor(u0 - width); i <= u0 + width; i++) {
        const u = i & (W - 1),
          v0 = (i + 0.5 - u0) / width
        if (range > ranges[u] || abs(v0) > 1) continue
        const crown = p.r * sqrt(1 - v0 * v0)
        const top = floor(row((p.h - p.r - 1 + crown) / range))
        const low = floor(row((p.h - p.r - 1 - crown) / range))
        const trunk = abs(i + 0.5 - u0) < max(0.52, 4 / range)
        if (trunk)
          for (let y = max(0, floor(row(-1 / range))); y < low; y++) {
            const j = (y * W + u) * 4
            raster[j] = 16
            raster[j + 1] = raster[j + 2] = 0
          }
        if (p.r) {
          for (let y = low; y <= top; y++) {
            const j = (y * W + u) * 4,
              noise = ((i * 179 + y * 31) ^ (i * 53 + y * 107)) & 63
            if (noise < 7) continue
            raster[j] = 13 + noise * 0.58
            raster[j + 1] = 26 + noise
            raster[j + 2] = 0
          }
        } else
          for (let y = top - 1; y <= top + 1; y++) {
            const j = (y * W + u) * 4
            raster[j] = 170
            raster[j + 2] = 255 * (1 - 0.58 * abs(y - top)) * (1 - 0.62 * v0 * v0)
          }
      }
    }
    if (reset) previous.set(raster)
    map.needsUpdate = true
  }
  return { map, draw }
}

export function vehicleFinish(scene, d) {
  if (!d.weather?.clock) return null
  const { map, draw } = horizonMap(d),
    origins = new T.Vector4()
  const uniforms = {
    localHorizon: { value: map },
    horizonOrigins: { value: origins },
    horizonMix: { value: 1 },
    finishNight: d.weather.midnight,
    finishRain: d.weather.rain,
    finishCloud: d.weather.cloudOver,
  }
  let last = -Infinity,
    x0 = Infinity,
    z0 = Infinity
  function update(x, z, high) {
    if (high) return
    const time = d.weather.clock.value,
      d2 = (x - x0) ** 2 + (z - z0) ** 2
    if (d2 > 2.6 ** 2 && (time - last > 0.244 || d2 > 11 ** 2)) {
      const snap = d2 > 11 ** 2
      draw(x, z, snap)
      origins.set(x, z, snap ? x : x0, snap ? z : z0)
      x0 = x
      z0 = z
      last = snap ? time - 0.24 : time
    }
    uniforms.horizonMix.value = min(1, max(0, (time - last) * 4.3))
  }
  function coat(m, role) {
    const old = m.onBeforeCompile,
      key = m.customProgramCacheKey()
    m.customProgramCacheKey = () => key + '-campus-coat-' + role
    m.onBeforeCompile = function (shader, renderer) {
      old.call(this, shader, renderer)
      Object.assign(shader.uniforms, uniforms)
      shader.fragmentShader =
        header +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          shading(role) + '\n#include <opaque_fragment>'
        )
    }
  }
  const context = { update, coat }
  contexts.set(scene, context)
  const enamel = scene.getObjectByName('Wagon_2')?.material
  if (enamel) {
    enamel.roughness = 0.255
    // The two round headlights share one glTF material. Glass ribs and
    // the reflector bowl fit their original local centres and 99 mm radius.
    const lamp = scene.getObjectByName('Wagon_7').material
    lamp.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec2 optic;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    optic=(vec2(abs(position.x),position.y)-vec2(.66,.865))/.099;
   `
        )
      shader.fragmentShader =
        'varying vec2 optic;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    float radius=length(optic);
    float bulb=1.-smoothstep(.2,.44,radius);
    float lip=smoothstep(.72,.78,radius)*(1.-smoothstep(.83,.9,radius));
    float ribs=(.5+.5*cos(optic.x*41.))*(1.-smoothstep(.12,.42,fwidth(optic.x)));
    float gleam=1.-smoothstep(.0,.19,abs(optic.y-.41+optic.x*optic.x*.53));
    outgoingLight*=.26+.33*optic.y+.25*ribs+.55*lip+.68*bulb+.33*gleam;
    outgoingLight*=1.-.76*smoothstep(.86,.99,radius);
    #include <opaque_fragment>
   `
        )
    }
    coat(enamel, 'enamel')
    coat(scene.getObjectByName('Wagon_4').material, 'glass')
  }
  return context
}
const header = `
 uniform sampler2D localHorizon;
 uniform vec4 horizonOrigins;
 uniform float horizonMix,finishNight,finishRain,finishCloud;
 vec3 sampleCoat(vec3 dir,vec2 offset,float layer){
  vec3 ray=normalize(dir+vec3(offset.x,0.,offset.y)*.053);
  vec2 uv=vec2(atan(ray.z,ray.x)*.159154943,clamp(.1625+.325*ray.y,.005,.493)+layer);
  return texture2D(localHorizon,uv).rgb;
 }
`
function shading(role) {
  const fleet = role === 'fleet',
    clear = role === 'clear'
  return `
 float coatWindow=${fleet ? '1.-step(.001,abs(vFinish.x-.082))' : clear || role === 'glass' ? '1.' : '0.'};
 float coatMetal=${fleet ? '1.-step(.001,abs(vFinish.x-.187))' : role === 'enamel' ? '1.' : '0.'};
 float coatDistance=dot(vViewPosition,vViewPosition);
 if(coatDistance<23.*23.&&coatWindow+coatMetal>.5){
  vec3 coatRay=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
  vec2 coatSite=cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz;
  vec3 probe=sampleCoat(coatRay,coatSite-horizonOrigins.xy,0.);
  if(horizonMix<.999)probe=mix(sampleCoat(coatRay,coatSite-horizonOrigins.zw,.5),probe,horizonMix);
  float nightCover=smoothstep(.15,1.,finishNight);
  float air=1.-.39*finishCloud;
  vec3 sky=mix(vec3(.72,.85,1.03),vec3(1.1,.835,.68),smoothstep(.015,.129,finishNight));
  vec3 radiance=(sky*probe.r+vec3(.03,.226,.063)*probe.g)*air;
  radiance=mix(radiance,vec3(.043,.081,.144)*probe.r+vec3(1.22,.94,.53)*probe.b,nightCover);
  float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  float fresnel=edge*edge*edge*edge;
  float coatStrength=1.-smoothstep(12.*12.,23.*23.,coatDistance);
  vec3 baseLight=outgoingLight;
  ${
    clear
      ? `
   diffuseColor.a=clamp(diffuseColor.a+.185*fresnel+.046*finishCloud,.0,.8);
   outgoingLight=outgoingLight*(.42+.32*probe.r)+radiance*(.128+.37*fresnel);
  `
      : `
   float amount=mix(.052,.055,coatWindow)+fresnel*mix(.301,.185,coatWindow);
   amount*=1.+.12*finishRain;
   outgoingLight*=1.-(.13+.235*coatWindow)*(1.-probe.r);
   outgoingLight+=amount*radiance;
  `
  }
  outgoingLight=mix(baseLight,outgoingLight,coatStrength);
 }
 `
}

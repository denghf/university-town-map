// Shared, metric irradiance map. The red channel is sodium and warm LEDs,
// green is cool fill on the sports grounds, blue is facade uplighting.
// Localised lighting costs a single lookup at night, regardless of lamp count.
import { hill } from './relief.js'
import { station, fan } from './gpSite.js'
import * as T from 'three'
import { survey, stand, arena, library, gateX, gateZ, statue, piers, across } from './geo.js'
const { sin, cos, min, max, floor, ceil } = Math
export function lights(root) {
  const w = 1408,
    h = 1728,
    sx = 1344,
    sz = 4352
  const data = new Uint8Array(w * h * 4),
    points = []
  const lamp = new T.DataTexture(data, w, h)
  lamp.name = '中大 · 建筑泛光和道路照度'
  lamp.magFilter = lamp.minFilter = T.LinearFilter
  lamp.needsUpdate = true
  const night = { value: 0 }
  // Alpha stores the surface height for hill lights, in eighths of a
  // metre. Otherwise high trail lamps would go dark above the street datum.
  for (const q of survey.woods) {
    const w2 = q.nx * q.pitch,
      h2 = q.nz * q.pitch
    for (let j = 0; j < h2; j++)
      for (let i = 0; i < w2; i++) {
        const x = floor(q.x0) + i,
          z = floor(q.z0) + j
        data[4 * (x + sx + w * (z + sz)) + 3] = Math.round(8 * hill(x + 0.5, z + 0.5))
      }
  }
  function wash(x, z, rx, rz, energy, band = 0) {
    const a = x + sx - 0.5,
      b = z + sz - 0.5
    for (let j = max(0, floor(b - rz)); j < min(h, ceil(b + rz)); j++) {
      for (let i = max(0, floor(a - rx)); i < min(w, ceil(a + rx)); i++) {
        const q = ((i - a) / rx) ** 2 + ((j - b) / rz) ** 2
        if (q >= 1) continue
        const at = 4 * (i + w * j) + band
        data[at] = min(255, Math.round(data[at] + (energy * 255 * (1 - q) ** 2) / (1 + q * 4)))
      }
    }
  }
  function glint(x, y, z, diameter, heat = 1) {
    points.push(x, y, z, diameter, heat)
  }
  for (const [x, z, a] of survey.lamps) {
    wash(x + 3.1 * sin(a), z - 3.1 * cos(a), 17.8, 17.8, 1.14)
    glint(x + 1.79 * sin(a), 5.75, z - 1.79 * cos(a), 3.1)
  }
  for (const [x, z] of survey.boards) wash(x, z, 4.9, 4.9, 0.76)
  for (const [x, z, , shelter] of survey.racks) if (shelter) wash(x, z, 6.38, 5.75, 0.81)
  for (const gate of survey.portals) {
    wash(gate.x, gate.z, 10.6, 10.6, 0.86)
    for (let i = 0; i < 2; i++) {
      const u = (i ? 1 : -1) * gate.widths[i]
      const x = gate.x + cos(gate.a) * u,
        z = gate.z - sin(gate.a) * u
      wash(x, z, 6.47, 6.47, 1.03)
      if (!gate.booth) glint(x, 3.5, z, 1.6)
    }
  }
  for (const [lo, hi, a] of fan) {
    for (const [r, gain] of [
      [21, 0.393],
      [32.58, 0.573],
      [46.97, 0.61],
    ]) {
      for (const az of [lo, hi]) {
        const [x, z] = station(r, az)
        wash(x, z, 10.74, 10.74, gain, 2)
      }
    }
    wash(...station(48.36, a).slice(0, 2), 12.43, 12.43, 0.699, 2)
  }
  wash(-1057.08, -3399.13, 23.15, 23.15, 0.241, 1)
  wash(-1095.49, -3434.617, 15.83, 15.83, 0.81, 2)
  for (let j = -8; j <= 8; j++) {
    const z = stand.z + 6.88 * j
    wash(stand.x - 14.3, z, 9.5, 7.55, 0.314, 1)
    wash(stand.x - 22.54, z, 9.41, 8, 0.584)
  }
  for (const q of survey.tracks) {
    const [a, b, r, t] = q.bounds,
      x = (a + r) * 0.5,
      z = (b + t) * 0.5
    wash(x, z, r - a, (t - b) * 0.85, 0.49, 1)
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const u = x + s * ((r - a) * 0.5 + 1.65),
          v = z + k * 61.6
        wash(x + s * 30, z + k * 45, 54, 57, 0.73, 1)
        glint(u, 18.1, v - k * 0.36, 10.7, 0)
      }
  }
  for (const q of survey.courts) if (q.sport !== 'soccer') wash(...q.c, 21, 32, 0.28, 1)
  for (const s of [-1, 1]) {
    for (const u of piers) {
      wash(gateX + u, gateZ + s * 2.62, 2.7, 4.8, 1.23, 2)
      glint(gateX + u, 1.001, gateZ + s * 4.29, 0.97)
    }
    for (const { x, z } of [library, arena]) {
      const Y = z + (x === arena.x ? -38.48 : 0)
      wash(x + s * 8.79, Y - 6.87, 14, 16, 0.74)
      for (let k = 0; k < 6; k++) wash(x + s * (2.1 + 7.32 * k), Y + 1.16, 7.71, 8.8, 0.61, 2)
    }
    for (let j = -4; j <= 9; j++) {
      const [x, z] = across(s * 3.21, j * 5)
      wash(x, z, 6.5, 6.5, 0.73, 1)
    }
  }
  wash(gateX, gateZ, 16.8, 9, 0.44, 2)
  wash(gateX, gateZ - 1, 26, 16, 0.52)
  wash(...statue, 11, 11, 0.49)
  wash(...statue, 4.6, 4.6, 0.84, 2)
  wash(library.x, library.z + 17, 16.5, 21, 0.34)
  wash(arena.x, arena.z, 36, 45, 0.17, 1)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      wash(-667.4 + a * 15, -3517.6 + b * 14, 26, 36, 0.536, 1)
      glint(-667.4 + a * 28.89, 10.49, -3517.6 + b * 29.68, 3.76, 0)
    }
  const tex = { value: lamp },
    height = { value: 0 }
  const prepared = new WeakSet()
  function add(material) {
    if (prepared.has(material) || !material.isMeshStandardMaterial) return
    prepared.add(material)
    const compile = material.onBeforeCompile
    const key = material.customProgramCacheKey()
    material.onBeforeCompile = function (shader, renderer) {
      compile.call(this, shader, renderer)
      Object.assign(shader.uniforms, { eastNight: night, eastLight: tex })
      shader.vertexShader =
        'varying vec3 eastWorld;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n eastWorld=position;\n #ifdef USE_INSTANCING\n eastWorld=(instanceMatrix*vec4(position,1.)).xyz;\n #endif\n'
        )
      shader.fragmentShader =
        'varying vec3 eastWorld; uniform float eastNight; uniform sampler2D eastLight;\n' +
        shader.fragmentShader.replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
        if (eastNight>.001) {
          vec4 sampleLux=texture2D(eastLight,(eastWorld.xz+vec2(1344.,4352.))/vec2(1408.,1728.));
          float altitude=max(0.,eastWorld.y-31.875*sampleLux.a);
          float lamps=sampleLux.r*(1.-smoothstep(2.,9.3,altitude));
          float field=sampleLux.g*(1.-smoothstep(3.,14.,altitude));
          float uplight=sampleLux.b*(.36+.64*smoothstep(.3,1.95,altitude))*(1.-.69*smoothstep(1.7,26.,altitude));
          vec3 irradiance=vec3(.95,.687,.35)*lamps+vec3(.55,.70,.84)*field+vec3(.97,.72,.45)*uplight;
          totalEmissiveRadiance+=irradiance*eastNight*(diffuseColor.rgb+.026);
        }
      `
        )
    }
    material.customProgramCacheKey = () => key + '-east-flood'
  }
  // Lens diffusion is depth-tested. Hide a light behind the building it sits
  // on and fade it at very close range to keep first-person walking clear.
  function finish() {
    const a = new T.InterleavedBuffer(new Float32Array(points), 5)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.InterleavedBufferAttribute(a, 3, 0))
    g.setAttribute('spec', new T.InterleavedBufferAttribute(a, 2, 3))
    g.computeBoundingSphere()
    const effects = new T.Points(
      g,
      new T.ShaderMaterial({
        uniforms: { night, height },
        blending: T.AdditiveBlending,
        depthTest: true,
        transparent: true,
        depthWrite: false,
        vertexShader: `attribute vec2 spec;
        uniform float height;
        varying vec2 power;
        void main(){
          vec4 mv=modelViewMatrix*vec4(position,1.);
          float d=length(mv.xyz);
          power=vec2(spec.y,smoothstep(.72,4.9,d)*(1.-smoothstep(188.,351.,d)));
          gl_Position=projectionMatrix*mv;
          gl_PointSize=clamp(height*.5*spec.x*projectionMatrix[1][1]/max(1.,-mv.z),1.,143.);
        }`,
        fragmentShader: `uniform float night;
        varying vec2 power;
        void main(){
          float r=2.*length(gl_PointCoord-vec2(.5));
          float halo=exp(-5.2*r)*.39+.73*exp(-265.*r*r);
          vec3 tint=mix(vec3(.55,.86,1.),vec3(1.,.782,.478),power.x);
          gl_FragColor=vec4(tint,night*power.y*halo);
        }`,
      })
    )
    const v = new T.Vector2()
    effects.name = '校园夜景 · 灯晕'
    effects.visible = false
    effects.onBeforeRender = (renderer) => {
      height.value = renderer.getDrawingBufferSize(v).y
    }
    root.add(effects)
    return (value) => {
      effects.visible = value > 0
      night.value = value
    }
  }
  return { add, finish, wash, glint }
}

// Low shoreline profiles, built once on the first flight. Only nearby spans
// have 3D handrails, riprap and rushes. All coordinates are world metres.
import * as T from 'three'
import { Batch, random } from './geometry.js'
const { min, max, hypot, cos, sin, floor, ceil, abs } = Math
const point = (a, s, y) => [a.x + a.u * s, y, a.z + a.v * s]
const mix = (a, b, t) => ({
  x: a.x + (b.x - a.x) * t,
  z: a.z + (b.z - a.z) * t,
  u: a.u + (b.u - a.u) * t,
  v: a.v + (b.v - a.v) * t,
})
function walk(region, visit) {
  // The outer rings run clockwise and islands counterclockwise in XZ.
  // Thus the dry normal of both is (-dz,dx). Limit mitres at sharp inlets.
  for (const id of [0, 32])
    for (const [island, ring] of region.water[id].entries()) {
      const n = ring.length / 2,
        p = Array.from({ length: n }, (_, i) => ({ x: ring[i * 2], z: ring[i * 2 + 1] }))
      const ns = p.map((a, i) => {
        const b = p[(i + 1) % n],
          dx = b.x - a.x,
          dz = b.z - a.z,
          len = hypot(dx, dz) || 1
        return [-dz / len, dx / len]
      })
      for (let i = 0; i < n; i++) {
        const [u, v] = ns[(i + n - 1) % n],
          [w, h] = ns[i],
          m = max(0.93, 1 + u * w + v * h)
        p[i].u = (u + w) / m
        p[i].v = (v + h) / m
      }
      for (let i = 0; i < n; i++) {
        const a = p[i],
          b = p[(i + 1) % n]
        if (
          id === 0 &&
          (min(a.z, b.z) > 1440 || max(a.x, b.x) < -2710 || min(a.x, b.x) > 1700 || max(a.z, b.z) < -1450)
        )
          continue
        const l = hypot(a.x - b.x, a.z - b.z),
          count = ceil(l / 22)
        for (let j = 0; j < count; j++)
          visit(mix(a, b, j / count), mix(a, b, (j + 1) / count), l / count, island !== 0, id === 32)
      }
    }
}
export function riverBankHeights(region, line) {
  const busy = obstructions(region)
  walk(region, (a, b, l) => {
    if (l < 0.3 || busy(a, b)) return
    const [x, , z] = point(a, 3, 0),
      [u, , v] = point(b, 3, 0)
    line(x, z, u, v, 5.1, 2.12)
  })
}
function obstructions(region) {
  const grid = new Map()
  for (const [width, y, path] of region.roads) {
    const pad = width * 0.5 + (y ? 9 : 6.6)
    for (let i = 2; i < path.length; i += 2) {
      const x = path[i - 2],
        z = path[i - 1],
        a = path[i],
        b = path[i + 1],
        dx = a - x,
        dz = b - z
      const seg = { x, z, dx, dz, r: pad * pad, l: 1 / max(0.01, dx * dx + dz * dz) }
      const e = pad + 13
      for (let p = floor((min(x, a) - e) / 64); p <= floor((max(x, a) + e) / 64); p++)
        for (let q = floor((min(z, b) - e) / 64); q <= floor((max(z, b) + e) / 64); q++) {
          const key = p + 256 * q
          if (!grid.has(key)) grid.set(key, [])
          grid.get(key).push(seg)
        }
    }
  }
  return (a, b) => {
    const list = grid.get(floor((a.x + b.x) / 128) + 256 * floor((a.z + b.z) / 128))
    if (!list) return false
    for (const { x, z, dx, dz, l, r } of list)
      for (let k = 0; k <= 4; k++) {
        const u = a.x + (b.x - a.x) * k * 0.25 - x,
          v = a.z + (b.z - a.z) * k * 0.25 - z,
          t = min(1, max(0, (u * dx + v * dz) * l))
        if ((u - t * dx) ** 2 + (v - t * dz) ** 2 < r) return true
      }
    return false
  }
}
// UV distances in metres. Negative U marks dressed stone for the shared
// shader. Tide stain is geometry so the band remains visible in the distance.
function profile(out, a, b, len, levels) {
  for (let i = 1; i < levels.length; i++) {
    const [s, y] = levels[i - 1],
      [t, h, c, faced] = levels[i]
    out.quad(point(a, s, y), point(a, t, h), point(b, t, h), point(b, s, y), c)
    out.uv.length -= 8
    const v = hypot(t - s, h - y),
      u = faced ? -len : len
    out.uv.push(0, 0, 0, v, u, v, u, 0)
  }
}
// Three unique vertices for a grass blade or end cap, without degenerate
// quads: these make up most of the triangle count at the lake.
function tri(b, p, q, r, hex) {
  const n = b.p.length / 3,
    c = new T.Color(hex)
  b.p.push(...p, ...q, ...r)
  b.ii.push(n, n + 1, n + 2)
  b.uv.push(0, 0, 0, 1, 1, 1)
  for (let i = 0; i < 3; i++) b.c.push(c.r, c.g, c.b)
}
const embankment = [
  [0, 0.025],
  [0.035, 0.235, 0x36443b],
  [0.095, 0.36, 0x636957],
  [0.31, 0.855, 0xa79880, 1],
  [0.31, 0.92, 0x685d4e],
  [0.29, 1.005, 0xe1d4bf],
  [0.84, 1.005, 0xd1c4ac, 1],
  [0.84, 0.945, 0x7b7466],
  [1.15, 0.945, 0x80796a],
  [3.88, 0.945, 0xcdbdab, 1],
  [4.03, 0.945, 0xe9d9bb],
  [4.26, 0.91, 0x7a8553],
  [5.8, 0.032, 0x647b3d],
  [6.2, -0.035, 0x445d36],
]
const marsh = [
  [0, 0.023],
  [0.34, 0.19, 0x424937],
  [0.73, 0.282, 0x7b7251],
  [1.36, 0.39, 0x949974],
  [2.13, 0.446, 0x627936],
  [2.82, 0.405, 0x849348],
  [3.45, 0.39, 0x617e40],
  [4.6, -0.025, 0x617836],
]
const ecological = [
  [0, 0.02],
  [0.42, 0.21, 0x52513d],
  [1.06, 0.34, 0x827a5b],
  [1.68, 0.345, 0x61813d],
  [1.68, 0.502, 0x5e6453],
  [2.8, 0.502, 0x869c52],
  [2.8, 0.68, 0x68604d],
  [3.03, 0.68, 0xe5d7c7],
  [5.4, 0.68, 0xad5656],
  [5.6, 0.68, 0xeadbcd],
  [6.42, -0.026, 0x759447],
]
function cutoff(batch, a, shape, flip) {
  const foot = point(a, 2.5, -0.05)
  for (let i = 1; i < shape.length; i++) {
    const [p, q] = shape[i - 1],
      [s, t, c] = shape[i]
    const x = point(a, p, q),
      z = point(a, s, t)
    tri(batch, foot, flip ? x : z, flip ? z : x, c)
  }
}
function railing(b, a, d, len) {
  const n = max(1, Math.round(len / 2.96)),
    dark = 0x3c4540
  for (let i = 0; i < n; i++) {
    const c = mix(a, d, i / n)
    const [x, , z] = point(c, 0.553, 0)
    const w = point(c, 0.85, 0.959),
      v = point(c, 1.87, 0.959)
    const dx = ((d.x - a.x) * 0.05) / len,
      dz = ((d.z - a.z) * 0.05) / len
    b.quad(
      [w[0] - dx, 0.956, w[2] - dz],
      [w[0] + dx, 0.956, w[2] + dz],
      [v[0] + dx, 0.956, v[2] + dz],
      [v[0] - dx, 0.956, v[2] - dz],
      0x93826d
    )
    if (i === 0) {
      const marker = mix(a, d, 0.024)
      b.quad(
        point(c, 0.52, 1.46),
        point(c, 0.52, 1.81),
        point(marker, 0.52, 1.81),
        point(marker, 0.52, 1.46),
        0xaf4324
      )
      b.quad(
        point(c, 0.513, 1.61),
        point(c, 0.513, 1.68),
        point(marker, 0.513, 1.68),
        point(marker, 0.513, 1.61),
        0xf1d9ba
      )
    }
    for (let i = 0; i < 2; i++) {
      const u = i * 0.057,
        t = 0.057 - u
      b.quad([x - u, 1, z - t], [x + u, 1, z + t], [x + u, 2, z + t], [x - u, 2, z - t], dark)
    }
  }
  for (const h of [1.33, 1.62, 1.98]) {
    const t = h > 1.9 ? 0.095 : 0.046
    b.quad(point(a, 0.55, h - t), point(a, 0.55, h), point(d, 0.55, h), point(d, 0.55, h - t), dark)
    b.quad(
      point(a, 0.55 - t * 0.5, h),
      point(a, 0.55 + t * 0.5, h),
      point(d, 0.55 + t * 0.5, h),
      point(d, 0.55 - t * 0.5, h),
      t > 0.05 ? 0xb5895c : 0x85877b
    )
  }
}
function growth(b, a, d, len, rng, shape) {
  const cliff = shape === embankment
  const count = ceil(len * (cliff ? 0.42 : 0.69))
  for (let j = 0; j < count; j++) {
    const t = (j + rng()) / count,
      c = mix(a, d, t)
    const cluster = sin(c.x * 0.147 + c.z * 0.137) + sin(c.x * 0.13 - c.z * 0.24)
    if (cliff && cluster < 0.31) continue
    const [x, , z] = point(c, cliff ? 0.01 : 0.22 + 0.22 * rng(), 0.112)
    const r = (0.16 + rng() * 0.35) * (cliff ? 0.8 : 1),
      h = 0.11 + r * (0.37 + rng() * 0.55)
    const color = [0x837863, 0x676755, 0x515648, 0x9c9279][floor(rng() * 4)]
    let p = [x + r, 0.046, z],
      q = [x + r * 0.33, h, z]
    const ridge = [x + r * 0.059, h * 1.08, z - r * 0.051]
    for (let k = 1; k <= 4; k++) {
      const u = cos(k * 1.57079633),
        v = sin(k * 1.57079633),
        w = k === 4 ? 1 : 0.76 + 0.51 * rng()
      const m = [x + u * r * w, 0.04, z + v * r * w],
        n = [x + u * r * 0.33, h * w, z + v * r * 0.33]
      b.quad(p, q, n, m, color)
      tri(b, q, ridge, n, color)
      p = m
      q = n
    }
    if (cliff || cluster + rng() < -0.13) continue
    const base = point(c, 0.53 + 0.81 * rng(), 0.212),
      tall = 0.57 + rng() * 0.88
    for (let i = 0; i < 8; i++) {
      const u = cos(i * 2.4),
        v = sin(i * 2.4),
        w = 0.12 + rng() * 0.31
      const ax = base[0] + u * w,
        az = base[2] + v * w,
        tip = [ax + u * 0.23, 0.35 + tall * (0.38 + 0.6 * rng()), az + v * 0.23]
      const width = 0.053 + rng() * 0.08
      tri(
        b,
        [ax - v * width, 0.2, az + u * width],
        [ax + v * width, 0.2, az - u * width],
        tip,
        [0x536b29, 0x71812f, 0xa3a448, 0x879840, 0x788443, 0x435f32, 0x62733c, 0xa69443][i]
      )
      if (i === 1) {
        const [x, y, z] = tip
        tri(
          b,
          [x - 0.035, y - 0.045, z],
          [x + 0.037, y - 0.045, z],
          [x + 0.042, y + 0.242, z + 0.069],
          0xceae7b
        )
      }
    }
  }
}
function material(fx) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.bankNoise = fx.grain
    s.vertexShader =
      'varying vec2 bankUv; varying vec2 bankWorld;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nbankUv=uv;bankWorld=position.xz;'
      )
    s.fragmentShader =
      'varying vec2 bankUv; varying vec2 bankWorld;uniform sampler2D bankNoise;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   float mottling=texture2D(bankNoise,bankWorld*.0035).r-.5;
   float fleck=texture2D(bankNoise,bankWorld*.045).r-.5;
   diffuseColor.rgb*=.94+mottling*.32+fleck*.25;
   if(bankUv.x<0.){
    vec2 p=bankUv*vec2(1.08,2.03);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 q=abs(fract(p)-.5);
    float joint=max(q.y,q.x);
    float patina=texture2D(bankNoise,floor(p)*.041).r;
    diffuseColor.rgb*=(.86+.26*patina)*(1.-.35*smoothstep(.459,.49,joint));
   }
  `
      )
  }
  return m
}
export function riverBank(root, region, fx) {
  const busy = obstructions(region),
    parts = new Map(),
    ribbons = new Map(),
    m = material(fx)
  let prev = null,
    seed = 714
  walk(region, (a, b, l, isle, lake) => {
    if (l < 0.3 || busy(a, b)) {
      if (prev) cutoff(prev.stone, prev.b, prev.shape, true)
      prev = null
      return
    }
    const shape = isle ? marsh : lake ? ecological : embankment
    const zone = floor((a.x + b.x) / 1180) + floor((a.z + b.z) / 1180) * 256
    if (!ribbons.has(zone)) ribbons.set(zone, new Batch())
    const stone = ribbons.get(zone)
    if (!prev || prev.b.x !== a.x || prev.b.z !== a.z || prev.shape !== shape) {
      if (prev) cutoff(prev.stone, prev.b, prev.shape, true)
      cutoff(stone, a, shape, false)
    }
    profile(stone, a, b, l, shape)
    const key = floor((a.x + b.x) / 300) + floor((a.z + b.z) / 300) * 256
    if (!parts.has(key))
      parts.set(key, {
        x: floor((a.x + b.x) / 300) * 150 + 75,
        z: floor((a.z + b.z) / 300) * 150 + 75,
        spans: [],
      })
    parts.get(key).spans.push([a, b, l, shape, ++seed])
    prev = { shape, b, stone }
  })
  if (prev) cutoff(prev.stone, prev.b, prev.shape, true)
  const bands = []
  for (const stone of ribbons.values()) {
    const mesh = stone.build(root, m, false, false, '水岸 · 驳岸与碧道')
    mesh.geometry.computeBoundingBox()
    bands.push([mesh, mesh.geometry.boundingBox])
  }
  let px = Infinity,
    pz = Infinity,
    economy = false
  function update(x, z, low) {
    if (abs(x - px) + abs(z - pz) < 16 && low === economy) return
    px = x
    pz = z
    economy = low
    const reach = low ? 520 : 880
    for (const [band, b] of bands) {
      band.visible = x > b.min.x - reach && x < b.max.x + reach && z > b.min.z - reach && z < b.max.z + reach
    }
    for (const part of parts.values()) {
      const range = hypot(max(0, abs(x - part.x) - 85), max(0, abs(z - part.z) - 85))
      const near = range < (low ? 52 : 99)
      if (near && !part.mesh) {
        const detail = new Batch()
        for (const [a, b, l, shape, seed] of part.spans) {
          if (shape === embankment) railing(detail, a, b, l)
          growth(detail, a, b, l, random(seed), shape)
        }
        part.mesh = detail.build(root, m, false, false, '水岸 · 护栏卵石与水草')
        if (part.mesh) part.mesh.updateMatrixWorld(true)
      }
      if (part.mesh) {
        part.mesh.visible = near
        if (range > 650) {
          part.mesh.geometry.dispose()
          root.remove(part.mesh)
          part.mesh = null
        }
      }
    }
  }
  return { update }
}

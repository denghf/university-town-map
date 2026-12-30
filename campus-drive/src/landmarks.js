// GDUT University Town. Construction from the 2024 planning sheet (9930141),
// the THAD construction photographs (160440), and the school anniversary gallery.
// Distances in metres. All horizontal coordinates use x east, z south.
import * as T from 'three'
import { colonnade } from './southColonnade.js'
import { stoneGeometry, stoneMaterial } from './southStone.js'
import { staticExterior } from './geometry.js'

const { sin, cos, PI, ceil } = Math
const ground = 0.06,
  stone = 0xcac2ae,
  ivory = 0xe2dfd5,
  white = 0xf7f8f0,
  cream = 0xe7ddc3,
  trim = 0x817766
const textureCache = {}
function surface(name) {
  if (textureCache[name]) return textureCache[name]
  const mask = name === 'shrub',
    granite = name === 'cladding'
  const n = 512,
    c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d'),
    pixels = ctx.createImageData(n, n)
  let seed = 8719631
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const noise = new Float32Array(n * n)
  for (let k = 1; k <= n; k *= 2) {
    const a = Float32Array.from({ length: k * k }, () => random() - 0.5)
    const amplitude = (mask ? 32 : 7) * (k === n ? 2 : 1)
    const g = (i, j) => a[(i % k) + (j % k) * k]
    for (let j = 0, p = 0; j < n; j++) {
      const y = (j * k) / n,
        v = y | 0,
        h = y - v
      for (let i = 0; i < n; i++) {
        const x = (i * k) / n,
          u = x | 0,
          w = x - u
        noise[p++] +=
          ((g(u, v) * (1 - w) + g(u + 1, v) * w) * (1 - h) +
            (g(u, v + 1) * (1 - w) + g(u + 1, v + 1) * w) * h) *
          amplitude
      }
    }
  }
  const tileH = granite ? 64 : 128
  const tiles = Float32Array.from({ length: 64 }, () => random() * 20)
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = (i / n) | 0,
      e = noise[i]
    let v = mask ? 201 : 244
    if (!mask) {
      if (y % tileH < 1.5 || x % 128 < 1.5) v -= granite ? 62 : 19
      v -= tiles[(x >> 7) + ((y / tileH) | 0) * 4] * (granite ? 1 : 0.45)
    }
    pixels.data[i * 4 + 0] = v + e
    pixels.data[i * 4 + 1] = v + e
    pixels.data[i * 4 + 2] = v + e
    pixels.data[i * 4 + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  t.wrapS = t.wrapT = T.RepeatWrapping
  return (textureCache[name] = t)
}
const materials = {}
function finishMat(key) {
  if (materials[key]) return materials[key]
  const opts = { vertexColors: true, roughness: 0.88 }
  if (key === 'lamp') {
    opts.emissive = 0xffe1b6
    opts.emissiveIntensity = 1.15
  }
  if (key === 'glass') {
    opts.roughness = 0.25
    opts.metalness = 0.18
    opts.emissive = 0x0c1621
  }
  if (key === 'metal') {
    opts.roughness = 0.46
    opts.metalness = 0.18
  }
  if (['paint', 'cladding', 'shrub'].includes(key)) opts.map = surface(key)
  if (key === 'flag') opts.side = T.DoubleSide
  if (key === 'cladding') {
    opts.roughness = 0.37
    opts.metalness = 0.13
  }
  const mat = new T.MeshStandardMaterial(opts)
  mat.name = 'GDUT ' + key
  return (materials[key] = mat)
}
// Build a single indexed mesh per surface type. Planar mapping uses metres
// so seams on adjoining slabs line up. Local contact occlusion is baked in.
function geometry(group, name) {
  const batches = {},
    rects = group.userData.rects
  let seed = 123457
  const rand = () => (seed = Math.imul(48271, seed) >>> 0) / 4294967296
  let cs = 1,
    sn = 0,
    ox = 0,
    oz = 0
  function frame(angle = 0, x = 0, z = 0) {
    cs = cos(angle)
    sn = sin(angle)
    ox = x
    oz = z
  }
  function xyz(x, y, z) {
    return [ox + x * cs + z * sn, y, oz + z * cs - x * sn]
  }
  function block(x1, z1, x2, z2) {
    const [x, , z] = xyz(x1, 0, z1),
      [u, , v] = xyz(x2, 0, z2)
    rects.push([Math.min(x, u), Math.min(z, v), Math.max(x, u), Math.max(z, v)])
  }
  const rgb = new T.Color()
  function q(a, b, c, d, col, key = 'paint', shade = 1, uv) {
    const batch = (batches[key] ??= { p: [], c: [], i: [], uv: [] })
    const base = batch.p.length / 3
    batch.i.push(base, base + 1, base + 2, base, base + 2, base + 3)
    rgb.setHex(col)
    const side = Math.abs(a[0] - b[0]) < Math.abs(a[2] - b[2]),
      horizontal = Math.abs(b[1] - d[1]) < 0.001
    const size = key === 'shrub' ? 1.6 : key === 'cladding' ? 6 : 7.2
    for (let i = 0; i < 4; i++) {
      const [x, y, z] = [a, b, c, d][i]
      const atRoof = y > 4.52 && y < 5.0
      const ao = shade * (y < 0.51 ? 0.57 : atRoof ? 0.73 : 1) * (i < 2 ? (key === 'glass' ? 0.56 : 0.93) : 1)
      batch.p.push(...xyz(x, y, z))
      batch.c.push(rgb.r * ao, rgb.g * ao, rgb.b * ao)
      batch.uv.push(...(uv ? uv[i] : [(side ? z : x) / size, (horizontal ? (side ? x : z) : y) / size]))
    }
  }
  function box(x, y, z, w, h, d, col, key = 'paint', s = 1) {
    const A = x - w * 0.5,
      B = x + w * 0.5,
      C = y - h * 0.5,
      D = y + h * 0.5,
      E = z - d * 0.5,
      F = z + d * 0.5
    const a = [A, C, F],
      b = [B, C, F],
      c = [B, D, F],
      f = [A, D, F],
      g = [A, C, E],
      k = [B, C, E],
      l = [B, D, E],
      m = [A, D, E]
    q(a, b, c, f, col, key, s)
    q(k, g, m, l, col, key, s)
    q(b, k, l, c, col, key, s)
    q(g, a, f, m, col, key, s)
    q(f, c, l, m, col, key, s)
    q(g, k, b, a, col, key, s * 0.7)
  }
  function pillar(x, z, y0, y1, r, col = ivory, n = 12, key = 'paint', dark = 0.94) {
    const u = (i, y) => [x + r * sin((i * 2 * PI) / n), y, z + r * cos((i * 2 * PI) / n)]
    for (let i = 0; i < n; i++) q(u(i, y0), u(i + 1, y0), u(i + 1, y1), u(i, y1), col, key, dark)
  }
  function railing(x, y, z, len, col = white, h = 1.07, n = 4, spacing = 2.15) {
    for (let j = 1; j <= n; j++) box(x, y + (h * j) / n, z, len, 0.065, 0.061, col, 'metal')
    let N = ceil(len / spacing)
    for (let i = 0; i <= N; i++)
      box(x - len * 0.5 + (len * i) / N, y + h * 0.5, z, 0.072, h, 0.072, col, 'metal')
  }
  function steps(x, z, w, d, h = 5.3, rails = 3, base = ground) {
    const n = ceil(h / 0.16),
      step = h / n,
      dd = d / (n + 4)
    const [bx, , bz] = xyz(x, 0, z)
    ;(group.userData.flights ??= []).push({ x: bx, z: bz, w, d, h, cs, sn, dd, n, base: base - ground })
    for (let i = 0; i < n; i++) {
      let depth = dd * (i === Math.floor(n / 2) ? 5 : 1)
      const Z = z - i * dd - (i > Math.floor(n / 2) ? dd * 4 : 0) - depth / 2
      box(x, base + ((i + 1) * step) / 2, Z, w, (i + 1) * step, depth, 0x9b9992, 'cladding')
      box(x, base + (i + 1) * step - 0.019, Z + depth / 2, w, 0.04, 0.055, 0xccc8bb, 'metal')
    }
    if (base < 0.16) block(x - w / 2, z - d, x + w / 2, z)
    // Keep the V4 tread table stable and pass the actual rail centres to
    // the walking solver, including the rotated library entrances.
    const offsets = []
    ;(group.userData.stairRails ??= []).push(offsets)
    for (let j = 0; j < rails; j++) {
      const u = (w - 0.25) * (j / (rails - 1) - 0.5)
      offsets.push(u)
      const X = x + u
      for (let i = 0; i <= 8; i++) {
        let t = i / 8
        box(X, base + t * h + 0.53, z - d * t, 0.11, 1.1, 0.11, white, 'metal')
      }
      for (let i = 0; i < 4; i++) {
        const y = base + 0.29 + i * 0.268,
          b = 0.055,
          v = 0.038
        const a = [X - b, y - v, z],
          p = [X + b, y - v, z],
          u = [X + b, y + v, z],
          t = [X - b, y + v, z]
        const to = (pt) => [pt[0], pt[1] + h, pt[2] - d]
        q(t, u, to(u), to(t), white, 'metal')
        q(p, to(p), to(u), u, white, 'metal')
        q(a, t, to(t), to(a), white, 'metal')
      }
    }
  }
  function finish() {
    for (const [key, b] of Object.entries(batches)) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(b.c, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
      geo.setIndex(b.i)
      geo.computeVertexNormals()
      geo.computeBoundingSphere()
      const mesh = new T.Mesh(geo, finishMat(key))
      mesh.castShadow = key !== 'glass' && key !== 'lamp'
      mesh.receiveShadow = true
      mesh.name = name + ' / ' + key
      if (key === 'lamp' || key === 'shrub' || key === 'flag' || key === 'metal')
        mesh.userData.range = key === 'metal' ? 385 : 315
      group.add(mesh)
    }
  }
  return { q, box, frame, steps, railing, pillar, block, finish, rand }
}
// Small raised Chinese letters on the concrete fascia, as in the campus gallery.
function inscription(g, text, x, y, z, width = 0.72, h = 0.68, angle = 0) {
  const c = document.createElement('canvas')
  c.width = 150 * text.length
  c.height = 144
  const ctx = c.getContext('2d')
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 118px "PingFang SC","Microsoft Yahei",sans-serif'
  for (let i = 0; i < text.length; i++) {
    ctx.fillStyle = '#28221b'
    ctx.fillText(text[i], 18 + i * 150, 81)
    ctx.fillStyle = '#244a5f'
    ctx.fillText(text[i], 16 + i * 150, 75)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mesh = new T.Mesh(
    new T.PlaneGeometry(width * text.length, h),
    new T.MeshStandardMaterial({ map, alphaTest: 0.38 })
  )
  mesh.name = text + '标识'
  mesh.position.set(x, y, z)
  mesh.rotation.y = angle
  mesh.userData.range = 135
  mesh.receiveShadow = true
  g.add(mesh)
}
function flowerBox(G, x, y, z, width) {
  G.box(x, y + 0.16, z, width, 0.32, 0.45, stone)
  G.box(x, y + 0.355, z, width * 0.99, 0.32, 0.55, 0x466022, 'shrub')
  for (let i = 0; i < width * 4; i++) {
    const a = x + (G.rand() - 0.5) * width,
      b = y + 0.48 + G.rand() * 0.18,
      c = z + 0.16 + G.rand() * 0.18
    const w = 0.092 + G.rand() * 0.079,
      h = 0.071 + G.rand() * 0.061
    const tone = [0xce142a, 0xe53949, 0x851735, 0xfd3848][(G.rand() * 4) | 0]
    // Low foliage below a pair of arching flower clusters. Retain the
    // existing seed sequence so surrounding balconies do not change.
    const crown = width < 2 ? 3 : 1
    for (let j = 0; j < crown; j++) {
      const u = a + (j - 1) * w * 0.76,
        v = c + 0.06 * sin(i * 2 + j),
        tip = b + h * 0.46 * cos(i + j)
      const r = w * (0.61 + 0.22 * sin(j * 5 + i)),
        p = h * (0.79 + 0.17 * cos(i))
      G.q(
        [u - r, tip - p * 0.37, v],
        [u - r * 0.2, tip - p, v + 0.035],
        [u + r, tip + 0.025, v],
        [u + 0.035, tip + p, v - 0.025],
        tone,
        'shrub',
        1.22
      )
      G.q(
        [u - r, tip - p * 0.37, v],
        [u + r, tip + 0.025, v],
        [u + r * 0.65, tip + p * 0.6, v - 0.106],
        [u - r * 0.65, tip + p * 0.54, v - 0.125],
        tone,
        'shrub',
        1.32
      )
      if (width < 2) {
        G.q(
          [u - r, y + 0.42, v + 0.016],
          [u, y + 0.35, v + 0.038],
          [u + 0.05, tip, v],
          [u - 0.026, tip - 0.015, v],
          j === 1 ? 0x53662b : 0x637a24,
          'shrub'
        )
        G.q(
          [u - 0.034, tip + 0.01, v + 0.036],
          [u, tip - 0.026, v + 0.037],
          [u + 0.04, tip + 0.037, v + 0.033],
          [u + 0.009, tip + 0.07, v + 0.026],
          j === 0 ? 0xff6b51 : 0xf13c45,
          'shrub'
        )
      }
    }
  }
}
function root(name) {
  const g = new T.Group()
  g.name = name
  g.userData.rects = []
  return g
}
export function makeLibrary() {
  const group = root('工大魔方 · 图书馆')
  const { box, frame, steps, railing, block, finish, rand } = geometry(group, 'Library')
  block(-41, -41, 41, 41)
  // South, east, north, west. 8 built levels including two podium levels.
  // Each symbol = one bay. '.' glazed panels, '+' a deeply recessed terrace.
  const patterns = [
    ['...+..++..', '...+......', '.....+...+', '+...+..+.+', '+...+.....'],
    ['.......+..', '.+..++.+..', '....++....', '+.+.++.+..', '+........+'],
    ['..+...+..+', '.....+...+', '.+.++..+..', '...++...+.', '+...+.....'],
    ['..+..+...+', '.....+...+', '.+...++...', '+..+...+..', '+.+....+..'],
  ]
  const pal = [0xc3663c, 0xa2ad47, 0xd77f43, 0x96a5aa, 0x64645d, 0x9b562c]
  const windows = [0x496076, 0x516a82, 0x597284, 0x657c8a, 0x425469, 0x607485]
  const Y = 5.32
  box(0, Y - 0.29, 0, 81.8, 0.58, 81.8, ivory)
  box(0, 10.15, 0, 73, 0.63, 73, ivory)
  box(0, 5, 0, 59, 9.91, 59, 0x414541, 'glass', 0.6)
  box(0, 22, 0, 71, 23.8, 71, 0x2f343a, 'cladding')
  box(0, 35.95, 0, 81.7, 0.55, 81.7, 0x9c9e95)
  for (let k = 0; k < 4; k++) {
    frame((k * PI) / 2)
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 8.04
      // Perpendicular colonnades share the corner pier in the solid model.
      if (staticExterior) {
        if (i === 10) box(40.16, 6.7, 40.16, 1.34, 13.4, 1.34, ivory)
        else if (i) box(x, 6.7, 40.12, 1.26, 13.4, 1.26, ivory)
        if (i === 9) box(32.08, 5.21, 32.08, 1.16, 10.36, 1.16, ivory)
        else if (i > 1 && i < 9) box(x, 5.21, 32, 1, 10.36, 1, ivory)
      } else {
        box(x, 6.7, 40.12, 1.26, 13.4, 1.26, ivory)
        if (i && i !== 10) box(x, 5.21, 32, 1, 10.36, 1, ivory)
      }
    }
    for (let j = 0; j < 20; j++) {
      const X = (j - 9.5) * 2.75
      box(X, 2.26, 29.72, 2.72, 4.4, 0.32, 0x394845, 'glass')
      box(X - 1.355, 2.28, 29.93, 0.092, 4.43, 0.1, 0x989791, 'metal')
      box(X, 3.12, 29.93, 2.7, 0.105, 0.1, 0x9f9c94, 'metal')
      if (j % 2 === 0) box(X, 4.86, 34, 1.64, 0.11, 0.18, 0xefdb9e, 'lamp')
    }
    if (k === 1 || k === 3)
      for (let i = -1; i <= 1; i++) steps(i * 23, 55.55, i ? 9.3 : 13.3, 14.8, Y - ground, i ? 3 : 4)
    if (k === 0) {
      steps(0, 55.55, 12.1, 14.8, Y - ground)
      steps(-28.2, 55.55, 8.2, 14.8, Y - ground)
    }
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 8.1
      // Ground-floor reading hall, stone spandrels and entrance glazing.
      box(x, 7.75, 30.5, 8.05, 4.7, 0.24, 0x344148, 'glass')
      for (let j = -2; j <= 2; j++) box(x + 1.59 * j, 7.66, 30.73, 0.09, 4.35, 0.16, 0xb7b5aa, 'metal')
      for (let j = 0; j < 2; j++) box(x, 6.7 + 1.7 * j, 30.7, 8.1, 0.08, 0.22, 0xccc3b3, 'metal')
      if (k === 2 || i === 0 || i === 9) railing(x, Y, 40.21, 7.8)
      // Offset third-storey volumes give the suspended cube its silhouette.
      const isGlass = k === 1 ? i > 5 : k === 0 ? i < 4 : k === 3 ? i > 3 : i < 6
      if (isGlass) {
        box(x, 12.6, 38.26, 8.095, 4.87, 5.3, 0x475268, 'cladding')
        box(x, 12.91, 40.94, 8.07, 1.9, 0.12, 0x637585, 'glass')
      } else {
        box(x, 12.3, 32.24, 8.1, 4.65, 0.15, 0x38464d, 'glass')
        railing(x, 10.47, 35.85, 8.1, stone)
      }
      for (let j = 0; j < 5; j++) {
        const y = 14.72 + j * 4.19,
          open = patterns[k][j][i] === '+'
        if (open) {
          box(x, y + 2, 35.88, 8.08, 4.11, 0.21, 0x27343b, 'glass', 0.55)
          box(x, y - 0.04, 38.68, 8.12, 0.36, 6.13, 0x7a7661)
          box(x, y + 4.04, 38.44, 8.11, 0.2, 5.61, 0x8a7768)
          const col = pal[(i + j + k * 2) % pal.length]
          box(x, y + 0.13, 41.36, 8.45, 0.64, 2.2, col)
          railing(x, y + 0.42, 42.4, 8.45, col, 0.84, 3)
          for (let dir of [-1, 1]) box(x + dir * 4.15, y + 0.86, 41.27, 0.1, 1.1, 2.34, col, 'metal')
          continue
        }
        const col = [0x5d6d7a, 0x546879, 0x5a6878, 0x627581][Math.floor(rand() * 4)]
        box(x, y + 2.13, 38.37, 8.096, 4.18, 5.12, col, 'cladding', 0.93)
        const luminous = k === 1 && (j < 3 || i < 8)
        const h = luminous ? 2.55 : 1.06
        for (let f = 0; f < 5; f++) {
          const X = x + (f - 2) * 1.616
          box(X, y + 2.05, 40.97, 1.592, h, 0.15, windows[(rand() * 6) | 0], 'glass', luminous ? 1.47 : 1.12)
          if (luminous && rand() > 0.64) box(X, y + 2.68, 41.11, 1.53, 0.45, 0.1, 0xe0cfab, 'paint', 0.59)
          if (luminous) box(X + 0.785, y + 2.05, 41.1, 0.041, h, 0.13, 0x24343b, 'metal')
          if (rand() < 0.14) box(X, y + 1.8, 41.05, 1.56, 0.56, 0.15, 0x233745, 'glass', 0.71)
        }
        if (luminous) {
          box(x, y + 2.47, 41.09, 8, 0.075, 0.09, 0x26343a, 'metal')
          box(x, y + 1.67, 41.09, 8, 0.065, 0.09, 0x26343a, 'metal')
        }
      }
      box(x, 37.12, 39.1, 8.05, 2.22, 0.4, pal[(i + k) % 6], 'paint', 0.77)
      box(x, 37.5, 40.62, 0.12, 3.37, 0.19, 0x404544, 'metal')
    }
    for (let i = 0; i < 10; i++) box(0, 36.15 + i * 0.3, 40.84, 82, 0.13, 0.16, 0x354754, 'metal')
    // Recessed upper roof with square central skylight.
    box(0, 36.62, 11.5, 23, 0.66, 0.5, trim)
    for (let i = -4; i <= 4; i++) box(i * 2.5, 36.75, 5.6, 0.18, 0.3, 11.4, trim, 'metal')
  }
  frame()
  box(0, 36.51, 0, 23, 0.16, 23, 0x95b2c5, 'glass')
  inscription(group, '图书馆', 40.97, 5.04, -12.1, 0.6, 0.54, PI / 2)
  finish()
  return group
}

// Main entrance sculpted stone. Profile and taper traced by eye from the
// southern and southeastern views in GDUT's University Town photo album.
function stoneMarker(group, G) {
  const { box, block, pillar, rand } = G
  const X = 94,
    Z = -6.45
  box(X, 0.085, Z, 5.9, 0.17, 4, 0xc1ad8c, 'cladding')
  block(X - 2.94, Z - 2.01, X + 2.94, Z + 2.01)
  // Natural gravel bed, contact shadow and rose granite curb around the stone.
  for (const dir of [-1, 1]) {
    box(X, 0.165, Z + dir * 1.992, 5.93, 0.056, 0.092, 0xb88667)
    box(X + dir * 2.946, 0.165, Z, 0.086, 0.056, 3.98, 0xb88667)
  }
  for (let i = 0; i < 480; i++) {
    const a = X + (rand() - 0.5) * 5.68,
      b = Z + (rand() - 0.5) * 3.7,
      r = 0.02 + rand() * 0.052
    const y = 0.172 + rand() * 0.027,
      s = (a - X) ** 2 + 1.7 * (b - Z) ** 2
    // Preserve the seed when the solid gravel bed replaces these cards.
    const shade = s < 5 ? 0.43 : rand() * 0.7 + 0.61
    if (!staticExterior)
      G.q(
        [a - r, y, b],
        [a, y + 0.018, b + r],
        [a + r, y, b],
        [a, y + 0.023, b - r],
        0x9b7158,
        'cladding',
        shade
      )
  }
  const marker = new T.Mesh(stoneGeometry(), stoneMaterial())
  marker.userData.assetId = 'gdut/south-gate/name-stone'
  marker.userData.revision = 2
  marker.name = '校名石'
  marker.castShadow = marker.receiveShadow = true
  marker.position.set(X, 0, Z)
  marker.rotation.y = -0.24
  group.add(marker)
  for (let i of [-1, 1]) {
    const x = X + 2.42 * i,
      z = Z + 1.5
    pillar(x, z, 0.11, 0.44, 0.13, 0x313534, 10, 'metal')
    box(x, 0.43, z, 0.38, 0.24, 0.27, 0x3c3833, 'metal')
    box(x, 0.525, z - 0.101, 0.32, 0.063, 0.1, 0xede9d9, 'glass')
  }
}
function steppedGarden(G) {
  const { box, steps, q, railing, rand, block } = G
  const T = 5.72
  const treads = [
    [7, 23.45, -2],
    [39.9, 56.1, -4.3],
    [72.52, 88.68, -8],
    [105.92, 122.68, -15.9],
    [132.62, 145.1, -21.9],
  ]
  // Downhill lawn terraces between the staircase flights.
  for (let k = 0; k < treads.length; k++) {
    const [left, right, z] = treads[k]
    steps((left + right) / 2, z, right - left, 26 + z, T - ground, k === 4 ? 2 : 4)
    // Keep the handrails clear. Preserve the seeded layout of the garden
    // and balconies after removing six boxes with four flowers per stairway.
    if (k < 4) for (let i = 0; i < 6 * 4 * 6; i++) rand()
    if (!k) continue
    const [, a, zz] = treads[k - 1],
      b = left
    const colors = [0x415829, 0x7b9e34, 0x671d20, 0x91b638]
    const lawn = (x, t) => [
      x,
      ground + T * t + 0.09,
      zz + ((z - zz) * (x - a)) / (b - a) + (-26 - zz - ((z - zz) * (x - a)) / (b - a)) * t,
    ]
    const parts = [0, 0.27, 0.68, 0.83, 1]
    for (let i = 0; i < 4; i++) {
      const lo = parts[i],
        hi = parts[i + 1]
      q(lawn(a, lo), lawn(b, lo), lawn(b, hi), lawn(a, hi), colors[i], 'shrub')
      const count = 38
      for (let j = 0; j < count; j++) {
        const [X, Y, Z] = lawn(a + rand() * (b - a), lo + rand() * (hi - lo))
        const size = 0.08 + rand() * 0.09
        const off = [X + size, Y + 0.17, Z + size],
          mid = [X, Y + 0.19, Z]
        q([X - size, Y - 0.04, Z], [X + size, Y - 0.04, Z], off, mid, colors[i], 'shrub', 0.9 + rand() * 0.2)
        q(
          [X, Y - 0.02, Z + size],
          [X, Y - 0.02, Z - size],
          [X, Y + 0.21, Z - size],
          off,
          colors[i],
          'shrub',
          0.84 + rand() * 0.3
        )
      }
    }
    for (let x of [a, b]) {
      const bottom = lawn(x, 0),
        top = lawn(x, 1)
      const d = [x, 0, top[2]],
        n = [x, T, top[2]]
      q(bottom, d, n, top, stone)
      q(top, n, d, bottom, stone)
    }
    block(a, -26, b, z)
    railing((a + b) / 2, T, -26.04, b - a)
    if (k !== 3)
      for (let j = 1; j < 7; j++) {
        const x = a + ((b - a) * j) / 7
        box(x, T + 0.217, -26.5, 1.21, 0.44, 0.58, 0xf4ece0)
        box(x, T + 0.51, -26.5, 1.26, 0.25, 0.61, 0x6b7c1e, 'shrub')
        for (let u = 0; u < 6; u++)
          box(
            x + rand() - 0.51,
            T + 0.67 + rand() * 0.07,
            -26.4 + rand() * 0.25,
            0.23,
            0.18,
            0.24,
            rand() > 0.25 ? 0xc4242c : 0xff6f40,
            'shrub'
          )
      }
  }
}
function flags(G) {
  const { box, pillar, q } = G
  function pennant(x, z, top, w, h, tone, phase) {
    // Shallow pleats catch sunlight on both sides of each cloth panel.
    const at = (p, y) => [
      x - w * p,
      top + y * h - 0.075 * p * h + 0.045 * h * sin(p * 7 + phase + y),
      z + w * 0.069 * sin(p * 7 + phase + y) * p,
    ]
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 3; j++) {
        const a = i * 0.1,
          b = a + 0.1,
          u = j / 3,
          v = u + 1 / 3
        q(at(b, u), at(a, u), at(a, v), at(b, v), tone, 'flag')
      }
  }
  for (let e of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = 47.92 + e * (9.96 + i * 3.29)
      const z = -34.4 + i * 0.23
      box(x, 6.1, z, 0.98, 0.8, 0.94, 0x836652)
      pillar(x, z, 6.5, 17 - i * 0.22, 0.069, 0xefeee7, 8, 'metal')
      pennant(
        x,
        z,
        14.79 - i * 0.25,
        2.45,
        1.47,
        [0xfb2020, 0xe53624, 0xfada0e, 0xe356b1, 0x358ae5, 0x1fa662, 0x5eab49][i],
        i
      )
    }
  }
  // The tall mast on the central axis.
  box(48, 6.12, -42, 3.3, 0.8, 2.6, 0x77554b)
  pillar(48, -42, 6.42, 29.3, 0.115, 0xeeeeda, 14, 'metal')
  pennant(48, -42, 26.23, 4.3, 2.75, 0xf21b1f, 0)
  for (const [cx, cy, r] of [
    [-1, 1.99, 0.425],
    [-1.78, 2.62, 0.15],
    [-2.1, 2.26, 0.15],
    [-2.1, 1.82, 0.15],
    [-1.78, 1.43, 0.15],
  ]) {
    const p = (i, d = 1) => {
      const th = i * PI * 0.2,
        dx = cx + d * r * sin(th),
        dy = cy + d * r * cos(th)
      const f = -dx / 4.3,
        t = dy / 2.75
      return [
        48 + dx,
        26.23 + dy - 0.075 * f * 2.75 + 0.045 * 2.75 * sin(f * 7 + t),
        -41.925 + 0.2967 * sin(f * 7 + t) * f,
      ]
    }
    for (let i = 0; i < 10; i += 2) q(p(0, 0), p(i), p(i + 1, 0.42), p(i + 2), 0xffe839, 'flag')
  }
}
function southernBuildings(group) {
  const G = geometry(group, '南门'),
    { box, frame, block, pillar, railing } = G
  stoneMarker(group, G)
  steppedGarden(G)
  flags(G)
  // Platform cantilevers over the east to west road at z=-41.
  box(76, 5.34, -36, 138, 0.76, 20, 0xd3d0c7)
  box(48, 5.34, -76.6, 82, 0.76, 61.2, 0xd3d0c7)
  box(102, 5.34, -54.2, 26, 0.76, 16.4, ivory)
  for (let x of [7.8, 15.9, 24.1, 39.6, 55.9, 72.3, 88.5, 104.5, 121, 143]) {
    for (let z of [-29, -33, -50, -58]) {
      if (z < -46 && x > 89) continue
      pillar(x, z, 0, 5.04, 0.52, 0xbab6aa)
      block(x - 0.52, z - 0.52, x + 0.52, z + 0.52)
    }
  }
  // Elliptical conference hall above Qiushi Road.
  block(103.7, -106.8, 142, -70.7)
  block(117, -98, 146.8, -68)
  const X = 119.6,
    Z = -85.6,
    r = 27.6,
    k = 18.6,
    n = 48
  for (let i = 0; i < n; i++) {
    const f = (i * 2 * PI) / n,
      ex = X + r * sin(f),
      ez = Z + k * cos(f)
    const a = Math.atan2(k * sin(f), r * cos(f)),
      w = (Math.hypot(k * sin(f), r * cos(f)) * 2 * PI) / n + 0.15
    frame(a, ex, ez)
    for (let y of [5.45, 15.1]) {
      box(0, y, 0, w, 0.67, 6.52, cream)
      for (let j = 1; j < 4; j++) box(0, y + 0.3 + j * 0.27, 3.19, w, 0.075, 0.07, white, 'metal')
      box(0, y + 0.83, 3.19, 0.065, 1.07, 0.07, white, 'metal')
    }
    box(0, 10.3, -2.76, w, 8.97, 0.38, 0x406076, 'glass')
    box(0, 10.3, -2.5, 0.115, 8.97, 0.18, trim, 'metal')
    if (i % 2 === 0) {
      pillar(0, 1.92, 5.783, 14.9, 0.59, ivory)
      if (ex > 104) pillar(0, 1.92, 0, 5.11, 0.62, stone)
    }
  }
  frame()
  for (let y of [5.39, 15.1]) {
    // Horizontal ellipse fan.
    for (let i = 0; i < n; i += 2) {
      const p = (j) => [X + 27.05 * sin((j * 2 * PI) / n), y + 0.28, Z + 18.26 * cos((j * 2 * PI) / n)]
      G.q([X, y + 0.28, Z], p(i), p(i + 1), p(i + 2), stone)
      G.q([X, y - 0.28, Z], p(i + 2), p(i + 1), p(i), trim)
    }
  }
  box(124, 2.64, -85, 40, 5.26, 28, 0x625d56)
  // Gridded concrete soffits and tube fixtures lining the two crossing drives.
  for (let z = -58; z > -184; z -= 8.33) {
    if (z < -106.1 && z > -144.7) continue
    box(40.85, 4.856, z, 96.1, 0.22, 0.27, 0xafa89a)
    box(-1.9, 4.65, z - 2.52, 0.28, 0.13, 1.72, 0xefe9d6, 'lamp')
    box(-1.9, 4.76, z - 2.52, 0.31, 0.17, 1.81, 0x636158, 'metal')
    box(3.1, 4.65, z - 2.52, 0.28, 0.13, 1.72, 0xefe9d6, 'lamp')
    box(3.1, 4.76, z - 2.52, 0.31, 0.17, 1.81, 0x636158, 'metal')
  }
  for (let x = 8.5; x < 141; x += 8.2) {
    box(x, 4.841, -36, 0.32, 0.231, 19.96, 0xdfd8c7)
    for (let z of [-39.1, -44.15]) {
      box(x + 3, 4.77, z, 1.82, 0.19, 0.31, 0x65605d, 'metal')
      box(x + 3, 4.64, z, 1.72, 0.1, 0.29, 0xffd8a4, 'lamp')
    }
  }
  for (let x of [8.7, 25.6, 43.2, 58.1, 67.8, 82.2]) {
    box(x, 4.82, -77, 0.25, 0.3, 61, 0xc9c0ab)
    for (let z = -61; z > -108; z -= 15) box(x + 2, 4.68, z, 0.21, 0.16, 1.44, 0xffde94, 'lamp')
  }
  colonnade(G)
  for (let x of [10.98, 84.93]) {
    box(x, 9.63, -127, 8.65, 0.57, 113, cream)
    for (let d of [-1, 1]) {
      frame(PI / 2, x + d * 4.2, -127)
      railing(0, 9.92, 0, 113, white)
    }
    frame()
    G.steps(x, -54.13, 7.46, 16.44, 4.2, 2, 5.72)
  }

  G.finish()
}
function offices(group, X, Z, W, D, name) {
  const G = geometry(group, name),
    { box, frame, block, pillar, railing, rand } = G
  const bay = 8.2
  block(X - W / 2, Z - D / 2, -6.54, Z + D / 2)
  box(X - 6.9, 2.53, Z, W - 17.9, 5.02, D - 5.8, 0x5e625c, 'glass')
  box(X - 3, 14.53, Z, W - 15, 18.42, D - 9.2, 0x79746a, 'paint', 0.81)
  const height = 30.18
  box(X, 5.31, Z, W, 0.82, D, ivory)
  box(X, height, Z, W + 0.6, 0.72, D + 0.55, ivory)
  for (let i = 0; i < 4; i++) {
    const w = i % 2 ? D : W,
      z = i % 2 ? W / 2 : D / 2,
      n = Math.round(w / bay)
    frame((i * PI) / 2, X, Z)
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5 - n * 0.5) * w) / n
      const a = x - (w / n) * 0.5 + 0.82
      pillar(a, z - 1.01, 5.71, height - 0.32, 0.72, ivory, 14)
      const xGlobal = X + a * cos((i * PI) / 2) + (z - 1.02) * sin((i * PI) / 2)
      if (Math.abs(xGlobal) > 6.3) pillar(a, z - 1.01, 0, 5.3, 0.69, stone, 14)
    }
    for (let j = 0; j < 6; j++) {
      const y = 5.72 + j * 4
      const offset = i === 0 && j < 3 ? 2.5 : 0
      const relativeMargin = (i === 1 ? 5.2 : 4.2) + (i === 3 ? -0.67 : 0)
      const drops = i === 0 && j > 2 ? Math.min(1, (j - 2) * 0.41) : 0
      box(0, y - 0.365, z - 3 + offset * 0.5, w, 0.73, 6 + offset, cream)
      if (j < 5) railing(0, y, z + offset - 0.19, w, white, 1.04, 3, 4.1)
      else railing(0, y, z + offset - 0.19, w, stone, 1.04, 3, 4.1)
      const panelCount = Math.round((w - 10) / 2.12)
      for (let f = 0; f < panelCount; f++) {
        const x = ((f + 0.5 - panelCount * 0.5) * (w - 10)) / panelCount
        box(
          x,
          y + 1.95,
          z - relativeMargin,
          (w - 10) / panelCount - 0.06,
          3.73,
          0.17,
          rand() > 0.7 ? 0x506676 : (j + f * 7) % 5 === 0 ? 0x333f47 : 0x374c57,
          'glass',
          0.82 + drops * 0.12 + 0.11 * sin(f * 17.8 + j * 8.2 + i * 1.14)
        )
        if (rand() > 0.79) box(x, y + 2.9, z - relativeMargin + 0.12, 2, 0.82, 0.1, 0xd6ccad, 'paint', 0.7)
      }
      box(0, y + 2.67, z - relativeMargin + 0.23, w - 9, 0.08, 0.14, 0x202e3a, 'metal')
      box(0, y + 0.42, z - relativeMargin + 0.21, w - 10, 0.85, 0.59, 0x9b8770)
    }
    railing(0, height + 0.36, z, w, white, 0.85, 3, 4.2)
    if (i === 0 || i === 1) {
      // Narrow glazing and concrete kick plates along the two covered drives.
      const d = i === 1 ? W / 2 - 15.68 : D / 2 - 2.78,
        center = i === 1 ? 0 : -6.9
      const span = i === 1 ? D - 6 : W - 18,
        n = Math.floor(span / 2.75)
      for (let j = 0; j < n; j++) {
        const x = center + ((j + 0.5 - n / 2) * span) / n
        box(x, 2.38, d, span / n - 0.061, 4.3, 0.23, j % 4 === 0 ? 0x455353 : 0x35464e, 'glass')
        box(x - (span / n) * 0.5, 2.4, d + 0.14, 0.12, 4.8, 0.136, 0x766d61, 'metal')
        box(x, 3.5, d + 0.15, span / n, 0.084, 0.116, 0x737773, 'metal')
        if (j % 4 === 0) box(x, 3.92, d + 0.145, span / n - 0.21, 0.58, 0.113, 0xf4ce8d, 'paint', 0.59)
      }
      box(center, 0.41, d + 0.06, span, 0.82, 0.59, 0xab9f8d, 'cladding')
      box(center, 4.53, d + 0.15, span, 0.65, 0.43, 0xac9e86)
      if (i === 1) {
        for (let j = -2; j <= 2; j++) {
          const x = j * 8.15
          box(x, 2.46, d + 0.18, 0.84, 4.92, 0.52, 0xdbd8ca)
          box(x, 0.37, d + 0.19, 1.02, 0.74, 0.77, 0x9f9584, 'cladding')
        }
        for (let j = -2; j <= 2; j++)
          box(0, 1.8 + j * 0.255, d + 0.444, 0.39, 0.125, 0.12, j % 2 ? 0xffb417 : 0x171e21, 'metal')
      }
    }
  }
  frame()
  inscription(group, name, X + W / 2 - 3.31, 9.34, Z + D / 2 + 2.542)
  for (let j = 1; j < 4; j++) {
    for (let x = -34; x <= 35; x += 16) {
      const front = Z + D / 2 + 2.9
      flowerBox(G, X + x, 5.73 + j * 4, front, 6.9)
      box(X + x, 5.355 + j * 4, front, 7.2, 0.73, 1.08, cream)
    }
  }
  G.finish()
}
function extension(group) {
  const { box, frame, block, pillar, railing, finish } = geometry(group, '连廊')
  box(48.2, 5.34, -145.45, 81.8, 0.76, 77.7, ivory)
  box(77.1, 5.34, -304, 25.3, 0.76, 241.7, ivory)
  box(85.05, 9.63, -304, 8.76, 0.57, 241.7, cream)
  box(-20.1, 5.34, -125.3, 8.24, 0.76, 39.6, ivory)
  for (let x of [81.21, 89.1, 65.24]) {
    frame(PI / 2, x, -304)
    railing(0, x === 65.24 ? 5.72 : 9.92, 0, 241.6, ivory, 1.06, 3, 3.6)
    frame()
    for (let z = -188; z > -422; z -= 8.1) {
      const delta = Math.abs(((Math.abs(z) - 164 + 40) % 80) - 40)
      const down = Math.min(Math.abs(36 - delta), Math.abs(44 - delta)) > 4.9
      if (down && x !== 81.21 && x !== 65.24) {
        pillar(x, z, 0, 5, 0.57, stone)
        block(x - 0.57, z - 0.57, x + 0.57, z + 0.57)
      }
      if (x !== 65.24) {
        pillar(x, z, 5.72, 9.51, 0.56, ivory, 10)
        if (z > -201 || z < -398) continue
        if (Math.round(Math.abs(z) / 8) % 3 === 1) pillar(x, z, 9.91, 30, 0.65, ivory, 10)
      }
    }
    if (x !== 65.24) box(x, 30, -299, 0.84, 0.8, 200, cream)
  }
  for (let z = -202; z > -399; z -= 2.31) box(85.1, 30.11, z, 8.34, 0.5, 0.42, white)
  finish()
}
export function makeEntrance() {
  const group = root('广东工业大学 · 南门')
  southernBuildings(group)
  offices(group, -40, -80.3, 94, 51.2, '行政楼')
  offices(group, -40, -164, 94, 38.9, '综合楼')
  extension(group)
  return group
}

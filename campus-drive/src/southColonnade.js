// GDUT gate kit, revision 2. Units are metres. Keep the structural paint,
// cladding and metal batches in their original order for baked skylight.
import * as T from 'three'
import { Batch, canvasTex, detail, mat, random, staticExterior } from './geometry.js'
const { PI, sin, cos } = Math
const spans = [
  [-53.75, -70.8],
  [-78.8, -98.7],
  [-144.3, -163.8],
  [-175.4, -183.6],
]

// gdut/colonnade/grille. Start at the south fascia centre, extend north.
// The fascia, open slats and maintenance rails share the same pitch.
export function grille(G, x, y, start, end) {
  const depth = start - end
  const n = Math.round(depth / 2.2)
  for (let i = 0; i <= n; i++) {
    const edge = i === 0 || i === n
    G.box(
      x,
      y,
      start - (depth * i) / n,
      82.14,
      edge ? 1.06 : 0.63,
      0.44,
      edge ? 0xefece4 : 0xcdcdc7,
      'paint',
      edge ? 0.94 : 0.86
    )
  }
  for (let j = 0; j <= 40; j++)
    G.box(
      x - 39.8 + j * 2,
      y + 0.03,
      (start + end) / 2,
      0.39,
      0.94,
      depth,
      0xdad8d0,
      'paint',
      0.82 + 0.037 * sin(j * 15.3)
    )
  G.railing(x, y + 0.52, start, 82.1, 0xaaa599, 0.85, 3, 3)
}

// gdut/colonnade/pier. Circular sheet joints are anchored to the platform,
// not world axes. The same pattern works at every pillar rotation.
function pier(G, x, z) {
  const base = 5.71,
    top = 27.8
  const phase = sin(x * 12.1 + z * 7.26)
  const point = (j, y) => [x + 0.724 * sin((j * 2 * PI) / 16), y, z + 0.724 * cos((j * 2 * PI) / 16)]
  for (let i = 0; i < 16; i++) {
    const u = i / 16 + phase,
      v = (base - 6.2) / 11.16,
      w = (top - 6.2) / 11.16
    G.q(
      point(i, base),
      point(i + 1, base),
      point(i + 1, top),
      point(i, top),
      0xd7d3c9,
      'paint',
      0.89 + 0.035 * phase + 0.018 * sin(i * 1.51 + phase),
      [
        [u, v],
        [u + 0.0625, v],
        [u + 0.0625, w],
        [u, w],
      ]
    )
  }
  G.pillar(x, z, 27.78, 29.8, 0.598, 0x9e978a, 12)
  for (let j = 0; j < 8; j++) G.pillar(x, z, 6.2 + j * 2.79, 6.241 + j * 2.79, 0.756, 0x77776e, 16, 'metal')
  if (
    z < -59 &&
    Math.abs(z + 76) > 4 &&
    Math.abs(z + 124) > 5 &&
    Math.abs(z + 150) > 5 &&
    Math.abs(z + 183) > 4
  ) {
    G.pillar(x, z, 0, 5.08, 0.563, 0xb9b4a8)
    G.block(x - 0.6, z - 0.6, x + 0.6, z + 0.6)
  }
}
const columns = [7.65, 15.95, 22.3, 72.8, 79.25, 88.2]
const rows = [
  -54.3, -62.6, -70.9, -79.7, -88.7, -98.1, -106.2, -114.7, -123.5, -132.7, -144.3, -155, -163.6, -175.4,
  -183,
]
export function colonnade(G) {
  for (const [a, b] of spans) grille(G, 47.8, 30.08, a, b)
  for (const x of columns) {
    const short = x === 22.3 || x === 72.8
    G.box(x, 29.83, short ? -75.85 : -118.7, 0.81, 1.17, short ? 44.8 : 130.3, 0xbebcb3)
    for (const z of rows) {
      if (short && z < -99) continue
      pier(G, x, z)
    }
  }
}

// Restrict the chalky coating and faint runoff to this building. The base
// material is shared with other landmarks, so never edit its texture in place.
function finishConcrete(gate) {
  const paint = gate.getObjectByName('南门 / paint')
  const rnd = random(902811)
  const map = canvasTex(512, 512, (g) => {
    const w = g.canvas.width
    const image = g.createImageData(w, w)
    const streaks = Float32Array.from({ length: w }, () => rnd() ** 4 * 14)
    for (let j = 0, k = 0; j < w; j++) {
      for (let i = 0; i < w; i++, k += 4) {
        const x = i % 128,
          y = j % 128
        const tile = sin((i >> 7) * 3 + (j >> 7) * 7)
        const joint = x === 0 || y === 0 ? 59 : x === 1 || y === 1 ? -6 : 0
        const flow = (1 - y / 128) ** 3 * streaks[i]
        const v = 238 + rnd() * 11 + tile * 5 - joint - flow - 15 * Math.exp(-y * 0.18)
        image.data[k] = v
        image.data[k + 1] = v
        image.data[k + 2] = v - 1 + flow * 0.23
        image.data[k + 3] = 255
      }
    }
    g.putImageData(image, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  paint.material = paint.material.clone()
  paint.material.map = map
  paint.material.roughness = 0.76
  // Smooth only the circular jackets. The baked batches duplicate every
  // face corner, which otherwise makes the column read as a dodecagon.
  const { position, normal } = paint.geometry.attributes
  for (let i = 0; i < position.count; i += 4) {
    const height = position.getY(i + 2) - position.getY(i)
    const radius = Math.abs(height - 22.09) < 0.001 ? 0.724 : Math.abs(height - 5.04) < 0.001 ? 0.52 : 0
    if (!radius) continue
    const segments = radius === 0.724 ? 16 : 12
    const dx = position.getX(i + 1) - position.getX(i),
      dz = position.getZ(i + 1) - position.getZ(i)
    if (Math.abs(Math.hypot(dx, dz) - 2 * radius * sin(PI / segments)) > 0.001) continue
    const nx = normal.getX(i),
      nz = normal.getZ(i)
    for (let j = 0; j < 4; j++) {
      const a = ((j === 0 || j === 3 ? -1 : 1) * PI) / segments
      normal.setXYZ(i + j, nx * cos(a) + nz * sin(a), 0, nz * cos(a) - nx * sin(a))
    }
  }
  const tread = gate.getObjectByName('南门 / cladding')
  tread.material = tread.material.clone()
  tread.material.roughness = 0.71
  tread.material.metalness = 0.025
  gate.getObjectByName('南门 / metal').material = mat({
    name: 'GDUT metal',
    roughness: 0.39,
    metalness: 0.24,
  })
}

// Sloped and horizontal portions are separate extrusions. Each flange has
// a shallow bevel, never a new collider or a lower driving clearance.
function collar(b, x, z, y, radius, segments) {
  const at = (i, r, h) => [x + sin((i * 2 * PI) / segments) * r, y + h, z + cos((i * 2 * PI) / segments) * r]
  const ring = (r, bottom, R, top, tint) => {
    for (let j = 0; j < segments; j++)
      b.quad(at(j, r, bottom), at(j + 1, r, bottom), at(j + 1, R, top), at(j, R, top), tint)
  }
  ring(radius + 0.024, 0, radius + 0.024, 0.19, 0x888379)
  ring(radius + 0.024, 0.19, radius - 0.004, 0.218, 0xc4bfb1)
  ring(radius + 0.011, 0.218, radius + 0.011, 0.245, 0x64635d)
}

function stairFittings(b, flight) {
  const { x, z, w, h, d, dd, n, base } = flight,
    ground = 0.06 + base
  const middle = Math.floor(n / 2)
  const rails = w > 13 ? 4 : 2
  for (let i = 0; i < n; i++) {
    const y = ground + ((i + 1) * h) / n
    const front = z - (i + (i > middle ? 4 : 0)) * dd
    for (const [offset, width, tint] of [
      [0.052, 0.016, 0x494a49],
      [0.083, 0.013, 0x585754],
    ]) {
      const depth = front - offset
      if (staticExterior) b.box(x, y + 0.0006, depth, w - 0.043, 0.006, width, tint, 0, true)
      else b.strip([x - w / 2 + 0.022, depth], [x + w / 2 - 0.022, depth], width, y + 0.0036, tint)
    }
  }
  for (let j = 0; j < rails; j++) {
    const X = x + (w - 0.25) * (j / (rails - 1) - 0.5)
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        r = Math.floor(t * (n + 4) + 1e-4)
      const tread = r < middle ? r : Math.max(middle, r - 4)
      const floor = ground + (Math.min(n, tread + 1) * h) / n
      const position = z - d * t
      const rise = Math.max(0.056, ground + t * h - floor + 0.004)
      b.box(X, floor + rise * 0.5, position, 0.157, rise, 0.158, 0x858985, 0, true)
      b.box(X, floor + rise, position, 0.169, 0.027, 0.17, 0xbabdb8)
      b.box(X, ground + t * h + 1.056, position, 0.136, 0.105, 0.135, 0xcacbc6)
    }
    // Complete the open underside and front/back cut on each rail.
    for (let i = 0; i < 4; i++) {
      const y = ground + 0.29 + i * 0.268 - 0.038
      const l = X - 0.055,
        r = X + 0.055
      b.quad([l, y, z], [l, y + h, z - d], [r, y + h, z - d], [r, y, z], 0xa3a7a4)
      b.quad([l, y, z], [r, y, z], [r, y + 0.076, z], [l, y + 0.076, z], 0xc9ccc8)
      b.quad(
        [r, y + h, z - d],
        [l, y + h, z - d],
        [l, y + h + 0.076, z - d],
        [r, y + h + 0.076, z - d],
        0xb4b6b2
      )
    }
  }
}

export function colonnadeFinish(gate) {
  finishConcrete(gate)
  const b = new Batch()
  for (const x of columns) {
    for (const z of rows.slice(0, 6)) collar(b, x, z, 5.72, 0.724, 16)
  }
  for (const x of [7.8, 15.9, 24.1, 39.6, 55.9, 72.3, 88.5, 104.5, 121, 143]) {
    for (const z of [-29, -33, -50, -58]) {
      if (z < -46 && x > 89) continue
      collar(b, x, z, 0.042, 0.52, 12)
    }
  }
  // Folded metal drip edges define the two bands of the front grille.
  for (const [a, bz] of spans.slice(0, 2)) {
    for (const z of [a, bz]) {
      b.box(47.8, 29.54, z, 82.15, 0.072, 0.48, 0x847d72)
      b.box(47.8, 30.53, z, 82.15, 0.069, 0.481, 0xb3b1a9)
    }
  }
  for (const flight of gate.userData.flights) stairFittings(b, flight)
  const fittings = b.build(
    gate,
    mat({ name: 'GDUT gate fittings', metalness: 0.15, roughness: 0.54 }),
    false,
    true,
    '南门 · 柱脚与踏步'
  )
  detail(fittings, 74)
}

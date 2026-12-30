import { elevationKey } from './geoAtlas.js'
import { board } from './collegeShell.js'
import { face } from './pavilion.js'
import { chair, deskKit } from './conference.js'
import { chair as student, spines } from './books.js'
import { geoWing, studioBlocks } from './geoWingPlan.js'
import { groves, hill } from './relief.js'
import data from '../../data/sysu.json' with { type: 'json' }
const { PI, abs, max, min } = Math
const sides = [-1, 1]
const frame = 0x9a9f9e,
  blue = 0x3a6599,
  ink = 0x354448,
  wood = 0xb68e69,
  top = 0xe2ddce,
  white = 0xf3eee7
function print(paper, x, y, z, w, index, a = 0) {
  const f = face(x, z, a, w)
  const t = w / 3,
    r = w * 0.5,
    i = index % 4
  paper.quad(
    f.pos(-r, y, t),
    f.pos(r, y, t),
    f.pos(r, y, -t),
    f.pos(-r, y, -t),
    0xffffff,
    0.498,
    0.498,
    (i % 2) * 0.5 + 0.001,
    i < 2 ? 0.501 : 0.001
  )
}
function studio(g, t, y) {
  const { joinery, trim, fittings, lamps } = g
  const { x, z, w, n } = t
  const du = w / n
  joinery.box(x, y + 0.782, z, w, 0.081, 1.622, top)
  trim.box(x, y + 0.739, z, w - 0.083, 0.087, 1.646, frame)
  trim.box(x, y + 0.72, z, w - 0.046, 1.328, 0.085, frame)
  joinery.box(x, y + 0.97, z, w, 0.271, 0.113, blue)
  for (let k = 0; k <= n; k++) {
    const a = x + w * (k / n - 0.5)
    trim.box(a, y + 0.664, z, 0.068, 1.276, 1.407, frame)
    trim.box(a, y + 1.264, z, 0.063, 0.391, 0.119, 0xbcbfb8)
    if (k === n) break
    const u = a + du * 0.5
    joinery.box(u, y + 1.25, z, du - 0.064, 0.252, 0.108, 0xc4d2ce)
    trim.box(u, y + 1.392, z, du - 0.034, 0.062, 0.117, 0x777d7c)
    for (const s of sides) {
      for (let j = 0; j < 4; j++)
        fittings.box(u, y + 1.171 + 0.053 * j, z + s * 0.054, du - 0.07, 0.022, 0.02, 0x8a9d99)
      joinery.box(a + 0.047, y + 0.597, z + s * 0.508, 0.065, 0.952, 0.902, blue)
      const f = face(u, z, s > 0 ? 0 : PI, du)
      student(joinery, u, y, z + s * 1.086, s > 0 ? 0 : PI, (k + n + s + 11) % 3 ? 0x434550 : 0x698294)
      const h = y + 0.821
      if ((k + 3 * n + s) % 4 === 0) {
        print(g.paper, u, y + 0.826, z + s * 0.419, 0.78, k + (n % 3), f.dir)
        for (let j = 0; j < 3; j++)
          f.box(
            joinery,
            0.464,
            h + 0.035 + j * 0.058,
            0.31,
            0.164,
            0.06,
            0.234,
            [0x654b3f, 0x285e75, 0x968152][j]
          )
      } else {
        f.box(fittings, 0, h + 0.028, 0.283, 0.311, 0.084, 0.195, ink)
        f.box(trim, 0, h + 0.133, 0.29, 0.087, 0.217, 0.102, ink)
        f.box(fittings, 0, h + 0.31, 0.277, 0.538, 0.343, 0.071, 0x32393c)
        f.box(lamps, 0, h + 0.322, 0.314, 0.497, 0.281, 0.019, (k + n + s) % 3 ? 0x74a3ba : 0x43798b)
        f.box(fittings, -0.068, h + 0.014, 0.561, 0.422, 0.036, 0.172, 0x282d31)
        f.box(fittings, 0.244, h + 0.016, 0.566, 0.096, 0.046, 0.123, 0x47504c)
        for (let j = 0; j < 4; j++)
          f.box(
            fittings,
            -0.057 + 0.011 * j,
            h + 0.411 - j * 0.039,
            0.321,
            0.25 + 0.013 * j,
            0.016,
            0.019,
            0xceebee
          )
      }
    }
  }
}
function drawing(g, t, y) {
  const { joinery, trim, fittings, paper } = g
  const { x, z, w, n, q } = t
  const dx = w / n
  for (let k = 0; k < n; k++) {
    const a = x + dx * (k - (n - 1) * 0.5),
      f = face(a, z, q.s > 0 ? PI : 0)
    f.box(joinery, 0, y + 0.81, 0.097, dx - 0.073, 0.094, 0.922, wood)
    f.box(joinery, 0, y + 0.861, 0.097, dx - 0.106, 0.032, 0.898, 0xe9dfc2)
    for (const s of sides) {
      f.box(trim, s * (dx * 0.5 - 0.179), y + 0.412, 0.137, 0.071, 0.763, 0.623, frame)
      f.box(trim, s * (dx * 0.5 - 0.179), y + 0.113, 0.073, 0.107, 0.097, 0.857, ink)
    }
    student(joinery, a, y, z - 0.673 * q.s, q.s === 1 ? PI : 0, 0x504a42)
    print(paper, a, y + 0.884, z - 0.098 * q.s, 1.109, k, f.dir)
    f.box(fittings, dx * 0.5 - 0.141, y + 0.883, 0.129, 0.086, 0.024, 0.781, 0x8c7344)
    f.box(fittings, 0, y + 0.886, -0.297, dx - 0.089, 0.037, 0.045, 0x455456)
  }
}
function meeting(g, t, y) {
  conferenceWall(g, t, y)
  const { x, z, w } = t
  const f = face(x, z, 0)
  g.joinery.box(x, y + 0.797, z, w, 0.147, 2.306, 0x926146)
  g.joinery.box(x, y + 0.886, z, w - 0.041, 0.037, 2.216, 0xa57255)
  g.trim.box(x, y + 0.904, z, w - 0.266, 0.013, 0.46, 0x404545)
  for (const s of sides) {
    g.joinery.box(x + s * w * 0.366, y + 0.434, z, 0.284, 0.796, 1.726, 0x754432)
    for (let i = 0; i < 14; i++) {
      const u = ((i - 6.5) * w) / 14
      chair(g, x + u, y, z + s * 1.641, s === 1 ? PI : 0, 0x423833)
      deskKit(g, f, -s, u, y + 0.906, s * 0.816, i + 3)
    }
  }
}

function bookcase(g, t, y, layer, i) {
  const { x, z, d } = t
  g.joinery.box(x, y + 1.022, z, 0.687, 2.016, d, 0x86532e)
  for (const s of sides) {
    const f = face(x, z, (s * PI) / 2)
    f.pane(
      layer,
      -d * 0.5 + 0.081,
      d * 0.5 - 0.081,
      y + 0.124,
      y + 1.958,
      0.351,
      0xffffff,
      0.981,
      0.753,
      0,
      (i % 2) / 8
    )
    for (let j = -4; j <= 4; j++)
      f.box(g.joinery, (d * j) / 8, y + 1.029, 0.356, 0.076, 1.997, 0.096, 0x9f6b49)
    f.box(g.trim, 0, y + 0.184, 0.362, d - 0.068, 0.103, 0.107, 0x634734)
  }
  g.trim.box(x, y + 2.023, z, 0.868, 0.111, d + 0.127, 0x684539)
}
function pedestal(g, t, y, i) {
  const { x, z, w, d } = t
  g.joinery.box(x, y + 0.487, z, w - 0.274, 0.871, d - 0.257, wood)
  g.trim.box(x, y + 0.926, z, w - 0.127, 0.095, d - 0.176, ink)
  g.lobby.box(x, y + 0.98, z, w, 0.082, d, white)
  if (t.name === 'atlas') {
    print(g.paper, x, y + 1.024, z, 4.362, i)
    return
  }
  if (t.q.group.endsWith('B座')) urban(g, x, y + 1.026, z, i)
  else terrain(g, x, y + 1.026, z, i)
}

function terrain(g, x, y, z, i) {
  const q = groves[i % 4],
    n = 85,
    m = 48
  const pt = (u, v) => {
    const a = (u / n - 0.5) * 5.082,
      b = (v / m - 0.5) * 2.857
    const h = hill(q.x + a * 63, q.z + b * 63)
    return [x + a, y + 0.008 + h * 0.034, z + b]
  }
  g.lobby.box(x, y - 0.003, z, 5.091, 0.017, 2.868, 0x91ae88)
  const layer = g.relief
  const start = layer.p.length
  for (let j = 0; j < m; j++)
    for (let k = 0; k < n; k++) {
      const a = pt(k, j),
        b = pt(k + 1, j),
        c = pt(k, j + 1),
        d = pt(k + 1, j + 1)
      layer.tri(a, c, b, 0xffffff)
      layer.tri(b, c, d, 0xffffff)
    }
  for (let j = start; j < layer.p.length; j += 3) {
    layer.uv[(j * 2) / 3] = max(0, min(0.999, (layer.p[j + 1] - y - 0.008) / (0.034 * 18)))
    layer.uv[(j * 2) / 3 + 1] = 0.512
  }
  g.trim.box(x, y - 0.034, z + 1.439, 1.496, 0.062, 0.196, ink)
  g.trim.box(x, y - 0.084, z + 1.511, 1.592, 0.219, 0.171, ink)
  g.tag(q.name, x, y - 0.079, z + 1.599, 1.429, 0.197, 0, { color: '#f1ebe2' })
}

function urban(g, x, y, z, i) {
  const [u, v] = [
      [-502, -3859],
      [-946, -3597],
      [-550, -3501],
      [-684, -3071],
    ][i % 4],
    k = 0.009
  g.lobby.box(x, y + 0.017, z, 5.358, 0.044, 2.939, 0x8eaa8c)
  for (const q of data.buildings) {
    if (q.kind === 'link' || q.kind === 'works') continue
    const path = q.p.map(([X, Z]) => [(X - u) * k, (Z - v) * k])
    if (path.some(([a, b]) => abs(a) > 2.631 || abs(b) > 1.413)) continue
    const points = (p) => p.map(([a, b]) => [a + x, b + z])
    const holes = q.holes.map((p) => points(p.map(([a, b]) => [(a - u) * k, (b - v) * k])))
    const shape = { p: points(path), holes }
    g.lobby.prism(shape, y + 0.026, y + 0.038 + q.height * k, 0xe1d4c1, 0xe2b699)
  }
}
export function workroom(g, letter) {
  if (letter === 'C') g.relief = g.layer('四座山丘 · 等高线', elevationKey(g.kit), 98, false)
  wallDisplays(g, letter)
  const volumes = g.layer('地图文献书脊', spines(g.kit), 138, false)
  for (const [k, items] of studioBlocks.entries()) {
    const y = geoWing.ground(k)
    let seq = 0
    for (const q of items) {
      if (!q.q.group.endsWith(letter + '座')) continue
      switch (q.name) {
        case 'meeting':
          meeting(g, q, y)
          break
        case 'visitors':
          for (let j = 0; j < 16; j++) chair(g, q.x + (j - 7.5) * 0.837, y, q.z, 0, 0x343138)
          break
        case 'studio':
          studio(g, q, y)
          break
        case 'drawing':
          drawing(g, q, y)
          break
        case 'books':
          bookcase(g, q, y, volumes, seq++)
          break
        case 'atlas':
        case 'terrain':
          pedestal(g, q, y, seq++)
          break
      }
    }
  }
}

function conferenceWall(g, t, y) {
  const f = face(t.q.bounds[2], t.z, -PI * 0.5)
  f.box(g.trim, 0, y + 1.882, 0.118, 4.024, 2.368, 0.221, 0x252b33)
  f.box(g.lamps, 0, y + 1.896, 0.226, 3.931, 2.254, 0.054, 0xedf3e4)
  for (const s of sides) {
    f.box(g.trim, s * 4.644, y + 3.113, 0.184, 0.577, 0.936, 0.55, 0x2a2c32)
    f.box(g.fittings, s * 4.647, y + 3.116, 0.472, 0.501, 0.878, 0.063, 0x3f4246)
    f.box(g.lamps, s * 4.695, y + 2.801, 0.521, 0.039, 0.023, 0.039, 0x83ae62)
    f.box(g.lobby, 0, y + 1.901 + s * 1.038, 0.254, 3.906, 0.133, 0.036, 0x447454)
  }
  g.tag('地理科学与规划学院', ...f.pos(0, y + 2.186, 0.255), 3.548, 0.611, f.dir, { color: '#324d48' })
  g.tag('B204 会议室', ...f.pos(0, y + 1.716, 0.255), 2.829, 0.441, f.dir, { color: '#88372b' })
}

function wallDisplays(g, letter) {
  // Archive the four map sheets along the walls, with each sheet bound
  // to the same campus geometry as the flat maps on the drawing desks.
  for (const q of geoWing.layout.studios) {
    if (!q.group.endsWith(letter + '座') || q.kind === 'meeting') continue
    const y = geoWing.ground(q.k)
    for (const s of sides) {
      const f = face(q.x + q.w * 0.5 * s, q.z, (-s * PI) / 2)
      const dw = q.d < 10 ? 3.215 : 3.778
      const dz = dw / 3
      const n = s < 0 ? 0 : 2
      for (let j = 0; j < 2; j++) {
        const u = (j - 0.5) * (dw + 0.619)
        f.box(g.trim, u, y + 2.043, 0.127, dw + 0.206, dz * 2 + 0.212, 0.149, ink)
        f.box(g.lobby, u, y + 2.043, 0.187, dw + 0.137, dz * 2 + 0.149, 0.089, white)
        f.pane(
          g.paper,
          u - dw * 0.5,
          u + dw * 0.5,
          y + 2.043 - dz,
          y + 2.043 + dz,
          0.233,
          0xffffff,
          0.496,
          0.494,
          j * 0.5 + 0.002,
          n === 0 ? 0.503 : 0.003
        )
        f.box(g.fittings, u, y + 2.172 + dz, 0.145, dw - 0.199, 0.111, 0.202, frame)
        f.box(g.lamps, u, y + 2.13 + dz, 0.216, dw - 0.281, 0.047, 0.087, 0xe9f1e8)
      }
    }
  }
  if (letter === 'C') {
    const y = geoWing.ground(3)
    for (const s of sides) {
      const z = s < 0 ? 42.176 : 61.149
      const f = face(-117.763, z, s < 0 ? 0 : PI)
      f.box(g.joinery, 0, y + 1.534, 0.107, 5.17, 2.948, 0.146, 0xac835f)
      board(
        g,
        f,
        s < 0 ? 'C405 室' : 'C406 室',
        y + 2.331,
        0.204,
        3.623,
        0.798,
        '地理科学与规划学院',
        0x214844
      )
      for (let j = -2; j <= 2; j++) f.box(g.fittings, j * 0.934, y + 0.948, 0.224, 0.838, 0.748, 0.112, ink)
    }
  }
}

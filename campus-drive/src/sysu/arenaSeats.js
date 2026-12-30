// Deployed event seating. The venue listing rounds capacity to 5,000.
// Aisle counts, pitches, colours and the four end gaps are reconstructed.
import { bowl } from './arenaPlan.js'
import { face } from './pavilion.js'
const { PI } = Math
const sides = [-1, 1],
  ivory = 0xf0f1e8,
  aluminium = 0xa9afb1,
  deep = 0x2b454f
export function seatingPlan() {
  const groups = []
  for (const s of sides)
    for (const [i, t] of bowl.stands.entries()) {
      for (let j = 0; j < t.n / 2; j++) {
        const pitch = (2 * (t.b - t.a)) / t.n
        const u = s * (t.a + (j + 0.5) * pitch)
        const h = t.base + ((j + 1) * t.rise * 2) / t.n
        for (let p = 0; p < bowl.sectors; p++) {
          const z = -bowl.half + p * (bowl.span + bowl.width) + 0.5 * bowl.span
          const seats = []
          for (let n = 0; n < t.seats; n++) {
            if (i === 1 && j === 0 && ((p === 0 && !n) || (p === 8 && n === t.seats - 1))) continue
            seats.push(z + ((n + 0.5) / t.seats - 0.5) * bowl.span)
          }
          groups.push({ s, i, j, p, h, u, z, pitch, seats })
        }
      }
    }
  return groups
}
function bank(g, group) {
  const { bench, stands, hardware } = g
  const { s, i, j, p, h, u, z, pitch, seats } = group
  const w = bowl.span
  const depth = i ? 0.434 : 0.516
  const finish = i ? 0x929da0 : 0x878e91
  stands.box(u, h - depth * 0.5, z, pitch + 0.009, depth, w + 0.018, finish)
  stands.box(u - s * (pitch * 0.5 - 0.019), h - 0.028, z, 0.066, 0.087, w - 0.029, ivory)
  hardware.box(u + s * 0.093, h + 0.219, z, 0.118, 0.139, w - 0.166, 0x354953)
  const colors = [0x298bc7, 0x319dd3, 0x40a6d9, 0x1b76ac, 0x299ac9]
  const red = j === 0 && p === 4
  for (const [n, b] of seats.entries()) {
    const wide = i ? 0.419 : 0.459
    const paint = red ? 0xd75242 : colors[((n * 11 + 7 * p + j) % 7 === 0 ? 1 : 0) + ((p + 3 * j) % 4)]
    // The base, seat, and back are separate instances for lean runtime
    // geometry, expanded into editable material groups in Blender.
    bench.box(u + s * 0.094, h + 0.189, b, 0.122, 0.389, 0.211, 0x4c5e69)
    bench.box(u - s * 0.026, h + 0.414, b, 0.463, 0.107, wide, paint)
    bench.box(u + s * 0.168, h + 0.637, b, 0.103, 0.491, wide - 0.019, paint)
    if ((n % 5 === 3 || j % 4 === 0) && i)
      hardware.box(u + s * 0.114, h + 0.756, b, 0.023, 0.048, 0.087, 0xe6e7df)
  }
  for (const j of [-1, 0, 1])
    stands.box(u + s * 0.123, h + 0.108, z + j * w * 0.357, 0.212, 0.257, 0.076, 0x384d54)
  if (!i) {
    for (const j of [-2, -1, 0, 1, 2]) {
      const v = z + j * w * 0.219
      hardware.box(u - s * pitch * 0.389, h - 0.184, v, 0.065, 0.348, 0.107, aluminium)
    }
  }
}
function aisle(g, t, s, z) {
  const { stands, hardware, lamps } = g
  const dd = (t.b - t.a) / t.n,
    dy = t.rise / t.n,
    w = bowl.width
  for (let j = 0; j < t.n; j++) {
    const x = s * (t.a + (j + 0.5) * dd),
      y = t.base + (j + 1) * dy
    const end = j === t.n - 1
    stands.box(x, y - 0.139, z, dd + 0.031, 0.342, w + 0.058 + (j % 2) * 0.01, j % 2 ? 0xc5c2b9 : 0xc0bfb9)
    hardware.box(x - s * (dd * 0.5 - 0.041), y + 0.044, z, 0.057, 0.027, w - 0.163, 0x746859)
    if (j % 3 === 1)
      for (const a of sides)
        lamps.box(x - s * (dd * 0.5 + 0.019), y - 0.07, z + a * 0.58, 0.026, 0.068, 0.29, 0xffc16d)
    if (end) continue
    if (j % 4 === 0)
      for (const a of sides) {
        hardware.box(x, y + 0.426, z + a * 0.783, 0.056, 0.861, 0.063, deep)
      }
  }
  for (const sign of sides) {
    const v = z + sign * 0.783
    hardware.beam(
      [s * (t.a + 0.081), t.base + 1.015, v],
      [s * (t.b - 0.157), t.base + t.rise + 0.905, v],
      0.039,
      0x778386
    )
  }
}
function fascia(g, s, z, k, b, tone) {
  const { stands, hardware } = g
  const f = face(s * b.a, z, -s * PI * 0.5)
  const w = bowl.span
  f.box(stands, 0, b.base + 0.418, 0.093, w - 0.052, 0.819, 0.161, tone)
  f.box(hardware, 0, b.base + 0.952, 0.121, w - 0.171, 0.068, 0.073, aluminium)
  for (let j = -2; j <= 2; j++)
    f.box(hardware, j * w * 0.234, b.base + 0.497, 0.115, 0.043, 0.973, 0.061, 0x8e9a93)
  const name = (s < 0 ? '西' : '东') + (b === bowl.stands[0] ? '下' : '上') + String(k + 1) + '区'
  f.box(hardware, 0, b.base + 0.493, 0.186, 1.793, 0.509, 0.105, 0x234f56)
  g.tag(name, ...f.pos(0, b.base + 0.493, 0.241), 1.649, 0.438, f.dir, { color: '#fff5dd' })
}
export function arenaSeats(g) {
  const { stands, hardware, lamps, glass } = g
  const { lower, mid, high, upper, deck, rear, aisles, top, span, sectors, width, half } = bowl
  for (const t of seatingPlan()) bank(g, t)
  for (const s of sides) {
    for (const t of bowl.stands) {
      for (const z of aisles) aisle(g, t, s, z)
      for (let k = 0; k < sectors; k++) {
        const z = -half + k * (span + width) + 0.5 * span
        fascia(g, s, z, k, t, t.a === lower ? 0x226488 : 0x728991)
      }
    }
    // Walkable middle and upper cross aisles. Keep the rail mouths free.
    for (const [a, b, y] of [
      [deck, upper, mid],
      [rear, 35.102, high],
    ]) {
      stands.box(s * (a + b) * 0.5, y - 0.104, 0.011, b - a + 0.031, 0.279, 65.843, 0xb4b5ac)
      stands.box(s * (b - 0.276), (y + top) / 2 - 0.093, 0, 0.42, y - top - 0.103, 65.74, 0xb6b6ad)
      for (const sign of sides) {
        const x = s * (b + a) * 0.5
        stands.box(x, (y + top) * 0.5 + 0.413, sign * 32.739, b - a + 0.093, y - top + 0.944, 0.254, ivory)
        hardware.box(x, y + 0.941, sign * 32.742, b - a + 0.105, 0.105, 0.269, aluminium)
      }
    }
    for (const sign of sides) {
      for (const t of bowl.stands) {
        const z = sign * 32.74
        for (let j = 0; j < t.n; j += 2) {
          const v = (t.b - t.a) / t.n
          const x = s * (t.a + v * (j + 1)),
            y = t.base + (t.rise * (j + 2)) / t.n
          stands.box(x, (y + top - 0.073) * 0.5, z, 2 * v - 0.009, y - top + 0.048, 0.287, 0xd1d6d4)
          hardware.box(x, y + 0.47, z, 0.069, 0.974, 0.079, aluminium)
        }
        hardware.beam([s * t.a, t.base + 1.132, z], [s * t.b, t.base + t.rise + 0.963, z], 0.047, aluminium)
      }
    }
    stands.box(s * 35.212, 12.85, 0.031, 0.84, 17.16, 66.212, 0xd7dbdb)
    for (let j = -6; j <= 6; j++) {
      const z = j * 5.134
      stands.box(s * 34.763, 15.52, z, 0.397, 9.452, 0.439, ivory)
      if (j === 6) continue
      const f = face(s * 34.742, z + 2.567, -s * PI * 0.5)
      f.box(glass, 0, 18.297, 0.022, 4.587, 3.486, 0.198, 0x576b77)
      for (const u of [-1.146, 0.004, 1.146])
        f.box(hardware, u, 18.308, 0.154, 0.078, 3.544, 0.103, aluminium)
      f.box(hardware, 0, 17.628, 0.159, 4.731, 0.054, 0.106, aluminium)
      if (j % 2) continue
      f.box(stands, 0, high + 1.237, 0.061, 2.562, 2.52, 0.334, 0x355068)
      for (const k of sides) f.box(hardware, k * 0.652, high + 1.442, 0.248, 1.176, 1.512, 0.08, 0x465a61)
      f.box(lamps, 0, high + 2.786, 0.193, 1.309, 0.329, 0.307, 0x257964)
      g.tag('出口', ...f.pos(0, high + 2.787, 0.349), 1.08, 0.293, f.dir)
    }
  }
}

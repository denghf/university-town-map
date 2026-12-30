import { sportEntrance } from './sportEntrance.js'
import { survey } from './geo.js'

// The stone bases and posts stay visible from the air. Close to the wall,
// the individual iron pickets are solid so they read correctly from either side.
const { hypot, atan2, sin, cos, round, ceil, PI } = Math
const red = 0xa45f48,
  bronze = 0x345047,
  frame = 0x24473e,
  cap = 0xe6e2cc,
  trim = 0xba9856
function perimeter(kit) {
  const posts = new Set()
  for (const line of survey.walls) {
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [X, Z] = line[i],
        dx = X - x,
        dz = Z - z,
        d = hypot(dx, dz)
      const a = -atan2(dz, dx)
      const count = Math.max(1, round(d / 4.78)),
        unit = d / count
      const p = (t) => [x + (t * dx) / count, z + (t * dz) / count]
      for (let j = 0; j <= count; j++) {
        const [u, v] = p(j)
        const base = kit.cell('校界 · 砖柱与压顶', 'masonry', u, v, 560, 118)
        const k = round(u * 3) + '/' + round(v * 3)
        if (!posts.has(k)) {
          posts.add(k)
          if (!(j % 2) || j === count) {
            base.box(u, 0.271, v, 0.435, 0.537, 0.45, 0x887865, a)
            base.box(u, 1.202, v, 0.376, 1.371, 0.379, red, a)
            base.box(u, 1.916, v, 0.45, 0.092, 0.441, cap, a)
            base.box(u, 1.993, v, 0.361, 0.086, 0.343, 0xbfb59f, a)
          } else base.box(u, 0.946, v, 0.096, 1.89, 0.127, bronze, a)
        }
        if (j === count) continue
        const [r, s] = p(j + 0.5),
          metal = kit.cell('校界 · 墨绿栏杆', 'metal', r, s, 277, 122)
        const grid = kit.cell('校界 · 竖向栅条', 'masonry', r, s, 79, 88, false)
        const length = unit - 0.036
        base.box(r, 0.18, s, length, 0.36, 0.258, 0x9d6754, a)
        base.box(r, 0.385, s, length - 0.003, 0.093, 0.321, 0xd5c7b0, a)
        metal.box(r, 0.563, s, length, 0.057, 0.058, frame, a)
        metal.box(r, 1.644, s, length, 0.058, 0.061, bronze, a)
        metal.box(r, 1.798, s, length, 0.046, 0.067, frame, a)
        const m = ceil(unit / 0.218)
        for (let j2 = 1; j2 < m; j2++) {
          const [h, k] = p(j + j2 / m)
          grid.box(h, 1.165, k, 0.031, 1.294, 0.033, j2 % 4 === 0 ? bronze : frame, a)
        }
      }
    }
  }
}
function entrance(kit, g) {
  const { x, z, a, widths, booth, name, en } = g
  kit.owner('校门 · ' + name)
  if (booth) {
    sportEntrance(kit, g)
    kit.owner(null)
    return
  }
  const base = kit.cell('门柱与门楣', 'masonry', x, z, 418, 240)
  const iron = kit.cell('收拢的门扇', 'metal', x, z, 174, 200)
  const bulbs = kit.cell('柱头灯', 'lamp', x, z, 280, 200, false)
  const p = (u, y, v) => [x + cos(a) * u + sin(a) * v, y, z - sin(a) * u + cos(a) * v]
  const box = (b, u, y, v, w, h, d, c) => b.box(...p(u, y, v), w, h, d, c, a)
  const plaque = (u, y, v, t, w, h, side, sub) =>
    kit.text(t, ...p(u, y, v), w, h, side === 1 ? a : a + PI, { color: '#f7e6b0', sub })
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1,
      u = widths[i] * side
    {
      box(base, u, 0.257, 0, 1.18, 0.502, 1.224, 0x9a9588)
      box(base, u, 0.512, 0, 1.194, 0.11, 1.247, cap)
      box(base, u, 1.734, 0, 1.098, 2.38, 1.173, red)
      for (const t of [-1, 1]) {
        box(base, u, 1.957, t * 0.612, 1.028, 1.306, 0.058, frame)
        box(iron, u, 2.441, t * 0.653, 0.802, 0.02, 0.035, trim)
        box(iron, u, 1.457, t * 0.653, 0.796, 0.022, 0.033, trim)
        plaque(u, 2.204, t * 0.643, '中山大学', 0.972, 0.292, t)
        plaque(u, 1.832, t * 0.643, name, 0.972, 0.391, t, en)
      }
      box(base, u, 2.94, 0, 1.189, 0.131, 1.269, 0xeee3cd)
      box(base, u, 3.076, 0, 1.315, 0.174, 1.387, 0xc5bca9)
      box(iron, u, 3.236, 0, 0.561, 0.167, 0.555, frame)
      box(bulbs, u, 3.552, 0, 0.451, 0.48, 0.451, 0xffdc98)
      box(iron, u, 3.836, 0, 0.605, 0.103, 0.607, bronze)
      box(iron, u, 3.903, 0, 0.381, 0.052, 0.369, trim)
      for (const t of [-1, 1])
        for (const k of [-1, 1]) box(iron, u + 0.209 * t, 3.546, 0.207 * k, 0.048, 0.501, 0.053, frame)
      // Retracted folding leaves do not close the lane.
      const stop = u - 0.476 * side
      box(iron, stop, 0.921, -1.76, 0.266, 0.109, 2.621, bronze)
      box(iron, stop, 1.657, -1.76, 0.178, 0.083, 2.616, bronze)
      for (let j = 0; j < 10; j++) box(iron, stop, 1.009, -0.561 - 0.266 * j, 0.158, 1.645, 0.048, bronze)
      box(iron, stop, 1.003, -3.071, 0.312, 1.804, 0.193, frame)
      for (const t of [-1, 1]) {
        const center = p(stop, 0.182, -1.81 + t * 1.159)
        iron.cyl(...center, 0.126, 0.126, 0.236, 0x282d2c, 8)
      }
    }
  }
  kit.owner(null)
}
export function campusBoundary(kit) {
  perimeter(kit)
  for (const gate of survey.portals) entrance(kit, gate)
}

// T-2, the sports centre below the twin pools. Keep the deck, landings
// and stairs open all the way to the sky rather than stacking solid shells.
import { pavilion, face } from './pavilion.js'
import { finishFloor } from './materials.js'
import { aquatic } from './trainingPlan.js'
import { trainingMats } from './trainingMats.js'
import { swimDeck } from './trainingDeck.js'
import { practiceHalls } from './trainingRooms.js'
const { PI, ceil } = Math
const { frame, high, stairsX, start, centre, half, n, depth, gap } = aquatic
const sides = [-1, 1],
  stone = 0xede8d9,
  trim = 0xa1b2ae,
  brick = 0xaa603e,
  sea = 0x245565
function wall(g, f, w, end = false) {
  const { plaster: b, glass, ribs: m, windows, roof, inside } = g
  const p = (x, y, z, width, height, d, c) => f.box(b, x, y, z, width, height, d, c)
  const k = ceil(w / 4.317),
    dx = w / k,
    offset = f.s * f.s * 0.031
  p(0, 2.252, -0.236, w, 4.458, 0.367, brick)
  f.box(inside, 0, 2.241, -0.443, w - 0.015, 4.442, 0.206, 0xe2e5de)
  p(0, 0.412, -0.174, w + 0.017, 0.719, 0.422, 0x955038)
  p(0, 4.532, -0.224, w + 0.061, 0.364, 0.763, stone)
  for (let i = 0; i < k; i++) {
    const u = (i + 0.5) * dx - w * 0.5
    f.box(glass, u, 2.623, -0.056, dx - 0.277, 3.366, 0.141, 0x365c69)
    f.box(windows, u, 2.704 + offset, -0.534, dx - 0.288, 3.036, 0.087, 0x648389)
    for (const v of [0.048, -0.596]) {
      f.box(m, u, 2.486, v, 0.087, 3.376, 0.085, trim)
      f.box(m, u, 3.516 + offset, v + 0.011, dx - 0.191, 0.125, 0.103, trim)
    }
    p(u - dx * 0.5 + 0.018, 2.586 + offset, 0.024, 0.241, 3.837, 0.416, stone)
    if (i % 2) p(u, 1.02, 0.046, dx - 0.217, 0.132, 0.261, 0xc3b59e)
  }
  if (end) return
  f.box(b, 0, 5.862, -0.031, w + 0.008, 2.538, 0.229, brick)
  f.box(roof, 0, 7.148, -0.057, w + 0.094, 0.461, 0.647, stone)
  for (let i = 0; i < 6; i++) f.box(m, 0, 4.948 + i * 0.349, 0.092, w - 0.033, 0.027, 0.061, 0x854829)
  for (let i = 0; i < k; i++) {
    const u = (i + 0.5) * dx - w * 0.5
    f.box(m, u, 5.965, 0.091, dx - 0.592, 1.454, 0.142, 0x4b514b)
    for (let j = 0; j < 9; j++) f.box(m, u, 5.313 + j * 0.162, 0.188, dx - 0.668, 0.056, 0.159, 0xadb4ac)
  }
}
function entrance(g, t) {
  const { plaster: b, glass, ribs: m, lamps, tag } = g
  const north = t < 0,
    f = face(0, t * 30.412, north ? PI : 0)
  const w = 2.612
  for (const s of sides) {
    const wallWidth = 35.612 - w
    const x = s * (w + 0.5 * wallWidth)
    wall(g, face(x, t * 30.412, f.dir), wallWidth)
    f.box(m, w * s, 2.329, -0.225, 0.168, 4.671, 0.698, 0x66807d)
    f.box(glass, w * s, 1.817, -0.729, 0.127, 3.38, 1.826, 0x699293)
    f.box(m, w * s, 1.953, -1.624, 0.192, 3.767, 0.104, trim)
  }
  f.box(m, 0, 3.645, -0.177, 5.396, 0.232, 0.779, 0x305363)
  f.box(glass, 0, 4.058, -0.228, 5.272, 0.898, 0.374, 0x48646c)
  f.box(b, 0, 5.919, -0.052, 5.303, 2.873, 0.297, brick)
  const canopy = north ? 3.772 : 1.722,
    span = north ? 20.977 : 12.96
  f.box(b, 0, 4.863, canopy * 0.473, span, 0.349, canopy + 0.204, 0xc6c9c0)
  f.box(m, 0, 4.977, canopy - 0.029, span + 0.162, 0.259, 0.239, 0x4d736d)
  f.box(m, 0, 5.791, 0.211, span - 0.748, 1.716, 0.689, 0x254d50)
  tag(
    north ? '中山大学综合训练馆' : '综合训练馆 · 南门',
    ...f.pos(0, 5.818, 0.558),
    north ? 13.95 : 9.17,
    1.386,
    f.dir,
    { color: '#fff7db', sub: north ? 'SUN YAT-SEN UNIVERSITY    /    TRAINING CENTRE' : 'SOUTH ENTRANCE' }
  )
  for (let j = -3; j <= 3; j++) {
    f.box(lamps, (span * j) / 8, 4.658, canopy * 0.47, 1.06, 0.134, 0.314, 0xfff4d3)
  }
  f.box(b, 0, 7.163, 0.006, 5.198, 0.422, 0.571, stone)
}
function superstructure(g) {
  const { inside, plaster, deck } = g
  // Undersides of the two pool vessels at 4.52 m. Exterior passageways
  // carry a deeper ring beam. Both stair wells cut through the slab.
  const sections = [
    [-43.598, -41.717, 21.08],
    [-37.869, -35.739, 21.133],
    [-35.739, 30.79, 30.331],
    [34.638, 35.761, 30.319],
  ]
  for (const [a, b, r] of sections) {
    const x = (a + b) * 0.5
    inside.box(x, 5.656, 0.001, b - a + 0.021, 2.278, 2 * r + 0.012, 0xe5e7df)
    deck.box(x, a < -35.7 && b > 30 ? 6.71 : 6.887, 0.004, b - a - 0.003, 0.24, 2 * r, 0xb9cac7)
  }
  for (const x of stairsX) {
    const end = x < 0 ? 21.076 : 30.33
    for (const s of sides) {
      const z = s * (start + end) * 0.5
      inside.box(x, 5.664, z, 3.881, 2.298, end - start + 0.018, 0xdeece8)
      deck.box(x, 6.895, z, 3.874, 0.241, end - start + 0.009, 0xd3d8c8)
    }
    inside.box(x, 3.471, 0.001, 3.921, 6.936, 2 * centre + 0.022, 0x9baca8)
    deck.box(x, 6.912, 0, 3.881, 0.228, 2 * centre + 0.013, 0xc7d7d5)
  }
  for (const t of sides) {
    entrance(g, t)
    if (t > 0) wall(g, face(35.811, 0.02, PI * 0.5), 60.569)
    if (t === -1) {
      // The western stair occupies the annex. The two short returns
      // leave the approaches at both ends open.
      wall(g, face(-43.659, 0.034, -PI / 2), 42.221)
      for (const d of sides) wall(g, face(-39.702, d * 21.161, d < 0 ? PI : 0), 7.979)
    }
  }
  // West street frontage excludes the doors between hall and annex.
  for (const t of sides) {
    wall(g, face(-35.811, t * 25.754, -PI / 2), 9.196, true)
    plaster.box(-35.721, 5.822, t * 25.726, 0.355, 2.506, 9.259, brick)
    plaster.box(-35.782, 7.132, t * 25.726, 0.536, 0.312, 9.373, stone)
  }
}
function ramps(g) {
  const { inside: b, ribs: m, lamps, handles: r } = g
  const step = depth / n,
    rise = high / (n * 2),
    w = half * 2
  for (const x of stairsX) {
    for (const s of sides) {
      const mid = centre + depth + gap * 0.5
      b.box(x, high * 0.25, mid * s, w - 0.017, high * 0.5, gap + 0.017, 0xd0cec3)
      for (const i of [0, 1]) {
        const a = i === 0 ? start : centre + depth
        const base = i * high * 0.5
        const profile = [[s * a, 0.018]]
        for (let j = 1; j <= n; j++) {
          const y = base + j * rise,
            d = a - (j - 1) * step
          profile.push([s * d, y], [s * (d - step), y])
          r.box(x, y + 0.004, s * (d - 0.059), w - 0.15, 0.014, 0.063, 0xefcf83)
          if (j % 4 === 1)
            for (const k of sides)
              lamps.box(x + k * (half - 0.291), y - 0.079, s * (d + 0.002), 0.266, 0.059, 0.031, 0xffecb6)
        }
        profile.push([s * (a - depth), 0.018])
        // Concave profile triangulation is independent of stair direction.
        b.extrusion(x - half, x + half, profile, 0xcac6b7)
        for (const sign of sides) {
          const u = x + sign * (half - 0.077)
          for (let j = 0; j <= n; j += 2) {
            const p = j / n
            r.box(u, base + rise * j + 0.486, s * (a - depth * p - 0.068), 0.063, 1.091, 0.069, trim)
          }
          r.beam(
            [u, base + 1.049, s * (a + 0.043)],
            [u, base + high * 0.5 + 1.073, s * (a - depth - 0.113)],
            0.048,
            trim,
            8
          )
        }
      }
      for (const sign of sides) {
        const u = x + sign * (half - 0.077)
        r.box(u, high * 0.5 + 1.071, mid * s, 0.089, 0.094, gap + 0.093, trim)
        r.box(u, high * 0.5 + 0.473, mid * s, 0.092, 1.146, 0.09, trim)
        // Top edge of the pool deck around the open stair.
        const a = x + sign * (half + 0.171)
        const z = (start + centre) * 0.5 * s
        m.box(a, high + 0.177, z, 0.269, 0.404, start - centre + 0.29, stone)
        m.box(a, high + 1.257, z, 0.119, 0.084, start - centre + 0.212, trim)
        for (let j = 0; j < 31; j++) {
          m.box(a, high + 0.791, s * (centre + (j * (start - centre)) / 30), 0.056, 0.96, 0.056, trim)
        }
      }
      m.box(x, high + 0.182, s * (start + 0.142), 4.116, 0.398, 0.262, stone)
      m.box(x, high + 1.268, s * (start + 0.129), 4.227, 0.107, 0.097, trim)
      for (let j = -4; j <= 4; j++)
        m.box(x + 0.436 * j, high + 0.815, s * (start + 0.139), 0.055, 0.94, 0.071, trim)
    }
    const label = (x < 0 ? '西' : '东') + ' 梯'
    for (const d of sides) {
      m.box(x + 2.081 * d, 1.903, 0, 0.281, 1.601, 2.277, sea)
      g.tag(label, x + 2.224 * d, 1.89, 0, 2.081, 1.353, d * PI * 0.5, {
        color: '#f4ebcc',
        sub: '2F   /   SWIMMING',
      })
    }
  }
}
export function pool(kit, q) {
  const root = pavilion(kit, q, frame)
  const { layer } = root
  const g = {
    ...root,
    plaster: layer('陶砖与出入口', 'litStone', 1827),
    glass: layer('门窗玻璃', 'litGlass', 1115),
    windows: layer('走廊高窗', 'ice', 244, false),
    roof: layer('顶沿与围栏', 'masonry', 1308),
    ribs: layer('百叶与屋面护栏', 'metal', 398),
    inside: layer('比赛用房、走廊与楼梯', 'hall', 163),
    deck: layer('双池结构与溢流口', 'masonry', 314),
    tile: layer('地砖与池畔', finishFloor(kit, 'porcelain'), 241, false),
    mats: trainingMats(root, kit),
    water: layer('双池水面', finishFloor(kit, 'ripples'), 321, false),
    floats: layer('浮标及水下标线', 'paint', 197, false),
    lamps: layer('场地灯具', 'lamp', 272, false),
    handles: layer('金属扶手与器材', 'metal', 154, false),
    furniture: layer('乒乓球、健身和操房', 'hall', 136, false),
    fitness: layer('训练器材细部', 'hall', 93, false),
  }
  superstructure(g)
  ramps(g)
  swimDeck(g)
  practiceHalls(g)
  root.commit()
}

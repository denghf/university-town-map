import { leaves, shrub } from './greenery.js'
import { random } from '../geometry.js'
import { Stone } from './kit.js'
import { gateX, gateZ, rowsAtGate, piers } from './geo.js'
import { characters } from './archRelief.js'
import { cream, trim, light, limestone, pillow, horns, guardian, crown } from './stoneCarving.js'
const { PI, cos, abs, sign } = Math
const sides = [-1, 1]
export function stoneArch(kit) {
  const spray = new Stone(),
    rnd = random(291715)
  const title = '北门 · 国立中山大学牌坊'
  const stone = limestone(),
    carving = new Stone(),
    pillar = new Stone(),
    cut = new Stone(),
    finial = new Stone()
  const garden = new Stone(),
    plaque = new Stone(),
    bronze = new Stone(),
    lamps = new Stone()
  const x = gateX,
    z = gateZ
  for (const [i, offset] of piers.entries()) {
    const X = x + offset,
      order = Math.floor(abs(i - 2.5)),
      h = 10.623 - order * 0.422
    const transom = 5.918 - order * 0.221
    pillar.box(X, transom + 0.242, z, 0.776, 0.562, 2.545, cream)
    pillar.box(X, transom - 0.056, z, 0.91, 0.101, 2.533, trim)
    pillar.box(X, h - 2.197, z, 0.712, 0.466, 2.51, cream)
    for (const row of rowsAtGate) {
      const d = sign(row),
        Z = z + row
      for (const [a, b, w, l, c] of [
        [0.072, 0.285, 1.469, 1.533, trim],
        [0.281, 0.468, 1.389, 1.463, light],
        [0.461, 1.584, 1.226, 1.299, cream],
        [1.572, 1.623, 1.259, 1.324, trim],
        [1.617, h - 1.546, 1.061, 1.137, cream],
        [h - 1.552, h - 0.747, 1.084, 1.18, 0xe6d8c1],
        [h - 0.763, h - 0.657, 1.174, 1.253, light],
        [h - 0.666, h - 0.196, 1.105, 1.166, cream],
        [h - 0.218, h - 0.158, 1.197, 1.237, trim],
        [h - 0.163, h - 0.036, 1.149, 1.17, light],
        [h - 0.047, h + 0.017, 1.014, 1.052, trim],
      ])
        pillar.box(X, (a + b) / 2, Z, w, b - a, l, c)
      for (let j = 1; j <= 5; j++) {
        const y = 1.62 + ((h - 3.166) * j) / 5
        pillar.box(X, y, Z, 1.066, 0.023, 1.143, trim)
      }
      crown(finial, X, h, Z)
      horns(cut, X, h, Z, d, !order)
      if (!order) guardian(cut, bronze, X, h - 1.706, Z, d)
      pillow(cut, X, Z, d)
      // Cantilevered masonry supporting the return beams.
      for (let j = 0; j < 4; j++) {
        const w = 0.155 + j * 0.103,
          b = transom - 0.423 + j * 0.103
        pillar.box(
          X,
          b,
          Z - d * (0.51 + j * 0.005 + w * 0.5),
          0.712 + j * 0.021,
          0.121,
          w,
          j % 2 ? light : cream
        )
      }
      const bed = Z + d * 2.635
      garden.sphere(X, 0.415, bed, 1.998, 0.777, 1.564, 0x374e21, 15, 7)
      for (let j = -2; j <= 2; j++)
        garden.sphere(
          X + j * 0.314,
          0.575,
          bed + 0.22 * cos(j * 2.221),
          0.694,
          0.564,
          0.739,
          j % 2 ? 0x6f8b43 : 0x4f722b,
          11,
          5
        )
      for (let j = 0; j < 13; j++) {
        const a = (j * 2 * PI) / 13
        shrub(spray, rnd, X + 0.72 * cos(a), 0.143, bed + 0.45 * Math.sin(a), 0.392 + rnd() * 0.115, 0.029)
      }
      for (const s of sides)
        for (let t = -1; t <= 1; t++)
          shrub(spray, rnd, X + s * (0.266 + 0.204 * cos(t)), 0.438, bed + 0.273 * t, 0.493, 0.04)
      for (const t of sides) shrub(spray, rnd, X, 0.419, bed + 0.219 * t, 0.449, 0.012)
      const foot = z + d * 4.345
      bronze.cyl(X, 0.077, foot, 0.046, 0.055, 0.761, 0x3d4242, 8)
      bronze.beam([X, 0.817, foot], [X, 0.975, foot - d * 0.084], 0.106, 0x444340, 12, 0.154)
      lamps.beam([X, 0.97, foot - d * 0.081], [X, 0.991, foot - d * 0.092], 0.135, 0xffedc4, 12)
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = piers[i],
      b = piers[i + 1],
      span = b - a - 1.019,
      X = x + (a + b) * 0.5
    const k = abs(i - 2),
      bottom = 6.224 - k * 0.229,
      top = 8.952 - k * 0.291
    // Lintels remain fully separate underneath. Narrow cross members and
    // one stone weather cap cover the longitudinal gallery.
    pillar.box(X, top - 0.123, z, span + 0.083, 0.164, 2.756, 0xd4c6ad)
    pillar.box(X, top - 0.015, z, span + 0.063, 0.061, 2.531, trim)
    for (const row of rowsAtGate) {
      const d = sign(row),
        Z = z + row
      pillar.box(X, (bottom + top) / 2, Z, span, top - bottom, 0.956, cream)
      for (const [y, w, depth, height, c] of [
        [bottom - 0.208, 0.052, 1.112, 0.191, trim],
        [bottom - 0.07, 0.023, 1.059, 0.116, light],
        [bottom + 0.265, 0.046, 1.038, 0.106, light],
        [top - 0.095, 0.043, 1.051, 0.157, trim],
        [top + 0.067, 0.117, 1.189, 0.164, light],
      ])
        pillar.box(X, y, Z, span + w, height, depth, c)
      for (const s of sides) {
        const sx = x + (s < 0 ? a : b)
        for (let j = 0; j < 6; j++) {
          const w = 0.132 + 0.148 * j
          pillar.box(
            sx - s * (0.488 + w / 2),
            bottom - 1.024 + j * 0.138,
            Z,
            w,
            0.149,
            0.735 + j * 0.05,
            j % 2 ? cream : light
          )
        }
      }
      const y = (bottom + top) * 0.5 + 0.098,
        f = Z + d * 0.493
      pillar.box(X, y, f, span - 0.418, top - bottom - 0.846, 0.121, k ? 0xe5d6bd : 0xf6e6d0)
      for (const s of sides) {
        const m = X + s * (span * 0.5 - 0.201)
        cut.box(m, y, f + d * 0.067, 0.081, top - bottom - 0.784, 0.084, trim)
        cut.box(X, y + s * (top - bottom - 0.818) * 0.5, f + d * 0.069, span - 0.311, 0.081, 0.077, trim)
        if (k)
          for (const t of sides)
            cut.beam(
              [m - s * 0.014, y + t * ((top - bottom - 0.818) * 0.5 - 0.201), f + d * 0.105],
              [m - s * 0.198, y + t * ((top - bottom - 0.818) * 0.5 - 0.01), f + d * 0.119],
              0.039,
              trim,
              7
            )
      }
      if (!k) characters(carving, X, y, Z, d)
    }
  }
  for (const s of sides) {
    plaque.box(x + s * 16.04, 0.92, z - 6.5, 4.28, 1.77, 0.43, 0x666053)
    plaque.box(x + s * 16.04, 1.41, z - 6.5, 4.33, 0.045, 0.46, 0xbdaa81)
    kit.text(s === 1 ? '中山大学' : '广州校区东校园', x + s * 16.04, 0.88, z - 6.73, 3.86, 1.02, PI, {
      sub: s === 1 ? 'SUN YAT-SEN UNIVERSITY' : 'EAST CAMPUS',
    })
  }
  kit.finish(carving, title, 'masonry', 336, true, '额题与题款 · 双面楷书')
  kit.finish(pillar, title, stone, 2150, true, '双排十二柱 · 五开间 · 额枋与进深梁')
  kit.finish(cut, title, stone, 194, true, '抱鼓石 · 云头 · 兽面')
  kit.finish(finial, title, stone, 569, true, '莲瓣柱冠')
  kit.finish(bronze, title, 'metal', 193, true, '铺首衔环 · 投光灯外壳')
  kit.finish(lamps, title, 'glow', 234, false, '北门 · 石柱洗墙灯')
  kit.finish(spray, title, leaves(kit), 135, false, '绿篱 · 枝叶')
  kit.finish(garden, title, 'masonry', 341, true, '墩旁绿植')
  kit.finish(plaque, title, 'stone', 286, true, '校名石')
}

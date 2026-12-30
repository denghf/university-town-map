// Shared, walkable ground floors and one-sided galleries in the residence
// gardens. The stairs and furniture all refer to the plan used by physics.
import { apartmentInterior } from './apartment.js'
import { graduateInterior, passageEnd } from './graduateInterior.js'
import { flooring } from './residenceTile.js'
import { pavilion, face } from './pavilion.js'
import { leaves, shrub, grasses } from './greenery.js'
import { residenceFurniture, activity } from './residenceLife.js'

const { PI, max, ceil, round, cos, sin } = Math
const ivory = 0xf4ebdb,
  metal = 0xc6cbcb,
  dark = 0x474d49,
  oak = 0x80543c,
  stone = 0xcebfac
const signs = [-1, 1]
function stairs(g, c) {
  const {
    tile,
    walls,
    trim,
    lamps,
    h,
    n,
    tag,
    colours: [, rose, cream, grey, green],
  } = g
  const { cx, U, D, left, right, z1, z2, W } = c
  const z = (a) => D - U * a
  const direction = U === 1 ? 0 : PI
  const wall = z(2.217),
    distance = right - left
  for (const [j, d] of [2.215, 4.427, 6.67].entries()) {
    const v = z(d),
      w = j === 2 ? 10.853 : distance + 0.081
    walls.box(cx, h * n * 0.5 - 0.052, v, w, h * n - 0.034, 0.158 + j * 0.013, j === 2 ? rose : ivory)
  }
  for (const s of signs)
    walls.box(cx + 5.354 * s, n * h * 0.5 - 0.043, z(4.417), 0.158, n * h - 0.067, 4.716, ivory)
  // Stairwell window, floor number and illuminated directory on each landing.
  for (let k = 0; k < n; k++) {
    const a = k % 2 ? 1 : -1,
      y = k * h,
      from = cx + a * distance * 0.5,
      to = cx - a * distance * 0.5
    const height = (j = 0) => y + h * j
    const open = cx + a * 4.119
    walls.box(to, y + h * 0.5, z(4.412), 0.173, h + 0.072, 4.557, cream)
    if (!k || k === n - 1) {
      walls.box(from, y + h * 0.5 - 0.041, z(!k ? 5.526 : 3.333), 0.156, h + 0.021, 2.276, stone)
    }
    const f = face(cx, wall, direction)
    f.box(trim, 0, y + 0.256, 0.087, distance + 0.113, 0.363, 0.068, grey)
    f.box(trim, 0, y + 1.62, 0.118, 1.658, 0.796, 0.114, green)
    tag(k + 1 + ' 层', cx, y + 1.62, wall + U * 0.177, 1.549, 0.653, direction, { color: '#fff2d4' })
    for (const s of signs) {
      f.box(walls, s * 2.84, y + h - 0.438, 0.069, 4.936, 0.611, 0.24, ivory)
      const x = cx + s * 4.117
      trim.box(x, y + h - 0.301, z(4.28), 1.294, 0.082, 0.449, dark)
      lamps.box(x, y + h - 0.355, z(4.28), 1.185, 0.061, 0.37, 0xffddaa)
      if (s !== a) continue
      trim.box(open, y + h - 0.824, z(6.556), 1.469, 0.218, 0.063, grey)
      lamps.box(open, y + h - 0.815, z(6.512), 1.274, 0.114, 0.058, 0xffda93)
    }
    if (k === n - 1) continue
    const v = k % 2 ? z2 : z1,
      dd = distance / 20,
      step = h / 20
    for (let i = 0; i < 20; i++) {
      const x = from - a * dd * (i + 0.5)
      tile.box(x, y + step * (i + 1) - 0.107, v, dd + 0.019, 0.298, W + 0.11 + (i % 2) * 0.012, 0xe0d6c1)
      trim.box(x + a * (dd * 0.5 - 0.036), y + step * (i + 1) + 0.049, v, 0.057, 0.025, W - 0.162, 0x998772)
    }
    for (const s of signs) {
      const b = v + s * (W * 0.5 - 0.077)
      trim.beam([from, y + 1.024, b], [to, height(1) + 1.024, b], 0.044, oak, 5)
      for (let j = 0; j < 20; j += 3) {
        const x = from - a * dd * (j + 0.71)
        trim.box(x, y + (j + 1) * step + 0.507, b, 0.054, 0.989, 0.056, metal)
      }
    }
  }
}
function doorRun(g, k, x1, x2, z, side) {
  const n = max(1, round((x2 - x1) / 3.623)),
    y = k * g.h
  const f = face((x1 + x2) * 0.5, z, side === 1 ? 0 : PI)
  const w = x2 - x1
  f.pane(
    g.doors,
    -w * 0.5,
    w * 0.5,
    y - 0.044,
    y + g.h - 0.101,
    0,
    0xfff5e8,
    n * 0.25,
    0.25,
    0.25 * ((k + n) % 4),
    0.25 * (k % 4)
  )
  f.box(g.trim, 0, y + 0.117, 0.013, w - 0.087, 0.172, 0.052, 0x866b5a)
  f.box(g.walls, 0, y + g.h - 0.276, 0.006, w + 0.037, 0.215, 0.344, ivory)
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.246) * w) / n - w * 0.5
    f.box(g.trim, u, y + 1.139, 0.025, 0.862, 2.18, 0.046, 0x6e4a36)
    f.box(g.trim, u, y + 1.145, 0.052, 0.774, 2.068, 0.05, (i + k) % 4 ? 0x8b5236 : 0x89593e)
    f.box(g.trim, u + 0.298, y + 1.071, 0.096, 0.123, 0.064, 0.082, 0xbcb197)
    f.box(g.trim, u, y + 1.947, 0.082, 0.29, 0.139, 0.028, 0xd1b77c)
  }
}
function gallery(g, c) {
  const { l, t, r, b, cx, cz, well, U, Z, D, cut } = c
  const {
    walls,
    trim,
    lamps,
    h,
    n,
    colours: [tileTone, rose, cream, grey],
  } = g
  const width = r - l,
    span = b - t
  const steps = D - U * 2.119,
    opposite = Z + U * 2.119
  const slab = [
    [l - 2.05, opposite],
    [l - 2.05, steps],
    [cx - 5.344, steps],
    [cx - 5.344, D - U * 6.738],
    [cx + 5.344, D - U * 6.738],
    [cx + 5.344, steps],
    [r + 2.05, steps],
    [r + 2.05, opposite],
  ]
  const bays = ceil(width / 4.54)
  for (const s of signs) {
    const zz = s === 1 ? b : t
    for (let j = 0; j <= bays; j++) {
      const x = l + (j * width) / bays
      walls.box(x, n * h * 0.5, zz, 0.267, n * h + 0.015, 0.274, cream)
    }
    const x = s === 1 ? r : l
    walls.box(x, n * h * 0.5 - 0.047, cz, 0.286, n * h - 0.023, 0.288, ivory)
    if (c.link?.dir !== s)
      walls.box(x + s * 2.05, (h + n * h) * 0.5, cz, 0.142, h * (n - 1) + 0.034, span + 4.293, tileTone)
  }
  for (let k = 0; k < n; k++) {
    const y = h * k
    if (k >= 2)
      g.floor.plate(g.plates, { p: slab, holes: [well, cut] }, y - 0.204, y + 0.048, 0xe8dece, 0xe1d9cc, true)
    if (k) {
      doorRun(g, k, l - 2.051, r + 2.051, opposite, -U)
      doorRun(g, k, l - 2.051, cx - 5.344, steps, U)
      doorRun(g, k, cx + 5.344, r + 2.051, steps, U)
    }
    for (const s of signs) {
      const x = s === 1 ? r : l,
        z = s === 1 ? b : t
      if (k) {
        walls.box(cx, y + 0.389, z, width - 0.047, 0.788, 0.17, rose)
        walls.box(x, y + 0.392, cz, 0.178, 0.805, span - 0.1, rose)
        trim.box(cx, y + 0.807, z, width - 0.049, 0.091, 0.226, cream)
        trim.box(x, y + 0.817, cz, 0.239, 0.102, span - 0.069, cream)
        trim.box(cx, y + 1.089, z, width - 0.029, 0.064, 0.076, metal)
        trim.box(x, y + 1.096, cz, 0.083, 0.071, span - 0.044, metal)
        for (let j = 0; j < bays; j++)
          trim.box(l + ((j + 0.5) * width) / bays, y + 0.93, z, 0.04, 0.32, 0.05, 0x8d8c84)
        for (const sign of signs)
          trim.box(x, y + 0.961, cz + sign * span * 0.262, 0.042, 0.297, 0.065, 0xa39a88)
        if (c.link?.dir === s) {
          passageEnd(g, c, k, x + s * 2.05)
          continue
        }
        const f = face(x + s * 2.05, cz, -s * PI * 0.5)
        f.box(trim, 0, y + 0.186, 0.09, span + 3.882, 0.284, 0.085, grey)
        for (const j of [-1, 1]) {
          f.box(trim, j * 1.903, y + 1.676, 0.082, 2.584, 1.549, 0.077, 0x84705c)
          f.box(g.glass, j * 1.903, y + 1.661, 0.131, 2.434, 1.369, 0.045, 0x53726f)
          f.box(trim, j * 1.903, y + 1.661, 0.173, 0.063, 1.399, 0.07, cream)
        }
      }
      if (!k) {
        walls.box(cx, h - 0.311, z + s * 0.106, width + 3.804, 0.296, 0.394, cream)
        for (let j = 0; j <= bays; j++) {
          const a = l + (j * width) / bays
          walls.box(a, h - 0.334, z + s * 1.208, 0.291, 0.321, 2.513, ivory)
        }
        for (const a of [l - 1.083, r + 1.083]) {
          trim.box(a, h - 0.294, z + s * 1.027, 0.27, 0.201, 1.256, dark)
          lamps.box(a, h - 0.419, z + s * 1.027, 0.22, 0.071, 1.226, 0xffddbf)
        }
      }
      for (let j = 0; j < bays; j += 2) {
        const u = l + ((j + 0.5) * width) / bays,
          Y = y + h - 0.225
        trim.box(u, Y, z + s * 1.095, 1.41, 0.11, 0.256, 0x968476)
        lamps.box(u, Y - 0.076, z + s * 1.095, 1.342, 0.069, 0.199, 0xffe2bf)
      }
    }
  }
}

function garden(g, o) {
  const { x, z, w, d } = o
  const { walls, trim, plants, rng } = g
  walls.box(x, 0.224, z, w, 0.413, d, 0xb98972)
  trim.box(x, 0.425, z, w + 0.086, 0.098, d + 0.078, 0xddd0aa)
  walls.box(x, 0.492, z, w - 0.226, 0.137, d - 0.22, 0x655441)
  const n = ceil(w / 1.024)
  for (let i = 0; i < n; i++) {
    const a = x - w * 0.5 + ((i + 0.5) * w) / n
    shrub(plants, rng, a, 0.493 + (i % 3) * 0.023, z + 0.14 * (rng() - 0.5), 0.766 + rng() * 0.349, 0.2)
    for (const s of signs) grasses(plants, rng, a, 0.532, z + s * 0.838, 0.438 + rng() * 0.178)
  }
}
function lift(g, o) {
  const { x, z, w, d } = o
  const {
    h,
    n,
    trim,
    walls,
    glass,
    colours: [tile, , cream],
  } = g
  const y = h * n
  walls.box(x, y * 0.5 + 0.929, z, w, y + 1.801, d, tile)
  trim.box(x, y + 1.882, z, w + 0.458, 0.284, d + 0.349, cream)
  trim.box(x, y + 2.115, z, 1.638, 0.291, 1.8, 0x9a9583)
  for (const s of signs) {
    const f = face(x + s * w * 0.5, z, s * PI * 0.5)
    f.box(glass, 0, y * 0.5, 0.011, d - 0.427, y - 0.073, 0.125, s > 0 ? 0x517a83 : 0x8a9392)
    for (const col of signs) {
      f.box(trim, col * (d * 0.5 - 0.359), y * 0.5, 0.084, 0.086, y - 0.026, 0.076, cream)
      f.box(trim, col * 0.204, y * 0.5, 0.077, 0.043, y - 0.103, 0.081, 0x9f9c91)
    }
    for (let j = 0; j < n; j++) {
      f.box(trim, 0, j * h + 0.269, 0.061, d - 0.291, 0.478, 0.161, tile)
      f.box(trim, 0, j * h + 2.56, 0.132, d - 0.308, 0.109, 0.091, 0xa6a29a)
    }
  }
}
export function residenceHall(kit, q, house, lining) {
  const v = house.access
  const { x: X, z: Z, angle } = v.layout
  const { h, n, rng, colours } = house
  const g = pavilion(kit, q, { X, Z, c: cos(angle), s: sin(angle), angle, at: v.point })
  const floor = flooring(kit, v)
  Object.assign(g, {
    kit,
    floor,
    plates: g.layer('内庭 · 走廊地砖', floor.material, 354),
    h: house.level,
    n,
    rng,
    colours,
    tile: g.layer('内庭 · 踏步与走廊板', 'masonry', 381),
    walls: g.layer('内庭 · 廊柱与半墙', 'litStone', 541),
    trim: g.layer('内庭 · 栏杆和家具', 'hall', 127, false),
    doors: g.layer('内庭 · 房门与气窗', lining, 491),
    lamps: g.layer('内庭 · 廊灯', 'lamp', 199, false),
    glass: g.layer('内庭 · 玻璃', 'ice', 256),
    bicycles: g.layer('架空层 · 自行车', 'paint', 77, false),
    plants: g.layer('内庭 · 花池绿植', leaves(kit), 121, false),
  })
  const { courts, p, objects } = v.structure
  floor.plate(g.plates, { p, holes: [] }, -0.243, 0.063, 0xb1ab9d, 0xe1d5be)
  const holes = v.structure.apartments?.holes || courts.flatMap((c) => [c.well, c.cut])
  floor.plate(g.plates, { p, holes }, g.h - 0.216, g.h + 0.047, 0xf4e7d5, 0xe4d9c7, true)
  g.tile.prism({ p, holes: courts.map((c) => c.well) }, h - 0.184, h + 0.022, 0xe8dece, 0xc7c2b1)
  for (const c of courts) {
    gallery(g, c)
    stairs(g, c)
    activity(g, c)
  }
  if (v.structure.apartments) apartmentInterior(g, v.structure.apartments)
  if (v.structure.grad) graduateInterior(g, v.structure)
  for (const o of objects) {
    const { x, z } = o
    if (o.key === 'bed') garden(g, o)
    else if (o.key === 'post') {
      g.walls.box(x, g.h * 0.5 - 0.063, z, 0.49, g.h - 0.137, 0.49, ivory)
      g.trim.box(x, 0.387, z, 0.596, 0.689, 0.596, 0x957662)
      g.trim.box(x, g.h - 0.312, z, 0.723, 0.311, 0.723, colours[1])
    } else if (o.key === 'lift') lift(g, o)
    else if (o.key !== 'gate') residenceFurniture(g, o, courts)
  }
  g.commit()
}

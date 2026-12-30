// The public 2024 campus map locates A, B, C and the two open courts.
// The registered 10-storey envelope takes priority over the designer's
// earlier massing. Gallery, roofs and gardens are visual reconstructions.
import { shrub, leaves, grasses } from './greenery.js'
import { chemistryRooms } from './chemAcademic.js'
import { chemistryHalls } from './chemHalls.js'
import { partition, galleryWall, wingDoors } from './chemDoor.js'
import { xiao } from './xiaoPlan.js'
import { towerLevels } from './towerMesh.js'
import { pavilion, face } from './pavilion.js'
import { random } from '../geometry.js'
import { curtain, casements, shopGlass, finishFloor, interiorFloor } from './materials.js'
import * as T from 'three'

const { PI, abs, round, cos, sin } = Math
const { left, right, depth, start, end, w, h, n, run, cols, gardens } = xiao
const half = PI / 2,
  ivory = 0xeee8da,
  cap = 0xd9d4c9,
  basalt = 0x525854
const bronze = 0x826451,
  light = 0xf9dea1,
  steel = 0xaab5b3,
  black = 0x24373c
const tint = new T.Color(1.438, 1.267, 1.36)
const north = -1,
  south = 1
function assets(kit, q) {
  const p = pavilion(kit, q, xiao)
  const layer = p.layer
  const screen = shopGlass(kit)
  return {
    ...p,
    brick: layer('赤红色凹凸砖墙', 'brick', 2190),
    shade: layer('楼板 · 白色遮阳格栅', 'masonry', 2180),
    dark: layer('逐层退窗 · 深色铝框', 'metal', 382, false),
    panes: layer('外廊与竖向窗格', casements(kit), 2170),
    wall: layer('幕墙与空中通廊', curtain(kit, 'admin'), 1670),
    green: layer('屋面花槽与空中花园', 'masonry', 911),
    top: layer('天面与格栅机房', 'masonry', 1892),
    liner: layer('花岗岩 · 共享中庭', 'hall', 490),
    trim: layer('吊顶与照明', 'lamp', 298, false),
    brass: layer('中庭 · 栏杆与吊件', 'metal', 178, false),
    wood: layer('阶梯与坐凳', 'hall', 263),
    inlay: layer('廊砖及庭院铺地', finishFloor(kit, 'porcelain'), 395, false),
    plants: layer('庭院 · 花叶', leaves(kit), 189, false),
    garden: layer('南北内院 · 树池与花带', 'masonry', 547),
    glass: layer('天窗与内院玻璃', screen, 713, false),
  }
}

// Opposite elevations share a bay rhythm while the inner faces are brighter,
// with projecting walkways, white fascia boards and ochre soffits.
function elevation(g, f, inner = false, low = 0, high = 10, symbol = '', opening = '') {
  const { box, pane, len, pos, dir } = f,
    { brick, shade, panes, dark, trim } = g
  const count = Math.max(3, round(len / (inner ? 3.08 : 2.936))),
    pitch = len / count
  const L = len * 0.5,
    H = high * h
  const from = Math.max(low, 2)
  const cut = opening === 'bridge'
  if (opening) {
    if (low < 4) pane(panes, -L, L, low * h, 4 * h, 0, 0xffffff, count / 8, (4 - low) / 8, 0, 0.25)
    // Real gaps at the ends of the bridges. Inner gallery glazing
    // is transparent so the original courtyards stay visible from above.
    for (const [x, z] of cut
      ? [
          [-L, -1.938],
          [1.938, L],
        ]
      : [[-L, L]]) {
      pane(g.glass, x, z, 4 * h, H, 0, 0xc3d9da, (z - x) / 9, 1)
    }
    if (cut)
      for (let k = 4; k < 10; k++) {
        box(shade, 0, k * h + 3.793, 0.061, 3.936, 1.292, 0.258, ivory)
        for (const s of [-1, 1]) box(dark, s * 1.937, k * h + 1.603, 0.053, 0.129, 3.259, 0.178, bronze)
      }
  } else pane(panes, -L, L, low * h, H, 0, 0xffffff, count / 8, (high - low) / 8, 0, 0.25)
  if (low === 0) {
    box(shade, 0, 0.289, 0.113, len - 0.16, 0.585, 0.413, basalt)
    box(shade, 0, 4.337, 0.193, len - 0.119, 0.398, 0.561, inner ? ivory : cap)
    for (let i = 0; i < count; i++) {
      const u = -L + pitch * (i + 0.5)
      if (i % 2 === 0) {
        box(brick, u, 4.488, 0.242, inner ? 0.56 : 0.79, 8.98, 0.788, tint)
        box(shade, u, 0.491, 0.253, inner ? 0.67 : 0.918, 0.961, 0.882, 0x9c8578)
      } else box(dark, u, 4.379, 0.169, 0.118, 8.66, 0.226, black)
    }
    box(shade, 0, 8.86, 0.516, len - 0.18, 0.556, inner ? 1.79 : 1.51, ivory)
    box(dark, 0, 8.544, 0.892, len - 0.23, 0.081, 0.152, bronze)
  }
  for (let k = from; k < high; k++) {
    const y = k * h
    const D = inner ? 0.789 : 0.518
    if (cut && k >= 4) {
      for (const s of [-1, 1]) {
        const w = L - 1.933
        box(shade, s * (L - w * 0.5), y + 0.234, D * 0.32, w - 0.021, 0.771, D, ivory)
        box(shade, s * (L - w * 0.5), y + 0.693, D * 0.53, w - 0.017, 0.167, D + 0.087, 0xeae4dc)
      }
      continue
    }
    box(inner ? shade : brick, 0, y + 0.254, D * 0.32, len - 0.14, 0.76, D, inner ? ivory : tint)
    box(shade, 0, y + 0.693, D * 0.53, len - 0.078, 0.167, D + 0.097, inner ? 0xeae4dc : 0xd2ac88)
    if (!inner && k === 8) box(shade, 0, y + 0.834, 0.41, len - 0.123, 0.074, 0.21, ivory)
  }
  for (let i = 1; i < count; i++) {
    const u = -L + pitch * i,
      limit = ((cut && abs(u) < 2.261 ? 4 : high) - from) * h
    const periodic = i === 2 || i === count - 2 || (i > count * 0.63 && i < count * 0.95)
    const last = periodic && !inner && !symbol ? Math.min(1.52 * h, limit * 0.7) : 0
    box(
      inner ? shade : brick,
      u,
      from * h + (limit - last) * 0.5 + 0.014,
      0.236,
      inner ? 0.347 : 0.66,
      limit - last - 0.09,
      inner ? 0.568 : 0.795,
      inner ? ivory : tint
    )
    if (last > 0) box(shade, u, H - last / 2, 0.164, 0.235, last - 0.126, 0.55, ivory)
    if (!inner) {
      box(dark, u + 0.398, from * h + limit / 2, 0.075, 0.079, limit - 0.43, 0.245, bronze)
      box(dark, u - 0.398, from * h + limit / 2, 0.074, 0.078, limit - 0.436, 0.242, black)
    }
  }
  for (const s of [-1, 1])
    box(
      brick,
      (L - 0.46) * s,
      (H + low * h) / 2,
      0.11,
      0.87,
      H - low * h - (abs(f.s) > 0.5 ? 0.039 : 0.023),
      0.541,
      tint
    )
  box(shade, 0, H - 0.267, 0.289, len - 0.186, 0.301, 0.866, cap)
  box(brick, 0, H + 0.578, 0.177, len - 0.115, 1.387, 0.673, tint)
  box(shade, 0, H + 1.328, 0.107, len - 0.063, 0.165, 0.766, 0xcda78c)
  box(shade, 0, H + 1.486, 0.187, len - 0.117, 0.166, 0.88, basalt)
  if (symbol) {
    const x = -L + 2.48
    box(shade, x, 8.569, 1.235, 3.735, 2.86, 0.479, 0x7f402e)
    g.tag(symbol, ...pos(x, 8.51, 1.477), 3.62, 2.58, dir, { color: '#fbf1da', font: 'bold 97px Arial' })
    box(trim, x, 9.997, 1.233, 3.69, 0.089, 0.254, light)
  }
}
const lo = -34.29,
  hi = 33.682,
  west = -15.5,
  east = 15.025
const bar = 16.499,
  mid = 29.283,
  last = 96.78,
  far = 116.641
const gap = 52.03,
  rear = 69.04
function links(g, d, l, r, s) {
  const { shade, brick, dark, green, wall, trim } = g
  const z = (d * (gap + rear)) / 2,
    D = rear - gap
  // Cross-galleries recessed between two flanking wings.
  for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    const y = k * h,
      canopy = k === 10
    const a = (r + l) / 2
    const halfWidth = canopy ? 4.031 : 6.581
    shade.box(a, y - 0.167, z, halfWidth * 2, 0.347, D + 0.087, ivory)
    if (canopy) {
      brick.box(a, y + 0.652, z, halfWidth * 2 + 0.316, 1.263, D - 0.113, tint)
      shade.box(a, y + 1.326, z, halfWidth * 2 + 0.427, 0.154, D - 0.136, cap)
      continue
    }
    for (const j of [-1, 1]) {
      const edge = a + halfWidth * j
      const f = face(a + 3.585 * j, z, j * half, D)
      f.pane(k >= 4 ? g.glass : wall, -D * 0.5, D * 0.5, y, y + h, 0, 0xe9ebef, 0.826, 1 / 6, 0, k / 6)
      if (k >= 4) {
        f.box(dark, 0, y + 0.76, 0.051, D - 0.033, 0.076, 0.132, steel)
        for (let i = -2; i <= 2; i++)
          f.box(dark, i * 3.169, y + h * 0.49, -0.024, 0.139, h - 0.081, 0.145, bronze)
      }
      if (k > 0) {
        shade.box(edge, y + 0.376, z, 0.394, 0.793, D - 0.063, 0xd2c2af)
        green.box(edge, y + 0.812, z, 0.566, 0.47, D - 0.327, j === s ? 0x477340 : 0x5e8546)
        for (let i = 0; i < 8; i++)
          green.sphere(
            edge + j * 0.116,
            y + 1.018,
            z - 7.18 + 2.048 * i,
            1.08,
            0.658 + ((i * 43 + k * 7) % 8) * 0.039,
            2.52,
            i % 3 === 0 ? 0x60853a : 0x507238,
            6,
            3
          )
        dark.box(edge - 0.22 * j, y + 1.143, z, 0.076, 0.074, D - 0.279, basalt)
      }
      for (let i = 0; i < 4; i++)
        trim.box(a + 3.954 * j, y + h - 0.382, z - 6 + 4 * i, 0.339, 0.177, 1.06, 0xf7edcf)
    }
  }
}

function roofTerraces(g, d) {
  const { top, shade, green, dark } = g
  const Y = 10 * h
  const shrubs = random(31 + d)
  for (const side of [-1, 1]) {
    const x = side < 0 ? (lo + west) / 2 : (hi + east) / 2
    for (const v of [23.66, 106.08]) {
      top.box(x, Y + 0.654, d * v, 7.46, 1.421, 7.062, 0xdec8ab)
      shade.box(x, Y + 1.469, d * v, 7.834, 0.206, 7.398, 0xd5c4af)
      for (let i = 0; i < 4; i++)
        dark.box(x + side * 3.762, Y + 0.364 + i * 0.19, d * v, 0.111, 0.114, 6.1, black)
      for (let i = 0; i < 2; i++) {
        top.cyl(x + (i ? 1.8 : -1.8), Y + 1.52, d * v, 1.26, 1.372, 0.123, 0x999589, 10)
        dark.cyl(x + (i ? 1.8 : -1.8), Y + 1.62, d * v, 1.13, 1.158, 0.115, 0x3e4243, 10)
      }
    }
    for (let j = 0; j < 4; j++) {
      const u = x + (j % 2 ? 4.401 : -4.401),
        v = d * (j < 2 ? 39.38 : 82.091)
      for (let i = 0; i < 3; i++) {
        const z = v + 5.816 * (i - 1)
        top.cyl(u, Y - 0.094, z, 2.86, 2.86, 0.561, 0xccc9b9, 6)
        green.cyl(u, Y + 0.423, z, 2.634, 2.668, 0.134, i % 2 ? 0x718344 : 0x668144, 6)
        for (let k = 0; k < 4; k++)
          green.sphere(
            u + 1.05 * cos(k * half),
            Y + 0.67,
            z + 1.17 * sin(k * half),
            1.22 + shrubs(),
            0.88 + shrubs() * 0.52,
            1.42 + shrubs(),
            [0x709245, 0x617e35, 0x829c55, 0x577739][k],
            6,
            3
          )
      }
    }
  }
  for (const z of [d * 22.83, d * 106.55]) {
    top.box(0, Y + 0.15, z, 22.397, 0.415, 4.972, 0xbbad99)
    for (let k = -4; k <= 4; k++)
      green.cyl(k * 2.37, Y + 0.338, z, 1.04, 1.17, 0.545, k % 2 ? 0x648941 : 0x80944a, 6)
  }
}
function towers(g, d) {
  const { top, shade } = g
  const xy = (z, sgn, l = lo, r = hi) => face((r + l) / 2, z * d, sgn * d > 0 ? 0 : PI, r - l)
  const wing = (x, a, b, j) => face(x, ((a + b) * d) / 2, j * half, b - a)
  const H = 10 * h
  // Two open-ended wings meet the central lower building. Keep the break
  // across both façades so the open bridge is visible from the courtyards.
  elevation(g, xy(far, 1))
  elevation(g, xy(bar, -1), false, 4)
  elevation(g, xy(last, -1, west, east), true, 0, 10, '', 'court')
  elevation(g, xy(mid, 1, west, east), true, 1, 10, '', 'court')
  for (const [l, r, s] of [
    [lo, west, -1],
    [east, hi, 1],
  ]) {
    const out = s < 0 ? l : r,
      inn = s < 0 ? r : l
    elevation(g, wing(out, bar, gap, s))
    elevation(g, wing(inn, mid, gap, -s), true, 0, 10, '', 'court')
    elevation(g, wing(out, rear, far, s), false, 0, 10, d === north ? 'A' : 'C')
    elevation(g, wing(inn, rear, last, -s), true, 0, 10, '', 'court')
    elevation(g, xy(gap, 1, l, r), true, 0, 10, '', 'bridge')
    elevation(g, xy(rear, -1, l, r), true, 0, 10, '', 'bridge')
    links(g, d, l, r, s)
  }
  for (const [a, b, u, v] of [
    [bar, mid, gap, gap],
    [far, last, rear, rear],
  ]) {
    const q = {
      p: [
        [lo, d * a],
        [hi, d * a],
        [hi, d * u],
        [east, d * u],
        [east, d * b],
        [west, d * b],
        [west, d * v],
        [lo, d * v],
      ],
    }
    top.poly(q, H + 0.008, 0xbdb6a5)
    shade.poly(q, H - 0.24, 0xc7c2b5, 4, true)
  }
  roofTerraces(g, d)
}

function gradin({ wood, brass, trim }) {
  const steps = [[0, 0.012]],
    unit = run / n
  for (let i = 1; i <= n; i++) steps.push([(i - 1) * unit, (h * i) / n], [i * unit, (h * i) / n])
  steps.push([run, 0.012])
  const offset = wood.p.length
  wood.extrusion(-w * 0.5, w * 0.5, steps, 0xc4905c, true)
  for (let j = offset; j < wood.p.length; j += 3) {
    const z = wood.p[j]
    wood.p[j] = start - wood.p[j + 2]
    wood.p[j + 2] = z
  }
  for (let i = 0; i < n; i++) {
    const x = start - unit * i,
      y = ((i + 1) * h) / n
    wood.box(x - 0.044, y + 0.003, 0, 0.069, 0.011, w - 0.036, 0xf5d599)
    wood.box(x + 0.003, y - 0.047, 0, 0.009, 0.038, w - 0.1, 0x8a6049)
    if (i % 2 === 0)
      for (let j = 1; j < 5; j++)
        wood.box(x - unit / 2, y + 0.002, -w / 2 + (w * j) / 5, 0.41, 0.007, 0.007, 0x94724d)
    if (i % 3 === 0)
      for (const d of [-1, 1]) {
        const z = d * (w * 0.5 - 0.128)
        brass.cyl(x - 0.173, y - 0.02, z, 0.032, 0.039, 1.016, steel, 7)
        brass.cyl(x - 0.173, y - 0.035, z, 0.082, 0.082, 0.07, black, 8)
        trim.box(x + 0.012, y - 0.093, z - d * 0.13, 0.024, 0.046, 0.177, light)
      }
  }
  for (const d of [-1, 1])
    for (const m of [1.047, 0.551, 0.317]) {
      const z = d * (w * 0.5 - 0.128)
      brass.beam(
        [start + 0.17, m + 0.06, z],
        [end - 0.117, h + m - 0.056, z],
        m > 1 ? 0.056 : 0.021,
        m > 1 ? steel : bronze,
        8
      )
    }
}
const midX = (left + right) / 2,
  span = right - left
const midFloor = (l, r, z) => ({
  p: [
    [l, -z],
    [l, z],
    [r, z],
    [r, -z],
  ],
})
function balustrade(b, a, p, y, tint) {
  const dx = p[0] - a[0],
    dz = p[1] - a[1]
  const count = round(Math.hypot(dx, dz) / 1.56)
  for (let i = 0; i <= count; i++) {
    const t = (i + 0.11) / (count + 0.22)
    b.box(a[0] + dx * t, y + 0.557, a[1] + dz * t, 0.066, 1.171, 0.063, tint)
  }
  for (const h of [0.19, 0.413, 0.642, 0.869, 1.127])
    b.bar(a, p, y + h, h < 1 ? 0.035 : 0.072, h < 1 ? 0.032 : 0.071, h < 1 ? tint : steel)
}
function gallery(g) {
  const { liner, brass, trim, brick, glass, top } = g
  const floors = 4,
    H = h * floors
  for (let k = 1; k <= floors; k++) {
    const y = k * h,
      a = k === 1 ? end : -13.93,
      b = 16.83,
      d = 8.93
    const p = midFloor(left + 0.07, right - 0.07, depth - 0.08),
      hole = midFloor(a, b, d)
    const ledge = -6.55,
      t = xiao.turn,
      side = k === 2 ? -1 : k === 3 ? 1 : 0
    if (side < 0)
      hole.p = [
        [a, -t],
        [a, d],
        [b, d],
        [b, -d],
        [ledge, -d],
        [ledge, -t],
      ]
    if (side > 0)
      hole.p = [
        [a, -d],
        [a, t],
        [ledge, t],
        [ledge, d],
        [b, d],
        [b, -d],
      ]
    p.holes = [hole.p.reverse()]
    liner.prism(p, y - 0.321, y, ivory, 0xe7dab9)
    if (k < floors) {
      for (const s of [-1, 1])
        balustrade(brass, [(s === side ? ledge : a) + 0.081, d * s], [b - 0.081, d * s], y, basalt)
      // The landing remains open across the full width of the great stair.
      if (k !== 1) {
        balustrade(brass, [a, side < 0 ? -t : -d + 0.058], [a, side > 0 ? t : d - 0.058], y, basalt)
        balustrade(brass, [ledge, side * t], [ledge, side * (d - 0.019)], y, basalt)
        if (k === 3) balustrade(brass, [a + 0.053, t], [-9.662, t], y, basalt)
        else balustrade(brass, [-10.395, -t], [-9.748, -t], y, basalt)
      } else
        for (const s of [-1, 1]) balustrade(brass, [a, s * (w / 2 - 0.023)], [a, s * (d - 0.117)], y, basalt)
      balustrade(brass, [b, -d + 0.086], [b, d - 0.086], y, basalt)
      for (const d of [-1, 1]) {
        const f = face(midX, (depth - 0.111) * d, d < 0 ? 0 : PI, span)
        galleryWall(g, f, d, k, tint)
        for (let j = -6; j <= 6; j++) {
          const x = j * 3.972
          f.box(trim, x, y + 4.119, 3.432, 1.73, 0.107, 0.387, 0xffefd8)
        }
      }
    }
    for (const s of [-1, 1])
      trim.box((a + b) / 2, y - 0.324, (d + 0.332) * s, b - a - 1.6, 0.046, 0.105, 0xffd495)
  }
  for (const [x, z] of cols) {
    brick.cyl(x, 0.018, z, 0.419, 0.438, H - 0.193, tint, 12)
    liner.cyl(x, 0.014, z, 0.488, 0.496, 0.31, basalt, 12)
    for (const y of [h, h * 2, h * 3]) liner.cyl(x, y - 0.524, z, 0.533, 0.461, 0.196, ivory, 12)
  }
  // Glazed sawtooth skylight. The open centre throws a grid of changing
  // shadows onto the lower steps and reveals a three-storey atrium.
  for (const d of [-1, 1]) {
    const points = (x, z) => [x, H + 2.82 - abs(z) * 0.283, z]
    const z = d * 9.334
    const quad = [points(-14.27, 0), points(-14.27, z), points(17.17, z), points(17.17, 0)]
    glass.quad(...(d === 1 ? quad : quad.reverse()), 0xb9d4db)
    for (let i = 0; i <= 12; i++) {
      const x = -14.29 + (31.51 * i) / 12
      top.beam(points(x, 0), points(x, z), 0.129, ivory, 6)
      if (i % 2 === 0) {
        top.beam([x, H - 0.18, 0.07 * d], points(x, z), 0.161, ivory, 6)
        brass.beam([x, H + 0.01, d * 0.064], points(x, z * 0.58), 0.07, steel, 6)
      }
    }
    for (let i = 1; i <= 4; i++)
      top.box(1.45, H + 2.89 - 0.283 * abs((z * i) / 4), (z * i) / 4, 31.74, 0.13, 0.17, ivory)
  }
  top.box(1.451, H + 2.875, 0, 31.79, 0.236, 0.42, ivory)
  for (const x of [-14.27, 17.17]) glass.tri([x, H, -9.33], [x, H + 2.82, 0], [x, H, 9.33], 0xe0dfd6)
}

function doors(g, f, opening, span, heading) {
  const { pane, box, dir, pos } = f
  const { brass, glass, trim, liner } = g
  for (const s of [-1, 1]) {
    const i = opening * s,
      j = s * span
    pane(glass, Math.min(i, j), Math.max(i, j), 0.087, 3.46, 0.031, 0xbad7d6)
    const n = round((span - opening) / 1.81)
    for (let k = 0; k <= n; k++) {
      box(brass, i + ((j - i) * k) / n, 1.759, 0.032, k ? 0.082 : 0.164, 3.514, 0.134, black)
    }
    box(brass, (i + j) / 2, 0.12, 0.018, span - opening, 0.19, 0.17, bronze)
    box(brass, (i + j) / 2, 1.11, 0.082, span - opening, 0.061, 0.043, steel)
    box(brass, (i + j) / 2, 1.219, 0.076, span - opening, 0.026, 0.042, steel)
    box(brass, i + s * 0.233, 1.314, 0.112, 0.061, 0.968, 0.173, steel)
    box(brass, i + s * 0.233, 1.316, -0.044, 0.067, 0.964, 0.161, bronze)
    box(liner, j, 1.82, 0.018, 0.324, 3.697, 0.319, ivory)
  }
  box(liner, 0, 3.872, 0.024, span * 2, 0.783, 0.438, 0xe7d8b7)
  box(brass, 0, 3.421, 0.019, span * 2 - 0.032, 0.211, 0.323, black)
  box(trim, 0, 3.338, 0.187, opening * 2 - 0.08, 0.056, 0.06, 0xecffdb)
  if (heading) {
    box(brass, 0, 3.843, 0.266, opening * 1.742, 0.591, 0.077, 0x2b5648)
    g.tag(heading, ...pos(0, 3.84, 0.3066), opening * 1.67, 0.541, dir, { color: '#fff7dd' })
  }
}
function centreDoor(g, side) {
  const x = side < 0 ? left : right,
    F = face(x, 0, half * side, depth * 2)
  const { box, pane, pos, dir } = F
  const { liner, dark, brick, wall, shade, trim } = g
  const extension = side < 0 ? 5.79 : 2.834
  doors(g, F, 3.15, 7.8, '筱园 1 号 · B 座')
  for (const s of [-1, 1]) {
    box(liner, s * 12.104, 2.254, -0.08, 8.625, 4.49, 0.466, 0xc4af8c)
    for (let i = 0; i < 3; i++) box(brick, s * (8.706 + i * 3.234), 2.259, 0.227, 0.449, 4.51, 0.669, tint)
    for (const v of [5.83, 11.14]) {
      const [a, , z] = pos(s * v, 0, extension - 0.72)
      brick.cyl(a, 0.037, z, 0.365, 0.568, 5.341, tint, 12)
      shade.cyl(a, 0.016, z, 0.617, 0.628, 0.534, 0x615343, 12)
      shade.cyl(a, 5.154, z, 0.562, 0.367, 0.27, cap, 12)
    }
  }
  box(shade, 0, 5.43, extension * 0.468, 26.783, 0.34, extension + 0.56, ivory)
  for (let i = -6; i <= 6; i++) box(trim, i * 1.955, 5.237, extension * 0.562, 1.273, 0.087, 0.234, light)
  box(brick, 0, 5.873, extension + 0.143, 27.014, 1.469, 0.653, tint)
  box(shade, 0, 6.683, extension + 0.071, 27.19, 0.158, 0.93, cap)
  box(dark, 0, 5.301, extension + 0.466, 26.84, 0.106, 0.071, bronze)
  g.tag('化学材料综合楼', ...pos(0, 5.952, extension + 0.472), 12.2, 1.581, dir, {
    color: '#fff9da',
    sub: 'CHEMISTRY AND MATERIALS BUILDING',
  })
  pane(wall, -depth, depth, 4.172, 4 * h, 0, 0xffffff, 1.25, 0.5)
  for (let k = 1; k < 4; k++) {
    box(brick, 0, k * h + 0.087, 0.244, depth * 2 - 0.05, 0.532, 0.78, tint)
    box(shade, 0, k * h + 0.45, 0.192, depth * 2 - 0.087, 0.181, 0.842, ivory)
  }
  for (let k = -4; k <= 4; k++) box(brick, k * 3.873, 11.157, 0.214, 0.475, 13.362, 0.606, tint)
  box(brick, 0, 4 * h + 0.359, 0.195, depth * 2 - 0.025, 0.858, 0.831, tint)
  box(shade, 0, 4 * h + 0.853, 0.182, depth * 2 - 0.037, 0.137, 0.941, cap)
}

function arcade(g, d) {
  const { liner, wall, brick, trim, inlay, shade } = g
  const rightward = d > 0 ? 0 : PI
  const opening = face(0, d * depth, rightward + PI, 11.16)
  const lib = d === north ? '化学学院' : '材料科学与工程学院'
  doors(g, opening, 2.59, 5.44, lib + '  ·  ' + (d === north ? 'A' : 'C') + ' 座')
  doors(g, face(0, d * mid, rightward, 11.16), 2.59, 5.43, 'B 座  ·  中庭')
  const span = mid - depth
  const side = (a, b) => {
    const x = (a + b) / 2,
      D = b - a
    liner.box(x, 2.172, (d * (depth + mid)) / 2, D, 4.321, span - 0.019, 0xded0b6)
    const f = face(x, d * mid, rightward, D)
    f.pane(wall, -D / 2, D / 2, 0.061, h, 0.118, 0xffffff, D / 13, 1 / 6)
    for (let i = 0; i < round(D / 2.56); i++)
      f.box(brick, -D / 2 + 1.29 + i * 2.56, 2.241, 0.299, 0.312, 4.494, 0.521, tint)
    const inner = face(x, d * depth, rightward + PI, D)
    for (let k = 1; k <= round(D / 2.61); k++)
      inner.box(brick, D / 2 - k * 2.61 + 1.18, 2.198, 0.166, 0.347, 4.427, 0.456, tint)
    shade.box(x, 4.356, d * mid, D - 0.089, 0.33, 0.858, ivory)
  }
  side(west, -5.556)
  side(5.556, east)
  for (const s of [-1, 1]) {
    const a = s < 0 ? lo : east,
      b = s < 0 ? west : hi
    const A = face((a + b) / 2, d * depth, rightward + PI, b - a)
    const x = s < 0 ? left : right
    partition(g, A, d, tint)
    liner.box(x - s * 0.38, 2.193, d * 15.48, 0.651, 4.329, 1.198, cap)
  }
  liner.box(0, h - 0.141, (d * (depth + mid)) / 2, 11.07, 0.27, span + 0.278, ivory)
  for (let i = 0; i < 4; i++) {
    trim.box(0, 4.159, d * (depth + 1.41 + i * 3.282), 5.395, 0.142, 0.337, light)
    for (const s of [-1, 1])
      brick.box(s * 5.453, 2.115, d * (depth + 1.473 + i * 3.218), 0.425, 4.219, 0.645, tint)
  }
  inlay.poly(
    {
      p: [
        [-5.574, depth * d],
        [5.574, depth * d],
        [5.574, mid * d],
        [-5.574, mid * d],
      ],
    },
    0.059,
    0xe9dec7,
    9.46
  )
  const f = face(0, mid * d, rightward, 30)
  f.box(brick, 0, 5.173, 1.551, 18.613, 1.462, 0.395, tint)
  f.box(shade, 0, 4.496, 0.791, 18.439, 0.32, 1.862, ivory)
  g.tag(lib, ...f.pos(0, 5.207, 1.751), 13.58, 1.251, rightward, { color: '#fcf5dd' })
}
function gardensAndCourt(g, d) {
  const { garden, inlay, wood, brass, plants } = g
  const rng = random(117 + d)
  const p = [
    [west, mid * d],
    [east, mid * d],
    [east, last * d],
    [west, last * d],
  ]
  inlay.poly({ p }, 0.056, 0xe3d9c8, 8.81)
  for (const s of [-1, 1])
    garden.bar([s * 2.743, mid * d], [s * 2.743, last * d], 0.058, 0.17, 0.024, 0x9e8672)
  for (const [x, z] of gardens) {
    if (z * d < 0) continue
    garden.box(x, 0.187, z, 6.47, 0.328, 10.613, 0xb69d80)
    garden.box(x, 0.374, z, 6.543, 0.127, 10.691, cap)
    garden.box(x, 0.463, z, 5.95, 0.128, 10.203, 0x6c7a39)
    for (const a of [-1, 1]) {
      for (let k = 0; k < 9; k++) {
        const u = x + (2.028 + 0.286 * rng()) * a
        const v = z - 4.23 + 1.067 * k
        shrub(plants, rng, u, 0.491, v, 0.783 + rng() * 0.52, k % 4 === 1 ? 0.56 : 0.077)
        grasses(plants, rng, u - 0.83 * a, 0.502, v + 0.23, 0.551)
      }
    }
    const seatX = x - Math.sign(x) * 3.175
    for (let j = 0; j < 4; j++)
      wood.box(seatX + Math.sign(x) * (0.142 * j - 0.092), 0.512, z, 0.121, 0.16, 3.618, 0xb87540)
    for (const a of [-1, 1]) brass.box(seatX, 0.434, z + a * 1.217, 0.551, 0.1, 0.106, steel)
  }
}

function terrazzo(kit, g) {
  const tex = interiorFloor(
    kit,
    'xiaoAtrium',
    'porcelain',
    span,
    depth * 2,
    ({ occlusion: ao, rim }) => {
      for (const [x, z] of cols) ao(x - left, z + depth, 0.816, 0.816, 0.633, 0.55)
      ao((start + end) / 2 - left, depth, run, w, 0.56, 0.645)
      ao(span * 0.5, depth, span - 0.012, 2 * depth - 0.012, 0.08, 0.32)
      rim(0, depth - 3.28, 12.46, 6.58, 'x', '#ffecb764')
      for (const y of [0, depth * 2]) ao(span * 0.5, y, span, 0.177, 0.481, 0.624)
    },
    1024
  )
  const ground = g.layer('中庭 · 浅金色地砖', tex, 286, false)
  ground.quad(
    [left, 0.059, depth],
    [right, 0.059, depth],
    [right, 0.059, -depth],
    [left, 0.059, -depth],
    0xf4e0c7
  )
  for (const d of [-1, 1]) {
    g.liner.box(midX, 0.06, 8.596 * d, span, 0.015, 0.163, 0x976542)
    g.liner.box(midX, 0.061, 8.319 * d, span, 0.017, 0.057, 0xd29166)
  }
}
export function xiaoGarden(kit, q) {
  const g = assets(kit, q)
  terrazzo(kit, g)
  for (const d of [north, south]) {
    towers(g, d)
    arcade(g, d)
    gardensAndCourt(g, d)
    centreDoor(g, d)
  }
  gallery(g)
  wingDoors(g)
  gradin(g)
  terraceStairs(g)
  g.commit()
  chemistryHalls(kit, q)
  chemistryRooms(kit, q)
  towerLevels(kit, q)
}

function terraceStairs({ liner, brass, trim, tag }) {
  for (const q of xiao.upper) {
    const { sign, a, w, n, dd, d, base } = q
    const v = (i) => sign * (i * dd - d / 2)
    // A slim threshold overlaps the landing seam. The two independent
    // floor meshes are quantized to float coordinates about 4 km away.
    brass.box(a, base + 0.016, v(0) - 0.022 * sign, w - 0.089, 0.049, 0.147, 0xa88862)
    const flight = [[0, 0.052]]
    for (let i = 1; i <= n; i++) {
      const y = base + (h * i) / n
      flight.push([(i - 1) * dd, (h * i) / n + 0.05], [i * dd + (i === n ? 0.057 : 0), (h * i) / n + 0.05])
      brass.box(a, y + 0.052, v(i - 1) + 0.061 * sign, w - 0.123, 0.017, 0.059, 0xad8551)
      if (i % 3 === 1)
        for (const m of [-1, 1]) {
          const r = a + m * (w / 2 - 0.13)
          brass.box(r, y + 0.488, v(i - 0.508), 0.061, 1.062, 0.058, basalt)
          trim.box(r - m * 0.183, y - 0.029, v(i - 1) - sign * 0.004, 0.152, 0.062, 0.029, light)
        }
    }
    flight.push([d + 0.057, h - 0.337], [0, -0.337])
    const first = liner.p.length
    liner.extrusion(-w / 2, w / 2, flight, ivory)
    for (let i = first; i < liner.p.length; i += 3) {
      liner.p[i] += a
      liner.p[i + 1] += base
      if (sign < 0) liner.p[i] = 2 * a - liner.p[i]
      liner.p[i + 2] = (liner.p[i + 2] - d * 0.5) * sign
    }
    for (const m of [-1, 1]) {
      const x = a + m * (w / 2 - 0.13)
      for (const y of [0.278, 0.516, 0.773, 1.124]) {
        brass.beam(
          [x, base + y, v(0.073)],
          [x, base + y + h, v(n + 0.07)],
          y > 1 ? 0.048 : 0.018,
          y > 1 ? bronze : basalt,
          7
        )
      }
    }
  }
  for (let j = 1; j <= 3; j++) {
    const z = j === 1 ? 8.93 : -8.93,
      x = j === 1 ? 9.68 : 6.111,
      r = j === 1 ? PI : 0
    const shift = j === 1 ? -1 : 1
    const y = j * h - 0.163
    liner.box(x, y, z + shift * 0.046, 2.231, 0.625, 0.101, 0x2d5549)
    tag(j + 1 + ' F   ·   B 座', x, y, z + shift * 0.098, 2.168, 0.584, r, { color: '#f5e9ce' })
  }
}

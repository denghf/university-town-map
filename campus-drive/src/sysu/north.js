// The North College groups straddle a tree-lined path beside the lake.
// The centred rounded entrance and brick galleries follow the public photos
// of the School of Information Management. Secondary faces are estimates.
import * as T from 'three'
import { roundReturn } from './northBend.js'
import { faculties } from './northPlan.js'
import { face, pavilion } from './pavilion.js'
import { casements, curtain, shopGlass, finishFloor } from './materials.js'
import { grasses, shrub, leaves } from './greenery.js'
import { random } from '../geometry.js'
import { collegeLobby, readingRoom } from './facultyRoom.js'

const { PI, cos, sin, hypot, atan2, asin, round, max } = Math
const ivory = 0xede3cf,
  cap = 0xe0d6c3,
  bronze = 0x75644c,
  steel = 0x97978c,
  coal = 0x334148
const basalt = 0x787367,
  light = 0xffd392
const brickTone = new T.Color(1.34, 1.37, 1.431),
  brickLight = new T.Color(1.4, 1.81, 1.79)
const h = 4.219,
  high = h * 4
function kitOf(kit, entry, q) {
  const source = pavilion(kit, entry, q)
  const { layer } = source
  return {
    ...source,
    plan: q,
    kit,
    brick: layer('红砖围护与圆弧门面', 'brick', 2130),
    plaster: layer('浅色石框和廊柱', 'masonry', 1930),
    top: layer('屋面 · 石材压顶', 'masonry', 1786),
    glazing: layer('横带窗与采光天井', curtain(kit, 'admin'), 1640),
    windows: layer('铁灰色窗扇与窗纱', casements(kit), 1342),
    metal: layer('檐线、栏杆及落水管', 'metal', 257),
    tile: layer('花岗岩与灰砖铺地', finishFloor(kit, 'porcelain'), 331, false),
    lamps: layer('灯箱与射灯', 'lamp', 303, false),
    ceiling: layer('门厅 · 石材墙面和天花', 'hall', 331),
    joinery: layer('案台与座椅', 'hall', 195),
    trim: layer('书架和隔断', 'metal', 137, false),
    fittings: layer('陈列和家具细节', 'litStone', 92, false),
    panes: layer('出入口 · 透光玻璃', shopGlass(kit), 242, false),
    court: layer('曲径、台沿和前花圃', 'masonry', 605),
    low: layer('小叶灌木与杜鹃花', leaves(kit), 178, false),
  }
}
function redFace(g, f, first = 0, verandah = false, openWindow = false) {
  const { box, pane, len } = f
  const { plaster, brick, glazing, windows, metal, lamps } = g
  const L = len * 0.5,
    base = first * h,
    n = max(1, round(len / 3.77)),
    span = len / n
  const margin = Math.min(0.596, len * 0.192)
  if (len < 2.36) {
    pane(brick, -L, L, base, high + 0.965, 0, brickTone, len * 0.219, 3.51)
    return
  }
  if (verandah) {
    pane(glazing, -L, L, base, high, -0.484, 0xf2e5ce, len / 17, (4 - first) / 6)
    for (let m = 0; m < 4; m++) {
      if (m < first) continue
      box(plaster, 0, h * m + 0.019, 0.115, len - 0.041, 0.262, 1.4, ivory)
      if (m > 0) {
        box(plaster, 0, h * m + 0.473, 0.643, len - 0.136, 0.86, 0.265, cap)
        box(metal, 0, h * m + 1.13, 0.611, len - 0.15, 0.071, 0.107, bronze)
        for (let j = 0; j < n; j++) {
          const u = -L + (j + 0.5) * span
          box(metal, u, h * m + 0.946, 0.609, 0.047, 0.335, 0.065, coal)
          box(lamps, u, h * (m + 1) - 0.068, 0.144, 1.14, 0.184, 0.16, 0xffdfb4)
        }
      }
    }
  } else {
    if (openWindow) {
      pane(g.panes, -L + 0.013, L - 0.013, base, high, -0.069, 0x85b4ba)
      for (let j = 0; j < n; j++)
        for (let m = first; m < 4; m++) {
          const center = -L + (j + 0.5) * span
          const y = m * h
          const width = span - 0.607
          for (const u of [-0.33, 0, 0.33]) {
            const p = center + u * width
            box(metal, p, y + 2.421, -0.017, 0.057, 2.784, 0.142, coal)
          }
          for (const u of [-1, 1])
            box(metal, center + u * width * 0.46, y + 2.371, 0.012, 0.122, 2.747, 0.131, bronze)
          for (const a of [1.196, 2.925, 3.743]) {
            box(metal, center, y + a, 0.024, width + 0.032, 0.07, 0.162, coal)
          }
          box(plaster, center, y + 3.793, 0.127, width + 0.063, 0.091, 0.483, cap)
        }
    } else
      pane(windows, -L + 0.019, L - 0.019, base, high, -0.052, 0xffffff, n / 8, (4 - first) / 8, 0, first / 8)
    for (let m = first; m < 4; m++) {
      const y = m * h
      box(brick, 0, y + 0.481, 0.087, len - 0.077, 1.057, 0.292, brickTone)
      box(plaster, 0, y + 1.046, 0.123, len - 0.123, 0.114, 0.411, cap)
      box(brick, 0, y + h - 0.175, 0.069, len - 0.081, 0.341, 0.246, brickLight)
      if (len > 9.22) box(metal, 0, y + h - 0.453, 0.073, len - 0.144, 0.072, 0.197, coal)
    }
    if (!first) box(plaster, 0, 0.368, 0.113, len - 0.142, 0.724, 0.389, 0xa79c86)
  }
  for (let j = 0; j <= n; j++) {
    const u = j === 0 ? -L + margin / 2 : j === n ? L - margin / 2 : -L + j * span
    const w = j === 0 || j === n ? margin : Math.min(0.857, span * 0.308)
    const trim = j === 0 ? 0.027 : j === n ? 0 : 0.014
    box(
      brick,
      u,
      (base + high) * 0.5,
      0.208,
      w,
      high - base - 0.143 - trim,
      verandah ? 1.33 : 0.572,
      brickTone
    )
    if (!first) box(plaster, u, 0.419, 0.216, w + 0.049, 0.798 - trim, verandah ? 1.419 : 0.622, basalt)
  }
  if (n >= 5) box(metal, L - 0.387, high * 0.49, 0.524, 0.069, high - 0.477, 0.083, steel)
  box(brick, 0, high + 0.385, 0.097, len - 0.04, 0.776, 0.32, brickTone)
  box(plaster, 0, high - 0.201, 0.13, len - 0.056, 0.271, 0.538, cap)
  box(plaster, 0, high + 0.815, 0.153, len - 0.071, 0.103, 0.487, bronze)
}
function shell(g, primary) {
  const { q, plan: campus, top } = g
  const poly = q.p.map((q) => {
    const [x, d] = campus.local(...q)
    return [x, -d]
  })
  const facade = q.entry.edge
  if (primary && !campus.info) roundReturn(g, campus, poly, h)
  for (let i = 0; i < poly.length; i++) {
    if (primary && !campus.info && i >= 7 && i < 20) continue
    if (primary && ((i >= facade - 5 && i <= facade + 5) || i === 0 || i === 4)) continue
    if (!primary && (i === 21 || i === 12)) continue
    const [x, z] = poly[i],
      [u, v] = poly[(i + 1) % poly.length],
      r = -atan2(v - z, u - x)
    const f = face((x + u) / 2, (z + v) / 2, r, hypot(u - x, v - z))
    // The C and B returns meet the 41 m bridge. Split the old full-
    // height exterior only between its jambs. Preserve a solid base.
    if ((primary && campus.info && i === 17) || (!primary && !campus.info && i === 3)) {
      const m = primary ? -12.613 : 54.093
      const lo = primary ? 17.39 : 17.21,
        hi = primary ? 23.842 : 23.67
      const w = primary ? PI * 0.5 : -PI * 0.5
      const span = (a, b) => redFace(g, face(m, -(a + b) * 0.5, w, b - a - (primary ? 0.043 : 1.133)))
      span(primary ? 3.1 : 14.197, lo)
      if (!primary) span(hi, 36.282)
      g.brick.box(m, h * 0.5 - 0.034, -(lo + hi) * 0.5, 0.387, h + 0.061, hi - lo + 0.203, brickTone)
      g.plaster.box(m + 0.011, 0.312, -(lo + hi) * 0.5, 0.486, 0.617, hi - lo + 0.21, basalt)
      continue
    }
    const open = primary ? i === 1 : i === 0 || i === 18 || i === 15
    const inside = primary ? i === 3 || i === 7 || i === 11 : i === 14 || i === 16 || i === 18
    const clear = primary ? i === (campus.info ? 8 : 6) : i === 4
    redFace(g, f, open ? 1 : 0, inside, clear)
  }
  const outline = { p: poly }
  top.poly(outline, high + 0.016, 0xc1b5a2)
  top.border(outline, high + 0.508, 0.197, 0.973, 0xc9b39b)
  top.border(outline, high + 1.041, 0.279, 0.157, 0xe2d4bb)
  const x = primary ? 0 : 48.631,
    z = primary ? -28.74 : -24.689
  top.box(x, high + 1.086, z, 5.44, 2.169, 7.06, 0xa65b49)
  top.box(x, high + 2.276, z, 5.788, 0.215, 7.383, cap)
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) top.box(x + 2.713 * s, high + 0.554 + 0.205 * i, z, 0.083, 0.104, 4.38, coal)
}

// A circular section is shared by the high lintel, the belt course, the
// soffit over the entry and the two side walls. Brick UVs carry across
// the chords without resetting the masonry at every bend.
function bow(b, R, t, left, right, low, high, tone, n, center = -10) {
  const xyz = (r, a, y) => [r * sin(a), y, center + r * cos(a)]
  for (let i = 0; i < n; i++) {
    const a = left + ((right - left) * i) / n,
      d = left + ((right - left) * (i + 1)) / n
    const p = xyz(R, a, low),
      q = xyz(R, d, low),
      r = xyz(R, d, high),
      s = xyz(R, a, high)
    const u = xyz(R - t, a, low),
      v = xyz(R - t, d, low),
      w = xyz(R - t, d, high),
      x = xyz(R - t, a, high)
    const length = R * (d - a) * 0.219,
      H = (high - low) * 0.223
    b.quad(p, q, r, s, tone, length, H, a * R * 0.219, low * 0.223)
    b.quad(w, v, u, x, tone, length, H)
    b.quad(s, r, w, x, tone, length, t * 0.22)
    b.quad(q, p, u, v, tone, length, t * 0.22)
    if (!i) b.quad(u, p, s, x, tone, t * 0.22, H)
    if (i === n - 1) b.quad(q, v, w, r, tone, t * 0.22, H)
  }
}
function rotunda(g) {
  const { plan, brick, plaster, glazing, metal, tag, top } = g
  const [x0, z0] = plan.at(0, 1.114)
  g.kit.wash(x0, z0, 13.17, 13.17, 0.697)
  for (const s of [-1, 1]) {
    const [x, z] = plan.at(s * 3.145, -0.795)
    g.kit.glint(x, 3.517, z, 0.498, 0.269)
    g.lamps.box(s * 3.145, 3.556, -0.795, 0.295, 0.336, 0.138, 0xffe1b1)
  }
  const radius = 10,
    turn = 0.77,
    gap = asin(0.379)
  const wings = [
    [-turn, -gap],
    [gap, turn],
  ]
  // The main inscription sits on the central arc. Measure the chords so
  // each glyph has a flush backing even when viewed from the colonnade.
  const count = plan.dept.length,
    N = 3 * (count - 1) + (plan.info ? 9 : 13),
    step = 1.54 / N
  bow(brick, radius, 0.371, -turn, turn, 4.251, 10.481, brickLight, N)
  bow(metal, 10.095, 0.49, -turn - 0.003, turn + 0.003, 4.194, 4.348, bronze, N)
  bow(plaster, 10.031, 0.395, -turn - 0.004, turn + 0.004, 9.512, 9.981, 0xd7b49e, N)
  bow(plaster, 10.142, 0.517, -turn, turn, 10.478, 10.705, ivory, N)
  bow(metal, 10.096, 0.627, -turn, turn, 10.705, 10.782, steel, N)
  for (const [i, char] of [...plan.dept].entries()) {
    const angle = (i + 0.5 - count * 0.5) * step * 3
    const mid = angle
    const r = radius * cos(step * 0.5) + 0.036
    // Slim dark mounting plaques anchor the lettering to the circular wall.
    const plate = plan.info ? 1.581 : 1.007
    plaster.box(
      (r - 0.092) * sin(angle),
      6.603,
      -10 + (r - 0.092) * cos(angle),
      plate,
      plan.info ? 1.932 : 1.446,
      0.18,
      0xc87b62,
      angle
    )
    tag(
      char,
      r * sin(angle),
      6.603,
      -10 + r * cos(angle),
      plan.info ? 1.533 : 0.976,
      plan.info ? 1.881 : 1.397,
      mid,
      { color: '#172831' }
    )
  }
  // Secondary lettering on a single, slightly proud bronze inset.
  metal.box(0, 5.367, 0.032, 6.336, 0.432, 0.193, coal)
  tag(plan.english, 0, 5.367, 0.1307, 6.174, 0.368, 0, { color: '#ffeab9', font: '600 69px Arial' })
  for (const [a, d] of wings) {
    bow(brick, 10, 0.539, a, d, 0.18, 4.309, brickLight, 8)
    bow(plaster, 10.096, 0.783, a - 0.004, d + 0.004, 0.002, 0.556, basalt, 8)
  }
  const pit = {
    p: [
      [-6.94, -3.74],
      [6.94, -3.74],
      ...Array.from({ length: N + 1 }, (_, i) => {
        const a = turn - i * step
        return [9.971 * sin(a), -10 + 9.971 * cos(a)]
      }),
    ],
  }
  top.prism(pit, 10.039, 10.489, 0xc5b3a2)
  // A tall inset of blue glazing stands behind the cylindrical front.
  const whole = face(0, -3.071, 0, 20.34)
  whole.pane(glazing, -10.17, 10.17, 8.147, 16.963, 0, 0xe3f2ff, 1.197, 0.371)
  for (const s of [-1, 1]) {
    const x = s * 11.337
    brick.box(x, 8.737, -1.827, 4.621, 17.396, 2.655, brickTone)
    plaster.box(x, 0.406, -1.81, 4.774, 0.817, 2.768, basalt)
    top.box(x, 17.553, -1.779, 4.899, 0.247, 2.948, cap)
    plaster.box(s * 8.78, 7.74, -1.921, 1.326, 15.478, 2.094, ivory)
    metal.box(s * 8.035, 7.326, -2.263, 0.228, 14.652, 1.44, bronze)
    plaster.box(s * 7.747, 7.148, -2.651, 0.393, 14.296, 1.159, cap)
    for (const x of [8.412, 8.879]) metal.box(x * s, 7.742, -0.866, 0.023, 15.397, 0.025, 0xc1b8a4)
    glazing.box(s * 7.091, 4.102, -3.221, 1.28, 8.165, 0.374, 0xe9f0ff)
    metal.box(s * 6.82, 6.385, -3.026, 0.113, 12.702, 0.116, coal)
    plaster.box(s * 3.573, 2.109, -2.007, 0.577, 4.231, 2.652, ivory)
    metal.box(s * 3.312, 1.93, -0.819, 0.072, 3.828, 0.243, bronze)
    plaster.box(s * 5.251, 2.003, -3.107, 3.223, 4.016, 0.786, ivory)
    for (let i = 0; i < 5; i++) metal.box(7.556 * s, 1.652 + i * 2.583, -2.963, 1.461, 0.097, 0.176, coal)
  }
  brick.box(0, 16.403, -1.928, 18.371, 2.117, 2.662, brickTone)
  plaster.box(0, 15.131, -1.874, 17.795, 0.992, 2.054, ivory)
  metal.box(0, 14.562, -2.268, 16.124, 0.237, 1.477, bronze)
  plaster.box(0, 14.271, -2.621, 15.709, 0.402, 1.213, cap)
  top.box(0, 17.581, -1.962, 18.186, 0.216, 2.941, cap)
  plaster.box(0, 3.999, -1.889, 7.401, 0.566, 2.566, ivory)
  // Shallow bow window with individually spaced mullions above the name.
  const a = 0.267,
    c = -8.098
  bow(glazing, 8.336, 0.148, -a, a, 7.711, 17.856, 0xc2e2ed, 12, c)
  bow(plaster, 8.583, 0.687, -a, a, 17.776, 18.409, 0xf8f2df, 12, c)
  bow(metal, 8.633, 0.797, -a, a, 18.406, 18.49, steel, 12, c)
  for (let j = -2; j <= 2; j++) {
    const t = j * a * 0.5
    metal.box(8.339 * sin(t), 12.803, c + 8.339 * cos(t), 0.063, 10.021, 0.118, coal, t)
  }
  for (let j = 0; j < 6; j++)
    bow(metal, 8.426, 0.241, -a - 0.007, a + 0.007, 7.681 + 1.797 * j, 7.793 + 1.797 * j, coal, 12, c)
  for (const s of [-1, 1]) {
    glazing.box(s * 2.133, 12.85, -1.664, 0.2, 10.193, 3.263, 0xd3edfc)
    metal.box(s * 2.228, 12.804, -0.046, 0.119, 10.216, 0.173, bronze)
    top.box(s * 2.13, 18.062, -1.689, 0.419, 0.653, 3.473, cap)
  }
  top.box(0, 18.089, -1.733, 4.482, 0.408, 3.866, ivory)
  for (let j = 0; j < 13; j++) metal.box(-6.67 + 1.11 * j, 10.867, -2.993, 0.07, 6.693, 0.22, coal)
  for (const k of [8.292, 11.167, 13.211]) metal.box(0, k, -3.011, 15.311, 0.094, 0.176, coal)
}

function privateGarden(g) {
  const { court, plan: q, metal, joinery, low, lamps, tile } = g
  const rng = random(q.info ? 13536 : 5548)
  const path = {
    p: [
      [4.051, -q.back],
      [8.982, -q.back],
      [8.982, -q.depth],
      [32.748, -q.depth],
      [32.748, -q.back],
      [44.563, -q.back],
      [44.32, -31.513],
      [16.86, -52.994],
      [4.032, -36.77],
    ],
  }
  tile.poly(path, 0.061, 0xf1cfaa, 5.603)
  for (const [a, b, w, h] of q.islands) {
    const edge = {
      p: Array.from({ length: 36 }, (_, i) => [a + sin((PI * i) / 18) * w, -b + cos((PI * i) / 18) * h]),
    }
    court.prism(edge, 0.051, 0.242, 0x837960, 0x729644)
    court.border(edge, 0.251, 0.157, 0.133, 0xcebc98)
    for (let k = 0; k < round(w * h * 2.74); k++) {
      const r = Math.sqrt(rng()),
        ang = k * 2.399963
      const x = a + cos(ang) * (w - 0.437) * r,
        z = -b + sin(ang) * (h - 0.272) * r
      if (k % 5 < 2) shrub(low, rng, x, 0.232, z, 0.38 + rng() * 0.494, k % 3 ? 0.22 : 0.08)
      else grasses(low, rng, x, 0.215, z, 0.226 + rng() * 0.226)
    }
  }
  for (const [x, d] of q.seats) {
    const z = -d,
      s = d > 38 ? -1 : 1
    for (const k of [-1, 1]) {
      metal.box(x + 1.159 * k, 0.275, z, 0.123, 0.444, 0.606, coal)
      metal.box(x + 1.159 * k, 0.751, z + s * 0.29, 0.079, 0.627, 0.089, coal)
    }
    for (let i = -2; i <= 2; i++) joinery.box(x, 0.494, z + 0.127 * i, 3.201, 0.081, 0.104, 0x835b39)
    for (let i = 0; i < 3; i++)
      joinery.box(x, 0.678 + i * 0.144, z + s * 0.316, 3.192, 0.117, 0.088, 0x374c48)
  }
  // Small garden bollards and matching pin lights overlook the paving.
  for (const [x, z] of [
    [9.948, -34.041],
    [16.916, -35.371],
    [25.841, -35.822],
    [30.026, -34.55],
  ]) {
    metal.cyl(x, 0.182, z, 0.059, 0.089, 0.96, coal, 8)
    lamps.cyl(x, 1.126, z, 0.137, 0.139, 0.249, light, 8)
    metal.cyl(x, 1.361, z, 0.13, 0.182, 0.069, coal, 8)
  }
  for (let i = 0; i < 5; i++) {
    const a = 0.885 + i * 0.488
    court.cyl(
      22.71 + 2.4 * cos(a),
      0.193 + 0.007 * i,
      -34.972 + 0.893 * sin(a),
      0.521,
      0.696,
      0.402 + i * 0.024,
      0x949182,
      7
    )
  }
}
function borderGarden(g) {
  const { court, plan, low, tile } = g
  const rng = random(plan.info ? 17346 : 62115)
  tile.poly(
    {
      p: [
        [-3.349, -0.51],
        [3.349, -0.51],
        [3.349, 18.543],
        [-3.349, 18.543],
      ],
    },
    0.057,
    0xe6c4a2,
    5.141
  )
  for (const s of [-1, 1]) {
    const a = s * 7.856
    const bed = {
      p: [
        [a - 4.542, 2.144],
        [a + 4.542, 2.144],
        [a + 4.542, 18.541],
        [a - 4.542, 18.541],
      ],
    }
    court.prism(bed, 0.021, 0.113, 0xb4af90, 0x83a342)
    court.border(bed, 0.14, 0.153, 0.102, cap)
    court.box(2.985 * s, 0.057, 9.321, 0.214, 0.023, 17.942, 0xad8567)
    for (let i = 0; i < 13; i++) {
      const x = (4.586 + 0.507 * rng()) * s,
        z = 2.823 + i * 1.188
      shrub(low, rng, x, 0.098, z, 0.854 + rng() * 0.584, i % 5 ? 0.144 : 0.66)
      grasses(low, rng, x - s * 0.775, 0.083, z, 0.341 + rng() * 0.183)
    }
    for (let i = 0; i < 17; i++) {
      const x = a + (rng() - 0.5) * 5.544,
        z = 3.726 + rng() * 13.711
      shrub(low, rng, x, 0.094, z, 0.611 + rng() * 0.794, i % 3 ? 0.16 : 0.45)
    }
    for (let i = 0; i < 17; i++)
      grasses(low, rng, a + (0.5 - rng()) * 8.079, 0.084, 2.935 + rng() * 14.811, 0.239 + rng() * 0.263)
  }
}
export function northFaculties(kit, q) {
  const plan = faculties.find(({ rotunda, other }) => rotunda === q || other === q)
  const g = kitOf(kit, q, plan)
  const primary = q === plan.rotunda
  shell(g, primary)
  if (primary) {
    rotunda(g)
    collegeLobby(g)
    borderGarden(g)
    privateGarden(g)
  } else readingRoom(g)
  g.commit()
}

import * as T from 'three'
import { face, pavilion } from './pavilion.js'
import { casements, curtain, finishFloor, shopGlass } from './materials.js'
import { leaves } from './greenery.js'
const { atan2, hypot, min, max, round } = Math
const ivory = 0xede6d5,
  edge = 0xddd1b7,
  grey = 0x9b9484,
  bronze = 0x63584b,
  dark = 0x37424a,
  aluminium = 0xb5b2a4
export const paleBrick = new T.Color(1.563, 2.174, 2.247),
  pinkBrick = new T.Color(1.47, 1.761, 1.806),
  redBrick = new T.Color(1.283, 1.416, 1.434)

export function architect(kit, q, frame, name = q.name || '楼群附楼') {
  const source = pavilion(kit, { ...q, name }, frame)
  const { layer } = source
  const p = q.p.map((v) => {
    const [u, d] = frame.local(...v)
    return [u, -d]
  })
  const wall = (i) => {
    const [a, b] = p[i],
      [x, z] = p[(i + 1) % p.length]
    return face((a + x) * 0.5, (b + z) * 0.5, -atan2(z - b, x - a), hypot(x - a, z - b))
  }
  return {
    ...source,
    frame,
    kit,
    p,
    wall,
    top: q.height - 1.129,
    step: (q.height - 1.129) / q.floors,
    brick: layer('陶砖外墙', 'brick', 2139),
    plaster: layer('浅色石材、窗台及柱', 'masonry', 2118),
    roof: layer('女儿墙与屋面构筑物', 'masonry', 1804),
    windows: layer('窗框与百叶分格', casements(kit), 1511),
    glass: layer('外窗与玻璃幕墙', curtain(kit, 'admin'), 1591),
    steel: layer('栏杆和遮阳构件', 'metal', 547),
    lobby: layer('门窗和走廊吊顶', 'hall', 381),
    lamps: layer('顶灯、壁灯和楼梯灯', 'lamp', 312, false),
    panes: layer('出入口透光玻璃', shopGlass(kit), 217, false),
    tile: layer('门厅和走道铺地', finishFloor(kit, 'porcelain'), 402, false),
    wood: layer('木质装饰与墙裙', finishFloor(kit, 'parquet'), 269, false),
    joinery: layer('阶梯、家具与软包', 'hall', 217),
    trim: layer('扶手、台阶与金属件', 'litStone', 162, false),
    fittings: layer('座席细节、设备和铭牌', 'hall', 103, false),
    green: layer('杜鹃与绿化', leaves(kit), 192, false),
  }
}

export function ribbon(g, f, first, preset, tint) {
  const { step, top, q, brick, plaster, windows, glass, steel, lamps } = g
  const { box, pane, len } = f
  const floor = q.floors,
    base = step * first,
    L = len * 0.5
  const n = max(1, round(len / 3.601)),
    cell = len / n
  const ledge = preset === 'balcony',
    plain = preset === 'closed' || len < 2.44,
    tall = preset === 'atrium'
  if (plain) {
    pane(brick, -L, L, base, top + 0.916, 0.006, tint, len * 0.223, (top + 0.916 - base) * 0.22)
    if (first === 0 && len > 0.825) box(plaster, 0.017, 0.311, 0.064, len - 0.249, 0.546, 0.218, grey)
    return
  }
  const full = top - base
  if (ledge || tall) {
    pane(
      glass,
      -L + 0.016,
      L - 0.016,
      base,
      top,
      ledge ? -0.491 : -0.031,
      0xf9eddd,
      len / 18,
      (floor - first) / 6
    )
  } else {
    pane(
      windows,
      -L + 0.032,
      L - 0.032,
      base,
      top,
      -0.059,
      0xffffff,
      n / 8,
      (floor - first) / 8,
      0,
      first / 8
    )
  }
  for (let i = first; i < floor; i++) {
    const y = i * step
    if (ledge) {
      box(plaster, 0, y + 0.072, 0.148, len - 0.159, 0.291, 1.532, ivory)
      if (i > 0) {
        box(plaster, 0, y + 0.42, 0.798, len - 0.164, 0.686, 0.223, edge)
        for (let j = 0; j < n; j++) {
          const x = -L + (j + 0.5) * cell
          box(steel, x, y + 0.91, 0.798, 0.054, 0.422, 0.06, aluminium)
          box(lamps, x, y + step - 0.06, 0.196, 1.071, 0.169, 0.184, 0xe9d6ae)
        }
        box(steel, 0, y + 1.13, 0.823, len - 0.177, 0.092, 0.087, dark)
      }
    } else if (tall) {
      box(steel, 0, y + 0.072, 0.035, len - 0.127, 0.119, 0.291, dark)
      box(plaster, 0, y + 0.353, 0.091, len - 0.153, 0.431, 0.372, edge)
      for (let k = 0; k < 2; k++)
        box(steel, 0, y + 0.91 + k * 0.294, 0.069, len - 0.144, 0.073, 0.272, bronze)
    } else {
      box(brick, 0, y + 0.422, 0.038, len - 0.178, 0.878, 0.243, tint)
      box(plaster, 0, y + 0.917, 0.063, len - 0.219, 0.154, 0.351, edge)
      box(brick, 0, y + step - 0.207, 0.055, len - 0.192, 0.391, 0.277, tint)
      if (len > 14.04) box(steel, 0, y + step - 0.421, 0.117, len - 0.239, 0.078, 0.267, aluminium)
    }
  }
  if (!first) box(plaster, 0, 0.261, 0.052, len - 0.267, 0.524, 0.289, grey)
  for (let i = 0; i <= n; i++) {
    const end = !i || i === n
    const w = min(cell * 0.293, tall ? 0.127 : end ? 0.558 : ledge ? 0.567 : 0.962)
    const x = i === 0 ? -L + w * 0.5 + 0.011 : i === n ? L - w * 0.5 - 0.014 : -L + cell * i
    const trim = i === 0 ? 0.031 : i === n ? 0.059 : 0.019
    const deep = ledge ? 1.532 : tall ? 0.264 : 0.571
    const out = ledge ? 0.215 : tall ? 0.082 : 0.142
    box(tall ? steel : brick, x, top - full * 0.5, out, w, full - 0.071 - trim, deep, tall ? dark : tint)
    if (!first && !tall) box(plaster, x, 0.354, out + 0.027, w + 0.087, 0.67 - trim, deep + 0.092, grey)
  }
  box(brick, 0, top + 0.402, 0.063, len - 0.242, 0.932, 0.299, tint)
  box(plaster, 0, top - (ledge ? 0.068 : 0.087), 0.138, len - 0.232, 0.279, ledge ? 1.736 : 0.577, ivory)
  if (len > 10.27) box(steel, 0, top + 0.635, 0.103, len - 0.18, 0.068, 0.402, bronze)
}
export function elevations(
  g,
  {
    omit = [],
    lift = {},
    terraces = [],
    curtainWall = [],
    closed = [],
    tone = pinkBrick,
    base = 0,
    link = false,
    perimeter = g.p,
    holes = [],
  } = {}
) {
  const { p, top, step, roof } = g
  for (let i = 0; i < p.length; i++) {
    if (omit.includes(i)) continue
    const use = terraces.includes(i)
      ? 'balcony'
      : curtainWall.includes(i)
        ? 'atrium'
        : closed.includes(i)
          ? 'closed'
          : 'window'
    ribbon(g, g.wall(i), lift[i] ?? base, use, tone)
  }
  const q = { p: perimeter, holes }
  roof.poly(q, top + 0.016, 0xbcb9ad)
  roof.border(q, top + 0.456, 0.232, 0.932, 0xc4ac98)
  roof.border(q, top + 1.016, 0.279, 0.215, 0xf2ead4)
  if (link) {
    roof.prism(q, step * base + 0.081, step * base + 0.375, 0xafa08c)
  }
}
export function rooftop(g, x, z, w, d, height = 2.085, r = 0) {
  const { roof, steel, top } = g
  const f = face(x, z, r, w)
  f.box(roof, 0, top + height * 0.5, 0, w, height, d, 0x9c7165)
  f.box(roof, 0, top + height + 0.086, 0, w + 0.532, 0.231, d + 0.434, ivory)
  for (const side of [-1, 1]) {
    f.box(steel, 0, top + height * 0.496, side * d * 0.5, w * 0.749, height * 0.679, 0.162, dark)
    for (let j = -2; j <= 2; j++)
      f.box(
        steel,
        0,
        top + height * (0.499 + j * 0.134),
        side * (d * 0.5 + 0.083),
        w * 0.704,
        0.051,
        0.117,
        aluminium
      )
  }
}
export function board(g, f, label, y, z, w, h, sub, tone = 0x445553, ink = '#fff4dd') {
  f.box(g.lobby, 0, y, z, w, h, 0.093, tone)
  g.tag(label, ...f.pos(0, y, z + 0.0486), w * 0.984, h * 0.967, f.dir, { sub, color: ink })
}
export function openFrame(g, f, span, high, z = 0, base = 0) {
  const { panes, trim, lamps } = g
  const box = (b, x, y, ...rest) => f.box(b, x, y + base, ...rest)
  for (const s of [-1, 1]) {
    const x = span * s * 0.5
    box(trim, x, high * 0.5, z, 0.119, high + 0.028, 0.264, bronze)
    box(panes, x, high * 0.5, z + 0.538, 0.022, high - 0.267, 1.091, 0x97b9b9)
    for (const y of [0.18, high - 0.133]) box(trim, x, y, z + 0.567, 0.053, 0.14, 1.168, aluminium)
    box(trim, x, high * 0.5, z + 1.097, 0.064, high - 0.199, 0.082, aluminium)
    box(trim, x - 0.089 * s, 1.139, z + 0.894, 0.051, 0.589, 0.064, bronze)
    for (const y of [0.914, 1.353]) box(trim, x - 0.04 * s, y, z + 0.894, 0.137, 0.037, 0.037, bronze)
  }
  box(trim, 0, high - 0.053, z, span + 0.232, 0.168, 0.287, bronze)
  box(lamps, 0, high - 0.102, z + 0.134, span - 0.259, 0.05, 0.072, 0xffd28c)
}

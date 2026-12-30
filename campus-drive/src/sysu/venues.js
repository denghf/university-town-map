// Indoor sports venues on the south side of the library. Volumes use the
// same north-facing datum as the navigation, collision and roof-cover probes.
import { Stone, tau } from './kit.js'
import { arena } from './geo.js'
import { arenaInterior, courtLines } from './arenaInterior.js'
import { finishFloor } from './materials.js'
const { PI, sin, cos, abs } = Math
const metal = 0xb5bbaf,
  offwhite = 0xebe9d9,
  coal = 0x34454a,
  clay = 0xa96d48
function local({ x, z }) {
  const at = (u, y, v) => [x + u, y, z + v]
  function box(b, u, y, v, w, h, d, c) {
    b.box(x + u, y, z + v, w, h, d, c)
  }
  return { at, box }
}
function batches(kit, name, parts) {
  for (const [b, k, r, tag, cast = true] of parts) kit.finish(b, name, k, r, cast, tag)
}
function roofFrames(beams, lamps, at, z, w, base, rise, n = 20) {
  const p = (i, h = 0) => at(w * (i / n - 0.5), base + rise * sin((i * PI) / n) + h, z)
  for (let k = 0; k < n; k++) {
    beams.beam(p(k), p(k + 1), 0.11, 0xd8d9cf, 6)
    beams.beam(p(k, -0.97), p(k + 1, -0.97), 0.088, 0x656e6c, 5)
    beams.beam(p(k, k % 2 ? 0 : -0.97), p(k + 1, k % 2 ? -0.97 : 0), 0.061, metal, 5)
    if (k % 4 === 2) {
      beams.beam(p(k, -0.97), p(k, -1.41), 0.057, coal)
      lamps.cyl(...p(k, -1.57), 0.29, 0.48, 0.18, 0xffedc2, 12)
    }
  }
}
export function stadium(kit) {
  const name = '体育馆',
    { x: X, z: Z, run, top, steps, landing, rails } = arena
  const { at, box } = local(arena)
  const structure = new Stone(),
    skin = new Stone(),
    rim = new Stone(),
    panes = new Stone(),
    detail = new Stone(),
    bright = new Stone()
  const floor = new Stone(),
    lines = new Stone(),
    truss = new Stone(),
    lights = new Stone(),
    court = new Stone()
  const stone = 0xa49c8b,
    fin = 0x8d8270
  // Linked north and south stair landings at the competition level.
  box(structure, 0, (top + 0.02) / 2, 0.225, 71.76, top - 0.02, 71.33, 0xab704b)
  for (const s of [-1, 1]) {
    box(skin, s * 24.1, 3.32, -36.65, 23.52, 6.58, 2.77, clay)
    box(skin, s * 35.61, 13.94, -0.45, 0.442, 14.79, 73.91, stone)
    box(skin, s * 31.71, 14.73, -37.96, 8.36, 14.44, 2.82, 0xaca593)
    box(panes, s * 26.56, 14.28, -35.9, 2.78, 12.22, 0.374, 0x335865)
    // Each side elevation has a recessed bank of vertical glass lights,
    // with a projecting ribbon of concrete at either end.
    box(panes, s * 35.887, 13.22, -0.59, 0.152, 10.14, 54.85, 0x4d6c73)
    for (let j = -12; j <= 12; j++) {
      const v = j * 2.22 - 0.61
      box(rim, s * 36.071, 13.53, v, 0.478, 10.83, 0.136, 0xb8b5a6)
      if (j % 4 === 0) box(bright, s * 35.99, 13.3, v + 0.97, 0.09, 8.89, 1.61, 0x8fa19f)
    }
    for (let j = 0; j < 4; j++) box(rim, s * 36.002, 9.12 + j * 2.11, -0.483, 0.093, 0.091, 54.91, 0xc7c3b5)
    // The north overhang casts a deep shadow across an inclined curtain wall.
    box(skin, 0, 15.72, s * (s > 0 ? 35.712 : 36.247), 50.61, 11.36, s > 0 ? 5.011 : 3.94, 0xa49a89)
    box(rim, 0, 20.808, s * 38.246, 50.7, 0.137, 0.162, fin)
    // Preserve a full-height opening below the transom at the top of the
    // entrance stair. The lower panes stop at the projecting stone jambs.
    if (s < 0) {
      const clear = 2.72
      for (const side of [-1, 1]) {
        box(panes, side * (32.475 + clear) * 0.5, 8.46, -34.78, 32.475 - clear, 3.66, 0.23, 0x40616a)
      }
      box(panes, 0, 9.389, -34.795, 2 * clear + 0.027, 1.832, 0.22, 0x3e606a)
      box(rim, 0, 8.544, -34.819, 5.571, 0.194, 0.329, 0xc3ccb8)
    }
    for (let j = -6; j <= 6; j++) {
      const x = 3.76 * j
      const h = 4.67 + 2.88 * Math.cos((j * PI) / 13)
      box(rim, x, 10.13 + h / 2, s * 38.49, 1.09, h, 0.733, 0x8a8275)
      box(skin, x, 10.25 + h / 2, s * 38.887, 1.061, h - 0.19, 0.12, 0xb1a58f)
      for (let k = 0; k < 3; k++)
        box(detail, x, 9.91 + h - k * 0.216, s * 38.963, 0.976, 0.073, 0.054, 0x968b79)
    }
    for (let n = 1; n < 5; n++) {
      box(detail, 0, 10.14 + n * 2.016, s * 38.221, 50.41, 0.021, 0.024, 0x817764)
      if (s < 0)
        for (let side of [-1, 1])
          box(detail, side * 31.71, 10.23 + n * 2.012, -39.373, 7.96, 0.022, 0.027, fin)
    }
  }
  // Tall flank panels frame the open doorway at the top of the stair.
  for (const s of [-1, 1]) {
    box(panes, s * 16.23, 6.88, -35.32, 26.87, 3.68, 0.351, 0x2e525f)
    box(rim, s * 2.693, 6.893, -35.394, 0.186, 3.71, 0.554, 0xc3ceb9)
    for (let k = 0; k <= 7; k++) {
      const u = s * (2.884 + 3.18 * k),
        v = s * (2.884 + 3.18 * (k + 1))
      const p = (x, y) => at(x, 6.98 + 2.96 * y, -38.15 + 2.78 * y)
      if (k > 2) {
        const face = [p(u, 0), p(v, 0), p(v, 1), p(u, 1)]
        panes.quad(...(s > 0 ? face.reverse() : face), k % 3 === 1 ? 0x78989c : 0x526e73)
        rim.beam(p(v, 0), p(v, 1), 0.082, metal, 6)
        rim.beam(p(u, 0.76), p(v, 0.76), 0.055, 0xb9c6c5, 5)
      } else {
        box(detail, u, 6.6, -35.554, 0.109, 3.18, 0.145, metal)
        box(bright, s * (3.19 + 3.12 * k), 6.691, -35.519, 0.491, 2.93, 0.086, k === 1 ? 0x658587 : 0x93a297)
      }
    }
    box(structure, s * 7.43, 2.51, -37.307, 9.35, 4.96, 3.834, 0xaf704f)
    box(rim, s * 11.86, 5.376, -37.294, 0.34, 0.84, 4.08, 0x977b64)
    box(structure, s * 22.45, 1.728, -38.087, 15.92, 3.275, 0.316, 0x663f2e)
    for (let n = -3; n <= 3; n++) {
      box(panes, s * (22.47 + n * 2.132), 1.6, -38.26, 2.048, 2.647, 0.093, 0x2a4147)
      box(detail, s * (22.47 + n * 2.132), 2.144, -38.334, 2.081, 0.078, 0.084, 0xb9b7ab)
    }
    box(floor, s * 15.79, 7.28, -34.741, 26.014, 4.47, 0.43, 0xae8966)
  }
  box(structure, 0, top * 0.5, -37.24, 24.62, top, 4.12, 0xb5744c)
  box(skin, 0, 9.364, -35.478, 24.61, 1.456, 1.21, 0x998e7b)
  box(rim, 0, 8.802, -36.701, 25.53, 0.37, 2.44, 0xbab4a1)
  box(detail, 0, 9.459, -37.347, 7.793, 1.272, 2.67, 0x585144)
  kit.text('体育馆', X, 9.459, Z - 38.685, 6.9, 1.205, PI)
  box(bright, 0, 8.586, -37.82, 24.65, 0.083, 0.051, 0xe8cf99)
  const start = landing - run
  const rise = top / steps,
    tread = run / steps
  const profile = [[Z + start, 0.015]]
  for (let k = 1; k <= steps; k++) {
    const y = k * rise,
      z = start + tread * k
    profile.push([Z + z - tread, y], [Z + z, y])
    box(detail, 0, y + 0.006, z - tread + 0.036, 23.66, 0.016, 0.039, 0xe3c9aa)
    if (k % 4 === 1)
      for (const u of rails) {
        box(lights, u * 0.962, y - 0.073, z - tread - 0.007, 0.442, 0.062, 0.023, 0xffdfa3)
        kit.glint(X + u * 0.962, y - 0.073, Z + z - tread - 0.037, 0.73)
      }
  }
  profile.push([Z + landing, 0.015])
  structure.extrusion(X - 11.98, X + 11.98, profile, 0xb88a65, true)
  for (const u of rails) {
    const side = abs(u) > 11
    if (side) {
      const x = X + Math.sign(u) * 12.08
      skin.extrusion(
        x - 0.196,
        x + 0.196,
        [
          [Z + start - 0.047, 0.03],
          [Z + start - 0.047, 0.56],
          [Z + landing + 0.061, top + 0.56],
          [Z + landing + 0.061, 0.03],
        ],
        0xa96e52
      )
    }
    for (let i = 0; i <= 7; i++) {
      const t = i / 7
      detail.cyl(...at(u, 0.112 + top * t, start + run * t + 0.063), 0.033, 0.045, 0.934, 0x859593, 8)
    }
    rim.beam(at(u, 1.03, start), at(u, top + 1.03, landing), 0.064, metal, 8)
    detail.beam(at(u, 0.684, start), at(u, top + 0.684, landing), 0.027, metal)
  }
  // Pleated vault. Ends are closed with clerestory glazing, not a filled box.
  const roof = (i, v, h = 0) => at(-34.4 + (68.8 * i) / 36, 21.282 + 2.64 * sin((PI * i) / 36) + h, v)
  for (let i = 0; i < 36; i++) {
    skin.quad(
      roof(i, 36.71),
      roof(i + 1, 36.71),
      roof(i + 1, -36.71),
      roof(i, -36.71),
      i % 2 ? 0xbbb5a7 : 0xb8ae9e
    )
    if (i % 2 === 0) rim.beam(roof(i, 36.64), roof(i, -36.62), 0.113, 0x939185, 5)
    floor.quad(
      roof(i, -35, -0.23),
      roof(i + 1, -35, -0.23),
      roof(i + 1, 35, -0.23),
      roof(i, 35, -0.23),
      0xb1b1aa
    )
    for (const s of [-1, 1]) {
      const p = (k) => [roof(k, 0)[0], 19.36, Z + s * 35.05]
      if (s > 0) panes.quad(p(i), p(i + 1), roof(i + 1, 35.05), roof(i, 35.05), 0x619298)
      else panes.quad(p(i + 1), p(i), roof(i, -35.05), roof(i + 1, -35.05), 0x619298)
    }
  }
  for (let j = -4; j <= 4; j++) roofFrames(truss, lights, at, j * 7.69, 59.12, 20.44, 2.51)
  // Main competition floor. Spectator seats, pitch and goals are scenic props.
  box(floor, 0, top - 0.097, 0.1, 39.16, 0.205, 69.197, 0x4d8286)
  const planks = new Stone()
  planks.quad(
    at(-14.083, top + 0.022, 33.687),
    at(14.083, top + 0.022, 33.687),
    at(14.083, top + 0.022, -33.687),
    at(-14.083, top + 0.022, -33.687),
    0xfffcf7,
    6,
    13
  )
  const paint = (a, b, c, d, w = 0.092, h = 0.026) =>
    lines.strip([X + a, Z + b], [X + c, Z + d], w, top + h, offwhite)
  courtLines(lines, X, top, Z)
  paint(-7.5, 0, 7.5, 0)
  lines.ring(X, Z, 1.79, 0.085, top + 0.025, offwhite)
  for (const s of [-1, 1]) {
    const v = 14 * s
    paint(-7.5, v, 7.5, v)
    paint(s * 7.5, -14, s * 7.5, 14)
    lines.strip([X, Z + v], [X, Z + 8.185 * s], 4.94, top + 0.024, 0xb5624b)
    for (let u of [-2.45, 2.45]) paint(u, v, u, 8.2 * s)
    paint(-2.45, 8.2 * s, 2.45, 8.2 * s)
    lines.ring(X, Z + 8.2 * s, 1.8, 0.082, top + 0.027, offwhite, 32)
    for (let i = 0; i < 32; i++) {
      const a = (PI * i) / 32,
        b = (PI * (i + 1)) / 32
      paint(6.75 * cos(a), s * (12.48 - 6.75 * sin(a)), 6.75 * cos(b), s * (12.48 - 6.75 * sin(b)))
    }
    box(court, 0, top + 0.55, 16.39 * s, 2.08, 1.055, 2.19, 0x284969)
    court.beam(at(0, top + 1.02, 16.79 * s), at(0, top + 3.46, 13.034 * s), 0.143, 0x35587b)
    box(court, 0, top + 3.414, 12.82 * s, 1.833, 1.078, 0.112, 0xe1e5dd)
    box(court, 0, top + 3.334, 12.738 * s, 0.627, 0.435, 0.064, 0xa5483e)
    box(court, 0, top + 3.335, 12.699 * s, 0.532, 0.363, 0.037, offwhite)
    lines.ring(X, Z + 12.49 * s, 0.251, 0.052, top + 3.062, 0xc55322, 18)
    for (let k = 0; k < 10; k++)
      truss.beam(
        at(0.231 * sin((k * tau) / 10), top + 3.078, 12.49 * s + 0.231 * cos((k * tau) / 10)),
        at(0.136 * sin(((k + 1) * tau) / 10), top + 2.717, 12.49 * s + 0.136 * cos(((k + 1) * tau) / 10)),
        0.008,
        offwhite,
        4
      )
  }
  arenaInterior(kit)
  batches(kit, name, [
    [structure, 'masonry', 2050, '红陶基座与踏步'],
    [skin, 'litStone', 2100, '悬挑外墙与拱顶'],
    [panes, 'glass', 1950, '侧窗与斜玻璃'],
    [rim, 'masonry', 612, '竖肋与遮阳板'],
    [detail, 'metal', 190, '扶手与百叶'],
    [bright, 'litGlass', 770, '门廊与透光窗'],
    [floor, 'hall', 155, '室内墙面与观众台'],
    [lines, 'paint', 109, '场地标线', false],
    [planks, finishFloor(kit, 'parquet'), 155, '枫木地板', false],
    [court, 'hall', 128, '比赛篮架'],
    [truss, 'metal', 108, '桁架与球网', false],
    [lights, 'lamp', 143, '场地照明', false],
  ])
}

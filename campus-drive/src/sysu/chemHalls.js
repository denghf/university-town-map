// Three separate stages. The large auditorium has a panoramic LED wall,
// while the smaller lecture rooms have a pull-down projection screen.
import { frame } from './hallPlan.js'
import { pavilion, face } from './pavilion.js'
import { finishFloor } from './materials.js'
import { wings, xiao } from './xiaoPlan.js'
import { lectern, projector, upholstered } from './auditorium.js'

const { PI, round } = Math
const oak = 0x9f6246,
  cork = 0xc7986d,
  maple = 0xc28a57,
  honey = 0xc9a166
const white = 0xf0e6d7,
  light = 0xffe1b3,
  steel = 0x35373b,
  iron = 0x22242e,
  bronze = 0xad885c
const blue = 0x32597d,
  deep = 0x233955,
  trim = 0x575256
export function venueKit(kit, b, name, x, z, angle) {
  const a = frame(...xiao.at(x, z), angle + xiao.angle)
  const p = pavilion(kit, b, a)
  const layer = (l, key, r) => p.layer(name + ' · ' + l, key, r, false)
  return {
    ...p,
    kit,
    frame: a,
    lobby: layer('吊顶和墙面', 'hall', 263),
    joinery: layer('座席', 'hall', 143),
    wood: layer('木饰面', finishFloor(kit, 'parquet'), 215),
    carpet: layer('地面和踏步', 'hall', 248),
    trim: layer('桌板与金属件', 'litStone', 138),
    fittings: layer('标识与配件', 'hall', 93),
    lamps: layer('屏幕和灯具', 'lamp', 246),
  }
}
function house(g, a) {
  const { lobby, wood, lamps, trim: bars, joinery } = g
  const { finish: L, clear: H, base: y, span: w, gate, big, end, start, top } = a
  const ceiling = y + H - 0.273
  // Horizontal ceiling slots, adjustable downlights, wall acoustics
  // and high level return air louvres above the rear doors.
  lobby.box(L * 0.5, ceiling + 0.054, 0, L + 0.073, 0.237, 2 * w + 0.132, white)
  g.carpet.box(L * 0.5, y - 0.088, 0, L + 0.081, 0.252, w * 2, 0x675952)
  const n = big ? 13 : 10
  for (let i = 0; i < n; i++) {
    const t = (L * (i + 0.603)) / n
    lobby.box(t, ceiling - 0.105, 0, 0.228, 0.174, 2 * w - 0.126, 0xdfc8a9)
    lamps.box(t, ceiling - 0.183, 0, 0.067, 0.049, 2 * w - 0.218, light)
    for (let j = -4; j <= 4; j++) {
      const u = t - 0.594,
        z = j * 1.735
      bars.cyl(u, ceiling - 0.117, z, 0.147, 0.138, 0.078, trim, 10)
      lamps.cyl(u, ceiling - 0.14, z, 0.123, 0.112, 0.056, 0xfff3d8, 10)
    }
  }
  for (const sign of [-1, 1]) {
    const z = sign * (w - 0.047)
    wood.box(L * 0.5, y + H * 0.5, z, L - 0.027, H - 0.103, 0.268, big ? 0xc79268 : 0xd19e7a)
    bars.box(L * 0.5, y + 0.192, z - 0.151 * sign, L - 0.049, 0.336, 0.102, 0x493e38)
    const n = round(L / 1.207)
    for (let j = 1; j < n; j++) {
      const x = (j * L) / n
      const wallBase = y + (x < start ? 0 : x > end ? top : (top * (x - start)) / (end - start))
      const height = ceiling - wallBase
      bars.box(x, wallBase + height * 0.5, z - sign * 0.137, 0.033, height - 0.126, 0.057, 0x85634b)
      if (j % 3 === 1 && x > a.first) {
        joinery.box(x, wallBase + height * 0.622, z - sign * 0.165, 0.473, height * 0.536, 0.093, 0xa2815b)
        lamps.box(x, wallBase + height * 0.622, z - sign * 0.219, 0.261, height * 0.506, 0.044, 0xffebca)
      }
      if (big)
        for (let j = 1; j <= 5; j++) {
          bars.box(
            x + j * 0.184,
            wallBase + height * 0.482,
            z - sign * 0.139,
            0.019,
            height * 0.931,
            0.027,
            0xac7954
          )
        }
    }
    const x = big ? 6.189 : 2.546
    const side = sign * (w - 0.538),
      base = ceiling - (big ? 2.771 : 1.268)
    lobby.box(x, base + 0.256, side, 0.723, 0.635, 0.836, iron)
    for (let j = 0; j < 5; j++)
      bars.box(x + 0.35, base + 0.077 + 0.09 * j, side, 0.062, 0.041, 0.773, 0x55534d)
    bars.box(x, (base + ceiling) * 0.5, side, 0.158, ceiling - base, 0.249, steel)
  }
  lobby.box(L - 0.036, y + H * 0.5, 0, 0.201, H - 0.098, 2 * w - 0.331, cork)
  const rear = y + top
  for (let i = -2; i <= 2; i++) {
    bars.box(L - 0.17, rear + 1.764, i * 1.723, 0.126, 1.728, 1.71, 0xe4e1d4)
    joinery.box(L - 0.253, rear + 1.73, i * 1.723, 0.072, 1.503, 1.569, 0x314655)
    bars.box(L - 0.289, rear + 1.421, i * 1.723, 0.082, 0.067, 1.659, 0x889698)
  }
  for (const s of [-1, 1]) {
    joinery.box(L - 0.126, rear + 1.105, s * 5.677, 0.157, 2.211, 1.872, 0x663930)
    for (const t of [-1, 1]) {
      bars.box(L - 0.211, rear + 1.083, s * 5.677 + t * 0.118, 0.087, 0.382, 0.046, bronze)
      lobby.box(L - 0.219, rear + 1.677, s * 5.677 + t * 0.454, 0.038, 0.654, 0.483, 0x49392f)
    }
  }
  for (const [a, b] of [
    [-w, gate - 1.067],
    [gate + 1.067, w],
  ]) {
    if (b - a < 0.099) continue
    wood.box(0.064, y + H * 0.5, (a + b) / 2, 0.244, H - 0.081, b - a - 0.024, 0xb98868)
  }
  if (big) lobby.box(0.088, y + (H + xiao.h) * 0.5, gate, 0.287, H - xiao.h - 0.051, 2.243, cork)
}
function audience(g, a) {
  const { joinery, carpet, lamps, trim: bars, fittings } = g
  const { rows, run, start, end, gap, width, base, span, top, finish } = a
  let chairs = 0
  for (const [j, row] of rows.entries()) {
    const { t, level: y, seats } = row
    carpet.box(t, (y + base) * 0.5 + 0.053, 0, run - 0.003, y - base + 0.038, 2 * span - 0.394, trim)
    for (const v of a.aisles) {
      carpet.box(t, y + 0.071, v, run + 0.004, 0.018, width, 0x565052)
      bars.box(start + run * j + 0.032, y + 0.088, v, 0.053, 0.024, width - 0.028, 0xcca959)
      for (const s of [-1, 1])
        lamps.box(
          start + run * j - 0.002,
          y - 0.007,
          v + (width * 0.5 - 0.093) * s,
          0.028,
          0.042,
          0.087,
          0xffde91
        )
    }
    for (const [v, n] of seats) {
      for (let k = 0; k < n; k++) {
        const z = v + gap * (k - (n - 1) * 0.5)
        const c = (j + k) % 5 === 0 ? 0x355e80 : blue
        joinery.box(t - 0.065, y + 0.511, z, 0.488, 0.129, gap - 0.095, c)
        upholstered(joinery, t + 0.164, y + 0.067, z, gap - 0.076, c)
        bars.box(t + 0.261, y + 0.811, z, 0.083, 0.517, gap - 0.114, deep)
        bars.box(t + 0.02, y + 0.445, z, 0.368, 0.077, gap - 0.031, iron)
        fittings.box(t + 0.307, y + 0.964, z, 0.04, 0.041, 0.097, 0xcdac84)
        for (const s of k ? [1] : [-1, 1]) {
          const u = z + gap * 0.5 * s
          bars.box(t + 0.021, y + 0.425, u, 0.233, 0.736, 0.061, steel)
          bars.box(t + 0.028, y + 0.139, u, 0.434, 0.074, 0.164, iron)
          joinery.box(t - 0.006, y + 0.781, u, 0.463, 0.062, 0.079, oak)
        }
        chairs++
      }
    }
  }
  if (chairs !== a.total) throw Error('Chair schedule changed in ' + a.code)
  carpet.box(
    (end + finish) * 0.5,
    base + top * 0.5 + 0.043,
    0,
    finish - end - 0.005,
    top + 0.071,
    span * 2 - 0.369,
    trim
  )
}

function proscenium(g, a) {
  const { lobby, wood, joinery, lamps, trim: bars, tag } = g
  const { base, first, up, stages, rise, stepLength, side, access, big, clear } = a
  const edge = first - stages * stepLength,
    y = base + up,
    end = base + clear - 0.39
  const f = face(0, 0, PI * 0.5)
  wood.box(edge / 2, base + up * 0.5 + 0.046, 0, edge + 0.062, up + 0.071, side * 2, maple)
  for (const [l, r] of [
    [-side, access[0] - 0.927],
    [access[0] + 0.927, access[1] - 0.927],
    [access[1] + 0.927, side],
  ]) {
    const depth = first - edge - 0.046
    joinery.box(edge + depth * 0.5, y - up * 0.5 + 0.053, (l + r) / 2, depth, up + 0.023, r - l - 0.016, oak)
    bars.box(first - 0.113, y + 0.074, (l + r) / 2, 0.188, 0.048, r - l + 0.011, honey)
  }
  for (const v of access) {
    for (let i = 0; i < stages; i++) {
      const z = first - stepLength * (i + 0.5),
        h = rise * (1 + i)
      wood.box(z, base + h * 0.5 + 0.041, v, stepLength - 0.004, h + 0.083, 1.84, oak)
      bars.box(z + stepLength * 0.5 - 0.033, base + h + 0.089, v, 0.074, 0.018, 1.811, honey)
    }
  }
  for (const s of [-1, 1]) {
    lobby.box(first * 0.5, y + (end - y) * 0.5, side * s, first - 0.026, end - y, 0.173, cork)
    for (let j = 1; j < 10; j++)
      bars.box(
        (j * first) / 10,
        y + (end - y) * 0.5,
        (side - 0.085) * s,
        0.026,
        end - y - 0.182,
        0.053,
        0x8c5b42
      )
    bars.box(1.177, y + 0.218, 5.323 * s, 0.418, 0.298, 0.53, iron)
  }
  const z = big ? 1.517 : 1.27
  lectern(g, z, y + 0.037, 3.61, 0x77352a)
  if (big) {
    const bottom = y + 0.213,
      height = 5.065,
      mid = bottom + 0.5 * height
    f.box(bars, 0, mid, 0.218, 11.774, height + 0.237, 0.23, iron)
    f.box(lamps, 0, mid, 0.359, 11.602, height, 0.072, 0x005238)
    for (const s of [-1, 1]) {
      f.box(lamps, s * 5.056, mid, 0.411, 1.433, height - 0.014, 0.032, 0x911824)
      f.box(lamps, s * 4.373, mid, 0.438, 0.032, height - 0.043, 0.047, 0xf3b467)
      tag('中大', ...f.pos(5.071 * s, mid, 0.43), 1.023, 0.568, f.dir, { color: '#fff3da' })
    }
    for (let i = 0; i < 16; i++) {
      const w = 8.642 - i * 0.367
      f.box(lamps, 0.144 * i, bottom + 0.056 + 0.039 * i, 0.399, w, 0.018, 0.012, i % 4 ? 0x2e714a : 0xd09746)
    }
    tag('中 山 大 学', ...f.pos(0, mid + 0.516, 0.399), 6.579, 1.048, f.dir, { color: '#fff8d6' })
    tag('博学　审问　慎思　明辨　笃行', ...f.pos(0, mid - 0.703, 0.399), 6.638, 0.691, f.dir, {
      color: '#f9d591',
    })
    f.box(lobby, 0, end - 0.878, first - 0.202, side * 2 + 0.063, 1.83, 0.677, cork)
    f.box(bars, 0, end - 0.924, first + 0.156, side * 2 - 0.536, 1.003, 0.11, iron)
    tag('化学材料综合楼  ·  B101 报告厅', ...f.pos(0, end - 0.934, first + 0.214), 10.069, 0.778, f.dir, {
      color: '#ffab58',
    })
  } else {
    const height = 2.554,
      mid = y + 0.394 + height * 0.5
    f.box(lobby, 0, mid, 0.204, 11.53, height + 0.637, 0.189, 0x8b897f)
    f.box(bars, 0, mid, 0.336, 6.025, height + 0.131, 0.069, steel)
    f.box(lamps, 0, mid, 0.381, 5.959, height, 0.041, a.code === 'B301' ? 0x224478 : 0x344567)
    f.box(lobby, 0, mid + height * 0.5, 0.432, 6.297, 0.154, 0.176, white)
    tag('中山大学  ·  ' + a.code + ' 报告厅', ...f.pos(0, mid + 0.192, 0.4038), 5.032, 0.712, f.dir, {
      color: '#ffffff',
    })
    tag('化学材料综合楼', ...f.pos(0, mid - 0.536, 0.4038), 2.971, 0.362, f.dir, { color: '#f0d595' })
    projector(g, 7.311, end + 0.106, 0, 0.523)
  }
}
export function chemistryHalls(kit, b) {
  for (const q of wings.halls) {
    const g = venueKit(kit, b, q.code, q.x, q.sign * xiao.depth, (q.sign * PI) / 2)
    house(g, q)
    audience(g, q)
    proscenium(g, q)
    g.commit()
  }
}

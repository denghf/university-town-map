// Walkway mesh and railings use the same local metre grid as the stair probes.
import { gallerySigns, exhibitionWalls } from './galleryFinish.js'
import { scienceCases } from './scienceCase.js'
import { practical } from './northPractical.js'
import { flightMesh } from './indoorMesh.js'
import { face } from './pavilion.js'
import { layout, westVenue } from './westPlan.js'
const { h, w, levels, gates } = layout
const { abs, atan2, hypot, round, ceil, max, min, PI } = Math
const cream = 0xeee6d5,
  olive = 0x335f57,
  dark = 0x384240,
  bronze = 0x8e7c5f
function glazed(x, z) {
  return (
    (abs(x + 52.163) < 2.636 && z > 16.017 && z < 30.767) ||
    (abs(x + 2.227) < 2.342 && z > -23.632 && z < -8.637) ||
    (abs(x + 1.78) < 3.846 && z > -78.41 && z < -54.218)
  )
}
function wallSections(line, emit) {
  for (let j = 1; j < line.length; j++) {
    const [x, z] = line[j - 1],
      [X, Z] = line[j]
    const l = hypot(X - x, Z - z)
    const stops = [0, 1]
    if (abs(Z - z) > 0.72 && max(x, X) > -58 && min(x, X) < 4) {
      for (const b of [16.017, 30.767, -23.632, -8.637, -78.41, -54.218]) {
        const f = (b - z) / (Z - z)
        if (f * l > 0.467 && (1 - f) * l > 0.467) stops.push(f)
      }
    }
    stops.sort((a, b) => a - b)
    for (let k = 1; k < stops.length; k++) {
      const a = stops[k - 1],
        b = stops[k],
        t = 0.5 * (a + b)
      if ((b - a) * l < 0.02) continue
      const u = x + (X - x) * t,
        v = z + (Z - z) * t
      emit(face(u, v, -atan2(Z - z, X - x), (b - a) * l), glazed(u, v))
    }
  }
}

function windows(g, f, h) {
  const { len, box, pane } = f,
    L = len * 0.5
  const { steel, plaster, panes, brick } = g
  if (len < 0.615) {
    box(plaster, 0, h + 2.047, 0.004, len - 0.008, 4.081, 0.375, cream)
    return
  }
  const n = max(1, round(len / 1.541))
  const edge = min(0.107, len * 0.054)
  const v = 0.013 * (0.5 + 0.49 * Math.sin(f.x * 0.341 + f.z * 1.248))
  box(brick, 0, h + 0.387, -0.012, len - edge, 0.837 - v, 0.398, 0xffffff)
  box(plaster, 0, h + 0.867 + v, 0, len - edge * 0.79, 0.193, 0.46, cream)
  box(plaster, 0, h + 3.755, 0, len - edge * 0.944, 0.613 + v, 0.416, 0xdad6be)
  // Return corners have shorter rail caps, folded into the pier.
  if (len > 1.04) box(steel, 0, h + 1.156, 0, len - 0.069, abs(f.c) > 0.82 ? 0.073 : 0.087, 0.656, bronze)
  if (len < 0.78) {
    box(steel, 0, h + 2.176, 0, len - 0.039, 2.633 - v, 0.187, dark)
    return
  }
  pane(panes, -L, L, h + 0.864, h + 3.651, 0.04, 0x8eaeb2)
  for (let j = 0; j <= n; j++) {
    const x = j === 0 ? -L + 0.186 : j === n ? L - 0.199 : -L + (len * j) / n
    box(steel, x, h + 2.183, 0, 0.085, 2.827 - v, 0.186, dark)
  }
  box(steel, 0, h + 2.985, 0, len - edge - 0.119, 0.094, 0.151, dark)
}
function corridors(g, q, y, decorate) {
  const { tile, trim, lobby, lamps } = g
  const upper = y > 1
  const cap = upper ? 3.943 : 4.082
  for (const slab of q.slabs) {
    tile.prism(slab, y - 0.213, y + 0.055, 0xb8ab95, upper ? 0xf0e9d8 : 0xf7e8cc)
    lobby.prism(slab, y + cap, y + cap + 0.151, 0xe9e4d4)
  }
  let n = 0
  for (const line of q.walls) {
    wallSections(line, (f, bridge) => {
      const { len: L, box } = f
      if (upper && bridge) {
        windows(g, f, y)
        return
      }
      const i = n++
      if (L < 0.094) return
      const m = (i % 5) * 0.003,
        j = (i % 7) * 0.0028
      const short = L < 0.572
      box(
        lobby,
        0,
        y + cap * 0.5,
        -0.008,
        L + (short ? 0.007 : 0.021),
        cap + 0.111 + m,
        0.14 + j + (short ? 0.018 : 0),
        short ? 0xe3dccc : cream
      )
      if (short) return
      box(trim, 0, y + 0.17, 0.006, L - 0.051, 0.257 + 0.7 * m, 0.214 + j, olive)
      box(trim, 0, y + 1.119, -0.009, L - 0.087, 0.036 + m, 0.211 + j, 0x836343)
      box(lobby, 0, y + cap - 0.112, 0, L - 0.068, 0.238 + m, 0.271 + j, 0xd9d0b6)
      if (L > 4.16) {
        const [x, , z] = f.pos(0, 0, 0.33)
        decorate(
          f,
          y,
          q.slabs.some((s) => inLoop(s.p, x, z))
        )
      }
      if (L < 6.06) return
      const sections = ceil(L / 4.773),
        span = L / sections
      for (let j = 1; j < sections; j++) {
        const x = span * (j - sections * 0.5)
        box(trim, x, y + 2.427, 0.007, 0.051, 2.713, 0.281, 0xb7a47f)
      }
    })
  }
  // Texture-space routes can cross at identical pixels but on separate
  // floors. Place the luminaires only along each level's own centre lines.
  const centres = []
  for (const line of layout.paths) {
    if (line[0][2] !== y || line.at(-1)[2] !== y) continue
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [X, Z] = line[i]
      const d = hypot(X - x, Z - z)
      if (d < 3) continue
      const r = ceil(d / 4.618)
      for (let j = 0; j < r; j++) {
        const t = (j + 0.5) / r
        const a = x + (X - x) * t,
          b = z + (Z - z) * t
        if (centres.some(([u, v]) => hypot(u - a, v - b) < 2.06)) continue
        if (!q.slabs.some((p) => inLoop(p.p, a, b))) continue
        centres.push([a, b])
        const s = -atan2(Z - z, X - x)
        trim.box(a, y + cap - 0.043, b, 1.279, 0.135, 0.376, 0x514e41, s)
        lamps.box(a, y + cap - 0.106, b, 1.183, 0.064, 0.309, 0xffe3b8, s)
      }
    }
  }
}
function inLoop(p, x, z) {
  let c = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [u, v] = p[j]
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) c = !c
  }
  return c
}
function flight(g, s) {
  const x = s.x - layout.x,
    z = s.z - layout.z
  const f = face(x - s.sn * s.d * 0.5, z - s.cs * s.d * 0.5, atan2(s.cs, -s.sn), s.d)
  const { box, pos } = f
  const { tile, lobby, trim, lamps } = g
  const { n, d, dd } = s
  const step = h / n
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5) * dd - d / 2,
      y = (j + 1) * step
    box(
      tile,
      u + (j === n - 1 ? 0.014 : 0),
      y * 0.5,
      0,
      dd + (j === n - 1 ? 0.026 : -0.003),
      y + 0.105,
      w + 0.067,
      0xe7d7bb
    )
    box(trim, u - 0.5 * dd + 0.031, y + 0.056, 0, 0.051, 0.023, w - 0.239, 0x997042)
    if (j % 4 === 1)
      for (const side of [-1, 1])
        box(lamps, u - 0.5 * dd - 0.006, y - 0.017, side * (w * 0.5 - 0.279), 0.023, 0.043, 0.224, 0xffd08f)
  }
  for (const side of [-1, 1]) {
    const v = side * (w / 2 + 0.065)
    box(lobby, 0, 4.27, v, d + 0.137, 8.791, 0.199, 0xece7d6)
    const rail = v - 0.21 * side
    for (const e of [0.214, 1.072]) {
      trim.beam(
        pos(-d / 2, e, rail),
        pos(d / 2, h + e, rail),
        e > 0.5 ? 0.051 : 0.029,
        e > 0.5 ? 0x795035 : olive
      )
    }
    for (let j = 1; j < n; j += 3) {
      const u = (j + 0.5) * dd - d / 2
      box(trim, u, (j + 1) * step + 0.477, rail, 0.051, 1.051, 0.062, 0x8c8678)
    }
  }
  box(lobby, 0, h + 4.017, 0, d + 0.071, 0.196, w + 0.226, 0xedebda)
  for (const j of [-3.84, 0, 3.84]) box(lamps, j, h + 3.914, 0, 1.547, 0.109, 0.277, 0xffd495)
}
function gatesOf(g) {
  for (const gate of gates) {
    const f = face(gate.x, gate.z, -gate.a, 3.598)
    f.box(g.lobby, 0, 3.665, 0.014, 3.947, 0.973, 0.392, 0xd8cdb3)
    for (const s of [-1, 1]) {
      f.box(g.lobby, 1.667 * s, 1.642, 0, 0.756, 3.316, 0.271, 0xc6bca0)
      f.box(g.trim, 1.309 * s, 1.587, 0.188, 0.162, 3.284, 0.839, bronze)
      f.box(g.trim, 1.206 * s, 1.607, 0.059, 0.049, 3.154, 0.334, dark)
    }
    f.box(g.trim, 0, 3.157, 0.207, 2.73, 0.159, 0.914, bronze)
    const head = gate.label.startsWith('内庭')
    const d = head ? 0.667 : 1.833
    f.box(g.plaster, 0, 3.889, d, head ? 3.975 : 6.031, 0.204, d * 2 + 0.599, 0xd5c4a1)
    f.box(g.steel, 0, 3.974, 2 * d + 0.281, head ? 4.127 : 6.118, 0.218, 0.212, olive)
    f.box(g.lamps, 0, 3.744, 1.63 * d, 2.964, 0.104, 0.266, 0xffdfac)
    f.box(g.lobby, 0, 3.547, 0.561, 3.692, 0.667, 0.981, olive)
    g.tag(gate.label, ...f.pos(0, 3.548, 1.054), 3.584, 0.642, f.dir, { color: '#fff3d0' })
    const inside = face(gate.x, gate.z, PI - gate.a, 4.238)
    inside.box(g.lamps, 0, 3.496, 0.202, 1.039, 0.35, 0.114, 0x31815c)
    g.tag('安全出口', ...inside.pos(0, 3.497, 0.262), 1.009, 0.321, inside.dir)
  }
}
export function gallery(g) {
  const decorate = exhibitionWalls(g)
  for (const [k, q] of levels.entries()) corridors(g, q, k * h, decorate)
  practical(g)
  scienceCases(g)
  gallerySigns(g)
  for (const f of westVenue.flights)
    if (!f.level) flight(g, { ...f, x: f.x + layout.x, z: f.z + layout.z })
    else flightMesh(g, f, 0, 0)
  gatesOf(g)
}

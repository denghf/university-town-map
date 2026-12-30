// The north science blocks share a cladding system but not a footprint.
// Straight bays, the two rounded corners and the suspended gallery each
// have a different profile. Only the open doors are omitted from the skin.
import { face } from './pavilion.js'
import { board, openFrame, elevations, rooftop, pinkBrick, redBrick } from './collegeShell.js'
import { scienceFront } from './scienceFront.js'

const { atan2, hypot, round } = Math
const ivory = 0xf0e8db,
  linen = 0xe0d4bd,
  slate = 0x586266,
  bronze = 0xb78e4a,
  moss = 0x285346
export function stripFace(a, b) {
  const [x, z] = a,
    [u, v] = b
  return face((x + u) * 0.5, (z + v) * 0.5, atan2(z - v, u - x), hypot(u - x, v - z))
}
// Connected bands have matching corner mitres, including the exposed
// curved jamb and the narrow white strip between successive storeys.
function turns(g, first, last) {
  const p = g.p.slice(first, last + 1)
  const rib = (b, h, n, o, c) => {
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i]
      b.quad([x, h, z], [u, h, v], [u, n, v], [x, n, z], c, hypot(x - u, z - v) / o, (n - h) / 8)
    }
  }
  const k = g.step
  for (let i = 0; i < g.q.floors; i++) {
    const y = k * i
    rib(g.brick, y, y + 0.928, 4.7, pinkBrick)
    rib(g.plaster, y + 0.928, y + 1.219, 3.6, ivory)
    rib(g.glass, y + 1.219, y + k - 0.479, 21, 0xefe7dc)
    rib(g.plaster, y + k - 0.479, y + k - 0.175, 4.55, linen)
    rib(g.brick, y + k - 0.175, y + k, 4.82, pinkBrick)
    for (let j = 1; j < p.length; j++) {
      const f = stripFace(p[j - 1], p[j])
      f.box(g.steel, 0, y + 1.922, 0.073, f.len - 0.021, 0.067, 0.165, slate)
      f.box(g.plaster, 0, y + 1.106, 0.046, f.len + 0.016, 0.18, 0.333, ivory)
    }
  }
  for (let j = 0; j < p.length; j++) {
    const [x, z] = p[j],
      r = j === 0 || j === p.length - 1 ? 0.213 : 0.083
    g.steel.cyl(x, 0.03, z, r, r, g.top - 0.062, slate, 8)
  }
}
// Along the two walls facing the raised link, a three-storey opening is
// built into the actual facade. Ground level continues beneath it.
function connection(g, site, gate) {
  const f = g.wall(gate.edge),
    h = site.layout.h
  const x = (gate.x - f.x) * f.c - (gate.z - f.z) * f.s
  const a = -f.len * 0.5,
    b = -a
  const y0 = h - 0.338,
    y1 = 4 * h - 0.364
  for (const [l, r] of [
    [a, x - 2.632],
    [x + 2.632, b],
  ]) {
    if (r - l < 0.165) continue
    const w = r - l,
      m = (l + r) * 0.5,
      n = Math.max(1, round(w / 3.14))
    f.pane(g.windows, l, r, 0.021, g.top, -0.022, 0xffffff, n / 8, g.q.floors / 8)
    for (let j = 0; j < g.q.floors; j++) {
      const y = j * h
      f.box(g.brick, m, y + 0.566, 0.036, w - 0.039, 1.156, 0.281, pinkBrick)
      f.box(g.plaster, m, y + 1.158, 0.056, w - 0.117, 0.156, 0.436, ivory)
    }
    for (let j = 0; j <= n; j++) {
      const u = l + ((w - 0.397) * j) / n + 0.2
      f.box(g.brick, u, g.top * 0.498, 0.137, 0.381, g.top * 0.991, 0.511, pinkBrick)
    }
  }
  for (const [l, r] of [
    [0.002, y0],
    [y1, g.top],
  ]) {
    f.box(g.brick, x, (l + r) * 0.5, -0.089, 5.352, r - l, 0.43, redBrick)
    f.box(g.plaster, x, r - 0.34, 0.104, 5.396, 0.318, 0.443, ivory)
    f.box(g.steel, x, l + 0.711, 0.152, 5.341, 0.09, 0.127, slate)
  }
  for (const p of site.gates.filter((q) => q.kind === 'link')) {
    const y = p.level * h
    const t = face(p.x, p.z, -p.a)
    openFrame(g, t, p.width, 3.446, -0.014, y)
    for (const j of [-1, 1]) t.box(g.wood, 2.358 * j, y + 2.212, -0.056, 0.629, 4.513, 0.397, 0x906548)
    t.box(g.lobby, 0, y + 3.911, -0.182, 4.308, 0.99, 0.328, ivory)
    board(g, t, g.q.name + '  ' + (p.level + 1) + 'F', y + 3.885, 0.026, 3.509, 0.659, null, moss)
  }
}
function portal(g, site) {
  const u = site.gates[0]
  const f = face(u.x, u.z, -u.a, g.wall(u.edge).len)
  const { box, len } = f
  const { step: h, top } = g
  const wing = len / 2
  const layer = site.layout.key
  const accent = layer === '1B' || layer === '3' ? 0x733e30 : moss
  for (const sign of [-1, 1]) {
    const x = sign * (wing + 2.127) * 0.5,
      w = wing - 2.127
    const n = round(w / 2.783)
    f.pane(g.windows, x - w * 0.5, x + w * 0.5, 0.047, top, -0.066, 0xffffff, n / 8, g.q.floors / 8)
    for (let i = 0; i < g.q.floors; i++) {
      box(g.brick, x, i * h + 0.483, 0.116, w - 0.019, 0.961, 0.491, pinkBrick)
      box(g.plaster, x, i * h + 1.018, 0.129, w - 0.049, 0.162, 0.649, ivory)
      box(g.plaster, x, i * h + h - 0.203, 0.096, w - 0.093, 0.35, 0.394, linen)
    }
    for (let j = 0; j < n; j++) {
      const a = sign * (2.127 + ((j + 0.684) * w) / n)
      box(g.brick, a, top * 0.499, 0.191, 0.846, top - 0.016, 0.762, pinkBrick)
      box(g.plaster, a, 0.639, 0.19, 0.953, 1.255, 0.853, slate)
    }
    box(g.plaster, sign * 2.417, top * 0.501, 0.278, 0.716, top + 0.134, 1.082, ivory)
    box(g.steel, sign * 2.426, top * 0.496, 0.831, 0.168, top * 0.969, 0.089, bronze)
    for (let j = 0; j < 3; j++)
      box(g.lamps, sign * 2.423, 0.775 + j * 0.678, 0.914, 0.106, 0.377, 0.102, 0xffe7ab)
  }
  openFrame(g, f, u.width, 3.228, 0.006)
  box(g.steel, 0, 3.874, 0.01, 4.39, 1.362, 0.351, slate)
  f.pane(g.glass, -2.109, 2.109, 4.336, top, 0.061, 0xffe9d9, 0.2, 0.834)
  for (const x of [-1.338, 0, 1.338])
    box(g.steel, x, (top + 4.336) * 0.5, 0.064, 0.088, top - 4.336, 0.217, slate)
  for (let i = 1; i < g.q.floors; i++) {
    box(g.plaster, 0, i * h + 0.137, 0.143, 4.316, 0.187, 0.339, ivory)
    box(g.steel, 0, i * h + 0.932, 0.186, 4.302, 0.097, 0.22, slate)
  }
  box(g.steel, 0, 3.899, 1.901, 9.911, 0.362, 4.826, slate)
  box(g.plaster, 0, 4.135, 1.971, 10.08, 0.208, 4.951, ivory)
  for (const m of [-1, 0, 1]) box(g.lamps, m * 3.338, 3.683, 2.241, 1.982, 0.118, 0.301, 0xffe4b8)
  board(g, f, u.label, 3.944, 4.429, 6.486, 0.971, '中 山 大 学', accent)
  board(g, f, u.label, top - 2.193, 0.898, 5.64, 1.268, null, accent)
  for (const s of [-1, 1]) box(g.trim, s * 1.661, top - 2.194, 0.42, 0.132, 0.147, 0.942, slate)
}
export function lanOuter(g, site) {
  const { layout: p, gates } = site
  if (p.key === '4') {
    const omit = [p.edge, ...Array.from({ length: 11 }, (_, j) => 16 + j)]
    elevations(g, { omit, terraces: [0, 10], curtainWall: [6, 28] })
    // Close the narrow returns between the glazing and the unequal
    // ends of the two wings. The east doorway crosses edge 16.
    for (const [x, z] of [
      [-13.183, -20.816],
      [17.876, -21.781],
    ]) {
      g.brick.box(x, g.top * 0.501, z, 0.62, g.top + 0.035, 0.947, pinkBrick)
      g.plaster.box(x + 0.142, 0.381, z, 0.571, 0.774, 1.018, slate)
    }
    portal(g, site)
    rooftop(g, -18.676, 17.294, 12.409, 6.201, 2.163)
    rooftop(g, 25.431, -14.416, 8.991, 9.477, 1.987)
    return
  }
  const one = p.key === '1A' || p.key === '1B',
    two = p.key === '2'
  const opening = gates.find((g) => g.kind === 'link' || g.kind === 'podium')
  const omit = [p.edge, opening.edge]
  if (one) {
    const west = p.key === '1A' ? 31 : 34
    turns(g, 12, 19)
    turns(g, west, west + 8)
    for (let i = 12; i < 19; i++) omit.push(i)
    for (let i = west; i < west + 8; i++) omit.push(i)
    connection(g, site, opening)
  } else scienceFront(g, site, opening)
  const terraces = one ? [2] : two ? [9] : []
  const curtainWall = one ? [21] : two ? [1] : [8]
  elevations(g, { omit, holes: [p.court], terraces, curtainWall, closed: one ? [3, 5, 24] : [] })
  portal(g, site)
  if (one) {
    rooftop(g, -20.638, 22.197, 13.662, 7.856, 2.33)
    rooftop(g, 25.648, -17.16, 9.991, 8.525, 1.72)
    rooftop(g, -27.177, -15.597, 10.569, 6.61, 1.866)
  } else {
    rooftop(g, 32.033, 1.228, 9.076, 16.911, 2.334)
    rooftop(g, -18.328, two ? -19.211 : 17.013, 12.889, 7.117, 1.711)
  }
}

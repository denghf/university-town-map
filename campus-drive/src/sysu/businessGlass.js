// Water-facing arcade and round stair tower of the School of Business.
import { blueGlass } from './materials.js'
import { face } from './pavilion.js'
import { businessVenue as v, arc, pierAt, deckLength as L, deckGate as gate } from './businessPlan.js'
const { sin, cos, round, atan2, hypot, max, PI } = Math
const { deck, h } = v.layout
const dark = 0x253949,
  ivory = 0xe6ddcb,
  silver = 0x8e9e9c,
  night = 0x263947,
  steel = 0x637984
function chord(a, b) {
  const [x, z] = a,
    [u, v] = b
  return face((x + u) * 0.5, (z + v) * 0.5, atan2(z - v, u - x), hypot(x - u, z - v))
}
// Both the interior ceiling and the balcony stop at the clear glass.
// Keep the transom narrow so the view of the river survives close-ups.
function panel(g, f, k, type, opaque, door, post, seed) {
  const { box, pane, len: w } = f
  const round = type === 'round'
  const trim = round ? silver : dark,
    glass = round ? 0x71b8bf : [0x3d6688, 0x437195, 0x426c91][seed % 3]
  const y = k * h
  const base = round ? 0.556 : 0.41
  const cap = y + h - (round ? 0.527 : 0.422)
  if (!door) {
    const r = round ? 0.069 : 0.032
    box(g.steel, 0, y + 0.02, -0.092, w + 0.046, 0.229, 0.494, trim)
    box(
      round ? g.plaster : g.steel,
      0,
      y + base * 0.537,
      -0.055,
      w + 0.026,
      base + 0.177,
      0.47,
      round ? ivory : night
    )
    box(g.steel, 0, y + base + 0.156, -0.046, w + 0.039, 0.083, 0.368, trim)
    pane(
      opaque ? g.glass : g.film,
      -w * 0.502,
      w * 0.502,
      y + base,
      cap + 0.073,
      r,
      opaque ? 0xe0eefb : glass,
      0.1,
      0.166,
      (seed % 10) / 10,
      k / 6
    )
    box(g.steel, 0, cap - 0.618, 0.058, w + 0.079, 0.083, 0.113, trim)
    if (!round) box(g.steel, 0, y + 1.173, 0.071, w - 0.023, 0.072, 0.128, trim)
    if (post) {
      box(g.steel, -w * 0.5, y + h * 0.469, 0.016, 0.114, h - 0.309, 0.315, trim)
      box(g.steel, -w * 0.5, y + h * 0.486, 0.191, 0.066, h - 0.28, 0.146, round ? ivory : steel)
    }
  }
  box(
    round ? g.plaster : g.steel,
    0,
    y + h - 0.229,
    -0.076,
    w + 0.057,
    round ? 0.661 : 0.518,
    0.587,
    round ? ivory : night
  )
  if (!round) box(g.steel, 0, y + h - 0.178, 0.213, w + 0.043, 0.091, 0.138, steel)
  if (!door) {
    if (seed % 5 === 2 && !round && k !== 5) {
      box(g.steel, 0, y + 1.951, 0.063, w - 0.291, 0.056, 0.089, silver)
      for (const side of [-1, 1])
        box(g.steel, side * (w - 0.292) * 0.5, y + 1.563, 0.064, 0.049, 0.84, 0.084, silver)
    }
    if (k === 0 || (k === 1 && seed % 3 === 1))
      box(g.lamps, 0, cap - 0.068, -0.109, w * 0.631, 0.068, 0.081, 0xffdc91)
  }
}
export function waterside(g) {
  g.film = g.layer('临水玻璃幕墙', blueGlass(g.kit), 1343, false)
  const keys = [
    -22.232,
    -19.871,
    -15.5,
    0,
    gate - 2.123,
    gate,
    gate + 2.123,
    L,
    L + 4.895,
    L + 19.17,
    L + 25.212,
  ]
  let index = 0
  for (let j = 1; j < keys.length; j++) {
    const a = keys[j - 1],
      b = keys[j],
      n = round((b - a) / 1.703)
    for (let i = 0; i < n; i++) {
      const t = a + ((b - a) * i) / n,
        u = a + ((b - a) * (i + 1)) / n,
        mid = (t + u) * 0.5
      const f = chord(arc(t, -0.536), arc(u, -0.536))
      for (let k = 0; k < 6; k++) {
        const door = k <= 1 && Math.abs(mid - gate) < 2.122
        const full = k >= 4 || mid < -16.151 || mid > L + 19.17
        panel(g, f, k, 'arc', full, door, true, index)
      }
      // A lintel in the colour of the curtain wall masks the balcony slab.
      f.box(g.steel, 0, g.top - 0.029, 0.227, f.len + 0.041, 0.26, 1.641, dark)
      f.box(g.steel, 0, g.top + 0.244, 0.964, f.len + 0.045, 0.609, 0.45, night)
      f.box(g.steel, 0, 4 * h + 0.173, 0.174, f.len + 0.069, 0.342, 0.626, night)
      index++
    }
  }
  for (let i = 1; i < deck.line.length; i++) {
    const a = deck.line[i - 1],
      b = deck.line[i]
    const n = max(1, round((b - a) / 1.963))
    for (let j = 0; j < n; j++) {
      const v = arc(a + ((b - a) * j) / n, 5.54),
        p = arc(a + ((b - a) * (j + 1)) / n, 5.54)
      const { box, pane, len: w } = chord(v, p)
      box(g.brick, 0, h - 0.279, -0.063, w + 0.066, 0.683, 0.278, 0xffeee6)
      box(g.plaster, 0, h - 0.581, 0.052, w + 0.017, 0.148, 0.314, ivory)
      box(g.plaster, 0, h + 0.097, -0.026, w + 0.026, 0.209, 0.309, ivory)
      box(g.steel, -w * 0.499, h + 0.641, -0.05, 0.058, 1.041, 0.081, steel)
      box(g.steel, 0, h + 1.172, -0.055, w + 0.049, 0.078, 0.083, ivory)
      pane(g.panes, -w * 0.499, w * 0.499, h + 0.142, h + 1.148, -0.043, 0x67aaa3)
      box(g.lamps, 0, h - 0.269, -1.864, 0.831, 0.096, 0.273, 0xffdaa5)
    }
    const pier = pierAt(a, i)
    if (pier) {
      const [x, z] = pier
      g.plaster.cyl(x, 0.012, z, 0.284, 0.323, h - 0.249, 0xc9b9a7, 12)
      g.plaster.cyl(x, 0, z, 0.399, 0.44, 0.32, 0x8e8d85, 12)
      g.steel.cyl(x, h - 0.696, z, 0.364, 0.306, 0.433, dark, 12)
      g.lamps.cyl(x, h - 0.656, z, 0.369, 0.375, 0.111, 0xffe6ba, 12)
    }
  }
  for (const a of [deck.line[0], deck.line.at(-1)]) {
    const { box, len: w } = chord(arc(a, -0.037), arc(a, 1.756))
    box(g.plaster, 0, h + 0.398, 0, w, 0.736, 0.229, ivory)
    box(g.steel, 0, h + 1.116, 0, w + 0.073, 0.08, 0.086, steel)
    for (const t of [-0.412, 0.412]) box(g.steel, w * t, h + 0.929, 0, 0.062, 0.423, 0.07, silver)
  }
}
// Continuous ribbon at the north-east corner. Porcelain fins and
// cream spandrels distinguish this tower from the darker curved front.
export function roundTower(g) {
  const at = (i, r) => [113.603 + sin((i * PI) / 32) * r, -48.885 + cos((i * PI) / 32) * r]
  for (let j = 0; j < 16; j++) {
    const f = chord(at(j * 2, 7.936), at(j * 2 + 2, 7.936))
    for (let k = 0; k < 6; k++) panel(g, f, k, 'round', k === 3 || k === 4, false, true, j)
    f.box(g.plaster, 0, g.top + 0.067, 0.173, f.len + 0.066, 0.336, 0.69, ivory)
    f.box(g.brick, 0, g.top + 0.643, 0.082, f.len + 0.072, 1.07, 0.418, 0xf7dccd)
    if (j % 4 === 0) {
      const [x, z] = at(2 * j, 8.111)
      const f = face(x, z, (j * PI) / 16)
      f.box(g.plaster, 0, 12.19, 0.014, 0.41, 24.316, 0.392, ivory)
      f.box(g.brick, 0, 4.083, 0.237, 0.919, 7.936, 0.81, 0xffddcd)
    }
  }
  // A projecting cornice over the two short straight tangents.
  g.brick.box(109.717, 12.231, -40.863, 8.187, 24.461, 0.333, 0xffdfd0)
  g.brick.box(113.447, 12.103, -56.947, 1.973, 24.188, 0.43, 0xffecde)
}

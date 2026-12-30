// Seat assemblies are grounded on individual risers. All sight lines,
// foot planting, the navigable centre aisle and map use one row schedule.
import { random } from '../geometry.js'
const steel = 0x727475,
  rail = 0x393c3b,
  honey = 0xc4976e,
  cream = 0xe5ddc6,
  glow = 0xffdf94
export function upholstered(b, x, y, z, w, colour) {
  // Double-curved seat back. A tapered trapezoid at the shoulders and a
  // narrow bevel on either side keep the profile legible along the aisle.
  const profile = [
    [-0.5, 0.447],
    [0.5, 0.447],
    [0.5, 1.015],
    [0.416, 1.102],
    [0.296, 1.141],
    [-0.296, 1.141],
    [-0.416, 1.102],
    [-0.5, 1.015],
  ]
  const point = ([t, h], d) => [x + d + 0.094 * (h - 0.45), y + h, z + w * t]
  const a = profile.map((p) => point(p, -0.057)),
    c = profile.map((p) => point(p, 0.055))
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length
    b.quad(a[i], c[i], c[j], a[j], colour)
    if (i > 0 && i < a.length - 1) {
      b.tri(a[0], a[i], a[i + 1], colour)
      b.tri(c[0], c[i + 1], c[i], colour)
    }
  }
}
export function seating(g, t, theme) {
  const { joinery, trim, lamps, fittings } = g
  const { run, mid, aisle, space, rows, top, finish, end } = t
  const rng = random(23667)
  const { cloth, variant, edge, under, carpet } = theme
  const wing = rows.at(-1).extent
  let seats = 0
  // A step has a carpet runner, a brass nose and riser lights. End the
  // carpet before the side exit so the level accessible path stays free.
  for (let j = 0; j < rows.length; j++) {
    const { u, count, extent, y } = rows[j]
    joinery.box(u + run * 0.5, y * 0.5 + 0.045, -mid, run - 0.003, y + 0.061, 2 * extent, under)
    trim.box(u + run * 0.5, y + 0.078, -mid, run + 0.003, 0.026, 2 * aisle + 0.029, carpet)
    trim.box(u + 0.019, y + 0.081, -mid, 0.038, 0.04, 2 * aisle + 0.081, edge)
    for (const sign of [-1, 1]) {
      lamps.box(u - 0.006, y - 0.024, -mid + sign * (aisle - 0.13), 0.021, 0.036, 0.142, glow)
      const x = u + run * 0.523
      const side = -mid + sign * (extent - 0.041)
      trim.box(u + run * 0.499, y + 0.152, side, run - 0.021, 0.257, 0.097, rail)
      trim.box(u + 0.352, y + 0.568, side, 0.058, 0.936, 0.071, rail)
      trim.box(u + run * 0.5, y + 1.02, side, run - 0.016, 0.06, 0.065, steel)
      for (let i = 0; i < count; i++) {
        const z = -mid + sign * (aisle + (i + 0.5) * space),
          c = rng() > 0.47 ? cloth : variant
        const wide = space - 0.11
        joinery.box(x - 0.018, y + 0.523, z, 0.506, 0.149, wide, c)
        upholstered(joinery, x + 0.194, y + 0.075, z, wide + 0.021, c)
        trim.box(x + 0.008, y + 0.266, z, 0.138, 0.418, 0.204, rail)
        trim.box(x + 0.095, y + 0.465, z, 0.108, 0.104, space - 0.026, rail)
        trim.box(x + 0.021, y + 0.112, z, 0.356, 0.082, 0.384, steel)
        if (i === 0 || i === count - 1) {
          joinery.box(
            x + 0.043,
            y + 0.541,
            z + (i ? 1 : -1) * sign * (space * 0.5 - 0.044),
            0.337,
            0.511,
            0.07,
            edge
          )
        }
        for (let k = 0; k < (i === count - 1 ? 2 : 1); k++) {
          const a = z + sign * (k ? 0.5 : -0.5) * space
          trim.box(x + 0.112, y + 0.659, a, 0.09, 0.356, 0.078, steel)
          joinery.box(x - 0.014, y + 0.836, a, 0.452, 0.066, 0.096, edge)
        }
        if (theme.cover) {
          fittings.box(x + 0.249, y + 1.166, z, 0.149, 0.031, wide * 0.84, cream)
          fittings.box(x + 0.188, y + 1.103, z, 0.035, 0.127, wide * 0.789, cream)
        } else {
          fittings.box(x + 0.309, y + 1.013, z, 0.021, 0.053, 0.084, 0xd3ac65)
        }
        seats++
      }
    }
  }
  joinery.box((end + finish) / 2, top * 0.5 + 0.031, -mid, finish - end, top + 0.093, wing * 2, under)
  for (const sign of [-1, 1]) {
    const v = -mid + sign * (wing - 0.04)
    trim.box((end + finish) / 2, top + 0.206, v, finish - end + 0.031, 0.29, 0.107, rail)
    trim.box((end + finish) / 2, top + 1.089, v, finish - end + 0.021, 0.068, 0.079, steel)
    for (let i = 0; i < 5; i++)
      trim.box(end + 0.157 + ((finish - end - 0.303) * i) / 4, top + 0.663, v, 0.049, 0.854, 0.053, steel)
  }
  trim.box(finish - 0.04, top + 1.087, -mid, 0.064, 0.067, wing * 1.999, steel)
  for (let i = -6; i <= 6; i++)
    trim.box(finish - 0.044, top + 0.576, -mid + i * wing * 0.156, 0.058, 1.086, 0.057, rail)
  if (seats !== t.weight) throw Error('Unexpected seating count ' + seats)
}
export function projector(g, x, y, z, reach = 1.12) {
  const { trim, joinery, lamps } = g
  trim.box(x, y - reach * 0.5, z, 0.081, reach, 0.084, rail)
  joinery.box(x, y - reach, z, 0.623, 0.249, 0.763, 0xd7d3c4)
  lamps.box(x - 0.33, y - reach, z + 0.132, 0.046, 0.132, 0.186, 0xa6e4ec)
  for (let i = 0; i < 4; i++)
    trim.box(x - 0.312, y - reach + 0.066 - 0.039 * i, z - 0.182, 0.017, 0.023, 0.192, steel)
}
export function lectern(g, x, y, z, tone = 0x7d4431) {
  const { joinery, trim, fittings } = g
  joinery.box(x, y + 0.095, z, 0.701, 0.138, 1.055, tone)
  joinery.box(x, y + 0.607, z, 0.448, 1.04, 0.87, tone)
  joinery.box(x, y + 1.153, z, 0.763, 0.133, 1.123, tone)
  trim.box(x + 0.235, y + 0.742, z, 0.036, 0.452, 0.713, honey)
  g.tag('中山大学', x + 0.255, y + 0.76, z, 0.654, 0.194, Math.PI * 0.5, { color: '#492f1c' })
  for (const s of [-1, 1]) {
    const a = [x + 0.203, y + 1.195, z + s * 0.323],
      b = [x + 0.217, y + 1.419, z + s * 0.298],
      c = [x - 0.036, y + 1.5, z + s * 0.117]
    fittings.tube([a, b, c], 0.014, rail, 5)
    fittings.sphere(...c, 0.091, 0.048, 0.049, rail, 6, 4)
  }
}

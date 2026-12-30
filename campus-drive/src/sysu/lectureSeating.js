import { upholstered } from './auditorium.js'
export function lectureSeats(g, plan, theme) {
  const { joinery, wood, lamps, trim, fittings } = g
  const { rows, blocks, space, run, half, mid, offsets, aisle, top, end, finish, weight } = plan
  const { frame, fabric, tread, woodback } = theme
  let count = 0
  for (const { x, y } of rows) {
    wood.box(x, y * 0.5 + 0.042, -mid, run - 0.0014, y + 0.059, 2 * half, tread)
    for (const d of offsets) {
      trim.box(x - run * 0.5 + 0.0285, y + 0.071, -d, 0.051, 0.033, aisle - 0.031, 0xc29a54)
      for (const t of [-1, 1])
        lamps.box(
          x - run * 0.5 - 0.006,
          y + 0.024,
          -d + t * (aisle * 0.5 - 0.167),
          0.019,
          0.042,
          0.14,
          0xffcd81
        )
    }
    for (const [d, num] of blocks) {
      for (let i = 0; i < num; i++) {
        const z = -d + (i - (num - 1) * 0.5) * space
        const w = space - 0.122
        joinery.box(x - 0.073, y + 0.534, z, 0.583, 0.152, w, fabric)
        upholstered(joinery, x + 0.159, y + 0.081, z, w + 0.032, fabric)
        // Shoulder-height maple shell, bottom kick plate and armrests.
        wood.box(x + 0.256, y + 0.834, z, 0.071, 0.641, w - 0.051, woodback)
        fittings.box(x + 0.284, y + 1.119, z, 0.043, 0.039, w - 0.132, woodback)
        trim.box(x - 0.059, y + 0.424, z, 0.267, 0.115, space - 0.039, frame)
        for (const k of i === 0 ? [-1, 1] : [1]) {
          const u = z + k * space * 0.5
          trim.box(x + 0.021, y + 0.442, u, 0.393, 0.726, 0.079, frame)
          trim.box(x + 0.024, y + 0.109, u, 0.453, 0.079, 0.146, frame)
          joinery.box(x - 0.015, y + 0.819, u, 0.523, 0.076, 0.11, woodback)
        }
        count++
      }
    }
  }
  if (count !== weight) throw new Error('Seating plan does not match the mesh')
  wood.box(0.5 * (finish + end), top * 0.5 + 0.031, -mid, finish - end, top + 0.092, 2 * half, tread)
  for (const sign of [-1, 1]) {
    const side = -mid + sign * (half - 0.01)
    trim.box(0.5 * (finish + end), top + 1.067, side, finish - end + 0.024, 0.089, 0.084, frame)
    for (let j = 0; j < 4; j++)
      trim.box(end + 0.14 + (j * (finish - end - 0.28)) / 3, top + 0.566, side, 0.053, 1.066, 0.057, frame)
    trim.box(
      0.5 * (finish + rows[0].x - run / 2),
      0.238,
      side,
      finish - rows[0].x + run / 2 - 0.047,
      0.308,
      0.113,
      frame
    )
  }
  trim.box(finish - 0.041, top + 1.067, -mid, 0.082, 0.087, half * 2 + 0.083, frame)
  for (let j = -7; j <= 7; j++)
    trim.box(finish - 0.041, top + 0.563, -mid + j * 0.977, 0.058, 1.049, 0.059, frame)
}

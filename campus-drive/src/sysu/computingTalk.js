import { face } from './pavilion.js'
import { deskKit } from './conference.js'

// A U-shaped mahogany table, a central glass inset and deep blue carpet.
export function meeting(g) {
  const { joinery, trim, lamps, lobby, fittings } = g
  const X = 78.056,
    Z = 12.167,
    slate = 0x646e73,
    silver = 0xb1bcbc
  const mahogany = 0x6e2b16,
    black = 0x1d2021
  const sides = [-1, 1]
  lobby.box(78.117, 0.052, 12.514, 12.627, 0.028, 20.906, 0x315266)
  for (const s of sides) {
    lobby.box(78.126 + s * 6.143, 2.538, 10.524, 0.198, 5.071, 16.992, 0xd3b595)
    for (let j = 0; j < 41; j++)
      trim.box(78.126 + s * 6.049, 2.528, 2.426 + j * 0.409, 0.025, 4.963, 0.022, 0xb89469)
    joinery.box(X + s * 1.766, 0.762, Z, 1.021, 0.162, 9.928, mahogany)
    joinery.box(X + s * 1.68, 0.401, Z, 0.183, 0.714, 9.874, 0x282d2e)
    joinery.box(X, 0.753, Z + s * 5.33, 4.553, 0.169, 0.746, mahogany)
    joinery.box(X, 0.415, Z + s * 5.232, 4.382, 0.734, 0.138, black)
  }
  joinery.box(X, 0.786, Z, 2.534, 0.084, 10.071, 0x8caeac)
  const seat = (x, z, a) => {
    const f = face(x, z, a)
    f.box(joinery, 0, 0.489, 0, 0.615, 0.125, 0.541, black)
    f.box(joinery, 0, 0.908, -0.281, 0.601, 0.912, 0.138, 0x25292a)
    f.box(trim, 0, 0.292, 0, 0.107, 0.386, 0.117, black)
    for (const s of sides) {
      f.box(joinery, s * 0.311, 0.661, 0.028, 0.045, 0.254, 0.094, 0x743c24)
      f.box(joinery, s * 0.308, 0.753, 0.013, 0.069, 0.078, 0.441, mahogany)
      trim.box(x, 0.136, z, 0.578, 0.056, 0.054, black, a + s * 0.771)
    }
  }
  const f = face(X, Z, -Math.PI / 2)
  for (const s of sides) {
    for (let j = 0; j < 11; j++) {
      const z = (j - 5) * 0.884
      seat(X + s * 2.618, Z + z, -s * Math.PI * 0.5)
      deskKit(g, f, -s, z, 0.85, -s * 1.908, j)
      const x = X + s * 1.596
      fittings.cyl(x, 0.839, Z + z + 0.245, 0.051, 0.066, 0.231, 0xa8d0c6, 9)
      fittings.cyl(x, 1.062, Z + z + 0.245, 0.028, 0.039, 0.046, 0x87b7bc, 8)
      fittings.cyl(x, 1.101, Z + z + 0.245, 0.032, 0.031, 0.026, 0x227370, 9)
      fittings.cyl(x, 0.914, Z + z + 0.245, 0.063, 0.065, 0.074, 0x317255, 9, false)
    }
    for (let j = -2; j <= 2; j++) seat(X + j * 0.773, Z + s * 6.013, s < 0 ? 0 : Math.PI)
  }
  lobby.box(78.116, 2.464, 2.095, 12.45, 4.914, 0.257, 0xddc0a0)
  trim.box(78.035, 2.695, 2.267, 5.534, 3.218, 0.146, 0x262d33)
  lamps.box(78.035, 2.689, 2.336, 5.421, 3.108, 0.064, 0x1468a1)
  g.tag('超 算 与 未 来', 78.04, 2.684, 2.371, 4.896, 1.153, 0, { sub: '国家超级计算广州中心' })
  const p = face(81.217, 2.916, -0.098)
  p.box(joinery, 0, 0.665, 0, 1.013, 1.241, 0.667, mahogany)
  p.box(trim, 0, 1.294, 0, 1.241, 0.083, 0.767, black)
  p.box(lobby, 0, 0.932, 0.341, 0.96, 0.397, 0.056, 0x215378)
  g.tag('中山大学', ...p.pos(0, 0.926, 0.371), 0.93, 0.332, p.dir)
  for (const s of sides) {
    trim.beam(p.pos(s * 0.342, 1.314, -0.065), p.pos(s * 0.348, 1.601, -0.027), 0.018, black, 6)
    trim.beam(p.pos(s * 0.346, 1.59, -0.034), p.pos(s * 0.236, 1.687, -0.116), 0.026, black, 6)
    trim.box(X + s * 5.331, 4.222, 2.436, 0.536, 1.021, 0.513, black)
  }
  lobby.box(84.167, 2.291, 11.676, 0.088, 1.334, 7.735, 0xe2c8a6)
  g.tag('国家超级计算广州中心', 84.121, 2.291, 11.676, 7.289, 1.13, -Math.PI / 2, {
    sub: 'NATIONAL SUPERCOMPUTER CENTER IN GUANGZHOU',
    color: '#223567',
  })
  for (let j = 0; j < 6; j++) {
    const z = 4.631 + j * 3.113
    for (let i = -1; i <= 1; i++) {
      const x = 78.137 + 3.917 * i
      trim.box(x, 5.042, z, 1.147, 0.183, 2.342, slate)
      lamps.box(x, 4.936, z, 1.086, 0.059, 2.259, 0xf3ffff)
      for (let k = -3; k <= 3; k++) trim.box(x, 4.899, z + k * 0.304, 1.121, 0.039, 0.026, silver)
    }
  }
}

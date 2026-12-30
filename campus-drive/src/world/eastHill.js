// The open block north of East Dormitory 11. The relief is an art direction
// estimate, not a survey. X/Z are game metres. All four kerbs stay at zero.
const { abs, atan, sin, cos, max, min } = Math
export function inEastLawn(x, z, margin = 0) {
  return abs(x + 290) < 73 + margin && abs(z + 1049) < 45 + margin
}
export function hillY(x, z) {
  if (!inEastLawn(x, z)) return 0
  const dx = x + 290,
    dz = z + 1049
  const a = dx / 73,
    b = dz / 45
  // Two unequal shoulders and a gently offset ridge. A double zero at
  // the edge joins the flat street with a horizontal tangent.
  const u = a + 0.08 * sin(b * 3.1) * (1 - a * a)
  const v = b + (0.14 * sin(a * 3.7) - 0.05) * (1 - b * b)
  const fall = (1 - u * u) * (1 - v * v)
  const ripple =
    0.21 * sin(0.105 * dx + 0.04 * dz) + 0.11 * sin(0.21 * dz - 0.06 * dx) + 0.06 * cos(0.23 * dx + 0.14 * dz)
  return fall * fall * (7.9 - 2.6 * u - 1.35 * v + 1.2 * sin(5.4 * u - 0.6) + ripple)
}

export function hillGrade(x, z, angle, span) {
  const dx = sin(angle) * span * 0.5,
    dz = -cos(angle) * span * 0.5
  return atan((hillY(x + dx, z + dz) - hillY(x - dx, z - dz)) / span)
}

// Leave the ridge open. No street tree, building entrance or car bay moves.
export const hillTrees = [
  [-343, -1064, 2, 8.4],
  [-339, -1073, 0, 9.3],
  [-335, -1067, 5, 7.2],
  [-315, -1078, 1, 10.4],
  [-307, -1082, 2, 8.7],
  [-304, -1074, 0, 9.8],
  [-285, -1065, 5, 7.5],
  [-280, -1068, 0, 10.3],
  [-274, -1064, 1, 8.6],
  [-249, -1073, 2, 7.2],
  [-254, -1081, 0, 8.5],
  [-247, -1079, 4, 6.9],
  [-232, -1036, 1, 8.8],
  [-227, -1032, 2, 8.1],
  [-241, -1033, 5, 7.6],
  [-264, -1019, 4, 8.4],
  [-273, -1021, 1, 9.3],
  [-272, -1014, 0, 8.2],
  [-308, -1030, 0, 8.8],
  [-312, -1027, 5, 7.4],
  [-319, -1032, 1, 10.1],
  [-344, -1017, 2, 8.8],
  [-341, -1024, 1, 10],
  [-333, -1019, 0, 8.5],
]
export const hillTrail = Array.from({ length: 157 }, (_, i) => {
  const t = i / 156
  return [-368.62 + 157.05 * t, -1047 - 9 * sin(t * 6.28) + 5 * sin(t * 12.56 + 0.3)]
})
export const hillCrest = hillTrail[79]
export function hillClearance(x, z, r) {
  if (!inEastLawn(x, z, r + 8)) return 0
  // Conservative grade bound covering the rotor as well as its centre.
  let top = min(9, hillY(x, z) + 0.41 * r)
  for (const [u, v, , height] of hillTrees) {
    if ((u - x) ** 2 + (v - z) ** 2 < (r + height * 0.64) ** 2) top = max(top, hillY(u, v) + height + 1.2)
  }
  return Math.ceil(top)
}

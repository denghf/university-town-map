// Add the terraces and the grandstand returns omitted by the coarse
// obstacle raster. Dimensions match sports.js and districtSports.js.
// These are vertical limits only. Pedestrians can still pass under eaves.
export function districtClearance(x, z, r = 6) {
  if (z < -761 - r || z > -608 + r || x < -615 - r || x > -307 + r) return 0
  if (x < -477) {
    if (x < -614 - r || x > -593 + r || z < -761 - r || z > -609 + r) return 0
    // Seven contiguous membrane bays, peaked in the middle. The tapered
    // end blocks of seats project beyond the covered portion.
    const dz = Math.max(0, Math.abs(z + 685) - r)
    if (dz <= 56.875) return 20.6 + (3 - Math.floor(Math.max(0, dz - 0.001) / 16.25 + 0.5)) * 0.53
    return 10
  }
  if (z < -741 - r || z > -635 + r) return 0
  if (x >= -447.5 - r && x <= -358.5 + r) return 15.46
  if (x < -447.5 - r && Math.abs(z + 679) < 30 + r && x >= -461.5 - r) return 14.04
  if (x >= -359 - r && x <= -353 + r && Math.abs(z + 668) < 34 + r) return 14.04
  if (x < -362 - r || x > -308 + r || Math.abs(z + 689) > 42 + r) return 0
  if (x <= -347.8 + r && (Math.abs(z + 659) <= 6 + r || Math.abs(z + 718) <= 6 + r)) return 7.9
  if (x <= -318 + r) return 3.52
  if (Math.abs(z + 660) <= 7.5 + r || Math.abs(z + 718) <= 7.5 + r) return 3.8
  return 3.12
}

// Union of the solid slabs in landmarks.southernBuildings (x,z,width,depth).
// Overlap prevents acoustic seams. The lattice above the flags is open.
export const gateRoof = [
  [7, -46, 138, 20],
  [7, -107.2, 82, 81.2],
  [7, -62.4, 108, 36.4],
]
const ramp = (value) => Math.min(1, Math.max(0, value))
export function gateWeight(x, z) {
  return ramp((102 - Math.abs(x - 76)) / 31) * ramp((103 - Math.abs(z + 37)) / 33)
}

// Acoustic cover extends a little past the lip of the deck. Use the same
// area on dry days when the driving simulation sets rain exposure to one.
export function gateShelter(s) {
  if (!s || s.flight || s.room || s.alt > 4.9 || !gateWeight(s.x, s.z)) return 0
  let edge = -10
  for (const [x, z, w, d] of gateRoof)
    edge = Math.max(edge, Math.min(s.x - x, x + w - s.x, s.z - z, z + d - s.z))
  return ramp((edge + 2) / 4)
}

// Intersect a shallow fan with the actual ground-level slabs, columns
// and façades in makeEntrance. Distances run along the car's forward
// axis, which makes the shader lookup independent of the lens or mirror.
export function beamLimits(rects, limits, pose) {
  limits.fill(46)
  const { x, z, angle } = pose
  if (x < -133 || x > 195 || z < -230 || z > 50 || pose.alt > 4.9) return
  const fx = Math.sin(angle),
    fz = -Math.cos(angle)
  for (const [left, back, right, front] of rects) {
    if (x < left - 49 || x > right + 49 || z < back - 49 || z > front + 49) continue
    for (let i = 0; i < limits.length; i++) {
      const slope = (i - 12) / 24
      const dx = fx - slope * fz || 1e-8
      const dz = fz + slope * fx || 1e-8
      const a = (left - x) / dx,
        b = (right - x) / dx
      const c = (back - z) / dz,
        d = (front - z) / dz
      const start = Math.max(Math.min(a, b), Math.min(c, d))
      const end = Math.min(Math.max(a, b), Math.max(c, d))
      if (start > 0.1 && end > start)
        limits[i] = Math.min(limits[i], start + Math.min(1.75, (end - start) * 0.6))
    }
  }
}

// One low-frequency, world-locked drainage pattern for both roughness and
// half-resolution reflections. The eave is wetter than the exposed apron.
export const groundRain = `
 vec2 gateRain(vec2 p){
  vec2 edge=1.-smoothstep(vec2(71.,70.),vec2(102.,103.),abs(p-vec2(76.,-37.)));
  float local=edge.x*edge.y;
  if(local<=.0) return vec2(0.);
  float ledge=1.-smoothstep(.15,1.1,abs(p.y+25.5));
  float depression=.49*sin(p.x*1.07+p.y*.75)+.32*sin(p.y*2.1-p.x*.48)
                  +.19*sin(p.x*3.03+p.y*.64)+.37*ledge;
  return vec2(local,smoothstep(.18,.56,depression));
 }
`

// Wind travels towards -X, slightly towards +Z. Both canopy LODs keep
// their original fine movement, with a shared variable lean at the gate.
export const canopyWind = `
 vec2 treeWind(vec3 p){
  vec2 edge=1.-smoothstep(vec2(71.,70.),vec2(102.,103.),abs(p.xz-vec2(76.,-37.)));
  float pressure=edge.x*edge.y*(.81+.31*sin(clock*1.7+p.x*.19));
  return wind*p.y*vec2(.012*sin(clock*1.77+p.z*.31)-.014*pressure,
                       .009*sin(clock*2.29+p.x*.35)+.003*pressure);
 }
`

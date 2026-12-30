// Soft sky bounce for courtyard galleries in Cycles. No baked-in images.
// Compute from the walkable plan so moving a building moves its fill lights.
import { residenceVenues } from '../../src/sysu/residencePlan.js'
export function residenceLights() {
  const rows = []
  for (const v of residenceVenues) {
    const { h, q, courts, grad } = v.structure
    function lamp(title, x, z, y, power, size) {
      const [u, t] = v.point(x, z)
      rows.push([q.name, title, u, -t, y, power, size])
    }
    for (const c of courts) {
      lamp(c.club, c.roomX, (c.wall + c.wallBack) * 0.5, h - 0.455, 118, 4.54)
      lamp('架空层', c.cx, c.front, h - 0.502, 81, 3.36)
      lamp('下梯', c.cx + 4.129, c.z2, h - 0.438, 69, 2.35)
      lamp('上梯', c.cx - 4.121, c.z1, h - 0.413, 76, 2.369)
      lamp('梯间', c.cx, c.z1, 2 * h - 0.486, 67, 2.66)
      for (const u of [-0.286, 0.286])
        for (const k of [1.41, 3.961, 6.593]) {
          lamp('天井', c.cx + u * (c.r - c.l), c.cz, k * h, k > 5 ? 266 : 427, 5.611)
        }
      for (const k of [1, 3, 5]) {
        lamp('内廊', c.cx, c.front, (k + 1) * h - 0.49, 73, 2.481)
      }
    }
    const apt = v.structure.apartments
    if (apt)
      for (let k = 0; k < q.floors; k++) {
        const y = (k + 1) * h - 0.528
        for (const { cx, s } of apt.towers) {
          lamp('梯厅', cx + 1.42, 6.78 * s, y, 89, 2.132)
          lamp('平台', cx - 0.42, 11.537 * s, y, 84, 2.736)
          lamp('廊道', cx + 1.429, 0.004, y, 91, 2.286)
        }
        if (k) for (const t of [-16.321, 0, 16.323]) lamp('连廊', t, 0, y, 74, 2.006)
      }
    if (grad)
      for (let k = 0; k < q.floors; k++) {
        for (const z of [-20, -12, -5, 3.2, 10.7, 18])
          lamp('共享阅览廊', grad.x, z, (k + 1) * h - 0.64, 162, 4.702)
        for (const a of grad.links)
          for (const x of [-8, -1, 5, 12, 18]) lamp('单元连廊', x, a.z, (k + 1) * h - 0.573, 93, 2.763)
      }
  }
  return rows
}

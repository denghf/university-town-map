import { towerBounds, centres } from './towerPlan.js'
import { wings, xiao, towers } from './xiaoPlan.js'
const border = '#937759',
  oak = '#ae815a',
  cloth = '#59839a'
export function chemMap(c, area, level) {
  const k = level - 1
  for (const q of wings.halls) {
    if (q.k !== k && !(q.big && k === 1)) continue
    c.save()
    c.translate(q.x, q.sign * xiao.depth)
    c.rotate((q.sign * Math.PI) / 2)
    area(0, -q.span, q.finish, q.span * 2, '#f7ecda')
    const run = q.stepLength * q.stages
    area(0.19, -q.side, q.first - run, q.side * 2, oak)
    for (const v of q.access)
      for (let j = 0; j < q.stages; j++)
        area(q.first - run + q.stepLength * j, v - 0.885, 0.142, 1.77, border)
    for (const [j, row] of q.rows.entries()) {
      for (const [v, n] of row.seats) area(row.t - 0.414, v - (q.gap * n) / 2, 0.797, n * q.gap, cloth)
      for (const v of q.aisles) area(q.start + q.run * j, v - q.width / 2, 0.126, q.width, '#b89973')
    }
    c.restore()
  }
  for (const a of wings.departments) {
    if (a.k !== k) continue
    c.save()
    c.scale(a.side, 1)
    area(a.near, -a.last, a.outer - a.near, a.last - xiao.depth)
    for (const q of a.halls) {
      c.save()
      c.translate(q.inner, q.z)
      c.scale(1, a.side)
      area(0, -q.span, q.len, 0.164, border)
      for (const v of [-q.span, q.door + 1.17])
        area(0, v, 0.16, (v < -q.span + 0.1 ? q.door - 1.17 : q.span) - v, border)
      if (q.lect) {
        for (const r of q.rows)
          for (const s of [-1, 1])
            area(r.x - 0.37, s > 0 ? 0.915 : -0.915 - r.places * r.pitch, 0.836, r.places * r.pitch, oak)
      } else if (q.vip) {
        for (let i = 0; i < 4; i++)
          for (const v of [-2.492, 2.492]) area(2.06 + 2.61 * i, v - 0.561, 1.22, 1.122, '#906a4e')
      } else area(q.mid - q.halfTable, -q.halfWidth, q.halfTable * 2, q.halfWidth * 2, oak)
      c.restore()
    }
    c.restore()
  }
  for (const q of wings.gates)
    if (q.k === k) area(q.x - q.w * 0.5, xiao.depth * q.s - 0.267, q.w, 0.534, '#48928f')
}

// The atrium roof separates the two rings from floor five up. Draw
// courtyards as voids and only label the upper teaching promenades.
export function towerMap(c, area, stairs, level) {
  const k = level - 1
  if (k < 3) return
  const { l, r, west, east, near, front, gap, rear, back, far } = towerBounds
  for (const t of towers.indices) {
    c.save()
    c.scale(1, t.s)
    if (k === 3) area(-14.61, 16.415, 29.22, 11.822)
    else {
      area(l, near, r - l, front - near, '#f0e1ca')
      area(l, back, r - l, far - back, '#f0e1ca')
      for (const [x, X] of [
        [l, west],
        [east, r],
      ])
        for (const [z, Z] of [
          [front, gap],
          [rear, back],
        ])
          area(x, z, X - x, Z - z, '#f0e1ca')
      for (const x of centres) area(x - 3.585, gap, 7.17, rear - gap, '#bedacb')
      const f = t.storeys[k - 4]
      for (const { x, z, span, depth, a } of f.rooms) {
        const w = a ? depth : span,
          d = a ? span : depth
        area(x - w / 2, z - d / 2, w, d, '#fcf4de')
      }
      for (const [u, v, w, d] of f.partitions) area(u - w / 2, v - d / 2, w, d, '#78533b')
      for (const { x, z, w, d, type } of f.furniture)
        area(x - w / 2, z - d / 2, w, d, type === 'base' ? '#ba7249' : '#67907d')
    }
    for (const p of t.flights) {
      if (k !== p.k && k !== p.k + 1) continue
      c.save()
      c.translate(0, p.z)
      c.rotate(-Math.PI / 2)
      stairs(-p.w / 2, -p.d / 2, p.w, p.d, p.n)
      c.restore()
    }
    c.restore()
  }
}

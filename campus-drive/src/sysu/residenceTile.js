import { floorFinish } from './floorFinish.js'
import { residenceVenues } from './residencePlan.js'
// One atlas shared by the blocks of the same type. Store occlusion around
// their own columns, planting and furniture. Upper floors share a second
// stamp where only the permanent walls and stairways cast shadows.
function draw(ctx, shade, [home, upper]) {
  const walls = home.levels[upper].walls
  ctx.lineJoin = 'round'
  for (const [width, alpha] of [
    [0.838, 0.068],
    [0.44, 0.127],
    [0.237, 0.186],
  ]) {
    ctx.strokeStyle = 'rgba(53,39,31,' + alpha + ')'
    ctx.lineWidth = width
    ctx.beginPath()
    for (const path of walls) {
      ctx.moveTo(...path[0])
      for (let i = 1; i < path.length; i++) ctx.lineTo(...path[i])
    }
    ctx.stroke()
  }
  for (const { cx, l, r, t, b, roomX, wall, wallBack } of home.courts) {
    const offset = upper ? 0.284 : 0.449
    for (const [w, col] of [
      [0.156, '#77442f78'],
      [0.062, '#f7e4acbd'],
    ]) {
      ctx.strokeStyle = col
      ctx.lineWidth = w
      ctx.strokeRect(l - offset, t - offset, r - l + 2 * offset, b - t + 2 * offset)
    }
    if (!upper) {
      ctx.fillStyle = '#d2a97566'
      ctx.fillRect(roomX - 4.461, wall, 8.922, wallBack - wall)
      ctx.fillStyle = '#faf5d3'
      ctx.fillRect(cx - 1.5, t - 1.764, 3, 0.186)
    }
  }
  if (upper) return
  for (const o of home.objects) {
    if (o.level) continue
    const heavy = ['post', 'gate', 'bed', 'lift', 'water', 'mail'].includes(o.key)
    shade(o.x, o.z, o.w, o.d, heavy ? 0.618 : 0.351, heavy ? 0.958 : 0.564)
  }
}
export function flooring(kit, venue) {
  const count = venue.structure.courts.length
  const cache = 'residenceFloors' + count
  if (!kit[cache]) {
    const group = residenceVenues.filter((v) => v.structure.courts.length === count)
    const layouts = group.flatMap((v) => [
      [v.structure, 0],
      [v.structure, 1],
    ])
    const extent =
      count === 1
        ? { left: -37, top: -18.5, size: 74, across: 5, tile: 320, vertical: 160 }
        : count === 4
          ? { left: -77, top: -49, size: 154, across: 1, tile: 768, vertical: 496 }
          : { left: -36, top: -22, size: 72, across: 2, tile: 384, vertical: 240 }
    const finish = floorFinish(kit, 'courts' + count, layouts, { ...extent, draw })
    kit[cache] = { ...finish, group }
  }
  const { stamp, group, material } = kit[cache]
  const i = group.indexOf(venue)
  return {
    material,
    plate(b, q, y0, y1, side, top, upper = false) {
      const start = b.p.length
      b.prism(q, y0, y1, side, top)
      stamp(b, 2 * i + Number(upper), start, q)
    },
  }
}

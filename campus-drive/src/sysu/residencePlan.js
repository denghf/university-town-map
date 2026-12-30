// One metric frame per building. The courtyard is inset from that building's
// measured perimeter, so even adjacent blocks do not share a template size.
import { apartment } from './apartmentPlan.js'
import { graduate } from './graduatePlan.js'
import { services } from './residenceExtras.js'
import survey from '../../data/sysu.json' with { type: 'json' }
import { contains, indoorPlan } from './indoorPlan.js'
const { abs, min, max, hypot, sin, cos, atan2, PI, ceil } = Math

export function rectangle(l, t, r, b) {
  return [
    [l, t],
    [l, b],
    [r, b],
    [r, t],
  ]
}
function loop(p) {
  return [...p, p[0]]
}
function box(p) {
  let l = Infinity,
    t = l,
    r = -l,
    b = r
  for (const [x, z] of p) {
    l = min(l, x)
    r = max(r, x)
    t = min(t, z)
    b = max(b, z)
  }
  return { l, r, t, b, cx: (l + r) * 0.5, cz: (t + b) * 0.5 }
}
function nearEdges(p, x, z, r) {
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [c, d] = p[j]
    if (x < min(a, c) - r || z < min(b, d) - r || x > max(a, c) + r || z > max(b, d) + r) continue
    const t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
    if (hypot(x - a - t * (c - a), z - b - t * (d - b)) < r) return true
  }
  return false
}
function home(q) {
  const [x, z] = q.c
  let longest = 0,
    angle = 0
  for (let i = 0; i < q.p.length; i++) {
    const [a, b] = q.p[i],
      [u, v] = q.p[(i + 1) % q.p.length]
    const d = hypot(u - a, v - b)
    if (d <= longest) continue
    angle = u < a ? atan2(b - v, a - u) : atan2(v - b, u - a)
    longest = d
  }
  const c = cos(angle),
    s = sin(angle)
  const local = ([a, b]) => [(a - x) * c + (b - z) * s, (b - z) * c - (a - x) * s]
  const p = q.p.map(local),
    holes = q.holes.map((h) => h.map(local))
  const h = (q.height - 0.452) / q.floors
  const levels = Array.from({ length: q.floors }, () => ({ slabs: [], walls: [] }))
  const data = {
    name: q.name,
    x,
    z,
    angle,
    h,
    levels,
    gates: [],
    glass: [],
    places: [],
    paths: [],
    stairs: [],
  }
  const objects = [],
    courts = [],
    wings = []
  const entry = local(q.entry.center),
    foot = local(q.entry.foot)
  const path = (k, ...a) => data.paths.push(a.map((p) => [...p, k * h]))
  const place = (k, room, p, a, alias = '') =>
    data.places.push({
      name: q.name + ' · ' + room,
      building: q.name,
      x: x + p[0],
      z: z + p[1],
      angle: a,
      alt: k * h,
      floor: k + 1,
      residence: true,
      alias: alias + ' 宿舍 ' + q.name.replace('号楼', '栋') + ' ' + room,
    })
  const item = (key, x, z, w, d, h, color = 0x936d51) => objects.push({ key, x, z, w, d, h, color })
  levels[0].slabs.push({ p, holes: [] })
  return { q, data, p, holes, entry, foot, levels, h, objects, courts, wings, path, place, item }
}
function lightwell(g, hole, opts = {}) {
  const {
    q,
    entry: [ex, ez],
    foot,
    levels,
    h,
    courts,
    data,
    path,
    place,
    item,
  } = g
  const { l, t, r, b, cx, cz } = box(hole)
  const U = opts.side ?? (ez < cz ? -1 : 1)
  const gallery = U === 1 ? b : t,
    other = U === 1 ? t : b
  const outside = (a) => gallery + U * a
  const depth = (a) => other - U * a
  const N = t - 1.049,
    S = b + 1.049,
    L = l - 1.023,
    R = r + 1.023
  const left = cx - 2.884,
    right = cx + 2.884
  const bridge = depth(1.049),
    front = outside(1.049)
  const a = left - 1.226,
    a2 = right + 1.226
  const W = 1.883,
    z1 = depth(3.332),
    z2 = depth(5.518)
  const cut = rectangle(left, depth(2.227), right, depth(6.634))
  const onLeft = ex < cx
  const side = ex < L || ex > R
  const roomX = opts.roomX ?? cx + (onLeft ? 1 : -1) * (r - l < 18 ? 7.747 : 9.197)
  const title = opts.title || ''
  const active = opts.active ?? q.name !== '明德园12号楼'
  const club = active ? '学生活动室' : '自习廊'
  const outer = rectangle(l - 2.05, t - 2.119, r + 2.05, b + 2.119)
  const well = rectangle(l, t, r, b)
  const galleryName = title + '内庭'
  const link = opts.link
  const court = {
    link,
    l,
    t,
    r,
    b,
    cx,
    cz,
    well,
    outer,
    cut,
    U,
    N,
    S,
    L,
    R,
    Z: gallery,
    D: other,
    left,
    right,
    z1,
    z2,
    W,
    roomX,
    title,
    club,
    active,
    bridge,
    front,
    wall: outside(2.441),
    wallBack: outside(7.357),
  }
  courts.push(court)
  // The centre of the well remains open to the sky. The narrow towers in
  // Mingde are passive, glass-fronted lifts; movement uses the stairs.
  const short = q.name.startsWith('明德园') && r - l < 18
  if (q.name.startsWith('明德园'))
    item('lift', l + (short ? 3.145 : 1.434), cz, short ? 6.55 : 3.19, 3.61, q.height)
  const bedX = short ? cx + 2.031 : cx
  const bedW = short ? 5.382 : min(15.69, (r - l) * 0.487)
  item('bed', bedX, cz, bedW, 2.685, 1.392, 0x789361)
  for (const k of [-1, 1]) item('seat', bedX, cz + k * 1.629, bedW - 0.848, 0.526, 0.751, 0xb2824f)
  const r1 = roomX - 4.512,
    r2 = roomX + 4.512
  if (active) {
    const p = outside(2.441),
      v = outside(7.357)
    levels[0].walls.push([
      [roomX - 1.209, p],
      [r1, p],
      [r1, v],
      [r2, v],
      [r2, p],
      [roomX + 1.209, p],
    ])
    for (const sign of [-1, 1]) {
      item('desk', roomX + sign * 2.419, outside(4.915), 2.224, 2.928, 1.133, 0xb28157)
    }
    item('board', roomX, outside(7.047), 6.784, 0.553, 2.338, 0x256457)
  } else
    for (const s of [-1, 1]) item('study', roomX + s * 2.668, outside(4.844), 2.914, 2.256, 1.138, 0xb28157)
  const closet = opts.closet ?? cx + (roomX > cx ? -1 : 1) * 8.469
  const service = ['明德园7号楼', '慎思园6号楼', '至善园4号楼', '至善园5号楼'].includes(q.name)
  if (opts.facilities !== false) {
    item(service ? 'water' : 'mail', closet, depth(3.773), 4.428, 1.187, 2.533, 0x367575)
    if (service) {
      const dest = [closet, depth(1.301)]
      place(
        0,
        (q.name === '至善园4号楼' ? '109 ' : '') + '饮用水服务点',
        dest,
        U > 0 ? PI * 0.388 : PI * 0.677,
        '桶装水 架空层'
      )
      path(0, [a + (closet > cx ? a2 - a : 0), bridge], dest)
    }
  }
  for (let k = 0; k < levels.length; k++) {
    const f = levels[k],
      odd = k % 2
    const xs = odd ? right : left,
      xf = odd ? left : right
    const begin = odd ? a2 : a,
      finish = odd ? a : a2
    const from = [begin, bridge],
      to = [finish, bridge]
    const row = odd ? z2 : z1
    // Mirrored landings minimise the distance between adjacent flights.
    // The void opposite the landing has a real wall, never a false entrance.
    if (k) {
      f.slabs.push(
        { p: outer, holes: [well] },
        { p: rectangle(left - 2.46, depth(2.094), right + 2.46, depth(6.738)), holes: [] }
      )
      f.walls.push(loop(well))
      for (const x of [l - 2.05, r + 2.05]) {
        if (link && (x - cx) * link.dir > 0)
          f.walls.push(
            [
              [x, t - 2.119],
              [x, link.z - link.half],
            ],
            [
              [x, link.z + link.half],
              [x, b + 2.119],
            ]
          )
        else
          f.walls.push([
            [x, t - 2.119],
            [x, b + 2.119],
          ])
      }
      f.walls.push([
        [l - 2.05, outside(2.119)],
        [r + 2.05, outside(2.119)],
      ])
      for (const sign of [-1, 1]) {
        const x = cx + sign * 5.344
        f.walls.push([
          [sign < 0 ? l - 2.05 : r + 2.05, depth(2.119)],
          [x, depth(2.119)],
          [x, depth(6.738)],
        ])
      }
    } else {
      f.walls.push(
        [
          [left - 2.46, depth(2.119)],
          [left - 2.46, depth(6.738)],
        ],
        [
          [right + 2.46, depth(2.119)],
          [right + 2.46, depth(6.738)],
        ]
      )
    }
    f.walls.push([
      [left - 2.46, depth(6.738)],
      [right + 2.46, depth(6.738)],
    ])
    for (const v of [2.219, 4.417, 6.611])
      f.walls.push([
        [left, depth(v)],
        [right, depth(v)],
      ])
    f.walls.push([
      [xf, depth(2.218)],
      [xf, depth(6.683)],
    ])
    if (!k)
      f.walls.push([
        [xs, depth(4.411)],
        [xs, depth(6.683)],
      ])
    if (k === levels.length - 1)
      f.walls.push([
        [xs, depth(2.218)],
        [xs, depth(4.411)],
      ])
    if (k < levels.length - 1) {
      const start = [xs, row],
        end = [xf, row]
      data.stairs.push({ level: k, start, end, n: 20, w: W })
      path(k, from, [begin, row], start)
      data.paths.push([
        [...start, k * h],
        [...end, (k + 1) * h],
      ])
      path(k + 1, end, [finish, row], to)
    }
    const at = [cx, front]
    const factor = k ? 1 : -1
    const stops = [L, cx, R]
    if (!k) {
      stops.push(roomX)
      path(0, [roomX, front], [roomX, outside(4.694)])
      place(0, title + club, [roomX, outside(4.694)], U === 1 ? PI - 0.235 : 0.235, '社区 架空层 读书')
      if (opts.approach !== false) {
        const via = side ? (onLeft ? L : R) : ex
        if (!side) stops.push(via)
        path(0, foot, [ex, ez], ...(side ? [[via, ez]] : []), [via, front])
      }
    }
    // Optional extra joints connect the four wings of Gezhi 3.
    for (const u of opts.joints?.(k, court) || []) stops.push(u)
    const xs0 = [...new Set(stops)]
      .filter((x) => (x > L + 0.03 && x < R - 0.03) || x === L || x === R || x === roomX)
      .sort((a, b) => a - b)
    path(k, ...xs0.map((x) => [x, front]))
    path(
      k,
      [L, front],
      ...(link?.dir === -1 ? [[L, link.z]] : []),
      [L, bridge],
      [a, bridge],
      [a2, bridge],
      [R, bridge],
      ...(link?.dir === 1 ? [[R, link.z]] : []),
      [R, front]
    )
    place(
      k,
      k ? title + (k + 1) + '楼回廊' : galleryName,
      at,
      (U * factor > 0 ? 0.463 : 0.537) * PI,
      '天井 连廊 公共走廊'
    )
  }
  return court
}

function pillars(g) {
  const {
    p,
    data,
    item,
    entry: [ex, ez],
    foot: [fx, fz],
    h,
    objects,
  } = g
  const paths = data.paths.filter((a) => !a[0][2] && !a.at(-1)[2])
  const overlaps = (x, z) =>
    objects.some((o) => abs(o.x - x) < o.w * 0.5 + 0.564 && abs(o.z - z) < o.d * 0.5 + 0.564)
  const place = (x, z) => {
    if (!contains(p, x, z) || overlaps(x, z)) return
    if (
      g.courts.some(
        (c) => c.active && abs(x - c.roomX) < 4.963 && abs(z - (c.wall + c.wallBack) * 0.5) < 2.853
      )
    )
      return
    if (
      g.apartments?.towers.some(
        ({ cx, s }) => x > cx - 4.26 && x < cx + 0.569 && s * z > 3.743 && s * z < 10.323
      )
    )
      return
    if (paths.some((path) => nearEdges(path, x, z, 0.932))) return
    item('post', x, z, 0.568, 0.568, h, 0xb6a883)
  }
  for (let j = 0; j < p.length; j++) {
    const [x, z] = p[j],
      [a, b] = p[(j + 1) % p.length],
      d = hypot(a - x, b - z)
    if (d < 2.4) continue
    const n = ceil(d / 6.926)
    for (let i = 0; i <= n; i++) {
      const u = 0.688 + (i * (d - 1.376)) / n
      const m = x + ((a - x) * u + (b - z) * 0.848) / d,
        v = z + ((b - z) * u - (a - x) * 0.848) / d
      if (hypot(m - ex, v - ez) > 3.63) place(m, v)
    }
  }
  // Entrance portal posts stand outside the footprint.
  const dx = (fx - ex) / 4.8,
    dz = (fz - ez) / 4.8
  const edge = g.q.entry.edge
  const l = hypot(p[edge][0] - p[(edge + 1) % p.length][0], p[edge][1] - p[(edge + 1) % p.length][1])
  for (const i of [-1, 1]) {
    const d = (min(l - 0.28, 5.37) * 0.5 - 0.122) * i
    item('gate', ex + dx * 1.917 + dz * d, ez + dz * 1.917 - dx * d, 0.514, 0.514, h)
  }
}
function wrap(g) {
  const { p, data, q, objects } = g
  const {
    name: title,
    bounds: [x1, z1, x2, z2],
  } = q
  const near = (x, z) => x > x1 - 3 && z > z1 - 3 && x < x2 + 3 && z < z2 + 3
  const inside = (a, b) => contains(p, a, b)
  const match = (p) => p.building === title
  const blocks = objects.filter((o) => o.key !== 'gate')
  const gates = objects.filter((o) => o.key === 'gate')
  const hit = (o, x, z, pad, y) =>
    abs(o.x - x) < o.w * 0.5 + pad && abs(o.z - z) < o.d * 0.5 + pad && y < o.h + pad
  const bins = Array.from({ length: data.levels.length }, (_, k) =>
    blocks.filter((o) => (o.level || 0) === k)
  )
  const blocked = (i, x, z, pad, y) => bins[i]?.some((o) => hit(o, x, z, pad, y))
  const room = (i, x, z) => {
    if (g.apartments) {
      const t = g.apartments.towers.find((t) => abs(t.cx - x) < 4.07 && z * t.s > 1.22)
      return (
        title +
        ' · ' +
        (t ? t.i + 1 + '梯' + (i ? i + 1 + '楼' : '首层') + '门厅' : i ? i + 1 + '楼连廊' : '公寓大堂')
      )
    }
    const c = g.courts.find((e) => abs(e.cx - x) < e.r - e.cx + 7 && abs(e.cz - z) < e.b - e.cz + 8)
    if (g.grad && abs(x - g.grad.x) < g.grad.width && z > g.grad.T - 1.52 && z < g.grad.B + 1.52)
      return title + ' · ' + (i ? i + 1 + '楼阅览廊' : '四庭连廊')
    let area = i ? i + 1 + '层回廊' : '架空层'
    if (!i && c) {
      if (abs(x - c.roomX) < 4.492 && abs(z - (c.wall + c.wallBack) * 0.5) < 2.476) area = c.club
      else if (x >= c.l && x <= c.r && z >= c.t - 1.51 && z <= c.b + 1.51) area = '内庭'
    }
    return title + ' · ' + (c?.title || '') + area
  }
  const drawFurniture = (k, c, area) => {
    for (const { x, z, w, d, color } of bins[k] || [])
      area(x - w * 0.5, z - d * 0.5, w, d, '#' + color.toString(16).padStart(6, '0'))
  }
  const venue = indoorPlan(data, { title, near, inside, match, blocked, room, drawFurniture })
  const { local, eye, floor } = venue
  // The floor extends a few centimetres past the closed vehicle outline.
  // Restore ordinary terrain checks as soon as the foot leaves this lip.
  venue.floor = (x, z, h) => {
    if (!near(x, z)) return
    if (h > 0.42) return floor(x, z, h)
    const [a, b] = local(x, z)
    if (gates.some((t) => hit(t, a, b, 0.294, 0))) return null
    if (inside(a, b)) return floor(x, z, h)
    if (nearEdges(p, a, b, 0.403)) return blocked(0, a, b, 0.294, 1.16) ? null : 0
  }
  venue.eye = (x, z, h) =>
    near(x, z) && (eye(x, z, h) || (h < g.h && gates.some((t) => hit(t, ...local(x, z), 0.116, h))))
  venue.structure = g
  return venue
}
function residence(q) {
  const g = home(q)
  if (!g.holes.length) apartment(g, rectangle)
  else if (g.holes.length === 4) graduate(g, lightwell, rectangle, box)
  else lightwell(g, g.holes[0])
  pillars(g)
  services(g)
  return wrap(g)
}
export const residenceVenues = survey.buildings.filter((q) => q.kind === 'dorm').map(residence)
export const residencePaths = residenceVenues.flatMap((v) => v.paths)
export const residences = new Map(residenceVenues.map((v) => [v.structure.q.id, v]))

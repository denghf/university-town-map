import { survey, north, roadY, vehicleBarrier } from './sysu/geo.js'
import { hillY, inEastLawn } from './world/eastHill.js'
// Free driving uses the rendered ground, not the route graph. The latter is
// deliberately limited to connected campus roads and to legal tour paths.
import { cityWalls } from './cityWalls.js'
import region from './regionData.js'
import { isStadiumBlock, stadiumX, stadiumZ, stand, sectors } from './stadiumProfile.js'
import { deckY } from './shared/math.js'
const { abs, min, max, floor } = Math
const cell = (x) => floor(x / 32),
  key = (x, z) => cell(x) * 65536 + cell(z)
const empty = []
function gap2(x, z, a, b, u, v) {
  const dx = u - a,
    dz = v - b
  const t = min(1, max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
  return (x - a - dx * t) ** 2 + (z - b - dz * t) ** 2
}
function ring(p, x, z, r) {
  let inside = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[j][0],
      b = p[j][1],
      u = p[i][0],
      v = p[i][1]
    if (r && gap2(x, z, a, b, u, v) < r * r) return 2
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) inside = !inside
  }
  return +inside
}
// True just before reaching an outside street. The renderer can stream its
// ground tiles independently of whether a navigation edge happens to be near.
export function nearIsland(data, x, z, buffer = 50) {
  for (const p of data.outline) if (ring(p.p, x, z, buffer) === 1) return false
  return true
}
function add(grid, x, z, u, v, o) {
  for (let i = cell(x); i <= cell(u); i++)
    for (let j = cell(z); j <= cell(v); j++) {
      const id = i * 65536 + j
      let bin = grid.get(id)
      if (!bin) grid.set(id, (bin = []))
      bin.push(o)
    }
}
function points(p) {
  const out = []
  for (let i = 0; i < p.length; i += 2) out.push([p[i], p[i + 1]])
  return out
}
class Footprints {
  grid = new Map()
  box(x, z, u, v, p, holes) {
    add(this.grid, x - 2, z - 2, u + 2, v + 2, { x, z, u, v, p, holes })
  }
  poly(p, holes) {
    if (p.length < 3) return
    let x = Infinity,
      z = Infinity,
      u = -Infinity,
      v = -Infinity
    for (const a of p) {
      x = min(a[0], x)
      z = min(a[1], z)
      u = max(a[0], u)
      v = max(a[1], v)
    }
    this.box(x, z, u, v, p, holes)
  }
  hit(x, z, r) {
    const q = this.grid.get(key(x, z))
    if (!q) return false
    for (const o of q) {
      if (x + r < o.x || x - r > o.u || z + r < o.z || z - r > o.v) continue
      if (!o.p) {
        if (max(o.x - x, 0, x - o.u) ** 2 + max(o.z - z, 0, z - o.v) ** 2 <= r * r) return true
      } else if (ring(o.p, x, z, r) && !o.holes?.some((p) => ring(p, x, z, r) === 1)) return true
    }
    return false
  }
}
// Store crossings in narrow horizontal bands. A single river polygon spans
// almost the entire island, including several dry islands inside the river.
class Water {
  constructor(shapes) {
    this.rows = new Map()
    for (const shape of shapes) {
      const id = {}
      for (const p of shape)
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
          const a = p[j],
            b = p[j + 1],
            u = p[i],
            v = p[i + 1],
            e = { id, a, b, u, v }
          for (let k = cell(min(b, v) - 2); k <= cell(max(b, v) + 2); k++) {
            let list = this.rows.get(k)
            if (!list) this.rows.set(k, (list = []))
            list.push(e)
          }
        }
    }
  }
  hit(x, z, r) {
    let last = null,
      wet = false
    for (const e of this.rows.get(cell(z)) || empty) {
      if (e.id !== last) {
        if (wet) return true
        last = e.id
      }
      if (x - r > e.a && x - r > e.u) continue
      if (e.b > z !== e.v > z && x < ((e.u - e.a) * (z - e.b)) / (e.v - e.b) + e.a) wet = !wet
      if (r > 0 && (x + r >= e.a || x + r >= e.u) && gap2(x, z, e.a, e.b, e.u, e.v) < r * r) return true
    }
    return wet
  }
}
class Roads {
  grid = new Map()
  line(x, z, u, v, r) {
    add(this.grid, min(x, u) - r, min(z, v) - r, max(x, u) + r, max(z, v) + r, { x, z, u, v, r })
  }
  flat(p, r) {
    for (let i = 2; i < p.length; i += 2) this.line(p[i - 2], p[i - 1], p[i], p[i + 1], r)
  }
  at(x, z) {
    const q = this.grid.get(key(x, z))
    if (q) for (const o of q) if (gap2(x, z, o.x, o.z, o.u, o.v) <= o.r * o.r) return true
    return false
  }
}
let district
function exterior() {
  if (district) return district
  const walls = new Footprints(),
    roads = new Roads(),
    paths = new Roads(),
    bridges = new Roads()
  const water = new Water(region.water)
  const spans = new Footprints()
  for (const row of survey.streets) roads.flat(row.p.flat(), row.w * 0.5 + 0.18)
  for (const row of survey.walks) paths.flat(row.p.flat(), row.w * 0.5)
  for (const b of survey.bridges) spans.poly(b.p, b.holes)
  for (const b of survey.works) walls.poly(b.p, b.holes)
  for (const b of survey.buildings) if (!['link', 'library'].includes(b.kind)) walls.poly(b.p, b.holes)
  for (const wall of cityWalls()) walls.poly(wall)
  for (const [h, , p] of region.buildings) if (h && !isStadiumBlock(p)) walls.poly(points(p))
  for (const [x, z, w, d, h] of region.infill)
    if (h) walls.box(x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5)
  for (const [p, ...holes] of region.depot) walls.poly(points(p), holes.map(points))
  const outside = [],
    pitch = []
  for (let i = 0; i < 2 * sectors; i++) {
    const { x, z, X, Z } = stand(i / 2)
    outside.push([stadiumX + X, stadiumZ + Z])
    pitch.push([stadiumX + x, stadiumZ + z])
  }
  walls.poly(outside, [pitch])
  // Ground ribbons are drawn above small canals. Underpasses below elevated
  // expressways must never count as a bridge over the main shipping channel.
  for (const [w, h, p] of region.roads)
    if (!h) {
      roads.flat(p, w * 0.5 + 0.16)
      if (w >= 7) bridges.flat(p, w * 0.5)
    }
  for (const p of region.paths) paths.flat(p, 2.2)
  return (district = { walls, water, roads, paths, bridges, spans })
}
function campusBuildings(data, walls) {
  // Only the ground sections of raised teaching blocks are solid. Keep the
  // open passages, colonnades, courtyards and space under walkways accessible.
  for (const o of data.buildings) for (const g of o.base) walls.poly(g.p, g.holes)
  // Library curtain wall and the actual piers under its projecting facade.
  const x = -147,
    z = -451
  walls.box(x - 29.9, z - 29.9, x + 29.9, z + 29.9)
  for (const sign of [-1, 1])
    for (let i = -5; i <= 5; i++) {
      for (let [d, w] of [
        [40.12, 0.63],
        [32, 0.5],
      ]) {
        if (d === 32 && abs(i) === 5) continue
        const t = i * 8.04,
          a = sign * d
        walls.box(x + t - w, z + a - w, x + t + w, z + a + w)
        walls.box(x + a - w, z + t - w, x + a + w, z + t + w)
      }
    }
  // Actual ground glazing of the two administration buildings, the small
  // auditorium, cultural centre, sports hall and the west grandstand.
  for (const [a, b, c, d] of [
    [-84.95, -103, -8.85, -57.6],
    [-84.95, -180.55, -8.85, -147.45],
    [104, -99, 144, -71],
    [-446.5, -740, -359.5, -636],
    [-787, -771, -697, -679],
    [-613, -761, -595, -609],
  ])
    walls.box(a, b, c, d)
}
export class FreeDrive {
  constructor(data, solid) {
    this.solid = solid
    this.campus = new Footprints()
    this.outer = new Footprints()
    this.lakes = new Footprints()
    this.street = new Roads()
    this.deck = new Roads()
    campusBuildings(data, this.campus)
    for (const o of data.outer) this.outer.poly(o.p, o.holes)
    for (const q of data.pond) this.lakes.poly(q.p, q.holes)
    for (const q of data.sports || []) if (q.sport === 'swimming') this.lakes.poly(q.p, q.holes)
    for (const r of data.roads) {
      const p = r.p,
        layer = r.deck ? this.deck : this.street
      for (let i = 1; i < p.length; i++) layer.line(...p[i - 1], ...p[i], r.w * 0.5 + 0.15)
    }
    this.district = exterior()
  }
  exterior(x, z, r = 0.26, alt = 0) {
    const d = this.district
    if (d.walls.hit(x, z, r) || this.outer.hit(x, z, r)) return '建筑'
    if (alt < 0.2 && d.water.hit(x, z, r) && !d.bridges.at(x, z) && !d.spans.hit(x, z, 0)) return '水岸'
    return null
  }
  at(x, z, r = 0.95, alt = 0) {
    if (north(x, z)) {
      const block = vehicleBarrier(x, z, r, alt) || this.solid.at?.(x, z, r, alt)
      if (block) return block
      if (this.solid.aircraft?.(x, z, r, alt)) return '直升机'
    }
    if (inEastLawn(x, z, 2)) {
      const hit = this.solid.at?.(x, z, r, alt)
      if (hit === '树木') return hit
    }
    if (this.campus.hit(x, z, r)) return '建筑'
    // Narrow structural columns come from the final runtime mesh setup.
    // Do not reuse broad pedestrian exclusion boxes around stairs, planted
    // banks, gate signs, street furniture or groups of parked bicycles.
    const props = this.solid.cells?.get(floor(x / 24) * 10000 + floor(z / 24))
    if (props)
      for (const o of props) {
        if (o.r || o.sh || o.x > x + r || o.z > z + r || o.u < x - r || o.v < z - r) continue
        if (o.n !== '廊柱' && o.n !== '食堂前廊' && !(o.n === '建筑' && o.u - o.x < 1.3 && o.v - o.z < 1.3))
          continue
        if (max(o.x - x, 0, x - o.u) ** 2 + max(o.z - z, 0, z - o.v) ** 2 <= r * r) return '建筑'
      }
    if (alt < 0.2 && this.lakes.hit(x, z, r)) return '水岸'
    return this.exterior(x, z, r, alt)
  }
  surface(x, z) {
    if (this.street.at(x, z) || this.district.roads.at(x, z)) return 0
    if (this.district.paths.at(x, z)) return 1
    return 2
  }
  // Two 8.2 m decks with a real passage below. Ground traffic may enter
  // only at a ramp foot. A vehicle leaving the side falls back to ground.
  height(s, x, z, dt) {
    if (north(x, z)) {
      this.drop = 0
      return roadY(x, z, s.alt)
    }
    if (inEastLawn(x, z, 1)) {
      this.drop = 0
      return hillY(x, z)
    }
    const y = deckY(x)
    if (y > 0 && abs(z + 815) < 19 && this.deck.at(x, z) && abs(y - s.alt) < 0.2) {
      this.drop = 0
      return y
    }
    if (s.alt > 0.001) {
      this.drop = (this.drop || 0) + 9.81 * dt
      return max(0, s.alt - this.drop * dt)
    }
    this.drop = 0
    return 0
  }
}

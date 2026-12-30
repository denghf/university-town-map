import { inEastLawn } from './world/eastHill.js'
import { Navigator } from './navigation.js'
import { clamp, lerp, deckY } from './shared/math.js'
import { Chassis, Surface } from './chassis.js'
import { FreeDrive } from './freeDrive.js'
import { restoreMileage } from './services/progress.js'
import { addCampusSolids, north } from './sysu/geo.js'
export { load, save } from './services/storage.js'
const { sin, cos, abs } = Math
export class Drive {
  constructor(data, solid, tip) {
    this.nav = new Navigator(data)
    this.solid = solid
    this.tip = tip
    this.keys = new Set()
    this.surface = new Surface(data)
    this.free = data.outline && data.buildings && data.pond && data.outer ? new FreeDrive(data, solid) : null
    addCampusSolids(solid)
    this.s = {
      x: -514.91,
      z: -4177.2,
      angle: Math.PI,
      speed: 0,
      steer: 0,
      cam: 0,
      yaw: 0,
      pitch: 0,
      braking: false,
      alt: 0,
      km: 0,
      guidePath: null,
      destination: null,
      gas: false,
      weather: 0,
      payloadKg: 0,
      chassis: new Chassis(),
    }
    restoreMileage(this.s)
    this.updates = 0
    this.lastHit = 0
    this.processed = 0
    this.snap = true
    this.pause = false
    this.refresh()
  }
  refresh() {
    let s = this.s
    this.nearest = this.nav.near(s.x, s.z, s.alt)
    const road = this.nearest.edge.r
    s.street = this.nearest.d > road.w * 0.5 + 3 ? '校园漫游' : road.n || '校内支路'
    if (this.free && this.nearest.d > road.w * 0.5 + 3 && this.free.district.roads.at(s.x, s.z))
      s.street = '大学城道路'
    if (s.z > -2 && s.z < 47 && s.x > 6 && s.x < 150) s.street = '南门 · 工大广场'
    if (s.x < -925 && s.z > -710 && s.z < -504 && road.n === '') s.street = '板球场环路'
    if (s.x < -254 && s.x > -267 && s.z < -776 && s.z > -855) s.street = '广工通道'
  }
  stop() {
    this.s.guidePath = null
    this.s.cityView = null
    this.s.chassis.reset(this.s.vehicle, 0)
  }
  freeMode() {
    return !!this.free && !this.s.walking && !this.s.flight
  }
  probe(x, z, r, h, free, vehicle) {
    if (free) return this.free.at(x, z, r, h)
    return (
      this.solid.at(x, z, r, h) ||
      (this.solid.aircraft?.(x, z, r, h) ? '直升机' : null) ||
      (this.solid.transit?.(x, z, r, h) ? '接驳车' : null) ||
      (this.solid.traffic?.(x, z, r, h) ? '行驶车辆' : null) ||
      (this.solid.parked?.(x, z, r, h, vehicle) ? '停放车辆' : null)
    )
  }
  contact(x, z, angle, h, manual = false, free = !manual && this.freeMode()) {
    const s = this.s
    this.hitSide = 0
    return this.footprint(x, z, angle, h, s.vehicle, free, true)
  }
  // Placement queries also run while on foot or airborne. Only driving
  // collisions should write the side of an impact into the live chassis.
  footprint(x, z, angle, h, vehicle, free = false, impact = false) {
    if (!this.solid.at) return this.solid.car(x, z, angle, h, vehicle)
    const a = sin(angle),
      b = cos(angle),
      w = vehicle?.halfWidth || 0.95,
      l = vehicle?.halfLength || 2.05
    // Five overlapping discs plus the four rounded corners. Smaller discs
    // near each corner catch oblique contact before a headlamp enters a wall.
    for (let i = -1; i <= 1; i += 0.5) {
      const X = x + a * i * (l - w),
        Z = z - b * i * (l - w)
      const obstacle = this.probe(X, Z, w, h, free, vehicle)
      if (obstacle) {
        if (!impact) return obstacle
        const left = this.probe(X - 0.12 * b, Z - 0.12 * a, w, h, free, vehicle)
        const right = this.probe(X + 0.12 * b, Z + 0.12 * a, w, h, free, vehicle)
        this.hitSide = +!!right - +!!left
        return obstacle
      }
      if (abs(i) < 1) continue
      for (let side = -1; side <= 1; side += 2) {
        const p = side * (w - 0.305),
          q = i * (l - 0.32)
        const corner = this.probe(x + b * p + a * q, z + a * p - b * q, 0.286, h, free, vehicle)
        if (corner) {
          if (impact) this.hitSide = side
          return corner
        }
      }
    }
    return null
  }
  // Resolve shallow scrapes against the same walls that caused the impact.
  glance(block, side, free) {
    const s = this.s,
      c = s.chassis
    const walls = free ? this.free : this.solid
    if (!side || abs(s.speed) < 0.8 || block === '树木' || block === '水岸' || !this.solid.at) return false
    const { x, z, angle, alt } = s,
      a = sin(angle),
      b = cos(angle)
    const w = s.vehicle?.halfWidth || 0.95,
      L = s.vehicle?.halfLength || 2.05
    // Fit a line in car coordinates. All three cross-sections must hit
    // the same surface, and its midpoint must agree to within 2.5 cm.
    const edge = (along) => {
      const X = x + a * along,
        Z = z - b * along
      let lo = 0.21,
        hi = w + 1.53
      if (walls.at(X + side * b * hi, Z + side * a * hi, 0.06, alt) !== block) return NaN
      for (let i = 0; i < 9; i++) {
        const d = (lo + hi) * 0.5
        if (walls.at(X + side * b * d, Z + side * a * d, 0.06, alt) === block) hi = d
        else lo = d
      }
      return side * (hi + 0.06)
    }
    const leading = edge(1.15),
      trailing = edge(-1.15),
      middle = edge(0)
    const slope = (leading - trailing) / 2.3
    if (
      !Number.isFinite(slope + middle) ||
      abs(slope) > 0.415 ||
      abs(middle - (leading + trailing) * 0.5) > 0.025 ||
      abs(abs(middle) - w) > L * abs(slope) + 0.13
    )
      return false
    const length = Math.hypot(1, slope),
      normal = (side * (c.centreLateral - slope * s.speed)) / length
    if (normal < -0.08 || normal > abs(s.speed) * 0.46) return false
    const yaw = Math.atan(slope),
      turn = clamp(yaw, -0.035, 0.035)
    const impact = Math.max(normal, abs(c.yawRate) * L * 0.55)
    const away = (side * (0.014 + Math.min(0.033, impact * 0.013))) / length
    const X = x + away * (slope * a - b),
      Z = z - away * (slope * b + a)
    if (this.contact(X, Z, angle + turn, alt, true, free)) return false
    // Lose the normal component, plus a small friction impulse parallel
    // to the wall. Transform the tangent back into the new car frame.
    const along = (s.speed + c.centreLateral * slope) / length
    const speed = along - Math.sign(along) * Math.min(0.31 * abs(along), impact * 0.29 + 0.04)
    s.x = X
    s.z = Z
    s.angle += turn
    s.speed = speed * cos(yaw - turn)
    c.yawRate = clamp(1.85 * yaw, -0.82, 0.82)
    c.lateral = speed * sin(yaw - turn) - c.yawRate * (c.a - c.b) * 0.5
    c.impact = Math.max(c.impact, clamp(impact / 11.5, 0.045, 0.55))
    c.impactSide = side
    c.rollRate += side * c.impact * 0.42
    c.pitchRate -= Math.sign(s.speed) * c.impact * 0.14
    c.skid = Math.max(c.skid, c.impact * 1.4)
    this.refresh()
    return true
  }
  move(x, z, angle, dt) {
    const s = this.s,
      free = this.freeMode()
    // Outside the connected graph, refresh the navigation anchor at the
    // existing 130 ms HUD cadence, not by scanning every segment at 120 Hz.
    const local = this.nav.neighbors.has(Math.floor(x / 24) * 10000 + Math.floor(z / 24))
    const r = free && !local ? this.nearest : this.nav.near(x, z, s.alt)
    const h = free ? this.free.height(s, x, z, dt) : r.deck ? deckY(x) : 0
    const block = this.contact(x, z, angle, h, false, free)
    const hit = block || (!free && (r.d > 37 || abs(h - s.alt) > 0.6) ? '道路边界' : null)
    if (hit) {
      const side = this.hitSide
      // At 200 km/h a 120 Hz step covers up to 46.3 cm. Refine only
      // confirmed impacts to within two millimetres of the first contact.
      if (block && abs(s.speed) > 0.6) {
        let lo = 0,
          hi = 1
        for (let i = 0; i < 8; i++) {
          const m = (lo + hi) * 0.5
          if (this.contact(lerp(s.x, x, m), lerp(s.z, z, m), lerp(s.angle, angle, m), h, false, free)) hi = m
          else lo = m
        }
        s.km += (Math.hypot(x - s.x, z - s.z) * lo) / 1000
        s.x = lerp(s.x, x, lo)
        s.z = lerp(s.z, z, lo)
        s.angle = lerp(s.angle, angle, lo)
        s.alt = lerp(s.alt, h, lo)
        this.refresh()
        if (this.glance(block, side, free)) return true
      }
      const now = performance.now()
      if (now - this.lastHit > 2400) {
        this.tip(
          (hit === '水岸'
            ? '前方是水面'
            : hit === '道路边界'
              ? '请返回路线'
              : free
                ? '前方有' + hit
                : '前方有障碍') + '　·　按 R 回到路面'
        )
        this.lastHit = now
      }
      s.chassis.impactAt(s, side)
      this.tourList = null
      s.speed = 0
      s.braking = true
      return false
    }
    s.km += Math.hypot(x - s.x, z - s.z) / 1000
    s.x = x
    s.z = z
    s.angle = angle
    s.alt = h
    this.nearest = r
    return true
  }
  control(dt) {
    const s = this.s,
      c = s.chassis
    const free = this.freeMode(),
      deck = free
        ? s.alt > 0 && !this.free.drop && !inEastLawn(s.x, s.z) && !north(s.x, s.z)
        : this.nearest.deck
    let ground = this.surface.sample(s, this.nearest)
    if (free && !deck && (ground === 2 || this.nearest.deck)) ground = this.free.surface(s.x, s.z)
    c.step(s, this.keys, ground, deck, dt)
    if (!s.speed && !c.lateral) return
    const turn = c.yawRate * dt,
      a = s.angle + turn * 0.5,
      h = sin(a),
      b = cos(a),
      v = c.centreLateral
    this.move(s.x + (h * s.speed + b * v) * dt, s.z + (h * v - b * s.speed) * dt, s.angle + turn, dt)
  }
  tick(dt) {
    const s = this.s
    s.chassis.bind(s)
    this.surface.initParking(s, this.nav)
    const n = Math.ceil(dt * 120)
    for (let i = 0; i < n; i++) this.control(dt / n)
    this.updates += dt
    if (this.updates > 0.13) {
      this.updates = 0
      this.refresh()
    }
  }
}

import { woodlandGrade, groveAt } from './sysu/relief.js'
import { hillGrade, inEastLawn } from './world/eastHill.js'
// Dynamic single-track model, SI units. +u is forward, +v is right, +r is
// clockwise yaw. Low-speed parking blends towards no-slip Ackermann geometry.
// Heave and the two attitude modes are damped sprung-mass approximations.
//
// Background: single-track dynamics and combined tyre saturation.
// https://www.mathworks.com/help/pdf_doc/vdynblks/vdynblks_ref.pdf
// https://www.mathworks.com/help/sdl/ref/tiremagicformula.html
// Wheelbases follow the meshes (see art/fleet.md). Mass, tractive force,
// driveline, tyres and damping are game presets, not manufacturer test data.
import { clamp, lerp, deckY } from './shared/math.js'

const { abs, sin, cos, atan, atan2, tan, sign, hypot, min, max, sqrt, tanh, PI, exp } = Math
export const CAR_MAX_KMH = 200
const MAX_FORWARD = CAR_MAX_KMH / 3.6
const G = 9.81,
  TAU = 2 * PI
const approach = (a, b, d) => a + clamp(b - a, -d, d)
const sat = (x) => clamp(x, 0, 1)
const smooth = (x) => x * x * (3 - 2 * x)

// Geometry, load distribution, motor and suspension. Profile -1 is the
// expedition wagon. Gear reductions include the final drive.
function setup(
  name,
  L,
  track,
  radius,
  kg,
  front,
  cg,
  drive,
  force,
  kw,
  response,
  brake,
  tyre,
  lock,
  aero,
  ride,
  roll,
  ratios
) {
  return {
    name,
    L,
    track,
    radius,
    kg,
    front,
    cg,
    drive,
    force,
    kw,
    response,
    brake,
    tyre,
    lock,
    aero,
    ride,
    roll,
    ratios,
    electric: ratios.length === 1,
  }
}
const wagon = setup(
  'Wagon',
  2.36,
  1.604,
  0.396,
  1675,
  0.536,
  0.738,
  0.49,
  8030,
  85,
  0.141,
  17000,
  0.966,
  0.583,
  1.12,
  1.39,
  0.081,
  [18.4, 11.8, 8.34, 5.8, 4.1]
)
const profiles = [
  setup(
    'Seal',
    2.92,
    1.617,
    0.343,
    1880,
    0.482,
    0.461,
    0,
    10880,
    154,
    0.098,
    21600,
    1.063,
    0.556,
    0.52,
    1.81,
    0.043,
    [9.17]
  ),
  setup(
    'Model Y',
    2.89,
    1.663,
    0.359,
    1950,
    0.492,
    0.529,
    0.38,
    11200,
    174,
    0.085,
    22000,
    1.036,
    0.554,
    0.62,
    1.66,
    0.054,
    [9.03]
  ),
  setup(
    '325Li',
    2.961,
    1.569,
    0.333,
    1600,
    0.51,
    0.487,
    0,
    8630,
    132,
    0.106,
    18400,
    1.076,
    0.595,
    0.576,
    1.88,
    0.045,
    [16.8, 10.6, 7.17, 5.72, 4.3, 3.26]
  ),
  setup(
    'G 500',
    2.89,
    1.693,
    0.391,
    2480,
    0.535,
    0.783,
    0.429,
    12500,
    215,
    0.158,
    24800,
    0.979,
    0.587,
    1.36,
    1.42,
    0.089,
    [18.55, 12.2, 8.7, 6.47, 4.86, 3.5]
  ),
  setup(
    'Corolla',
    2.7,
    1.517,
    0.315,
    1270,
    0.608,
    0.526,
    1,
    6180,
    78,
    0.127,
    13700,
    0.984,
    0.601,
    0.635,
    1.53,
    0.067,
    [15.6, 10.9, 7.71, 5.71, 4.14, 3.48]
  ),
]

// Reuse the polygonal campus paving. Only a sub-metre surface transition
// needs retesting, rather than intersecting every sidewalk at simulation rate.
function inside(ring, x, z) {
  let result = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j]
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) result = !result
  }
  return result
}
const tile = (x, z) => Math.floor(x / 24) * 10000 + Math.floor(z / 24)
export class Surface {
  constructor(data) {
    this.cells = new Map()
    for (const shape of data.walk || []) {
      let x = Infinity,
        z = Infinity,
        u = -Infinity,
        v = -Infinity
      for (const p of shape.p) {
        x = min(x, p[0])
        u = max(u, p[0])
        z = min(z, p[1])
        v = max(v, p[1])
      }
      for (let i = Math.floor(x / 24); i <= Math.floor(u / 24); i++)
        for (let j = Math.floor(z / 24); j <= Math.floor(v / 24); j++) {
          const key = i * 10000 + j
          if (!this.cells.has(key)) this.cells.set(key, [])
          this.cells.get(key).push(shape)
        }
    }
    this.parking = []
    this.x = this.z = Infinity
  }
  initParking(s, nav) {
    if (!s.cars || this.prepared) return
    this.prepared = true
    for (const v of s.cars) {
      if (v.base) continue
      const a = sin(v.angle),
        b = cos(v.angle)
      this.parking.push({ x: v.x, z: v.z, a, b, d: nav.near(v.x, v.z).d })
    }
  }
  sample(s, nearest) {
    const { x, z } = s
    if (abs(x - this.x) + abs(z - this.z) < 0.26) return this.kind
    this.x = x
    this.z = z
    const r = nearest.edge.r
    let type = 0 // 0 asphalt, 1 paved apron, 2 verge
    if (r.kind === 'plaza' && nearest.d <= r.w * 0.5 + 0.32) type = 1
    else if (nearest.d > r.w * 0.5 + 0.22 && !nearest.deck) {
      type = 2
      for (const q of this.parking) {
        const X = x - q.x,
          Z = z - q.z
        if (abs(X) + abs(Z) > 52 || abs(X * q.b + Z * q.a) > 1.78) continue
        const progress = X * q.a - Z * q.b
        if (progress >= -2.87 && progress < q.d) {
          type = 0
          break
        }
      }
      if (type === 2) {
        const cells = this.cells.get(tile(x, z))
        if (cells)
          for (const p of cells)
            if (inside(p.p, x, z) && !p.holes?.some((h) => inside(h, x, z))) {
              type = 1
              break
            }
      }
    }
    return (this.kind = type)
  }
}

export class Chassis {
  constructor() {
    this.reset(null)
  }
  reset(vehicle, payload = 0) {
    const p = vehicle?.base ? wagon : profiles[vehicle?.type] || wagon
    this.bound = vehicle
    this.profile = p
    this.electric = p.electric
    this.drive = p.drive === 0 ? 'RWD' : p.drive === 1 ? 'FWD' : 'AWD'
    this.wheelbase = p.L
    this.track = p.track
    this.wheelRadius = p.radius
    // A soft shoulder slows the smaller road wheels more than the large
    // tyres on the two off-road vehicles (a simplified rolling-loss model).
    this.clearance = sat((p.radius - 0.315) / 0.081)
    this.pitch = this.roll = this.heave = this.pitchRate = this.rollRate = this.verticalSpeed = 0
    this.frontSlip = this.rearSlip = this.skid = this.slip = this.lateral = this.yawRate = 0
    this.frontSpin = this.rearSpin = this.absCycle = 0
    this.absActive = false
    this.frontAngle = this.leftAngle = this.rightAngle = this.impact = this.impactSide = 0
    this.gear = this.throttle = this.brake = this.shift = this.pause = this.lock = 0
    this.pendingDirection = 0
    this.travel = this.bump = this.ax = this.ay = this.grade = this.lastAccel = 0
    this.rpm = p.electric ? 0 : 810
    this.frontLoad = p.front
    this.surface = -1
    this.grip = p.tyre
    this.mu = p.tyre
    this.setMass(payload)
  }
  setMass(payload = 0) {
    const p = this.profile
    this.payload = clamp(Number.isFinite(payload) ? payload : 0, 0, 465)
    this.mass = p.kg + 75 + this.payload
    // Two rear passengers / baggage have a greater effect on the rear axle.
    this.staticFront = (p.kg * p.front + 75 * 0.62 + this.payload * 0.24) / this.mass
    this.a = p.L * (1 - this.staticFront)
    this.b = p.L * this.staticFront
    this.inertia = this.mass * ((p.L * 0.452) ** 2 + (p.track * 0.213) ** 2)
  }
  bind(s) {
    if (s.vehicle !== this.bound) this.reset(s.vehicle, s.payloadKg)
    else if ((s.payloadKg || 0) !== this.payload) this.setMass(s.payloadKg)
  }
  // The solver is centred at the loaded mass centre. The game, bumper
  // camera and wheels all use the midpoint between axles. Mixing these
  // frames makes the rear tyres scrub sideways when parking a loaded car.
  get centreLateral() {
    return this.lateral + this.yawRate * (this.a - this.b) * 0.5
  }
  steering(angle) {
    const k = tan(angle),
      f = (0.5 * this.track * k) / this.wheelbase
    this.frontAngle = angle
    this.leftAngle = atan(k / (1 + f))
    this.rightAngle = atan(k / (1 - f))
  }
  transmission(speed, dt) {
    const p = this.profile,
      r = p.ratios,
      u = abs(speed),
      wheel = ((u / p.radius) * 60) / TAU
    this.shift = max(0, this.shift - dt)
    let g = this.gear
    if (u < 0.015 && !this.throttle) g = 0
    else if (speed < 0) g = -1
    else if (g <= 0) g = 1
    if (g > 0 && !this.electric && !this.shift) {
      const rpm = wheel * r[g - 1],
        up = 2460 + 1940 * this.throttle
      if (g < r.length && rpm > up) {
        g++
        this.shift = 0.149
      } else if (g > 1 && rpm < 1140 + 750 * this.throttle && wheel * r[g - 2] < up - 360) {
        g--
        this.shift = 0.096
      }
    }
    this.gear = g
    const target = wheel * r[max(0, g - 1)]
    this.rpm = this.electric
      ? target
      : lerp(this.rpm, clamp(max(target, 810 + 995 * this.throttle), 760, 6360), 1 - exp(-dt * 14))
  }
  attitude(dt, speed, ax, ay) {
    const p = this.profile,
      v = abs(speed)
    const blend = 1 - exp(-dt * 13)
    this.ax = lerp(this.ax, clamp(ax, -14, 11), blend)
    this.ay = lerp(this.ay, clamp(ay, -12, 12), blend)
    this.travel += v * dt
    this.impact *= exp(-dt * 6.3)
    this.bump *= exp(-dt * 9)
    const laden = sqrt(this.mass / (p.kg + 75)),
      w = (TAU * p.ride) / laden
    const pitch = clamp((((this.ax / G) * p.cg) / p.L) * 0.187 * laden, -0.051, 0.042)
    const roll = clamp((this.ay / G) * p.roll * laden, -0.08, 0.08)
    // Damped ride modes. Use distance for terrain excitation so there is no
    // artificial bounce at a standstill. Increase the impulse over a curb.
    const roughness = this.surface === 2 ? 0.013 : this.surface === 1 ? 0.0045 : 0.0023
    const texture =
      (sin(this.travel * 1.87) + 0.45 * sin(this.travel * 3.39) + 0.2 * sin(this.travel * 8.051)) *
      roughness *
      min(1, v * 0.43)
    const ride = texture + this.bump - (this.payload * G) / (4 * 36400)
    this.pitchRate += dt * (w * w * (pitch - this.pitch) - 1.32 * w * this.pitchRate)
    this.rollRate += dt * (w * w * 1.18 * (roll - this.roll) - 1.44 * w * this.rollRate)
    this.verticalSpeed += dt * (w * w * 1.56 * (ride - this.heave) - 1.34 * w * this.verticalSpeed)
    this.pitch = clamp(this.pitch + dt * this.pitchRate, -0.068, 0.058)
    this.roll = clamp(this.roll + dt * this.rollRate, -0.099, 0.099)
    this.heave = clamp(this.heave + dt * this.verticalSpeed, -0.056, 0.046)
    this.transmission(speed, dt)
  }
  impactAt(s, side = 0) {
    const speed = s.speed,
      hit = sat(hypot(speed, this.lateral) / 11.5)
    this.impact = max(this.impact, hit)
    this.impactSide = side
    this.pitchRate -= 0.58 * hit * sign(speed)
    this.rollRate += side * hit * 0.58
    this.verticalSpeed += hit * 0.17
    this.lock = 0.115 + hit * 0.12
    this.lateral = this.yawRate = this.slip = this.throttle = this.skid = this.frontSlip = this.rearSlip = 0
    this.frontSpin = this.rearSpin = 0
    this.absActive = false
    this.lastAccel = 0
    this.brake = 1
    s.gas = false
  }
  // The autonomous tour follows the validated path exactly. Its suspension
  // and driveline are driven from route motion, without perturbing navigation.
  assisted(s, oldSpeed, oldAngle, dt) {
    const v = s.speed
    this.yawRate = v > 0.05 ? clamp(atan2(sin(s.angle - oldAngle), cos(s.angle - oldAngle)) / dt, -2, 2) : 0
    this.lateral = this.slip = this.skid = this.frontSlip = this.rearSlip = 0
    this.frontSpin = this.rearSpin = 0
    this.absActive = false
    this.throttle = lerp(this.throttle, s.gas ? 0.78 : v > 0.1 ? 0.21 : 0, 1 - exp(-dt * 10))
    this.brake = s.braking ? 1 : 0
    this.steering(s.steer * this.profile.lock)
    this.attitude(dt, v, (v - oldSpeed) / dt, v * this.yawRate)
  }
  step(s, keys, terrain, deck, dt) {
    const p = this.profile,
      M = this.mass,
      u = s.speed,
      U = abs(u),
      v = this.lateral,
      r = this.yawRate
    const axes = s.driveInput
    const forward = keys.has('KeyW') ? 1 : axes?.gas || 0,
      reverse = keys.has('KeyS') ? 1 : axes?.brake || 0
    const input = +!!forward - +!!reverse,
      pressure = max(forward, reverse)
    const changing = input * u < 0,
      service = keys.has('Space') || !!(forward && reverse)
    const requested = service || changing
    this.pause = max(0, this.pause - dt)
    this.lock = max(0, this.lock - dt)
    // The neutral interval protects a change of direction. Reapplying the
    // original pedal should respond immediately, even on a short parking tap.
    // Neither a collision lock nor a service brake can be released this way.
    if (this.pause && !service && input === -this.pendingDirection) this.pause = 0
    if (!this.pause) this.pendingDirection = 0
    this.brake = approach(this.brake, service ? 1 : changing ? pressure : 0, dt * (requested ? 29 : 14))
    const power = !!input && !requested && !this.pause && !this.lock
    this.throttle = power ? lerp(this.throttle, pressure, 1 - exp(-dt / p.response)) : 0
    s.gas = power && input > 0
    s.braking = requested || this.lock > 0 || (this.pause > 0 && input === this.pendingDirection)
    const right = keys.has('KeyD'),
      left = keys.has('KeyA')
    const steer = right || left ? +right - +left : axes?.steer || 0
    // A countersteer first unwinds the rack at its normal self-centring
    // rate. Begin the new turn at the normal application rate after zero.
    const target = steer * s.steer < 0 ? 0 : steer
    const response = (target ? 3.24 : 4.95) / (1 + U * 0.018)
    s.steer = approach(s.steer, target, dt * response)

    if (this.surface !== terrain && this.surface >= 0)
      this.bump = (terrain === 2 ? -0.012 : 0.026) * min(1, U * 0.32)
    const first = this.surface < 0
    this.surface = terrain
    const verge = terrain === 2,
      paved = terrain === 1
    const surface = verge ? 0.595 + 0.157 * this.clearance : paved ? 0.943 : 1
    // The film on exposed pavement penalises high speed more. A sheltered
    // section stays damp, with only partial recovery under a bridge.
    const wetness = clamp(s.exposureToRain ?? 1, 0, 1)
    const wet = 0.78 - 0.107 * smooth(sat((U - 3) / 15)) + 0.088 * (1 - wetness)
    const weather = s.weather === 1 ? (verge ? 0.69 : wet) : s.weather === 2 ? 0.388 : 1
    this.mu = p.tyre * surface * weather
    this.grip = first ? this.mu : lerp(this.grip, this.mu, 1 - exp(-dt * 17))
    const mu = this.grip
    // Steering authority follows the available cornering acceleration. A finite
    // rack rate makes taps precise and prevents instant lock-to-lock reversals.
    const limit = min(p.lock, atan((p.L * (8.14 * sqrt(mu) + 0.012 * min(400, U * U))) / (U * U + 1.16)))
    const angle = s.steer * limit
    this.steering(angle)
    this.grade = groveAt(s.x, s.z)
      ? woodlandGrade(s.x, s.z, s.angle, p.L)
      : inEastLawn(s.x, s.z)
        ? hillGrade(s.x, s.z, s.angle, p.L)
        : deck
          ? atan((deckY(s.x + sin(s.angle) * p.L * 0.5) - deckY(s.x - sin(s.angle) * p.L * 0.5)) / p.L)
          : 0
    if (!U && !power) {
      this.lateral = this.yawRate = this.slip = this.frontSlip = this.rearSlip = 0
      this.frontSpin = this.rearSpin = 0
      this.absActive = false
      this.frontLoad = this.staticFront
      this.skid *= exp(-dt * 9)
      this.lastAccel = 0
      this.attitude(dt, 0, 0, 0)
      return
    }
    const c = cos(angle),
      h = sin(angle)
    // Slip at the wheel, measured in the steered wheel's frame. The atan2
    // denominator stays positive in reverse and well-conditioned near rest.
    const vf = v + this.a * r,
      vr = v - this.b * r
    this.frontSlip = atan2(u * h - vf * c, max(2.6, abs(u * c + vf * h)))
    this.rearSlip = atan2(-vr, max(2.6, U))
    const dynamic = smooth(sat((U - 1.4) / 2.85))
    const normal = M * G * cos(this.grade)
    const fraction = (this.frontLoad = clamp(
      this.staticFront - ((this.lastAccel + G * sin(this.grade)) * p.cg) / (G * p.L),
      0.27,
      0.77
    ))
    const capF = mu * normal * fraction,
      capR = mu * normal * (1 - fraction)
    const roadDrive = input > 0 && !verge
    const maxSpeed = input < 0 ? 6.05 : verge ? 5.82 + 2.6 * this.clearance : MAX_FORWARD
    // Retain low-speed parking torque, the original reverse governor and
    // off-road resistance. Above town speeds, blend in a game performance
    // tune. Drive layout, tyre grip, payload, drag and gear changes still apply.
    const pedal = input * this.throttle * (input < 0 ? 0.68 : 1)
    const stock = min(p.force, (1000 * p.kw) / max(1, U))
    const tune = roadDrive ? smooth(sat((U - 6) / 10)) : 0
    const full = (p.kg + 75) * (3.68 + (0.32 * p.force) / p.kg) + 0.61 * p.aero * U * U
    const cut = roadDrive
      ? 1 - 0.43 * smooth(sat((U - MAX_FORWARD + 4) / 4))
      : smooth(sat((maxSpeed - U) / 2.56))
    const boost = roadDrive && (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? 1 + 0.28 * tune : 1
    const wheelForce = pedal * lerp(stock, full, tune) * cut * (this.shift ? 0.69 : 1) * boost
    // Electronic brake distribution follows dynamic load, reserving a fraction
    // of lateral grip. Traction control unloads the driven axle in a hard turn.
    const corner = sat(abs(r * u) / (G * mu))
    const traction = 1 - 0.58 * corner ** 2
    const demand = sat(abs(U * U * tan(angle)) / (p.L * G * mu))
    // With braking and steering together, keep lateral room on the tyres
    // BEFORE yaw builds. Otherwise the fronts saturate and the steered brake
    // impulse can briefly point the car away from the driver's command.
    const reserve = power ? 0.72 * max(corner, demand) : 0.65 * max(corner, demand)
    const limitX = min(0.986, sqrt(1 - reserve * reserve))
    const serviceForce = this.brake * p.brake
    this.absActive = U > 2.4 && serviceForce > normal * mu * limitX
    this.absCycle = this.absActive ? (this.absCycle + dt * TAU * 11) % TAU : 0
    const modulation = this.absActive ? 0.976 + 0.022 * cos(this.absCycle) : 1
    const brake = -sign(u) * min(serviceForce, normal * mu * limitX * modulation)
    const front = clamp(wheelForce * p.drive * traction + brake * fraction, -capF * limitX, capF * limitX)
    const rear = clamp(
      wheelForce * (1 - p.drive) * traction + brake * (1 - fraction),
      -capR * limitX,
      capR * limitX
    )
    // Approximate the stable branch of longitudinal tyre slip. The driving
    // axle slips under power and both axles slow under braking, without
    // locking the wheels or injecting any extra force into the solver.
    const fade = sat(U / 2.1) * sign(u)
    const fx = front / capF,
      rx = rear / capR
    const responseX = 1 - exp(-dt * 46)
    this.frontSpin = lerp(this.frontSpin, fade * fx * (0.045 + 0.116 * fx ** 4), responseX)
    this.rearSpin = lerp(this.rearSpin, fade * rx * (0.045 + 0.116 * rx ** 4), responseX)
    const roomF = sqrt(max(1, capF * capF - front * front))
    const roomR = sqrt(max(1, capR * capR - rear * rear))
    const stiffness = (p.kg + 75) * G * p.tyre
    const fyF = roomF * tanh((this.frontSlip * stiffness * 9.9 * p.front) / roomF)
    const fyR = roomR * tanh((this.rearSlip * stiffness * 11.4 * (1 - p.front)) / roomR)
    const fLat = fyF * c + front * h
    const coasting = !this.throttle && !requested
    const rolling = verge ? (0.95 - 0.4 * this.clearance) * (1 + min(1.9, U * 0.115)) : 0.156
    const drag = 0.61 * p.aero * u * U + M * sign(u) * (rolling + (coasting ? (p.electric ? 1.18 : 0.69) : 0))
    const ax = (front * c - fyF * h + rear - drag) / M - G * sin(this.grade)
    const ay = (fLat + fyR) / M
    const yawAccel = (this.a * fLat - this.b * fyR) / this.inertia
    this.lastAccel = lerp(this.lastAccel, ax, 1 - exp(-dt * 22))
    // At low speed use the no-slip solution. Blend into the 3-DOF tyre model
    // above 1.4 m/s, with mild yaw damping for touch/keyboard stability.
    const kin = (u * tan(angle)) / p.L
    const yawLimit = (mu * G) / max(1.3, U)
    const reference = clamp(kin, -yawLimit, yawLimit)
    const recovery = 1.4 + 13 * sat((abs(v) / max(1, U) - 0.049) * 9) + 4.9 * sat((abs(r) - yawLimit) * 2)
    const yaw = clamp(lerp(kin, r + dt * (yawAccel + recovery * (reference - r)), dynamic), -1.61, 1.61)
    let lateral = lerp(this.b * kin, v + dt * (ay - r * u), dynamic)
    // A small lateral drag models stability assistance on a sliding tyre.
    lateral *= exp(-dt * 5 * dynamic * sat((abs(lateral) / max(U, 1) - 0.095) * 5))
    let speed = u + (ax + dynamic * r * v) * dt
    // Hill hold keeps the selected direction engaged until available torque
    // exceeds the grade load, including a reverse launch on a ramp.
    if (power && speed * input < 0) speed = 0
    if (!power && (u * speed < 0 || abs(speed) < 0.031)) {
      speed = 0
      if (changing) {
        this.pause = 0.2
        this.pendingDirection = input
      }
    }
    if (!speed) {
      lateral = 0
      this.yawRate = 0
    } else this.yawRate = yaw
    // Limit the speed of the point moved by Drive.control, including
    // lateral slip, on both flat pavement and downhill approaches.
    if (speed > MAX_FORWARD - 2 || abs(lateral) > 2) {
      const offset = this.yawRate * (this.a - this.b) * 0.5
      const span = hypot(speed, lateral + offset)
      if (span > MAX_FORWARD) {
        const scale = MAX_FORWARD / span
        speed *= scale
        lateral = (lateral + offset) * scale - offset
      }
    }
    this.lateral = lateral
    this.slip = dynamic * atan2(lateral, max(1, abs(speed)))
    const overload = max(abs(this.frontSlip), abs(this.rearSlip))
    const tyreSpin = sat(
      (abs(wheelForce) - mu * normal * (p.drive === 1 ? fraction : p.drive === 0 ? 1 - fraction : 1)) /
        (M * 3.2)
    )
    const skid = max(
      dynamic * sat((overload - 0.072) * 5.6),
      tyreSpin * 0.62 * min(U * 0.42, 1),
      this.brake * sat(U * 0.22) * 0.31
    )
    this.skid = lerp(this.skid, skid, 1 - exp(-dt * 12))
    s.speed = speed
    this.attitude(dt, speed, (speed - u) / dt, lerp(kin * u, ay, dynamic))
  }
}

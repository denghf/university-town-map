// Soundscape for walking, open shuttles and roadside stops. The foliage,
// water and room air share the motor's noise source. No media downloads.
import { campusAcoustics } from './services/campusAcoustics.js'
import { gateWeight } from './gateClimate.js'
const { sin, cos, min, max, abs, hypot, PI } = Math
const clamp = (x) => min(1, max(0, x))
const tau = 2 * PI
// Two early wall returns, with no feedback. Only the player, tyres and
// motor feed this bus. Distant traffic and the rain bed remain outside.
export function arcade(ctx, dry, out) {
  const send = ctx.createGain()
  send.gain.value = 0
  dry.connect(send)
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 2370
  filter.Q.value = 0.61
  send.connect(filter)
  for (const [time, side, level] of [
    [0.033, -0.62, 0.21],
    [0.071, 0.48, 0.135],
  ]) {
    const delay = ctx.createDelay(0.1)
    const gain = ctx.createGain()
    delay.delayTime.value = time
    gain.gain.value = level
    filter.connect(delay)
    delay.connect(gain)
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner()
      pan.pan.value = side
      gain.connect(pan)
      pan.connect(out)
    } else gain.connect(out)
  }
  // A longer, darker return from the retaining walls under the road.
  const late = ctx.createDelay(0.14),
    tail = ctx.createGain()
  late.delayTime.value = 0.109
  tail.gain.value = 0
  filter.connect(late)
  late.connect(tail)
  tail.connect(out)
  return (t, amount, tunnel = 0) => {
    send.gain.setTargetAtTime(amount, t, 0.115)
    filter.frequency.setTargetAtTime(2370 - 830 * tunnel, t, 0.13)
    tail.gain.setTargetAtTime(0.19 * tunnel, t, 0.13)
  }
}

export function ambience(ctx, out, air) {
  let seed = 31314475
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const noise = () => 2 * rand() - 1
  function position(to) {
    if (!ctx.createStereoPanner) return null
    const node = ctx.createStereoPanner()
    node.connect(to)
    return node
  }
  function band(hz, q, locate = false) {
    const filter = ctx.createBiquadFilter(),
      gain = ctx.createGain(),
      pan = locate && position(out)
    filter.type = 'bandpass'
    filter.Q.value = q
    filter.frequency.value = hz
    gain.gain.value = 0
    air.connect(filter)
    filter.connect(gain)
    gain.connect(pan || out)
    return (t, level, side = 0) => {
      gain.gain.setTargetAtTime(level, t, 0.21)
      if (pan) pan.pan.setTargetAtTime(side, t, 0.118)
    }
  }
  const trees = band(1160, 0.54),
    canopy = band(3490, 1.45, true),
    water = band(2680, 1.08, true),
    wash = band(636, 0.97, true),
    exhaust = band(205, 3.4, true),
    kitchen = band(1930, 0.85, true),
    tunnelHum = band(113, 1.34, true),
    vent = band(164, 0.98),
    traffic = band(186, 0.71, true),
    murmur = band(427, 2.8, true),
    breath = band(1280, 4.2, true),
    drip = band(1860, 1.4, true)
  const layers = [
    trees,
    canopy,
    water,
    wash,
    exhaust,
    kitchen,
    tunnelHum,
    vent,
    traffic,
    murmur,
    breath,
    drip,
  ]
  const wildlife = ctx.createGain()
  wildlife.gain.value = 0
  wildlife.connect(out)
  const calls = new Map(),
    rate = ctx.sampleRate
  // Short aperiodic chirps, insect wingbeats, and reed-like duck calls.
  // Shape the air pulses separately from the moving resonances.
  function sample(type) {
    if (calls.has(type)) return calls.get(type)
    const bird = type === 0,
      insect = type === 1,
      duck = type === 2
    const len = bird ? 0.47 : insect ? 0.33 : 0.596
    const buffer = ctx.createBuffer(1, Math.ceil(len * rate), rate),
      data = buffer.getChannelData(0)
    let phase = 0,
      breath = 0,
      prev = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / rate,
        x = noise()
      breath += 0.42 * (x - breath)
      if (bird) {
        const k = t < 0.174 ? 0 : t < 0.298 ? 1 : 2
        const y = t - (k === 0 ? 0 : k === 1 ? 0.174 : 0.298),
          p = clamp(y / (k === 0 ? 0.119 : k === 1 ? 0.076 : 0.147))
        const frequency =
          (k === 0 ? 3690 : k === 1 ? 4440 : 3320) + 752 * sin(3.4 * p - 0.43) - 674 * p + 49 * sin(179 * t)
        phase += (tau * frequency) / rate
        data[i] = sin(PI * p) ** 2 * (0.13 * breath + 0.051 * sin(phase * 2.003) + 0.71 * sin(phase))
      } else if (insect) {
        const h = clamp((t % 0.052) / 0.036)
        phase += (tau * (4871 + 93 * sin(t * 218) + x * 65)) / rate
        data[i] = sin(PI * h) ** 2 * sin((PI * t) / len) * (0.54 * sin(phase) + 0.31 * x - 0.14 * prev)
      } else if (duck) {
        const p = clamp((t < 0.31 ? t : t - 0.31) / 0.244)
        phase += (tau * (319 + 67 * sin(3.1 * p) - 127 * p + 19 * x)) / rate
        const reed =
          sin(phase) +
          0.8 * sin(phase * 2.007) +
          0.66 * sin(phase * 3.012) +
          0.48 * sin(phase * 4.03) +
          0.3 * sin(phase * 5.06)
        data[i] = (t < 0.31 ? 1 : 0.61) * sin(PI * p) ** 1.25 * (0.5 * breath + 0.19 * reed)
      }
      prev = x
    }
    calls.set(type, buffer)
    return buffer
  }
  function emit(type, t, level, pan) {
    const src = ctx.createBufferSource(),
      gain = ctx.createGain(),
      side = position(wildlife)
    src.buffer = sample(type)
    src.playbackRate.value = 0.89 + 0.23 * rand()
    gain.gain.value = level
    if (side) side.pan.value = pan
    src.connect(gain)
    gain.connect(side || wildlife)
    src.onended = () => {
      src.disconnect()
      gain.disconnect()
      side?.disconnect()
    }
    src.start(t)
  }
  let nextCall = 0,
    nextDuck = 0,
    ready = false
  return function update(t, s, speed, weather, muted, roof = 0, field) {
    if (muted || !s || s.flight) {
      if (ready) {
        for (const stop of layers) stop(t, 0)
        wildlife.gain.setTargetAtTime(0, t, 0.031)
      }
      ready = false
      return
    }
    if (!ready) {
      ready = true
      nextCall = t + 0.84 + rand() * 1.72
      nextDuck = t + 2.23 + rand() * 2.9
    }
    const scene = field || campusAcoustics(s, speed, weather)
    roof = max(roof, scene.roof)
    const { outside, activity, kind, treePan, shade, tunnel } = scene
    const outdoors = !s.room,
      night = s.hour === 2
    const shelter = outside * (1 - 0.64 * roof)
    const winter = weather === 2,
      rain = weather === 1
    const gust = 0.88 + 0.15 * sin(1.38 * t) + 0.14 * sin(0.43 * t + 2.9) + 0.065 * cos(t * 3.56)
    const bearing = (s.angle || 0) + (s.yaw || 0)
    const source = s.nearDuck
    let wet = scene.water,
      pan = scene.waterPan,
      duck = 0
    if (outside && source) {
      const dx = source.x - s.x,
        dz = source.z - s.z,
        d = hypot(dx, dz)
      duck = clamp((46 - d) / 34)
      wet = max(duck, wet)
      pan = (0.85 * (dx * cos(bearing) + dz * sin(bearing))) / max(0.1, d)
    }
    const local = gateWeight(s.x, s.z)
    // Road approximation near the outer ring. The second source follows
    // the stair landing, with two broad noise bands suggesting a crowd.
    const distance = hypot(s.x - 75, s.z + 7)
    let busy =
      local *
      outside *
      (night ? 0.27 : 1) *
      (rain || winter ? 0.37 : 1) *
      clamp((65 - distance) / 49) *
      (1 - 0.72 * roof)
    const syllable = 0.61 + 0.19 * sin(21.7 * t + 0.74 * sin(3 * t)) + 0.2 * cos(8.13 * t)
    let crowdPan = (0.77 * ((75 - s.x) * cos(bearing) + (-7 - s.z) * sin(bearing))) / max(0.1, distance)
    if (activity > busy) {
      // Voices carry along teaching arcades. Bring them through the trees at
      // dismissal without lifting the room fan or the quiet lesson bed.
      const carry = kind === 'classroom' ? (outdoors ? 1.65 : 0.74) : kind === 'field' ? 0.6 : 0
      busy = activity * (1 + carry * activity)
      crowdPan = scene.pan
    }
    // A slowly beating fan through the dorm windows, a brighter hiss under
    // the canteen clatter. The indoor room tone stays clear of wind and birds.
    exhaust(t, kind === 'dorm' ? 0.065 * activity * (0.85 + 0.15 * cos(4.83 * t)) : 0, scene.pan)
    kitchen(t, kind === 'canteen' ? 0.021 * activity * (0.86 + 0.14 * sin(1.98 * t)) : 0, scene.pan)
    tunnelHum(t, 0.046 * tunnel * outside * (0.87 + 0.13 * sin(1.72 * t)), 0.52 * cos(bearing))
    const road = local * shelter * clamp((97 - abs(67 - 0.29 * s.x - s.z)) / 74)
    const pass = 0.75 + 0.23 * sin(0.84 * t) + 0.17 * sin(1.51 * t)
    const scatter = sin(2.63 * t) * 0.055
    traffic(t, 0.042 * road * pass * (night ? 0.65 : 1), 0.5 * sin(bearing) + 0.16 * cos(t * 0.84))
    murmur(t, 0.026 * busy * syllable, crowdPan + scatter)
    breath(t, 0.011 * busy * (1.13 - syllable), crowdPan - scatter)
    drip(
      t,
      rain
        ? 0.023 *
            outside *
            max(local * clamp(1 - abs(s.z + 25.9) / 8), 4 * roof * (1 - roof), 0.24 * roof) *
            (0.77 + 0.23 * cos(t * 7.18))
        : 0,
      local ? (s.z < -26 ? 0.48 : -0.48) * sin(bearing) : 0.46 * cos(bearing)
    )
    const grove = min(
      hypot(s.x - 54, s.z + 2.4),
      hypot(s.x - 67, s.z + 3.1),
      hypot(s.x - 34, s.z + 1.5),
      hypot(max(0, 101 - s.x, s.x - 147), s.z + 9.8)
    )
    const leaves = max(shade, local * clamp((14 - grove) / 11))
    const wind = shelter * gust * (night ? 0.61 : 1) * (winter ? 0.46 : 1)
    trees(t, 0.018 * wind * (0.72 + 0.8 * leaves))
    canopy(t, 0.018 * wind * leaves * (0.88 + 0.12 * cos(4.14 * t)), treePan)
    const lap = wet * shelter * (winter ? 0.55 : 1)
    water(t, 0.023 * lap * (0.86 + 0.14 * sin(t * 2.5)), pan)
    wash(t, 0.034 * lap * (0.67 + 0.33 * sin(t * 2.29 + 0.92 * cos(t * 0.78))), pan)
    vent(t, outdoors ? 0 : kind === 'canteen' ? 0.046 + activity * 0.032 : kind === 'library' ? 0.021 : 0.039)
    const life = rain || winter ? 0 : shelter * (1 - tunnel)
    wildlife.gain.setTargetAtTime(life, t, 0.074)
    if (life > 0.12 && t >= nextCall) {
      emit(night ? 1 : 0, t, night ? 0.021 : 0.016, noise() * 0.86)
      nextCall = t + (night ? 1.18 : 2.74) + rand() * (night ? 2.84 : 5.43)
    }
    if (life > 0.12 && duck > 0.28 && !night && t >= nextDuck) {
      emit(2, t, 0.048 * duck, pan)
      nextDuck = t + 8.66 + rand() * 10.37
    }
  }
}

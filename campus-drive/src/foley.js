// Individual, non-musical effects. Each buffer is built once, on demand.
// Short damped resonances share one impact, with an independent noise tail.
export function foley(ctx, master, outside = master) {
  const { sin, PI, exp, max, min, abs } = Math,
    rate = ctx.sampleRate
  let seed = 472291
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
  const cache = new Map()
  // time, duration, frequency, fall, level, noise, filter
  const sounds = {
    tray: [
      [0, 0.13, 475, -195, 0.1, 0.97, 0.56],
      [0.08, 0.115, 1645, -81, 0.064, 0.19, 0.34],
      [0.081, 0.078, 2697, -16, 0.045, 0.17, 0.53],
      [0.138, 0.195, 976, -119, 0.052, 0.38, 0.41],
    ],
    dribble: [
      [0, 0.047, 407, -145, 0.11, 0.81, 0.23],
      [0, 0.2, 139, -44, 0.17, 0.24, 0.11],
      [0.176, 0.115, 1224, 372, 0.037, 0.53, 0.41],
      [0.382, 0.166, 144, -42, 0.129, 0.23, 0.095],
      [0.382, 0.078, 414, -123, 0.091, 0.86, 0.22],
    ],
    runners: [
      [0, 0.14, 174, -69, 0.111, 0.47, 0.17],
      [0.038, 0.086, 718, -59, 0.082, 0.94, 0.37],
      [0.278, 0.125, 163, -64, 0.089, 0.44, 0.14],
      [0.317, 0.1, 645, -127, 0.067, 0.86, 0.43],
    ],
    corridor: [
      [0, 0.27, 400, -57, 0.094, 0.97, 0.28],
      [0.244, 0.054, 631, -223, 0.078, 0.62, 0.45],
      [0.299, 0.145, 189, -45, 0.104, 0.34, 0.108],
    ],
    splash: [
      [0, 0.107, 422, -246, 0.072, 0.93, 0.49],
      [0.034, 0.093, 1470, 295, 0.064, 0.86, 0.79],
      [0.072, 0.086, 933, 559, 0.03, 0.67, 0.78],
      [0.105, 0.064, 1940, 474, 0.027, 0.82, 0.92],
    ],
    cone: [
      [0, 0.075, 217, -67, 0.117, 0.67, 0.12],
      [0.022, 0.112, 705, -311, 0.063, 0.68, 0.32],
      [0.135, 0.148, 122, -57, 0.089, 0.74, 0.16],
      [0.246, 0.108, 133, -49, 0.047, 0.8, 0.1],
    ],
    ground: [
      [0, 0.045, 487, -120, 0.105, 0.58, 0.43],
      [0, 0.184, 152, -56, 0.167, 0.25, 0.102],
      [0.015, 0.125, 221, -22, 0.047, 0.18, 0.11],
      [0.063, 0.06, 148, -28, 0.028, 0.8, 0.11],
    ],
    board: [
      [0, 0.051, 364, -102, 0.099, 0.77, 0.35],
      [0.006, 0.215, 131, -33, 0.112, 0.23, 0.084],
      [0.012, 0.136, 388, -59, 0.064, 0.18, 0.39],
    ],
    rim: [
      [0, 0.086, 211, -47, 0.101, 0.44, 0.42],
      [0.002, 0.297, 813, -34, 0.071, 0.11, 0.24],
      [0.004, 0.235, 1412, -43, 0.044, 0.085, 0.4],
      [0.019, 0.151, 2923, -85, 0.017, 0.28, 0.72],
    ],
    net: [
      [0, 0.079, 763, -214, 0.065, 0.86, 0.62],
      [0.022, 0.201, 701, -281, 0.123, 0.984, 0.68],
      [0.057, 0.213, 386, -263, 0.07, 0.934, 0.16],
      [0.092, 0.121, 219, -96, 0.068, 0.811, 0.148],
    ],
    bell: [
      [0, 0.038, 2853, -720, 0.029, 0.65, 0.71],
      [0.002, 0.57, 1017, -1, 0.091, 0.01, 0.5],
      [0.001, 0.248, 2327, -6, 0.024, 0.016, 0.5],
    ],
    shoe: [
      [0, 0.088, 450, -196, 0.08, 0.83, 0.25],
      [0.073, 0.11, 153, -18, 0.069, 0.74, 0.12],
    ],
    relayA: [
      [0, 0.031, 1587, -420, 0.085, 0.62, 0.58],
      [0.009, 0.057, 834, -90, 0.042, 0.36, 0.44],
    ],
    relayB: [
      [0, 0.025, 1127, -143, 0.069, 0.66, 0.42],
      [0.006, 0.042, 697, -110, 0.031, 0.6, 0.32],
    ],
    seal: [
      [0, 0.05, 931, -372, 0.073, 0.78, 0.54],
      [0.027, 0.21, 97, -21, 0.2, 0.55, 0.042],
      [0.042, 0.071, 325, -140, 0.082, 0.71, 0.15],
      [0.076, 0.17, 143, -22, 0.051, 0.52, 0.071],
    ],
    latch: [
      [0, 0.06, 503, -268, 0.094, 0.8, 0.44],
      [0.048, 0.09, 875, -266, 0.054, 0.68, 0.34],
      [0.066, 0.135, 194, -34, 0.068, 0.79, 0.125],
    ],
    swipe: [
      [0, 0.09, 203, -88, 0.049, 0.77, 0.09],
      [0.024, 0.36, 390, -130, 0.033, 0.94, 0.134],
    ],
    return: [
      [0, 0.085, 138, -56, 0.061, 0.82, 0.09],
      [0.018, 0.23, 224, 85, 0.036, 0.91, 0.096],
    ],
    tile: [
      [0, 0.063, 309, -153, 0.096, 0.7, 0.28],
      [0.023, 0.131, 125, -32, 0.078, 0.75, 0.106],
      [0.076, 0.053, 693, -124, 0.029, 0.9, 0.44],
      [0.124, 0.17, 257, -99, 0.021, 0.86, 0.26],
    ],
    step: [
      [0, 0.072, 181, -71, 0.109, 0.64, 0.132],
      [0.038, 0.136, 332, -226, 0.068, 0.93, 0.32],
    ],
    paving: [
      [0, 0.042, 387, -118, 0.084, 0.56, 0.36],
      [0.011, 0.125, 157, -39, 0.111, 0.53, 0.109],
      [0.064, 0.084, 621, -184, 0.049, 0.88, 0.44],
    ],
    grass: [
      [0, 0.108, 139, -76, 0.066, 0.68, 0.142],
      [0.042, 0.172, 343, -135, 0.066, 0.99, 0.73],
    ],
    slush: [
      [0, 0.101, 207, -125, 0.064, 0.84, 0.22],
      [0.028, 0.178, 459, -283, 0.069, 0.963, 0.65],
      [0.073, 0.188, 833, -375, 0.043, 0.976, 0.89],
    ],
    stair: [
      [0, 0.047, 414, -155, 0.112, 0.8, 0.31],
      [0.014, 0.14, 141, -47, 0.096, 0.59, 0.104],
      [0.069, 0.088, 543, -162, 0.063, 0.82, 0.41],
      [0.13, 0.22, 228, -66, 0.032, 0.82, 0.13],
    ],
    water: [
      [0, 0.102, 1168, -664, 0.036, 0.93, 0.73],
      [0.012, 0.068, 689, -265, 0.027, 0.68, 0.24],
    ],
  }
  function buffer(key) {
    let b = cache.get(key)
    if (b) return b
    const parts = sounds[key],
      length = max(...parts.map((p) => p[0] + p[1]))
    b = ctx.createBuffer(1, Math.ceil(length * rate), rate)
    const data = b.getChannelData(0)
    for (const [offset, duration, hz, pitch, level, noise, cut] of parts) {
      const start = Math.round(offset * rate)
      let y = 0
      for (let n = 0; n < Math.floor(duration * rate); n++) {
        const t = n / rate,
          z = t / duration
        y += cut * (rand() - y)
        const envelope = min(t * 1050, 1) * exp(-5.4 * z) * (1 - z)
        const body = sin(2 * PI * t * (hz + pitch * z * 0.5))
        data[start + n] += level * envelope * ((1 - noise) * body + noise * y)
      }
    }
    cache.set(key, b)
    return b
  }
  let voices = 0
  function fire(key, vol = 1, pitch = 1, target = master, pan = 0) {
    if (voices >= 12) return
    const node = ctx.createBufferSource(),
      gain = ctx.createGain()
    node.buffer = buffer(key)
    node.playbackRate.value = pitch
    gain.gain.value = vol
    node.connect(gain)
    const side = pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null
    if (side) {
      side.pan.value = pan
      gain.connect(side)
      side.connect(target)
    } else gain.connect(target)
    voices++
    node.onended = () => {
      voices--
      node.disconnect()
      gain.disconnect()
      side?.disconnect()
    }
    node.start()
  }
  const places = { canteen: 'tray', court: 'dribble', field: 'runners', dorm: 'corridor' }
  let nextActivity = 0,
    lastPlace = ''
  function nearby(t, s, scene) {
    const key = scene && scene.activity > 0.12 && places[scene.kind]
    if (!key) {
      lastPlace = ''
      return
    }
    if (key !== lastPlace) {
      lastPlace = key
      nextActivity = t + 1.21 + rand() * 0.47
    }
    if (t < nextActivity) return
    const gain = key === 'tray' ? 0.43 : key === 'dribble' ? 0.31 : 0.39
    fire(key, scene.activity * gain, 1 + rand() * 0.095, outside, scene.pan + 0.13 * rand())
    nextActivity = t + (key === 'corridor' ? 8 : 4.2) + rand() * 2.1 + 2 * (1 - scene.activity)
  }
  let led = false,
    mode = -1,
    wiper = -1,
    step = 0,
    foot = 0,
    drip = 0
  return function update(t, s, v, weather, paused, scene) {
    if (!s || paused) {
      led = false
      wiper = -1
      mode = -1
      step = 0
      lastPlace = ''
      return
    }
    nearby(t, s, scene)
    const now = s.flight ? 3 : s.room ? 2 : s.walking ? 1 : 0
    const cabin = now === 0 && s.cam === 1
    if (mode !== -1 && mode !== now && mode !== 3 && now !== 3) {
      if (!mode || !now) fire('seal', 0.94 + rand() * 0.08, 0.96 + rand() * 0.06)
      else fire('latch', 0.78 + rand() * 0.08, 0.93 + rand() * 0.06)
    }
    mode = now
    const blink = now === 0 && !!s.indicator
    if (blink !== led) fire(blink ? 'relayA' : 'relayB', cabin ? 1 : 0.51, 1 + rand() * 0.025)
    led = blink
    const wet = s.room ? 0 : (scene?.sky ?? s.exposureToRain ?? 1)
    if (cabin && weather === 1 && (wet > 0.24 || s.wiperPhase > 0)) {
      const half = s.wiperPhase >= 0.5 ? 1 : 0
      if (half !== wiper) fire(half ? 'return' : 'swipe', 1, 0.94 + rand() * 0.055)
      wiper = half
      if (t > drip && wet > 0.25) {
        fire('water', 0.54 + rand() * 0.25, 1 + rand() * 0.27)
        drip = t + 0.14 + rand() * 0.081
      }
    } else wiper = -1
    if (!s.walking || v < 0.36) {
      step = 0
      return
    }
    if (t < step) return
    const key =
      s.step > 0
        ? 'stair'
        : s.room
          ? 'tile'
          : weather === 2 && wet > 0.4
            ? 'slush'
            : s.footSurface === 2
              ? 'grass'
              : s.footSurface === 1
                ? 'paving'
                : 'step'
    const sprint = min(1, max(0, (abs(v) - 1.8) / 3))
    foot = 1 - foot
    fire(
      key,
      1.25 + 0.36 * sprint + rand() * 0.09,
      0.96 + foot * 0.069 + rand() * 0.038,
      master,
      foot ? 0.095 : -0.095
    )
    // Retain the material's heel impact, layer water on exposed steps.
    if (weather === 1 && wet > 0.04)
      fire('splash', wet * (key === 'grass' ? 0.47 : 0.93 + 0.32 * sprint), 1.08 + rand() * 0.13)
    step = t + min(0.52, 0.115 + 1 / (v + 1.04))
  }
}

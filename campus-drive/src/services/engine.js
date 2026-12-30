// Continuous motor, tire and wind sounds synthesized at the current simulated speed.
import { ambience, arcade } from '../ambience.js'
import { createCampusListener } from './campusAcoustics.js'
import { foley } from '../foley.js'
export function engine() {
  let disposed = false,
    active = false
  let blade,
    downwash,
    pulse,
    whine,
    jet,
    drift,
    gravel,
    tire,
    spray,
    grass,
    joints,
    seam,
    strike,
    lastImpact = -1
  let surroundings,
    listener,
    reflection,
    outside,
    ctx,
    master,
    noise,
    bass,
    motor,
    filter,
    thrum,
    rumble,
    rain,
    effects,
    on = true
  // Touch users get the same recovery path as the keyboard after the OS
  // suspends or closes the output. A live context owns exactly one graph.
  function recover() {
    if (ctx && ctx.state !== 'running') start()
  }
  function sinkChanged(event) {
    if (active && event.target === ctx && !document.hidden) recover()
  }
  function start() {
    if (disposed || !on || !window.AudioContext) return
    if (ctx?.state === 'closed') {
      ctx.removeEventListener('sinkchange', sinkChanged)
      lastImpact = -1
      ctx = null
    }
    if (ctx) {
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
      return
    }
    try {
      ctx = window.campusStart?.takeAudio?.() || new AudioContext()
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
      master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)
      const player = ctx.createGain()
      player.connect(master)
      reflection = arcade(ctx, player, master)
      outside = ctx.createBiquadFilter()
      outside.type = 'lowpass'
      outside.frequency.value = 16000
      outside.Q.value = 0.54
      outside.connect(master)
      const gain = (g, output = player) => {
        let n = ctx.createGain()
        n.gain.value = g
        n.connect(output)
        return n
      }
      motor = ctx.createOscillator()
      motor.type = 'sawtooth'
      motor.frequency.value = 36
      filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 150
      filter.Q.value = 0.52
      thrum = gain(0.066)
      motor.connect(filter)
      filter.connect(thrum)
      motor.start()
      bass = ctx.createOscillator()
      bass.type = 'sine'
      bass.frequency.value = 72
      rumble = gain(0.024)
      bass.connect(rumble)
      bass.start()
      let air = ctx.createBufferSource(),
        buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
      const a = buf.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      air.buffer = buf
      air.loop = true
      const low = ctx.createBiquadFilter()
      low.type = 'bandpass'
      low.Q.value = 0.55
      low.frequency.value = 520
      noise = gain(0.008)
      air.connect(low)
      low.connect(noise)
      air.start()
      const wet = ctx.createBiquadFilter()
      wet.type = 'highpass'
      wet.frequency.value = 1150
      rain = gain(0, outside)
      air.connect(wet)
      wet.connect(rain)
      effects = foley(ctx, player, outside)
      listener = createCampusListener()
      surroundings = ambience(ctx, outside, air)
      const band = (freq, q) => {
        const b = ctx.createBiquadFilter(),
          vol = gain(0)
        b.type = 'bandpass'
        b.frequency.value = freq
        b.Q.value = q
        air.connect(b)
        b.connect(vol)
        return vol
      }
      gravel = band(243, 0.82)
      tire = band(1080, 2.9)
      strike = band(91, 0.74)
      spray = band(3210, 0.87)
      grass = band(688, 0.65)
      // The tread passes paving joints at intervals of roughly 42 cm.
      // Modulate the stone contact noise, never output the LFO itself.
      joints = ctx.createOscillator()
      joints.type = 'triangle'
      seam = gain(0, gravel.gain)
      joints.connect(seam)
      joints.start()
      // Rotor blade passage modulates low-frequency wind. Two broadband
      // components give an impulsive, variable load-dependent rotor wash.
      downwash = band(153, 0.95)
      blade = ctx.createOscillator()
      blade.type = 'triangle'
      blade.frequency.value = 13.8
      pulse = ctx.createGain()
      pulse.gain.value = 0
      blade.connect(pulse)
      pulse.connect(downwash.gain)
      blade.start()
      jet = gain(0)
      whine = ctx.createOscillator()
      whine.type = 'sine'
      whine.frequency.value = 442
      whine.connect(jet)
      whine.start()
      drift = band(639, 0.61)
      window.addEventListener('pointerdown', recover, { passive: true })
      ctx.addEventListener('sinkchange', sinkChanged)
    } catch {
      ctx?.close().catch(() => {})
      ctx = null
      on = false
    }
  }
  function play(v, gas, brake, paused = false, walking = false, weather = 0, indoors = false, state = null) {
    active = !paused && on
    if (!ctx || ctx.state === 'closed') return
    let t = ctx.currentTime,
      vv = Math.abs(v)
    const f = state?.flight,
      c = state?.chassis,
      rotor = f?.rpm || 0
    const road = state && !walking && !f && !paused,
      ev = c?.electric
    const cabin = !walking && state?.cam === 1,
      throttle = road ? c?.throttle || 0 : 0
    const rpm = c?.rpm || 800,
      body = state?.vehicle?.type === 3 ? 4 : 2
    let r = ev ? 58 + rpm * 0.049 : Math.min(312, (rpm / 60) * body) + Math.sin(t * 4.73) * 0.61
    const cutoff = cabin ? 0.66 : 1
    const scene = state && !paused && on ? listener(t, state, vv, weather) : null
    const { tunnel = 0, roof = 0, sky = 1 } = scene || {}
    const water = weather === 1 ? sky : 0
    const snow = weather === 2 ? sky : 0
    outside.frequency.setTargetAtTime(
      indoors ? 1250 : cabin ? 2680 - tunnel * 850 : 16000 - roof * 4500 - tunnel * 7200,
      t,
      0.11
    )
    reflection(t, roof * (cabin ? 0.35 : 1), tunnel)
    const wash = rotor * (0.27 + 0.063 * Math.min(1, Math.abs(f?.vy || 0) / 8))
    downwash.gain.setTargetAtTime(wash * cutoff, t, 0.09)
    pulse.gain.setTargetAtTime(wash * cutoff * 0.87, t, 0.09)
    blade.frequency.setTargetAtTime(1 + rotor * 13.12, t, 0.1)
    drift.gain.setTargetAtTime(rotor * (0.036 + vv * 0.0016) * cutoff, t, 0.1)
    whine.frequency.setTargetAtTime(154 + rotor * 517 + (ev ? rpm * 0.006 : 0), t, 0.09)
    jet.gain.setTargetAtTime(rotor * 0.006, t, 0.12)
    const turf = c?.surface === 2,
      stone = c?.surface === 1
    const roll = road ? Math.min(vv, 34) * cutoff : 0
    const grit = Math.min(0.12, roll * (turf ? 0.011 : stone ? 0.0038 : 0.0016)) * (1 - 0.48 * snow)
    gravel.gain.setTargetAtTime(grit, t, 0.08)
    joints.frequency.setTargetAtTime(Math.max(0.1, vv / 0.42), t, 0.09)
    seam.gain.setTargetAtTime(stone ? 0.66 * grit : 0, t, 0.08)
    grass.gain.setTargetAtTime(turf ? 0.42 * grit * (0.83 + 0.17 * Math.sin(t * 13.9)) : 0, t, 0.095)
    spray.gain.setTargetAtTime(roll * (water * (turf ? 0.0008 : 0.0021) + snow * 0.00056), t, 0.09)
    tire.gain.setTargetAtTime(
      road
        ? cutoff * (c?.skid || 0) * 0.094 +
            roll * (0.0024 * water + (stone ? 0.00076 : 0.0003)) * (1 - 0.57 * snow)
        : 0,
      t,
      0.045
    )
    if (road && c?.impact > 0.125 && t - lastImpact > 0.47) {
      strike.gain.cancelScheduledValues(t)
      strike.gain.setValueAtTime(Math.min(0.78, 0.2 + c.impact * 0.86), t)
      strike.gain.exponentialRampToValueAtTime(0.0001, t + 0.27)
      lastImpact = t
    }
    master.gain.setTargetAtTime(on && !paused ? 1 : 0, t, paused || !on ? 0.013 : 0.062)
    thrum.gain.setTargetAtTime(
      !road ? 0 : ev ? 0.004 * throttle : (0.027 + 0.038 * throttle) * cutoff,
      t,
      0.066
    )
    rumble.gain.setTargetAtTime(
      !road ? 0 : ev ? Math.min(0.009, vv * 0.00065) : 0.016 + 0.012 * throttle,
      t,
      0.072
    )
    rain.gain.setTargetAtTime(
      weather === 1 ? (indoors ? 0.005 : (cabin ? 0.017 : 0.036) * (0.19 + 0.81 * sky)) : 0,
      t,
      0.23
    )
    effects(t, state, vv, weather, paused || !on, scene)
    surroundings(t, state, vv, weather, paused || !on, roof, scene)
    motor.frequency.setTargetAtTime(r, t, 0.09)
    bass.frequency.setTargetAtTime(r * 2.01, t, 0.08)
    filter.frequency.setTargetAtTime(ev ? 1700 : 90 + r + throttle * 204, t, 0.12)
    noise.gain.setTargetAtTime(
      walking ? 0.004 : (0.005 + vv * 0.0028 + (brake && vv > 3 ? 0.022 : 0)) * cutoff,
      t,
      0.15
    )
  }
  function dispose() {
    disposed = true
    window.removeEventListener('pointerdown', recover)
    if (!ctx) return
    ctx.removeEventListener('sinkchange', sinkChanged)
    master?.disconnect()
    ctx.close().catch(() => {})
    ctx = null
  }
  return {
    play,
    start,
    dispose,
    toggle(value) {
      on = value
      if (on) start()
      else play(0, false, false, true)
    },
  }
}

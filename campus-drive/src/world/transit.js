// Live play ticks once at 120 Hz. Camera scripts and standalone probes can
// submit a full frame, so divide longer intervals before testing collisions.
const tick = 1 / 120
export function createTransitStep(transit, traffic, pedestrians) {
  return function stepTransit(st, dt) {
    if (!(dt > 0) || st.room) return
    const duration = Math.min(0.12, dt)
    const count = Math.ceil(duration / tick)
    const step = duration / count
    st.shuttles = transit.buses
    for (let i = 0; i < count; i++) {
      const participants = pedestrians?.step(st, step)
      transit.advance(st, step, participants)
      traffic.advance(st, step, participants)
    }
  }
}

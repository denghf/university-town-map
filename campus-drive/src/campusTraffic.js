import { createCommuterMotion } from './world/commuterMotion.js'
import { createCommuterView } from './rendering/commuterView.js'

export function campusTraffic(scene, d, solid, fleet) {
  const motion = createCommuterMotion(d, solid, fleet)
  const draw = scene && createCommuterView(scene, d, motion.cars)
  function present(st, economy, camera) {
    if (!st.room && draw) draw(st, economy, camera)
  }
  // Preserve the original entry point for traffic-only probes.
  function update(st, dt, economy, camera) {
    motion.advance(st, dt)
    present(st, economy, camera)
  }
  return { ...motion, present, update }
}

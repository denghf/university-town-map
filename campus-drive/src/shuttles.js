import { createShuttleMotion } from './world/shuttleMotion.js'
import { createShuttleView } from './rendering/shuttleView.js'
export { studentFace } from './rendering/studentFace.js'

export function shuttles(scene, data, solid, options) {
  const motion = createShuttleMotion(data, solid, options)
  const draw = scene && createShuttleView(scene, data, motion.buses.length)
  function present(st, economy) {
    if (!st.room && draw) draw(motion.buses, st, economy)
  }
  // Static exports and isolated route audits use the combined API.
  function update(st, dt, economy) {
    motion.advance(st, dt)
    present(st, economy)
  }
  return { ...motion, present, update }
}

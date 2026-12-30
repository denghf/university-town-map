export const tau = Math.PI * 2,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  lerp = (a, b, t) => a + (b - a) * t
export function random(seed = 55093) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export function smooth(a, b, t) {
  t = clamp((t - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
export function deckY(x) {
  return 5.72 * smooth(82, 26, Math.abs(x + 259))
}

export const wrap = (d, length) => (d < 0 ? (d % length) + length : d % length)
export const damp = (v, target, rate, dt) => v + (target - v) * (1 - Math.exp(-rate * dt))
export const saturate = (x) => clamp(x, 0, 1)

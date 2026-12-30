// A quality tier controls the presentation as well as the maximum working
// set. Keep sharpness independent of the cost of mirrors and distant detail.
const profiles = {
  low: { dpr: 1.1, pixels: 560000, shadow: 1024, range: 0.76, fps: 60 },
  auto: { dpr: 1.6, pixels: 1240000, shadow: 1664, range: 1, fps: 60 },
  high: { dpr: 2, pixels: 1840000, shadow: 2048, range: 1.15, fps: 48 },
  ultra: { dpr: 2.35, pixels: 2270000, shadow: 2304, range: 1.3, fps: 30 },
}
export const normalizeQuality = (q) =>
  typeof q === 'string' && Object.prototype.hasOwnProperty.call(profiles, q) ? q : 'auto'
export function renderProfile(name, compact, safe) {
  const p = profiles[normalizeQuality(name)]
  if (safe) return { ...profiles.low, dpr: 1, pixels: 420000, shadow: 768 }
  if (compact) return p
  const high = name === 'high',
    ultra = name === 'ultra',
    low = name === 'low'
  return {
    ...p,
    dpr: ultra ? 2.5 : high ? 2 : low ? 1.1 : 1.5,
    pixels: ultra ? 5800000 : high ? 3900000 : low ? 1500000 : 2450000,
    shadow: ultra ? 3072 : low ? 1280 : 2048,
  }
}
export function screenRatio(width, height, p, scale, photo, compact) {
  // Shutter-only oversampling uses the same canvas. Cap total pixels even
  // on tablets; no extra target is kept alive once the image is serialized.
  const pixels = photo ? (compact ? 2250000 : 6200000) : p.pixels
  const dpr = photo ? Math.max(2.5, p.dpr) : Math.min(devicePixelRatio || 1, p.dpr)
  return Math.min(dpr, Math.sqrt(pixels / (width * height))) * (photo ? 1 : scale)
}

import { renderProfile, normalizeQuality, screenRatio } from '../renderProfile.js'
import { clamp } from '../shared/math.js'

// Reuse one frame policy. Render passes consume it after beginFrame and do
// not own the resolution, quality tier, or adaptive pressure.
export function createQuality({
  renderer,
  camera,
  driverCam,
  scene,
  handheld,
  safe,
  compact,
  choice,
  initialProfile,
  lighting,
  campus,
  fx,
  castCar,
}) {
  const { sun } = lighting
  let qual = choice,
    profile = initialProfile
  let pressure = 0,
    ratio = 1,
    refl = true
  function size(scale = ratio, photo = false) {
    ratio = scale
    campus.invalidate()
    lighting.invalidate()
    const width = Math.max(1, innerWidth),
      height = Math.max(1, innerHeight),
      ar = width / height
    camera.aspect = ar
    camera.updateProjectionMatrix()
    driverCam.aspect = ar
    driverCam.updateProjectionMatrix()
    const pixelRatio = screenRatio(width, height, profile, scale, photo, compact)
    if (
      renderer.domElement.width !== Math.floor(width * pixelRatio) ||
      renderer.domElement.height !== Math.floor(height * pixelRatio)
    )
      renderer.setDrawingBufferSize(width, height, pixelRatio)
  }
  function quality(q) {
    qual = safe ? 'low' : normalizeQuality(q)
    profile = renderProfile(qual, compact, safe)
    if (sun.shadow.mapSize.x !== profile.shadow) {
      sun.shadow.map?.dispose()
      sun.shadow.map = null
      sun.shadow.mapSize.setScalar(profile.shadow)
      renderer.shadowMap.needsUpdate = true
    }
    castCar(qual === 'low' || (handheld && qual === 'auto'))
    fx?.reset()
    pressure = 0
    size(1)
    refl = qual !== 'low'
    if (qual === 'low') fx?.release()
    scene.fog.density = qual === 'low' ? 0.0048 : 0.003
    camera.far = qual === 'low' ? 505 : 735
    camera.updateProjectionMatrix()
  }
  function adjust(direction) {
    if (qual === 'low' || safe) return
    const level = clamp(pressure + direction, 0, 5)
    if (level === pressure) return
    pressure = level
    fx?.trim(level)
    const scale = (qual === 'auto' ? [1, 1, 1, 0.9, 0.81, 0.7] : [1, 1, 1, 0.94, 0.88, 0.8])[level]
    refl = pressure < 2
    if (scale !== ratio) size(scale)
  }

  const frame = {}
  function beginFrame(st, lens) {
    frame.qual = qual
    frame.pressure = pressure
    frame.profile = profile
    frame.refl = refl
    frame.economy = qual === 'low' || ratio < 0.8
    frame.portable = handheld && qual === 'auto'
    frame.premium = qual === 'high' || qual === 'ultra'
    frame.mobileDrive = handheld && qual !== 'ultra' && !st.walking && !st.flight && !lens
    frame.mobileNight = lighting.dark && (handheld || frame.economy) && !lens
    return frame
  }
  return {
    beginFrame,
    size,
    quality,
    adjust,
    get qual() {
      return qual
    },
    get ratio() {
      return ratio
    },
    get pressure() {
      return pressure
    },
    get targetFPS() {
      return profile.fps
    },
  }
}

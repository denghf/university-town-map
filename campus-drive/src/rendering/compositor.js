import * as T from 'three'
import { airCabin } from '../airCabin.js'

// The indoor and outdoor passes share one renderer. Compose the dashboard
// last, except during photography when only the view through the lens is saved.
export function createCompositor({
  scene,
  camera,
  renderer,
  cockpit,
  cab,
  driverCam,
  fx,
  hero,
  lighting,
  handheld,
}) {
  const { weather } = lighting
  const indoorDark = new T.Color(0x122237)
  let canopy,
    indoorAge = 1,
    lastLight = -1,
    lastScene = null
  function getCanopy() {
    return (canopy ??= airCabin())
  }
  function interior(st, dt, snap, quality) {
    const { room, alt, x, z, speed } = st
    const { qual, pressure } = quality
    const { dark } = lighting
    room.scene.environment = scene.environment
    room.update(alt, weather.kind, dark, x, z)
    indoorAge += dt
    renderer.shadowMap.autoUpdate = false
    if (snap || indoorAge > (speed > 0.05 ? (qual === 'low' || pressure >= 2 ? 0.085 : 0.033) : 0.18)) {
      renderer.shadowMap.needsUpdate = true
      indoorAge = 0
    }
    if (dark) {
      room.scene.background = indoorDark
      room.scene.backgroundIntensity = 0.12
    } else room.scene.backgroundIntensity = 1.33
    renderer.autoClear = true
    renderer.info.reset()
    if (fx && qual !== 'low' && pressure < 4) fx.render(room.scene)
    else if (handheld && fx && qual !== 'low') fx.lean(room.scene)
    else renderer.render(room.scene, camera)
  }
  function exterior(st, dt, snap, cameraSwitch, lens, quality) {
    const { flight, walking, cam, vehicle } = st
    const { hour, warm, dark } = lighting
    const { qual, pressure, premium, portable, mobileNight } = quality
    renderer.autoClear = true
    if (fx && qual !== 'low' && pressure < 4) {
      const light = hour * 4 + weather.kind
      const view = flight || vehicle || hero
      const cut = snap || cameraSwitch || lastLight !== light || view !== lastScene || dt > 0.15
      lastLight = light
      lastScene = view
      // Sacrifice the extra resolve before lowering mobile resolution.
      const temporalMode = lens || pressure >= 3 ? 0 : cut ? 1 : 2
      const wet = weather.kind === 1 && pressure < 2
      const optical = lens || (pressure < 2 && (premium || dark || warm || !portable))
      const glass = pressure < 2 && st.windshieldWater > 0.014 && !walking && !flight && cam === 1 && !lens
      fx.render(
        scene,
        wet,
        hour,
        optical,
        glass ? cab.userData : null,
        !dark && !weather.kind && pressure < 2 ? lighting.axis : null,
        temporalMode,
        mobileNight
      )
    } else if (handheld && fx && qual !== 'low') {
      fx.lean(scene)
    } else {
      fx?.reset()
      renderer.render(scene, camera)
    }
    if (!lens && cam === 1 && flight) {
      const canopy = getCanopy()
      canopy.update(st, dt, camera.aspect, warm || dark)
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(canopy.scene, canopy.camera)
      renderer.autoClear = true
    }
    if (!lens && cam === 1 && !walking && !flight) {
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(cockpit, driverCam)
      renderer.autoClear = true
    }
  }
  return { interior, exterior, getCanopy }
}

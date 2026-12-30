import * as T from 'three'
import { skyline } from '../skyline.js'
import { climate } from '../weather.js'
import { gateWeight } from '../gateClimate.js'

function shadowCadence(quality, moving, turnHold, cam) {
  if (!moving) return 0.12
  if (quality.mobileNight && turnHold > 0) return 1 / 12
  if (quality.pressure >= 1) return 1 / 20
  if (quality.economy) return 1 / 24
  if (quality.mobileDrive && cam !== 1) return 1 / 20
  return quality.portable ? 1 / 30 : 0
}

// Atmosphere, cabin lights and sun shadows share one day/night state.
export function createLighting({ scene, d, cockpit, cab, lamps, renderer, relight, profile }) {
  const tex = d.tex
  const hemi = new T.HemisphereLight(0xeaf6ff, 0xaa9d7d, 1.11)
  const sun = new T.DirectionalLight(0xffefd5, 2.46)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(profile.shadow)
  sun.shadow.bias = -0.00019
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 2
  Object.assign(sun.shadow.camera, { top: 76, bottom: -76, right: 76, left: -76, near: 2, far: 355 })
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun, sun.target, hemi)
  scene.fog = new T.FogExp2(0xdbe7e8, 0.0034)
  const weather = climate(scene, d, sun, hemi)
  const city = skyline(scene, d)
  const skyBase = new T.Color(),
    duskFill = new T.Color(0xc9d8ef)
  let beam = 0,
    fill = 0
  let hour = 0,
    warm = false,
    dark = false,
    axis = new T.Vector3()
  function daylight(evening) {
    hour = Number(evening)
    warm = hour === 1
    dark = hour === 2
    d.weather.midnight.value = dark ? 1 : warm ? 0.13 : 0
    renderer.shadowMap.needsUpdate = true
    scene.environment = cockpit.environment = warm ? tex.warm : tex.day
    scene.environmentIntensity = warm ? 0.46 : 0.53
    cockpit.environmentIntensity = 0.75
    scene.backgroundIntensity = warm ? 1.09 : 1.06
    // Panorama hotspots in qa/solar-angle.mjs. X is east, Z is south.
    // Both the PBR reflection probe and sky disk follow the same heading.
    scene.backgroundRotation.y = warm ? -1.963263 : 0.243983
    cockpit.environmentRotation.y = scene.environmentRotation.y = scene.backgroundRotation.y
    scene.fog.color.setHex(warm ? 0xeacfa6 : 0xd9e9ef)
    hemi.color.setHex(warm ? 0xffebd2 : 0xeaf6ff)
    hemi.intensity = warm ? 0.94 : 1.04
    sun.color.setHex(warm ? 0xffbe7b : 0xfff1d9)
    sun.intensity = warm ? 3.26 : 2.93
    if (dark) axis.set(-112, 99, 69)
    else if (warm) axis.set(-133.085, 54.016, 79.162)
    else axis.set(119.443, 102.163, 46.821)
    d.weather.keyDir.value.copy(axis).normalize()
    weather.set(weather.kind, warm)
    if (dark) {
      scene.environment = cockpit.environment = tex.day
      scene.background = null
      scene.environmentIntensity = 0.074
      cockpit.environmentIntensity = 0.34
      scene.fog.color.setHex(weather.kind === 0 ? 0x213552 : 0x2b3a4b)
      hemi.color.setHex(0x92b8e6)
      hemi.intensity = 0.33
      sun.color.setHex(0xabc7eb)
      sun.intensity = weather.kind === 0 ? 0.28 : 0.15
    }
    beam = sun.intensity
    fill = hemi.intensity
    skyBase.copy(hemi.color)
    cab.traverse((o) => {
      if (o.isDirectionalLight) {
        o.intensity = dark ? 0.38 : warm ? 1.86 : 2.48
        o.color.setHex(dark ? 0xa3c9ff : warm ? 0xffdcab : 0xffefdb)
      }
      if (o.isHemisphereLight) {
        o.intensity = dark ? 0.45 : warm ? 1.57 : 1.95
        o.color.setHex(dark ? 0xb0ceff : 0xffffff)
      }
    })
    for (let m of lamps) {
      m.emissive.setHex(0xffedba)
      m.emissiveIntensity = warm ? 1.3 : 0.05
    }
  }
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    relight()
    daylight(hour)
  })
  daylight(false)
  function setWeather(mode) {
    weather.set(mode, warm)
    daylight(hour)
  }

  const vec = new T.Vector3()
  const lightRight = new T.Vector3(),
    lightUp = new T.Vector3()
  const lastOrientation = new T.Quaternion()
  let shadowAge = 1,
    shadowTurn = 0,
    turnHold = 0
  function positionSun(st) {
    const { flight, alt, x, z, angle } = st
    // Let the open plaza receive soft sky fill. In overcast weather, move
    // light from the hard key to the sky instead of increasing exposure.
    const plaza = gateWeight(x, z) * Math.max(0, Math.min(1, (54 - alt) / 37))
    const cloud = weather.kind === 3 ? 0.68 : weather.kind === 1 ? 0.44 : 0
    const transfer = dark ? 0 : cloud || (warm ? 0.072 : 0.087)
    sun.intensity = beam * (1 - plaza * transfer)
    hemi.intensity = fill + plaza * (dark ? 0.038 : cloud * 0.54 + 0.063)
    hemi.color.copy(skyBase)
    if (warm) hemi.color.lerp(duskFill, 0.72 * plaza)
    const s = Math.sin(angle),
      c = Math.cos(angle)
    // Snap light to a moving local frustum, keeping GPU time constant on the 2 km map.
    const prior = sun.shadow.camera.right
    let radius = 76
    if (flight) {
      // A lower threshold on descent avoids thrashing between shadow sizes.
      radius = 90
      if (alt > (prior >= 148 ? 34 : 40)) radius = 148
      if (alt > (prior === 228 ? 89 : 96)) radius = 228
    }
    if (sun.shadow.camera.right !== radius) {
      const k = sun.shadow.camera
      Object.assign(k, {
        left: -radius,
        right: radius,
        top: radius,
        bottom: -radius,
        far: flight ? 840 : 355,
      })
      k.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate = true
    }
    // Lock the shadow grid to whole texels in light space, including turns.
    const texel = (2 * radius) / sun.shadow.mapSize.x
    lightRight.set(axis.z, 0, -axis.x).normalize()
    lightUp.crossVectors(axis, lightRight).normalize()
    vec.set(x + s * 21, 0, z - c * 21)
    for (const basis of [lightRight, lightUp]) {
      const coord = vec.dot(basis)
      vec.addScaledVector(basis, Math.round(coord / texel) * texel - coord)
    }
    sun.target.position.copy(vec)
    sun.position
      .copy(axis)
      .multiplyScalar(flight ? 2.72 : 1)
      .add(vec)
    sun.updateMatrixWorld()
    sun.target.updateMatrixWorld()
  }
  function scheduleShadows(st, camera, dt, snap, cameraSwitch, quality) {
    const { speed, angle, cam } = st
    // Reuse the previous shadow texture between updates. Keep steering and
    // the main camera at display rate even when shadows use a lower cadence.
    shadowAge += dt
    const moving = Math.abs(speed) > 0.05 || Math.abs(angle - shadowTurn) > 0.006
    const fastTurn = dt > 0 && Math.abs(camera.quaternion.dot(lastOrientation)) < Math.cos(dt * 0.46)
    lastOrientation.copy(camera.quaternion)
    turnHold = snap || cameraSwitch ? 0 : fastTurn ? 0.19 : Math.max(0, turnHold - dt)
    // Moonlight casts faint shadows. Reuse the light-space map while turning
    // without dropping a camera frame or resizing the render targets.
    const shadowInterval = shadowCadence(quality, moving, turnHold, cam)
    renderer.shadowMap.autoUpdate = false
    if (renderer.shadowMap.needsUpdate || snap || cameraSwitch || shadowAge + 0.001 >= shadowInterval) {
      shadowAge = 0
      shadowTurn = angle
      renderer.shadowMap.needsUpdate = true
    }
  }
  return {
    sun,
    weather,
    city,
    daylight,
    setWeather,
    positionSun,
    scheduleShadows,
    get axis() {
      return d.weather.keyDir.value
    },
    invalidate() {
      shadowAge = 1
    },
    get hour() {
      return hour
    },
    get dark() {
      return dark
    },
    get warm() {
      return warm
    },
  }
}

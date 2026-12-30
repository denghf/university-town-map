import { eastCampus } from './sysu/campus.js'
import { $ } from './ui/dom.js'
import * as T from 'three'
import { loadGroundMaps } from './compressedMaps.js'
import { campusTraffic } from './campusTraffic.js'
import { roadSigns } from './roadSigns.js'
import { busStops } from './busStops.js'
import { signalLights } from './signalLights.js'
import { shuttles } from './shuttles.js'
import { makeDriver } from './driver.js'
import { tractionFX } from './tractionFX.js'
import { airScene } from './airScene.js'
import { makeAvatar } from './avatar.js'
import { footCamera } from './footCamera.js'
import { lightingMaps } from './panorama.js'
import { people } from './people.js'
import { finishing } from './finish.js'
import { makeTrail } from './routePaint.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { textureBudget } from './geometry.js'
import { carShadow } from './budget.js'
import { packStatic } from './streams.js'
import { renderProfile } from './renderProfile.js'
import { createCampus } from './world/campus.js'
import { cityLandmarks } from './world/cityLandmarks.js'
import { createTransitStep } from './world/transit.js'
import { createLighting } from './rendering/lighting.js'
import { mountCar, createVehicleView } from './rendering/vehicle.js'
import { createCameraView } from './rendering/camera.js'
import { createCompositor } from './rendering/compositor.js'
import { createWarmup } from './rendering/prewarm.js'
import { createQuality } from './rendering/quality.js'
import carFile from '../assets/car.glb'

function updateExposure(st, dt, weather, hour) {
  const { x, z, alt, walking, room, flight, speed } = st
  const s = Math.sin(st.angle),
    c = Math.cos(st.angle)
  // Sample at the screen, not at the rear axle. A bridge shelters the
  // car but does not instantaneously remove water already on the glass.
  const rainNow = weather.kind === 1
  const damp = rainNow || weather.kind === 2
  const wetAt = room
    ? 0
    : !damp || flight
      ? 1
      : weather.openAir(x + (walking ? 0 : s * 0.9), z - (walking ? 0 : c * 0.9), alt)
  st.exposureToRain = wetAt
  st.hour = hour
  if (!flight && !walking) {
    const wetness = rainNow ? wetAt : 0
    const old = st.windshieldWater ?? wetness
    const fall = wetness > old ? 2.48 + Math.abs(speed) * 0.083 : 1.56
    st.windshieldWater = old + (wetness - old) * (1 - Math.exp(-fall * dt))
    if (st.windshieldWater < 0.004 && wetness === 0) st.windshieldWater = 0
  }
  return rainNow && wetAt > 0.24
}

export async function buildWorld(
  d,
  solid,
  { safe = false, limited = false, flightStart = false, choice = 'auto' } = {}
) {
  const report = (v, m) => {
    const p = $('progress')
    if (!p) return
    p.value = v
    if (m) $('loadingText').textContent = m
  }
  const handheld = matchMedia('(pointer:coarse)').matches
  const compact = handheld || safe || limited
  const profile = renderProfile(choice, compact, safe)
  textureBudget(safe || limited ? 512 : handheld ? 1536 : Infinity)
  const renderer = new T.WebGLRenderer({
    canvas: $('world'),
    powerPreference: compact ? 'default' : 'high-performance',
    antialias: !compact,
    alpha: false,
  })
  renderer.setPixelRatio(1)
  renderer.setSize(innerWidth, innerHeight, false)
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.info.autoReset = false
  const scene = new T.Scene(),
    cockpit = new T.Scene()
  const camera = new T.PerspectiveCamera(56, innerWidth / innerHeight, 0.19, 735)
  const driverCam = new T.PerspectiveCamera(66, innerWidth / innerHeight, 0.02, 12)
  const tex = (d.tex = {})
  const avatarPromise = makeAvatar()
  const carPromise = new GLTFLoader().parseAsync(carFile.buffer, '')
  let n = 0
  const uploads = []
  await loadGroundMaps(renderer, tex, {
    safe,
    compact,
    onMap(info) {
      // One texture per frame on phones. Keep GPU allocations outside the first drive.
      if (compact) renderer.initTexture(tex[info.name])
      uploads.push(info)
      report(4 + ++n, '正在载入校园贴图…')
    },
  })
  report(14, '正在准备天空和环境光…')
  const relight = lightingMaps(renderer, tex, compact, safe)
  const car = (await carPromise).scene
  const model = mountCar(scene, cockpit, car)
  const { rig, cab, lamps } = model
  const lighting = createLighting({ scene, d, cockpit, cab, lamps, renderer, relight, profile })
  const { sun, weather, daylight, setWeather } = lighting
  const campus = await createCampus({ scene, d, solid, report, handheld, renderer, camera, cab, car })
  const updateLandmarks = cityLandmarks(scene, solid)
  const { doors, fleet, lightStreet, reversing, glassMirror } = campus
  const fx =
    !safe && renderer.extensions.has('EXT_color_buffer_float')
      ? finishing(renderer, camera, d.weather.cover, d.weather.soak)
      : null
  // Enqueue the outdoor variants before finishing the moving actors. On
  // browsers with async compilation much of this overlaps construction.
  const parallel = renderer.extensions.has('KHR_parallel_shader_compile')
  if (parallel && fx) {
    fx.queue(scene)
    if (handheld) {
      renderer.compile(cockpit, driverCam)
      renderer.getContext().flush()
    }
  }
  const castCar = carShadow(rig, car)
  const hero = await avatarPromise,
    foot = footCamera(camera, hero, scene, solid)
  hero.root.visible = false
  scene.add(hero.root)
  const transit = shuttles(scene, d, solid),
    signals = signalLights(scene, d)
  const traffic = campusTraffic(scene, d, solid, fleet),
    followBus = transit.hit.pace
  solid.traffic = traffic.hit
  transit.hit.pace = (st, rt, p, dt) => Math.min(followBus(st, rt, p, dt), traffic.pace(st, rt, p, dt))
  solid.transit = transit.hit
  transit.stations = busStops(scene, d, solid, transit.buses)
  const signs = roadSigns(scene, d, solid)
  const pilot = makeDriver(hero, cab)
  const vehicles = createVehicleView({ scene, model, fleet, lightStreet, hero, pilot })
  const pedestrians = await people(scene, d, solid, makeAvatar, camera)
  const stepTransit = createTransitStep(transit, traffic, pedestrians)
  const trail = makeTrail(scene)
  const aerial = airScene(scene, d),
    contact = tractionFX(scene, d)
  campus.indexRanges()
  report(26, '正在布置中大东校园…')
  await new Promise(requestAnimationFrame)
  const east = eastCampus(scene, d)
  if (handheld && parallel && fx) {
    // Include moving actors and traffic created since the first batch. Give
    // the driver work while the CPU packs buffers and builds the map.
    fx.queue(scene)
    renderer.getContext().flush()
  }
  packStatic(scene)
  // Static campus geometry is already in metres. Only the car and the sun
  // move in the static graph. Walkers and parked cars manage their own matrices.
  scene.updateMatrixWorld(true)
  scene.matrixWorldAutoUpdate = false

  const settings = createQuality({
    renderer,
    camera,
    driverCam,
    scene,
    handheld,
    safe,
    compact,
    choice,
    initialProfile: profile,
    lighting,
    campus,
    fx,
    castCar,
  })
  const { size, adjust, quality } = settings
  const view = createCameraView({
    scene,
    d,
    camera,
    solid,
    model,
    vehicles,
    foot,
    contact,
    aerial,
    lighting,
  })
  const compositor = createCompositor({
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
  })
  const prepare = createWarmup({
    renderer,
    camera,
    scene,
    cockpit,
    driverCam,
    model,
    hero,
    pilot,
    d,
    doors,
    parallel,
    handheld,
    safe,
    compact,
    flightStart,
    fx,
    lighting,
    aerial,
    getRoofs: view.getRoofs,
    getCanopy: compositor.getCanopy,
    settings,
    paint,
  })
  // QA controls are compiled out of the production game. Probes attach after
  // boot, so prewarming never depends on test-specific camera positions.
  const inspect = __TEST__
    ? {
        east,
        foot,
        gate: campus.gate,
        data: d,
        model,
        vehicles,
        driverCam,
        cockpit,
        pedestrians,
        contact,
        signals,
        rear: reversing.inspect,
        mirror: glassMirror.inspect,
      }
    : null
  let elapsed = 0,
    lastRoom = null
  // Drawing can occur more than once per simulation step. Only stepTransit
  // advances vehicles, syncs passengers and processes arrival or booking events.
  function paint(st, dt, snap = false, lens = null, pose = st) {
    renderer.toneMappingExposure = 1.08 * (lens ? 2 ** lens.ev : 1)
    const { x, z, speed, steer, cam, walking, vehicle, flight, room } = st
    const wetGlass = updateExposure(st, dt, weather, lighting.hour)
    if (room !== lastRoom) {
      renderer.shadowMap.needsUpdate = true
      lastRoom = room
    }
    const policy = settings.beginFrame(st, lens)
    snap = vehicles.update(pose, dt, snap, lighting.warm)
    const cameraSwitch = view.update(pose, dt, snap, lens, elapsed, policy)
    if (__TEST__) inspect.afterCamera?.(camera, st)
    if (room && walking) {
      campus.gate.clear()
      return compositor.interior(st, dt, snap, policy)
    }

    lighting.positionSun(st)
    const { pressure, qual, portable, refl } = policy
    const economy = policy.economy
    campus.update(st, dt, snap, policy)
    east.update(st, policy)
    updateLandmarks(st, policy, lighting)
    campus.reflect(st, elapsed, snap, cameraSwitch, lens, lighting, policy)
    lighting.scheduleShadows(st, camera, dt, snap, cameraSwitch, policy)

    renderer.info.reset()
    trail(st)
    elapsed += dt
    st.pedestrians = pedestrians.present(x, z, walking, st.warmCrowd, st)
    st.shuttles = transit.buses
    st.commuters = traffic.cars
    transit.present(st, economy || pressure >= 2)
    traffic.present(st, economy || pressure >= 2, camera)
    if (__TEST__) inspect.beforeSignals?.(st)
    signals.update(st, dt, economy || pressure >= 2)
    signs.update(st, dt, economy || pressure >= 2)
    if (cam === 1 && !flight && !walking) {
      cab.userData.drive(speed * 3.6, steer, vehicle, wetGlass, st)
      cab.userData.water = st.windshieldWater
      st.wiperPhase = cab.userData.phase
    }
    reversing.update(st, dt, economy, pressure, qual)
    glassMirror.update(st, dt, economy, pressure, qual, lens)
    if (flight || (aerial.region.visible && camera.position.z < -2745))
      aerial.reflect(
        renderer,
        camera,
        !refl || pressure >= 3 ? 0 : portable || pressure ? 1 : 2,
        snap || cameraSwitch || lens
      )
    compositor.exterior(st, dt, snap, cameraSwitch, lens, policy)
  }

  return {
    ...(__TEST__ ? { inspect } : {}),
    renderer,
    scene,
    camera,
    rig,
    doors,
    hero,
    fleet,
    aerial,
    weather,
    transit,
    traffic,
    stepTransit,
    paint,
    prepare,
    daylight,
    setWeather,
    quality,
    adjust,
    prepareSurvey: () => view.getRoofs().survey(),
    resize: () => size(),
    reduce: () => adjust(1),
    get hour() {
      return lighting.hour
    },
    get tier() {
      return settings.qual
    },
    get targetFPS() {
      return settings.targetFPS
    },
    get ratio() {
      return settings.ratio
    },
    get pressure() {
      return settings.pressure
    },
    get graphics() {
      return {
        uploads,
        targets: fx?.targets,
        gate: campus.gate.stats,
        baked: campus.baked,
        facades: campus.facades.stats,
        trees: campus.nearCanopy.stats,
        shadow: sun.shadow.mapSize.x,
        sky: tex.skyDay.image.width,
      }
    },
  }
}

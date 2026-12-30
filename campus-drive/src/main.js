import { loadExhibition } from './sysu/exhibition.js'
import { GameLoop } from 'kontra'
import { governor } from './core/performance.js'
import { createDrivePose } from './core/drivePose.js'
import { prepareGame, startGame, watchProgress } from './core/startup.js'
import { graphicsOptions, bindGraphics } from './ui/graphicsSettings.js'
import { $, tip, write } from './ui/dom.js'
import { buildWorld } from './world.js'
import { Drive } from './drive.js'
import { Solid } from './navigation.js'
import { exploration } from './explore.js'
import { flightControl } from './flight.js'
import { engine } from './services/engine.js'
import { flushMileage } from './services/progress.js'
import { bindControls } from './town/controls.js'
import data from '../data/map.json'
import sports from '../data/sports.json'
const startup = window.campusStart
async function boot() {
  const loading = watchProgress(),
    options = graphicsOptions(startup),
    mobile = matchMedia('(pointer:coarse)').matches
  data.sports = sports
  const solid = new Solid(),
    game = new Drive(data, solid, tip),
    s = game.s
  await loadExhibition()
  const world = await buildWorld(data, solid, options)
  if (startup.failed) return
  const walk = exploration(game, world, data),
    air = flightControl(game, walk)
  const sound = engine(),
    pose = createDrivePose(s),
    regulate = governor(world)
  $('world').addEventListener('webglcontextlost', sound.dispose, { once: true })
  bindGraphics({ world, s, options, tip })
  const ui = bindControls({ game, world, walk, air, sound, data, mobile })
  const { paused, status, look } = ui
  let last = 0,
    refresh = 0,
    windowStart = 0,
    frame = 0,
    steps = 0
  const runtime = GameLoop({
    context: $('mini').getContext('2d'),
    clearCanvas: false,
    blur: true,
    fps: 120,
    update(step) {
      if (startup.failed || paused() || steps >= 12) return
      steps++
      pose.beforeStep()
      look.tick(step)
      s.weather = world.weather.kind
      if (s.flight) air.tick(step)
      else walk.tick(step)
      world.stepTransit(s, step)
      pose.afterStep()
    },
    render(alpha) {
      if (startup.failed) {
        runtime.stop()
        return
      }
      steps = 0
      const t = performance.now(),
        dt = Math.min(0.09, Math.max(0, (t - last) / 1000))
      last = t
      if (paused()) {
        pose.reset()
        windowStart = t
        frame = 0
        regulate(t, true)
        return
      }
      regulate(t, game.snap)
      world.paint(s, dt, game.snap, null, pose.sample(alpha, game.snap || dt >= 0.09))
      frame++
      if (t - windowStart > 1100) {
        write(
          'fps',
          Math.round((frame * 1000) / (t - windowStart)) +
            ' FPS　' +
            $('world').width +
            ' × ' +
            $('world').height
        )
        windowStart = t
        frame = 0
        flushMileage(s)
      }
      if (t >= refresh || game.snap) {
        status(t)
        sound.play(s.speed, s.gas, s.braking, false, s.walking, world.weather.kind, false, s)
        refresh = t + 50
      }
      game.snap = false
    },
  })
  window.addEventListener('resize', () => {
    world.resize()
    ui.map.resize()
    game.snap = true
  })
  window.addEventListener('pagehide', () => {
    flushMileage(s)
    ui.clear()
  })
  if (startup.mode === 'walk') ui.arriveOnFoot()
  await prepareGame({
    s,
    world,
    startup,
    mobile,
    flightStart: options.flightStart,
    enterFlight: () => air.start(),
    status,
    progress: loading.progress,
  })
  if (__TEST__) window.qa = { s, game, world, walk, solid, air, runtime, ui, data }
  startGame({
    startup,
    loop: {
      start() {
        windowStart = last = performance.now()
        ui.ready()
        runtime.start()
      },
    },
    world,
    loading,
  })
}
boot().catch((e) => startup.fail(/WebGL context|WebGL 2/i.test(e.message) ? 'graphics' : 'scene', e))

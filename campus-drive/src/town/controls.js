import { $, write, tip } from '../ui/dom.js'
import { lookControl } from '../input/lookControl.js'
import { bindCamera } from '../camera/controls.js'
import { load, save } from '../services/storage.js'
import { eastRoom } from '../sysu/geo.js'
import { atlas } from './atlas.js'
import { here, labels, northEntrance } from './points.js'
import { pads, padOccupied, distance } from '../flight/routes.js'

export function bindControls(ctx) {
  const { game, world, walk, air, sound, data, mobile } = ctx
  const { s, keys } = game
  let live = false,
    page = null,
    clean = false,
    mute = load('mute', false)
  const paused = () => !live || !!page || document.hidden
  const look = lookControl($('world'), s, () => !paused(), load, save, tip)
  const view = bindCamera({ game, look, getPage: () => page })
  const map = atlas(ctx, () => panel())
  const axes = (s.driveInput = { gas: 0, brake: 0, steer: 0 })
  const stick = $('stick'),
    thumb = stick.firstElementChild
  let owner = null
  function release() {
    if (owner !== null && stick.hasPointerCapture(owner)) stick.releasePointerCapture(owner)
    owner = null
    axes.gas = axes.brake = axes.steer = s.stick.x = s.stick.y = 0
    s.stick.sprint = false
    thumb.style.transform = ''
  }
  function clear() {
    release()
    keys.clear()
    look.clear()
  }
  function panel(id = null, pin) {
    clear()
    const old = page
    page = null
    if (old) $(old).close()
    if (!id || id === old) {
      game.snap = true
      return
    }
    page = id
    sound.play(0, false, false, true)
    $(id).showModal()
    if (id === 'atlas') map.open(pin)
  }
  for (const id of ['settings', 'atlas']) {
    const dialog = $(id)
    dialog.querySelector('.close').onclick = () => panel()
    dialog.oncancel = (e) => {
      e.preventDefault()
      panel()
    }
    dialog.onclick = (e) => {
      if (e.target !== dialog) return
      const q = dialog.getBoundingClientRect()
      if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) panel()
    }
  }
  function cleanUI() {
    clean = !clean
    $('hud').hidden = clean
    $('touch').hidden = clean || !mobile
    $('restore').hidden = !clean
    if (page) panel()
    clear()
  }
  function interact() {
    clear()
    if (s.flight) return air.interact()
    if (!s.walking) return walk.park()
    const q = walk.prompt()?.q
    if (q) walk.ride(q)
    else if (air.atDock()) air.start()
    else tip('靠近车辆上车，或按 R 回到原车')
  }
  function change(mode) {
    clear()
    if (mode === 'air') {
      if (s.flight) {
        if (s.flight.mode === 'park') air.start()
        return
      }
      const dock = pads.filter((p) => !padOccupied(s, p)).sort((a, b) => distance(a, s) - distance(b, s))[0]
      air.start(dock)
      return
    }
    if (s.flight) air.leave(mode === 'walk' && s.flight.mode === 'park')
    if (mode === 'car' && s.walking) walk.ride(walk.prompt()?.q || walk.lastCar)
    if (mode === 'walk' && !s.walking) walk.park()
  }
  function toggleFlight() {
    if (s.flight) {
      clear()
      air.leave()
    } else change('air')
  }
  function reset() {
    clear()
    map.reset()
  }
  const dayNames = ['上午', '夕照', '夜晚'],
    weatherNames = ['晴天', '降雨', '降雪', '阴天']
  function appearance() {
    write('light', dayNames[world.hour])
    write('weather', weatherNames[world.weather.kind])
    write('sound', mute ? '静音' : '有声')
  }
  function day() {
    world.daylight((world.hour + 1) % 3)
    appearance()
    tip(dayNames[world.hour], 1100)
  }
  function weather() {
    world.setWeather((world.weather.kind + 1) % 4)
    appearance()
    tip(weatherNames[world.weather.kind], 1100)
  }
  function audio() {
    mute = !mute
    save('mute', mute)
    sound.toggle(!mute)
    appearance()
    if (page) sound.play(0, false, false, true)
  }
  sound.toggle(!mute)
  appearance()
  async function full() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      write('full', '不可用')
    }
  }
  if (!document.fullscreenEnabled) $('full').hidden = true
  document.addEventListener('fullscreenchange', () =>
    write('full', document.fullscreenElement ? '退出全屏' : '全屏')
  )
  const chart = () => panel('atlas'),
    settings = () => panel('settings')
  const handlers = {
    day,
    light: day,
    weather,
    sound: audio,
    view,
    cam: view,
    openMap: chart,
    location: chart,
    radar: chart,
    guidance: chart,
    pause: settings,
    help: settings,
    resume: () => panel(),
    full,
    clean: cleanUI,
    restore: cleanUI,
    reset,
    interact,
  }
  for (const [id, fn] of Object.entries(handlers)) $(id).onclick = () => fn()
  for (const id of ['air', 'walk', 'car']) $(id + 'Mode').onclick = () => change(id)
  const codes = {
    KeyM: chart,
    Escape: settings,
    KeyH: settings,
    KeyC: view,
    KeyB: toggleFlight,
    KeyU: audio,
    KeyT: day,
    KeyY: weather,
    KeyR: reset,
    KeyJ: cleanUI,
    Digit1: () => change('car'),
    Digit2: () => change('walk'),
    Digit3: () => change('air'),
  }
  window.addEventListener('keydown', (e) => {
    if (!live || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
    const k = e.code
    if (page) {
      if (
        ((k === 'KeyM' && page === 'atlas' && e.target !== $('find')) ||
          (k === 'KeyH' && page === 'settings')) &&
        !e.repeat
      )
        panel()
      return
    }
    if (k === 'Tab' || k === 'Enter') return
    if (look.down(k)) {
      e.preventDefault()
      return
    }
    const action = codes[k] || (((k === 'KeyE' && !s.flight) || (k === 'KeyX' && s.flight)) && interact)
    if (action) {
      e.preventDefault()
      if (!e.repeat) action()
      return
    }
    if (
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight', 'Space', 'KeyQ', 'KeyE', 'KeyL'].includes(k)
    ) {
      e.preventDefault()
      if (!e.repeat) keys.add(k)
    }
  })
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code)
    look.up(e.code)
  })
  window.addEventListener('blur', () => {
    clear()
    sound.play(0, false, false, true)
    if (live && !page && (s.flight || Math.abs(s.speed) > 0.1)) settings()
  })
  document.addEventListener('visibilitychange', () => {
    if (live && document.hidden && !page) settings()
  })
  function tilt(e) {
    if (e.pointerId !== owner) return
    const q = stick.getBoundingClientRect()
    const x = (e.clientX - q.left - q.width / 2) / (0.36 * q.width),
      y = (e.clientY - q.top - q.height / 2) / (0.36 * q.height)
    const d = Math.hypot(x, y),
      f = Math.max(1, d)
    const axis = (t) => (Math.abs(t) < 0.12 ? 0 : (Math.sign(t) * (Math.abs(t) - 0.12)) / 0.88)
    s.stick.x = axes.steer = axis(x / f)
    s.stick.y = axis(y / f)
    s.stick.sprint = d > 1.28
    axes.brake = Math.max(s.stick.y, 0)
    axes.gas = Math.max(-s.stick.y, 0)
    thumb.style.transform = 'translate(' + (x / f) * 80 + '%,' + (y / f) * 80 + '%)'
  }
  stick.onpointerdown = (e) => {
    if (owner !== null || paused()) return
    owner = e.pointerId
    stick.setPointerCapture(owner)
    tilt(e)
  }
  stick.onpointermove = tilt
  stick.onpointerup =
    stick.onpointercancel =
    stick.onlostpointercapture =
      (e) => {
        if (e.pointerId === owner) release()
      }
  for (const [id, key] of [
    ['up', 'Space'],
    ['down', 'ShiftLeft'],
  ]) {
    const pad = $(id)
    pad.onpointerdown = (e) => {
      if (!paused()) {
        pad.setPointerCapture(e.pointerId)
        keys.add(key)
      }
    }
    pad.onpointercancel = pad.onlostpointercapture = pad.onpointerup = () => keys.delete(key)
  }
  let lastMode = '',
    lastLabel = '',
    lastArea = -400
  function status(t) {
    s.inBuilding = !!(s.walking && eastRoom(s.x, s.z, s.alt))
    if (clean) {
      map.tick(t, true)
      return
    }
    const mode = s.flight ? 'air' : s.walking ? 'walk' : 'car'
    if (mode !== lastMode) {
      for (const id of ['air', 'car', 'walk'])
        $(id + 'Mode').setAttribute('aria-pressed', String(id === mode))
      $('pads').hidden = !!s.walking
      $('down').hidden = !s.flight
      write('up', s.flight ? '上升' : '刹车')
      lastMode = mode
      lastArea = -400
    }
    if (t - lastArea > 215 || game.snap) {
      const [area, street] = here(data, s)
      write('campus', labels[area])
      write('street', street)
      lastArea = t
    }
    const f = s.flight
    const label = f
      ? f.mode === 'park'
        ? '离机'
        : f.mode === 'land'
          ? '取消降落'
          : '降落'
      : walk.prompt()?.text || (air.atDock() ? '登机' : '')
    if (label !== lastLabel || game.snap) {
      const btn = $('interact')
      btn.hidden = !label
      btn.firstElementChild.textContent = f ? 'X' : 'E'
      btn.lastElementChild.textContent = label
      lastLabel = label
    }
    write('speed', String(Math.round(Math.abs(s.speed) * 3.6)))
    write('alt', f ? '高度 ' + Math.round(s.alt) + ' m' : '')
    map.tick(t)
  }
  function arriveOnFoot() {
    walk.park(true)
    map.travel.move(northEntrance)
    $('toast').classList.remove('up')
  }
  return {
    map,
    change,
    panel,
    status,
    paused,
    look,
    clear,
    arriveOnFoot,
    ready() {
      live = true
      if (!mobile) $('touch').hidden = true
      // A guide link can preselect a public destination. It never changes
      // the player's position, control mode, or saved settings.
      const label = new URLSearchParams(location.hash.slice(1)).get('place')
      const pin = label && map.places.find((p) => p.area === 'sysu' && p.name === label)
      if (pin) panel('atlas', pin)
    },
  }
}

import { $ } from '../ui/dom.js'

export function watchProgress() {
  const progress = $('progress'),
    amount = $('loaded')
  const syncLoad = () => {
    if (amount) amount.textContent = progress.value + '%'
  }
  const watcher = new MutationObserver(syncLoad)
  watcher.observe(progress, { attributes: true, attributeFilter: ['value'] })

  return { progress, syncLoad, watcher }
}

export async function prepareGame({ s, world, startup, mobile, flightStart, enterFlight, status, progress }) {
  await world.prepare(s, (n, label) => {
    if (startup.failed) throw Error('Startup interrupted')
    progress.value = n
    if ($('loadingText').textContent !== label) $('loadingText').textContent = label
    return new Promise(requestAnimationFrame)
  })
  // Construct the dial and local map before presenting the first drive.
  // Let the real viewport, post buffers and first shadow pass settle without
  // simulating inputs or advancing the route while the splash is still up.
  status(0)
  if (flightStart) {
    enterFlight()
    world.paint(s, 0, true)
    status(performance.now())
  }
  if (mobile) {
    // Composite the live 2D canvases and the mobile controls beneath the
    // loading screen. These are separate WebKit surfaces from the 3D world.
    $('loading').style.cssText = 'z-index:20;opacity:.99'
    $('hud').hidden = false
    $('touch').hidden = false
    const begin = performance.now()
    let prev = begin,
      steady = 0
    for (let i = 0; i < 12 && performance.now() - begin < 320; i++) {
      const t = await new Promise(requestAnimationFrame)
      steady = t - prev < 23 && performance.now() - t < 17 ? steady + 1 : 0
      prev = t
      if (i >= 6 && steady >= 3) break
      world.paint(s, 0)
    }
  }
  // Let the GPU finish the first visible scene before handing over the controls.
  const gl = world.renderer.getContext()
  if (gl.fenceSync) {
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    gl.flush()
    if (fence) {
      const end = performance.now() + 1350
      while (performance.now() < end && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED)
        await new Promise(requestAnimationFrame)
      gl.deleteSync(fence)
    }
  }
  await new Promise(requestAnimationFrame)
}

export function startGame({ startup, loop, world, loading }) {
  const { progress, syncLoad, watcher } = loading
  if (startup.failed) return
  progress.value = 100
  syncLoad()
  watcher.disconnect()
  $('loading').setAttribute('aria-busy', 'false')
  $('loading').hidden = true
  $('hud').hidden = false
  $('touch').hidden = false
  $('loading').querySelector('picture')?.remove()
  $('vehicleSelect').remove()
  world.resize()
  loop.start()
  setTimeout(() => startup.ready(), 12000)
}

// Runs before the rest of the single-file download. Selecting a vehicle and
// receiving the game bundle are independent; start exactly once after both.
;(() => {
  for (const type of ['contextmenu', 'dragstart', 'gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(
      type,
      (e) => {
        if (e.cancelable && !e.target.closest('input')) e.preventDefault()
      },
      { passive: false }
    )
  }
  // The texture painters only use positive dimensions and a single radius.
  const ctx = window.CanvasRenderingContext2D?.prototype
  if (ctx && !ctx.roundRect)
    ctx.roundRect = function (x, y, w, h, r = 0) {
      r = Math.max(0, Math.min(r, w / 2, h / 2))
      this.moveTo(x + r, y)
      this.arcTo(x + w, y, x + w, y + h, r)
      this.arcTo(x + w, y + h, x, y + h, r)
      this.arcTo(x, y + h, x, y, r)
      this.arcTo(x, y, x + w, y, r)
      this.closePath()
      return this
    }
  const $ = (id) => document.getElementById(id)
  const splash = $('loading'),
    text = $('loadingText'),
    picker = $('vehicleSelect')
  let mode = '',
    launch,
    audio,
    started = false,
    failed = false,
    watchdog
  // The engine bundle can arrive after the gesture. Reserve one silent
  // context here, keeping the initial audio device open off the first drive
  // frame. A blocked constructor falls back to the usual first input.
  function prepareAudio() {
    if (!window.AudioContext) return
    try {
      if (JSON.parse(localStorage.getItem('university-town.1.mute'))) return
    } catch {}
    try {
      audio = new window.AudioContext()
      if (audio.state === 'suspended') audio.resume().catch(() => {})
    } catch {}
  }
  function takeAudio() {
    const context = audio
    audio = null
    return context?.state === 'closed' ? null : context
  }
  const flag = 'university-town.pendingLaunch'
  const mark = (v) => {
    try {
      if (v) sessionStorage.setItem(flag, '1')
      else sessionStorage.removeItem(flag)
    } catch {}
  }
  let safe = false
  try {
    safe = sessionStorage.getItem(flag) === '1'
  } catch {}
  const fail = (kind, error) => {
    if (failed) return
    failed = true
    takeAudio()
      ?.close()
      .catch(() => {})
    clearTimeout(watchdog)
    if (error) console.error(error)
    mark(true)
    splash.hidden = false
    splash.style.cssText = 'z-index:100;opacity:1'
    splash.setAttribute('aria-busy', 'false')
    picker.hidden = true
    $('startProgress').hidden = true
    $('startError').hidden = false
    $('errorMessage').textContent =
      kind === 'graphics'
        ? '图形引擎启动失败。请确认浏览器支持 WebGL 2。'
        : kind === 'lost'
          ? '图形连接已中断。可以用流畅画质重新进入。'
          : kind === 'bundle'
            ? '游戏资源未能完整加载，请检查网络后重试。'
            : '校园场景加载失败，请用流畅画质重试。'
    $('startRetry').textContent = kind === 'bundle' ? '重新加载' : '流畅模式重试'
  }
  // A deliberate refresh or normal navigation is not a process crash.
  window.addEventListener('pagehide', () => {
    if (started && !failed) mark(false)
  })
  $('startRetry').onclick = () => location.reload()
  function run() {
    if (!mode || !launch || started || failed) return
    started = true
    clearTimeout(watchdog)
    mark(true)
    text.textContent = '正在准备校园…'
    // Let the selected state reach the screen before decoding embedded models.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        try {
          launch()
        } catch (e) {
          fail('scene', e)
        }
      })
    )
  }
  function choose(value) {
    if (mode || failed) return
    mode = value
    picker.hidden = true
    $('startProgress').hidden = false
    splash.setAttribute('aria-busy', 'true')
    text.textContent = '正在接收游戏资源…'
    $('startTip').textContent =
      (safe ? '流畅画质 · ' : '') +
      (mode === 'flight'
        ? '从逸仙大道旁起飞，按 X 可在附近停机坪降落。'
        : mode === 'walk'
          ? '从北门牌坊出发，沿中轴草坪向南走到图书馆。'
          : '从逸仙大道出发，打开地图查看教学区和生活区。')
    if (!launch)
      watchdog = setTimeout(() => {
        if (!started) fail('bundle')
      }, 120000)
    prepareAudio()
    run()
  }
  $('walkStart').onclick = () => choose('walk')
  $('carStart').onclick = () => choose('car')
  $('flightStart').onclick = () => choose('flight')
  $('world').addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    fail('lost')
  })
  window.addEventListener(
    'load',
    () => {
      if (!launch) fail('bundle')
    },
    { once: true }
  )
  window.campusStart = {
    attach(fn) {
      launch = fn
      run()
    },
    fail,
    takeAudio,
    get mode() {
      return mode
    },
    get safe() {
      return safe
    },
    get failed() {
      return failed
    },
    ready() {
      if (!failed) mark(false)
    },
  }
})()

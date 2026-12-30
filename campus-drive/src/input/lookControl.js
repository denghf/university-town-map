import { clamp } from '../shared/math.js'

// Camera input has its own key state. Never feed it to the autopilot or pedals.
export function lookControl(canvas, s, enabled, load, save, tip) {
  const arrows = new Set()
  let owner = null,
    last = null,
    idle = 0,
    automatic = load('autoCenter', true)
  const freeWalk = () => s.walking && !s.flight
  function turn(x, y) {
    s.cityView = null
    idle = 0
    if (freeWalk()) {
      // Walk relative to the new view. The character turns only on movement.
      s.angle += x
      s.pitch = clamp(s.pitch + y, -1.12, 1.02)
      return
    }
    const cab = s.cam === 1,
      top = s.cam === 3
    const limit = s.flight ? 1.22 : 1.2
    s.yaw = cab ? clamp(s.yaw + x, -limit, limit) : Math.atan2(Math.sin(s.yaw + x), Math.cos(s.yaw + x))
    if (s.flight) s.pitch = clamp(s.pitch + (top ? -y : y), -0.32, 0.38)
    else s.pitch = top ? clamp(s.pitch - y, -0.46, 0.41) : clamp(s.pitch + y, -0.26, 0.6)
  }
  function tick(dt) {
    if (s.cityView) {
      if (!s.walking && !s.flight && s.cam === 0 && Math.abs(s.speed) < 0.08 && !arrows.size) return
      s.cityView = null
      idle = 2.4
    }
    if (arrows.size) {
      turn(
        (+arrows.has('ArrowRight') - arrows.has('ArrowLeft')) * 1.64 * dt,
        (+arrows.has('ArrowUp') - arrows.has('ArrowDown')) * 0.89 * dt
      )
    } else if (automatic && owner === null && (idle += dt) > 2.4 && s.cam !== 3) {
      const decay = Math.exp(-dt * 4.5)
      for (const k of ['yaw', 'pitch']) s[k] = Math.abs(s[k]) < 0.0001 ? 0 : s[k] * decay
    }
  }
  function down(code) {
    if (!code.startsWith('Arrow')) return false
    if (!arrows.has(code)) {
      arrows.add(code)
      // Even a short tap between simulation frames makes a visible adjustment.
      turn(
        ((code === 'ArrowRight') - (code === 'ArrowLeft')) * 0.032,
        ((code === 'ArrowUp') - (code === 'ArrowDown')) * 0.018
      )
    }
    return true
  }
  function release(e) {
    if (owner !== e.pointerId) return
    idle = 0
    owner = last = null
  }
  function clear() {
    arrows.clear()
    if (owner !== null && canvas.hasPointerCapture(owner)) canvas.releasePointerCapture(owner)
    owner = last = null
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
  canvas.onpointerdown = (e) => {
    if (!enabled() || owner !== null || e.button !== 0 || document.pointerLockElement) return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    owner = e.pointerId
    last = [e.clientX, e.clientY]
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release
  canvas.onpointerleave = () => {
    if (owner === null) last = null
  }
  canvas.onpointermove = (e) => {
    if (!enabled() || document.pointerLockElement) return
    const touch = e.pointerType !== 'mouse'
    if (owner === null ? touch : e.pointerId !== owner) return
    const prev = last
    last = [e.clientX, e.clientY]
    if (!prev || (last[0] === prev[0] && last[1] === prev[1])) return
    const factor = touch ? Math.max(0.006, Math.min(0.009, 3.6 / Math.min(innerWidth, innerHeight))) : 0.0042
    turn((last[0] - prev[0]) * factor, (prev[1] - last[1]) * factor * 0.69)
  }
  const unavailable = () => tip('浏览器未允许锁定鼠标，可直接移动鼠标或用方向键环顾', 2600)
  canvas.ondblclick = (e) => {
    if (
      matchMedia('(pointer:coarse)').matches ||
      e.pointerType === 'touch' ||
      !enabled() ||
      document.pointerLockElement
    )
      return
    if (!canvas.requestPointerLock) return unavailable()
    try {
      canvas.requestPointerLock()?.catch(() => {})
    } catch {
      unavailable()
    }
  }
  document.addEventListener('pointerlockerror', unavailable)
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas && enabled()) turn(e.movementX * 0.0037, -e.movementY * 0.0026)
  })
  document.addEventListener('pointerlockchange', () => {
    last = null
    if (document.pointerLockElement === canvas) tip('鼠标已锁定 · Esc 释放', 1500)
  })
  return {
    down,
    up: (code) => arrows.delete(code),
    tick,
    clear,
    get auto() {
      return automatic
    },
    toggle() {
      automatic = !automatic
      save('autoCenter', automatic)
      idle = 0
    },
  }
}

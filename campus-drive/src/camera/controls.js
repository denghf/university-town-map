import { $ } from '../ui/dom.js'
import { clamp } from '../shared/math.js'
export function bindCamera({ game, look, getPage }) {
  const { s, tip } = game
  function changeCam(mode = (s.cam + 1) % (s.flight ? 5 : 4)) {
    look.clear()
    if (s.walking) {
      s.cam = s.cam === 1 ? 0 : 1
      s.pitch = s.yaw = 0
      game.snap = true
      tip(s.cam ? '第一人称' : '跟随视角', 1000)
      return
    }
    s.cam = mode
    s.yaw = s.pitch = 0
    game.snap = true
    if (s.flight) {
      tip(['机尾跟随', '飞行座舱', '远距跟随', '俯视航拍', '环绕航拍'][s.cam], 1200)
      return
    }
    tip(['车尾跟随', '驾驶室', '高位跟随', '校园鸟瞰　·　滚轮缩放，拖动环顾'][s.cam], 1600)
  }
  $('world').addEventListener(
    'wheel',
    (e) => {
      if (s.cam !== 3 || getPage()) return
      e.preventDefault()
      if (s.flight) {
        s.pitch = clamp(s.pitch + e.deltaY * 0.0013, -0.32, 0.38)
        return
      }
      s.aerial = clamp((s.aerial || 89) * Math.exp(e.deltaY * 0.0018), 70, 220)
    },
    { passive: false }
  )

  return changeCam
}

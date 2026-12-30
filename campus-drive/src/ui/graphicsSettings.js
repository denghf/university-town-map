import { normalizeQuality } from '../renderProfile.js'
import { load, save } from '../services/storage.js'

// Memory is a hint for the default and resource budget. Only recovery from
// a failed launch forces low quality for the entire session.
export function graphicsOptions(startup) {
  const limited = navigator.deviceMemory <= 3
  const safe = startup.safe
  const choice = safe ? 'low' : normalizeQuality(load('quality', limited ? 'low' : 'auto'))
  return { limited, safe, choice, flightStart: startup.mode === 'flight' }
}

export function bindGraphics({ world, s, options, tip }) {
  const quality = document.getElementById('quality')
  const fpsCheck = document.getElementById('fpsCheck')
  quality.value = options.choice
  world.quality(options.choice)
  quality.onchange = () => {
    const tier = normalizeQuality(quality.value)
    save('quality', tier)
    if (options.safe && tier !== 'low') {
      quality.value = 'low'
      tip('当前使用保护模式，已保存画质偏好。正常启动后生效。', 3800)
      return
    }
    world.quality(tier)
    world.paint(s, 0, true)
  }
  fpsCheck.onchange = () => {
    document.getElementById('fps').hidden = !fpsCheck.checked
  }
}

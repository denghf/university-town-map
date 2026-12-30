import album from './campus-prints.webp'
import { mat, canvasTex } from '../geometry.js'
import { face } from './pavilion.js'

let source
export async function loadExhibition() {
  const photo = new Image()
  photo.src = album
  try {
    await photo.decode()
    source = photo
  } catch {
    // A missing optional print should never block first drive.
    source = null
  }
}
const captions = [
  '从北门看向中轴',
  '图书馆天窗',
  '樱园 · 初夏',
  '连廊里的光',
  '下课以后',
  '东田径场',
  '超算之夜',
  '晚归',
]
function prints(kit) {
  if (kit.materials.prints) return kit.materials.prints
  const texture = canvasTex(1200, 1440, (g) => {
    if (source) g.drawImage(source, 0, 0, 1200, 1440)
    else {
      g.fillStyle = '#d8d0b6'
      g.fillRect(0, 0, 1200, 1440)
      g.fillStyle = '#374b56'
      g.textAlign = 'center'
      g.font = 'bold 32px "PingFang SC",sans-serif'
      for (let i = 0; i < 8; i++)
        g.fillText(captions[i], ((i % 2) + 0.5) * 600, (Math.floor(i / 2) + 0.5) * 360)
    }
  })
  const m = mat({
    map: texture,
    emissiveMap: texture,
    emissive: 0xffffff,
    emissiveIntensity: 0.31,
    roughness: 0.51,
  })
  m.name = 'SYSU_prints'
  kit.luminous.push([m, 0.411, 0.288])
  return (kit.materials.prints = m)
}
export function printmaker(g) {
  const art = g.layer('东校园摄影展 · 实机画面', prints(g.kit), 151, false)
  function display(i, x, y, z, width, a, caption = true) {
    const h = width * 0.6
    const f = face(x, z, a, width)
    f.box(g.trim, 0, y, 0, width + 0.338, h + 0.337, 0.101, 0x5c5142)
    f.box(g.lobby, 0, y, 0.064, width + 0.249, h + 0.252, 0.041, 0xf3eee4)
    f.pane(
      art,
      -width * 0.5,
      width * 0.5,
      y - h * 0.5,
      y + h * 0.5,
      0.087,
      0xffffff,
      0.498,
      0.248,
      (i % 2) * 0.5 + 0.001,
      0.751 - Math.floor(i / 2) * 0.25
    )
    if (caption) {
      const y0 = y - 0.5 * h - 0.324
      f.box(g.joinery, 0, y0, -0.022, width * 0.793, 0.277, 0.104, 0x345757)
      g.tag('0' + (i + 1) + '　' + captions[i], ...f.pos(0, y0, 0.032), width * 0.745, 0.248, a, {
        color: '#fff4d9',
      })
    }
  }
  return display
}

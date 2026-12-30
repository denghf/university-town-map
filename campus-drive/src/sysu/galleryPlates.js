import { canvasTex, mat, random } from '../geometry.js'
import { face } from './pavilion.js'

const { PI, sin, cos } = Math
const schemes = [
  ['#142f47', '#357c84', '#85c0ac', '#ffde91', 'EARTH SYSTEMS', '山海之间', '地形  ·  风  ·  水'],
  ['#1c3040', '#46668b', '#79beb4', '#ffab63', 'BUILT ENVIRONMENT', '建造与连接', '结构  ·  城市  ·  交通'],
  ['#182039', '#525084', '#aa9bd3', '#fcd78a', 'DEEP SKY', '仰望夜空', '星体  ·  轨道  ·  光'],
  ['#332948', '#6c539d', '#96d0c2', '#fabe69', 'LIGHT AND COLOUR', '光的旅行', '光谱  ·  透镜  ·  色彩'],
  ['#123543', '#137180', '#67c297', '#f7d275', 'DIGITAL IMAGING', '从点到面', '像素  ·  屏幕  ·  影像'],
]
export const indexOf = (q) => (q.x < 0 ? q.k + 1 : q.k - 2)
function illustration(g, i, c) {
  const rng = random(51176 + i)
  function stroke(points, width, colour) {
    g.beginPath()
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.strokeStyle = colour
    g.lineWidth = width
    g.stroke()
  }
  const dot = (x, y, r, t) => {
    g.fillStyle = t
    g.beginPath()
    g.arc(x, y, r, 0, PI * 2)
    g.fill()
  }
  if (i === 0) {
    for (let j = 0; j < 31; j++) {
      const line = []
      for (let n = 0; n < 190; n++) {
        const x = 415 + 3 * n
        const h = 69 * Math.exp(-((n - 64) ** 2) / 411) + 38 * Math.exp(-((n - 128) ** 2) / 239)
        line.push([
          x,
          111 + sin(n * 0.14 + j * 0.16) * 6 + cos(n * 0.052 - j * 0.01) * 23 - h * (1 - j / 33) + 5 * j,
        ])
      }
      stroke(line, j % 6 ? 1.65 : 3, j % 6 ? c[2] : c[3])
    }
    dot(743, 65, 27, c[3])
  } else if (i === 1) {
    for (let j = 0; j < 20; j++) {
      const x = 416 + 26 * j,
        h = 51 + 103 * rng()
      g.fillStyle = j % 2 ? c[1] : c[2]
      g.fillRect(x, 257 - h, 23, h)
      for (let a = 0; a + 12 < h; a += 10) {
        g.fillStyle = c[0]
        g.fillRect(x + 5, 264 - h + a, 7, 5)
      }
    }
    stroke(
      [
        [386, 204],
        [1050, 204],
      ],
      12,
      c[3]
    )
    for (let x of [572, 789]) {
      stroke(
        [
          [x, 244],
          [x, 59],
        ],
        8,
        '#fffbeb'
      )
      for (let j = -4; j <= 4; j++)
        stroke(
          [
            [x, 61],
            [x + 26 * j, 203],
          ],
          3,
          '#fff9da'
        )
    }
  } else if (i === 2) {
    for (let j = 0; j < 195; j++) dot(411 + rng() * 620, rng() * 240, 0.68 + rng() * 1.6, '#fdf2d8')
    for (let j = 0; j < 5; j++) {
      g.beginPath()
      g.ellipse(734, 116, 89 + j * 67, 21 + j * 15, -0.346, 0, PI * 2)
      g.lineWidth = 1.7
      g.strokeStyle = c[2]
      g.stroke()
      const a = j * 3.18 + 0.613,
        x = (89 + j * 67) * cos(a),
        y = (21 + j * 15) * sin(a)
      dot(734 + x * 0.941 + y * 0.339, 116 + y * 0.941 - x * 0.339, 7 + j * 2, c[(j % 2) + 2])
    }
    dot(734, 116, 33, c[3])
  } else if (i === 3) {
    stroke(
      [
        [477, 181],
        [646, 114],
      ],
      11,
      '#fff1bf'
    )
    for (let j = 0; j < 7; j++)
      stroke(
        [
          [640, 115],
          [750, 107 + j * 4],
          [1032, 34 + j * 31],
        ],
        7,
        ['#f57468', '#ffb359', '#f5d981', '#8abf72', '#62c4bc', '#8496ee', '#b98fc6'][j]
      )
    stroke(
      [
        [602, 203],
        [693, 46],
        [789, 203],
        [602, 203],
      ],
      5,
      '#ebebff'
    )
  } else {
    for (let x = 0; x < 25; x++)
      for (let y = 0; y < 9; y++) {
        const n = (x + 2 * y) % 3
        g.fillStyle = c[n + 1]
        g.globalAlpha = 0.13 + 0.85 * Math.abs(cos((x - 12) * 0.179 + y * 0.336))
        g.fillRect(448 + x * 23, 25 + y * 22, 18, 17)
      }
    g.globalAlpha = 1
  }
}

export function panels(g) {
  const texture = canvasTex(1024, 1200, (b) => {
    for (const [i, c] of schemes.entries()) {
      b.save()
      b.translate(0, 240 * i)
      b.fillStyle = c[0]
      b.fillRect(0, 0, 1024, 240)
      b.beginPath()
      b.rect(0, 0, 1024, 240)
      b.clip()
      for (let j = 0; j <= 30; j++) {
        b.fillStyle = 'rgba(220,250,245,.08)'
        b.fillRect(36 * j, 0, 0.7, 240)
        b.fillRect(0, 36 * j, 1024, 0.7)
      }
      illustration(b, i, c)
      b.font = '600 17px Arial,sans-serif'
      b.fillStyle = c[3]
      b.fillText('0' + (i + 1) + '    /    ' + c[4], 32, 52)
      b.font = 'bold 64px "PingFang SC",sans-serif'
      b.fillStyle = '#fff8de'
      b.fillText(c[5], 31, 137)
      b.font = '500 25px "PingFang SC",sans-serif'
      b.fillStyle = '#daeceb'
      b.fillText(c[6], 35, 194)
      b.restore()
    }
  })
  const m = mat({ map: texture, emissiveMap: texture, emissive: 0xffffff, roughness: 0.67 })
  g.kit.luminous.push([m, 0.53, 0.313])
  m.name = 'SYSU_sciencePanels'
  const surface = g.layer('可视化展廊 · 图解', m, 187, false)
  return (f, y, q) => {
    const i = indexOf(q)
    const { box } = face(f.x, f.z, f.dir + PI)
    const sign = face(f.x, f.z, f.dir + PI)
    box(g.joinery, 0, y + 1.266, 0, q.width - 0.751, 2.489, 0.246, i % 2 ? 0x363b42 : 0x1f474e)
    box(g.trim, 0, y + 1.307, 0.112, 8.78, 2.181, 0.073, 0x202328)
    sign.pane(
      surface,
      -4.314,
      4.314,
      y + 0.303,
      y + 2.31,
      0.151,
      0xffffff,
      0.998,
      0.198,
      0.001,
      0.801 - i * 0.2
    )
    for (const j of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const u = j * (4.609 + k * 0.241)
        box(g.trim, u, y + 1.275, 0.145, 0.136, 2.442, 0.097, (k + 1) % 2 ? 0x917452 : 0xccaa6b)
      }
  }
}

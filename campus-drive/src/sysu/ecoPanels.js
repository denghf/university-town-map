// In-game specimen boards. All diagrams are original, illustrative and
// intentionally do not report measured environmental values.
import { canvasTex, mat } from '../geometry.js'
const sets = [
  ['校园的雨水去哪了', '从屋面到花园', '树冠', '屋檐', '渗透'],
  ['从江心岛看珠江', '从水系到岸线', '河湾', '江心洲', '岸线'],
  ['穿过树林的风', '叶片和树冠的影响', '气流', '林缘', '林下'],
  ['湿地上的植物', '水面上下的生活', '浮叶', '挺水', '沉水'],
  ['潮水的边界', '变动的岸线', '沙滩', '潮间带', '近岸'],
  ['城市与树荫', '从上空看一片绿荫', '道路', '树荫', '绿地'],
]
export const themes = sets.map((s) => s[0])
export function ecoPanels(g) {
  const map = canvasTex(1728, 648, (c) => {
    const w = 576,
      h = 324
    const rect = (ink, ...v) => {
      c.fillStyle = ink
      c.fillRect(...v)
    }
    const type = (v, x, y, px, bold = false, ink = '#214e4d') => {
      c.fillStyle = ink
      c.font = (bold ? '650 ' : '500 ') + px + 'px "PingFang SC",sans-serif'
      c.fillText(v, x, y)
    }
    const dot = (x, y, r, ink) => {
      c.fillStyle = ink
      c.beginPath()
      c.arc(x, y, r, 0, 6.29)
      c.fill()
    }
    const wave = (points, ink, size) => {
      c.strokeStyle = ink
      c.fillStyle = ink
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      if (size) {
        c.lineWidth = size
        c.stroke()
      } else c.fill()
    }
    const house = (x, y) => {
      rect('#e3a87a', x - 29, y - 41, 58, 41)
      wave(
        [
          [x - 37, y - 41],
          [x, y - 68],
          [x + 37, y - 41],
        ],
        '#9c5945'
      )
      rect('#fff6d6', x - 16, y - 29, 16, 13)
      rect('#784234', x + 7, y - 25, 15, 25)
    }
    const tree = (x, y, a) => {
      rect('#976e52', x - 2, y - 38, 5, 39)
      for (let j = 0; j < 4; j++)
        dot(
          x + Math.cos(j * 2) * a * 0.62,
          y - 35 - Math.sin(j * 2) * a * 0.51,
          a * 0.84,
          ['#529c7e', '#308076', '#739d55', '#529669'][j]
        )
    }
    for (const [i, [title, sub, ...tags]] of sets.entries()) {
      c.save()
      c.translate((i % 3) * w, Math.floor(i / 3) * h)
      c.beginPath()
      c.rect(0, 0, w, h)
      c.clip()
      rect('#f6f5e6', 0, 0, w, h)
      rect('#196254', 0, 0, w, 41)
      type('中山大学　环境科学与工程学院', 26, 28, 17, true, '#fffef2')
      type('示意图   0' + (i + 1), 454, 27, 16, false, '#f7e7bc')
      type(title, 24, 99, 34, true)
      type(sub, 25, 137, 20)
      rect('#d17c48', 26, 157, 36, 4)
      tags.forEach((s, j) => {
        const y = 194 + 37 * j
        dot(34, y - 6, 8, ['#316a54', '#3688a0', '#dd9567'][j])
        type(s, 60, y, 18, true)
      })
      c.save()
      c.translate(143, 122)
      c.beginPath()
      c.rect(0, 0, 410, 177)
      c.clip()
      rect('#deeee9', 0, 0, 410, 177)
      dot(358, 34, 18, '#e9bc6f')
      if (!i || i === 2) {
        rect('#a4bc70', 0, 131, 412, 48)
        for (const x of [54, 109, 168, 349]) tree(x, 132, x === 109 ? 36 : 26)
        if (!i) house(250, 132)
        if (i) for (const x of [225, 265, 302]) tree(x, 132, 25)
        for (let j = 0; j < 15; j++) {
          const x = 25.1 * j + 15
          if (!i)
            wave(
              [
                [x, 8],
                [x - 5, 31],
              ],
              '#4f909a',
              3
            )
          if (i === 2 && !(j % 3))
            wave(
              [
                [x, 31],
                [x + 39, 31],
                [x + 31, 23],
              ],
              '#5b8794',
              3
            )
          if (!i && j % 3 === 1)
            wave(
              [
                [x, 127],
                [x, 164],
                [x + 6, 157],
              ],
              '#587878',
              2
            )
        }
      } else if (i === 3) {
        rect('#5ca8a9', 0, 63, 418, 114)
        rect('#a98557', 0, 154, 418, 46)
        for (let j = 0; j < 17; j++) {
          const x = 27 * j + 8,
            y = j < 6 ? 63 : j < 10 ? 23 + (j % 4) * 7 : 92 + (j % 3) * 9
          wave(
            [
              [x, 164],
              [x + 13, 124],
              [x, y],
            ],
            '#326952',
            3
          )
          for (const s of [-1, 1])
            wave(
              [
                [x, y + 5],
                [x + 26 * s, y - 4],
                [x + 19 * s, y + 6],
              ],
              j < 8 ? '#6b9d43' : '#4a854f'
            )
          if (j % 3 === 1) dot(x, y - 5, 7, '#ecb26d')
        }
      } else {
        rect('#86b581', 0, 0, 410, 200)
        const points = Array.from({ length: 52 }, (_, j) => [
          j * 8.4,
          102 + 34 * Math.sin(j * 0.115 + 0.137 * i),
        ])
        if (i === 5) {
          rect('#e7c88d', 41, 0, 50, 178)
          rect('#e7c88d', 0, 82, 410, 32)
          for (let j = 0; j < 75; j++) {
            const x = (j * 97) % 412,
              y = (j * 43) % 178
            if (x < 48 || x > 92) dot(x, y, 12, j % 2 ? '#507e56' : '#639952')
          }
          for (let k = 0; k < 3; k++) rect('#bb7155', 151 + 83 * k, 22, 61, 43)
        } else {
          const h = i === 4 ? 155 : 72
          wave(points, '#ead591', h + 34)
          wave(points, '#88c8cf', h)
          wave(points, '#469fb2', h - 31)
          wave(points, '#307e9c', h - 58)
          if (i === 1)
            wave(
              [
                [106, 140],
                [202, 83],
                [256, 78],
                [316, 74],
                [254, 106],
                [171, 131],
              ],
              '#a1bf68'
            )
        }
      }
      c.restore()
      c.restore()
    }
  })
  const panel = mat({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.415, roughness: 0.52 })
  panel.name = 'SYSU_环境主题图板'
  g.kit.luminous.push([panel, 0.794, 0.415])
  const sheets = g.layer('环境会议与水岸展廊 · 原创图示', panel, 173, false)
  return (f, i, y, z, w, h = (w * 9) / 16) =>
    f.pane(
      sheets,
      -w * 0.5,
      w * 0.5,
      y - h * 0.5,
      y + h * 0.5,
      z,
      0xffffff,
      1 / 3,
      0.5,
      (i % 3) / 3,
      0.5 - 0.5 * Math.floor(i / 3)
    )
}

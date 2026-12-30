import { canvasTex, mat } from '../geometry.js'
import { riverFrame as river, riverVenue } from './riverPlan.js'
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
const { PI, abs, cos, sin } = Math
const walnut = 0x865a3c,
  maple = 0xb98d62,
  bronze = 0x947554,
  ivory = 0xede7d9
const ink = 0x203b4a,
  green = 0x244f47
const panels = [
  ['图的路径', 'GRAPH THEORY', '路口与路口之间', '怎样找到一条最短的路？'],
  ['曲线的表达', 'BEZIER CURVE', '移动其中一个控制点', '曲线会发生怎样的变化？'],
  ['像素与图像', 'PIXELS', '用越来越小的方格', '拼出一幅连续的图像。'],
  ['递归与分形', 'RECURSION', '把同一种规则', '不断应用在更小的分枝上。'],
  ['大小错觉', 'EBBINGHAUS', '周围的圆圈大小不同', '中间两个橙色圆一样大吗？'],
  ['长度错觉', 'MÜLLER-LYER', '只看箭头之间的部分', '这两条线段等长吗？'],
  ['主观轮廓', 'ILLUSORY CONTOURS', '图案之间没有连线', '你能看见一个三角形吗？'],
  ['双稳态知觉', 'NECKER CUBE', '方块的哪一面朝前？', '换一种方式看一看。'],
]
function posters(kit) {
  const tex = canvasTex(1024, 1024, (c) => {
    const line = (p, color, width = 2) => {
      c.strokeStyle = color
      c.lineWidth = width
      c.beginPath()
      for (const a of p) c.lineTo(...a)
      c.stroke()
    }
    const fill = (color, x, y, w, h) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const dot = (x, y, r, t, start = 0, length = 2 * PI) => {
      c.fillStyle = t
      c.beginPath()
      c.moveTo(x, y)
      c.arc(x, y, r, start, start + length)
      c.closePath()
      c.fill()
    }
    const ring = (x, y, r, t) => [x + r * cos(t), y + r * sin(t)]
    const pale = '#e8eedf',
      gold = '#efa05a',
      aqua = '#81c2ad'
    for (let i = 0; i < 8; i++) {
      const [title, sub, text, more] = panels[i],
        psy = i >= 4
      c.save()
      c.translate((i % 2) * 512, Math.floor(i / 2) * 256)
      const dark = psy ? '#3b5366' : '#164840'
      fill('#ede8d9', 0, 0, 512, 256)
      fill(dark, 225, 0, 287, 256)
      fill(psy ? '#bf7755' : '#567c59', 18, 24, 51, 6)
      c.fillStyle = dark
      c.font = 'bold 15px sans-serif'
      c.fillText(sub, 18, 58)
      c.font = 'bold 27px "PingFang SC",sans-serif'
      c.fillText(title, 17, 102)
      c.font = '16px "PingFang SC",sans-serif'
      c.fillText(text, 17, 148, 196)
      c.fillText(more, 17, 172, 196)
      c.font = '600 14px sans-serif'
      c.fillText(psy ? '心理学系   /   视觉与知觉' : '计算机学院   /   计算与图形', 18, 226, 199)
      c.translate(368, 128)
      if (i === 0) {
        const nodes = [
          [-111, -85],
          [-62, -63],
          [60, 9],
          [106, -53],
          [-11, -38],
          [-36, 1],
          [9, 99],
          [33, -83],
          [112, 87],
          [-95, 64],
        ]
        for (const pair of [
          [0, 5, 9, 0, 1, 4, 7, 3, 2, 4, 5, 1],
          [5, 6, 2, 8, 6, 9],
          [3, 8],
          [2, 7, 1],
        ])
          line(
            pair.map((t) => nodes[t]),
            aqua
          )
        line(
          [0, 1, 4, 2, 8].map((t) => nodes[t]),
          gold,
          5
        )
        nodes.forEach(([x, y], j) =>
          dot(x, y, j === 0 || j === 8 ? 10 : 7, [0, 1, 4, 2, 8].includes(j) ? gold : pale)
        )
      } else if (i === 1) {
        const points = [
          [-116, -25],
          [-69, 117],
          [51, -106],
          [110, 64],
        ]
        line(points, aqua, 2)
        c.beginPath()
        c.moveTo(...points[0])
        c.bezierCurveTo(...points.slice(1).flat())
        c.lineWidth = 5
        c.strokeStyle = pale
        c.stroke()
        for (const p of points) dot(...p, 6, gold)
      } else if (i === 2) {
        for (const [left, step] of [
          [-121, 13],
          [1, 5],
        ]) {
          for (let x = 0; x < 115; x += step)
            for (let y = 0; y < 132; y += step) {
              const ink = cos(x * 0.056) + sin(y * 0.041)
              fill(
                ink > 1 ? gold : ink > 0.25 ? pale : ink > -0.31 ? aqua : '#62779c',
                left + x,
                y - 64,
                step - 0.79,
                step - 0.79
              )
            }
        }
      } else if (i === 3) {
        function branch(p, r, t, n) {
          const b = ring(...p, r, t)
          line([p, b], n > 2 ? pale : aqua, 1 + 0.48 * n)
          if (n > 0) for (const s of [-1, 1]) branch(b, r * 0.728, t + s * 0.56, n - 1)
          else dot(...b, 1.997, gold)
        }
        branch([0, 104], 67, -PI / 2, 7)
      } else if (i === 4) {
        for (const s of [-1, 1]) {
          dot(68 * s, 0, 15, gold)
          for (let j = 0; j < 6; j++)
            dot(...ring(68 * s, 0, s < 0 ? 43 : 28, (j * PI) / 3), s < 0 ? 19 : 7.4, pale)
        }
      } else if (i === 5) {
        for (const s of [-1, 1]) {
          const y = s * 45
          line(
            [
              [-79, y],
              [79, y],
            ],
            gold,
            4
          )
          for (const t of [-1, 1])
            line(
              [
                [t * (79 + 28 * s), y - 28],
                [t * 79, y],
                [t * (79 + 28 * s), y + 28],
              ],
              pale,
              4
            )
        }
      } else if (i === 6) {
        for (let j = 0; j < 3; j++) {
          const t = (j * 2 * PI) / 3 - PI / 2
          dot(...ring(0, 14, 85, t), 32, pale, t + (7 * PI) / 6, (5 * PI) / 3)
        }
      } else {
        const square = (x, y) => [
          [x, y],
          [x + 124, y],
          [x + 124, y + 124],
          [x, y + 124],
          [x, y],
        ]
        const a = square(-94, -34),
          b = square(-31, -92)
        for (const p of [a, b]) line(p, pale, 3.9)
        for (let k = 0; k < 4; k++) line([a[k], b[k]], pale, 3.9)
      }
      c.restore()
    }
  })
  const m = mat({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.217,
    roughness: 0.493,
  })
  m.name = 'SYSU_cognition'
  kit.luminous.push([m, 0.396, 0.217])
  return m
}

export function riverGallery(g, kit) {
  const art = g.layer('学院展板 · 图形与知觉', posters(kit), 128, false)
  const { joinery, trim, lobby, lamps } = g
  const block = riverVenue.layout.h
  function panel(f, u, y, id) {
    const w = 2.659
    f.box(joinery, u, y, 0.116, w + 0.127, w * 0.5 + 0.141, 0.121, walnut)
    f.box(lobby, u, y, 0.17, w + 0.06, w * 0.5 + 0.078, 0.099, ivory)
    f.pane(
      art,
      u - w * 0.5,
      u + w * 0.5,
      y - w * 0.25,
      y + w * 0.25,
      0.223,
      0xffffff,
      0.498,
      0.248,
      (id % 2) * 0.5 + 0.001,
      0.751 - Math.floor(id / 2) * 0.25
    )
    f.box(trim, u, y + 0.847, 0.135, w + 0.129, 0.075, 0.227, bronze)
    f.box(lamps, u, y + 0.803, 0.204, w, 0.035, 0.063, 0xffe7b3)
  }
  function wall(g, f, k, n) {
    const { len, x, z } = f,
      y = k * block
    if (len < 3.742) return
    const [u, d] = river.local(x, z)
    const science = z < 26.591 && u < 64.483
    const far = ((z > 41 && x > -3) || (z < 20 && x > 40)) && z > 0
    if (((x > 33.1 && k === 4) || (z > 41 && k === 2)) && far) return
    if ((abs(x + 8) < 1.38 && z > 16.7 && z < 42) || (abs(x - 37) < 1.37 && z < 4.9 && z > -24)) return
    if (d > 2.361 && d < 6.514 && ((u > 49.5 && u < 64) || (u > 106 && u < 121))) {
      const b = u < 64
      const label = b ? '计算机学院南楼' : '心理学系'
      f.box(joinery, 0, y + 1.354, 0.073, len - 0.347, 2.604, 0.135, walnut)
      for (let j = -7; j <= 7; j++)
        f.box(trim, j * 0.357, y + 1.367, 0.152, 0.296, 2.559, 0.063, j % 2 ? maple : 0x966747)
      const frame = face(x, z, f.dir)
      board(
        g,
        frame,
        label,
        y + 1.745,
        0.218,
        4.696,
        0.962,
        b ? 'SCHOOL OF COMPUTER SCIENCE' : 'DEPARTMENT OF PSYCHOLOGY',
        b ? green : ink
      )
      f.box(lamps, 0, y + 2.697, 0.171, 4.784, 0.054, 0.214, 0xffddaa)
      return
    }
    if (len > 5.6 && k === 0 && d < 10 && d > 6.42 && abs(u - 56.77) < 19) {
      board(g, f, u < 56.77 ? '法学院　←' : '→　心理学系', y + 1.985, 0.132, 3.597, 0.582, '筱园二号', green)
    } else if (len >= 9 || n % 4 === 0) {
      const count = Math.max(1, Math.floor(len / 5.57))
      for (let j = 0; j < count; j++) {
        const a = (j - (count - 1) * 0.5) * (len / count)
        if ((j + k) % 3 || count < 2) {
          panel(f, a, y + 1.708, ((n + k + j) % 4) + (science ? 0 : 4))
        } else {
          f.box(joinery, a, y + 1.237, 0.081, 1.666, 2.446, 0.133, walnut)
          f.box(trim, a, y + 1.217, 0.149, 1.495, 2.309, 0.063, maple)
          f.box(trim, a, y + 1.243, 0.188, 0.066, 2.265, 0.042, walnut)
          for (const side of [-1, 1]) {
            f.box(lobby, a + side * 0.357, y + 1.734, 0.192, 0.442, 0.711, 0.052, ink)
            f.box(trim, a + side * 0.113, y + 1.012, 0.222, 0.042, 0.433, 0.109, bronze)
          }
        }
      }
    } else {
      f.box(lobby, 0, y + 0.634, 0.088, len - 0.239, 1.109, 0.149, science ? 0xb8bb9f : 0x9dacad)
      f.box(trim, 0, y + 1.19, 0.129, len - 0.276, 0.062, 0.113, bronze)
    }
  }
  return wall
}

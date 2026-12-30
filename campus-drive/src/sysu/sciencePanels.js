import { canvasTex, mat, random } from '../geometry.js'
const { cos, sin, PI, exp } = Math
const tau = PI * 2
// Original miniature illustrations for the educational panels. The
// curves and fields are drawn for the exhibit and do not use live data.
const rows = [
  ['超算是什么', '01    SUPERCOMPUTING', '把大问题拆成许多小任务', '让大量计算单元协同求解。'],
  ['天气与气候', '02    ATMOSPHERE', '把大气分成一层层网格', '推算风、气压与温度的变化。'],
  ['材料模拟', '03    MATTER', '在计算机中构造原子排列', '观察结构怎样影响材料性质。'],
  ['星系演化', '04    GALAXY', '模拟引力作用下的物质运动', '在屏幕上回望漫长的演化。'],
  ['海洋与波浪', '05    OCEAN', '从局部的风浪到大洋环流', '通过大量时间步推演变化。'],
  ['光的色散', '06    OPTICS', '不同波长的光折射程度不同', '白光穿过棱镜后展开成光谱。'],
  ['光电转换', '07    DETECTOR', '光电探测器将光信号', '转化成可以测量的电信号。'],
  ['光纤通信', '08    FIBRE', '把信息载入光信号', '沿光纤传送到远处。'],
]
function drawPanel(c, n, rand) {
  const [title, sub, line, more] = rows[n]
  const base = c.createLinearGradient(18, 29, 452, 281)
  base.addColorStop(0, n > 4 ? '#f7fbff' : '#f1fcfb')
  base.addColorStop(1, n > 4 ? '#c9dfeb' : '#cbdedd')
  c.fillStyle = base
  c.fillRect(0, 0, 512, 320)
  const path = (points, color, size) => {
    c.strokeStyle = color
    c.lineWidth = size
    c.beginPath()
    for (const p of points) c.lineTo(...p)
    c.stroke()
  }
  const circle = (x, y, r, color) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  const lineOf = (k, at, color, size = 1.5) =>
    path(
      Array.from({ length: k }, (_, j) => at(j / (k - 1))),
      color,
      size
    )
  c.fillStyle = '#113148'
  c.fillRect(241, 0, 271, 320)
  for (let j = 0; j < 112; j++) circle(245 + rand() * 266, rand() * 320, 0.33 + rand() * 0.764, '#658195')
  c.fillStyle = '#238b8b'
  c.fillRect(24, 43, 91, 5)
  c.font = 'bold 13px sans-serif'
  c.fillText(sub, 23, 75)
  c.fillStyle = '#1e4054'
  c.font = 'bold 28px "PingFang SC",sans-serif'
  c.fillText(title, 22, 132, 200)
  c.fillStyle = '#3b6370'
  c.font = '16px "PingFang SC",sans-serif'
  c.fillText(line, 22, 177, 205)
  c.fillText(more, 22, 203, 205)
  c.font = '600 12px "PingFang SC",sans-serif'
  c.fillStyle = '#357577'
  c.fillText(n > 4 ? '电子与信息工程学院' : '国家超级计算广州中心', 22, 275)
  c.save()
  c.translate(376, 159)
  c.beginPath()
  c.rect(-134, -159, 270, 322)
  c.clip()
  const orbit = (x, y, z) => [0.84 * (x - z), 0.314 * (x + z) + y]
  if (n === 0 || n === 2) {
    const k = n === 0 ? 6 : 4,
      size = n === 0 ? 22 : 31
    const pt = (i, j, t) => orbit((i - k * 0.5) * size, (j - k * 0.5) * size, (t - k * 0.5) * size)
    for (let i = 0; i <= k; i++)
      for (let j = 0; j <= k; j++)
        for (let t = 0; t <= k; t++) {
          const p = pt(i, j, t)
          for (const [a, b, h] of [
            [i + 1, j, t],
            [i, j + 1, t],
            [i, j, t + 1],
          ]) {
            if (a <= k && b <= k && h <= k) path([p, pt(a, b, h)], '#356579', n === 0 ? 0.85 : 1.794)
          }
          const main = (i + j + t) % 2
          circle(...p, n === 0 ? 2.32 : main ? 4.867 : 7.532, main ? '#61c9d5' : '#e6c47e')
          if (n === 2) circle(p[0] - 1.74, p[1] - 1.348, 1.719, '#ecf6ee')
        }
  } else if (n === 3 || n === 1) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 1743; i++) {
        const b = rand(),
          r = b * 139
        const a = b * 4.744 + (j * tau) / 3 + 0.246 * rand() - 0.123
        const offset = (n === 1 ? 6 : 2.791) + 6.602 * exp(-b * 3.529)
        const x = (r + (rand() - 0.5) * offset * 3.816) * cos(a)
        const y = r * sin(a) + (rand() - 0.5) * offset * 3.623
        const t = n === 1 ? 0.944 : 0.649
        circle(
          x * 0.885 - y * 0.42 * t,
          x * 0.42 + y * 0.885 * t,
          rand() * 1.708,
          rand() < b - 0.107 ? '#42a4b2af' : rand() > 0.53 ? '#ffdc9177' : '#fafed896'
        )
      }
    if (n === 1)
      for (let j = -4; j <= 4; j++) {
        lineOf(39, (t) => [j * 29 + 17 * sin(t * tau), t * 320 - 159], '#68a0bc73', 0.961)
        lineOf(39, (t) => [t * 276 - 138, j * 34 + 18 * sin(t * PI)], '#68a0bc73', 0.961)
      }
  } else if (n === 4 || n === 7) {
    for (let j = 0; j < 54; j++)
      lineOf(
        103,
        (t) => {
          const x = 282 * (t - 0.5)
          const y =
            n === 4
              ? j * 3.51 - 94 + 21 * cos(t * 12.279 + j * 0.132) + 27 * sin(t * 6.283 - j * 0.107)
              : 49 * cos(t * tau) + 27 * sin(j * 0.26 + t * 2) + 0.695 * j - 19.197
          return [x, y]
        },
        j % 9 ? '#50b8ce' : '#e4bd75',
        j % 9 ? 1.118 : 1.744
      )
  } else if (n === 5) {
    path(
      [
        [-21, -74],
        [-88, 73],
        [49, 73],
        [-21, -74],
      ],
      '#758b9f',
      2
    )
    path(
      [
        [-146, 11],
        [-55, -3],
      ],
      '#fff7ed',
      5.117
    )
    for (let i = 0; i < 66; i++)
      path(
        [
          [-55, -3],
          [7, 10 + 0.193 * i],
          [150, -11 + 1.656 * i],
        ],
        'hsl(' + i * 4.31 + ' 77% 61%)',
        1.569
      )
  } else {
    for (let j = -3; j <= 3; j++) {
      lineOf(66, (t) => [-141 + t * 118, 30 * j + 10 * cos(t * PI * 4 + j)], '#f5b762', 2.74)
      circle(-17, 30 * j, 4.374, '#d1f2ec')
    }
    c.fillStyle = '#248c97'
    c.fillRect(-12, -116, 11, 232)
    c.fillStyle = '#6bcac3'
    c.fillRect(0, -116, 15, 232)
    lineOf(132, (t) => [15 + t * 121, 55 * (cos(t * PI * 7) > 0 ? 1 : -1)], '#93d8df', 3)
  }
  c.restore()
}
export function sciencePanels(kit) {
  const rng = random(14369)
  const tex = canvasTex(1024, 1280, (c) => {
    for (let i = 0; i < 8; i++) {
      c.save()
      c.translate((i % 2) * 512, Math.floor(i / 2) * 320)
      drawPanel(c, i, rng)
      c.restore()
    }
  })
  const m = mat({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.274,
    roughness: 0.459,
  })
  m.name = 'SYSU_educational_panels'
  kit.luminous.push([m, 0.466, 0.259])
  return m
}

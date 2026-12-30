import { canvasTex, mat } from '../geometry.js'
// Original illustrative projection slides. These are explicitly examples
// for the walking scene, separate from the official campus directory.
const pages = [
  ['信息管理学院', '一份文献的旅程', '从整理到检索', '采集', '著录', '检索'],
  ['信息管理学院', '信息如何被找到', '主题词与知识关联', '主题', '文献', '作者'],
  ['信息管理学院', '数字档案与校园记忆', '记录、管理与长期保存', '照片', '图纸', '口述'],
  ['政治与公共事务管理学院', '校园里的公共空间', '从步行观察出发', '通达', '休憩', '共享'],
  ['政治与公共事务管理学院', '谁在使用公共空间', '观察不同人群的日常路线', '学生', '教师', '访客'],
  ['政治与公共事务管理学院', '一次小型步行调查', '从发现问题到共同讨论', '观察', '访谈', '讨论'],
]
export function projection(g) {
  const map = canvasTex(1920, 720, (c) => {
    const w = 640,
      h = 360
    const rect = (color, ...v) => {
      c.fillStyle = color
      c.fillRect(...v)
    }
    const text = (name, x, y, pt, color, bold = false) => {
      c.font = (bold ? '700 ' : '500 ') + pt + 'px "PingFang SC",sans-serif'
      c.fillStyle = color
      c.fillText(name, x, y)
    }
    const path = (ink, d, p, fill = false) => {
      c.strokeStyle = ink
      c.fillStyle = ink
      c.lineWidth = d
      c.beginPath()
      for (const [x, y] of p) c.lineTo(x, y)
      if (fill) c.fill()
      else c.stroke()
    }
    const circle = (x, y, r, col) => {
      c.fillStyle = col
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }
    pages.forEach(([dept, title, lead, ...labels], i) => {
      const info = i < 3,
        color = info ? '#174578' : '#145745',
        pale = info ? '#b7d7ee' : '#abd5c6'
      c.save()
      c.translate((i % 3) * w, Math.floor(i / 3) * h)
      c.beginPath()
      c.rect(0, 0, w, h)
      c.clip()
      rect('#f4f6f3', 0, 0, w, h)
      rect(color, 0, 0, w, 6)
      text('中山大学', 36, 46, 21, color, true)
      rect('#adb9b5', 139, 27, 1, 21)
      text(dept, 156, 45, 16, color)
      text('课堂示例', 539, 45, 15, '#657b78')
      rect('#d5ded9', 36, 65, 566, 1)
      text(title, 34, 129, 37, color, true)
      text(lead, 37, 169, 20, '#496376')
      rect('#d39a3a', 38, 195, 32, 4)
      const positions = [
        [434, 123],
        [546, 163],
        [456, 242],
      ]
      if (info) {
        path('#729dc1', 4, [...positions, positions[0]])
        for (let j = 0; j < 26; j++) {
          const [x, y] = positions[j % 3],
            a = j * 2.4
          const p = [x + Math.sin(a) * 52, y + Math.cos(a) * 46]
          path(pale, 1.5, [[x, y], p])
          circle(...p, 4, pale)
        }
        for (const [x, y] of positions) {
          circle(x, y, 23, color)
          circle(x - 3, y - 2, 7, '#d1eef8')
        }
      } else {
        const blocks = [
          [414, 96, 32, 67],
          [470, 90, 87, 21],
          [470, 131, 44, 44],
          [538, 132, 57, 21],
          [550, 165, 48, 27],
          [405, 190, 63, 54],
          [490, 192, 17, 69],
          [539, 209, 28, 41],
          [581, 219, 18, 44],
        ]
        for (const block of blocks) rect(pale, ...block)
        path('#25645a', 6, [
          [391, 177],
          [457, 177],
          [457, 119],
          [527, 119],
          [527, 205],
          [584, 205],
        ])
        for (const [x, y] of [
          [391, 177],
          [457, 119],
          [527, 205],
          [584, 205],
        ]) {
          circle(x, y, 8, '#f8f4e9')
          circle(x, y, 5, '#dd8732')
        }
      }
      labels.forEach((s, j) => {
        rect(j === i % 3 ? color : pale, 37 + j * 104, 238, 88, 38)
        text(s, 60 + j * 104, 264, 19, j === i % 3 ? 'white' : color, true)
      })
      rect(color, 0, 310, w, 50)
      text(info ? 'SCHOOL OF INFORMATION MANAGEMENT' : 'SCHOOL OF GOVERNMENT', 36, 341, 15, 'white', true)
      text('0' + ((i % 3) + 1), 564, 341, 16, 'white', true)
      c.restore()
    })
  })
  const material = mat({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.395,
    roughness: 0.682,
  })
  material.name = 'SYSU_樱园课堂投影'
  g.kit.luminous.push([material, 0.846, 0.395])
  const project = g.layer('讲学厅 · 课堂示意图', material, 176, false)
  return (f, i, y, z, w, h) =>
    f.pane(
      project,
      -w * 0.5,
      w * 0.5,
      y - 0.5 * h,
      y + 0.5 * h,
      z,
      0xffffff,
      1 / 3,
      0.5,
      (i % 3) / 3,
      0.5 - 0.5 * Math.floor(i / 3)
    )
}

import { canvasTex, mat, random } from '../geometry.js'
import { rack } from '../furniture.js'
import { survey } from './geo.js'
import { Stone } from './kit.js'
const { cos, sin, PI } = Math
const dark = 0x194e43,
  trim = 0xb79758
function fixture(x, z, a) {
  const at = (u, h, v) => [x + u * cos(a) + v * sin(a), h, z - u * sin(a) + v * cos(a)]
  const box = (b, u, h, v, w, H, d, tone) => b.box(...at(u, h, v), w, H, d, tone, a)
  function panel(b, u, h, v, w, H, side = 1, off = 0, width = 1) {
    const p = (s, t) => at(u + side * s * w * 0.5, h + t * H * 0.5, v * side)
    b.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), 0xffffff, width, 1, off, 0)
  }
  return { at, box, panel }
}
// A single shared north-up plan, authored from the same vector survey as the
// playable map. Each copy gets its own position marker at the real board site.
const project = (x, z) => [537 + (x + 630) * 0.602, 687 + (z + 3460) * 0.602]
function guideTexture() {
  const labels = [
    ['北门牌坊', -490, -4155],
    ['国家超算中心', -256, -4098],
    ['行政会议中心', -587, -3908],
    ['公共教学楼', -377, -3891],
    ['东校园图书馆', -490, -3684],
    ['体育馆', -490, -3504],
    ['综合训练馆', -667, -3518],
    ['东田径场', -300, -3542],
    ['西田径场', -797, -3361],
    ['校医院', -692, -3201],
    ['学生活动中心', -761, -3161],
    ['明德园', -609, -3105],
    ['格致园', -838, -2988],
    ['至善园', -470, -2862],
    ['慎思园', -650, -2800],
    ['人行天桥', -596, -3352],
  ]
  return canvasTex(2048, 1280, (g) => {
    const fill = (c, x, y, w, h) => {
      g.fillStyle = c
      g.fillRect(x, y, w, h)
    }
    function text(t, x, y, n, c, weight = 500, align = 'left') {
      g.fillStyle = c
      g.textAlign = align
      g.textBaseline = 'middle'
      g.font = weight + ' ' + n + 'px "PingFang SC","Microsoft YaHei",sans-serif'
      g.fillText(t, x, y)
    }
    const emerald = '#154c40',
      chalk = '#f9f5e8',
      gold = '#e1bb7e'
    fill(chalk, 0, 0, 2048, 1280)
    fill(emerald, 0, 0, 2048, 151)
    fill(gold, 0, 150, 2048, 8)
    text('中山大学　广州校区东校园', 59, 78, 65, chalk, 650)
    text('SUN YAT-SEN UNIVERSITY     /     EAST CAMPUS', 1978, 82, 35, chalk, 600, 'right')
    fill('#edf1e6', 46, 196, 981, 1009)
    g.save()
    g.beginPath()
    g.rect(46, 196, 981, 1009)
    g.clip()
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const ring = (p) =>
      p.forEach(([x, z], j) => {
        const [u, v] = project(x, z)
        if (j) g.lineTo(u, v)
        else g.moveTo(u, v)
      })
    function polygons(list, f) {
      g.fillStyle = f
      for (const q of list) {
        g.beginPath()
        ring(q.p)
        g.closePath()
        for (const h of q.holes || []) {
          ring(h)
          g.closePath()
        }
        g.fill('evenodd')
      }
    }
    polygons(survey.outline, '#b8d3a5')
    polygons(survey.pavement, '#e1e0c7')
    polygons(survey.water, '#7ebfcf')
    polygons(survey.asphalt, '#fffefa')
    polygons(survey.courts, '#75af94')
    polygons(survey.tracks, '#609374')
    polygons(
      survey.buildings.filter((q) => q.kind !== 'link'),
      '#bc8561'
    )
    const badge = (x, z, t, r) => {
      g.fillStyle = emerald
      g.strokeStyle = chalk
      g.lineWidth = 2
      g.beginPath()
      g.arc(x, z, r, 0, PI * 2)
      g.fill()
      g.stroke()
      text(t, x, z + 1, r * 1.14, '#fffef0', 650, 'center')
    }
    labels.forEach(([, x, z], i) => badge(...project(x, z), i + 1, 19))
    g.restore()
    text('北', 123, 271, 37, emerald, 750, 'center')
    g.fillStyle = emerald
    g.beginPath()
    for (const [u, v] of [
      [123, 295],
      [150, 362],
      [123, 350],
      [96, 362],
    ])
      g.lineTo(u, v)
    g.fill()
    fill(emerald, 113, 1126, 120, 6)
    fill(emerald, 113, 1112, 6, 14)
    fill(emerald, 227, 1112, 6, 14)
    text('200 m', 173, 1161, 28, emerald, 550, 'center')
    fill('#e8e3d2', 1081, 203, 900, 141)
    g.fillStyle = '#b94022'
    g.beginPath()
    g.arc(1134, 272, 16, 0, 2 * PI)
    g.fill()
    text('您在这里', 1173, 273, 45, '#983020', 650)
    text('校园索引', 1096, 424, 50, emerald, 700)
    text('CAMPUS DIRECTORY', 1360, 429, 29, '#56726b', 500)
    labels.forEach(([t], j) => {
      const x = j < 8 ? 1098 : 1557,
        y = 525 + (j % 8) * 84
      g.fillStyle = emerald
      g.beginPath()
      g.arc(x + 28, y, 25, 0, 2 * PI)
      g.fill()
      text(j + 1, x + 28, y, 30, chalk, 680, 'center')
      text(t, x + 85, y, 43, '#263e35', 600)
    })
    fill('#c5ba93', 1087, 1170, 897, 3)
    text('校园漫游示意图　 ·　 地图数据 © OpenStreetMap 贡献者', 1092, 1221, 28, '#54675e', 490)
  })
}
function directory(kit) {
  const face = new Stone()
  for (const [x, z, a, name] of survey.boards) {
    const m = kit.cell('校园导览 · 支架', 'masonry', x, z, 287, 228)
    const glow = kit.cell('校园导览 · 读图灯', 'lamp', x, z, 102, 185, false)
    const { box, at, panel } = fixture(x, z, a)
    const W = 3.072,
      H = 1.92,
      y = 1.643
    for (const side of [-1, 1]) {
      box(m, 1.471 * side, 0.092, 0, 0.312, 0.174, 0.487, 0x898479)
      box(m, 1.47 * side, 1.277, 0, 0.118, 2.354, 0.171, dark)
      box(m, 1.47 * side, 0.45, 0, 0.147, 0.41, 0.205, 0x6b7c6d)
      panel(face, 0, y, 0.117, W, H, side)
      box(glow, 0, 2.664, 0.239 * side, 2.89, 0.032, 0.079, 0xffe6b4)
      const u = (side * (1697 - 1024) * W) / 2048
      kit.text(
        name,
        ...at(u, y + ((640 - 272) * H) / 1280, 0.119 * side),
        0.793,
        0.141,
        a + (side === 1 ? 0 : PI),
        { color: '#253f36' }
      )
      const [r, t] = project(x, z)
      const X = (side * (r - 1024) * W) / 2048,
        Y = y + ((640 - t) * H) / 1280
      for (const [radius, tone, deep] of [
        [0.042, 0xffffee, 0.1196],
        [0.032, 0xc54220, 0.1217],
      ]) {
        const pt = (i) =>
          at(X + side * radius * cos((i * PI) / 8), Y + radius * sin((i * PI) / 8), side * deep)
        const o = at(X, Y, side * deep)
        for (let j = 0; j < 16; j++) m.tri(o, pt(j), pt(j + 1), tone)
      }
    }
    box(m, 0, 1.648, 0, 3.179, 2.019, 0.229, dark)
    box(m, 0, 2.711, 0, 3.31, 0.098, 0.618, dark)
    box(m, 0, 2.772, 0, 3.27, 0.035, 0.591, trim)
    box(m, 0, 0.646, 0, 3.221, 0.065, 0.242, trim)
  }
  const ink = mat({
    map: guideTexture(),
    emissive: 0xffffff,
    emissiveIntensity: 0.097,
    roughness: 0.67,
    polygonOffset: true,
    polygonOffsetFactor: -0.74,
    polygonOffsetUnits: -3,
  })
  ink.emissiveMap = ink.map
  ink.name = 'SYSU_directory'
  kit.luminous.push([ink, 0.58, 0.068])
  kit.finish(face, '校园导览 · 东校园示意图', ink, 102, false)
}

function racks(kit) {
  const rnd = random(8702)
  for (const [x, z, a, shelter] of survey.racks) {
    const b = kit.cell('自行车架 · 单车', 'paint', x, z, 97, 98)
    rack(b, x, z, a, rnd, true)
    if (!shelter) continue
    const { box, at } = fixture(x, z, a)
    const canopy = kit.cell('自行车棚 · 弧形顶', 'paint', x, z, 395, 192)
    const struts = kit.cell('自行车棚 · 钢架', 'metal', x, z, 203, 142)
    const leds = kit.cell('自行车棚 · 灯带', 'lamp', x, z, 176, 168, false)
    for (const sign of [-1, 1]) {
      const u = sign * 2.785
      box(struts, u, 0.121, 0.24, 0.246, 0.243, 0.346, 0xa8aa9e)
      box(struts, u, 1.413, 0.241, 0.097, 2.488, 0.115, dark)
      for (const t of [-1, 1]) struts.beam(at(u, 2.02, 0.241), at(u, 2.436, t * 1.146), 0.049, 0x47645e, 6)
      box(struts, 0, 2.391, 1.243 * sign, 5.873, 0.15, 0.082, dark)
      box(struts, 0, 2.344, 1.283 * sign, 5.829, 0.042, 0.032, trim)
    }
    const y = (v) => 2.704 - 0.172 * v * v
    for (let j = 0; j < 10; j++) {
      const l = (j - 5) * 0.255,
        r = l + 0.255
      canopy.quad(
        at(-2.924, y(l), l),
        at(-2.924, y(r), r),
        at(2.924, y(r), r),
        at(2.924, y(l), l),
        j % 2 === 0 ? 0x95b6ae : 0xb9cfbe
      )
      for (const t of [-2, -1, 0, 1, 2]) {
        const u = t * 1.392
        struts.beam(at(u, y(l) - 0.016, l), at(u, y(r) - 0.016, r), 0.041, dark, 5)
      }
    }
    box(struts, 0, 2.666, 0, 5.741, 0.094, 0.141, dark)
    box(leds, 0, 2.611, 0, 5.083, 0.024, 0.082, 0xfff1d1)
    for (const side of [-1, 1])
      kit.text('非机动车停放区', ...at(0, 2.393, side * 1.286), 1.286, 0.132, a + (side === 1 ? 0 : PI))
  }
}
function bins(kit) {
  const stickers = new Stone()
  for (const [x, z, a] of survey.bins) {
    const { box, panel } = fixture(x, z, a)
    const b = kit.cell('分类垃圾箱', 'masonry', x, z, 109, 122)
    box(b, 0, 0.084, 0, 1.147, 0.118, 0.537, 0x434945)
    box(b, 0, 1.061, 0, 1.212, 0.08, 0.603, 0x3f5149)
    box(b, 0, 1.108, 0, 1.175, 0.021, 0.579, 0x728076)
    for (const s of [-1, 1]) {
      const u = 0.288 * s
      box(b, s * 0.562, 0.677, 0, 0.058, 0.714, 0.301, 0x394841)
      box(b, u, 0.466, 0, 0.555, 0.687, 0.503, s === 1 ? 0x666b68 : 0x386883)
      box(b, u, 0.821, 0, 0.566, 0.07, 0.529, 0x8b918c)
      box(b, u, 0.855, 0, 0.429, 0.012, 0.322, 0x232f29)
      for (const side of [-1, 1]) panel(stickers, u, 0.547, 0.254, 0.447, 0.175, side, s === 1 ? 0.5 : 0, 0.5)
    }
  }
  const tex = canvasTex(512, 100, (g) => {
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.font = '630 46px "PingFang SC",sans-serif'
    for (let i = 0; i < 2; i++) {
      g.fillStyle = i ? '#626a64' : '#326886'
      g.fillRect(i * 256, 0, 256, 100)
      g.fillStyle = '#f7f8ed'
      g.fillText(i ? '其他垃圾' : '可回收物', i * 256 + 128, 49)
    }
  })
  const label = mat({ map: tex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 })
  label.name = 'SYSU_sorting'
  kit.finish(stickers, '分类垃圾箱 · 分类标记', label, 65, false)
}
export function streetProps(kit) {
  directory(kit)
  racks(kit)
  bins(kit)
}

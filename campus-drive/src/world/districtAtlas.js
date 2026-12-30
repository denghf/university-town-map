// One atlas for both sides of the campus. Type, bleachers and silhouettes
// behind the glass are drawn locally. No photos or external fonts are loaded.
import { canvasTex } from '../geometry.js'

const steel = '#244958'
const tea = '#285746'
const copper = '#843e2b'
const milk = '#fff7e3'
const labels = {
  class: ['2F', '201 课室', 'CLASSROOM 201', steel],
  lab: ['02', '实验楼', 'LABORATORY', '#485660'],
  engineering: ['01', '工学馆', 'ENGINEERING', copper],
  six: ['06', '教学楼', 'TEACHING', '#475946'],
  towerA: ['A', '创新科技楼', 'INNOVATION', '#225465'],
  towerB: ['B', '创新科技楼', 'INNOVATION', '#225465'],
  dorm: ['3F', '303 宿舍', 'ROOM 303', tea],
  east: ['E', '东区宿舍', 'RESIDENCE', tea],
  west: ['W', '西区宿舍', 'RESIDENCE', '#36526d'],
  rice: ['1F', '05 煲仔饭', 'CLAY POT RICE', copper],
  dine: ['04', '西四食堂', 'WEST CANTEEN', copper],
  gate: ['东门', '广东工业大学', 'EAST GATE    /    GDUT', steel],
  centre: [null, '文化活动中心', 'CULTURAL CENTRE', '#314e61'],
  track: [null, '中心田径场', 'ATHLETICS', '#134e58'],
  gym: [null, '体育馆', 'GYMNASIUM', '#274966'],
  cricket: [null, '板球场', 'CRICKET', '#523f35'],
}

const regions = {}
const width = 1536
const height = 1024
function slot(name, x, y, w, h) {
  // Leave gutters for downsampled mips, especially on mobile.
  regions[name] = [(w - 6) / width, (h - 6) / height, (x + 3) / width, 1 - (y + h - 3) / height]
}

function paint(g) {
  function box(x, y, w, h, color) {
    g.fillStyle = color
    g.fillRect(x, y, w, h)
  }
  function fade(x, y, w, h, top, bottom) {
    const c = g.createLinearGradient(0, y, 0, y + h)
    c.addColorStop(0, top)
    c.addColorStop(1, bottom)
    box(x, y, w, h, c)
  }
  function text(t, x, y, size, w, color = milk, weight = 650) {
    g.fillStyle = color
    g.font = weight + ' ' + size + 'px "PingFang SC", "Microsoft YaHei", sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(t, x, y, w)
  }
  box(0, 0, width, height, '#20353b')
  Object.entries(labels).forEach(([name, [id, title, subtitle, color]], i) => {
    const x = (i % 4) * 384,
      y = Math.floor(i / 4) * 128
    slot(name, x, y, 384, 128)
    g.save()
    g.translate(x, y)
    box(0, 0, 384, 128, color)
    box(0, 0, 114, 128, '#e4c689')
    box(110, 0, 4, 128, '#b6985b')
    if (id) text(id, 56, 68, id.length === 1 ? 69 : 57, 95, color, 760)
    else {
      g.save()
      g.translate(56, 64)
      g.strokeStyle = color
      g.lineWidth = 5
      g.lineJoin = 'round'
      g.lineCap = 'round'
      g.beginPath()
      if (name === 'gym') {
        g.arc(0, 0, 33, 0, Math.PI * 2)
        g.moveTo(0, -33)
        g.lineTo(0, 33)
        g.moveTo(-33, 0)
        g.lineTo(33, 0)
        for (const u of [-1, 1]) {
          g.moveTo(u * 25, -22)
          g.quadraticCurveTo(u * 4, 0, u * 25, 22)
        }
      } else if (name === 'track') {
        g.rotate(-0.53)
        for (const r of [10, 20]) {
          g.moveTo(14, -r)
          g.arc(14, 0, r, -Math.PI / 2, Math.PI / 2)
          g.lineTo(-14, r)
          g.arc(-14, 0, r, Math.PI / 2, 1.5 * Math.PI)
          g.closePath()
        }
      } else if (name === 'cricket') {
        g.rotate(0.62)
        g.moveTo(0, -34)
        g.lineTo(0, -18)
        g.lineTo(-9, -14)
        g.lineTo(-9, 31)
        g.lineTo(9, 31)
        g.lineTo(9, -14)
        g.lineTo(0, -18)
        g.moveTo(30, -7)
        g.arc(23, -7, 7, 0, 2 * Math.PI)
      } else {
        g.moveTo(-33, -19)
        g.lineTo(0, -32)
        g.lineTo(33, -19)
        g.moveTo(-32, -11)
        g.lineTo(32, -11)
        g.moveTo(-33, 29)
        g.lineTo(33, 29)
        for (const u of [-24, -8, 8, 24]) {
          g.moveTo(u, -4)
          g.lineTo(u, 21)
        }
      }
      g.stroke()
      g.restore()
    }
    text(title, 248, 50, 41, 240)
    text(subtitle, 248, 98, 20, 230, '#c9dbd6', 540)
    g.restore()
  })
  // Back wall, service lights, menu rails and chairs at the north dining bays.
  slot('dining', 0, 512, 768, 384)
  g.save()
  g.translate(0, 512)
  fade(0, 0, 768, 384, '#211a15', '#dfa65c')
  fade(0, 213, 768, 171, '#99704b', '#3c3127')
  for (let i = -2; i <= 10; i++) {
    const x = i * 96
    box(x, 0, 5, 128, '#2e2720')
    box(x + 12, 48, 60, 5, '#fff5d8')
    box(x + 12, 109, 60, 3, '#ffe6bf')
    box(x, 139, 96, 75, '#c49962')
    box(x + 2, 193, 92, 13, '#826045')
    box(x, 208, 96, 5, '#f6db98')
    for (let k = 0; k < 6; k++)
      box(x + 5 + k * 15, 185 - (k % 3) * 3, 9, 10 + (k % 3) * 3, k % 2 ? '#f6dfb8' : '#785137')
  }
  for (let j = 0; j < 4; j++) {
    const x = j * 192
    box(x, 126, 192, 39, j % 2 ? '#336151' : '#923723')
    text(['烧味', '粉面', '小炒', '蒸饭'][j], x + 96, 147, 22, 152)
    box(x, 125, 4, 93, '#2e251c')
  }
  for (let j = 0; j < 3; j++) {
    const y = 242 + j * 49,
      w = 90 + j * 22
    for (let i = -1; i < 8; i++) {
      const x = i * (w + 22) + j * 45
      box(x, y, w, 8, '#d5a26a')
      for (const t of [0.17, 0.81]) {
        box(x + t * w, y + 8, 4, 32, '#382a20')
        box(x + t * w - 9, y - 8, 24, 27, '#5a3626')
        box(x + t * w - 6, y - 6, 18, 17, '#925533')
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = 55 + 192 * i
    box(x, 73, 2, 29, '#222424')
    box(x - 16, 97, 34, 7, '#361f16')
    box(x - 13, 104, 28, 5, '#ffebb6')
  }
  fade(0, 0, 768, 384, '#214457aa', '#102d3c38')
  g.restore()
  // A shaded sports hall passage beyond the mullions.
  slot('arcade', 768, 512, 768, 384)
  g.save()
  g.translate(768, 512)
  fade(0, 0, 768, 258, '#131e29', '#77979c')
  fade(0, 258, 768, 126, '#839a9b', '#21323a')
  for (let i = 0; i < 12; i++) {
    box(i * 64, 117, 7, 146, '#1a3039')
    box(i * 64 + 7, 117, 3, 146, '#63787a')
    box(i * 64 + 10, 123, 50, 112, i % 4 ? '#45616a' : '#243a3f')
    box(i * 64 + 10, 133, 50, 4, '#aba081')
    box(i * 64 + 10, 179, 50, 4, '#223744')
    box(i * 64, 251, 62, 6, '#242d31')
  }
  for (let i = 0; i < 4; i++) {
    const x = i * 192
    box(x + 27, 56, 131, 6, '#f7f2d8')
    box(x + 51, 106, 86, 3, '#e7deb0')
    box(x + 10, 76, 11, 205, '#1a2f39')
    box(x + 11, 76, 3, 205, '#6b8885')
    box(x + 69, 271, 66, 4, '#b4b299')
  }
  fade(0, 0, 768, 384, '#52718d48', '#142a3658')
  g.restore()
  slot('lamp', 0, 896, 128, 128)
  box(0, 896, 128, 128, '#ffffff')
  // Separate padded seats within a row. The aisle gap is actual geometry.
  slot('seats', 128, 896, 1408, 128)
  for (let i = 0; i < 11; i++) {
    const x = 128 + 128 * i
    box(x, 896, 128, 128, '#242a2f')
    fade(x + 4, 900, 120, 124, '#f7fbfe', '#757677')
    fade(x + 10, 910, 108, 83, '#cccdce', '#8a8a88')
    box(x + 12, 1003, 104, 9, '#6b6b6a')
  }
}

export function districtAtlas() {
  const map = canvasTex(width, height, paint)
  return { map, regions }
}

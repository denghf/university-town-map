// Original, stylised streetside landmarks, not surveys of the real gates.
// The permanent footprint is independent of both the camera and the mesh LOD.
import * as T from 'three'
import { Batch, canvasTex, mat } from '../geometry.js'
import { citySites, cityWalls } from '../cityWalls.js'

const cream = 0xf0e8d1,
  granite = 0xb8b4a9,
  frame = 0x344446,
  brass = 0xdeac64
const brick = 0x9a4e3f,
  ivory = 0xffedc8,
  stone = 0xd6d2c7
const shopSets = {
  nanting: ['冰室', '茶餐厅', '手作烘焙'],
  gzmall: ['小书房', '巷口咖啡', '花与木'],
  beigang: ['糖水铺', '煲仔饭', '椰子冰'],
  gogo: ['唱片行', '面包研究所', '慢邮局'],
  suishi: ['陶艺社', '手冲咖啡', '鲜花铺'],
  beiting: ['椰子铺', '茶餐厅', '点心局'],
  north: ['照相馆', '街角食堂', '云吞面'],
  south: ['文具铺', '果茶铺', '面包房'],
}
const shopColors = [0x287263, 0xab4937, 0xc47e38, 0x375f87, 0x814c56, 0x577848]
const classic = (id) => ['gzucm', 'sysu'].includes(id)
const hex = (v) => '#' + new T.Color(v).getHexString()
function makeSigns(place, shops) {
  const { name, tint, short, kind, id } = place
  const market = kind === 'market'
  const h = market ? 512 : 192
  const texture = canvasTex(1024, h, (g) => {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    function plaque(x, y, w, h, color, text, serif = false) {
      const grad = g.createLinearGradient(0, y, 0, y + h)
      grad.addColorStop(0, hex(color))
      grad.addColorStop(1, hex(new T.Color(color).multiplyScalar(0.47)))
      g.fillStyle = grad
      g.fillRect(x, y, w, h)
      g.strokeStyle = '#ffe0a1'
      g.lineWidth = 3
      g.strokeRect(x + 9, y + 9, w - 18, h - 18)
      g.font =
        '700 ' +
        Math.floor(h * 0.68) +
        'px ' +
        (serif ? '"STKaiti","KaiTi",serif' : '"PingFang SC","Microsoft YaHei",sans-serif')
      g.fillStyle = '#fff5da'
      g.shadowColor = '#0f191c'
      g.shadowBlur = 5
      g.shadowOffsetY = 3
      g.save()
      g.translate(x + w / 2, y + h * 0.525)
      const sx = w < 500 ? 0.46 : 1
      g.scale(sx, 1)
      g.fillText(text, 0, 0, (w - 55) / sx)
      g.restore()
      g.shadowOffsetY = g.shadowBlur = 0
    }
    plaque(0, 0, 1024, 192, new T.Color(tint).multiplyScalar(0.58), name, classic(id))
    if (market)
      shops.forEach(({ label, color }, i) => {
        plaque(341 * i, 192, 341, 128, color, label)
        // Small shelves, pendant lights and a reflected band of sky give
        // each shop depth without a permanent interior or another texture.
        g.save()
        g.translate(341 * i, 320)
        const interior = g.createLinearGradient(0, 0, 0, 192)
        interior.addColorStop(0, '#23353e')
        interior.addColorStop(0.35, '#8a714c')
        interior.addColorStop(1, '#202829')
        g.fillStyle = interior
        g.fillRect(0, 0, 341, 192)
        for (let k = 0; k < 3; k++) {
          g.fillStyle = '#3e3430'
          g.fillRect(0, 87 + 21 * k, 341, 5)
          for (let j = 0; j < 31; j++) {
            const h = 6 + (((k + 3) * (j + 2)) % 10)
            g.fillStyle = ['#d6a456', '#af6651', '#caaf82', '#92a996', hex(color)][(k * 2 + j) % 5]
            g.fillRect(5 + j * 11, 87 + 21 * k - h, 7, h)
          }
        }
        for (let j = 0; j < 5; j++) {
          g.fillStyle = '#31281f'
          g.fillRect(32 + j * 68, 0, 2, 40)
          g.shadowColor = '#ffb450'
          g.shadowBlur = 15
          g.fillStyle = '#ffe8ac'
          g.fillRect(21 + j * 68, 39, 24, 7)
          g.shadowBlur = 0
        }
        g.fillStyle = '#ffe1a3'
        g.fillRect(0, 133, 341, 5)
        g.fillStyle = '#383334'
        g.fillRect(0, 139, 341, 53)
        g.fillStyle = '#b2cfd828'
        g.beginPath()
        g.moveTo(0, 5)
        g.lineTo(276, 5)
        g.lineTo(98, 186)
        g.lineTo(0, 186)
        g.fill()
        g.restore()
      })
  })
  const b = new Batch()
  function panel(x, y, z, w, H, row = -1) {
    const a = x - w / 2,
      c = x + w / 2
    const tile =
      row < 0 ? [4, h - 188, 1016, 184] : [4 + 341 * (row % 3), row < 3 ? 196 : 4, 333, row < 3 ? 120 : 184]
    const [u, v, W, V] = tile
    b.quad(
      [a, y - H / 2, z],
      [c, y - H / 2, z],
      [c, y + H / 2, z],
      [a, y + H / 2, z],
      0xffffff,
      W / 1024,
      V / h,
      u / 1024,
      v / h
    )
  }
  return {
    panel,
    build(root) {
      b.build(root, new T.MeshBasicMaterial({ map: texture }), false, false, short + ' · 招牌')
    },
  }
}

// A tiled canopy and turned-up ridges above the brick gatehouses.
function roof(b, w, y, z, d, tint) {
  const at = (x, t) => [x, y + (1 - Math.abs(t)) * 0.93 + 0.55 * (Math.abs(x) / w) ** 7, z + d * t]
  for (const sign of [-1, 1]) {
    for (let i = -12; i < 12; i++) {
      const a = ((i * w) / 12) * sign,
        h = (((i + 1) * w) / 12) * sign
      b.quad(at(a, sign), at(h, sign), at(h, 0), at(a, 0), i % 2 ? tint : 0x385f58)
      const p = at(a, sign),
        q = at(h, sign)
      const low = (point) => [point[0], point[1] - 0.22, point[2]]
      b.quad(low(p), low(q), q, p, 0x515c59)
      b.quad(low(q), low(p), low(at(a, 0)), low(at(h, 0)), 0x805036)
    }
    const a = at(w * sign, sign),
      m = at(w * sign, 0),
      e = at(w * sign, -sign)
    b.quad(a, e, m, m, brick)
    b.quad([a[0], a[1] - 0.22, a[2]], [e[0], e[1] - 0.22, e[2]], e, a, 0x634736)
  }
  b.box(0, y + 0.98, z, w * 2.04, 0.15, 0.18, 0x4e5c54)
}

function campus(place, b) {
  const { id, tint } = place
  const old = classic(id),
    body = old ? brick : cream
  for (const s of [-1, 1]) {
    const x = s * 6.84
    b.box(x, 1.79, -0.52, 3.94, 3.52, 2.38, body)
    b.box(x, 0.26, -0.52, 4.06, 0.38, 2.52, granite)
    b.box(x, 3.64, -0.51, 4.22, 0.27, 2.94, old ? 0x445e58 : cream)
    b.box(s * 5.07, 2.71, -0.11, 1.09, 5.35, 2.22, body)
    b.box(s * 5.07, 0.38, -0.11, 1.22, 0.62, 2.3, granite)
    b.box(s * 5.07, 4.02, -0.11, 1.26, 0.27, 2.35, stone)
  }
  b.box(0, 5.08, -0.25, 11.3, 1.96, 2.08, body)
  b.box(0, 5.15, 0.94, 10.72, 1.82, 0.56, tint)
  b.box(0, 4.15, -0.1, 11.7, 0.14, 2.84, brass)
  if (old) {
    const glaze = id === 'gzucm' ? 0x5b6755 : 0x277063
    b.box(0, 6.13, -0.18, 11.25, 0.42, 2.32, brick)
    roof(b, 6.3, 6.13, -0.18, 1.85, glaze)
    if (id === 'gzucm') {
      b.box(0, 6.91, -0.18, 5.86, 0.67, 1.8, brick)
      roof(b, 3.45, 7.19, -0.18, 1.22, glaze)
    }
    if (id === 'sysu') for (const s of [-1, 1]) b.box(s * 7.15, 3.84, -0.62, 3.6, 0.16, 2.38, 0x48675d)
  } else if (id === 'gdpu') {
    // Glazed central lantern, framed by white projecting horizontal sunshades.
    b.box(0, 6.56, -0.31, 9.65, 1.13, 2.02, tint)
    b.box(0, 7.16, -0.31, 10.45, 0.22, 2.67, cream)
    b.box(0, 6.13, -0.23, 17.55, 0.22, 3.27, cream)
    for (let j = -7; j <= 7; j++) b.box(j * 0.63, 6.65, 0.75, 0.094, 0.84, 0.16, cream)
    for (const side of [-1, 1]) {
      b.box(side * 7.54, 4.89, -0.32, 0.38, 2.37, 1.01, tint)
      b.box(side * 6.59, 4.74, -0.34, 2.12, 0.24, 1.02, cream)
    }
  } else if (id === 'gdufs') {
    b.box(0, 6.15, -0.18, 16.8, 0.24, 3.53, tint)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++)
        b.box(side * (5.88 + i * 0.46), 5.05, 0.14, 0.21, 3.16 + i * 0.51, 1.04, i % 2 ? stone : brass)
    }
  } else if (id === 'xh' || id === 'gzarts') {
    // Pipe-organ fins and a contrasting folded panel canopy for the arts.
    b.box(0, 6.19, -0.12, 13.84, 0.28, 3.58, cream)
    for (let i = -12; i <= 12; i++) {
      const h = id === 'xh' ? 1.28 + 0.9 * Math.sin(i * 0.37) : 0.28 + ((i + 13) % 8) * 0.25
      b.box(i * 0.53, 6.28 + h * 0.5, -0.43, 0.37, h, 1.77, i % 3 === 0 ? tint : id === 'xh' ? brass : brick)
    }
  } else {
    const tall = id === 'scut' || id === 'gzhu'
    b.box(0, 6.23, -0.16, tall ? 17.95 : 13.34, 0.36, 3.53, cream)
    b.box(0, 6.49, -0.16, tall ? 17.58 : 13.09, 0.19, 3.19, tint)
    if (id === 'scnu') {
      for (const s of [-1, 1]) b.box(s * 5.09, 6.75, -0.24, 1.08, 1.42, 2.27, tint)
    } else {
      const side = id === 'scut' ? 1 : -1
      for (let k = 0; k < 3; k++) {
        const h = (tall ? 8.7 : 7.4) - k * 0.82
        b.box(side * (5.95 + 0.58 * k), h * 0.5, 0, 0.42, h, 1.91, k === 1 ? brass : tint)
      }
    }
  }
}

function gateTrim(place, b, lights, signs) {
  const { id, tint } = place
  signs.panel(0, 5.15, 1.23, 10.57, 1.72)
  signs.panel(0, 5.08, -1.303, -10.28, 1.66)
  lights.box(0, 4.045, 0.79, 9, 0.064, 0.12, ivory)
  for (const side of [-1, 1]) {
    const x = side * 7.34
    b.box(x, 2.05, -1.741, 2.36, 1.52, 0.12, frame)
    b.box(x, 2.05, -1.81, 2.23, 1.38, 0.03, 0x618088)
    b.box(x, 2.05, -1.84, 0.065, 1.4, 0.03, cream)
    b.box(side * 8.82, 2.04, -0.5, 0.06, 1.52, 1.64, frame)
    b.box(side * 8.86, 2.04, -0.5, 0.04, 1.37, 1.51, 0x618088)
    b.box(side * 8.892, 2.04, -0.5, 0.04, 1.4, 0.05, cream)
    b.box(x, 2.05, 0.72, 2.47, 1.69, 0.18, frame)
    b.box(x, 2.05, 0.825, 2.27, 1.5, 0.06, 0x769297)
    b.box(x, 1.18, 0.83, 2.52, 0.13, 0.43, stone)
    for (let i = -1; i <= 1; i++) b.box(x + 0.55 * i, 2.05, 0.87, 0.045, 1.54, 0.035, frame)
    lights.box(x, 2.72, 0.89, 2.24, 0.08, 0.045, ivory)
    for (let i = 0; i < 4; i++) b.box(side * 5.07, 0.92 + i * 0.82, 1.008, 0.98, 0.042, 0.016, granite)
    b.box(side * 5.07, 2.37, 1.037, 0.33, 1.76, 0.07, tint)
    lights.box(side * 5.07, 2.37, 1.085, 0.08, 1.48, 0.044, ivory)
    if (classic(id)) {
      for (let k = 0; k < 6; k++) b.box(side * (0.5 + 0.93 * k), 5.97, 1.15, 0.19, 0.29, 0.96, brick)
      const u = side * 4.11
      b.cyl(u, 3.59, 1.03, 0.18, 0.18, 0.48, 0xb33020)
      lights.cyl(u, 3.63, 1.03, 0.27, 0.27, 0.39, 0xff6537)
      b.cyl(u, 3.35, 1.03, 0.06, 0.06, 0.23, brass)
      b.cyl(u, 4.05, 1.03, 0.035, 0.035, 0.18, frame)
    }
  }
}

function arcade(id) {
  return ['north', 'south', 'gogo', 'gzmall'].includes(id)
}
function market(place, b, shops) {
  const modern = arcade(place.id)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 6,
      h = shops[i].height
    b.box(x, h * 0.5, -0.86, 5.995, h, 2.45, modern ? frame : i === 1 ? cream : i === 0 ? brick : granite)
    b.box(x, h, -0.86, 6.04, 0.22, 2.74, cream)
    b.box(x, h + 0.17, -0.86, 5.94, 0.17, 2.54, shops[i].color)
    b.box(x, 3.84, 0.46, 5.98, 0.25, 0.99, stone)
    b.box(x, 3.46, 0.71, 5.87, 0.99, 0.44, shops[i].color)
    b.box(x, 1.5, 0.38, 5.51, 2.82, 0.089, frame)
    b.box(x, 1.5, 0.45, 5.3, 2.55, 0.078, 0x58767a)
  }
  if (modern) {
    const wide = place.id === 'gogo' || place.id === 'gzmall'
    b.box(0, 6.5, 0.41, 18.24, 0.21, 1.55, cream)
    b.box(0, 6.29, 0.44, 18.18, 0.25, 1.05, place.tint)
    b.box(0, 3.95, 0.91, 18.21, 0.18, 1.94, place.tint)
    if (wide) {
      b.box(0, 8.93, -0.26, 18.18, 0.2, 3.05, cream)
      for (const side of [-1, 1]) b.box(side * 7.25, 7.7, -0.42, 3.37, 2.43, 1.62, frame)
    } else {
      for (const side of [-1, 1]) b.box(side * 8.8, 4.42, 0.23, 0.32, 8.69, 0.78, place.tint)
    }
    for (let j = -4; j <= 4; j++)
      for (const side of [-1, 1]) {
        const h = wide ? 2.32 : 1.1 + j * 0.22
        b.box(side * (7.3 + j * 0.32), 6.5 + h / 2, 0.53, 0.15, h, 0.43, j % 3 ? place.tint : brass)
      }
  } else if (place.id === 'nanting' || place.id === 'beigang') {
    for (const s of [-1, 1]) b.box(6 * s, shops[s + 1].height + 0.43, -0.85, 5.58, 0.64, 1.58, 0x895242)
  }
  b.box(0, 7.62, 0.42, 11.3, 2.02, 0.43, frame)
  b.box(0, 8.7, 0.4, 11.6, 0.16, 0.7, brass)
}

function shopTrim(b, lights, signs, shops, place) {
  const modern = arcade(place.id)
  signs.panel(0, 7.62, 0.65, 11.15, 1.9)
  for (let i = 0; i < 3; i++) {
    const { color, height } = shops[i],
      x = 6 * (i - 1)
    signs.panel(x, 3.46, 0.94, 5.66, 0.91, i)
    signs.panel(x, 1.53, 0.496, 5.29, 2.51, i + 3)
    if (modern) {
      b.box(x, 2.99, 0.97, 5.99, 0.19, 1.95, frame)
      lights.box(x, 2.98, 1.96, 5.94, 0.054, 0.035, ivory)
      for (let k = -4; k <= 4; k++) b.box(x + k * 0.64, 2.86, 1.21, 0.041, 0.09, 1.35, brass)
    } else
      for (let k = -5; k <= 5; k++) {
        const u = x + k * 0.51,
          tint = k % 2 ? cream : color
        b.quad(
          [u + 0.255, 2.55, 1.72],
          [u - 0.255, 2.55, 1.72],
          [u - 0.255, 2.98, 0.5],
          [u + 0.255, 2.98, 0.5],
          tint
        )
        b.quad(
          [u - 0.255, 2.55, 1.72],
          [u + 0.255, 2.55, 1.72],
          [u + 0.255, 2.98, 0.5],
          [u - 0.255, 2.98, 0.5],
          tint
        )
        b.box(u, 2.46, 1.72, 0.509, 0.19, 0.05, tint)
      }
    for (let k = -2; k <= 2; k++) b.box(x + k * 1.24, 1.45, 0.51, 0.064, 2.6, 0.07, frame)
    for (const s of [-1, 1]) {
      b.box(x + s * 0.19, 1.33, 0.57, 0.032, 0.58, 0.12, brass)
      const u = x + s * 1.29
      b.box(u, 5.12, 0.393, 2.11, 1.69, 0.16, frame)
      b.box(u, 5.12, 0.49, 1.92, 1.5, 0.058, 0x77959b)
      b.box(u, 5.12, 0.54, 0.07, 1.58, 0.056, cream)
      b.box(u, 4.24, 0.55, 2.3, 0.13, 0.48, stone)
      b.box(u, 6.01, 0.55, 2.3, 0.13, 0.48, stone)
      lights.box(u, 5.74, 0.55, 1.89, 0.15, 0.048, ivory)
      for (let j = 0; j < 3; j++) {
        const v = x + s * (0.51 + j * 0.73)
        b.box(v, 0.37, 0.54, 0.58, 0.28, 0.11, j === 1 ? cream : color)
      }
    }
    for (let k = -2; k <= 2; k++) {
      const y = modern ? 2.76 : 2.49 + 0.024 * k * k,
        u = x + k * 1.1
      b.cyl(u, y - 0.23, 1.38, 0.013, 0.013, 0.36, frame, 5)
      if (!modern && k % 2) {
        lights.cyl(u, y - 0.37, 1.38, 0.154, 0.16, 0.26, 0xff421e, 9)
        b.cyl(u, y - 0.48, 1.38, 0.028, 0.031, 0.11, brass)
      } else lights.cyl(u, y - 0.29, 1.38, 0.066, 0.073, 0.16, 0xffb455, 7)
    }
    for (let j = 0; j < 3; j++) {
      b.box(x + (j - 1) * 1.77, 5.11, -2.095, 1.45, 1.59, 0.06, frame)
      b.box(x + (j - 1) * 1.77, 5.11, -2.136, 1.32, 1.46, 0.042, 0x64818a)
      b.box(x + (j - 1) * 1.77, 5.11, -2.17, 0.06, 1.5, 0.04, cream)
    }
    if (!modern) b.box(x, height + 0.46, -1.26, 2.91, 0.59, 1.21, stone)
  }
}

function forecourt(b, lights, place) {
  const flower = place.kind === 'market' ? 0xf49565 : 0xe06690
  for (const side of [-1, 1]) {
    const x = side * 7.57
    b.box(x, 0.44, 1.54, 2.55, 0.67, 0.94, granite)
    b.box(x, 0.79, 1.54, 2.61, 0.14, 0.97, cream)
    b.box(x, 0.88, 1.54, 2.42, 0.12, 0.81, 0x415d35)
    for (let i = -5; i <= 5; i++) {
      const u = x + i * 0.211
      b.cyl(u, 0.87, 1.5, 0.15, 0.1, 0.23 + 0.07 * Math.cos(i * 3), i % 2 ? 0x6e903e : 0x94af4a, 6)
      for (let j = 0; j < 2; j++)
        b.cyl(
          u + 0.07 * j,
          1.065 + 0.05 * Math.sin(i * 7 + j),
          1.33 + 0.19 * j,
          0.066,
          0.032,
          0.08,
          i % 4 ? flower : 0xffcc67,
          5
        )
    }
    lights.box(x, 0.71, 2.02, 2.16, 0.034, 0.032, ivory)
  }
  for (let i = -9; i <= 9; i++) b.box(i, 0.123, 0, 0.017, 0.005, 4.34, 0x968d7e)
  for (let i = -2; i <= 2; i++) b.box(0, 0.123, i, 18.44, 0.005, 0.017, 0x968d7e)
}

function shopData(place) {
  const k = Object.keys(shopSets).indexOf(place.id)
  return (shopSets[place.id] || shopSets.nanting).map((label, i) => ({
    label,
    color: shopColors[(Math.max(k, 0) + i) % shopColors.length],
    height: i === 1 ? 8.6 : 6.43 + ((k + i) % 3) * 0.64,
  }))
}
function dispose(group) {
  group.removeFromParent()
  group.traverse((m) => {
    if (!m.isMesh) return
    m.geometry.dispose()
    m.material.map?.dispose()
    m.material.dispose()
  })
}
function structure(scene, site) {
  const { place } = site,
    shops = place.kind === 'market' ? shopData(place) : null
  const root = new T.Group()
  root.name = '大学城 · ' + place.name
  root.position.set(site.x, 0, site.z)
  root.rotation.y = site.rotation
  scene.add(root)
  const b = new Batch()
  b.box(0, 0.035, 0, 18.48, 0.17, 4.4, 0xcfc7b7)
  // Extend the approach underneath the asphalt (y = 0.06). This keeps
  // intersections and their markings intact at any local road width.
  const width = shops ? 8.97 : 4.39
  b.strip([0, 1.91], [0, 10.7], width * 2, 0.037, 0xb5afa4)
  for (const side of [-1, 1]) {
    b.strip([side * (width - 0.28), 1.91], [side * (width - 0.28), 10.7], 0.24, 0.041, 0x888b83)
  }
  if (shops) market(place, b, shops)
  else campus(place, b)
  b.build(root, mat(), true, true, place.name)
  root.updateMatrixWorld(true)
  let close, light
  function addDetail() {
    close = new T.Group()
    root.add(close)
    const trim = new Batch(),
      lights = new Batch(),
      signs = makeSigns(place, shops)
    if (shops) shopTrim(trim, lights, signs, shops, place)
    else gateTrim(place, trim, lights, signs)
    forecourt(trim, lights, place)
    trim.build(close, mat(), false, true, '檐口与花池')
    light = new T.MeshBasicMaterial({ vertexColors: true })
    lights.build(close, light, false, false, '灯带')
    signs.build(close)
    close.updateMatrixWorld(true)
  }
  return {
    root,
    update(distance, near, dark, warm) {
      if (!close && distance < near) addDetail()
      if (!close) return
      if (distance > near + 48) {
        dispose(close)
        close = light = null
      } else light.color.setScalar(dark ? 2.65 : warm ? 1.34 : 0.75)
    },
  }
}

export function cityLandmarks(scene, solid) {
  for (const p of cityWalls()) solid.poly({ p, holes: [] }, '大学城地标')
  const entries = citySites.map((site) => ({ site, instance: null }))
  return function update(st, quality, lighting) {
    const low = quality.economy || quality.pressure >= 2
    const near = low ? 97 : 153,
      far = low ? 224 : 322
    for (const e of entries) {
      const distance = Math.hypot(st.x - e.site.x, st.z - e.site.z, st.alt || 0)
      if (!e.instance && distance < far) e.instance = structure(scene, e.site)
      if (!e.instance) continue
      if (distance > far + 64) {
        dispose(e.instance.root)
        e.instance = null
      } else e.instance.update(distance, near, lighting.dark, lighting.warm)
    }
  }
}

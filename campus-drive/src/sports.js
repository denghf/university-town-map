// University Town athletic facilities. OSM footprints are in local east/south metres.
// The 2024 plan, 2026 locator and GDUT photo albums 1837, 1962 and 2584
// distinguish stacked terraces from enclosed buildings. The large sports_hall
// multipolygons are elevated shared circulation, not solid halls at street level.
import * as T from 'three'

function paint(type) {
  const c = document.createElement('canvas'),
    s = ['oval', 'track', 'soccer', 'name'].includes(type) ? 1024 : 512
  c.width = s
  c.height = s
  const ctx = c.getContext('2d'),
    h = 1000
  ctx.scale(s / h, s / h)
  const fill = (color, x = 0, y = 0, w = h, d = h) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, d)
  }
  function oval(x, y, w, d, solid) {
    ctx.beginPath()
    ctx.ellipse(x, y, w, d, 0, 0, Math.PI * 2)
    if (solid) {
      ctx.fillStyle = solid
      ctx.fill()
    } else ctx.stroke()
  }
  const pen = (w = 5, ink = '#eef1d9') => {
    ctx.lineWidth = w
    ctx.strokeStyle = ink
  }
  function stripe(color = '#638f46', dark = '#567e3a') {
    fill(color)
    for (let y = 0; y < 1000; y += 144) fill(dark, 0, y, 1000, 72)
  }
  const rect = (...a) => ctx.strokeRect(...a)
  if (type === 'basketball') {
    fill('#537f7a')
    fill('#397497', 68, 43, 864, 914)
    pen(4)
    rect(68, 43, 864, 914)
    rect(68, 500, 864, 0.2)
    oval(500, 500, 104, 54)
    for (const i of [0, 1]) {
      ctx.save()
      if (i) {
        ctx.translate(0, 1000)
        ctx.scale(1, -1)
      }
      fill('#6894ac', 360, 44, 280, 178)
      rect(360, 44, 280, 178)
      oval(500, 222, 95, 53)
      ctx.beginPath()
      ctx.moveTo(107, 42)
      ctx.lineTo(107, 100)
      ctx.ellipse(500, 100, 393, 206, 0, Math.PI, 0, true)
      ctx.lineTo(893, 42)
      ctx.stroke()
      fill('#faf6dd', 450, 77, 100, 4)
      ctx.restore()
    }
  } else if (type === 'tennis' || type === 'badminton') {
    fill('#508479')
    fill(type === 'tennis' ? '#4984a0' : '#41835e', 192, 163, 616, 674)
    pen(5)
    rect(192, 163, 616, 674)
    rect(265, 163, 470, 674)
    rect(265, 317, 470, 366)
    rect(500, 317, 0.1, 366)
  } else if (type === 'soccer') {
    stripe()
    pen(3)
    rect(34, 20, 932, 960)
    rect(34, 500, 932, 0.1)
    oval(500, 500, 130, 83)
    for (const i of [0, 1]) {
      ctx.save()
      if (i) {
        ctx.translate(0, 1000)
        ctx.scale(1, -1)
      }
      rect(220, 20, 560, 150)
      rect(367, 20, 266, 49)
      oval(500, 121, 5, 3, '#fff')
      ctx.beginPath()
      ctx.ellipse(500, 121, 130, 84, 0, 0.63, Math.PI - 0.63)
      ctx.stroke()
      ctx.restore()
    }
  } else if (type === 'track') {
    ctx.scale(1, 0.53)
    pen(1.8, '#efddd0')
    for (let i = 0; i <= 8; i++) {
      const r = 489 - i * 13
      ctx.beginPath()
      ctx.moveTo(500 + r, 501)
      ctx.arc(500, 501, r, 0, Math.PI, true)
      ctx.arc(500, 1386, r, Math.PI, 0, true)
      ctx.closePath()
      if (!i) {
        ctx.fillStyle = '#b65b47'
        ctx.fill()
      }
      if (i === 8) {
        ctx.fillStyle = '#59824c'
        ctx.fill()
      }
      ctx.stroke()
    }
    rect(9, 501, 117, 0.5)
    rect(9, 1380, 117, 0.5)
    rect(884, 1380, 108, 0.5)
    ctx.clearRect(158, 402, 684, 1070)
  } else if (type === 'net') {
    pen(1.8, '#174b3d')
    ctx.beginPath()
    for (let n = -1000; n < 2000; n += 32) {
      ctx.moveTo(n, 0)
      ctx.lineTo(n + 680, 1000)
      ctx.moveTo(n, 0)
      ctx.lineTo(n - 680, 1000)
    }
    ctx.stroke()
  } else if (type === 'oval') {
    ctx.beginPath()
    ctx.arc(500, 500, 498, 0, Math.PI * 2)
    ctx.clip()
    stripe('#82a058', '#759951')
    pen(2)
    oval(500, 500, 455, 455)
    fill('#b19c64', 460, 426, 80, 148)
    fill('#d2bc86', 489, 434, 22, 132)
    rect(481, 442, 38, 116)
  } else if (type === 'swimming') {
    fill('#53c6d7')
    for (let i = 0; i < 10; i++) {
      fill('#185d77', 48 + i * 100, 25, 6, 950)
      for (const j of [25, 975]) fill('#15516d', 18 + i * 100, j, 66, 4)
      fill('#eae6b7', i * 100, 0, 5, 1000)
      fill('#df5246', i * 100, 0, 5, 80)
      fill('#df5246', i * 100, 920, 5, 80)
    }
    for (let i = 0; i < 42; i++) fill('rgba(255,255,255,.09)', 0, (i * 67) % 1000, 1000, i % 6)
  } else if (type === 'name') {
    ctx.translate(0, -2000)
    ctx.scale(1, 5)
    ctx.font = 'bold 128px "PingFang SC","Microsoft Yahei",sans-serif'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillStyle = 'white'
    for (let i = 0; i < 6; i++) ctx.fillText('文化活动中心'[i], (i + 0.5) * 166.67, 500)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function makeSports(data) {
  const g = new T.Group()
  g.name = '大学城体育及文化区'
  const rects = (g.userData.rects = []),
    cells = new Map(),
    pictures = new Map(),
    hoops = []
  const sports = Array.isArray(data) ? data : data.sports,
    byId = Object.fromEntries(sports.map((i) => [i.id, i]))
  const light = 0xe8e5da,
    wall = 0xd6cdbd,
    deck = 0xb3b7b3,
    rail = 0xe8ece7,
    black = 0x283942,
    blue = 0x4a7388,
    steel = 0x717b7d,
    lawn = 0x658d44,
    white = 0xffffff
  const tmp = new T.Object3D(),
    axis = new T.Vector3(0, 1, 0)
  const get = (x, z) => {
    const key = Math.floor((x + 48) / 180) + ' ' + Math.floor((z + 85) / 180)
    if (!cells.has(key)) cells.set(key, { boxes: [], pos: [], colors: [] })
    return cells.get(key)
  }
  function box(x, y, z, w, h, d, color = light, yaw = 0, tilt = 0) {
    tmp.position.set(x, y, z)
    tmp.scale.set(w, h, d)
    tmp.rotation.set(0, yaw, tilt, 'YXZ')
    tmp.updateMatrix()
    get(x, z).boxes.push(tmp.matrix.clone(), color)
  }
  function beam(a, b, w, c = rail) {
    const d = new T.Vector3(...b).sub(new T.Vector3(...a))
    tmp.position.set(...a).addScaledVector(d, 0.5)
    tmp.scale.set(w, d.length(), w)
    tmp.quaternion.setFromUnitVectors(axis, d.normalize())
    tmp.updateMatrix()
    get(a[0], a[2]).boxes.push(tmp.matrix.clone(), c)
  }
  function quad(a, b, c, d, color = light) {
    const s = get(a[0], a[2]),
      t = new T.Color(color)
    s.pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    for (let i = 0; i < 6; i++) s.colors.push(t.r, t.g, t.b)
  }
  function panel(type, x, y, z, w, h, rx = -Math.PI / 2, ry = 0) {
    if (!pictures.has(type)) pictures.set(type, [])
    tmp.position.set(x, y, z)
    tmp.scale.set(w, h, 1)
    tmp.rotation.set(rx, ry, 0, 'YXZ')
    tmp.updateMatrix()
    pictures.get(type).push(tmp.matrix.clone())
  }
  const bounds = (p) => {
    const X = p.map((a) => a[0]),
      Z = p.map((a) => a[1]),
      x = Math.min(...X),
      z = Math.min(...Z),
      w = Math.max(...X) - x,
      d = Math.max(...Z) - z
    return [x + w / 2, z + d / 2, w, d]
  }
  function pole(x, z, h = 12) {
    box(x, h / 2, z, 0.21, h, 0.21, steel)
    box(x, 0.42, z, 0.42, 0.84, 0.42, deck)
    box(x, h, z, 2.8, 0.18, 0.24, steel)
    for (let i = -1; i < 2; i++) {
      box(x + i, h + 0.3, z, 0.75, 0.53, 0.46, black)
      box(x + i, h + 0.3, z, 0.65, 0.43, 0.5, light)
    }
  }
  function court(type, x, z, w, d, height = 0.065) {
    panel(type, x, height, z, w, d)
    if (type === 'basketball')
      for (const k of [-1, 1]) {
        let a = z + k * d * 0.48
        box(x, height + 1.42, a, 0.2, 2.82, 0.2, 0x206461)
        beam([x, height + 2.4, a], [x, height + 3.4, a - k * 1.55], 0.16, 0x206461)
        box(x, height + 3.48, a - k * 1.55, 1.8, 1.05, 0.09, 0xd9e5df)
        box(x, height + 3.14, a - k * 1.65, 0.16, 0.08, 0.23, 0xc94d2d)
        for (const side of [-1, 1])
          box(x + side * 0.32, height + 3.39, a - k * 1.6, 0.045, 0.49, 0.025, white)
        box(x, height + 3.64, a - k * 1.61, 0.69, 0.045, 0.025, white)
        hoops.push([x, height + 3.14, a - k * 1.95])
      }
    else {
      for (const sign of [-1, 1]) box(x + sign * w * 0.33, height + 0.63, z, 0.1, 1.26, 0.1, steel)
      box(x, height + 1.03, z, w * 0.66, 0.07, 0.08, light)
      for (const yy of [0.21, 0.45, 0.69, 0.89]) box(x, height + yy, z, w * 0.66, 0.04, 0.05, black)
    }
  }
  function fence(x, z, x2, z2) {
    const length = Math.hypot(x2 - x, z2 - z),
      n = Math.ceil(length / 5.4),
      yaw = Math.atan2(z - z2, x2 - x)
    const green = 0x28645b
    for (let i = 0; i <= n; i++) {
      const a = x + ((x2 - x) * i) / n,
        b = z + ((z2 - z) * i) / n
      box(a, 1.82, b, 0.11, 3.62, 0.11, green)
      if (i < n)
        panel('net', a + ((x2 - x) * 0.5) / n, 1.86, b + ((z2 - z) * 0.5) / n, length / n, 3.37, 0, yaw)
    }
    for (const h of [0.15, 1.83, 3.54]) beam([x, h, z], [x2, h, z2], 0.075, green)
  }
  if (byId['18800616']) {
    fence(-862, -786, -862, -756)
    fence(-862, -750, -862, -716)
    fence(-862, -711, -862, -675)
    fence(-920, -673, -862, -673)
    fence(-920, -789, -862, -789)
  }
  if (byId['18841838']) {
    for (let i = 0; i < 3; i++) fence(-625 + i * 41, -478, -589 + i * 41, -478)
    fence(-722, -498, -682, -498)
    fence(-676, -498, -628, -498)
    fence(-501, -571, -501, -481)
    fence(-724, -584, -724, -501)
  }
  for (const obj of sports) {
    let [x, z, w, d] = bounds(obj.p),
      sp = obj.sport
    if (obj.kind === 'track') {
      panel('track', x, 0.06, z, w, d)
      for (const a of [-1, 1]) for (const b of [-1, 1]) pole(x + a * (w * 0.5 + 1), z + b * 68, 24)
    } else if (sp === 'soccer') {
      panel(sp, x, 0.075, z, w, d)
      for (let k of [-1, 1]) {
        const zz = z + k * d * 0.48
        box(x, 2.47, zz, 7.54, 0.14, 0.14)
        for (let m of [-1, 1]) {
          box(x + 3.66 * m, 1.24, zz, 0.14, 2.48, 0.14)
          beam([x + 3.66 * m, 2.4, zz], [x + 3.66 * m, 0.1, zz + k * 2], 0.09)
        }
        box(x, 0.12, zz + k * 2, 7.44, 0.14, 0.14)
      }
    } else if (sp === 'basketball') {
      if (obj.id === '19021760') {
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < j * 2 + 2; i++) court(sp, -378.2 - i * 17, -467 + j * 33, 17, 32.96)
        for (let i = 0; i < 3; i++) court(sp, -378.2 - i * 17, -400, 17, 32)
        pole(-407, -456)
        pole(-424, -414)
      } else {
        const nx = Math.round(w / 18),
          nz = Math.round(d / 32)
        for (let j = 0; j < nz; j++)
          for (let i = 0; i < nx; i++)
            court(sp, x - w / 2 + ((i + 0.5) * w) / nx, z - d / 2 + ((j + 0.5) * d) / nz, w / nx, d / nz)
        for (let j = 0; j <= nz; j++)
          for (let i = 0; i <= nx; i += 2) pole(x - w / 2 + (i * w) / nx, z - d / 2 + (j * d) / nz)
      }
    } else if (sp === 'tennis') {
      const nx = Math.round(w / 18)
      for (let i = 0; i < nx; i++) court(sp, x - w / 2 + ((i + 0.5) * w) / nx, z, w / nx, d)
      pole(x + w / 2 - 0.45, z + d / 2 - 0.4)
    } else if (sp === 'swimming') {
      rects.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2])
      panel(sp, x, 0.16, z, w, d)
      for (let a of [-1, 1]) {
        box(x, 0.14, z + (a * d) / 2, w + 1, 0.18, 0.65)
        box(x + (a * w) / 2, 0.14, z, 0.65, 0.18, d)
        for (let i = 0; i < 10; i++)
          box(x + ((i - 4.5) * w) / 10, 0.34, z + a * (d / 2 + 0.37), 0.72, 0.4, 0.68, 0xe8e9db)
        for (let b of [-1, 1]) pole(x + a * (w / 2 + 1.6), z + b * d * 0.35, 10)
      }
    } else if (sp.startsWith('badminton')) {
      // Leave clearance at either end of the wind-and-rain courts for the narrow service lanes.
      if (z > -800) {
        x = -647.1
        w = 47.6
        z -= 0.3
        d -= 0.9
      } else {
        w -= 2.3
        x -= 0.32
      }
      const nx = Math.floor(w / 8),
        nz = Math.max(1, Math.round(d / 15))
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const xx = x - w / 2 + ((i + 0.5) * w) / nx,
            zz = z - d / 2 + ((j + 0.5) * d) / nz
          if (zz < -709.5 && xx < -647.4 && obj.id === '1365012072') continue
          court('badminton', xx, zz, w / nx, d / nz)
        }
    } else if (sp === 'fitness') {
      box(x, 0.038, z, w, 0.045, d, 0x768f82)
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++) {
          const a = x + 4.9 * i,
            b = z + 6.5 * j,
            h = i % 2 ? 1.3 : 2.4
          for (let p = 0; p < (i % 2 ? 2 : 1); p++) {
            const xx = a + p * 0.68
            for (const sign of [-1, 1]) box(xx, h / 2, b + sign, 0.14, h, 0.14, 0x3378a4)
            box(xx, h, b, 0.11, 0.11, 2.1, 0xe4ad3e)
          }
        }
    } else if (sp === 'table_tennis') {
      w -= 2.6
      x += 1
      box(x, 0.038, z, w, 0.045, d, 0x798b7c)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) {
          const a = x + (i - 1.5) * 5,
            b = z + (j - 0.5) * 6
          box(a, 0.43, b, 0.55, 0.82, 1.33, steel)
          box(a, 0.85, b, 1.6, 0.1, 2.8, blue)
          box(a, 0.97, b, 1.7, 0.18, 0.05, white)
        }
    }
  }
  // Cricket oval with its paired arc-shaped stands.
  if (byId['1365879118']) {
    const [x, z, w, d] = bounds(byId['1365879118'].p)
    panel('oval', x, 0.061, z, w, d)
    for (const side of [0, 1]) {
      const a0 = side ? 2.99 : 0.26,
        a1 = side ? 4.85 : 1.31,
        n = side ? 34 : 20
      for (let i = 0; i < n; i++) {
        const l = a0 + (i * (a1 - a0)) / n,
          r = l + (a1 - a0) / n,
          a = (l + r) / 2
        const P = (q, h, t) => [x + Math.cos(t) * q, h, z + Math.sin(t) * q]
        for (let j = 0; j < 8; j++) {
          const q = 78.5 + j * 1.07
          box(...P(q, 0.28 + j * 0.37, a), 1.11, 0.61, q * (r - l) + 0.05, i % 5 === 0 ? deck : 0xb56a3e, -a)
        }
        const arc = (t) => 5.3 + (side ? 9 : 5) * Math.sin((Math.PI * t) / n)
        const H = arc(i),
          K = arc(i + 1)
        quad(P(87, 0.1, l), P(87, H, l), P(87, K, r), P(87, 0.1, r), i % 3 === 1 ? 0x45657a : 0x375265)
        quad(P(87.13, 0.1, l), P(87.13, 2.8, l), P(87.13, 2.8, r), P(87.13, 0.1, r), wall)
        quad(P(89, H, l), P(76, H + 2, l), P(76, K + 2, r), P(89, K, r), 0xd6dddc)
        quad(P(89, H, l), P(89, H - 3, l), P(89, K - 3, r), P(89, K, r), rail)
        quad(P(89, H - 3, l), P(87, H - 3, l), P(87, K - 3, r), P(89, K - 3, r), deck)
        beam(P(86, 2, l), P(86, H, l), 0.32, steel)
        beam(P(87, H, l), P(76, H + 2, l), 0.2, rail)
        beam(P(87, 0.1, l), P(87, H, l), 0.19, black)
        beam(P(87, 3, l), P(87, 3, r), 0.42, rail)
        const [xx, , zz] = P(83, 0, a)
        rects.push([xx - 3, zz - 3, xx + 3, zz + 3])
      }
    }
  }
  // Culture Centre, two curved curtain walls and the grass bank facing east.
  if (byId['1377166797']) {
    rects.push(
      [-447, -742, -359, -637],
      [-459, -701, -444, -654],
      [-363, -677, -354, -652],
      [-361, -731, -319, -648]
    )
    box(-403, 1.59, -688, 87, 3.15, 104, wall)
    box(-404, 8.4, -688, 75, 11, 92, 0xaeb3b0)
    box(-409, 15.8, -682, 55, 9, 56, 0x858e97)
    box(-412, 22, -684, 40, 5, 37, 0x9fa5a9)
    box(-403, 15.06, -688, 89, 0.8, 105, light)
    box(-403, 14.45, -688, 88, 0.39, 104, steel)
    for (const side of [-1, 1]) {
      for (let i = -5; i <= 5; i++) box(-403 + side * 41, 7.34, -688 + i * 9.6, 1.15, 14.64, 1.15)
      for (let i = -4; i <= 4; i++) box(-403 + i * 9.3, 7.34, -688 + side * 49, 1.2, 14.64, 1.2)
      for (let j = 0; j < 2; j++) {
        box(-403, 6.2 + j * 5.3, -688 + side * 46.6, 76, 4.4, 0.4, blue)
        box(-403, 8.4 + j * 5.3, -688 + side * 47, 83, 0.63, 4.1, light)
        for (let i = -17; i <= 17; i++)
          box(-403 + i * 2.14, 6.2 + j * 5.3, -688 + side * 46.9, 0.21, 4.5, 0.32, steel)
      }
      const x = side === 1 ? -401 : -419,
        z = side === 1 ? -668 : -679
      const P = (r, a, h) => [x + side * Math.cos(a) * r, h, z + Math.sin(a) * r]
      for (let i = 0; i < 35; i++) {
        const a = (i / 35 - 0.5) * 1.52,
          b = a + 1.52 / 35
        const R = side === 1 ? 45 : 39.5
        for (let j = 0; j < 2; j++) {
          const y = 2.98 + 5.22 * j
          quad(
            P(R, a, y),
            P(R, b, y),
            P(R, b, y + 5.18),
            P(R, a, y + 5.18),
            i % 4 === 0 ? 0x547e93 : 0x38586d
          )
          beam(P(R, a, y), P(R, a, y + 5.22), 0.19, steel)
        }
        for (const h of [8, 13.5]) {
          quad(P(R - 9, a, h), P(R + 3, a, h), P(R + 3, b, h), P(R - 9, b, h), light)
          quad(P(R + 3, a, h), P(R + 3, b, h), P(R + 3, b, h + 0.54), P(R + 3, a, h + 0.54), rail)
        }
        if (i % 5 === 2) beam(P(R + 2, a, 0), P(R + 2, a, 13.5), 0.94)
      }
    }
    for (let i = 0; i < 14; i++) box(-364.9, 9, -717 + i * 1.6, 0.3, 10, 1.47, i % 2 === 0 ? blue : 0x4e788c)
    box(-362, 8.1, -708, 7.9, 0.6, 51, light)
    for (let i = 0; i < 12; i++) {
      const x = -424 + i * 3
      box(x, 15.2 + i * 0.35, -713, 2.8, 0.4 + i * 0.7, 0.31, 0x5a8296)
      box(x, 15.2 + i * 0.35, -713, 0.24, 0.5 + i * 0.7, 0.46, black)
    }
    box(-340, 1.53, -689, 43, 2.99, 84, 0xd1c8b7)
    box(-311.8, 0.028, -689, 14.4, 0.054, 84, 0xb7bab3)
    for (const x of [-306, -311, -316]) box(x, 0.058, -689, 0.29, 0.02, 84, 0x949799)
    for (const z of [-659, -718]) {
      for (let i = -2; i <= 2; i++) {
        const a = z + i * 2
        box(-354.8, 4.82, a, 1, 3.6, 2, 0x456572)
        box(-354.3, 4.82, a + 1, 0.21, 3.6, 0.11, rail)
        box(-354.23, 4.56, a, 0.14, 1.02, 0.06, light)
      }
      box(-353, 6.7, z, 10, 0.42, 12, light)
      for (const side of [-1, 1]) box(-349.22, 4.8, z + 5.5 * side, 0.4, 3.6, 0.4, steel)
    }
    box(-339, 3.06, -689, 33, 0.13, 34, lawn)
    for (const z of [-660, -718])
      for (let i = 0; i < 17; i++)
        box(-308.5 - 0.61 * i, 0.114 + i * 0.089, z, 0.62, 0.19 + i * 0.178, 15, deck)
    for (const z of [-653, -667, -711, -725]) beam([-308.3, 0.38, z], [-318.7, 3.5, z], 0.52)
    quad([-319, 3.12, -710], [-308.3, 0.07, -710], [-308.3, 0.07, -668], [-319, 3.12, -668], lawn)
    panel('name', -314.4, 2.02, -689, 36, 6.2, -1.29, Math.PI / 2)
  }
  if (byId['316015526']) {
    // High continuous deck and slender railings. Service roads go below them.
    function gallery(x, z, w, d, y, longX = true) {
      box(x, y, z, w, 0.6, d, deck)
      const count = Math.ceil((longX ? w : d) / 9.2)
      for (const sign of [-1, 1]) {
        const X = longX ? x : x + sign * (w / 2 - 0.2),
          Z = longX ? z + sign * (d / 2 - 0.2) : z
        for (const h of [0.55, 1, 1.39]) box(X, y + h, Z, longX ? w : 0.1, 0.097, longX ? 0.1 : d, rail)
        for (let i = 0; i <= count; i++) {
          const a = X + (longX ? w : 0) * (i / count - 0.5),
            b = Z + (longX ? 0 : d) * (i / count - 0.5)
          box(a, y + 0.85, b, 0.12, 1.2, 0.12, rail)
        }
      }
    }
    const x = -741.6,
      z = -725
    rects.push([-787, -771, -697, -679])
    box(x, 2.6, z, 89, 5.2, 91, wall)
    box(x, 11.3, z, 75, 12.8, 76, blue)
    box(x, 5.2, z, 94, 0.72, 98, light)
    box(x, 9.3, z, 84, 0.75, 85, deck)
    box(x, 16.1, z, 84, 3.23, 84, 0x668395)
    for (let i = -5; i <= 5; i++)
      for (const s of [-1, 1]) {
        const a = i * 8.5
        box(x + a, 2.8, z + s * 45.6, 6.5, 4.1, 0.45, black)
        box(x + s * 44.6, 2.8, z + a, 0.45, 4.1, 6.5, black)
        box(x + a, 8.9, z + s * 40, 0.91, 17.8, 0.91)
        box(x + s * 40, 8.9, z + a, 0.91, 17.8, 0.91)
      }
    for (let i = 0; i < 13; i++) {
      const y = 6.3 + i * 0.8,
        a = 77 + i * 0.58
      box(x, y, z, a, 0.16, a, wall)
      for (const s of [-1, 1]) {
        box(x + s * (a / 2 + 0.25), y, z, 0.6, 0.21, a, light)
        box(x, y, z + s * (a / 2 + 0.25), a, 0.21, 0.6, light)
      }
    }
    box(x, 17.81, z, 97, 0.63, 97, light)
    for (const k of [-1, 1]) {
      const r = 48.5
      quad(
        [x - r, 18, z + k * r],
        [x + r, 18, z + k * r],
        [x + 3, 24, z + k * 3],
        [x - 3, 24, z + k * 3],
        0xb5c0ca
      )
      quad(
        [x + k * r, 18, z - r],
        [x + k * r, 18, z + r],
        [x + k * 3, 24, z + 3],
        [x + k * 3, 24, z - 3],
        0xa9b8c2
      )
      for (let i = -8; i <= 8; i++) {
        beam([x + i * 6, 18.09, z + k * r], [x + i * 0.34, 24.07, z + k * 3], 0.085, deck)
        beam([x + k * r, 18.09, z + i * 6], [x + k * 3, 24.07, z + i * 0.34], 0.085, deck)
      }
    }
    box(x, 24, z, 6, 0.43, 6, deck)
    // Roof terrace over the wind-and-rain sports field, two courtyard tennis bays.
    gallery(-645, -724, 67, 113, 10, false)
    gallery(-684, -731, 15.1, 96, 9.99, false)
    gallery(-675, -604, 105, 8, 5)
    gallery(-633, -632, 9.2, 48, 5, false)
    gallery(-717, -631, 9.2, 46, 5, false)
    gallery(-696, -668, 168, 13.8, 5.08)
    box(-675, 0.037, -635, 89, 0.066, 58, 0xc1c7c3)
    for (const xx of [-773, -754, -732, -716, -695, -680, -656, -635, -615]) {
      box(xx, 2.48, -665.54, 0.89, 4.97, 0.89)
      box(xx, 4.53, -665, 1.05, 0.5, 11, wall)
    }
    for (const xx of [-717, -633]) gallery(xx, -658, 9.2, 10, 5.02, false)
    gallery(-555, -582.5, 141, 8, 5.1)
    gallery(-612, -631, 7.6, 104, 5.1, false)
    gallery(-809, -727, 42, 99, 9.3, false)
    for (const arr of [
      [-820, -772, -682, 9.3],
      [-793, -772, -682, 9.3],
      [-684, -777, -682, 10],
      [-630, -777, -685, 10],
      [-612, -772, -587, 6],
      [-717, -651, -610, 5],
      [-633, -651, -610, 5],
    ]) {
      const [xx, a, b, h] = arr
      for (let q = a; q < b + 0.1; q += 10) box(xx, h / 2, q, 1.31, h, 1.31, wall)
    }
    for (let i = 0; i < 11; i++) box(-619 + i * 12, 2.45, -583, 0.91, 5, 0.91)
    // External access from the basketball courts up to the south end of the concourse.
    for (let i = 0; i < 28; i++) {
      const h = 0.22 + i * 0.186
      box(-470.8 - 0.494 * i, h / 2, -582.5, 0.52, h, 7.82, deck)
      if (i % 3 === 0)
        for (const side of [-1, 1]) box(-470.8 - 0.494 * i, h + 0.55, -582.5 + side * 3.7, 0.12, 1.11, 0.12)
    }
    for (const side of [-1, 1])
      beam([-470.65, 1.3, -582.5 + side * 3.7], [-484.5, 6.5, -582.5 + side * 3.7], 0.14)
    for (let i = 0; i < 9; i++) {
      box(-714 + 10.5 * i, 2.48, -603, 0.93, 5, 0.93)
      for (let j = 0; j < 5; j++) {
        const X = -659 + j * 8,
          Z = -768 + i * 11
        box(X, 10.52, Z, 2.05, 0.4, 2.05, deck)
        box(X, 10.9, Z, 1.66, 0.43, 1.66, 0x96aba6)
      }
    }
    // Additional light terraces over open tennis centre.
    for (const k of [-1, 1]) {
      const z0 = -724 + k * 24
      court('tennis', -811, z0, 22, 41, 9.63)
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++) {
          box(-811 + s * (11.6 + i * 0.86), 9.83 + i * 0.36, z0, 0.89, 0.42, 37, wall)
        }
    }
    // Main track seating, looking east. White seats form GDUT across the rake.
    const cx = -603,
      cz = -685
    rects.push([-613, -761, -595, -609])
    box(cx - 2.2, 2.1, cz, 9, 4.2, 151, 0x93958b)
    for (let i = -8; i <= 8; i++) {
      box(cx + 2.31, 1.95, cz + i * 8.5, 0.3, 3.5, 5, black)
      box(cx + 6, 1.95, cz + i * 8.5, 0.85, 4.08, 0.85, wall)
    }
    box(cx, 4.2, cz, 17, 0.65, 151, wall)
    box(cx - 5, 10.25, cz, 6, 3.4, 91, light)
    box(cx - 2.05, 11, cz, 0.2, 1.41, 91, blue)
    box(cx - 4, 12.18, cz, 8.5, 0.5, 96, light)
    const glyphs = [
      '01110/10001/10000/10111/10001/10001/01110',
      '11110/10001/10001/10001/10001/10001/11110',
      '10001/10001/10001/10001/10001/10001/01110',
      '11111/00100/00100/00100/00100/00100/00100',
    ].map((s) => s.split('/'))
    for (let j = 0; j < 13; j++) {
      const X = cx + 7 - j * 0.86,
        Y = 4.62 + j * 0.404
      box(X, Y - 0.24, cz, 0.94, 0.42, 150, deck)
      for (let i = 0; i < 5; i++) {
        const a = cz + (i - 2) * 29.5
        box(X, Y, a, 0.81, 0.33, 28, [0x338dba, 0x3c9995, 0xb54734, 0x3c9995, 0x338dba][i])
      }
      if (j > 2 && j < 10)
        for (let c = 0; c < 4; c++)
          for (let n = 0; n < 5; n++) {
            if (glyphs[c][9 - j][n] === '1')
              box(X + 0.074, Y + 0.067, cz + (1.5 - c) * 14 + (2 - n) * 1.72, 0.8, 0.43, 1.74, white)
          }
    }
    // A tensile roof: seven linked saddle-shaped bays with a line of peaks.
    for (let i = -3; i <= 3; i++) {
      const Z = cz + i * 16.25,
        H = 19.4 + (3 - Math.abs(i)) * 0.53
      const tip = [-606, H, Z]
      beam([-607, 9.5, Z], [-606, H + 1.2, Z], 0.26)
      const p = (a, b) => [
        -606 + a * (a > 0 ? 13 : 8),
        H - 5.2 * (1 - Math.pow(1 - Math.max(Math.abs(a), Math.abs(b)), 2.5)) + 0.4 * a * a + 0.5 * b * b,
        Z + b * 8.125,
      ]
      for (let j = -5; j < 5; j++)
        for (let k = -5; k < 5; k++) {
          quad(
            p(j / 5, k / 5),
            p((j + 1) / 5, k / 5),
            p((j + 1) / 5, (k + 1) / 5),
            p(j / 5, (k + 1) / 5),
            0xede5d3
          )
        }
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          beam([-605, 10.3, Z], p(a, b), 0.18)
          beam(tip, p(a, b), 0.065, steel)
        }
    }
    // Seal the slightly differing heights of successive membrane-edge ridges.
    for (let i = -3; i < 3; i++) {
      const zz = cz + (i + 0.5) * 16.25
      for (let prev = -8; prev < 13; prev += 1) {
        const h = 14.7 + (3 - Math.abs(i)) * 0.53,
          k = 14.7 + (3 - Math.abs(i + 1)) * 0.53
        const a = (v) => 0.4 * Math.pow(v / (v > 0 ? 13 : 8), 2)
        quad(
          [-606 + prev, h + a(prev), zz],
          [-605 + prev, h + a(prev + 1), zz],
          [-605 + prev, k + a(prev + 1), zz],
          [-606 + prev, k + a(prev), zz]
        )
      }
    }
  }

  const geo = new T.BoxGeometry(),
    stone = new T.MeshStandardMaterial({ roughness: 0.78 }),
    fabric = new T.MeshStandardMaterial({ roughness: 0.82, vertexColors: true, side: T.DoubleSide })
  if (hoops.length) {
    const rings = new T.InstancedMesh(
      new T.TorusGeometry(0.235, 0.027, 4, 10),
      new T.MeshStandardMaterial({ color: 0xd75229 }),
      hoops.length
    )
    const nets = new T.InstancedMesh(
      new T.CylinderGeometry(0.215, 0.135, 0.33, 6, 1, true),
      new T.MeshBasicMaterial({ wireframe: true, color: 0xe8e5db }),
      hoops.length
    )
    hoops.forEach((point, i) => {
      tmp.position.set(...point)
      tmp.scale.set(1, 1, 1)
      tmp.rotation.set(Math.PI / 2, 0, 0)
      tmp.updateMatrix()
      rings.setMatrixAt(i, tmp.matrix)
      tmp.position.y -= 0.17
      tmp.rotation.set(0, 0, 0)
      tmp.updateMatrix()
      nets.setMatrixAt(i, tmp.matrix)
    })
    g.add(rings, nets)
  }
  for (const s of cells.values()) {
    if (s.boxes.length) {
      const m = new T.InstancedMesh(geo, stone, s.boxes.length / 2),
        col = new T.Color()
      for (let i = 0; i < s.boxes.length; i += 2) {
        m.setMatrixAt(i / 2, s.boxes[i])
        m.setColorAt(i / 2, col.setHex(s.boxes[i + 1]))
      }
      m.castShadow = m.receiveShadow = true
      g.add(m)
    }
    if (s.pos.length) {
      const geom = new T.BufferGeometry()
      geom.setAttribute('position', new T.Float32BufferAttribute(s.pos, 3))
      geom.setAttribute('color', new T.Float32BufferAttribute(s.colors, 3))
      geom.computeVertexNormals()
      const m = new T.Mesh(geom, fabric)
      m.castShadow = m.receiveShadow = true
      g.add(m)
    }
  }
  for (const [type, matrices] of pictures) {
    const mat = new T.MeshStandardMaterial({
      map: paint(type),
      roughness: 0.78,
      alphaTest: 0.44,
      polygonOffset: true,
      polygonOffsetFactor: -0.08,
      polygonOffsetUnits: type === 'soccer' ? -3 : -1.5,
    })
    if (type === 'net')
      Object.assign(mat, {
        alphaTest: 0,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
      })
    const m = new T.InstancedMesh(new T.PlaneGeometry(), mat, matrices.length)
    matrices.forEach((v, i) => m.setMatrixAt(i, v))
    m.receiveShadow = true
    g.add(m)
  }
  return g
}

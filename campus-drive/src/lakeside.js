// Tuánjié Lake. The open sightline towards the library and the planting
// palette follow the university's photo archive and campus flora report:
// https://photo.gdut.edu.cn/info/1294/2087.htm
// https://www.gdut.edu.cn/info/2045/9929.htm
// Individual planting locations are scenic approximations, not a tree survey.
import * as T from 'three'
import { lakeWalk } from './lakeWalk.js'
import { Batch, canvasTex, random, detail, lerp, staticExterior } from './geometry.js'
const { PI, cos, sin, hypot } = Math
const TAU = PI * 2

// One shared cutout atlas for branches, hanging willow fronds, wetland grasses
// and blossoms. Generate once at load; wind is handled entirely on the GPU.
function nursery() {
  const rand = random(915)
  const pick = (a) => a[Math.floor(rand() * a.length)]
  return canvasTex(1024, 1024, (g) => {
    function cell(id, draw) {
      g.save()
      g.translate((id % 4) * 256, (id >> 2) * 256)
      g.beginPath()
      g.rect(5, 5, 246, 246)
      g.clip()
      draw()
      g.restore()
    }
    function leaf(x, y, a, b, r, c) {
      g.fillStyle = c
      g.beginPath()
      g.ellipse(x, y, a, b, r, 0, TAU)
      g.fill()
    }
    function stem(x, y, u, v, a, b, w, c) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(u, v, a, b)
      g.stroke()
    }
    const green = ['#557532', '#6d8a34', '#879f39', '#96b54d', '#c0c95a']
    const dark = ['#25471f', '#335f28', '#4a692b', '#587636', '#7e8f3a']
    const orchid = ['#fbadd5', '#f483bc', '#f3c7d9', '#be4a82', '#f063a6']
    const scarlet = ['#b32b16', '#ef4b1e', '#f95420', '#ff743e', '#a3220c']
    for (const id of [0, 2, 3])
      cell(id, () => {
        // A jointed spray with darker interior leaves and sunlit margins.
        for (let i = 0; i < 42; i++) {
          const a = i * 2.4,
            r = rand() ** 0.56,
            x = 128 + r * cos(a) * 97,
            y = 129 + r * sin(a) * 76
          const col = id === 2 ? scarlet : orchid
          stem(126, 163, lerp(x, 128, 0.51), y + 35, x, y, id === 2 ? 2.1 : 1.4, '#56493a')
          if (id !== 2 || i % 4 === 1) leaf(x, y, 19, 14, a, pick(dark))
          for (let j = 0; j < 46; j++) {
            const theta = j * 2.4,
              f = rand() ** 0.45
            const u = x + cos(theta) * 32 * f,
              v = y + sin(theta) * 26 * f
            if (id === 2 && j > 15) continue
            leaf(u, v, 2 + rand() * 5, 1.8 + rand() * 2, theta, pick(v < y && j > 14 ? green : dark))
          }
          if (id !== 0 && rand() < (id === 2 ? 0.96 : 0.62)) {
            for (let k = 0; k < 8; k++) {
              const u = x + rand() * 34 - 17,
                v = y + rand() * 27 - 13,
                r = (id === 2 ? 2.1 : 2.2) * (1 + rand())
              for (let j = 0; j < 5; j++) {
                const theta = (TAU * j) / 5
                leaf(u + r * cos(theta), v + r * sin(theta), r, r * 0.58, theta, pick(col))
              }
              leaf(u, v, r * 0.4, r * 0.4, 0, id === 2 ? '#ffc43c' : '#e9d3a9')
            }
          }
        }
      })
    cell(1, () => {
      for (let i = 0; i < 31; i++) {
        const x = 25 + rand() * 207,
          len = 80 + rand() * 158,
          bend = rand() * 21 - 10
        const b = x + rand() * 15 - 7
        stem(x, 7, b + bend, len * 0.42, b, len, 1.5, pick(dark))
        for (let y = 9; y < len; y += 4 + rand() * 4) {
          const n = y / len,
            u = lerp(x, b, n) + sin(n * PI) * bend * 0.55
          leaf(
            u + (rand() - 0.5) * 8,
            y,
            9 + rand() * 9,
            1.18 + rand() * 1.6,
            1.02 + rand() * 1.07,
            pick(i % 3 ? green : dark)
          )
        }
      }
    })
    for (let id = 4; id <= 7; id++)
      cell(id, () => {
        const color = id === 7 ? ['#506323', '#7d7629', '#9d9d3b', '#aac052', '#d5c359'] : green
        for (let j = 0; j < 128; j++) {
          const x = 31 + rand() * 195,
            y = 247 - rand() * 8
          const u = x + (x - 128) * 0.14 + (rand() - 0.5) * 67,
            v = 226 - rand() * (id === 5 ? 145 : 197)
          const cx = lerp(x, u, 0.35),
            cy = v + rand() * 52
          g.beginPath()
          g.moveTo(x, y)
          g.quadraticCurveTo(cx - 2, cy, u, v)
          g.quadraticCurveTo(cx + 3, cy + 14, x + 2, y)
          g.fillStyle = pick(j < 50 ? dark : color)
          g.fill()
        }
        for (let j = 0; j < (id === 6 ? 8 : 5); j++) {
          const x = 62 + rand() * 134,
            u = x + rand() * 43 - 21,
            y = 32 + rand() * 88
          stem(x, 236, x, y + 64, u, y, 2.3, '#706834')
          if (id === 5) leaf(u, y + 12, 4, 22, 0.086, '#74402a')
          else
            for (let i = 0; i < 24; i++)
              leaf(
                u + rand() * 11 - 5.5,
                y + rand() * 31 - 17,
                4,
                1,
                -1.1 + rand(),
                pick(id === 6 ? ['#ebeae0', '#d2cabe', '#eae3bb'] : ['#c4ac6c', '#d3bf79', '#b69f5b'])
              )
        }
      })
    cell(8, () => {
      const pads = g.createRadialGradient(108, 136, 7, 128, 128, 110)
      pads.addColorStop(0, '#92aa5a')
      pads.addColorStop(0.47, '#5f8d40')
      pads.addColorStop(1, '#3f6c3d')
      g.fillStyle = pads
      g.beginPath()
      g.moveTo(128, 128)
      g.arc(128, 128, 113, 0.31, TAU - 0.043)
      g.fill()
      g.strokeStyle = '#9bac5f'
      g.lineWidth = 3
      g.stroke()
      for (let i = 0; i < 24; i++) {
        const a = 0.36 + i * 0.246
        stem(
          128,
          128,
          128 + cos(a + 0.14) * 64,
          128 + sin(a + 0.14) * 64,
          128 + cos(a) * 110,
          128 + sin(a) * 110,
          1.7,
          '#92a754'
        )
      }
    })
    cell(9, () => {
      for (let j = 0; j < 21; j++) {
        const a = (TAU * j) / 21
        leaf(128 + cos(a) * 42, 124 + sin(a) * 28, 70, 24, a, pick(['#ffd2dd', '#f493ac', '#ffd8dc']))
      }
      leaf(128, 128, 31, 28, 0, '#f3b738')
    })
    for (const id of [11, 12])
      cell(id, () => {
        const mids = ['#386128', '#496c29', '#507738', '#637d2d', '#658934']
        for (let i = 0; i < 110; i++) {
          const a = i * 2.4,
            f = Math.sqrt(rand()),
            x = 128 + cos(a) * 101 * f,
            y = 146 + sin(a) * 88 * f
          stem(128, 213, 139 + (x - 128) * 0.73, 164, x, y, 2, '#645238')
          leaf(x, y, 16, 22, a, pick(dark))
          for (let j = 0; j < 21; j++) {
            const b = rand() * TAU,
              m = rand() ** 0.51
            const X = x + cos(b) * 24 * m,
              Y = y + sin(b) * 22 * m
            const palette = Y < y - 8 && y < 155 ? green : Y > y + 7 ? dark : mids
            leaf(X, Y, 4 + rand() * 6, 2 + rand() * 2.9, b, pick(palette))
          }
          if (id === 12 && rand() < 0.25) {
            for (let j = 0; j < 7; j++)
              leaf(
                x + 16 * rand() - 8,
                y - 6 * rand(),
                2.8 + rand() * 2,
                2.3,
                a,
                pick(['#efad96', '#fbde8a', '#e79866'])
              )
          }
        }
      })
    // Alternate cutouts occupy the unused bottom row of the existing sheet.
    // A jointed fan of yellow irises, a lotus seen sideways and its open top.
    cell(13, () => {
      for (let i = 0; i < 84; i++) {
        const x = 53 + rand() * 143
        const dx = (x - 128) * 0.4 + rand() * 46 - 23
        const y = 83 + rand() * 120
        g.fillStyle = pick(i < 35 ? dark : green)
        g.beginPath()
        g.moveTo(x, 251)
        g.quadraticCurveTo(x + dx * 0.7 - 8, y + 35, x + dx, y)
        g.quadraticCurveTo(x + dx * 0.7 + 5, y + 51, x + 4, 251)
        g.fill()
      }
      for (let i = 0; i < 8; i++) {
        const x = 32 + i * 26 + rand() * 13,
          y = 32 + rand() * 92
        stem(128 + (x - 128) * 0.49, 246, x, 156, x, y, 2.7, '#6e8b3e')
        for (let j = 0; j < 5; j++) {
          const a = (j * TAU) / 5 + i * 0.23
          leaf(x + cos(a) * 9, y + sin(a) * 9, 12, 6, a, pick(['#ffdf69', '#ffca29', '#ffe787']))
        }
        leaf(x, y, 5, 4, 0, '#ed881a')
      }
    })
    cell(14, () => {
      stem(128, 250, 123, 214, 128, 175, 6, '#648442')
      for (let i = 0; i < 13; i++) {
        const side = i % 2 === 0 ? 1 : -1
        const v = i / 13
        const angle = PI * 0.5 + side * (1.26 - v * 1.1)
        const petal = g.createLinearGradient(128, 195, 128, 54)
        petal.addColorStop(0, '#cb395a')
        petal.addColorStop(0.5, '#fb8ea8')
        petal.addColorStop(1, '#fff9e7')
        leaf(128 + side * 52 * (1 - v), 165 - v * 49, 71 - v * 12, 23, angle, petal)
      }
      for (let i = 0; i < 5; i++) leaf(128 + (i - 2) * 11, 160, 17, 33, (i - 2) * 0.35, '#ec6287')
    })
    cell(15, () => {
      for (let i = 0; i < 20; i++) {
        const a = (TAU * i) / 20
        leaf(128 + cos(a) * 59, 128 + sin(a) * 59, 58, 14, a, i % 2 ? '#ffe0e5' : '#ee91ac')
      }
      leaf(128, 128, 35, 35, 0, '#ffb13a')
      for (let i = 0; i < 28; i++) leaf(128 + rand() * 38 - 19, 128 + rand() * 38 - 19, 4, 4, 0, '#fff46d')
    })
    cell(10, () => {
      for (let j = 0; j < 64; j++)
        leaf(
          128 + (rand() - 0.5) * 184,
          134 + (rand() - 0.5) * 185,
          9 + rand() * 16,
          5 + rand() * 4,
          rand() * TAU,
          pick(scarlet)
        )
    })
  })
}

// Surveyed against the current road, path, water and trunk polygons with
// at least 3 m of vehicle clearance. Keep the straight eastern walk clear.
export const specimens = [
  // [x,z,metres, 0 willow / 2 red kapok / 3 bauhinia]
  [-12.8, -46.1, 6.2, 0],
  [-13, -120.1, 8, 2],
  [-13, -132.1, 5.8, 0],
  [-32.7, -335.2, 6.8, 0],
  [-43.7, -343.8, 8.4, 2],
  [-52.9, -351.5, 5.9, 3],
  [-63.9, -372.6, 6.9, 0],
  [-91.1, -372.2, 6.3, 3],
  [-88.2, -360.6, 7.1, 3],
  [-83.4, -349.6, 6.6, 3],
  [-73.6, -327.8, 5.1, 0],
  [-74.9, -316.2, 6.2, 0],
  [-90.9, -305.7, 7.2, 2],
  [-102.4, -308.3, 6.8, 0],
  [-123.7, -337.1, 7.1, 3],
  [-144, -350.8, 7.8, 3],
  [-176.3, -367.9, 7.5, 3],
  [-115.1, -266.7, 6.3, 0],
  [-107.5, -244, 7.1, 0],
  [-105.6, -232.2, 8.9, 2],
  [-123.9, -174.1, 5.1, 0],
  [-142.5, -204.6, 6.6, 2],
  [-137.4, -117.4, 6, 0],
  [-120.4, -85.7, 6.9, 0],
  [-128.4, -65.5, 8.2, 2],
  [-104.3, -34.5, 6.7, 0],
  [-164.2, -121.5, 7, 0],
  [-167.7, -64.9, 6.8, 3],
  [-172.5, -111.8, 8.2, 2],
]
export function lakeside(scene, d, solid) {
  const lake = d.shore.find((q) =>
    q.p.some(([x, z]) => Math.abs(x + 14.89) < 0.1 && Math.abs(z + 304.26) < 0.1)
  )
  if (!lake) return
  lakeWalk(scene, d)
  const rand = random(74809),
    atlas = nursery()
  const cards = new Batch(),
    hard = new Batch(),
    contact = new Batch(),
    motion = []
  const pick = (a) => a[Math.floor(rand() * a.length)]
  function patch(id, a, b, c, e, tint, right = 1, top = 0, bottom = 0) {
    const u = (id % 4) * 0.25,
      v = 0.75 - (id >> 2) * 0.25
    cards.quad(a, b, c, e, tint, right * 0.242, 0.242, right > 0 ? u + 0.004 : u + 0.246, v + 0.004)
    motion.push(bottom, bottom, top, top)
  }
  function card(id, x, y, z, w, h, a, tint, top = 0.01, bottom = 0, sag = 0) {
    // Separate nearly coplanar reed cards on the baked shoreline.
    if (staticExterior && y < 0) {
      a += 0.123 * sin(x * 4.153 + z * 2.8 + cards.p.length * 0.972)
      for (let k = cards.p.length - 12; k >= 0 && k >= cards.p.length - 12 * 24; k -= 12) {
        const u = cards.p[k + 3] - cards.p[k],
          v = cards.p[k + 5] - cards.p[k + 2]
        const w0 = hypot(u, v),
          dx = x - cards.p[k] - u * 0.5,
          dz = z - cards.p[k + 2] - v * 0.5
        if (
          hypot(dx, dz) < (w + w0) * 0.57 &&
          Math.abs(dx * v - dz * u) < 0.039 * w0 &&
          Math.abs(sin(a) * u - cos(a) * v) < 0.061 * w0
        )
          a += 0.141
      }
    }
    const u = 0.5 * w * cos(a),
      v = 0.5 * w * sin(a),
      dx = sag * sin(a),
      dz = -sag * cos(a)
    patch(
      id,
      [x - u + dx, y, z - v + dz],
      [x + u + dx, y, z + v + dz],
      [x + u, y + h, z + v],
      [x - u, y + h, z - v],
      tint,
      rand() < 0.5 ? -1 : 1,
      top,
      bottom
    )
  }
  function flat(id, x, y, z, r, a, c) {
    const u = cos(a) * r,
      v = sin(a) * r
    patch(
      id,
      [x - u - v, y, z - v + u],
      [x + u - v, y, z + v + u],
      [x + u + v, y, z + v - u],
      [x - u + v, y, z - v - u],
      c
    )
  }
  function occlude(x, z, r, h) {
    contact.quad([x - r, h, z + r], [x + r, h, z + r], [x + r, h, z - r], [x - r, h, z - r], 0x182210)
  }
  function branch(x, y, z, u, v, w, base, tip, n, c) {
    const p = new T.Vector3(x, y, z),
      q = new T.Vector3(u, v, w)
    const axis = new T.Vector3().subVectors(q, p).normalize()
    const A = new T.Vector3(1, 0, 0).cross(axis).normalize(),
      B = new T.Vector3().crossVectors(axis, A)
    const end = (o, r, i) =>
      o
        .clone()
        .addScaledVector(A, r * cos((i * TAU) / n))
        .addScaledVector(B, r * sin((i * TAU) / n))
        .toArray()
    for (let i = 0; i < n; i++)
      hard.quad(
        end(p, base, i),
        end(p, base, i + 1),
        end(q, tip, i + 1),
        end(q, tip, i),
        c,
        1 / n,
        p.distanceTo(q) * 0.65,
        i / n,
        0.07
      )
  }
  const willows = []
  for (const [x, z, h, id] of specimens) {
    if (solid.at(x, z, 0.36) || solid.parked?.(x, z, 1.1, 0)) continue
    solid.tree(x, z, 0.22)
    if (id === 0) willows.push([x, z, h])
    const willow = id === 0,
      r = h * 0.025,
      wood = pick([0x6d5d48, 0x695949, 0x544938])
    occlude(x, z, 2.45, 0.001)
    branch(x, -0.05, z, x - 0.18, h * 0.36, z + 0.12, r * 1.45, r * 0.79, 6, wood)
    branch(x - 0.18, h * 0.36, z + 0.12, x + 0.18, h * 0.87, z, r * 0.88, 0.044, 4, wood)
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4 + x,
        dist = h * (0.4 - j * 0.041) * (0.88 + rand() * 0.27)
      const u = x + cos(a) * dist,
        v = z + sin(a) * dist,
        Y = h * (0.54 + j * 0.079)
      const midX = lerp(x, u, 0.67),
        midZ = lerp(z, v, 0.67)
      const baseY = Y - h * 0.23
      const f = (baseY / h - 0.36) / 0.51
      const bx = f < 0 ? (-0.18 * baseY) / (h * 0.36) : lerp(-0.18, 0.18, f)
      const bz = f < 0 ? (0.12 * baseY) / (h * 0.36) : lerp(0.12, 0, f)
      branch(x + bx, baseY, z + bz, midX, Y - h * 0.119, midZ, r * 0.57, 0.065, 4, wood)
      branch(midX, Y - h * 0.119, midZ, u, Y, v, 0.067, 0.023, 3, wood)
      const wide = h * (willow ? 0.61 : 0.55),
        tone = pick(id === 2 ? [0xd1987a, 0xc29380, 0xca9887] : [0xeee9d0, 0xe1f0ca, 0xd9d8b2, 0xfff7e5])
      for (let k = 0; k < 2; k++)
        card(id, u, Y - wide * 0.34, v, wide, wide * 0.74, a + k * PI * 0.5, tone, 0.08, 0.041)
      if (willow) {
        for (let k = 0; k < 3; k++) {
          const theta = a - 1.05 + k * 1.05,
            len = h * (0.28 + 0.29 * rand())
          const R = wide * (0.18 + rand() * 0.16)
          card(
            1,
            u + R * cos(theta),
            Y - len,
            v + R * sin(theta),
            wide * 0.46,
            len,
            theta + PI / 2,
            tone,
            0.036,
            0.23,
            0.32
          )
        }
      }
    }
    if (id === 2) flat(10, x, 0.008, z, 1.57, x, 0xe7ceab)
    for (let j = 0; j < 3; j++) card(4, x, 0.008, z, 1.7, 0.56, (j * PI) / 3, 0xbac392, 0.057)
  }
  // Place reeds just inside the actual lake outline. No cuts across bridges
  // or thick vegetation between the eastern path and the library.
  const wet = (x, z) => solid.at(x, z, 0) === '水岸'
  const facets = random(1205)
  function stone(x, z, r) {
    // A broad sunlit crown, tilted strata and a darker submerged course.
    // Use a separate sequence to keep the rest of the planting repeatable.
    const n = 5,
      c = pick([0xa39b89, 0x908879, 0xb2ab99, 0x9f987f, 0x858073])
    const a = rand() * TAU,
      h = r * (0.31 + 0.36 * rand())
    const start = hard.p.length / 3,
      col = new T.Color(c)
    const aspect = 0.72 + 0.23 * facets(),
      scale = 0.47 + 0.3 * facets(),
      tilt = 0.12 + facets() * 0.28
    for (let i = 0; i < n; i++) {
      const ang = a + (i * TAU) / n,
        radius = r * (0.85 + 0.26 * facets()),
        X = radius * cos(ang),
        Z = radius * aspect * sin(ang)
      const y = h * (0.95 + cos(ang - a) * tilt + 0.13 * facets())
      for (let k = 0; k < 2; k++) {
        const u = x + X * (k ? scale : 1) + k * r * 0.09,
          v = z + Z * (k ? scale : 1) + k * r * 0.04
        // Negative U selects the mineral texture. Use a projected UV to
        // avoid a radial pinch where the top triangles meet.
        hard.p.push(u, k ? y : -0.03, v)
        const light = k ? 0.84 + 0.23 * facets() : 0.23
        hard.c.push(col.r * light, col.g * light, col.b * light)
        hard.uv.push(-1 - Math.abs(u * 0.54), v * 0.54 + k * 0.09)
      }
      const u = start + i * 2,
        v = start + 2 * ((i + 1) % n)
      hard.ii.push(u, u + 1, v, v, u + 1, v + 1)
      if (i > 0 && i < n - 1) hard.ii.push(start + 1, v + 1, u + 1)
    }
  }
  function lotus(x, z) {
    for (let j = 0; j < 12; j++) {
      const a = rand() * TAU,
        r = rand() * 1.55,
        u = x + r * cos(a),
        v = z + r * sin(a)
      if (!wet(u, v)) continue
      const size = 0.19 + rand() * 0.29
      flat(8, u, 0.04 + j * 0.002, v, size, a, pick([0xd5ebcf, 0x9fc2a4, 0xe0e4a5]))
      if (j % 5 === 0) {
        const h = 0.19 + rand() * 0.08
        const view = j === 0 ? 9 : 14
        card(view, u, 0.06, v, h, h, a, 0xfff5e4, 0.018)
        card(view, u, 0.06, v, h, h, a + PI / 2, 0xfff5e4, 0.018)
        flat(j === 0 ? 9 : 15, u, 0.06 + h * 0.51, v, h * 0.48, a, 0xffefdc)
      }
    }
  }
  const p = lake.p
  let interval = 5
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      L = hypot(b[0] - a[0], b[1] - a[1])
    if (L < 0.05) continue
    const dx = (b[0] - a[0]) / L,
      dz = (b[1] - a[1]) / L
    // Shore winding is clockwise in projected x/z.
    const nx = dz,
      nz = -dx
    for (; interval < L; interval += 7 + rand() * 12) {
      const x = a[0] + dx * interval,
        z = a[1] + dz * interval
      if (x < -179 || z > -37 || z < -395 || !wet(x + nx, z + nz)) continue
      const east = x > -16.1
      const base = Math.atan2(dz, dx) + (rand() - 0.5) * 0.67
      for (let j = 0; j < 6; j++) {
        const t = (rand() - 0.5) * 5.9,
          s = 0.77 + rand() * 0.64
        const u = x + dx * t + nx * s,
          v = z + dz * t + nz * s
        if (!wet(u, v)) continue
        const color = pick([0xf0d799, 0xc8d998, 0xd9e8c8, 0xc2d293])
        const h = rand() * 0.53 + 0.37,
          reed = pick([4, 4, 5, 5, 6, 7]),
          id = east && j % 3 === 1 && z < -188 ? 13 : reed
        for (let k = 0; k < 2; k++)
          card(
            id,
            u,
            -0.025,
            v,
            h * (k ? 1.01 : 1.7),
            h,
            base + (k * PI) / 2,
            id === 13 ? 0xfffbd7 : color,
            h * 0.104
          )
        if (j < 1) stone(u, v, 0.25 + rand() * 0.36)
      }
      if ((x < -107 && z > -173 && rand() < 0.77) || (east && z < -250 && z > -290 && rand() < 0.67)) {
        lotus(x + nx * 2.63, z + nz * 2.63)
      }
    }
    interval -= L
  }
  // Exclude road and footway polygons including all their holes. A small
  // temporary mask gives a metre-wide clearance without testing every edge
  // against every plant. Reclaimed before the scene finishes loading.
  const cover = document.createElement('canvas'),
    W = 404,
    H = 728
  cover.width = W
  cover.height = H
  const g = cover.getContext('2d')
  g.scale(2, 2)
  g.translate(205, 399)
  g.lineWidth = 1.9
  g.lineJoin = 'round'
  function ring(points) {
    g.moveTo(...points[0])
    for (let i = 1; i < points.length; i++) g.lineTo(...points[i])
    g.closePath()
  }
  for (const q of [...d.walk, ...d.asphalt]) {
    g.beginPath()
    ring(q.p)
    for (const h of q.holes || []) ring(h)
    g.fill('evenodd')
    g.stroke()
  }
  const forbidden = g.getImageData(0, 0, W, H).data
  cover.width = cover.height = 1
  function lawn(x, z) {
    const u = Math.floor((x + 205) * 2),
      v = Math.floor((z + 399) * 2)
    return u >= 0 && u < W && v >= 0 && v < H && !forbidden[4 * (v * W + u) + 3] && !solid.at(x, z, 0.59)
  }
  const bankTint = [0xc1bc85, 0xe6dcaa, 0xbebe9b, 0xadb991, 0xefefc0]
  function shrub(x, z, h, a, t) {
    const w = h * (1.56 + 0.52 * rand())
    // Lean the two leaf sprays away from the centre to keep the crown
    // convex along the waterline. A shallow cap closes it from overhead.
    for (let j = 0; j < 2; j++) card(t, x, -0.055, z, w, h, a + j * PI * 0.5, pick(bankTint), 0.045, 0, 0.12)
    if (h > 0.66) {
      const u = 0.44 * w * cos(a),
        v = 0.44 * w * sin(a),
        y = h * 0.52
      patch(
        t,
        [x - u - v, y - 0.12, z - v + u],
        [x + u - v, y + 0.15, z + v + u],
        [x + u + v, y + 0.16, z + v - u],
        [x - u + v, y - 0.07, z - v - u],
        0xe7e8c4,
        1,
        0.014
      )
    }
    occlude(x, z, w * 0.63, 0.006)
  }
  let carry = 0.29,
    arc = 0
  for (let i = 0; i < p.length; i++) {
    const [ax, az] = p[i],
      [bx, bz] = p[(i + 1) % p.length],
      L = hypot(bx - ax, bz - az)
    if (L < 0.01) continue
    const u = (bx - ax) / L,
      v = (bz - az) / L,
      theta = Math.atan2(v, u)
    for (; carry < L; carry += 0.77 + rand() * 0.72) {
      const x = ax + u * carry,
        z = az + v * carry
      if (x < -193 || x > -26 || z > -41 || z < -390 || !wet(x + v * 0.84, z - u * 0.84)) continue
      const d = arc + carry,
        band = sin(d * 0.111) + 0.43 * sin(d * 0.55) + 0.33 * cos(d * 0.031)
      const bed = 0.46 + 0.18 * rand(),
        r = 0.29 + 0.56 * rand()
      const rx = x + bed * v,
        rz = z - bed * u
      if (band > -0.98 && wet(rx, rz)) {
        stone(rx, rz, r)
        if (rand() < 0.27)
          stone(rx + u * 0.41 + v * 0.28, rz + v * 0.41 - u * 0.28, r * (0.28 + rand() * 0.4))
      }
      if (band > -0.57) {
        const a = theta + (rand() - 0.5) * 0.8
        const h = 0.34 + 0.34 * rand() + 0.22 * band
        const c = pick(bankTint)
        // Soft groundcover hugs the landward lip. Taller clusters stand
        // further back where there is room for a double row of planting.
        const tx = x - v * 0.82,
          tz = z + u * 0.82
        if (lawn(tx, tz)) {
          for (let j = 0; j < 2; j++)
            card(pick([4, 4, 6, 7]), tx, -0.022, tz, 1.35, h * 0.83, a + PI * j * 0.47, c, 0.054)
          occlude(tx, tz, 0.8, 0.002)
        }
        if (band > -0.27) {
          const w = 1.41 + 0.84 * rand(),
            sx = x - w * v,
            sz = z + w * u
          if (lawn(sx, sz)) shrub(sx, sz, h + 0.09, a, cos(d * 0.123) > 0.8 ? 12 : 11)
          if (band > 0.52) {
            const q = 2.63 + rand() * 0.62
            if (lawn(x - q * v, z + q * u)) shrub(x - q * v, z + q * u, h + 0.31, a + 0.94, 11)
          }
        }
      } else if (rand() < 0.27) {
        card(7, x + v * 0.91, -0.06, z - u * 0.91, 0.98, 0.54, theta, 0xdadeb5, 0.064)
      }
    }
    carry -= L
    arc += L
  }
  // Fill gaps in the lower canopy with unequal pendant sprays. Preserve
  // all trunk and collision positions. The inside path has no new trees.
  for (const [x, z, h] of willows) {
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4 + x * 0.25,
        r = h * (0.245 + rand() * 0.15)
      const X = x + r * cos(a),
        Z = z + r * sin(a),
        y = h * (0.55 + rand() * 0.24)
      const w = h * (0.33 + 0.14 * rand()),
        length = Math.min(y - 0.63, h * (0.38 + 0.32 * rand()))
      const c = pick([0xe7d78b, 0xcac67b, 0xd2dfae, 0xa7b17f])
      card(0, X, y - 0.26 * w, Z, w, w * 0.68, a + PI * 0.5, c, 0.085, 0.025)
      card(1, X, y - length, Z, w * 0.83, length, a + PI * 0.5, c, 0.044, 0.23, 0.41)
      card(1, X, y - length * 0.83, Z, w * 0.54, length * 0.89, a + PI * 0.2, c, 0.04, 0.17, 0.28)
    }
  }
  const foliage = new T.MeshLambertMaterial({
    map: atlas,
    vertexColors: true,
    side: T.DoubleSide,
    alphaTest: 0.36,
    emissive: 0x16190b,
  })
  const depth = new T.MeshDepthMaterial({
    map: atlas,
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
    alphaTest: 0.42,
  })
  for (const m of [foliage, depth])
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, d.weather)
      s.vertexShader =
        'attribute float flex; uniform float wind,clock;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
   float gust=clock*1.73+position.z*.34+position.x*.28;
   transformed.xz+=flex*(wind+.22)*vec2(-.42+.61*sin(gust)+.21*sin(gust*2.7),.1+.31*cos(gust*.96));
   // Floating leaf and flower cells rise with the swell. A positive offset
   // keeps the underside above the opaque water even in a strong gust.
   if((uv.y<.25 && uv.x>.50)||(uv.y>.25&&uv.y<.5&&uv.x<.5&&position.y>.03))
    transformed.y+=.009*sin(clock*2.07+position.x*.83-position.z*.94);`
        )
      if (m === foliage)
        s.fragmentShader =
          'uniform float snow,rain;\n' +
          s.fragmentShader
            .replace(
              '#include <color_fragment>',
              `#include <color_fragment>
   // Thin out the very edges of crossed sprays as the camera passes.
   if(vMapUv.y>.5){
    float visible=smoothstep(.075,.34,abs(dot(normalize(vNormal),normalize(vViewPosition))));
    visible*=smoothstep(.88,2.14,length(vViewPosition));
    if(visible<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>visible)discard;
   }
   // Translucent leaf tissue transmits some light on the underside.
   diffuseColor.rgb*=(vMapUv.y>.5?1.16:1.37)*(1.-.2*rain);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.68,.73),snow*.54);`
            )
            .replace(
              '#include <normal_fragment_begin>',
              `#include <normal_fragment_begin>
   normal=normalize(normal+mat3(viewMatrix)*vec3(0.,.73,0.));`
            )
    }
  const leaves = cards.build(scene, foliage, true, true, '团结湖 · 垂柳、木棉、紫荆与浅水植物')
  leaves.geometry.setAttribute('flex', new T.Float32BufferAttribute(motion, 1))
  leaves.customDepthMaterial = depth
  detail(leaves, 196)
  const bark = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map: d.tex.bark })
  bark.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      rain: d.weather.rain,
      snow: d.weather.snow,
      granite: { value: d.tex.concrete },
    })
    s.fragmentShader =
      'uniform float rain,snow; uniform sampler2D granite;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
   bool rock=vMapUv.x<0.;
   if(rock){
    vec3 grain=texture2D(granite,vMapUv).rgb;
    diffuseColor.rgb*=.51+3.05*grain.g;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.63,.69),snow*.67);
   }else{
    vec3 wood=texture2D(map,vMapUv).rgb;
    diffuseColor.rgb*=vec3(.21)+vec3(6.1,6.85,6.8)*wood;
   }
   diffuseColor.rgb*=1.-.29*rain;`
      )
  }
  detail(hard.build(scene, bark, false, true, '团结湖 · 枝干与岸石'), 196)
  const ao = canvasTex(64, 64, (g) => {
    const v = g.createRadialGradient(32, 32, 2, 32, 32, 32)
    v.addColorStop(0, 'rgba(18,26,6,.57)')
    v.addColorStop(0.4, 'rgba(26,32,9,.28)')
    v.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = v
    g.fillRect(0, 0, 64, 64)
  })
  detail(
    contact.build(
      scene,
      new T.MeshBasicMaterial({ map: ao, transparent: true, depthWrite: false }),
      false,
      false,
      '团结湖 · 树荫'
    ),
    85
  )
}

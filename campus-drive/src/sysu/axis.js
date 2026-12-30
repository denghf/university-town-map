import { readingRooms } from './library.js'
import { court } from './libraryLayout.js'
import { Stone, tau } from './kit.js'
import { statue, library } from './geo.js'
import { curtain } from './materials.js'
import { random } from '../geometry.js'
const { sin, cos, PI } = Math

export function memorial(kit) {
  const name = '逸仙大道 · 纪念像'
  const base = new Stone(),
    metal = new Stone(),
    grass = new Stone()
  const [x, z] = statue
  for (const [y, h, w, c] of [
    [0.05, 0.16, 4.1, 0x92847a],
    [0.21, 0.18, 3.78, 0xe2d6c3],
    [0.39, 0.16, 3.34, 0xb7a89c],
    [0.55, 0.21, 2.58, 0x876e62],
    [0.76, 1.88, 2.18, 0x93786c],
    [2.64, 0.19, 2.49, 0xc5b2a2],
    [2.83, 0.16, 2.3, 0x725c52],
  ])
    base.box(x, y + h / 2, z, w, h, w * 0.81, c)
  kit.text('孙中山先生像', x, 1.8, z - 0.885, 1.85, 0.67, PI, {
    color: '#f3d697',
    font: '700 85px "Kaiti SC",serif',
  })
  const bronze = 0x41473a,
    patina = 0x69725c
  // Fixed cast-bronze memorial in the central lawn.
  for (const s of [-1, 1]) {
    metal.sphere(x + s * 0.268, 3.078, z - 0.04, 0.307, 0.217, 0.61, bronze)
    metal.beam([x + s * 0.274, 3.08, z + 0.04], [x + s * 0.19, 4.39, z], 0.145, bronze, 10, 0.236)
    metal.beam([x + s * 0.475, 5.38, z], [x + s * 0.576, 4.84, z - 0.06], 0.154, bronze, 10, 0.128)
    metal.beam([x + s * 0.57, 4.84, z - 0.06], [x + s * 0.43, 4.33, z - 0.22], 0.13, bronze, 10, 0.09)
    metal.sphere(x + s * 0.438, 4.26, z - 0.216, 0.2, 0.318, 0.23, patina)
  }
  const levels = [
    [4.081, 0.477, 0.326],
    [4.65, 0.431, 0.276],
    [5.35, 0.529, 0.301],
    [5.51, 0.41, 0.234],
    [5.61, 0.179, 0.168],
  ]
  for (let j = 1; j < levels.length; j++) {
    const p = (k, a) => [x + sin(a) * levels[k][1], levels[k][0], z + cos(a) * levels[k][2]]
    for (let i = 0; i < 16; i++)
      metal.quad(
        p(j - 1, (i * tau) / 16),
        p(j - 1, ((i + 1) * tau) / 16),
        p(j, ((i + 1) * tau) / 16),
        p(j, (i * tau) / 16),
        i % 3 ? bronze : 0x484d41
      )
  }
  metal.cyl(x, 5.5, z, 0.142, 0.18, 0.338, bronze)
  metal.sphere(x, 5.91, z - 0.05, 0.472, 0.633, 0.525, bronze, 16, 10)
  metal.sphere(x, 5.901, z - 0.291, 0.102, 0.161, 0.122, patina, 7, 6)
  metal.sphere(x, 6.096, z, 0.48, 0.307, 0.46, 0x2b342d)
  for (let j = 0; j < 5; j++) metal.sphere(x, 5.36 - 0.237 * j, z - 0.296, 0.049, 0.051, 0.055, patina)
  for (let j = 0; j < 36; j++)
    grass.sphere(
      x + 3.4 * sin((tau * j) / 36),
      0.42,
      z + 3.4 * cos((tau * j) / 36),
      0.73,
      0.81,
      0.71,
      j % 2 ? 0x587331 : 0x465e25
    )
  base.ring(x, z, 3.86, 0.16, 0.101, 0xe1d2ae)
  base.ring(x, z, 6.7, 0.16, 0.101, 0x806958)
  kit.finish(base, name, 'masonry', 950)
  kit.finish(metal, name, 'metal', 640)
  kit.finish(grass, name, 'masonry', 410)
}

export function eastLibrary(kit) {
  const { x: X, z: Z, steps, run, top } = library
  const name = '东校园图书馆'
  const clay = new Stone(),
    frame = new Stone(),
    glazing = new Stone(),
    skin = new Stone(),
    pier = new Stone(),
    windows = new Stone(),
    detail = new Stone(),
    garden = new Stone()
  const lit = new Stone(),
    windowLight = new Stone(),
    curtainWall = new Stone(),
    stripe = new Stone(),
    flooring = new Stone()
  const brick = 0xa96048,
    ivory = 0xe7e1d4,
    steel = 0x9caa9f,
    turquoise = 0x305862,
    win = 0x233942
  const at = (x, y, z) => [X + x, y, Z + z]
  function box(b, x, y, z, w, h, d, c, a = 0) {
    b.box(X + x, y, Z + z, w, h, d, c, a)
  }
  // Split the side and rear stacks around the central skylight and courtyard.
  for (const s of [-1, 1]) {
    box(frame, s * 28.7, 31.15, 44.04, 33.57, 0.36, 80.6, 0xbebfba)
    box(skin, s * 44.3, 15.652, 1.956, 2.4, 31.292, 3.912, brick)
    box(clay, s * 45.354, 15.649, 7.514, 0.417, 31.307, 7.516, 0xfaebe0)
    box(clay, s * 26.56, 2.25, 3.98, 33.07, 4.48, 5.26, 0xfbeee0)
    // Curved porcelain wings use a quadratic bow and five double rows of
    // real recessed-looking windows, matching the axis view of the library.
    const side = (d) => [X + s * (10.97 + d * 30.33), Z + 0.58 + 2.81 * (1 - d) ** 2]
    const n = 19
    for (let j = 0; j < n; j++) {
      const a = side(j / n),
        b = side((j + 1) / n)
      const bar = (t, y, w, h, c, off = 0, extra = 0.007) => t.bar(a, b, y, w, h, c, -s * off, extra)
      bar(j % 5 > 1 ? windowLight : glazing, 6.825, 0.39, 3.55, win, 0, 0.014)
      bar(skin, 18.293, 0.52, 19.19, 0xeeeae1, 0, 0.008)
      bar(frame, 8.58, 0.74, 0.45, steel, 0, 0.028)
      for (let k = 0; k < 5; k++) {
        const y = 10.1 + k * 3.86
        for (let row = 0; row < 2; row++) {
          const h = y + row * 1.23
          const A = side((j + 0.19) / n),
            B = side((j + 0.81) / n)
          windows.bar(A, B, h, 0.056, 0.94, 0x7b8585, -s * 0.275, 0.042)
          const code = (13 * j + 23 * k + 3 * Math.floor(j / 4) + s * 6 + row + 146) % 21
          const glass = code < 8 ? lit : code > 16 ? windowLight : windows
          glass.bar(
            A,
            B,
            h - 0.07,
            0.035,
            0.747,
            code > 16 ? 0x426771 : code < 5 ? 0x405862 : win,
            -s * 0.312,
            -0.037
          )
          detail.bar(A, B, h + 0.438, 0.15, 0.091, ivory, -s * 0.353, 0.084)
          detail.bar(A, B, h - 0.469, 0.15, 0.08, 0xc8c6bf, -s * 0.355, 0.08)
        }
        if (k < 4) bar(detail, y + 2.493, 0.052, 0.042, 0xacaba3, 0.274, -0.15)
      }
      bar(detail, 28.018, 0.76, 0.307, 0xf0ebdf, 0.02)
      detail.box(a[0] + s * 0.031, 18.392, a[1] - 0.284, 0.031, 19.04, 0.066, 0xc8c5bb)
      detail.box(a[0], 6.53, a[1] - 0.209, 0.068, 3.6, 0.1, 0x859796)
    }
    box(glazing, s * 42.03, 17.35, 1.3, 1.77, 20.1, 0.32, win)
    for (let j = 0; j < 8; j++) box(frame, s * 42.04, 7.55 + 2.7 * j, 1.08, 1.92, 0.133, 0.21, steel)
    pier.cyl(X + s * 10.44, 4.6, Z + 1.31, 0.86, 0.86, 25.86, ivory, 24)
    pier.cyl(X + s * 10.44, 30.43, Z + 1.31, 1.48, 0.86, 1.088, ivory, 24)
    for (let k = 0; k < 10; k++)
      pier.cyl(X + s * 10.44, 5.25 + k * 2.58, Z + 1.31, 0.868, 0.868, 0.036, 0xa9aa9f, 20)
    // Paired stair flights with a planted central island and continuous rails.
    for (let j = 0; j < steps; j++) {
      const y = (top * (j + 1)) / steps,
        z = -run - 3.3 + (run * (j + 0.5)) / steps
      box(frame, s * 8.66, y / 2, z, 11.52, y, run / steps, 0xc2b193)
      box(detail, s * 8.63, y + 0.007, z - 0.19, 11.6, 0.015, 0.035, 0xe5dabc)
      for (const dx of [2.67, 14.65])
        box(clay, s * dx, (y + 0.65) / 2, z, 0.46, y + 0.65, run / steps, 0xe6c5ae)
    }
    for (const dx of [2.67, 14.65]) {
      for (let j = 0; j <= 7; j++)
        detail.cyl(
          X + s * dx,
          (top * j) / 7 + 0.51,
          Z - 3.3 - run + (run * j) / 7,
          0.034,
          0.044,
          0.54,
          steel,
          7
        )
      detail.beam(at(s * dx, 1, -3.3 - run), at(s * dx, top + 1, -3.3), 0.068, steel, 8)
    }
  }
  // Red frame and circular cut-out in the projecting canopy.
  box(frame, 0, 2.34, 3.07, 30.1, 4.68, 12.74, 0xbc765d)
  box(clay, 0, 32.03, 0.15, 91.99, 1.59, 1.68, 0xfbe8da)
  const roof = {
    p: [
      [-45.33, 0.98],
      [-45.33, 84.51],
      [45.33, 84.51],
      [45.33, 0.98],
    ].map(([x, z]) => [x + X, z + Z]),
    holes: [],
  }
  for (const [a, b, r] of [
    [0, 4.418, 3.139],
    [0, 21.91, 6.361],
  ])
    roof.holes.push(
      Array.from({ length: 48 }, (_, i) => [X + a + sin((tau * i) / 48) * r, Z + b + cos((tau * i) / 48) * r])
    )
  roof.holes.push(court.map(([x, z]) => [x + X, z + Z]))
  skin.prism(roof, 31.29, 32.063, 0x884c38, 0xb7a995)
  skin.border({ p: roof.p }, 32.275, 0.39, 0.51, 0xaa6549)
  for (const hole of roof.holes) skin.border({ p: hole }, 32.297, 0.233, 0.517, 0x94614a)
  for (const s of [-1, 1])
    for (let j = 0; j < 5; j++) {
      box(frame, s * 30, 32.65, 19 + j * 11, 9.6, 1.19, 4.49, 0xb6ae9f)
      for (let m = 0; m < 3; m++)
        pier.cyl(X + s * 30 + (m - 1) * 2.83, 33.24, Z + 19 + j * 11, 1.01, 1.01, 0.132, 0x545959, 12)
    }
  // Curtain wall with open entrance into a walkable atrium, framed by mullions.
  box(glazing, 0, 18.58, 8.87, 21.11, 20.32, 0.24, turquoise)
  // The glazing reads as a series of floors even from the north entrance.
  // At night light comes through the reading bays and behind the columns.
  curtainWall.quad(
    at(10.44, 8.61, 8.739),
    at(-10.44, 8.61, 8.739),
    at(-10.44, 28.67, 8.739),
    at(10.44, 28.67, 8.739),
    0xe1faf7
  )
  for (const s of [-1, 1]) box(glazing, s * 6.89, 6.61, 8.87, 7.98, 3.84, 0.16, 0x37535c)
  for (let i = -5; i <= 5; i++) box(frame, i * 1.91, 18.54, 8.68, 0.103, 20.24, 0.12, steel)
  for (let j = 0; j <= 5; j++) {
    box(frame, 0, 8.51 + j * 4.025, 8.617, 21.03, 0.23, 0.24, steel)
    if (j < 5) {
      box(frame, 0, 9 + j * 4.025, 8.603, 20.89, 0.67, 0.089, 0x407573)
      box(detail, 0, 9.73 + j * 4.025, 8.653, 20.89, 0.065, 0.117, 0x527374)
      box(stripe, 0, 9.322 + j * 4.025, 8.543, 20.83, 0.042, 0.05, 0xc6e3d6)
    }
  }
  for (const s of [-1, 1]) box(frame, s * 2.83, 6.54, 8.68, 0.14, 3.79, 0.28, steel)
  box(frame, 0, 7.83, 8.584, 5.57, 1.24, 0.206, 0x555a53)
  kit.text('图书馆', X, 7.83, Z + 8.478, 5.16, 1.07, PI, {
    color: '#ffebc6',
    font: '700 98px "Kaiti SC",serif',
  })
  // Abstract architectural medallion above the glazing.
  detail.beam(at(0, 26.32, 8.338), at(0, 26.32, 8.773), 1.308, 0x30665a, 48)
  for (let j = 0; j < 32; j++) {
    const q = (i, r) => at(sin((i * tau) / 32) * r, 26.32 + cos((i * tau) / 32) * r, 8.337)
    detail.beam(q(j, 1.22), q(j + 1, 1.22), 0.056, ivory, 5)
    if (j % 2 === 0) detail.beam(q(j, 0.9), q(j, 1.1), 0.034, ivory, 5)
  }
  kit.text('中大', X, 26.32, Z + 8.335, 1.67, 1.22, PI, {
    color: '#ede9d4',
    font: '700 98px "Songti SC",serif',
  })
  // Backfill and cap the inclined central planter between the two flights.
  for (let j = 0; j < steps; j++) {
    const h = (top * (j + 1)) / steps,
      z = -run - 3.3 + ((j + 0.5) * run) / steps
    box(frame, 0, h / 2, z, 5.14, h + 0.025, run / steps + 0.002, 0x473a2a)
  }
  for (const s of [-1, 1]) {
    box(skin, s * 12.87, 6.72, 4.4, 4.125, 4.1, 2, 0x74402d)
    box(frame, s * 10.77, 6.81, 6.74, 0.23, 4.26, 5.46, ivory)
    box(windowLight, s * 6.7, 6.67, 8.72, 7.68, 3.82, 0.06, 0x3b5d61)
  }
  const rng = random(2727)
  for (let i = 0; i < 76; i++) {
    const x = (rng() - 0.5) * 4.38,
      z = -3.83 - rng() * 10.73,
      y = ((z + run + 3.3) / run) * top
    garden.sphere(
      X + x,
      y + 0.51,
      Z + z,
      0.46 + rng() * 0.74,
      0.66 + rng() * 0.88,
      0.82,
      i % 5 ? 0x426425 : 0x8c9f39,
      7,
      4
    )
  }
  // Riser lights, handrail brackets, recessed colonnades and paver joints.
  for (const s of [-1, 1]) {
    for (let j = 0; j < steps; j++) {
      const y = (top * (j + 1)) / steps,
        z = -run - 3.3 + (run * j) / steps
      if (j % 4 === 1)
        for (const u of [3.26, 14.09]) {
          box(stripe, s * u, y - 0.071, z - 0.008, 0.526, 0.052, 0.022, 0xffcd89)
          kit.glint(X + s * u, y - 0.071, Z + z - 0.045, 0.783)
        }
    }
    for (let j = 0; j < 13; j++) {
      const x = s * (15.64 + j * 2.08)
      box(frame, x, 2.314, 0.734, 0.459, 4.616, 1.187, 0xb8664d)
      box(frame, x, 4.53, 0.342, 2.09, 0.311, 1.032, 0x9c5d4a)
      if (j !== 12) {
        box(windowLight, x + s * 1.04, 2.12, 1.219, 1.76, 3.83, 0.29, 0x29383c)
        box(detail, x + s * 1.04, 2.034, 1.034, 0.073, 3.65, 0.136, 0x6f7677)
        box(stripe, x + s * 1.04, 4.342, 0.682, 1.07, 0.092, 0.317, 0xffd8a8)
      }
    }
    box(stripe, s * 20.3, 8.811, 2.49, 15.95, 0.092, 0.083, 0xffeac1)
    box(frame, s * 5.306, 8.491, 7.694, 10.62, 0.184, 2.1, 0xcecec6)
    for (let j = 0; j < 3; j++) {
      const x = s * (4.22 + 2.11 * j)
      stripe.cyl(X + x, 8.319, Z + 7.787, 0.217, 0.217, 0.096, 0xffe5b8, 14)
      kit.glint(X + x, 8.256, Z + 7.791, 1.19)
    }
  }
  for (let j = 0; j < 23; j++) box(flooring, 0, top + 0.055, 9.596 + j * 1.06, 21.67, 0.015, 0.019, 0xafa396)
  for (let j = -9; j <= 9; j++) box(flooring, j * 1.189, top + 0.059, 21.2, 0.021, 0.016, 24.02, 0xb2a69b)
  for (const r of [4.123, 4.457, 5.14]) flooring.ring(X, Z + 25, r, 0.087, top + 0.052, 0x98856e)
  readingRooms(kit)
  for (const [b, k, r, label] of [
    [clay, 'brick', 1950, '陶砖翼楼'],
    [frame, 'masonry', 2000, '结构与双阶'],
    [glazing, 'glass', 2000, '中央玻璃幕墙'],
    [skin, 'masonry', 2100, '弧形双翼与天窗'],
    [pier, 'masonry', 680, '廊柱与屋面设备'],
    [windows, 'glass', 850, '窗洞'],
    [detail, 'metal', 219, '窗框与栏杆'],
    [garden, 'masonry', 290, '阶前花池'],
    [lit, 'reading', 788, '开灯阅览室'],
    [windowLight, 'litGlass', 908, '底层通廊与侧窗'],
    [curtainWall, curtain(kit), 1950, '阅览层透光幕墙'],
    [stripe, 'lamp', 352, '台阶与层间灯带'],
    [flooring, 'hall', 136, '大堂水磨石拼花'],
  ])
    kit.finish(b, name, k, r, true, label)
}

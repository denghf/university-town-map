// Registration dimensions follow src/sports.js. Add reveals, seating and
// lighting within the existing stands instead of replacing the playing area.
const { sin, cos, PI, abs } = Math
const pearl = 0xe8e6dc,
  blue = 0x34516a,
  steel = 0x59737d,
  bronze = 0xb98253

function culture(frame) {
  // Five equal mullion subdivisions between each of the existing concrete
  // supports. Return the fascia around the two distinct radii.
  for (const side of [1, -1]) {
    const r = side === 1 ? 45 : 39.5,
      x = side === 1 ? -401 : -419,
      z = side === 1 ? -668 : -679
    const step = 1.52 / 35
    for (let i = 0; i < 35; i++) {
      const angle = (i - 17) * step
      const nx = side * cos(angle),
        nz = sin(angle)
      const { panel, lamp, box } = frame(x + r * nx, z + r * nz, nx, nz)
      for (const y of [8, 13.5]) {
        panel(0, y + 0.15, 3.03, (r + 3) * step, 0.203, steel)
        lamp(0, y - 0.055, 2.94, (r + 3) * step - 0.065)
      }
      for (const y of [4.29, 6.68, 9.56, 12.08]) {
        panel(0, y, 0.055, r * step, 0.081, pearl)
      }
      if (i % 2 === 0) box(0, 8.21, 0.132, 0.08, 10.44, 0.262, pearl)
    }
  }
  // The two east-facing porticoes sit on the raised terrace. Their stair
  // flights and existing glass entrances remain at the original world height.
  for (const z of [-659, -718]) {
    const { box, plaque, lamp, panel } = frame(-354.1, z, 1, 0)
    for (let i = -4; i <= 4; i++) box(i, 6.383, 3.04, 0.112, 0.267, 5.87, steel)
    for (let i = -1; i <= 1; i++) lamp(i * 3.34, 6.238, 5.85, 2.84, 0.15)
    for (const side of [-1, 1]) {
      box(side * 5.46, 4.72, 4.91, 0.5, 3.31, 0.49, steel)
      panel(side * 5.46, 4.98, 5.163, 0.122, 2.18, 0xffdfa7, 'lamp')
    }
    plaque(0, 6.914, 6.17, 5.09, 'centre', pearl)
  }
  const { panel, box } = frame(-319, -689, 1, 0)
  // Inset lines in the terrace raking wall echo the existing lawn letters.
  for (let i = -6; i <= 6; i++) {
    panel(i * 3.1, 2.84, 0.32, 0.081, 0.27, pearl)
    box(i * 3.1, 3.065, 0, 0.72, 0.108, 0.19, pearl)
  }
}

function sportsBay(front, u, w, y, cell) {
  const { panel, box, lamp } = front
  panel(u, y, 0, w, 3.27, 0xcddee3, cell)
  for (const t of [-0.5, -0.166, 0.166, 0.5]) {
    panel(u + t * w, y, 0.018, 0.084, 3.31, steel)
  }
  box(u, y + 0.92, 0.058, w + 0.11, 0.115, 0.126, pearl)
  panel(u, y - 0.41, 0.028, w, 0.065, bronze)
  lamp(u, y + 1.52, 0.134, w - 0.37)
}

function track(frame) {
  const apron = frame(-600.44, -685, 1, 0)
  const { box, lamp, panel, plaque } = apron
  for (let i = -8; i <= 8; i++) {
    const u = i * 8.5
    sportsBay(apron, u, 4.97, 1.96, 'arcade')
    // Each overhang flood is mounted behind the existing front row line.
    box(u, 3.785, 4.47, 4.3, 0.143, 0.42, steel)
    lamp(u, 3.706, 4.61, 3.92, 0.243)
  }
  for (let i = -3; i <= 3; i++) {
    const u = i * 16.25
    // The edge valance and return match the tensile roof's shallow scallop.
    const y = 19.4 + (3 - abs(i)) * 0.53 - 4.8
    for (let j = -3; j < 3; j++) {
      const v = (j + 0.5) / 3
      const h = y + 0.5 * v * v
      box(u + v * 8.125, h - 0.12, 7.37, 2.73, 0.257, 0.19, pearl)
      lamp(u + v * 8.125, h - 0.217, 7.47, 2.6, 0.103)
    }
    for (const dy of [10.37, 11.52]) panel(u, dy, -4.4, 15.82, 0.104, pearl)
  }
  // Preserve the white GDUT seat mosaic. Only the outer blocks and
  // short returns carry the seat relief across the original terraces.
  for (let j = 0; j < 13; j++) {
    const y = 4.64 + j * 0.404
    const v = 4.872 - 0.86 * j
    for (let i = -2; i <= 2; i++) {
      const u = 29.5 * i
      if (abs(i) === 2 || j <= 2 || j >= 10) {
        const color = [0x389ed1, 0x32b7ab, 0xdc6347, 0x32b7ab, 0x389ed1][i + 2]
        for (let k = -2; k <= 2; k++) panel(u + k * 5.56, y, v, 5.54, 0.305, color, 'seats')
      }
      if (i !== 2) panel(u + 14.75, y - 0.135, v, 1.414, 0.125, pearl)
    }
  }
  for (const i of [-2, -1, 0, 1, 2]) {
    const u = i * 29.5
    box(u, 4.68, 5.775, 27.93, 0.52, 0.112, blue)
    lamp(u, 4.484, 5.84, 27.7)
    for (let j = -4; j <= 4; j++) panel(u + 3.1 * j, 4.68, 5.844, 0.04, 0.443, pearl)
  }
  plaque(0, 4.91, 5.955, 4.67, 'track', pearl)
}

function gym(frame) {
  // Glazed portals on all four sides. The east and west overhangs are
  // shallower than those above the central north and south entrances.
  for (let i = 0; i < 4; i++) {
    const nx = sin((i * PI) / 2),
      nz = cos((i * PI) / 2)
    const d = i % 2 ? 44.874 : 45.874
    const front = frame(-741.6 + nx * d, -725 + nz * d, nx, nz)
    const { panel, box, lamp, plaque } = front
    for (let k = -5; k <= 5; k++) {
      const u = k * 8.5
      sportsBay(front, u, 6.467, 2.58, 'arcade')
      panel(u, 4.49, 0.026, 6.46, 0.43, steel)
      if (abs(k) < 5) {
        box(u, 16.056, 42.16 - d, 0.14, 2.437, 0.243, steel)
        panel(u + 4.24, 16.58, 42.039 - d, 8.33, 0.078, pearl)
      }
    }
    const edge = i % 2 ? 2.17 : 3.17
    box(0, 4.74, edge / 2, 19.86, 0.219, edge + 0.13, blue)
    for (let j = -6; j <= 6; j++) box(j * 1.576, 4.618, edge / 2, 0.157, 0.208, edge + 0.056, bronze)
    lamp(0, 4.521, edge + 0.039, 19.87, 0.13)
    plaque(0, 5.294, edge + 0.19, 5.42, 'gym', pearl)
    for (let k = -5; k <= 5; k++) {
      panel(k * 8.55, 17.8, 48.547 - d, 8.31, 0.239, steel)
      lamp(k * 8.55, 17.573, 48.556 - d, 7.87)
    }
  }
}

function cricket(frame, p) {
  const X = p.map((v) => v[0]),
    Z = p.map((v) => v[1])
  const x = (Math.min(...X) + Math.max(...X)) / 2,
    z = (Math.min(...Z) + Math.max(...Z)) / 2
  for (const [a, b, n, h] of [
    [0.26, 1.31, 20, 5],
    [2.99, 4.85, 34, 9],
  ]) {
    const span = (b - a) / n
    for (let i = 0; i < n; i++) {
      const angle = a + (i + 0.5) * span,
        nx = cos(angle),
        nz = sin(angle)
      const { panel, box, lamp, plaque } = frame(x + nx * 86, z + nz * 86, -nx, -nz)
      const Y = 5.3 + h * sin((PI * (i + 0.5)) / n)
      // Short straight segments follow the existing curved windscreen.
      for (const y of [3.49, Y - 1.14]) panel(0, y, -0.812, span * 87, 0.159, pearl)
      box(0, Y + 1.784, 9.9, span * 76 + 0.046, 0.413, 0.186, pearl)
      lamp(0, Y + 1.614, 10.005, span * 76 - 0.092)
      for (let j = 0; j < 8; j++) {
        const radius = 78.5 + j * 1.07
        const v = 86 - radius + 0.576
        const y = 0.338 + j * 0.37
        if (i % 5) panel(0, y, v, span * radius - 0.046, 0.377, 0xec884c, 'seats')
        else panel(0, y + 0.154, v, span * radius - 0.024, 0.088, pearl)
      }
      if (i === Math.floor(n * 0.5)) plaque(0, 4.62, -0.47, 4.65, 'cricket')
    }
  }
}

export function sportsDetails(site, sports) {
  const byId = new Map(sports.map((obj) => [obj.id, obj]))
  if (byId.has('1377166797')) site('09', '文化活动中心', culture, 186)
  if (byId.has('316015526')) {
    site('10', '中心田径场', track, 174)
    site('11', '体育馆', gym, 184)
  }
  const oval = byId.get('1365879118')
  if (oval) site('12', '板球场', (frame) => cricket(frame, oval.p), 179)
}

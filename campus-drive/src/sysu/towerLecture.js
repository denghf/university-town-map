// B625. The blue seats, roller blinds, projection wall, front tables and
// lectern follow the character of public college event photos. The floor
// plan, exact count and aisle widths are a navigable interpretation.

const blue = 0x2c4eaa,
  ocean = 0x324f96,
  ink = 0x162847,
  beech = 0xdeb074,
  black = 0x262829,
  wood = 0x723e22,
  grey = 0x777d83,
  steel = 0xaaada8,
  ivory = 0xfff6dc,
  white = 0xe7e3db
function screen(g, x, y, v) {
  const b = g.items,
    f = g.fine
  b.box(x, y + 2.21, v, 9.818, 2.537, 0.17, ink)
  b.box(x, y + 2.191, v + 0.083, 9.647, 2.331, 0.06, 0x23463f)
  b.box(x - 0.881, y + 2.248, v + 0.168, 4.696, 2.648, 0.191, white)
  b.box(x - 0.881, y + 2.241, v + 0.281, 4.434, 2.384, 0.048, 0xfff3d4)
  g.tag('材料科学与工程学院', x - 0.881, y + 2.412, v + 0.307, 3.817, 1.126, 0, {
    color: '#773329',
    sub: '广州校区东校园   /   B625',
  })
  b.box(x - 0.881, y + 3.609, v + 0.237, 5.027, 0.181, 0.223, 0xbfbeb3)
  for (const j of [-1, 1]) {
    b.box(x - 0.881 + 2.306 * j, y + 2.238, v + 0.287, 0.067, 2.677, 0.061, black)
    b.box(x + 4.444 * j, y + 3.447, v + 0.166, 0.408, 0.831, 0.401, black)
    f.beam([x + 4.444 * j, y + 3.32, v + 0.337], [x + 4.444 * j, y + 3.32, v + 0.394], 0.152, ink, 12)
  }
  f.box(x - 0.881, y + 0.941, v + 0.285, 4.691, 0.088, 0.097, black)
  b.box(x - 0.881, y + 3.922, v + 4.739, 0.118, 0.591, 0.137, steel)
  b.box(x - 0.881, y + 3.681, v + 4.698, 0.576, 0.218, 0.517, white)
  f.beam([x - 0.733, y + 3.711, v + 4.403], [x - 0.733, y + 3.711, v + 4.515], 0.082, 0x34525e, 12)
}
function podium(g, x, y, v) {
  const b = g.items,
    m = g.metal
  b.box(x, y + 0.49, v, 1.404, 0.973, 0.784, wood)
  b.box(x, y + 0.948, v, 1.735, 0.129, 1.021, 0x4d2c1f)
  b.box(x, y + 0.562, v + 0.399, 1.201, 0.64, 0.068, 0x79432c)
  g.tag('B625', x, y + 0.531, v + 0.435, 1.101, 0.33, 0, { color: '#fff6cc' })
  b.box(x - 0.173, y + 1.241, v - 0.027, 0.133, 0.518, 0.151, steel)
  b.box(x - 0.178, y + 1.476, v - 0.043, 0.874, 0.51, 0.082, black)
  m.beam([x + 0.52, y + 0.947, v + 0.241], [x + 0.491, y + 1.444, v - 0.162], 0.018, grey, 7)
  m.beam([x + 0.49, y + 1.429, v - 0.134], [x + 0.488, y + 1.498, v - 0.227], 0.041, black, 7)
}
function seats(g, x, y, v) {
  const b = g.items,
    m = g.fine
  b.box(x, y + 0.353, v, 2.333, 0.163, 0.286, black)
  for (const s of [-1, 1]) {
    b.box(x + 0.831 * s, y + 0.191, v, 0.089, 0.382, 0.103, black)
    b.box(x + 0.831 * s, y + 0.041, v, 0.138, 0.057, 0.532, black)
  }
  for (let j = -1.5; j < 2; j++) {
    const u = x + j * 0.591
    b.box(u, y + 0.476, v, 0.514, 0.146, 0.471, blue)
    b.box(u, y + 0.849, v + 0.228, 0.529, 0.691, 0.123, ocean)
    m.box(u, y + 1.036, v + 0.217, 0.531, 0.258, 0.162, blue)
    m.box(u, y + 0.807, v + 0.303, 0.462, 0.338, 0.049, ink)
    m.box(u + 0.268, y + 0.537, v + 0.047, 0.047, 0.342, 0.389, black)
    m.box(u + 0.266, y + 0.714, v + 0.024, 0.074, 0.063, 0.397, beech)
  }
}
export function teachingRoom(g, q, y) {
  const b = g.items,
    m = g.metal
  for (const p of q.items) {
    const x = p.x,
      v = -p.z
    if (p.type === 'lectern') podium(g, x, y, v)
    else if (p.type === 'whiteboard') screen(g, x, y, v)
    else if (p.type === 'blue') seats(g, x, y, v)
    else {
      b.box(x, y + 0.784, v, 3.436, 0.11, 0.68, beech)
      b.box(x, y + 0.501, v + 0.279, 3.273, 0.499, 0.082, 0xd5c5a8)
      for (let j of [-1, 1]) {
        m.box(x + 1.356 * j, y + 0.411, v, 0.082, 0.672, 0.134, steel)
        m.box(x + 1.356 * j, y + 0.071, v, 0.132, 0.103, 0.591, steel)
        for (const s of [-1, 1])
          m.beam(
            [x + 1.31 * j, y + 0.049, v + s * 0.232],
            [x + 1.401 * j, y + 0.049, v + s * 0.232],
            0.055,
            black,
            8
          )
      }
    }
  }
  for (let j = 0; j < 7; j++) {
    const x = q.x + 5.222,
      z = -q.z + (j - 3) * 2.484
    b.box(x, y + 2.414, z, 0.195, 2.328, 2.448, 0xb8b9b4)
    b.box(x - 0.065, y + 1.274, z, 0.171, 0.081, 2.444, grey)
    m.box(x - 0.073, y + 3.662, z, 0.174, 0.214, 2.447, white)
  }
  for (let j = 0; j < 7; j++)
    for (let u of [-3.672, 0, 3.672]) {
      const x = q.x + u,
        z = -q.z + 2.407 * (j - 3)
      b.box(x, y + 4.016, z, 0.733, 0.238, 1.291, white)
      g.light.box(x, y + 3.896, z, 0.648, 0.063, 1.21, ivory)
    }
}

import { spines, chair } from './books.js'
import { riverGallery } from './riverGallery.js'
import { pavilion, face } from './pavilion.js'
import { frame } from './hallPlan.js'
import { board } from './collegeShell.js'
import { riverVenue as v, riverObjects, riverFrame as axis } from './riverPlan.js'
import { indoorMesh } from './indoorMesh.js'
import { riverRooms } from './riverRooms.js'
import { shopGlass } from './materials.js'
import { floorFinish } from './floorFinish.js'

const { PI, ceil, atan2, cos, sin } = Math
const { x: X, z: Z, h, levels } = v.layout
const bronze = 0x8f7253,
  plaster = 0xe9dec6,
  green = 0x2c524b,
  metal = 0x647479,
  wood = 0x916649
const sides = [-1, 1]
function glass(g) {
  const { lobby, panes, trim } = g
  for (const p of v.windows) {
    const w = p.width,
      f = face(p.x, p.z, -p.a),
      y = p.level * h
    const outer = p.key === 'river' || p.key === 'bridge'
    const a = y + (outer ? 0.316 : 0.711)
    const top = y + h - 0.714
    const n = ceil(w / (outer ? 2.072 : 1.873))
    f.pane(panes, -w * 0.5, w * 0.5, a, top, 0.01, 0x6baaaf)
    f.box(lobby, 0, (a + y) * 0.5, 0.016, w + 0.094, a - y + 0.069, 0.198, outer ? 0xd2bfa0 : plaster)
    f.box(lobby, 0, y + h - 0.558, -0.011, w + 0.062, 0.346, 0.272, plaster)
    for (let j = 0; j <= n; j++) {
      f.box(trim, w * (j / n - 0.5), y + 1.412, 0.019, 0.061, 2.573, 0.147, metal)
    }
    f.box(trim, 0, top - 0.192, -0.002, w + 0.034, 0.059, 0.114, metal)
    f.box(trim, 0, y + 1.077, -0.037, w + 0.109, 0.084, 0.126, bronze)
    if (outer)
      for (let j = 1; j <= n * 3; j++)
        f.box(trim, ((j - 0.5) / (n * 3) - 0.5) * w, y + 0.677, -0.044, 0.031, 0.774, 0.043, metal)
  }
  for (const p of v.gates) {
    const f = face(p.x, p.z, -p.a)
    const width = p.width
    f.box(lobby, 0, 2.811, -0.029, 8.24, 0.372, 0.213, plaster)
    for (const s of sides)
      f.box(lobby, s * (width / 4 + 2.047), 1.375, 0.021, 4.142 - width / 2, 2.683, 0.241, plaster)
    board(g, face(f.x, f.z, f.dir + PI), '出口', 2.537, 0.142, 1.313, 0.288, 'EXIT', green)
  }
}
function furniture(g) {
  const { lamps, joinery, lobby, trim } = g
  for (const q of riverObjects) {
    const { i, x, z, w, a, name } = q
    const y = i * h
    const f = face(x, z, a)
    if (name === 'leaf') {
      lobby.cyl(x, y + 0.047, z, 0.484, 0.347, 0.661, 0xc1966b, 11)
      trim.cyl(x, y + 0.688, z, 0.439, 0.418, 0.07, 0x434921, 12)
      for (let k = 0; k < 13; k++) {
        const t = k * 2.417 + x,
          r = 0.502 - 0.024 * k,
          Y = y + 1.086 + 0.066 * k
        const b = [x + r * cos(t), Y, z + r * sin(t)]
        trim.beam([x, y + 0.704, z], b, 0.024, 0x395024, 5)
        lobby.sphere(...b, 0.284, 0.657, 0.301, k % 3 === 0 ? 0x478938 : 0x30602f, 6, 5)
      }
    } else if (name === 'seat') {
      for (const s of sides) trim.box(x + s * 1.237, y + 0.258, z, 0.193, 0.429, 0.587, metal)
      for (let j = -2; j <= 2; j++) joinery.box(x, y + 0.49, z + j * 0.133, w - 0.092, 0.073, 0.122, wood)
      for (let j = 0; j < 3; j++)
        joinery.box(x, y + 0.572 + 0.143 * j, z + 0.306, w - 0.183, 0.157, 0.087, 0x956040)
    } else if (name === 'study') {
      joinery.box(x, y + 0.758, z, w, 0.11, 1.424, 0xa5774a)
      for (const s of sides) {
        joinery.box(x + s * 2.266, y + 0.39, z, 0.133, 0.749, 1.248, 0x735536)
        trim.box(x, y + 0.824, z + s * 0.441, w - 0.414, 0.045, 0.441, 0x34585a)
      }
      trim.box(x, y + 1.025, z, w - 0.117, 0.419, 0.051, 0x415356)
      for (let j = -2; j <= 2; j++) {
        for (const s of sides)
          chair(joinery, x + j * 1.076, y, z + s * 1.009, s === 1 ? 0 : PI, s > 0 ? 0x405553 : 0x586b73)
        trim.box(x + j * 1.076, y + 1.318, z, 0.043, 0.506, 0.078, bronze)
        trim.box(x + j * 1.076, y + 1.58, z, 0.736, 0.092, 0.323, green)
        lamps.box(x + j * 1.076, y + 1.532, z, 0.672, 0.045, 0.287, 0xffedc6)
      }
    } else if (name === 'psych') {
      // Low library cases at the wide points of the riverside gallery.
      f.box(joinery, 0, y + 1.066, 0, w, 2.036, 0.899, 0x7a5340)
      for (const s of sides) {
        const front = face(x, z, a + (s < 0 ? PI : 0))
        for (let j = 0; j < 6; j++)
          front.box(trim, 0, y + 0.181 + j * 0.358, 0.488, w - 0.119, 0.047, 0.144, 0xaf8c69)
        for (const k of [-2, -1, 0, 1, 2]) {
          front.pane(
            g.sheet,
            (k - 0.49) * 1.221,
            (k + 0.49) * 1.221,
            y + 0.179,
            y + 1.968,
            0.456,
            0xffffff,
            0.341,
            5 / 8,
            0.103 * (k + 2),
            ((k + 2 + i) % 4) / 8
          )
          front.box(joinery, (k - 0.5) * 1.221, y + 1.107, 0.481, 0.078, 1.843, 0.148, 0x663b23)
        }
      }
    }
  }
}
function navigation(g) {
  const { trim } = g
  const hang = (x, z, a, y, t, r, sub, w = 3.099) => {
    const f = face(x, z, a)
    board(g, f, t, y + 2.383, 0.019, w, 0.508, sub, green)
    g.tag(r, ...f.pos(0, y + 2.389, -0.03), w * 0.968, 0.472, a + PI, { sub })
    for (const s of sides) f.box(trim, s * (w * 0.5 - 0.246), y + 2.727, 0, 0.024, 0.291, 0.047, bronze)
  }
  for (const p of v.flights) {
    const a = atan2(p.sn, p.cs)
    hang(p.x, p.z, a, p.base, p.level + 1 + 'F ↑ ' + (p.level + 2) + 'F', '楼梯', 'STAIRS', 1.859)
  }
  for (let i = 0; i < 5; i++) {
    const y = h * i
    for (const [x, z] of [
      [0, 0],
      [-45.193, 35.016],
    ]) {
      const c = x < 0
      const id = c && i === 2 ? 'C305' : !c && i === 4 ? 'D509' : '东廊'
      hang(x + 30.186, z + 6.558, -PI / 2, y, id + '　↗', '楼梯　↑', i + 1 + 'F', 2.684)
      const u = c ? 113.972 : 56.77
      const [a, b] = axis.at(u, -11.414)
      hang(
        a,
        b,
        -axis.angle,
        y,
        c ? '心理学系' : '计算机学院南楼',
        c ? '←　B 座' : 'A 座　　C 座',
        c ? 'C　/　' + (i + 1) + 'F' : 'B　/　' + (i + 1) + 'F',
        3.548
      )
    }
    for (const [u, word, back] of [
      [46.481, '法学院', 'B 座'],
      [103.689, 'B 座', '心理学系'],
    ]) {
      const [a, b] = axis.at(u, -7.976)
      hang(a, b, -axis.angle + PI / 2, y, '↑　' + word, '↑　' + back, '南学院楼 · ' + (i + 1) + 'F', 1.987)
    }
    if (i) {
      hang(-8.135, 28.89, 0, y, '↑ B 座', '↑ C 座', i + 1 + 'F', 1.918)
      hang(37.096, -8.367, 0, y, i === 1 ? '观景窗' : '↑ A 座', '↑ B 座', i + 1 + 'F', 1.949)
    }
  }
}
export function riverInterior(kit) {
  const g = pavilion(kit, { name: '南学院楼 · 南廊', id: '1388478338' }, frame(X, Z, 0))
  const L = g.layer
  const floor = floorFinish(kit, 'riverside', levels, {
    left: -81,
    top: -77,
    size: 158,
    draw: (c, shade, q, i) => {
      c.lineJoin = 'round'
      for (const path of q.walls) {
        c.beginPath()
        for (const [x, z] of path) c.lineTo(x, z)
        for (const [d, a] of [
          [1.55, 0.063],
          [0.85, 0.123],
          [0.43, 0.137],
        ]) {
          c.lineWidth = d
          c.strokeStyle = 'rgba(78,54,31,' + a + ')'
          c.stroke()
        }
      }
      for (const t of riverObjects)
        if (t.i === i) {
          c.save()
          c.translate(t.x, t.z)
          c.rotate(-t.a)
          shade(0, 0, t.w, t.d, 0.356)
          c.restore()
        }
    },
  })
  g.sheet = L('谷河边的书架', spines(kit), 151, false)
  g.tile = L('各层地坪 · 河畔走廊', floor.material, 368)
  g.lobby = L('南学院楼 · 走廊及室内', 'hall', 491)
  g.panes = L('临河窗带与连桥', shopGlass(kit), 443, false)
  g.trim = L('窗框和扶手', 'hall', 178)
  g.lamps = L('河景廊照明', 'lamp', 201, false)
  g.joinery = L('C305、D509 和楼内家具', 'hall', 137)
  g.fittings = L('课桌及座椅配件', 'hall', 69)
  indoorMesh(g, v, {
    tone: 0xebe2cf,
    wall: 0xf5efdf,
    base: 0x735034,
    rail: 0xb89169,
    floor,
    wallDetail: riverGallery(g, kit),
  })
  glass(g)
  navigation(g)
  furniture(g)
  riverRooms(g)
  g.commit()
}

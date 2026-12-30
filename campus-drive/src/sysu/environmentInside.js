import { architect, board } from './collegeShell.js'
import { face } from './pavilion.js'
import { frame } from './hallPlan.js'
import { indoorMesh } from './indoorMesh.js'
import { floorFinish } from './floorFinish.js'
import { ecoVenue as venue, ecoObjects } from './greenPlan.js'
import { ecoRooms } from './ecoRooms.js'
import { ecoPanels } from './ecoPanels.js'
import { ecoJambs } from './ecoWindow.js'
import { exhibits } from './ecoDisplay.js'
import { printmaker } from './exhibition.js'
const { PI, ceil } = Math
const local = frame(venue.layout.x, venue.layout.z, 0)
const green = 0x1f574c,
  pale = 0xeae3d0
function accent(g, f, k, j, hang) {
  const { len, x, z } = f,
    y = venue.ground(k)
  if (len < 3.688 || (z < -30 && x > 29 && x < 46) || (x > 33 && z > -2) || (z > -11 && x < 24)) return
  const n = ceil(len / 5.378)
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5 - n * 0.5) * len) / n
    if ((i + j + k) % 2 === 0) {
      hang((i + k + j) % 8, ...f.pos(u, y + 2.296, 0.147), 2.174, f.dir, false)
    } else {
      f.box(g.lobby, u, y + 1.46, 0.103, 1.951, 2.841, 0.139, 0x795236)
      f.box(g.trim, u, y + 1.417, 0.179, 0.044, 2.759, 0.034, 0xbb9e6a)
      for (const s of [-1, 1]) {
        f.box(g.joinery, u + 0.427 * s, y + 2.067, 0.187, 0.501, 0.721, 0.061, 0x395a59)
        f.box(g.trim, u + 0.117 * s, y + 1.143, 0.205, 0.041, 0.363, 0.082, 0xc29053)
      }
    }
  }
}
function guides(g) {
  for (let i = 0; i < 6; i++) {
    const y = venue.ground(i)
    for (const [x, z, a, key] of [
      [25.034, -36.484, PI / 2, 'A'],
      [65.218, -2.393, -PI / 2, 'B'],
    ]) {
      board(
        g,
        face(x, z, a),
        key + ' 座   ' + (i + 1) + ' 楼',
        y + 2.186,
        0.114,
        2.511,
        0.984,
        'SCHOOL OF ENVIRONMENT',
        green
      )
    }
    const f = face(25.467, -16.817, 0)
    f.box(g.lobby, 0, y + 3.681, 0, 2.338, 0.984, 0.148, pale)
    board(g, f, '↑   A 座', y + 3.523, 0.112, 2.107, 0.573, 'BLOCK A', green)
    board(g, face(f.x, f.z, PI), '↑   B 座', y + 3.521, 0.119, 2.106, 0.589, 'BLOCK B', green)
  }
  for (const [x, y, z, dir, key] of [
    [26.381, 0, -8.763, PI, '北实验楼连廊'],
    [26.381, 4.644, 3.948, PI, '北实验楼  ↑'],
  ]) {
    const f = face(x, z, dir)
    f.box(g.lobby, 0, y + 3.728, 0.041, 2.641, 0.906, 0.279, 0xeee6d8)
    board(g, f, key, y + 3.639, 0.224, 2.449, 0.62, 'SCIENCE GALLERY', green)
  }
}
export function environmentInside(kit, q) {
  const g = architect(kit, q, local, '樱园2号 · 环境学院公区')
  const finish = floorFinish(kit, 'Environment', venue.layout.levels, {
    left: -5,
    top: -55,
    size: 72,
    tile: 448,
    vertical: 406,
    across: 3,
    draw(c, shade, row, k) {
      for (const a of ecoObjects[k]) shade(a.x, a.z, a.w, a.d, 0.292)
      for (const p of row.walls) {
        c.beginPath()
        for (const a of p) c.lineTo(...a)
        c.strokeStyle = '#452c1f28'
        c.lineWidth = 0.872
        c.stroke()
        c.strokeStyle = '#452c1f15'
        c.lineWidth = 1.433
        c.stroke()
      }
    },
  })
  g.tile = g.layer('环境学院 · 会议室和连廊地砖', finish.material, 404)
  g.project = ecoPanels(g)
  const hang = printmaker(g)
  indoorMesh(g, venue, {
    baseLift: 0.014,
    wallCycle: 13,
    tone: 0xf1eddd,
    wall: 0xefebdb,
    base: 0x556155,
    rail: 0x94694b,
    floor: finish,
    wallDetail: (a, f, k, j) => accent(a, f, k, j, hang),
  })
  ecoJambs(g)
  ecoRooms(g)
  exhibits(g, venue, ecoObjects)
  guides(g)
  g.commit()
}

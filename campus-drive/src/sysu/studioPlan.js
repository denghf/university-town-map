// Fourth-floor teaching studios. This is an imagined public demonstration
// floor inspired by the college's campus media programme. It is never used
// as a source for the original building footprint or its official room list.
const { abs, PI } = Math
export const deskFloor = {
  left: -8.28,
  right: 37.48,
  near: 0.605,
  behind: 39.17,
  west: 8.416,
  hall: 19.075,
  entry: 17.137,
  exit: 21.024,
  outer: 8.974,
  studioWall: 9.57,
}
const { left, right, near, behind, west, hall, entry, exit, outer, studioWall } = deskFloor
const galleryStart = -1.439
export const fourthOutline = [
  [left, -near],
  [west, -near],
  [west, -outer],
  [right, -outer],
  [right, -behind],
  [studioWall, -behind],
  [studioWall, -exit],
  [left, -exit],
]
export const panes = [],
  furniture = []
const partition = (x, v, w, d) => panes.push([x, v, w, d])
partition(left, (near + exit) / 2, 0.19, exit - near)
partition((left + west) / 2, near, west - left, 0.203)
partition(west, (near + entry) / 2, 0.205, entry - near)
partition(galleryStart, 6.77, 0.16, 11.942)
partition((west + right) / 2, outer, right - west, 0.2)
partition(right, (outer + behind) / 2, 0.208, behind - outer)
partition(studioWall, (exit + behind) / 2, 0.211, behind - exit)
partition((studioWall + right) / 2, behind, right - studioWall, 0.218)
partition((left + studioWall) / 2, exit, studioWall - left, 0.177)
export const booths = [
  [galleryStart, west, near, 12.749, 3.246, '谷河编辑室', 'NEWSROOM'],
  [west, 17.688, outer, entry, 13.048, '播客间', 'PODCAST'],
  [17.688, 27.192, outer, entry, 22.367, '影像工坊', 'PHOTO'],
  [27.192, right, outer, entry, 32.214, '后期剪辑室', 'EDIT'],
  [studioWall, 27.294, behind, exit, 18.752, '校园演播厅', 'STUDIO'],
  [27.294, right, behind, exit, 32.574, '导播观摩室', 'PREVIEW'],
].map(([a, b, back, d, x, name, sub], idx) => {
  const s = back > d ? 1 : -1,
    half = 1.186
  for (const [l, r] of [
    [a, x - half],
    [x + half, b],
  ])
    partition((l + r) / 2, d, r - l, 0.181)
  if ([1, 2, 4].includes(idx)) partition(b, (back + d) / 2, 0.175, abs(back - d))
  return { a, b, back, d, x, name, sub, s, half }
})
const place = (kind, x, v, w, d, h, angle = 0, detail = 0) =>
  furniture.push({ kind, x, v, w, d, h, angle, detail })
// Editing consoles, check-back monitors, microphones and scene equipment.
for (const s of [-1, 1]) {
  for (const v of [3.312, 6.718, 10.141]) place('editor', 3.326 + s * 2.641, v, 3.514, 2.06, 1.507, PI, 4)
  place('bench', 3.326 + s * 2.71, 15.98, 2.968, 1.187, 1.168, PI)
  place('editor', 32.27 + s * 2.612, 13.2, 3.327, 2.125, 1.523, PI, 2)
  place('light', 22.38 + s * 2.759, 13.403, 1.374, 1.416, 2.778, s * 0.753)
  place('cam', 18.725 + s * 3.359, 27.132, 1.847, 1.852, 1.958, s * 0.381)
  place('light', 18.725 + s * 6.436, 32.811, 1.356, 1.341, 2.742, PI + s * 1.691)
  for (let j = 0; j < 3; j++)
    place('observer', 32.315 + s * 2.241, 24.7 + 2.121 * j, 2.63, 1.337, 1.022, 0, 4)
}
place('pod', 13.051, 12.838, 4.654, 2.584, 1.711)
place('sofa', 9.315, 12.632, 1.341, 3.832, 1.119, PI / 2)
place('sweep', 22.38, 10.092, 7.972, 1.952, 3.556)
place('camera', 22.382, 13.441, 1.312, 1.321, 1.762, PI)
place('screen', 32.31, 9.226, 8.429, 0.337, 3.271, PI, 6)
place('news', 18.703, 33.417, 7.641, 2.471, 1.711, PI)
place('backdrop', 18.397, 38.218, 16.521, 1.337, 3.832, 0, 0)
place('panel', 32.386, 33.235, 7.993, 2.467, 1.801, 0, 6)
place('multiview', 32.381, 38.586, 8.961, 0.774, 3.825, 0, 0)
place('screen', 3.331, 0.871, 8.019, 0.414, 3.271, PI, 4)
export function studioData(frame, h) {
  const pt = (u, v) => frame.point(u, v, h),
    spots = [],
    paths = []
  function spot(name, x, v, angle = 0, more = '') {
    const [X, Z] = pt(x, v)
    spots.push({
      name,
      x: X,
      z: Z,
      angle: angle + frame.angle,
      building: frame.building.name,
      alt: h,
      floor: 4,
      simulated: true,
      alias: '新闻传播学院 传播与设计学院 筱园3号 谷河青年 校园媒体 ' + more,
    })
  }
  const us = [-6.347, 1.712, ...booths.map((r) => r.x)].sort((a, b) => a - b)
  paths.push(us.map((u) => pt(u, hall)))
  spot('校园媒体实践廊', 1.712, hall, PI / 2)
  for (let r of booths) {
    const v = r.d + r.s * (r.sub === 'PHOTO' ? 1.621 : 1.804)
    paths.push([pt(r.x, hall), pt(r.x, r.d), pt(r.x, v)])
    spot(r.name, r.x, v, r.s === 1 ? 0 : PI, r.sub)
  }
  paths.push([
    pt(18.752, exit + 1.804),
    pt(18.752, 30.896),
    pt(13.863, 30.896),
    pt(13.863, 35.521),
    pt(18.693, 35.521),
  ])
  spot('演播厅主播席', 18.693, 35.521, PI, '演播室 摄影机')
  paths.push([pt(32.574, exit + 1.804), pt(32.574, 31.25)])
  spot('导播台', 32.574, 31.25, 0, '监看')
  return { spots, paths }
}
export function studioBlock(u, v, r, y = 0) {
  if (
    u < left + r ||
    u > right - r ||
    v < near + r ||
    v > behind - r ||
    (u < studioWall && v > exit) ||
    (u > west && v < outer)
  )
    return true
  if (u < -4.79 + r && v < 17.124 + r && v > 6.195 - r) return true
  for (const [x, d, w, l] of panes) if (abs(u - x) < w / 2 + r && abs(v - d) < l / 2 + r) return true
  for (const p of furniture)
    if (y <= p.h + r && abs(u - p.x) < p.w / 2 + r && abs(v - p.v) < p.d / 2 + r) return true
  if (y > 2.633 && booths.some((p) => abs(u - p.x) < p.half + r && abs(v - p.d) < 0.112 + r)) return true
  return false
}
export function studioName(u, v) {
  const r = booths.find((b) => u > b.a && u < b.b && (v - b.d) * b.s > 0)
  return r ? r.name : '校园媒体实践廊'
}
export function studioMap(area) {
  area(left, near, west - left, exit - near)
  area(west, outer, right - west, exit - outer)
  area(studioWall, exit, right - studioWall, behind - exit)
  for (const p of panes) area(...[p[0] - p[2] / 2, p[1] - p[3] / 2, p[2], p[3]], '#694a3d')
  for (const p of furniture)
    area(p.x - p.w / 2, p.v - p.d / 2, p.w, p.d, p.kind === 'news' ? '#936845' : '#526d77')
}

// The public photograph is oriented towards the Geography clock tower.
// Use one frame for the stone path, descending staircases and timber bank.
// The berths are scenery only. There is no boat control or boarding action.
const { sin, cos, abs, PI, ceil } = Math
const X = -829.25,
  Z = -3600.04,
  a = 0.664,
  c = cos(a),
  s = sin(a)
const at = (u, v) => [X + u * c + v * s, Z - u * s + v * c]
const local = (x, z) => [(x - X) * c - (z - Z) * s, (x - X) * s + (z - Z) * c]
export const quayFrame = { X, Z, c, s: -s, angle: -a, at, local }
export const piers = [20.456, 47.312],
  run = 4.296,
  apron = 1.483,
  half = 1.782,
  step = 0.148,
  h = 8 * step
export const left = 11.249,
  right = 55.955,
  edge = -8.616,
  mid = (edge - run) * 0.5
const centre = (left + right) * 0.5
export const dockStairs = piers.map((u) => {
  const [x, z] = at(u, -run)
  return {
    x,
    z,
    base: -h,
    w: 2 * half,
    d: run - apron,
    n: 8,
    h,
    dd: (run - apron) / 8,
    sn: -s,
    cs: -c,
    straight: true,
    rails: [-half, half],
  }
})
const point = (u, v, y) => [...at(u, v), y]
const bay = (u) => piers.some((j) => abs(u - j) < half - 0.325)
function inArea(x, z) {
  return x > -830 && x < -776 && z > -3647 && z < -3599
}
export function quayFloor(x, z, prev) {
  if (!inArea(x, z)) return
  const [u, v] = local(x, z)
  if (v > 0.262 || v < edge - 0.12 || u < left - 0.12 || u > right + 0.12) return
  if (v <= -run) {
    if (v < edge + 0.451 || u < left + 0.531 || u > right - 0.531 || (!bay(u) && v > -run - 0.502))
      return null
    return abs(prev + h) < 0.411 ? -h : null
  }
  if (!bay(u)) {
    if (piers.some((j) => abs(u - j) < half + 0.333)) return null
    return
  }
  const y = -h + step * ceil(((v + run) * 8) / (run - apron))
  return abs(prev - Math.min(y, 0)) < 0.417 ? Math.min(y, 0) : null
}
export function dockVehicle(x, z, r) {
  if (!inArea(x, z)) return false
  const [u, v] = local(x, z)
  return u > left - r && u < right + r && v > edge - r && v < 0.71 + r
}
export function quayEye(x, z, y) {
  if (y > 0.872 || !inArea(x, z)) return false
  const [u, v] = local(x, z)
  if (u < left - 1 || u > right + 1 || v > 1.03 || v < edge - 3.4) return false
  if (v >= -run && v < 0.19) {
    const inside = piers.some((j) => abs(u - j) < half)
    const atRail = piers.some((j) => abs(abs(u - j) - half) < 0.18)
    if (inside || atRail)
      return y < 0.162 + Math.min(0, -h + step * ceil(((v + run) * 8) / (run - apron))) + (atRail ? 1.137 : 0)
    return y < 0.181 + Math.min(0, v + 1) * 0.644
  }
  if (u > left && u < right && v <= -run && v > edge) return y < -h + 0.216
  if (v >= 0.19) return y < 0.167
  return y < -1.398
}
export const dockSign = [piers[0] - 3.134, 0.761]
export const signBase = {
  p: [
    [-1.137, 0.078],
    [1.137, 0.078],
    [1.137, -0.078],
    [-1.137, -0.078],
  ].map(([u, v]) => at(dockSign[0] + u, dockSign[1] + v)),
  holes: [],
}
export const dockTitle = '谷河南岸步道'
export const dockSpot = [...at(piers[0], 2.027), -a]
export const parking = [...at(21.047, 10.757), PI / 2 - a]
export const dockRooms = [
  [centre, '谷河龙舟码头', -a - PI * 0.47, '传设学院 龙舟栈道 拍照 谷河南路'],
  [15.131, '龙舟码头西端', -a - PI * 0.44, '钟楼水岸 传设学院 水上运动'],
  [51.622, '龙舟码头东端', -a + PI * 0.422, '水上运动 码头'],
  [piers[0], '绿舟泊位', -a - 0.156, '龙舟鼓 赛艇'],
  [piers[1], '橙舟泊位', -a + 0.16, '龙舟首 赛艇'],
].map(([u, name, angle, alias]) => {
  const [x, z] = at(u, mid)
  return { x, z, name, alias, building: dockTitle, alt: -h, angle, outdoor: true, dock: true, car: parking }
})
export const dockLinks = [
  ...piers.map((u) => [
    point(u, 11.34, 0),
    point(u, 2.027, 0),
    point(u, -apron, 0),
    point(u, -run, -h),
    point(u, mid, -h),
  ]),
  [15.131, piers[0], centre, piers[1], 51.622].map((u) => point(u, mid, -h)),
  [piers[0], centre, piers[1]].map((u) => point(u, 2.027, 0)),
]

// The fictional visit is confined to the exhibits and galleries. Behind
// glass, both full-size and scale models are unconnected scenic geometry.
import { sciencePlan } from './sciencePlan.js'
import data from '../../data/computing.json' with { type: 'json' }
import { contains, indoorPlan } from './indoorPlan.js'
const A = '国家超级计算广州中心',
  B = '兰园5号B座'
const { abs } = Math
const { x: X, z: Z } = data
const near = (x, z) => x > X - 98 && x < X + 87 && z > Z - 47.114 && z < Z + 42.193
const inside = (x, z) => x > -96.5 && x < 85.11 && z > -46.43 && z < 42.18
export const displayUnits = [
  [0, 50.992, 26.62, 20.882, 4.908, 4.667, 'reception'],
  [0, 43.421, 12.318, 6.388, 3.749, 1.977, 'mini'],
  [0, 58.454, 12.318, 6.388, 3.749, 1.977, 'science'],
  [0, 78.056, 12.167, 5.92, 11.684, 1.451, 'table'],
  [0, 81.217, 2.848, 1.132, 1.024, 1.526, 'lectern'],
  [0, -73.013, -30.627, 14.301, 4.528, 4.156, 'info'],
  [0, -40.018, 1.266, 5.861, 7.872, 1.904, 'circuit'],
  [0, -28.551, 1.266, 5.861, 7.872, 1.904, 'light'],
  [1, 44.274, 7.237, 5.423, 1.866, 2.782, 'earth'],
  [1, 57.548, 7.237, 5.423, 1.866, 2.782, 'wave'],
]
for (const i of [0, 1]) {
  for (const x of i ? [-65.714, -59.452, -53.19, -46.928] : [-76.397, -70.135, -63.873, -57.611, -51.349]) {
    displayUnits.push([i, x, i ? -16.423 : -17.918, 3.687, 0.965, 1.131, 'chairs'])
  }
}
for (const z of [-31.138, -22.714, -14.29]) displayUnits.push([0, -94.475, z, 1.067, 3.537, 1.381, 'bench'])
for (const z of [-37.936, -30.203, -8.476, -0.742]) {
  for (const x of [-8.333, 3.164]) displayUnits.push([1, x, z, 0.991, 3.674, 1.252, 'seat'])
}
for (const [x, z] of [
  [33.758, 35.733],
  [68.266, 35.733],
  [33.837, 24.315],
  [67.873, 24.315],
  [23.692, -0.701],
  [82.786, -0.876],
  [-86.341, -41.236],
  [-59.946, -41.236],
  [-46.624, 10.121],
  [-21.337, 10.121],
]) {
  displayUnits.push([0, x, z, 1.198, 1.193, 2.735, 'plant'])
}
for (const [x, z] of [
  [-84.458, -33.624],
  [-65.148, -33.677],
  [-24.432, -6.34],
  [-39.39, -6.411],
  [-7.597, -43.949],
  [2.596, -43.949],
  [-7.597, 6.215],
  [2.596, 6.215],
  [23.666, -21.491],
  [68.111, 7.241],
]) {
  displayUnits.push([1, x, z, 1.24, 1.24, 2.762, 'plant'])
}
for (const x of [28.246, 41.671, 58.692, 73.546])
  displayUnits.push([0, x, 1.845, 4.264, 0.553, 3.747, 'poster'])
for (const x of [34.423, 67.589]) displayUnits.push([0, x, 27.562, 1.307, 1.387, 4.93, 'column'])
export const science = sciencePlan(data)
const items = data.levels.map((_, k) => [...displayUnits, ...science.boxes].filter((q) => q[0] === k))
function blocked(i, x, z, pad, y) {
  if (i >= 2 && y > Math.min(data.elevations[i + 1] - data.elevations[i] - 1.055, 2.771) - 0.066) {
    if (science.rooms.some((p) => p.k === i && abs(p.x - x) < 1.43 + pad && abs(p.v - z) < 0.227 + pad))
      return true
  }
  return items[i].some(
    ([, u, v, w, d, h]) => abs(x - u) < w / 2 + pad && abs(z - v) < d / 2 + pad && y < h + pad
  )
}
function title(i, x, z) {
  if (i > 1) {
    const room = science.rooms.find(
      (q) => q.k === i && abs(x - q.x) < q.width / 2 && abs(z - q.back) < q.depth
    )
    if (room) return room.title
    return x > 0
      ? ['超算三层自然展廊', '超算四层工程展廊', '超算五层天文展廊'][i - 2]
      : i === 2
        ? '电子信息三楼光学廊'
        : '电子信息四楼展示廊'
  }
  if (i && x > -15.9 && x < 10.61)
    return z < -30.83 ? '兰园5号北眺台' : z > -6.44 ? '兰园5号南眺台' : '兰园5号 · 空中连廊'
  if (x < 0) {
    if (i) return '兰园5号B座 · 二层回廊'
    if (z < -28.339 && x > -88) return '兰园5号B座 · 门厅'
    if (z > -16 && x > -49.246) return '电子信息 · 光电展示厅'
    return '兰园5号B座 · 一楼回廊'
  }
  if (i) return x < 34 ? '超算中心 · 二楼西廊' : '超算中心 · 二楼展廊'
  if (x > 71.571 && z > 2.571) return '超算中心一楼会议室'
  if (z < 2.571) return x < 46.345 ? '天河二号观景窗' : x > 52.191 ? '天河星逸观景窗' : '超算参观长廊'
  if (z > 23.266) return '超算中心大堂'
  return '超算科普展厅'
}
function drawFurniture(i, c, area) {
  for (const [, x, z, w, d, , name] of items[i]) {
    area(
      x - w * 0.5,
      z - d * 0.5,
      w,
      d,
      name === 'plant'
        ? '#659760'
        : name === 'table' || name === 'info' || name === 'reception'
          ? '#a37857'
          : '#457481'
    )
  }
  if (i !== 0) return
  for (const [u, n] of [
    [35.411, 6],
    [66.925, 8],
  ]) {
    for (let j = 0; j < n; j++) {
      const x = u + 3.512 * (j - (n - 1) * 0.5)
      area(x - 0.846, -14.573, 1.692, 9.532, u > 50 ? '#a36e70' : '#4c6978')
    }
  }
}
export const computingVenue = indoorPlan(data, {
  title: '兰园5号',
  room: title,
  match: (p) => p.floor && (p.building === A || p.building === B),
  near,
  inside,
  blocked,
  drawFurniture,
})
computingVenue.stack.inside = (x, z) =>
  near(x, z) && data.levels.some((q) => q.slabs.some((t) => contains(t.p, x - X, z - Z)))

computingVenue.stack.landing = (p, k) =>
  k >= 3
    ? ['超算三层自然展廊', '超算四层工程展廊', '超算五层天文展廊'][k - 3]
    : p.floor >= 3
      ? k === 2
        ? '超算二楼展廊'
        : '超算中心大堂'
      : null
computingVenue.secondStack = {
  ...computingVenue.stack,
  num: 4,
  landing: (p, k) =>
    k >= 3
      ? k === 3
        ? '电子信息三楼光学廊'
        : '电子信息四楼展示廊'
      : p.floor >= 3
        ? k === 2
          ? '兰园5号B座二层回廊'
          : '兰园5号B座门厅'
        : null,
}

import survey from '../../data/sysu.json' with { type: 'json' }
const { sin, cos } = Math
export const computingID = '1388144104'
const q = survey.buildings.find((b) => b.id === computingID)
const [x, z] = q.entry.center
const a = q.entry.foot[2]
const at = (u, v) => [x + cos(a) * u - sin(a) * v, z + sin(a) * u + cos(a) * v]
export const superCourt = {
  h: q.height,
  x,
  z,
  at,
  span: 34.33,
  columns: [-11.62, -3.87, 3.87, 11.62],
  porch: 4.932,
}
export const colonnade = []
function obstruct(u, v, w, d) {
  colonnade.push({
    p: [
      at(u - w / 2, v - d / 2),
      at(u + w / 2, v - d / 2),
      at(u + w / 2, v + d / 2),
      at(u - w / 2, v + d / 2),
    ],
    holes: [],
  })
}
for (const u of superCourt.columns) obstruct(u, superCourt.porch, 1.3, 1.39)
for (const s of [-1, 1]) obstruct(8.525 * s, 0.656, 11.351, 1.325)
for (const s of [-1, 1]) obstruct(15.69 * s, 1.37, 3.068, 2.74)

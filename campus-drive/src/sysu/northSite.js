// North façades and planted courts in the measured island coordinate system.
// Independent from the generated survey so build.py can seed a clean build.
export const angle = -0.6714,
  c = Math.cos(angle),
  s = Math.sin(angle)
export const sites = [
  [-734.05, -3825.35, true, '1388507282', '1388507281'],
  [-819.15, -3758.74, false, '1388507284', '1388507283'],
]
export const frontTrees = [-1, 1].flatMap((side) =>
  [6.014, 15.923].map((d, j) => [side * (j ? 10.81 : 10.23), -d])
)
export const facultyTrees = sites.flatMap(([X, Z]) => {
  const trees = [...frontTrees, [21.738, 36.623], [9.104, 36.042], [32.409, 35.013]]
  return trees.map(([u, d], i) => [
    Math.round((X + c * u + s * d) * 100) / 100,
    Math.round((Z + s * u - c * d) * 100) / 100,
    [2, 4, 2, 4, 0, 1, 5][i],
    [8.06, 6.91, 8.63, 7.94, 7.517, 6.164, 5.342][i],
    0,
  ])
})

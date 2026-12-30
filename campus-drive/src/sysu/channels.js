import survey from '../../data/sysu.json' with { type: 'json' }
// Never draw an opaque grass or atlas sheet across the river or the
// tunnel mouths. Restore the wooded islet inside the river's outer ring.
export function cutLand(batch, p, y, tone, scale) {
  const holes = [...survey.crossing.mouths, ...survey.water.map((w) => w.p)]
  batch.poly({ p, holes }, y, tone, scale)
  for (const q of survey.water) for (const ring of q.holes) batch.poly({ p: ring }, y, tone, scale)
}
export const level = survey.section.level
export function river(batch) {
  for (const q of survey.water) batch.poly(q, level, 0xffffff, 4.395)
}

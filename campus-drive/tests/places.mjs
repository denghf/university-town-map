import { browse } from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const [nodes, links] = JSON.parse(fs.readFileSync('data/routes.json'))
const points = nodes.map((q) => q.map((v) => v * 0.1))
await browse({ width: 1080, height: 672 }, async ({ page }) => {
  const r = await page.evaluate(
    (segments) => {
      const { runtime, walk, ui, game, s, solid } = qa
      runtime.stop()
      const out = []
      for (const p of ui.map.places) {
        for (const foot of [false, true]) {
          const q = ui.map.travel.resolve(p, foot)
          const block =
            q &&
            (foot
              ? walk.ground(q.x, q.z, q.alt) === null
              : game.footprint(q.x, q.z, q.angle, q.alt, s.vehicle, true))
          const target = p.hill && !foot ? p.car.slice(0, 2) : [p.x, p.z]
          out.push({
            name: p.name,
            area: p.area,
            foot,
            target,
            q,
            d: q && Math.round(Math.hypot(target[0] - q.x, target[1] - q.z)),
            block,
            hill: p.hill,
          })
        }
      }
      const failures = []
      for (const [p, q, k] of segments) {
        let h = p[2]
        const count = Math.ceil(Math.hypot(q[1] - p[1], q[0] - p[0]) / 0.3)
        for (let j = 0; j <= count; j++) {
          const [x, z, y] = p.map((v, i) => v + ((q[i] - v) * j) / count)
          const g = walk.ground(x, z, h)
          if (g === null || Math.abs(g - y) > 0.4) {
            failures.push({
              p,
              q,
              k,
              point: [x, z, y],
              h,
              g,
              ext: game.free.exterior(x, z, 0.26, h),
              prop: solid.at(x, z, 0.26, h),
            })
            break
          }
          h = g
        }
      }
      return { out, failures }
    },
    links
      .filter(
        ([i, j, t]) => [i, j].some((k) => Math.hypot(points[k][0] + 593, points[k][1] + 3350) < 70) && t & 2
      )
      .map(([i, j, t]) => [points[i], points[j], t])
  )
  fs.writeFileSync('.cache/places.json', JSON.stringify(r, null, 2))
  const bad = r.out.filter((o) => !o.q || o.block || o.d > (o.hill ? 0 : 95))
  console.log('tested', r.out.length, 'bad', bad.length, 'spans', r.failures.length)
  for (const o of bad) console.log(o.name, o.foot, o.d, o.block)
  assert.equal(bad.length, 0, 'invalid destination')
  assert.equal(r.failures.length, 0, JSON.stringify(r.failures.slice(0, 3)))
  assert.ok(r.out.length >= 458, 'incomplete directory')
  assert.equal(r.out.filter((o) => o.foot && /^[A-E][1-5]0[1-6] 教室$/.test(o.name)).length, 114)
})

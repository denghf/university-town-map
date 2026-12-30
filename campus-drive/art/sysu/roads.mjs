// Run after routes.py and node build.mjs --qa. Keep only segments that the
// actual static scene can traverse, with a small safety margin on each side.
import { browse } from '../../tests/browser.mjs'
import fs from 'node:fs'
const data = JSON.parse(fs.readFileSync('.cache/segments.json'))
await browse({ quality: 'low', width: 890, height: 553 }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  const { arcs, rejected } = await page.evaluate(([points, edges]) => {
    const { game, walk } = qa
    const { free } = game
    const out = [],
      problems = []
    const pts = points.map((q) => q.map((n) => n * 0.1))
    for (const [i, j, type] of edges) {
      const [x, z, y] = pts[i],
        [u, v, h] = pts[j]
      const len = Math.hypot(x - u, z - v)
      // An inferred shortcut can graze an open door or a column even
      // where the two endpoints are clear. Leave room for turning into it.
      const shortcut = type === 4
      const n = Math.ceil(len / (type === 5 ? 0.129 : shortcut ? 0.179 : type === 2 ? 0.32 : 0.69))
      const dx = shortcut ? ((v - z) * 0.157) / (len || 1) : 0,
        dz = shortcut ? ((x - u) * 0.157) / (len || 1) : 0
      if (len < 0.02 || Math.abs(h - y) > len * (type === 5 ? 0.79 : 0.33) + 0.2) continue
      let car = type === 0 || type === 3,
        foot = true,
        prev = y,
        reason
      for (let k = 0; k <= n; k++) {
        const t = k / n,
          a = x + (u - x) * t,
          b = z + (v - z) * t,
          c = y + (h - y) * t
        if (car) {
          const obstacle = free.at(a, b, 1.09, c)
          if (obstacle || (type === 3 && k > 1 && k < n - 1 && free.surface(a, b) !== 0 && c < 0.1)) {
            car = false
            reason = obstacle || 'off-road'
          }
        }
        if (foot) {
          const g = walk.ground(a, b, prev)
          if (g == null || Math.abs(g - c) > 0.4) foot = false
          else if (
            shortcut &&
            k &&
            k < n &&
            (walk.ground(a + dx, b + dz, prev) == null || walk.ground(a - dx, b - dz, prev) == null)
          )
            foot = false
          else prev = g
        }
        if (!foot && !car) break
      }
      if (type === 0 && !car && z < -2650 && x < 100 && x > -1300) problems.push([i, j, x, z, reason])
      if (car || foot)
        out.push([
          i,
          j,
          (car ? 1 : 0) + (foot ? 2 : 0) + (type === 2 ? 4 : 0) + (type === 5 ? 16 : type > 2 ? 8 : 0),
        ])
    }
    return { arcs: out, rejected: problems }
  }, data)
  const nodes = data[0],
    used = []
  const stats = {}
  for (const mode of [1, 2]) {
    const adj = Array.from(nodes, () => [])
    for (const [i, j, f] of arcs)
      if (f & mode) {
        adj[i].push(j)
        adj[j].push(i)
      }
    const opened = new Set(),
      pieces = []
    for (let i = 0; i < nodes.length; i++) {
      if (opened.has(i) || !adj[i].length) continue
      const component = new Set([i])
      opened.add(i)
      for (const k of component)
        for (const n of adj[k]) {
          component.add(n)
          opened.add(n)
        }
      pieces.push(component)
    }
    pieces.sort((a, b) => b.size - a.size)
    const reachable = pieces[0]
    for (const edge of arcs) if (!reachable.has(edge[0])) edge[2] &= ~mode
    const near = ([x, z]) => {
      let best = 1e4
      for (const i of reachable) best = Math.min(best, Math.hypot(nodes[i][0] / 10 - x, nodes[i][1] / 10 - z))
      return +best.toFixed(1)
    }
    stats[mode] = {
      components: pieces.slice(0, 12).map((c) => c.size),
      approaches: [
        [-515, -4177],
        [-490, -3754],
        [-838, -3155],
        [-580, -3398],
        [-610, -3200],
        [-419, -2965],
        [-510, -2797],
        [-1140, -3380],
        [88, 16],
      ].map(near),
    }
  }
  const ref = new Map()
  const index = (i) => {
    if (!ref.has(i)) {
      ref.set(i, used.length)
      used.push(nodes[i])
    }
    return ref.get(i)
  }
  const links = []
  for (const [a, b, f] of arcs) if (f & 3) links.push([index(a), index(b), f])
  console.log({ nodes: used.length, edges: links.length, rejected: rejected.length }, JSON.stringify(stats))
  fs.writeFileSync('.cache/graph-gaps.json', JSON.stringify(rejected))
  fs.writeFileSync('data/routes.json', JSON.stringify([used, links]))
})

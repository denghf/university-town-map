// Browser throughput with the normal runtime, UI, quality governor and
// animation loop enabled. A simulated mobile viewport still uses the host GPU.
import { browse } from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const target = process.argv[2] || 'desktop',
  mobile = target === 'touch',
  quality = process.argv[3] || 'auto'
const width = mobile ? 844 : 1440,
  height = mobile ? 390 : 900,
  scale = mobile ? 3 : 2
const duration = Number(process.env.DURATION || 3350)
const source = [
  ['dock', 'walk', -823.044, -3614.826, 0.309, 0, 0, false, -1.184],
  ['river', 'car', -827.004, -3597.162, -0.663, 0, 0, true],
  ['lakeside', 'walk', -643.71, -3868.197, 0.958, 1, 0, false],
  ['riverNight', 'walk', -843.016, -3618.002, -2.25, 2, 1, false],
  ['gate', 'car', -514.91, -4177.2, Math.PI, 0, 0, true],
  ['teaching', 'walk', -436.5, -3954.06, 1.56, 0, 0, false],
  ['classC201', 'walk', -300.669, -3881.234, -1.784, 0, 0, false, 4.08],
  ['classE505', 'walk', -388.171, -3784.191, -1.435, 2, 1, false, 16.32],
  ['towerB625', 'walk', -203.2406, -3872.2316, 0.816, 1, 0, false, 22.4],
  ['library', 'walk', -490.25, -3761.73, Math.PI, 0, 0, false],
  ['reading', 'walk', -489.72, -3702.41, Math.PI, 0, 0, false, 4.68],
  ['seminar', 'walk', -456.36, -3713.51, 2.894, 0, 0, false, 13.36],
  ['dorms', 'walk', -612.21, -3167.22, -3.03, 2, 1, false],
  ['lan', 'walk', -313.231, -4190.77, -0.092, 0, 0, false],
  ['manage', 'walk', -631.412, -4016, 0.296, 0, 0, false],
  ['courts', 'walk', -210.44, -3823.22, -1.033, 1, 0, false],
  ['gym', 'walk', -523.376, -3486.226, 1.044, 0, 0, false, 13.68],
  ['pool', 'walk', -666.997, -3536.6, 2.23, 0, 0, false, 7.02],
  ['medical', 'walk', -749.895, -3153.61, -0.789, 2, 1, false],
  ['track', 'walk', -318.9, -3484.61, -0.49, 1, 0, false],
  ['gdut', 'car', 88, 16, -0.43, 0, 0, false],
  ['flight', 'air', -507, -3927, Math.PI, 0, 0, true],
]
const selected = process.argv.slice(4)
const rows = source.filter((q) => !selected.length || selected.includes(q[0]))
const run = { width, height, scale, duration, quality, scenes: [] }
const start = Date.now()
await browse({ width, height, mobile, quality, scale }, async ({ page }) => {
  run.loadMs = Date.now() - start
  run.device = await page.evaluate(() => {
    const { world } = qa
    const r = world.renderer,
      gl = r.getContext(),
      debug = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      renderer: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      tier: world.tier,
      target: world.targetFPS,
    }
  })
  console.log(target, run.device)
  for (const scene of rows) {
    const r = await page.evaluate(
      async ({ scene, duration }) => {
        const [name, mode, x, z, angle, hour, rain, move, alt = 0] = scene
        const { world, s, game, ui, air } = qa
        if (!s.flight && !s.walking) {
          game.stop()
          s.speed = 0
        }
        if ((s.flight ? 'air' : s.walking ? 'walk' : 'car') !== mode) ui.change(mode)
        if (mode === 'air') air.place([x, z, 127, '中轴', angle])
        else {
          Object.assign(s, { x, z, angle, body: angle, alt, cam: mode === 'car' ? 0 : 1, yaw: 0, pitch: 0 })
          game.stop()
          game.refresh()
        }
        world.daylight(hour)
        world.setWeather(rain)
        game.snap = true
        const canvas = world.renderer.domElement
        const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(performance.now())))
        const warm = performance.now()
        while ((await frame()) - warm < 996) continue
        const list = []
        const start = await frame()
        let prev = start
        if (move) game.keys.add('KeyW')
        let calls = 0,
          tris = 0,
          peak = 0
        while (prev - start < duration) {
          const t = await frame()
          list.push(t - prev)
          prev = t
          const { calls: c, triangles: k } = world.renderer.info.render
          calls += c
          tris += k
          peak = Math.max(peak, k)
        }
        game.keys.clear()
        list.sort((a, b) => a - b)
        const n = list.length,
          ms = prev - start
        const q = (f) => +list[Math.floor(f * n)].toFixed(2)
        return {
          name,
          fps: +((n * 1000) / ms).toFixed(1),
          median: q(0.5),
          p95: q(0.95),
          p99: q(0.99),
          calls: Math.round(calls / n),
          triangles: Math.round(tris / n),
          peak,
          canvas: [canvas.width, canvas.height],
          gpu: world.renderer.info.memory,
          heapMB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576),
          pressure: world.pressure,
          ratio: world.ratio,
          actualDistance: Math.round(Math.hypot(x - s.x, z - s.z)),
          mode: s.flight ? 'air' : s.walking ? 'walk' : 'car',
          lost: world.renderer.getContext().isContextLost(),
        }
      },
      { scene, duration }
    )
    assert(!r.lost && r.triangles > 1000 && r.fps > 1)
    assert.equal(scene[1], r.mode)
    if (scene[7]) assert.ok(r.actualDistance > 2 || duration < 800, JSON.stringify(r))
    run.scenes.push(r)
    console.log(
      r.name,
      r.fps,
      r.p95 + 'ms',
      r.calls,
      'calls',
      r.triangles,
      'tris',
      r.canvas.join('x'),
      r.heapMB + 'MB',
      r.pressure
    )
    fs.writeFileSync('.cache/bench-' + target + '-' + quality + '.json', JSON.stringify(run, null, 2))
  }
})

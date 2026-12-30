import { browse } from './browser.mjs'
import assert from 'node:assert/strict'
const frames = [
  [320, 568],
  [360, 640],
  [390, 844],
  [768, 1024],
  [834, 1112],
  [820, 930],
  [720, 720],
  [910, 767],
  [1280, 800],
  [1728, 1117],
  [2560, 1080],
  [3000, 1000],
  [568, 320],
  [667, 375],
  [852, 393],
  [1024, 768],
  [1366, 1024],
]
await browse({ mode: null }, async ({ page, shot }) => {
  const fail = []
  for (const [width, height] of frames) {
    await page.setViewportSize({ width, height })
    const errors = await page.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(r))
      const image = document.querySelector('#loading img')
      await image.decode()
      const rects = ['.coverTitle', '#vehicleSelect', '.attribution'].map((q) => [
        q,
        document.querySelector(q).getBoundingClientRect(),
      ])
      let bad = []
      for (const [a, p] of rects) {
        if (p.left < 0 || p.top < 0 || p.bottom > innerHeight || p.right > innerWidth)
          bad.push(a + ' overflow')
        for (const [b, q] of rects)
          if (a < b && p.top < q.bottom && p.bottom > q.top && p.right > q.left && p.left < q.right)
            bad.push([a, b])
      }
      return bad
    })
    if (errors.length) fail.push([width, height, errors])
    await shot('layout-' + width + 'x' + height)
  }
  console.log(frames.length, 'splash sizes', fail)
  assert.deepEqual(fail, [])
})

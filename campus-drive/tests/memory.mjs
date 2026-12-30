// Chrome allocation and static mesh budget. Run in isolation on the same
// host. The heap is collected by DevTools only here, never by the game.
import { browse } from './browser.mjs'
import fs from 'node:fs'
const target = process.argv[2] || 'desktop',
  mobile = target === 'touch',
  quality = process.argv[3] || 'auto'
const width = mobile ? 844 : 1440,
  height = mobile ? 390 : 900
const path = '.cache/memory-' + target + '-' + quality + '.json'
await browse({ width, height, mobile, mode: null, scale: mobile ? 3 : 2, quality }, async ({ page }) => {
  const dev = await page.context().newCDPSession(page)
  const start = Date.now(),
    samples = []
  async function check(label) {
    const { usedSize, totalSize, embedderHeapUsedSize, backingStorageSize } =
      await dev.send('Runtime.getHeapUsage')
    const mb = (v) => Math.round((v || 0) / 1048576)
    const point = {
      time: Date.now() - start,
      label,
      js: mb(usedSize),
      total_js: mb(totalSize),
      embedder: mb(embedderHeapUsedSize),
      buffers: mb(backingStorageSize),
    }
    samples.push(point)
    console.log(JSON.stringify(point))
  }
  await check('menu')
  const timer = setInterval(() => check('build'), 320)
  await page.click('#carStart')
  await page.waitForFunction(
    () => document.querySelector('#loading').hidden || window.campusStart.failed,
    null,
    { timeout: 100000 }
  )
  clearInterval(timer)
  if (await page.evaluate(() => window.campusStart.failed)) throw Error('Launch failed')
  await check('loaded')
  await page.waitForTimeout(1000)
  await dev.send('HeapProfiler.collectGarbage')
  await check('retained')
  const stats = await page.evaluate(() => {
    const scene = qa.world.scene
    let textureBytes = 0,
      geoBytes = 0
    const geos = new Set(),
      buffers = new Set(),
      images = new Set(),
      groups = {},
      attributes = {},
      types = {},
      textures = {},
      lots = {}
    function add(g, k, n) {
      g[k] = (g[k] || 0) + n
    }
    scene.traverse((o) => {
      if (!o.geometry) return
      const g = o.geometry
      let part = o
      while (part.parent && part.parent !== scene) part = part.parent
      const group = part.name || 'unnamed'
      const key =
        part === o
          ? 'loose'
          : (function () {
              let a = o
              while (a.parent !== part) a = a.parent
              return a.name
            })()
      for (const [k, attr] of Object.entries({
        ...g.attributes,
        index: g.index,
        instanceMatrix: o.instanceMatrix,
        instanceColor: o.instanceColor,
      })) {
        const b = attr?.array?.buffer
        if (!b || buffers.has(b)) continue
        buffers.add(b)
        const n = b.byteLength
        add(groups, group, n)
        if (group.startsWith('中山大学')) add(lots, key, n)
        geoBytes += n
        add(types, k + ' ' + attr.array.constructor.name, n)
        add(attributes, k, n)
      }
      geos.add(g)
      for (const m of [o.material].flat())
        for (const [k, t] of Object.entries(m || {})) {
          if (!t?.isTexture || !t.image || images.has(t.image)) continue
          images.add(t.image)
          const bytes = t.image.data?.byteLength || t.image.width * t.image.height * 4
          textureBytes += bytes
          add(
            textures,
            m.name?.startsWith('SYSU_') ? '中大 ' + m.name.replace(/_\d+$/, '') : group + ' ' + k,
            bytes
          )
        }
    })
    const mb = (o) =>
      Object.fromEntries(
        Object.entries(o)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => [k, Math.round(v / 10485.76) / 100])
      )
    return {
      geometry: geos.size,
      images: images.size,
      MiB: mb({ geoBytes, textureBytes }),
      groups: mb(groups),
      types: mb(types),
      attributes: mb(attributes),
      lots: mb(lots),
      textures: mb(textures),
    }
  })
  console.log(stats.MiB, stats.attributes)
  for (const k of ['groups', 'lots', 'textures']) console.log(k, Object.entries(stats[k]).slice(0, 5))
  fs.writeFileSync(path, JSON.stringify({ width, height, quality, samples, stats }, null, 2))
})

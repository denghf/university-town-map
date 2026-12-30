import { browse } from './browser.mjs'
const [mode = 'car', w = '1440', h = '900', type = 'desktop', quality = 'high'] = process.argv.slice(2)
const id = mode + '-' + w + '-' + h
await browse(
  { mode, width: +w, height: +h, mobile: type === 'mobile', splash: true, quality },
  async ({ page, shot }) => {
    console.log(
      await page.evaluate(() => {
        const { s, game, world, ui } = window.qa
        const r = world.renderer,
          gl = r.getContext(),
          info = gl.getExtension('WEBGL_debug_renderer_info')
        return [
          s.x,
          s.z,
          s.angle,
          s.alt,
          s.walking,
          !!s.flight,
          s.speed,
          s.cam,
          document.getElementById('street').innerText,
          world.hour,
          world.weather.kind,
          world.ratio,
          world.tier,
          r.info.render,
          info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
          game.footprint(s.x, s.z, s.angle, s.alt, s.vehicle, true),
          ui.map.places.length,
        ]
      })
    )
    await shot('home-' + id)
    await page.click('#location')
    await shot('atlas-' + id)
    await page.click('#atlas .close')
    await page.click('#pause')
    await shot('pause-' + id)
    await page.click('#resume')
    await page.keyboard.down('w')
    await page.waitForTimeout(1800)
    await page.keyboard.up('w')
    await shot('move-' + id)
    console.log(
      await page.evaluate(() => {
        const { x, z, speed, alt } = qa.s
        return [x, z, speed, alt, document.getElementById('toast').innerText]
      })
    )
  }
)

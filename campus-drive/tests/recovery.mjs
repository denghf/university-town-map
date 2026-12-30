// Exercise release recovery with a single missing file, an interrupted
// WebGL frame and a normal reload. All requests stay on the loopback host.
import assert from 'node:assert/strict'
import { listenWeb } from '../serve-web.mjs'
import { chromium } from 'playwright-core'
const server = await listenWeb({ port: 0, mount: '/campus/' })
const url = 'http://127.0.0.1:' + server.address().port + '/campus/'
let browser
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--enable-gpu'],
  })
  const page = await browser.newPage({ viewport: { width: 1070, height: 693 } })
  const errors = [],
    requests = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('request', (r) => requests.push(r.url()))
  const ready = async () => {
    await page.waitForFunction(
      () => document.getElementById('loading').hidden || window.campusStart?.failed,
      null,
      { timeout: 100000 }
    )
    assert.ok(await page.evaluate(() => !window.campusStart.failed))
    await page.waitForFunction(() => !sessionStorage.getItem('university-town.pendingLaunch'))
  }
  const retry = async (pattern) => {
    await page.waitForSelector('#startRetry')
    assert.match(await page.innerText('#errorMessage'), pattern)
    assert.ok(await page.evaluate(() => sessionStorage.getItem('university-town.pendingLaunch') === '1'))
    await Promise.all([page.waitForNavigation(), page.click('#startRetry')])
    assert.ok(await page.evaluate(() => window.campusStart.safe))
    await page.click('#walkStart')
    await ready()
    assert.equal(await page.inputValue('#quality'), 'low')
    assert.equal(await page.locator('#walkMode').getAttribute('aria-pressed'), 'true')
  }
  let dropped = 0
  await page.route('**/data/routes-*.json', (route) => {
    if (dropped) return route.continue()
    dropped++
    return route.fulfill({ status: 503, body: 'test unavailable' })
  })
  await page.goto(url)
  await page.evaluate(() => {
    localStorage.setItem('university-town.1.quality', '"high"')
    localStorage.setItem('university-town.1.mute', 'true')
  })
  await page.click('#carStart')
  await retry(/资源/)
  assert.equal(dropped, 1)
  console.log('Asset failure surfaced, recovered in low quality')
  assert.ok(
    await page.evaluate(() => {
      const gl = document.getElementById('world').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_lose_context')
      if (!ext) return false
      ext.loseContext()
      return true
    })
  )
  await retry(/图形连接/)
  console.log('Context loss surfaced, recovered in low quality')
  await page.reload()
  assert.equal(await page.evaluate(() => window.campusStart.safe), false)
  await page.click('#carStart')
  await ready()
  assert.equal(await page.inputValue('#quality'), 'high')
  assert.equal(await page.evaluate(() => localStorage.getItem('university-town.1.mute')), 'true')
  assert.deepEqual(errors, [])
  assert.ok(requests.every((v) => !v.startsWith('http') || v.startsWith(url)))
  console.log('Normal reload restored the quality choice and retained mute')
} finally {
  await browser?.close()
  server.closeAllConnections()
  server.close()
}

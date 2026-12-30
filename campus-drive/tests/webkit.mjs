// Optional local browser check for the packaged HTML and static directory.
// The installed engine is Playwright WebKit on macOS. No actual iOS device.
import { webkit } from 'playwright-core'
import { listenWeb } from '../serve-web.mjs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('.cache/shots', { recursive: true })
const engine = await webkit.launch({ headless: true })
const mount = '/archive/sysu/'
const server = await listenWeb({ mount, port: 0 })
const base = 'http://127.0.0.1:' + server.address().port + mount
const file = pathToFileURL('../交付/大学城地图.html').href
const records = [],
  fail = []
console.log('WebKit', engine.version())
const cases = [
  ['car', 1276, 801, false, false, ''],
  ['walk', 393, 852, true, true, 'E505 教室'],
  ['flight', 852, 393, true, true, ''],
  ['walk', 390, 844, true, false, 'B625 会议室'],
  ['car', 844, 390, true, false, ''],
  ['flight', 1340, 810, false, false, '谷河水杉径'],
]
try {
  for (const [mode, width, height, mobile, http, pin] of cases) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(mode)) continue
    const label = 'webkit-' + mode + '-' + width
    const row = { mode, width, height, mobile, http, pin }
    const context = await engine.newContext({
      viewport: { width, height },
      deviceScaleFactor: mobile ? 2 : 1,
      isMobile: mobile,
      hasTouch: mobile,
      offline: !http,
    })
    const page = await context.newPage()
    page.setDefaultTimeout(15000)
    const errors = [],
      requests = []
    const shot = (tag) =>
      page.screenshot({
        path: '.cache/shots/' + label + '-' + tag + '.jpg',
        type: 'jpeg',
        quality: 93,
        timeout: 14000,
      })
    const press = (selector) => (mobile ? page.tap(selector) : page.click(selector))
    page.on('pageerror', (e) => {
      errors.push(e.message.slice(0, 200))
      console.log('error', errors.at(-1))
    })
    page.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text().slice(0, 180))
        console.log('console', errors.at(-1))
      }
    })
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) requests.push(r.url())
    })
    page.on('crash', () => {
      errors.push('browser crash')
      console.log('crashed')
    })
    try {
      const url = (http ? base + 'index.html' : file) + (pin ? '#place=' + encodeURIComponent(pin) : '')
      await page.goto(url, { waitUntil: 'load', timeout: 60000 })
      console.log('open', label, http ? 'web' : 'file')
      row.gl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
      assert.ok(row.gl)
      assert.deepEqual(await page.locator('#vehicleSelect button').allTextContents(), [
        '开车',
        '走路',
        '直升机',
      ])
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      const stamp = Date.now()
      await press('#' + mode + 'Start')
      await page.waitForFunction(
        () => document.querySelector('#loading').hidden || window.campusStart?.failed,
        null,
        { timeout: 78000 }
      )
      assert.ok(!(await page.evaluate(() => window.campusStart.failed)))
      row.loadMs = Date.now() - stamp
      const id = (mode === 'flight' ? 'air' : mode) + 'Mode'
      await page.waitForSelector('#' + id + '[aria-pressed=true]')
      const size = await page.evaluate(() => [
        document.getElementById('world').width,
        document.getElementById('world').height,
      ])
      assert.ok(size.every((t) => t > 250))
      if (pin) {
        await page.waitForSelector('#atlas:not([hidden])')
        assert.equal(await page.innerText('#selected'), pin)
        if (mode === 'walk')
          assert.equal(await page.innerText('#levels [aria-pressed=true]'), pin.startsWith('B') ? '6F' : '5F')
        await shot('pin')
        await press('#go')
        await page.waitForSelector('#atlas', { state: 'hidden' })
        if (mode === 'walk')
          await page.waitForFunction(
            (p) => document.getElementById('street').textContent.includes(p.slice(0, 4)),
            pin
          )
      }
      await page.waitForTimeout(460)
      await shot('world')
      await press('#location')
      await page.fill('#find', '图书馆')
      await page.waitForFunction(() => document.querySelector('#places').textContent.includes('图书馆'))
      await press('#atlas .close')
      await press('#pause')
      await press('#resume')
      row.requests = requests.length
      row.size = size
      assert.ok(http ? requests.length > 10 && requests.every((s) => s.startsWith(base)) : !requests.length)
      assert.deepEqual(errors, [])
      console.log('PASS', JSON.stringify(row))
      records.push(row)
    } catch (error) {
      const brief = error.message.slice(0, 380)
      console.log('FAIL', label, brief)
      console.log(
        'status',
        await page
          .locator('body')
          .innerText({ timeout: 1500 })
          .then((s) => s.slice(0, 190))
          .catch(() => '-')
      )
      await shot('fail').catch(() => {})
      fail.push({ label, brief, errors })
    } finally {
      await context.close().catch(() => {})
    }
  }
} finally {
  server.closeAllConnections()
  server.close()
  await engine.close()
}
fs.writeFileSync(
  '.cache/webkit.json',
  JSON.stringify({ version: engine.version(), cases: records, fail }, null, 2)
)
assert.ok(!fail.length, fail.map((q) => q.label).join(','))

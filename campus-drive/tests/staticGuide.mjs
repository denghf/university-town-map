// Open a deep link using the actual distributed static site, including
// the selected room and floor. Serve inside a subdirectory as well.
import { listenWeb } from '../serve-web.mjs'
import { browse } from './browser.mjs'
import assert from 'node:assert/strict'
import path from 'node:path'

const root = path.resolve(process.argv[2] || 'dist/web')
const mount = '/campus/visit/'
const server = await listenWeb({ port: 0, root, mount })
const failures = []
server.on('request', (req, res) =>
  res.once('finish', () => {
    if (res.statusCode >= 400 && req.method === 'GET') {
      failures.push([req.url, res.statusCode])
      console.log('Unexpected response', failures.at(-1))
    }
  })
)
const base = 'http://127.0.0.1:' + server.address().port + mount
try {
  const url = base + 'guide.html'
  const res = await fetch(url, { method: 'HEAD' })
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('cache-control'), 'no-cache')
  assert.equal((await fetch(base + 'qa/play.html', { method: 'HEAD' })).status, 404)
  await browse({ url, width: 1370, height: 842, mode: null }, async ({ page, shot, requests }) => {
    assert.equal(await page.locator('.open').evaluate((a) => a.href), base + 'index.html')
    await page.click('#filters button:first-child')
    const links = await page.locator('#index a').evaluateAll((list) => list.map((a) => a.href))
    assert.equal(links.length, 1533)
    assert.equal(new Set(links).size, 1533)
    assert.ok(links.every((href) => href.startsWith(base + 'index.html#place=')))
    await page.fill('#query', 'Ｂ６２５')
    const name = 'B625 会议室'
    await page.getByRole('link', { name, exact: true }).click()
    await page.waitForURL(base + 'index.html#place=' + encodeURIComponent(name))
    await page.click('#carStart')
    await page.waitForSelector('#atlas:not([hidden])', { timeout: 60000 })
    assert.equal(await page.innerText('#selected'), name)
    assert.equal(await page.locator('#levels [aria-pressed=true]').innerText(), '6F')
    await page.click('#go')
    await page.waitForSelector('#atlas', { state: 'hidden' })
    assert.equal(await page.locator('#carMode').getAttribute('aria-pressed'), 'true')
    await shot('guide-drive-B625')
    assert.ok(requests.length > 10 && requests.every((q) => q.startsWith(base)))
    console.log('Static guide', links.length, 'links, B625/6F, car,', requests.length, 'same-origin requests')
  })
  assert.deepEqual(failures, [])
} finally {
  server.closeAllConnections()
  server.close()
}

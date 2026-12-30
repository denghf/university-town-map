import assert from 'node:assert/strict'
import fs from 'node:fs'
import { browse } from './browser.mjs'
import { listenWeb } from '../serve-web.mjs'
const offlineFile = process.argv[2] || 'dist/offline/index.html'
const single = fs.readFileSync(offlineFile, 'utf8')
assert(
  !/window\.qa\s*=|自动驾驶|环岛挑战|配送任务|广工漫游|__TEST__|(?:src|srcset)="https?:/u.test(single),
  'Unexpected debug, original mode, or remote dependency'
)
const server = await listenWeb({ port: 0, mount: '/university/' })
const prefix = 'http://127.0.0.1:' + server.address().port + '/university/'
const rows = [
  ['car', 1440, 900, false],
  ['walk', 393, 852, true],
  ['flight', 852, 393, true],
  ['car', 1220, 822, false, true],
]
try {
  for (const [mode, width, height, mobile, online = false] of rows) {
    const url = online ? prefix : offlineFile
    await browse(
      { url, mode, width, height, mobile, splash: true, offline: !online },
      async ({ page, shot, requests, startChoices }) => {
        assert.equal(await page.evaluate(() => typeof window.qa), 'undefined')
        const button = page.locator('#' + (mode === 'flight' ? 'air' : mode) + 'Mode')
        await page.waitForSelector('#modes button[aria-pressed="true"]')
        assert.equal(await button.getAttribute('aria-pressed'), 'true')
        assert.deepEqual(startChoices, ['开车', '走路', '直升机'])
        assert.deepEqual(await page.locator('#modes button').allTextContents(), ['开车', '走路', '直升机'])
        if (mode === 'walk') assert.match(await page.innerText('#street'), /北门牌坊/)
        const canvas = await page.locator('#world').evaluate((c) => [c.width, c.height])
        assert(canvas[0] > 200 && canvas[1] > 150)
        await shot('release-' + (online ? 'web' : mode))
        await page.click('#location')
        await page.fill('#find', '图书馆')
        assert.match(await page.innerText('#places'), /图书馆/)
        await page.click('#atlas .close')
        await page.click('#pause')
        await page.click('#resume')
        if (online)
          assert(requests.length >= 3 && requests.every((url) => url.startsWith(prefix)), requests.join('\n'))
        else assert.equal(requests.length, 0)
        console.log(online ? 'HTTP' : 'file', mode, canvas, requests.length + ' requests')
      }
    )
  }
} finally {
  server.closeAllConnections()
  server.close()
}

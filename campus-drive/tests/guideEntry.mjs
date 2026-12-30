// Only a recognized SYSU pin can open the map on launch. The visitor
// still chooses the mode first and confirms a walk, drive or flight.
import { browse } from './browser.mjs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const file = pathToFileURL(process.argv[2] || 'dist/offline/index.html')
for (const [name, mode, mobile, label] of [
  ['E505 教室', 'walk', false, '5F'],
  ['B625 会议室', 'car', true, '6F'],
  ['谷河水杉径', 'flight', true, null],
  ['未收录的地点', 'walk', true, null],
]) {
  const url = file.href + '#place=' + encodeURIComponent(name)
  const width = mobile ? (mode === 'flight' ? 852 : 393) : 1390,
    height = mobile ? (mode === 'flight' ? 393 : 852) : 836
  await browse({ url, mode, width, height, mobile, offline: true }, async ({ page, requests, shot }) => {
    const map = page.locator('#atlas')
    const start = await page.innerText('#street')
    if (mode === 'walk') assert.match(start, /北门牌坊/)
    if (name === '未收录的地点') {
      assert.ok(!(await map.isVisible()))
    } else {
      assert.ok(await map.isVisible())
      assert.equal(await page.innerText('#selected'), name)
      if (label) assert.equal(await page.innerText('#levels [aria-pressed=true]'), label)
      await shot('guide-entry-' + mode)
      if (mode === 'walk') {
        await page.click('#go')
        await page.waitForFunction(() => document.getElementById('street').textContent.includes('E505'))
      } else {
        await page.click('#atlas .close')
      }
      assert.ok(!(await map.isVisible()))
    }
    assert.equal(requests.length, 0)
    console.log(mode, start, name, 'OK')
  })
}

import { browse } from './browser.mjs'
import assert from 'node:assert/strict'
async function check(width, height, mobile) {
  await browse(
    { width, height, mobile, mode: 'walk', quality: mobile ? 'low' : 'high' },
    async ({ page, shot }) => {
      await page.click('#radar')
      for (const [from, k, to] of [
        ['A206', 1, 'A105'],
        ['B205', 4, 'B403'],
        ['C206', 3, 'C305'],
        ['D304', 5, 'D503'],
        ['E101', 2, 'E201'],
        ['A、B 座间门', 2, 'A206'],
      ]) {
        await page.fill('#find', from)
        const target = page.locator('[data-floor="' + k + '"]')
        await target.waitFor({ state: 'visible' })
        if (mobile) await target.tap()
        else await target.click()
        assert.equal(await page.locator('#selected').textContent(), to + ' 教室', from + '→' + k)
        assert.equal(await page.locator('#levels button[aria-pressed=true]').textContent(), k + 'F')
      }
      await page.fill('#find', 'E503')
      await page.waitForSelector('#levels button[aria-pressed=true]')
      await page.waitForTimeout(260)
      await shot('map-school-' + width)
      assert.equal(await page.locator('#selected').textContent(), 'E503 教室')
      assert.equal(await page.locator('#levels button[aria-pressed=true]').textContent(), '5F')
      for (const floor of [2, 4, 3]) {
        const target = page.locator('[data-floor="' + floor + '"]')
        if (mobile) await target.tap()
        else await target.click()
        assert.equal(await page.locator('#selected').textContent(), 'E' + floor + '03 教室')
      }
      await page.click('#go')
      await page.waitForTimeout(350)
      const pos = await page.evaluate(() => {
        const { s } = qa
        return [s.x, s.z, s.alt, s.walking, document.querySelector('#street').textContent]
      })
      assert.ok(Math.abs(pos[2] - 8.16) < 0.035 && pos[3], JSON.stringify(pos))
      await shot('entered-school-' + width)
      console.log(pos)
    }
  )
}
for (const p of [
  [1390, 865, false],
  [393, 852, true],
  [852, 393, true],
])
  await check(...p)

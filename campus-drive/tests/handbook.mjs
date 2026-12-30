// Use the real file pair, in a network-disabled browser. Restrict navigation
// to the exact game name and test every destination, not just the first card.
import { browse } from './browser.mjs'
import assert from 'node:assert/strict'
import { places } from '../src/town/points.js'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const base = process.argv[2] || '../交付'
const url = pathToFileURL(path.resolve(base, '中大东校园导览.html')).href
const play = pathToFileURL(path.resolve(base, '大学城地图.html')).href
const names = places.filter((p) => p.area === 'sysu').map((p) => p.name)
for (const [width, height, mobile] of [
  [1440, 900, false],
  [393, 852, true],
  [852, 393, true],
  [320, 568, true],
  [768, 1024, true],
]) {
  await browse(
    { width, height, url, mobile, mode: null, offline: true },
    async ({ page, requests, shot }) => {
      const press = async (selector) => (mobile ? page.tap(selector) : page.click(selector))
      const widthCheck = async () => {
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      }
      const view = async (section) => {
        await page.locator('#' + section).evaluate((node) => node.scrollIntoView())
        await page.waitForTimeout(221)
        await shot('guide-' + section + '-' + width)
      }
      await widthCheck()
      await view('top')
      assert.equal(await page.locator('.open').evaluate((a) => a.href), play)
      assert.ok(await page.locator('a[href="#directory"]').isVisible())
      await view('guide')
      const count = await page.locator('#markers button').count()
      assert.equal(count, 8)
      const frames = await page.evaluate(async () => {
        const pins = document.querySelectorAll('#markers button')
        const list = []
        for (const pin of pins) {
          const r = pin.getBoundingClientRect()
          if (
            !pin.contains(document.elementFromPoint(r.x + r.width * 0.5, r.y + r.height * 0.5)) &&
            r.y > 0 &&
            r.bottom < innerHeight
          )
            throw new Error('Hidden marker')
          pin.click()
          for (const thumbnail of document.querySelectorAll('#thumbs button')) {
            thumbnail.click()
            const title = document.getElementById('name').textContent
            const photo = document.getElementById('shot')
            await Promise.all([photo.decode(), thumbnail.firstChild.decode()])
            if (photo.naturalWidth < 720 || title !== photo.alt) throw new Error(title)
            list.push([title, document.getElementById('pin').href])
          }
        }
        return list
      })
      assert.equal(frames.length, 33)
      for (const [name, href] of frames) {
        assert.ok(names.includes(name))
        assert.equal(href, play + '#place=' + encodeURIComponent(name))
      }
      await press('#markers button:nth-child(3)')
      assert.equal(await page.innerText('#name'), '科研广场日晷')
      await view('story')
      await press('#chapters button:nth-child(2)')
      await press('#back')
      assert.equal(await page.innerText('#name'), 'E505 教室')
      await press('#next')
      assert.equal(await page.innerText('#name'), '公共教学楼A座')
      await press('#thumbs button:nth-child(2)')
      await press('#photo')
      await page.keyboard.press('ArrowRight')
      assert.match(await page.innerText('#zoom span'), /C201/)
      await widthCheck()
      await press('#previous')
      assert.match(await page.innerText('#zoom span'), /A206/)
      if (mobile) await press('#close')
      else await page.keyboard.press('Escape')
      assert.ok(!(await page.isVisible('#zoom')))
      await view('directory')
      await widthCheck()
      await press('#filters button:first-child')
      assert.equal(await page.locator('details').count(), 72)
      const get = () =>
        page.locator('#index a').evaluateAll((items) => items.map((a) => [a.textContent, a.href]))
      const all = await get()
      assert.deepEqual(all.map((q) => q[0]).sort(), names.slice().sort())
      for (const [name, href] of all) assert.equal(href, play + '#place=' + encodeURIComponent(name))
      const subsets = []
      for (let n = 2; n <= 10; n++) {
        await press('#filters button:nth-child(' + n + ')')
        const links = await get()
        assert.ok(links.length)
        subsets.push(...links.map((q) => q[0]))
      }
      assert.deepEqual(subsets.sort(), names.slice().sort())
      await widthCheck()
      await page.fill('#query', '不存在999')
      assert.equal((await get()).length, 0)
      assert.match(await page.innerText('#hint'), /没有匹配/)
      await page.fill('#query', 'Ａ－２０６')
      assert.ok((await get()).some(([n]) => n === 'A206 教室'))
      await widthCheck()
      await view('checks')
      for (const [input, label] of [
        ['东图', '东校园图书馆'],
        ['化材楼', '化学材料综合楼'],
        ['公教楼Ａ２楼０６', 'A206 教室'],
        ['B625 会议室', 'B625 会议室'],
      ]) {
        await page.fill('#query', input)
        assert.ok(
          (await get()).some(([n]) => n === label),
          input
        )
      }
      await page.fill('#query', 'E505')
      assert.ok((await get()).some(([n]) => n === 'E505 教室'))
      if (width === 1440 || width === 393) {
        const chosen = page.getByRole('link', { name: 'E505 教室', exact: true })
        if (mobile) await chosen.tap()
        else await chosen.click()
        await page.waitForURL(play + '#place=' + encodeURIComponent('E505 教室'))
        await press('#walkStart')
        await page.waitForSelector('#atlas:not([hidden])', { timeout: 75000 })
        assert.equal(await page.innerText('#selected'), 'E505 教室')
        assert.equal(await page.locator('#levels [aria-pressed=true]').innerText(), '5F')
      }
      assert.equal(requests.length, 0)
      console.log(
        width,
        height,
        'sections',
        count,
        'photos',
        frames.length,
        'addresses',
        all.length,
        'offline',
        !requests.length
      )
    }
  )
}

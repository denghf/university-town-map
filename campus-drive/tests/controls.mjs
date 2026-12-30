// Real browser input. Do not directly modify state to pass these checks.
import { browse } from './browser.mjs'
import assert from 'node:assert/strict'
const modes = process.argv.slice(2)
const active = (key) => !modes.length || modes.includes(key)
const harness = ({ page, shot }) => {
  const press = (k) => page.keyboard.press(k)
  const wait = (fn, arg, timeout = 6500) => page.waitForFunction(fn, arg, { timeout })
  const mode = async (id) => {
    await wait((a) => document.querySelector('#' + a + 'Mode')?.getAttribute('aria-pressed') === 'true', id)
    const m = await page.evaluate(() => (qa.s.flight ? 'air' : qa.s.walking ? 'walk' : 'car'))
    assert.equal(m, id)
  }
  const state = () =>
    page.evaluate(() => {
      const { s, world, ui, game } = qa
      return {
        x: s.x,
        z: s.z,
        y: s.alt,
        speed: s.speed,
        cam: s.cam,
        dx: s.stick.x,
        dz: s.stick.y,
        flight: s.flight?.mode,
        hour: world.hour,
        kind: world.weather.kind,
        paused: ui.paused(),
        keys: [...game.keys],
        street: document.querySelector('#street').textContent,
      }
    })
  const read = (id) => page.innerText('#' + id)
  const still = async () => {
    const a = await state()
    await page.waitForTimeout(263)
    assert.deepEqual(await state(), a, 'Movement continued with a dialog open')
    assert(a.paused)
    assert(!a.keys.length)
  }
  async function search(text, action = '') {
    await page.click('#location')
    await page.fill('#find', text)
    if (action) {
      assert(!(await page.isDisabled('#' + action)))
      await page.click('#' + action)
      await page.waitForSelector('#atlas', { state: 'hidden' })
    }
  }
  return { page, shot, press, wait, mode, state, read, still, search }
}
if (active('desktop'))
  await browse({ width: 1390, height: 847, quality: 'high' }, async (api) => {
    const { page, shot, press, wait, mode, state, read, still, search } = harness(api)
    await mode('car')
    await press('e')
    await mode('walk')
    await press('e')
    await mode('car')
    let before = await state()
    await press('c')
    assert.notEqual((await state()).cam, before.cam)
    await shot('drive-seat')
    await press('2')
    await mode('walk')
    await page.keyboard.down('w')
    await wait((b) => Math.hypot(qa.s.x - b.x, qa.s.z - b.z) > 0.69, before)
    await press('Escape')
    await page.keyboard.up('w')
    await still()
    await page.click('#light')
    await page.click('#weather')
    assert.equal((await state()).hour, 1)
    assert.equal((await state()).kind, 1)
    const was = await read('sound')
    await page.click('#sound')
    assert.notEqual(await read('sound'), was)
    await page.click('#resume')
    await press('t')
    assert.equal((await state()).hour, 2)
    await page.waitForTimeout(472)
    await shot('play-rain')
    await press('j')
    assert(!(await page.isVisible('#hud')))
    await page.click('#restore')
    await press('u')
    assert.equal(await read('sound'), was)
    await press('t')
    for (let i = 0; i < 3; i++) await press('y')
    assert.equal((await state()).hour + (await state()).kind, 0)
    await search('这样的教学楼不存在')
    assert((await page.isDisabled('#go')) && (await page.isDisabled('#route')))
    await page.fill('#find', 'Ｅ－５０３')
    assert.match(await read('selected'), /E503/)
    await page.keyboard.type('mmmm')
    assert(await page.isVisible('#atlas'))
    await still()
    for (const name of ['town', 'gdut', 'sysu']) await page.click('[data-area=' + name + ']')
    await page.fill('#find', '图书馆')
    await page.click('#route')
    await wait(() => qa.s.destination && qa.s.guidePath?.length > 2)
    await page.waitForTimeout(280)
    await shot('walk-guide')
    await page.click('#guidance')
    assert.equal(await read('route'), '取消指路')
    await page.click('#route')
    await wait(() => !qa.s.destination)
    await search('E303', 'go')
    await wait(() => qa.s.alt > 7.9)
    await search('E503', 'route')
    await wait(() => qa.s.guidePath?.length > 1 && qa.s.destination?.code === 'E503')
    await shot('class-guide')
    await press('1')
    await mode('car')
    await press('r')
    await press('3')
    await mode('air')
    await wait(() => qa.s.alt > 9)
    await press('x')
    await wait(() => qa.s.flight?.mode === 'land')
    await press('x')
    await wait(() => qa.s.flight?.mode === 'manual')
    await press('c')
    await page.waitForTimeout(350)
    await shot('flight-seat')
    await press('b')
    await mode('car')
    await press('e')
    await mode('walk')
    console.log(
      'Desktop controls, cameras, movement, pause, weather, indoor and outdoor guidance, flight and landing cancellation OK'
    )
  })
if (active('mobile'))
  for (const [width, height] of [
    [390, 844],
    [852, 393],
    [568, 320],
    [768, 1024],
  ]) {
    await browse({ width, height, mobile: true, quality: 'low', mode: 'car' }, async (api) => {
      const { page, shot, state, wait, mode, still } = harness(api)
      page.setDefaultTimeout(5600)
      const session = await page.context().newCDPSession(page)
      const at = async (selector, id, dx = 0, dy = 0) => {
        const b = await page.locator(selector).boundingBox()
        assert(b, selector + ' is missing')
        return { x: b.x + b.width * (0.5 + dx), y: b.y + b.height * (0.5 + dy), id }
      }
      const touch = (type, ...touchPoints) =>
        session.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints })
      const tap = (id) => page.tap('#' + id)
      const suffix = width + 'x' + height
      await mode('car')
      const p = await state()
      const down = await at('#stick', 1, 0, -0.33)
      await touch('Start', down)
      await wait(() => qa.s.driveInput.gas > 0.7)
      await wait((p) => Math.hypot(qa.s.x - p.x, qa.s.z - p.z) > 0.35, p)
      await touch('Move', await at('#stick', 1, 0.34, -0.23))
      await wait(() => qa.s.driveInput.steer > 0.4)
      const brake = await at('#up', 2)
      await touch('Start', await at('#stick', 1, 0.34, -0.23), brake)
      await wait(() => qa.game.keys.has('Space') && qa.s.driveInput.steer > 0.4)
      await shot('mobile-car-' + suffix)
      await touch('End')
      await wait(() => !qa.game.keys.size && !qa.s.driveInput.steer && !qa.s.driveInput.gas)
      await touch('Start', await at('#up', 8))
      await wait(() => Math.abs(qa.s.speed) < 0.11)
      await touch('End')
      await tap('walkMode')
      await mode('walk')
      const from = await state()
      await touch('Start', await at('#stick', 3))
      await touch('Move', await at('#stick', 3, 0, -0.518))
      await wait((p) => qa.s.stick.sprint && Math.hypot(qa.s.x - p.x, qa.s.z - p.z) > 0.56, from)
      await touch('Cancel')
      await wait(() => !qa.s.stick.sprint && !qa.s.stick.y)
      await tap('radar')
      await still()
      const dist = async () =>
        page.locator('#chart').evaluate((c) => c.toDataURL('image/png').slice(500, 4900))
      const a = await dist()
      await touch('Start', await at('#chart', 4, -0.05), await at('#chart', 5, 0.05))
      await touch('Move', await at('#chart', 4, -0.24), await at('#chart', 5, 0.24))
      await touch('End')
      await page.waitForTimeout(106)
      assert.notEqual(a, await dist(), 'Pinch did not change map pixels')
      await page.fill('#find', '明德园10')
      await tap('route')
      await wait(() => qa.s.destination?.name.includes('明德园10'))
      await shot('mobile-walk-' + suffix)
      await tap('pause')
      await still()
      await tap('resume')
      await tap('airMode')
      await mode('air')
      await wait(() => qa.s.alt > 7)
      await touch('Start', await at('#up', 6))
      await wait(() => qa.game.keys.has('Space'))
      await touch('End')
      await touch('Start', await at('#down', 7))
      await wait(() => qa.game.keys.has('ShiftLeft'))
      await touch('End')
      await tap('view')
      await page.waitForTimeout(315)
      await shot('mobile-air-' + suffix)
      await tap('carMode')
      await mode('car')
      console.log(
        suffix,
        'simultaneous touch steering/braking, walking, pinch, flight, release and cancel OK'
      )
    })
  }

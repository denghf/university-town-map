import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
export const dir = '.cache/shots'
fs.mkdirSync(dir, { recursive: true })
export async function browse(
  {
    width = 1440,
    height = 900,
    mobile = false,
    url = 'qa/play.html',
    quality,
    mode = 'car',
    splash = false,
    scale = 1,
    editable = false,
    offline = false,
  } = {},
  run
) {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--enable-gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
  })
  const page = await b.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: scale,
  })
  if (offline) await page.context().setOffline(true)
  const errors = [],
    requests = []
  const shot = async (name) => {
    await page.screenshot({ path: dir + '/' + name + '.jpg', type: 'jpeg', quality: 94 })
  }
  const start = Date.now()
  try {
    page.on('pageerror', (e) => {
      console.log('ERROR', e.stack?.slice(0, 1500))
      errors.push(e.message)
    })
    page.on('console', async (m) => {
      if (m.type() === 'error') {
        const msg = m.text().slice(0, 900)
        console.log(
          'ERR',
          msg,
          await m
            .args()[0]
            ?.evaluate((x) => x?.stack?.slice(0, 750))
            .catch(() => null)
        )
        errors.push(msg)
      } else if (m.type() === 'warning' && process.env.DEBUG_GAME) console.log('WARN', m.text().slice(0, 300))
    })
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) requests.push(r.url())
    })
    if (editable)
      await page.addInitScript(() => {
        window.editableCampus = true
      })
    await page.addInitScript((q) => {
      if (q) localStorage.setItem('university-town.1.quality', JSON.stringify(q))
    }, quality || null)
    await page.goto(/^(?:https?|file):/.test(url) ? url : pathToFileURL(path.resolve(url)).href)
    const startChoices = await page.locator('#vehicleSelect button').allTextContents()
    if (splash) await shot('splash-' + width + '-' + height)
    if (mode) {
      await page.click('#' + mode + 'Start')
      await page.waitForFunction(
        () => document.querySelector('#loading').hidden || window.campusStart.failed,
        null,
        { timeout: 100000 }
      )
      if (await page.evaluate(() => window.campusStart.failed)) throw new Error('Launch failed')
      await page.waitForTimeout(200)
      console.log('started', width, height, mode, (Date.now() - start) / 1000)
    }
    await run({ page, shot, errors, requests, startChoices })
    if (errors.length) throw Error(errors[0])
  } finally {
    await b.close()
  }
}

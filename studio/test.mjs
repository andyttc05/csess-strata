import { launch } from './browser.mjs'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const url = process.env.EXHIBITION_URL || 'http://localhost:4173/'
const out = process.env.EXHIBITION_URL ? 'reviews/live' : 'reviews/screens'
mkdirSync(out, { recursive: true })
const errors = []
async function page(b, width, height, options = {}, noGPU = false) {
  const ctx = await b.newContext({ viewport: { width, height }, ...options })
  const p = await ctx.newPage()
  p.setDefaultTimeout(7000)
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
  })
  if (noGPU)
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (key, ...args) {
        return key === 'webgl2' ? null : get.call(this, key, ...args)
      }
    })
  await p.goto(url)
  await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = 'eager'
        return i.decode()
      }),
    )
  })
  await p.waitForTimeout(240)
  assert.equal(await p.locator('canvas').isVisible(), !noGPU)
  return p
}
async function pixels(p) {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
  return p.locator('canvas').evaluate((c) => {
    const small = document.createElement('canvas')
    small.width = small.height = 120
    let ctx = small.getContext('2d')
    ctx.drawImage(c, 0, 0, 120, 120)
    const data = ctx.getImageData(0, 0, 120, 120).data
    let count = 0,
      edge = 0,
      hash = 0
    for (let i = 0; i < 14400; i++) {
      if (data[i * 4 + 3] === 0) continue
      count++
      hash = (hash * 31 + data[i * 4 + 1]) | 0
      if (i % 120 <= 1 || i % 120 >= 118 || i < 240 || i >= 14160) edge++
    }
    if (edge > 0 || count < 300) throw Error('Framing ' + edge + ' ' + count)
    return { count, hash }
  })
}
const snap = (p, name, fullPage = false) => p.screenshot({ path: out + '/' + name + '.png', fullPage })
const checkLayout = async (p) =>
  assert.ok(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth === innerWidth &&
        [...document.querySelectorAll('.modes button,.utilities button,nav a')].every(
          (e) => e.getBoundingClientRect().right <= innerWidth,
        ),
    ),
  )
async function desktop(b, engine) {
  const p = await page(b, 1440, 900)
  const initial = await pixels(p)
  await checkLayout(p)
  await snap(p, engine)
  if (engine === 'chrome') await snap(p, 'exhibition', true)
  const c = p.locator('canvas')
  const box = await c.boundingBox()
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x + 167, y + 33, { steps: 9 })
  await p.mouse.up()
  assert.notDeepEqual(await pixels(p), initial)
  await p.click('#resetView')
  await p.waitForTimeout(850)
  assert.deepEqual(await pixels(p), initial)
  await c.focus()
  await p.keyboard.press('ArrowLeft')
  assert.notDeepEqual(await pixels(p), initial)
  await p.keyboard.press('Home')
  await p.waitForTimeout(810)
  for (let i = 0; i < 9; i++) await p.keyboard.press('-')
  const small = await pixels(p)
  assert.ok(small.count < initial.count * 0.7)
  for (let i = 0; i < 15; i++) await p.keyboard.press('=')
  const large = await pixels(p)
  await p.keyboard.press('=')
  assert.deepEqual(large, await pixels(p))
  assert.ok(large.count > initial.count)
  await p.mouse.move(x, y)
  await p.keyboard.down('Shift')
  await p.mouse.wheel(0, 360)
  await p.keyboard.up('Shift')
  await p.waitForTimeout(180)
  assert.ok((await pixels(p)).count < large.count)
  await p.click('#play')
  const moving = await pixels(p)
  await p.waitForTimeout(400)
  assert.notDeepEqual(moving, await pixels(p))
  await p.click('#play')
  await p.click('#focus')
  assert.ok(await p.locator('.expanded').count())
  await pixels(p)
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('.expanded').count(), 0)
  await p.click('.modes button:nth-child(2)')
  await p.waitForTimeout(720)
  const halfway = await pixels(p)
  await p.waitForTimeout(1080)
  const end = await pixels(p)
  assert.notDeepEqual(halfway, end)
  assert.notDeepEqual(initial, end)
  await p.click('.about')
  assert.ok(await p.locator('dialog').isVisible())
  await p.keyboard.press('Escape')
  assert.ok(!(await p.locator('dialog').isVisible()))
  console.log(engine, 'mouse, reset, keyboard, wheel, zoom bounds, spin, expansion, morph and dialog passed')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.locator('.modes button').first().click()
  let hashes = new Set()
  for (let k = 1; k <= 5; k++) {
    await p.keyboard.press(String(k))
    const shot = await pixels(p)
    if (k === 1) assert.deepEqual(shot, initial)
    await p.waitForTimeout(100)
    assert.deepEqual(shot, await pixels(p))
    hashes.add(shot.hash)
    if (engine === 'chrome' && k > 1) await snap(p, 'view-' + k)
  }
  assert.equal(hashes.size, 5)
  for (let s of ['studies', 'identity']) {
    await p.click('nav [href="#' + s + '"]')
    await p.waitForTimeout(120)
    assert.ok(p.url().endsWith('#' + s))
    if (s === 'studies') await p.click('footer a:last-child')
  }
  for (let i = 0; i < 2; i++) {
    const dl = p.waitForEvent('download')
    await p.locator('.downloads a').nth(i).click()
    assert.ok((await dl).suggestedFilename().startsWith('CSESS'))
  }
  await p.click('footer a:last-child')
  await p.waitForTimeout(120)
  assert.equal(await p.evaluate(() => scrollY), 0)
  console.log(engine, 'five unique reduced-motion views, navigation and both downloads passed')
  if (engine === 'chrome') {
    const result = await new AxeBuilder({ page: p }).analyze()
    console.log(
      'axe',
      result.violations.map((v) => [v.id, v.nodes.map((n) => n.target).join(' ')]),
    )
    assert.equal(result.violations.length, 0)
  }
  await p.context().close()
}
async function mobile(b, engine) {
  const p = await page(b, 390, 844, { isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  for (let [width, height] of [
    [320, 568],
    [360, 740],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(180)
    await checkLayout(p)
    await pixels(p)
    if (engine === 'chrome' || width === 390) await snap(p, engine + '-' + width)
  }
  const orig = await pixels(p)
  await p.locator('.modes button').nth(2).tap()
  assert.notDeepEqual(await pixels(p), orig)
  await p.locator('#resetView').tap()
  assert.deepEqual(await pixels(p), orig)
  if (engine === 'chrome') {
    const session = await p.context().newCDPSession(p)
    const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
    const point = (x, id = 0) => ({ x, y: 450, id })
    await touch('touchStart', point(150))
    await touch('touchMove', point(238))
    await touch('touchEnd')
    assert.notDeepEqual(await pixels(p), orig)
    await p.locator('#resetView').tap()
    await touch('touchStart', point(87), point(303, 1))
    await touch('touchMove', point(147), point(243, 1))
    await touch('touchEnd')
    assert.ok((await pixels(p)).count < orig.count * 0.75)
    console.log(engine, 'emulated touchscreen drag and pinch passed')
  }
  console.log(engine, 'responsive bounds, touch mode and reset passed')
  await p.context().close()
  const f = await page(b, 1280, 760, {}, true)
  for (let i = 0; i < 5; i++) {
    await f.locator('.modes button').nth(i).click()
    assert.ok(
      await f.locator('#poster').evaluate(async (el, i) => {
        await el.decode()
        return el.src.endsWith(i + '.webp')
      }, i),
    )
  }
  assert.ok(!(await f.locator('#play').isVisible()))
  await snap(f, 'fallback-' + engine)
  console.log(engine, 'five stills in forced graphics fallback passed')
  await f.context().close()
}
for (let e of ['chrome', 'webkit']) {
  let browser = await launch(e)
  console.log(e, browser.version(), url)
  try {
    await desktop(browser, e)
    await mobile(browser, e)
  } finally {
    await browser.close()
    if (errors.length) console.log('errors', errors)
  }
}
assert.deepEqual(errors, [])
console.log('No page, console or HTTP errors')

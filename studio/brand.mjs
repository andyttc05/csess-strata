import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
const colors = [
  '#491575',
  '#9655d0',
  '#ad74e2',
  '#50157d',
  '#c093f5',
  '#50157d',
  '#8643c5',
]
const mono =
  'M60 27.5 30 9.5 8 22.7V41.8L30 55 40.417 48.75 20 36.5V27L35 18 60 33V42.5L35 27.5 27.917 31.75 48.333 44V53.5L30 64.5 0 46.5V18L30 0 60 18Z'
// Each change of plane shares the exact endpoints of its adjoining face.
const pieces = [
  '0,18 30,0 30,9.5 0,27.5',
  '30,0 60,18 60,27.5 30,9.5',
  '0,27.5 8,22.7 8,41.8 0,46.5',
  '0,46.5 8,41.8 30,55 22.083,59.75',
  '22.083,59.75 48.333,44 48.333,53.5 30,64.5',
  '20,27 27.917,31.75 48.333,44 40.417,48.75 20,36.5',
  '20,27 35,18 60,33 60,42.5 35,27.5 27.917,31.75',
]
// Parallel edges lie on a 3:5 slope.
for (const [name, fill] of Object.entries({
  mark: '',
  ink: '#1c1921',
  violet: '#6526ba',
  white: '#fff',
})) {
  const body = fill
    ? '<path d="' + mono + '" fill="' + fill + '"/>'
    : pieces
        .map(
          (pts, i) =>
            '<polygon fill="' + colors[i] + '" points="' + pts + '"/>',
        )
        .join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 64 68" width="960" height="1020"><title>CSESS</title>' +
    body +
    '</svg>'
  writeFileSync('docs/assets/' + name + '.svg', svg)
  await sharp(Buffer.from(svg), { density: 144 })
    .png()
    .toFile('docs/assets/' + name + '.png')
}
const { launch } = await import('./browser.mjs')
const browser = await launch()
const page = await browser.newPage({
  viewport: { width: 1290, height: 900 },
  deviceScaleFactor: 2,
})
await page.goto(new URL('specimen.html', import.meta.url).href)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'reviews/identity.png', fullPage: true })
await browser.close()

import { build } from 'esbuild'
import { launch } from './browser.mjs'
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
mkdirSync('.work', { recursive: true })
await build({ entryPoints: ['studio/concepts.js'], bundle: true, outfile: '.work/concepts.js' })
let b = await launch(),
  p = await b.newPage()
p.on('console', (m) => console.log(m.text()))
await p.setContent('<canvas width="1200" height="1200"></canvas>')
await p.addScriptTag({ path: '.work/concepts.js' })
const inputs = []
for (let i = 0; i < 6; i++)
  for (let j = 0; j < 3; j++) {
    let img = sharp(Buffer.from(await p.evaluate(([i, j]) => show(i, j * 0.55), [i, j]), 'base64'))
    if (j === 1)
      await img
        .clone()
        .resize(900)
        .png()
        .toFile('docs/assets/study-' + i + '.png')
    inputs.push({
      input: await img.resize(300).png().toBuffer(),
      left: (i % 2) * 900 + j * 300,
      top: Math.floor(i / 2) * 300,
    })
  }
await sharp({ create: { width: 1800, height: 900, channels: 3, background: '#f4f3f8' } })
  .composite(inputs)
  .png()
  .toFile('reviews/studies.png')
await b.close()

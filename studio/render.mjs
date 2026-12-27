import { build } from 'esbuild'
import { launch } from './browser.mjs'
import sharp from 'sharp'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
mkdirSync('.work', { recursive: true })
await build({ entryPoints: ['studio/frames.js'], bundle: true, outfile: '.work/frames.js' })
const b = await launch(),
  p = await b.newPage()
const names = ['Signature', 'C', 'S', 'E', 'Beyond']
await p.setContent('<canvas width="3200" height="3200"></canvas>')
await p.addScriptTag({ path: '.work/frames.js' })
for (let i = 0; i < 5; i++) {
  const shot = Buffer.from(await p.evaluate((i) => shot(i), i), 'base64')
  writeFileSync('renders/' + names[i] + '.png', shot)
  await sharp(shot)
    .resize(1440)
    .webp({ quality: 94 })
    .toFile('docs/assets/view-' + i + '.webp')
}
if (process.argv.includes('--movie')) {
  await p.evaluate(() => {
    const c = document.querySelector('canvas')
    c.width = c.height = 1440
  })
  mkdirSync('.work/frames', { recursive: true })
  let f = 0
  for (let i = 0; i < 5; i++) {
    for (let k = -32; k < 49; k++) {
      const file = '.work/frames/' + String(f++).padStart(4, '0') + '.png'
      if (k <= 0)
        await sharp('renders/' + names[i] + '.png')
          .resize(1080)
          .flatten({ background: '#f5f3f9' })
          .png()
          .toFile(file)
      else
        await sharp(Buffer.from(await p.evaluate(([i, k]) => shot(i, k / 49), [i, k]), 'base64'))
          .resize(1080)
          .flatten({ background: '#f5f3f9' })
          .png()
          .toFile(file)
    }
  }
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-framerate',
    '30',
    '-i',
    '.work/frames/%04d.png',
    '-pix_fmt',
    'yuv420p',
    '-c:v',
    'libx264',
    '-crf',
    '16',
    '-movflags',
    '+faststart',
    'renders/Folds.mp4',
  ])
}
await b.close()

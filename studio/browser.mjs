import { chromium, webkit } from 'playwright'
export async function launch(engine = 'chrome') {
  return engine === 'webkit'
    ? webkit.launch()
    : chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--enable-webgl'] })
}

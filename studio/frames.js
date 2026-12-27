import { renderer } from '../src/renderer.js'
import { forms, blend } from '../src/form.js'
const canvas = document.querySelector('canvas')
const draw = renderer(canvas)
window.shot = (i, s = 0) => {
  const a = forms[i],
    b = forms[(i + 1) % 5]
  const t = s * s * s * (s * (6 * s - 15) + 10)
  draw(
    s ? blend(a, b, t) : a,
    a.yaw + (b.yaw - a.yaw) * t + Math.sin(t * Math.PI) * 0.94,
    a.pitch + (b.pitch - a.pitch) * t,
  )
  return canvas.toDataURL().split(',')[1]
}

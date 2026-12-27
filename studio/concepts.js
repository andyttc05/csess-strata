import { renderer } from './lighting.js'
import { sweep, signature as S } from './prototype.js'
const draw = renderer(document.querySelector('canvas'))
const series = (n, f) => Array.from({ length: n }, (_, i) => f(i))
function designs(id, t) {
  switch (id) {
    case 0:
      return [sweep(S, { depth: 0.22, radius: 0.5, bevel: 0.01, twist: Math.sin(t) * 0.12 })]
    case 1:
      return [sweep(S, { depth: 1.12, width: 0.97, radius: 0.64, turn: 0.39, bevel: 0.06 })]
    case 2:
      return series(13, (i) =>
        sweep(
          S.map(([x, y, z]) => {
            let a = (i - 6) * (0.024 + 0.04 * Math.sin(t))
            return [x * Math.cos(a) - y * Math.sin(a), y * Math.cos(a) + x * Math.sin(a), z + (i - 6) * 0.146]
          }),
          { depth: 0.077, width: 0.72, bevel: 0.012 },
        ),
      )
    case 3:
      return series(5, (i) =>
        sweep(
          S.slice(0, 6).map(([x, y, z]) => {
            let a = i * (0.6 + t),
              s = 0.82 ** i
            return [
              s * (x * Math.cos(a) - y * Math.sin(a)),
              s * (y * Math.cos(a) + x * Math.sin(a)),
              z * s - 0.55 * i,
            ]
          }),
          { width: 0.44 * 0.8 ** i, depth: 0.72, radius: 0.42, bevel: 0.025 },
        ),
      )
    case 4:
      return [sweep(S, { width: 1.44, depth: 0.16, radius: 0.95, twist: 1.1, turn: t, bevel: 0.026 })]
    case 5:
      return series(4, (i) =>
        sweep(
          S.map(([x, y, z], k) => {
            let a = k * 0.72 + t + i * 1.57
            return [x + 0.56 * Math.cos(a), y + 0.56 * Math.sin(a), z + 0.74 * Math.sin(a + 1.4)]
          }),
          { width: 0.21, depth: 0.21, radius: 0.82, bevel: 0.09 },
        ),
      )
  }
}
window.show = (id, t) => {
  draw(designs(id, t), t, -t * 0.46, 8)
  return document.querySelector('canvas').toDataURL().split(',')[1]
}

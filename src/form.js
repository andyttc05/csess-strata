import { Vector3 as V } from 'three'

// Paths run from the upper terminal to the lower one. Y points down.
// The same cross-section travels along every curve.
export const layers = 17
const count = 288
const sections = 20
export const views = [
  { name: 'Signature', yaw: -0.38, pitch: -0.32, twist: -0.011, spacing: 0.122, width: 0.815 },
  { name: 'C', yaw: -0.4, pitch: -0.34, twist: 0.021, spacing: 0.144, width: 1.06 },
  { name: 'S', yaw: -0.32, pitch: -0.24, twist: 0.012, spacing: 0.119, width: 0.99 },
  { name: 'E', yaw: -0.33, pitch: -0.27, twist: -0.004, spacing: 0.119, width: 0.92 },
  { name: 'Beyond', yaw: 0.29, pitch: -0.29, twist: 0.066, spacing: 0.116, width: 0.49 },
]
function fillet(points, radius) {
  const p = points.map((v) => new V(...v)),
    line = [p[0]]
  for (let i = 1; i < p.length - 1; i++) {
    const u = p[i].clone().sub(p[i - 1]),
      v = p[i + 1].clone().sub(p[i])
    const angle = u.angleTo(v),
      axis = u.clone().cross(v).normalize()
    const d = Math.min(0.495 * u.length(), 0.495 * v.length(), radius * Math.tan(angle * 0.5))
    const start = p[i].clone().addScaledVector(u.normalize(), -d)
    const arm = u
      .clone()
      .cross(axis)
      .multiplyScalar(d / Math.tan(angle * 0.5))
    const center = start.sub(arm)
    for (let k = 0; k <= 40; k++)
      line.push(
        arm
          .clone()
          .applyAxisAngle(axis, (angle * k) / 40)
          .add(center),
      )
  }
  return [...line, p.at(-1)]
}
// Arc length gives each vertex a permanent address during a fold.
function sample(line) {
  let dist = [0]
  for (let i = 1; i < line.length; i++) dist.push(dist[i - 1] + line[i].distanceTo(line[i - 1]))
  let j = 1
  return Array.from({ length: count }, (_, i) => {
    const s = (dist.at(-1) * i) / (count - 1)
    while (j < dist.length - 1 && s > dist[j]) j++
    return line[j - 1].clone().lerp(line[j], (s - dist[j - 1]) / (dist[j] - dist[j - 1]))
  })
}
const signature = [
  [2.55, -1.18, -0.27],
  [0, -2.65, -0.2],
  [-2.36, -1.29, 0],
  [-2.36, 1.3, 0.145],
  [0, 2.66, 0.34],
  [1.85, 1.59, 0.5],
  [-0.76, 0.1, 0.05],
  [0.56, -0.66, -0.1],
  [2.79, 0.64, -0.23],
]
const paths = [
  fillet(signature, 0.67),
  fillet(
    [
      [2.15, -1.56, -0.6],
      [0.72, -2.52, -0.28],
      [-1.1, -2.52, 0],
      [-2.33, -1.31, 0.2],
      [-2.33, 1.31, 0.25],
      [-1.1, 2.52, 0.1],
      [0.72, 2.52, -0.17],
      [2.15, 1.56, -0.51],
    ],
    1.42,
  ),
  fillet(
    [
      [2.14, -2.36, 0.32],
      [-2.08, -2.36, -0.28],
      [-2.08, -0.24, -0.26],
      [2.08, 0.24, 0.24],
      [2.08, 2.36, 0.28],
      [-2.14, 2.36, -0.32],
    ],
    1.07,
  ),
  fillet(
    [
      [2.2, -2.44, -0.26],
      [-1.98, -2.44, -0.1],
      [-1.98, -0.15, 0],
      [1.46, -0.29, 0.13],
      [1.46, 0.29, 0.15],
      [-1.98, 0.15, 0.14],
      [-1.98, 2.44, 0.21],
      [2.2, 2.44, 0.32],
    ],
    0.48,
  ),
  Array.from({ length: 401 }, (_, i) => {
    const a = (i / 400) * 6.26 - 1
    const r = 2.14 + 0.72 * Math.cos(3 * a)
    return new V(r * Math.cos(2 * a), r * Math.sin(2 * a), 1.04 * Math.sin(3 * a))
  }),
].map(sample)

export const forms = views.map((view, i) => ({ ...view, line: paths[i], hairpin: i === 3 ? 1 : 0 }))
export function blend(a, b, t) {
  const mid = Math.sin(Math.PI * t)
  const mix = (k) => a[k] + (b[k] - a[k]) * t
  return {
    hairpin: mix('hairpin'),
    twist: mix('twist') + mid * 0.055,
    spacing: mix('spacing') + 0.06 * mid,
    width: mix('width') * (1 - 0.44 * mid),
    line: a.line.map((p, i) => {
      const v = p.clone().lerp(b.line[i], t)
      v.z += mid * 1.46 * Math.sin((i / (count - 1)) * Math.PI * 3 + t * Math.PI)
      return v
    }),
  }
}
// Rounded rectangular section. A transported tangent frame avoids flipping at inflections.
export function surface({ line, width, hairpin }) {
  const pos = [],
    norm = [],
    tris = []
  const vertex = (p, n) => {
    pos.push(p.x, p.y, p.z)
    norm.push(n.x, n.y, n.z)
  }
  let last
  for (let i = 0; i < count; i++) {
    const center = line[i]
    const t = line[Math.min(count - 1, i + 1)]
      .clone()
      .sub(line[Math.max(0, i - 1)])
      .normalize()
    let a = new V(-t.y, t.x, 0)
    if (a.length() < 0.18 && last) a = last.clone().addScaledVector(t, -last.dot(t))
    a.normalize()
    if (last && a.dot(last) < 0) a.negate()
    last = a
    const b = t.clone().cross(a)
    const middle =
      Math.max(0, Math.min(1, (center.x + 1.9) * 1.2)) *
      Math.max(0, Math.min(1, (0.98 - Math.abs(center.y)) * 2))
    const span = width * (1 - 0.48 * middle * hairpin)
    const base = pos.length / 3
    for (let j = 0; j < sections; j++) {
      let q = Math.floor(j / 5),
        angle = (q + (j % 5) / 4) * Math.PI * 0.5
      const n = a.clone().multiplyScalar(Math.cos(angle)).addScaledVector(b, Math.sin(angle))
      const x = center
        .clone()
        .addScaledVector(a, (span / 2 - 0.016) * ([0, 3].includes(q) ? 1 : -1))
        .addScaledVector(b, q < 2 ? 0.025 : -0.025)
        .addScaledVector(n, 0.016)
      vertex(x, n)
      const h = base + j,
        l = base + ((j + 1) % sections)
      if (i) tris.push(h - sections, l - sections, l, h - sections, l, h)
    }
  }
  for (const i of [0, count - 1]) {
    const base = pos.length / 3
    const n = line[i]
      .clone()
      .sub(line[i ? i - 1 : 1])
      .normalize()
    for (let j = 0; j < sections; j++) {
      vertex(new V().fromArray(pos, (i * sections + j) * 3), n)
      if (j > 0 && j < sections - 1) tris.push(base, base + j, base + j + 1)
    }
  }
  return { pos, norm, tris }
}

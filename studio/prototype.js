import { Vector3 as V } from 'three'
export const signature = [
  [2.56, -1.17, -0.75],
  [0, -2.65, -0.55],
  [-2.36, -1.29, 0],
  [-2.36, 1.3, 0.4],
  [0, 2.66, 0.95],
  [1.83, 1.59, 1.35],
  [-0.69, 0.14, 0.15],
  [0.55, -0.58, -0.28],
  [2.89, 0.77, -0.64],
]
export function sweep(
  points,
  { width = 1, depth = 0.78, radius = 0.65, bevel = 0.055, twist = 0, turn = 0 } = {},
) {
  const p = points.map((v) => new V(...v))
  const path = [],
    pos = [],
    norm = [],
    tris = []
  const add = (c, t, i) => path.push({ c, t: t.normalize(), i })
  const edge = (a, b, i, j) => {
    for (let k = 0; k < 10; k++) add(a.clone().lerp(b, k / 10), b.clone().sub(a), i + ((j - i) * k) / 10)
  }
  let prev = p[0],
    ip = 0
  for (let i = 1; i < p.length - 1; i++) {
    const u = p[i].clone().sub(p[i - 1]),
      v = p[i + 1].clone().sub(p[i])
    const lim = Math.min(u.length(), v.length()) * 0.485
    const d = Math.min(lim, radius * Math.tan(0.5 * u.angleTo(v)))
    const a = p[i].clone().addScaledVector(u.clone().normalize(), -d)
    const b = p[i].clone().addScaledVector(v.clone().normalize(), d)
    edge(prev, a, ip, i - d / u.length())
    for (let k = 0; k < 32; k++) {
      const s = k / 32,
        m = a.clone().lerp(p[i], s),
        n = p[i].clone().lerp(b, s)
      add(m.clone().lerp(n, s), n.sub(m), i + ((s - 0.5) * 2 * d) / (s < 0.5 ? u : v).length())
    }
    prev = b
    ip = i + d / v.length()
  }
  edge(prev, p.at(-1), ip, p.length - 1)
  add(p.at(-1), p.at(-1).clone().sub(prev), p.length - 1)
  const ring = 24
  function vertex(x, n) {
    pos.push(...x.toArray())
    norm.push(...n.toArray())
  }
  for (let k = 0; k < path.length; k++) {
    let { c, t, i } = path[k]
    let a = new V(-t.y, t.x, 0).normalize().applyAxisAngle(t, turn + twist * i),
      b = t.clone().cross(a)
    const base = pos.length / 3
    for (let j = 0; j < ring; j++) {
      let quadrant = Math.floor(j / 6),
        ang = (quadrant + (j % 6) / 5) * Math.PI * 0.5
      let n = a.clone().multiplyScalar(Math.cos(ang)).addScaledVector(b, Math.sin(ang))
      let q = c
        .clone()
        .addScaledVector(a, (width / 2 - bevel) * ([0, 3].includes(quadrant) ? 1 : -1))
        .addScaledVector(b, (depth / 2 - bevel) * (quadrant < 2 ? 1 : -1))
        .addScaledVector(n, bevel)
      vertex(q, n)
      const h = base + j,
        l = base + ((j + 1) % ring)
      if (k) tris.push(h - ring, l - ring, l, h - ring, l, h)
    }
    if (k === 0 || k === path.length - 1) {
      const start = base + ring
      for (let j = 0; j < ring; j++) {
        vertex(new V().fromArray(pos, (base + j) * 3), t.clone().multiplyScalar(k ? 1 : -1))
        if (j > 0 && j < ring - 1) tris.push(start, start + j, start + j + 1)
      }
    }
  }
  return { pos, norm, tris }
}

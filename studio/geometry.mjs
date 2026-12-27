import assert from 'node:assert/strict'
import { forms, surface, blend, layers } from '../src/form.js'
let frames = 0
const expected = surface(forms[0])
const vertices = expected.pos.length / 3
function check(form) {
  const { pos, norm, tris } = surface(form)
  assert.equal(pos.length, vertices * 3)
  assert.equal(norm.length, pos.length)
  assert.equal(tris.length, expected.tris.length)
  for (let i = 0; i < tris.length; i++) {
    assert.ok(tris[i] === expected.tris[i] && tris[i] >= 0 && tris[i] < vertices)
  }
  const radius = Math.hypot(form.width, 0.082) / 2
  const ring = (vertices - 40) / form.line.length
  for (let i = 0; i < pos.length; i += 3) {
    assert.ok(Math.abs(Math.hypot(norm[i], norm[i + 1], norm[i + 2]) - 1) < 1e-6)
    const index = i / 3
    const p =
      form.line[
        index < vertices - 40 ? Math.floor(index / ring) : index < vertices - 20 ? 0 : form.line.length - 1
      ]
    assert.ok(Math.hypot(pos[i] - p.x, pos[i + 1] - p.y, pos[i + 2] - p.z) <= radius + 1e-6)
    assert.ok(Math.hypot(pos[i], pos[i + 1], pos[i + 2]) + form.spacing * (layers - 1) * 0.5 < 1 / 0.055)
  }
  frames++
}
for (const from of forms) {
  check(from)
  for (const to of forms) {
    if (from === to) continue
    for (let i = 1; i < 33; i++) check(blend(from, to, i / 33))
  }
}
console.log(
  frames +
    ' samples across five states and 20 directed transitions. ' +
    vertices +
    ' vertices per sheet. Topology, normal lengths, section and depth bounds passed.',
)

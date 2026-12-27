import { Matrix4, Euler } from 'three'
import { surface, layers } from './form.js'
const vert = `#version 300 es
in vec3 position,normal;
uniform mat4 rot;
uniform vec2 scale,offset,stack;
out vec3 N,P;
void main(){
 float i=float(gl_InstanceID)-8.;
 float a=i*stack.x;
 mat3 turn=mat3(cos(a),sin(a),0.,-sin(a),cos(a),0.,0.,0.,1.);
 P=mat3(rot)*(turn*position+vec3(0,0,i*stack.y));
 N=mat3(rot)*turn*normal;
 gl_Position=vec4((P.xy-offset)*vec2(1.,-1.)*scale,-P.z*.055,1.);
}`
const frag = `#version 300 es
precision highp float;
in vec3 N,P;
out vec4 color;
float bell(float t,float w){return exp(-t*t/(w*w));}
void main(){
 vec3 n=normalize(N);
 vec3 r=reflect(vec3(0,0,-1),n);
 float l=dot(n,normalize(vec3(-.4,-.78,.45)))*.48+.48-P.y*.04+P.z*.036;
 vec3 ink=vec3(.087,.016,.20), iris=vec3(.365,.108,.765), tint=vec3(.845,.765,1.);
 float band=dot(r,vec3(.53,.83,0.))+.185*P.x+.19*P.y;
 float side=dot(r,vec3(-.92,.35,0.))-.185*P.x+.11*P.y;
 vec3 c=mix(ink,iris,smoothstep(.05,.79,l));
 c=mix(c,tint,smoothstep(.65,1.19,l));
 c*=.72+.28*smoothstep(-.3,.55,side);
 c+=vec3(.31,.31,.38)*bell(band+.53,.36);
 c+=vec3(.18,.2,.17)*bell(band+.57,.13)*.76;
 c+=vec3(.18,.14,.26)*bell(side-.65,.48);
 c+=vec3(.23,.23,.24)*bell(side-.83,.07);
 c+=vec3(.13,.095,.16)*pow(1.-abs(n.z),3.);
 c*=.72+.28*smoothstep(-1.9,1.1,P.z);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 c+=(grain-.5)*.029;
 c=1.-.14*log(1.+exp((1.-c)/.14));
 color=vec4(c,1.);
}`
export function renderer(canvas) {
  const g = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true })
  if (!g) throw Error('WebGL2 unavailable')
  const pg = g.createProgram()
  for (const [kind, source] of [
    [g.VERTEX_SHADER, vert],
    [g.FRAGMENT_SHADER, frag],
  ]) {
    let s = g.createShader(kind)
    g.shaderSource(s, source)
    g.compileShader(s)
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s))
    g.attachShader(pg, s)
  }
  g.linkProgram(pg)
  g.useProgram(pg)
  g.enable(g.DEPTH_TEST)
  const buffer = () => g.createBuffer(),
    v = buffer(),
    n = buffer(),
    idx = buffer()
  const loc = (name) => g.getUniformLocation(pg, name)
  const rot = loc('rot'),
    scale = loc('scale'),
    offset = loc('offset')
  function attribute(data, b, name) {
    let a = g.getAttribLocation(pg, name)
    g.bindBuffer(g.ARRAY_BUFFER, b)
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.DYNAMIC_DRAW)
    g.enableVertexAttribArray(a)
    g.vertexAttribPointer(a, 3, g.FLOAT, false, 0, 0)
  }
  const stack = loc('stack')
  let current, length
  return (form, yaw, pitch, zoom = 1) => {
    g.viewport(0, 0, canvas.width, canvas.height)
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT)
    const mat = new Matrix4().makeRotationFromEuler(new Euler(pitch, yaw, 0))
    // Fit the projected spine of every leaf plus its full section radius.
    const m = mat.elements
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity
    for (let i = -(layers - 1) / 2; i <= (layers - 1) / 2; i++) {
      const c = Math.cos(i * form.twist),
        s = Math.sin(i * form.twist)
      for (const p of form.line) {
        const x = c * p.x - s * p.y,
          y = s * p.x + c * p.y,
          z = p.z + i * form.spacing
        const u = x * m[0] + y * m[4] + z * m[8],
          v = x * m[1] + y * m[5] + z * m[9]
        x0 = Math.min(u, x0)
        x1 = Math.max(u, x1)
        y0 = Math.min(v, y0)
        y1 = Math.max(v, y1)
      }
    }
    const w = canvas.width,
      h = canvas.height,
      r = Math.hypot(form.width, 0.082)
    const px = Math.min(
      (0.945 * w) / (x1 - x0 + r),
      (0.945 * h) / (y1 - y0 + r),
      (Math.min(w, h) * zoom) / 7.48,
    )
    g.uniformMatrix4fv(rot, false, mat.elements)
    g.uniform2f(scale, (2 * px) / w, (2 * px) / h)
    g.uniform2f(offset, (x0 + x1) / 2, (y0 + y1) / 2)
    g.uniform2f(stack, form.twist, form.spacing)
    if (current !== form) {
      const { pos, norm, tris } = surface(form)
      attribute(pos, v, 'position')
      attribute(norm, n, 'normal')
      if (!length) {
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, idx)
        g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(tris), g.STATIC_DRAW)
        length = tris.length
      }
      current = form
    }
    g.drawElementsInstanced(g.TRIANGLES, length, g.UNSIGNED_SHORT, 0, layers)
    return [((x1 - x0 + r) * px) / w, ((y1 - y0 + r) * px) / h]
  }
}

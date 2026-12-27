import { Matrix4, Euler } from 'three'
const vert = `#version 300 es
in vec3 position,normal;
uniform mat4 rot;
uniform vec2 scale,offset;
out vec3 N,P;
void main(){
 P=mat3(rot)*position;
 N=mat3(rot)*normal;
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
 float l=dot(n,normalize(vec3(-.35,-.85,.38)))*.45+.48-P.y*.048+P.z*.04;
 vec3 ink=vec3(.115,.025,.25), iris=vec3(.47,.205,.88), tint=vec3(.87,.79,1.);
 vec3 c=mix(ink,iris,smoothstep(.02,.72,l));
 c=mix(c,tint,smoothstep(.62,1.25,l));
 float band=dot(r,vec3(.6,.8,0.))+.1*P.x+.075*P.y;
 c+=vec3(.33,.33,.29)*bell(band+.35,.22);
 c+=vec3(.48,.47,.39)*bell(band-.62,.07)*.7;
 c+=vec3(.09,.08,.12)*pow(1.-abs(n.z),3.);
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
  return (meshes, yaw = 0, pitch = 0, size = 7.4) => {
    g.viewport(0, 0, canvas.width, canvas.height)
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT)
    const mat = new Matrix4().makeRotationFromEuler(new Euler(pitch, yaw, 0))
    const h = (Math.min(canvas.width, canvas.height) * 2) / size
    g.uniformMatrix4fv(rot, false, mat.elements)
    g.uniform2f(scale, h / canvas.width, h / canvas.height)
    g.uniform2f(offset, 0, 0)
    for (let { pos, norm, tris } of meshes) {
      attribute(pos, v, 'position')
      attribute(norm, n, 'normal')
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, idx)
      g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(tris), g.DYNAMIC_DRAW)
      g.drawElements(g.TRIANGLES, tris.length, g.UNSIGNED_INT, 0)
    }
  }
}

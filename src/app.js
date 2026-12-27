import { renderer } from './renderer.js'
import { forms, blend } from './form.js'

const $ = (s) => document.querySelector(s)
const canvas = $('#sculpture'),
  poster = $('#poster'),
  play = $('#play'),
  focus = $('#focus')
const modes = [...document.querySelectorAll('.modes button')]
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
let form = forms[0],
  selected = 0,
  yaw = form.yaw,
  pitch = form.pitch,
  zoom = 1
let animation,
  draw,
  playing = false,
  frame = 0,
  last = 0,
  visible = true
function refresh() {
  if (draw && !frame && visible && !document.hidden) frame = requestAnimationFrame(render)
}
function render(now) {
  frame = 0
  if (!draw) return
  if (animation) {
    const a = animation,
      f = forms[selected]
    const s = clamp((now - a.time) / a.duration, 0, 1)
    const t = s * s * s * (s * (6 * s - 15) + 10)
    form = s === 1 || a.form === f ? f : blend(a.form, f, t)
    if (!a.manual) {
      yaw = a.yaw + a.turn * t + (a.form === f ? 0 : Math.sin(t * Math.PI) * 0.94)
      pitch = a.pitch + (f.pitch - a.pitch) * t
      zoom = a.zoom + (1 - a.zoom) * t
    }
    if (s === 1) animation = null
  } else if (playing) yaw += Math.min(48, now - last) * 0.00036
  last = now
  const [w] = draw(form, yaw, pitch, zoom)
  $('.shadow').style.setProperty('--size', Math.min(1.22, w * 1.49))
  if (animation || playing) refresh()
}
function size() {
  if (!draw) return
  const { width: w, height: h } = canvas.getBoundingClientRect()
  const d = Math.min(2.5, Math.max(1.5, devicePixelRatio), 2048 / Math.max(w, h))
  canvas.width = Math.round(w * d)
  canvas.height = Math.round(h * d)
  refresh()
}
function spin(on) {
  playing = on
  play.setAttribute('aria-pressed', String(on))
  play.title = on ? 'Pause rotation' : 'Auto-rotate'
  play.firstElementChild.firstElementChild.setAttribute('href', on ? '#pause' : '#start')
  refresh()
}
function select(i, instant = false) {
  selected = i
  modes.forEach((button, j) => button.setAttribute('aria-pressed', String(i === j)))
  const f = forms[i]
  $('[role=status]').textContent = f.name + ' perspective'
  if (!draw) {
    poster.src = 'assets/view-' + i + '.webp'
    poster.alt = 'CSESS sculpture, ' + f.name + ' perspective'
    return
  }
  spin(false)
  if (reduced.matches || instant) {
    animation = null
    form = f
    yaw = f.yaw
    pitch = f.pitch
    zoom = 1
  } else {
    const delta = f.yaw - yaw
    animation = {
      form,
      yaw,
      pitch,
      zoom,
      time: performance.now(),
      duration: form === f ? 680 : 1620,
      turn: Math.atan2(Math.sin(delta), Math.cos(delta)),
    }
  }
  refresh()
}
function manual() {
  if (animation) animation.manual = true
  spin(false)
}
function rotate(x, y) {
  manual()
  yaw += x
  pitch = clamp(pitch - y, -1.45, 1.45)
}
function magnify(factor) {
  manual()
  zoom = clamp(zoom * factor, 0.64, 1.16)
}
const fingers = new Map()
function distance() {
  const [a, b] = [...fingers.values()]
  return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0) return
  manual()
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId, e)
}
canvas.onpointermove = (e) => {
  const prev = fingers.get(e.pointerId)
  if (!prev) return
  if (fingers.size === 2) {
    const d = distance()
    fingers.set(e.pointerId, e)
    magnify(distance() / d)
  } else {
    const k = 4.8 / Math.min(canvas.clientWidth, canvas.clientHeight)
    rotate(k * (e.clientX - prev.clientX), k * (e.clientY - prev.clientY))
    fingers.set(e.pointerId, e)
  }
}
canvas.onlostpointercapture = canvas.onpointerup = canvas.onpointercancel = (e) => fingers.delete(e.pointerId)
canvas.addEventListener(
  'wheel',
  (e) => {
    if (e.shiftKey || e.ctrlKey || document.body.classList.contains('expanded')) {
      e.preventDefault()
      magnify(Math.exp(-(e.deltaY || e.deltaX) * 0.002))
    }
  },
  { passive: false },
)
function expand() {
  const active = document.body.classList.toggle('expanded')
  focus.setAttribute('aria-pressed', String(active))
  focus.title = active ? 'Exit expanded view' : 'Expand artwork'
  focus.setAttribute('aria-label', focus.title)
  focus.querySelector('use').setAttribute('href', active ? '#close' : '#expand')
  for (const element of document.querySelectorAll('main > :not(#exhibition)')) element.inert = active
  size()
}
document.addEventListener('keydown', (e) => {
  if (!visible || $('dialog').open || e.metaKey || e.altKey || e.ctrlKey) return
  if (e.key === 'Escape' && document.body.classList.contains('expanded')) return expand()
  if (/^[1-5]$/.test(e.key)) return select(+e.key - 1)
  if (!draw) return
  if (e.key === '+' || e.key === '=') magnify(1.1)
  else if (e.key === '-') magnify(1 / 1.1)
  else if (e.key === 'Home') select(0)
  else if (document.activeElement === canvas && e.key.startsWith('Arrow')) {
    rotate(
      { ArrowRight: 0.16, ArrowLeft: -0.16 }[e.key] || 0,
      { ArrowUp: -0.16, ArrowDown: 0.16 }[e.key] || 0,
    )
  } else return
  e.preventDefault()
})
modes.forEach((b, i) => (b.onclick = () => select(i)))
play.onclick = () => spin(!playing)
$('#resetView').onclick = () => select(0)
focus.onclick = expand
$('.about').onclick = () => {
  $('dialog').showModal()
  spin(false)
}
$('.close').onclick = () => $('dialog').close()
$('dialog').onclick = (e) => {
  if (e.target === $('dialog') && !e.target.matches(':hover')) e.target.close()
}
reduced.onchange = () => {
  if (reduced.matches) select(selected, true)
}
function fallback() {
  spin(false)
  draw = null
  canvas.hidden = true
  poster.hidden = false
  $('.hint').textContent = 'Still views'
  document.body.classList.add('fallback')
  select(selected)
}
function init() {
  try {
    draw = renderer(canvas)
    canvas.hidden = false
    poster.hidden = true
    document.body.classList.remove('fallback')
    $('.hint').innerHTML = '<svg><use href="#drag"/></svg>Drag to rotate'
    size()
    select(selected, true)
  } catch {
    fallback()
  }
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fallback()
})
canvas.addEventListener('webglcontextrestored', init)
new ResizeObserver(size).observe(canvas)
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting
  if (visible) refresh()
  else spin(false)
}).observe($('#exhibition'))
document.addEventListener('visibilitychange', refresh)
init()

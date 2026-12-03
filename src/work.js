// "Work" card: a project list on the left, a dot-matrix preview on the right.
// Edit PROJECTS to add or change case studies. `href` turns the preview into a link.
const PROJECTS = [
  {
    id: 'consumerdirect',
    title: 'ConsumerDirect',
    blurb: 'Improving customer experiences at ConsumerDirect',
    meta: 'Product Design · Internship · B2C',
    tint: '#2B3270',
    video: 'media/consumerdirect.mp4',
    videoBg: '#E0E2EA',   // video's own edge colour, fills the letterbox
    icon: [
      '.....######.....',
      '....########....',
      '...##......##...',
      '...##......##...',
      '...##......##...',
      '..############..',
      '..############..',
      '..#####..#####..',
      '..####....####..',
      '..#####..#####..',
      '..#####..#####..',
      '..############..',
      '..############..',
    ],
  },
  {
    id: 'feastly',
    title: 'Feastly',
    blurb: 'A dinner planning experience without the mess',
    meta: 'Mobile · Case Study',
    tint: '#7A4A2A',
    video: 'media/feastly.mp4',
    videoBg: '#FAFAFA',   // video's own edge colour, fills the letterbox
    icon: [
      '....#..#..#.....',
      '...#..#..#......',
      '....#..#..#.....',
      '................',
      '################',
      '################',
      '.##############.',
      '..############..',
      '...##########...',
      '.....######.....',
      '....########....',
    ],
  },
  {
    id: 'aws-capstone',
    title: 'AWS Capstone',
    blurb: 'Taking AI-built apps live on AWS without cloud experience',
    meta: 'Product Design · AI Cloud Deployment · Graduate Capstone',
    tint: '#3A4A5C',
    video: 'media/aws-capstone.mp4',
    videoBg: '#040D1A',   // video's own edge colour, fills the letterbox
    icon: [
      '......####......',
      '....########....',
      '...##########...',
      '.##############.',
      '################',
      '################',
      '.##############.',
      '................',
      '.......##.......',
      '......####......',
      '.....######.....',
      '.......##.......',
      '.......##.......',
    ],
  },
]

const CYCLE_MS = 7000
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const root = document.querySelector('.work-card')
const list = root.querySelector('.work-list')
const panel = root.querySelector('.work-panel')
const stage = panel.querySelector('.work-stage')

// One "pixel" of an icon = a 3×3 cluster of fine dots, like a dot-matrix sign.
function dotIcon(rows) {
  const STEP = 4, CELL = 3 * STEP
  const w = Math.max(...rows.map((r) => r.length)) * CELL
  const h = rows.length * CELL
  let dots = ''
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '#') return
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++)
      dots += `<circle cx="${x * CELL + dx * STEP + 2}" cy="${y * CELL + dy * STEP + 2}" r="1.15"/>`
  }))
  return `<svg class="work-icon" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><g fill="#F4F4F6">${dots}</g></svg>`
}

const tabs = PROJECTS.map((p, i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'work-item'
  b.id = `work-tab-${p.id}`
  b.setAttribute('role', 'tab')
  b.setAttribute('aria-controls', 'work-panel')
  b.innerHTML = `
    <span class="work-item-head"><span class="work-item-title">${p.blurb}</span></span>
    ${p.badge ? `<span class="work-badge">${p.badge}</span>` : ''}
    ${p.meta ? `<span class="work-item-status">${p.meta}</span>` : ''}`
  b.addEventListener('click', () => { stopAuto(); select(i, true) })
  list.append(b)
  return b
})

// Arrow-key navigation between tabs
list.addEventListener('keydown', (e) => {
  const i = tabs.indexOf(document.activeElement)
  if (i < 0) return
  const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
  if (next === undefined) return
  e.preventDefault()
  stopAuto()
  select((next + tabs.length) % tabs.length, true)
  tabs[current].focus()
})

let current = 0
function select(i, user = false) {
  current = i
  const p = PROJECTS[i]
  tabs.forEach((t, j) => {
    const on = j === i
    t.setAttribute('aria-selected', on)
    t.tabIndex = on ? 0 : -1
    t.classList.toggle('is-active', on)
  })
  panel.setAttribute('aria-labelledby', tabs[i].id)
  panel.style.setProperty('--tint', p.tint)
  stage.classList.toggle('has-video', !!p.video)
  stage.style.setProperty('--video-bg', p.videoBg || '#1E1E22')
  stage.innerHTML = (p.video
    ? `<video class="work-video" src="${import.meta.env.BASE_URL}${p.video}" muted loop playsinline ${reduceMotion ? 'controls' : 'autoplay'} preload="metadata" aria-label="${p.title} case study preview"></video>`
    : dotIcon(p.icon) + `<span class="work-soon">case study coming soon</span>`)
  if (p.href) stage.innerHTML += `<a class="work-cta" href="${p.href}">View case study <span aria-hidden="true">→</span></a>`
  if (!user) restartProgress()
}

// Auto-advance with a progress bar, paused while the pointer or focus is inside; stops for good after a click.
let timer = null, autoplay = !reduceMotion
function restartProgress() {
  clearTimeout(timer)
  root.classList.remove('is-cycling'); void root.offsetWidth; root.classList.add('is-cycling')
  if (autoplay && !paused) timer = setTimeout(() => select((current + 1) % PROJECTS.length), CYCLE_MS)
}
function stopAuto() { autoplay = false; clearTimeout(timer); root.classList.remove('is-cycling') }
let paused = false
const pause = (on) => {
  if (!autoplay) return
  paused = on
  root.classList.toggle('is-paused', on)
  if (on) clearTimeout(timer); else restartProgress()
}
root.addEventListener('pointerenter', () => pause(true))
root.addEventListener('pointerleave', () => pause(false))
root.addEventListener('focusin', () => pause(true))
root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) pause(false) })

// Only start cycling once the card scrolls into view
select(0, true)
if (autoplay) new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); restartProgress() } }, { threshold: 0.4 }).observe(root)

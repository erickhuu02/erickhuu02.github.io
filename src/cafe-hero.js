// Caffeine tracker behind the café window (ported from the design canvas).
const LIMIT = 400
const DRINKS = [
  { id: 'matcha',  name: 'Matcha Latte',         mg: 80,  sw: '#8C9C78' },
  { id: 'viet',    name: 'Vietnamese Coffee',    mg: 150, sw: '#5A4330' },
  { id: 'celsius', name: 'Energy Drink', mg: 200, sw: '#B8714A' },
  { id: 'diet',    name: 'Diet Coke',            mg: 46,  sw: '#C9C4BC' },
]

const hero = document.querySelector('.cafe-hero')
const windowBtn = hero.querySelector('.cafe-window')
const dialog = document.querySelector('.cafe-dialog')
const rows = dialog.querySelector('.cafe-rows')
const totalEl = dialog.querySelector('.cafe-total-val')
const bar = dialog.querySelector('.cafe-bar')
const banner = dialog.querySelector('.cafe-banner')
const bannerIcon = banner.querySelector('.cafe-banner-icon')
const bannerText = banner.querySelector('.cafe-banner-text')

// Fun commentary on the total. 8×8 pixel icons: '#' = filled.
const ICONS = {
  cup:   ['.#.#....', '#.#.....', '........', '######..', '#....###', '#....#.#', '#....###', '.####...'],
  bolt:  ['....###.', '...###..', '..###...', '.######.', '...###..', '..###...', '.###....', '.#......'],
  heart: ['........', '.##.##..', '#######.', '#######.', '.#####..', '..###...', '...#....', '........'],
  phone: ['.##.....', '###.....', '###.....', '.##.....', '..##....', '...##.##', '....####', '.....##.'],
}
const TIERS = [
  { max: 0,        tier: 'idle',   icon: 'cup',   text: 'Running on vibes so far.' },
  { max: 159,      tier: 'low',    icon: 'cup',   text: 'He can have some more.' },
  { max: 299,      tier: 'medium', icon: 'bolt',  text: 'He’s locked in today…' },
  { max: 399,      tier: 'high',   icon: 'heart', text: 'Uh oh, his poor heart.' },
  { max: Infinity, tier: 'over',   icon: 'phone', text: 'Someone call him!!' },
]
const pixelSvg = (rows) => rows.map((r, y) => [...r].map((c, x) =>
  c === '#' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : '').join('')).join('')

const counts = Object.fromEntries(DRINKS.map((d) => [d.id, 0]))

/* Pre-fill today's drinks. The draw is seeded by the visitor's local date, so it
   changes every day but stays the same on reload, and it always stays under
   LIMIT: only a visitor's own taps can close the café. */
function seedToday() {
  const now = new Date()
  let h = 2166136261
  for (const c of `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const rand = () => {                       // mulberry32
    h = (h + 0x6D2B79F5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  // Most days stay under the "high" tier (300 mg); 1 in 5 may go higher, which
  // lands in the high tier on roughly 9% of days.
  const cap = rand() < 0.2 ? LIMIT : 300
  const want = 1 + Math.floor(rand() * 4)    // 1–4 drinks
  let total = 0
  for (let i = 0, tries = 0; i < want && tries < 20; tries++) {
    const d = DRINKS[Math.floor(rand() * DRINKS.length)]
    if (total + d.mg >= cap) continue        // never reach the limit on its own
    counts[d.id]++; total += d.mg; i++
  }
}
seedToday()

for (let i = 0; i < 20; i++) bar.append(document.createElement('span'))

for (const d of DRINKS) {
  const row = document.createElement('div')
  row.className = 'cafe-row'
  row.innerHTML = `
    <span class="cafe-swatch" style="background:${d.sw}"></span>
    <label for="caf-${d.id}"><span class="cafe-drink">${d.name}</span><span class="cafe-muted">${d.mg} mg each</span></label>
    <div class="cafe-stepper">
      <button class="cafe-btn cafe-step" type="button" data-d="-1" aria-label="One less ${d.name}">−</button>
      <input class="cafe-count" id="caf-${d.id}" type="number" min="0" max="99" inputmode="numeric" value="0">
      <button class="cafe-btn cafe-step" type="button" data-d="1" aria-label="One more ${d.name}">+</button>
    </div>
    <span class="cafe-sub">0 mg</span>`
  const input = row.querySelector('input')
  const set = (n) => { counts[d.id] = Math.max(0, Math.min(99, n || 0)); render() }
  row.querySelectorAll('.cafe-step').forEach((b) =>
    b.addEventListener('click', () => set(counts[d.id] + Number(b.dataset.d))))
  input.addEventListener('change', () => set(parseInt(input.value, 10)))
  d.input = input
  d.sub = row.querySelector('.cafe-sub')
  rows.append(row)
}

function render() {
  let total = 0
  for (const d of DRINKS) {
    const sub = counts[d.id] * d.mg
    total += sub
    d.input.value = counts[d.id]
    d.sub.textContent = `${sub} mg`
  }
  const over = total > LIMIT
  const closed = total >= LIMIT
  const filled = Math.min(20, Math.round((total / LIMIT) * 20))
  bar.classList.toggle('over', over)
  ;[...bar.children].forEach((s, i) => s.classList.toggle('on', i < filled))
  totalEl.textContent = `${total} mg`
  totalEl.classList.toggle('over', over)
  const t = TIERS.find((t) => total <= t.max)
  if (banner.dataset.tier !== t.tier || !bannerText.textContent) {
    banner.dataset.tier = t.tier
    bannerIcon.innerHTML = pixelSvg(ICONS[t.icon])
    bannerText.textContent = t.text
  }
  hero.classList.toggle('is-closed', closed)
  windowBtn.setAttribute('aria-label', closed
    ? "Café closed: daily caffeine limit reached. Open Eric's caffeine tracker"
    : "View menu: Eric's caffeine tracker")
}

/* Open the tracker as a window beside the café: just right of the café
   window if it fits, otherwise above it, always kept on screen. */
function placeDialog() {
  const w = windowBtn.getBoundingClientRect()
  const d = dialog.getBoundingClientRect()
  const pad = 16
  let left = w.right + 24
  let top = w.top + w.height / 2 - d.height / 2
  if (left + d.width > innerWidth - pad) {           // no room on the right
    left = w.left + w.width / 2 - d.width / 2
    top = w.top - d.height - 24
  }
  left = Math.min(Math.max(left, pad), innerWidth - d.width - pad)
  top = Math.min(Math.max(top, pad), innerHeight - d.height - pad)
  dialog.style.left = `${Math.round(left)}px`
  dialog.style.top = `${Math.round(top)}px`
}
windowBtn.addEventListener('click', () => { dialog.showModal(); placeDialog() })
addEventListener('resize', () => { if (dialog.open) placeDialog() })
dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()))
dialog.querySelector('.cafe-reset').addEventListener('click', () => {
  for (const d of DRINKS) counts[d.id] = 0
  render()
})
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close() })   // click backdrop
render()


/* Keep the sky behind the name + tagline clear: hide any cloud whose drift
   path (it slides 36 units right and back) would cross the text. */
const heroIntro = document.querySelector('.cafe-intro')
const heroArt = document.querySelector('.cafe-art')
function clearCloudsBehindText() {
  if (!heroIntro || !heroArt) return
  const t = heroIntro.getBoundingClientRect()
  const pad = 20
  for (const c of heroArt.querySelectorAll('.cloud')) {
    const m = c.parentNode.getScreenCTM()
    if (!m) continue
    const b = c.getBBox()
    const left = m.a * b.x + m.e
    const right = m.a * (b.x + b.width + 36) + m.e
    const top = m.d * b.y + m.f
    const bottom = m.d * (b.y + b.height) + m.f
    const hit = right > t.left - pad && left < t.right + pad && bottom > t.top - pad && top < t.bottom + pad
    c.style.visibility = hit ? 'hidden' : ''
  }
}
clearCloudsBehindText()
addEventListener('resize', clearCloudsBehindText)
document.fonts?.ready.then(clearCloudsBehindText)

/* Drag the tracker window around by its title bar (mouse, pen or touch). */
const titlebar = dialog.querySelector('.cafe-titlebar')
let drag = null
titlebar.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || e.target.closest('button')) return
  const r = dialog.getBoundingClientRect()
  drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height }
  titlebar.setPointerCapture(e.pointerId)
  titlebar.classList.add('is-dragging')
  e.preventDefault()
})
titlebar.addEventListener('pointermove', (e) => {
  if (!drag) return
  const pad = 8
  const left = Math.min(Math.max(e.clientX - drag.dx, pad), innerWidth - drag.w - pad)
  const top = Math.min(Math.max(e.clientY - drag.dy, pad), innerHeight - drag.h - pad)
  dialog.style.left = `${Math.round(left)}px`
  dialog.style.top = `${Math.round(top)}px`
})
const endDrag = () => { drag = null; titlebar.classList.remove('is-dragging') }
titlebar.addEventListener('pointerup', endDrag)
titlebar.addEventListener('pointercancel', endDrag)

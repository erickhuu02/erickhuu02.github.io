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

windowBtn.addEventListener('click', () => dialog.showModal())
dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()))
dialog.querySelector('.cafe-reset').addEventListener('click', () => {
  for (const d of DRINKS) counts[d.id] = 0
  render()
})
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close() })   // click backdrop
render()

// Sidewalk chalkboard: a different special each day
const SPECIALS = ['MATCHA DAY', 'DECAF? NEVER', 'COLD BREW ON', 'VIET COFFEE!', 'OAT MILK OK', 'REFILL O\'CLOCK', 'SIP SIP HOORAY']
const chalk = document.querySelector('.cafe-art .chalk-text')
if (chalk) {
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)
  chalk.textContent = SPECIALS[day % SPECIALS.length]
}

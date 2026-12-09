// Feastly "full flow" walkthrough, rebuilt from the Figma screens instead of a video.
// Screens are 393×852 Figma frames (exported at 2×); every coordinate below is in that space.
// A mobile-style tap indicator (no pointer) shows each touch. Plays when on screen, pauses
// off screen, has a pause button, and never autoplays for people who prefer reduced motion.

const W = 393, H = 852
const SRC = (name) => `${import.meta.env.BASE_URL}media/feastly-flow/${name}.png`
const SCREENS = ['title', 'home-noplan', 'time', 'time-selected', 'where', 'where-selected', 'budget',
  'budget-selected', 'food', 'home-waiting', 'recommendation', 'youre-in', 'sheet-spot', 'sheet-tonchin',
  'sheet-sent', 'photo', 'photo-added']

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function mountFlow(root) {
  const stage = root.querySelector('.flow-stage')
  const toggle = root.querySelector('.flow-toggle')
  const pct = (v, of) => `${(v / of) * 100}%`

  // ── playback clock: time only advances while playing, so pausing freezes the script ──
  let playing = false, visible = false, userPaused = reduceMotion
  const anims = new Set()
  const waiters = []
  let clock = 0, last = performance.now()
  function tick(now) {
    if (playing) clock += now - last
    last = now
    for (let i = waiters.length - 1; i >= 0; i--) if (clock >= waiters[i].t) waiters.splice(i, 1)[0].resolve()
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  const wait = (ms) => new Promise((resolve) => waiters.push({ t: clock + ms, resolve }))
  function animate(el, frames, opts) {
    const a = el.animate(frames, { fill: 'forwards', easing: 'cubic-bezier(.22,.8,.2,1)', ...opts })
    if (!playing) a.pause()
    anims.add(a); a.finished.then(() => anims.delete(a), () => anims.delete(a))
    return a
  }
  function setPlaying(on) {
    playing = on
    anims.forEach((a) => (on ? a.play() : a.pause()))
    root.classList.toggle('is-paused', !on)
    toggle.setAttribute('aria-label', userPaused ? 'Play walkthrough' : 'Pause walkthrough')
    toggle.dataset.state = userPaused ? 'paused' : 'playing'
  }
  const sync = () => setPlaying(visible && !userPaused)
  toggle.addEventListener('click', () => { userPaused = !userPaused; sync() })
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() }, { threshold: 0.3 }).observe(root)

  // ── layers ──
  let base = null           // current full screen
  let extras = []           // overlays on the current screen (selection marks, sheets)
  const dur = (ms) => (reduceMotion ? Math.min(ms, 200) : ms)

  function img(name) {
    const el = new Image(); el.src = SRC(name); el.alt = ''; el.className = 'flow-layer'; el.draggable = false
    return el
  }
  function box(cls, x, y, w, h) {
    const el = document.createElement('span'); el.className = cls
    Object.assign(el.style, { left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H) })
    return el
  }

  // replace the whole screen: 'push' slides in from the right, 'fade' cross-fades, 'none' cuts
  async function screen(name, how = 'push') {
    const next = img(name)
    await next.decode().catch(() => {})   // fully decoded before it goes on screen, so swaps never flash blank
    stage.append(next)
    const old = [base, ...extras].filter(Boolean)
    if (how === 'push' && !reduceMotion) {
      animate(next, [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], { duration: 420 })
      old.forEach((o) => animate(o, [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(-28%)', opacity: 0.6 }], { duration: 420 }))
      await wait(420)
    } else if (how !== 'none') {
      animate(next, [{ opacity: 0 }, { opacity: 1 }], { duration: dur(300) })
      await wait(dur(300))
    }
    old.forEach((o) => o.remove())
    base = next; extras = []
  }
  // swap to a near-identical state (e.g. same screen with an option selected): instant cut
  async function state(name) { await screen(name, 'none') }

  // a selected chip/tile drawn on top of the current screen (Figma has no selected cuisine state)
  function mark(x, y, w, h, r = 18, kind = 'chip') {
    const el = box(`flow-mark flow-mark--${kind}`, x, y, w, h)
    el.style.borderRadius = `calc(var(--u) * ${r})`
    stage.append(el); extras.push(el)
    animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 })
  }
  function enableNext() {   // the → button turns solid once something is picked
    const el = box('flow-next', 317, 752, 52, 52)
    stage.append(el); extras.push(el)
  }
  // bottom sheet over a dimmed screen
  async function sheet(name, top, h) {
    const scrim = box('flow-scrim', 0, 0, W, H)
    const s = img(name); s.classList.add('flow-sheet')
    Object.assign(s.style, { top: pct(top, H), height: pct(h, H) })
    await s.decode().catch(() => {})
    stage.append(scrim, s); extras.push(scrim, s)
    animate(scrim, [{ opacity: 0 }, { opacity: 1 }], { duration: dur(280) })
    if (!reduceMotion) animate(s, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 380 })
    else animate(s, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 })
    await wait(380)
  }
  // swap the open sheet for another state of it, keeping the dimmed screen behind.
  // 'up' slides the new sheet in from the bottom (a different sheet), otherwise it's an instant state change.
  async function swapSheet(name, top, h, how = 'none') {
    const old = extras.find((o) => o.classList.contains('flow-sheet'))
    const s = img(name); s.classList.add('flow-sheet')
    Object.assign(s.style, { top: pct(top, H), height: pct(h, H) })
    await s.decode().catch(() => {})
    stage.append(s); extras.push(s)
    if (how === 'up') {
      if (old) animate(old, [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], { duration: dur(260) })
      if (!reduceMotion) animate(s, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 380, delay: 120 })
      await wait(reduceMotion ? 200 : 500)
    }
    if (old) { old.remove(); extras = extras.filter((o) => o !== old) }
  }
  async function closeOverlays() {
    extras.forEach((o) => animate(o, o.classList.contains('flow-sheet') && !reduceMotion
      ? [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }]
      : [{ opacity: 1 }, { opacity: 0 }], { duration: dur(320) }))
    await wait(dur(320))
    extras.forEach((o) => o.remove()); extras = []
  }

  // mobile-style touch indicator: a soft disc that presses in and fades out
  async function tap(x, y) {
    const t = document.createElement('span'); t.className = 'flow-tap'
    Object.assign(t.style, { left: pct(x, W), top: pct(y, H) })
    stage.append(t)
    animate(t, [
      { opacity: 0, transform: 'translate(-50%,-50%) scale(1.35)' },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.35 },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(0.9)', offset: 0.7 },
      { opacity: 0, transform: 'translate(-50%,-50%) scale(1.15)' },
    ], { duration: 560, easing: 'ease-out' })
    await wait(260)          // the "press": the screen reacts here
    wait(400).then(() => t.remove())
  }

  // ── the script (follows the original walkthrough video) ──
  const CHIP = (col, row) => [col ? 203 : 24, 274 + row * 68, 166, 56]
  const TILE = (col, row) => [col ? 203 : 24, 274 + row * 133, 166, 120]
  const center = ([x, y, w, h]) => [x + w / 2, y + h / 2]
  const NEXT = [343, 778]

  async function run() {
    for (;;) {
      await screen('title', base ? 'fade' : 'none')
      await wait(1600)
      await tap(196, 729); await wait(200)                 // Get Started
      await screen('home-noplan')
      await wait(1500)
      await tap(113, 385); await wait(200)                  // Count me in
      await screen('time')
      await wait(700)
      for (const c of [CHIP(1, 0), CHIP(0, 1), CHIP(1, 1)]) { // 6:30, 7:00, 7:30
        await tap(...center(c)); mark(...c); await wait(450)
      }
      await state('time-selected'); await wait(350)
      await tap(...NEXT); await wait(150)
      await screen('where'); await wait(700)
      await tap(196, 304); await state('where-selected'); await wait(600)   // Restaurant
      await tap(...NEXT); await wait(150)
      await screen('budget'); await wait(700)
      await tap(196, 394); await state('budget-selected'); await wait(600)  // $15 – $30
      await tap(...NEXT); await wait(150)
      await screen('food'); await wait(700)
      for (const t of [TILE(1, 0), TILE(1, 1)]) {          // Vietnamese, Japanese
        await tap(...center(t)); mark(...t, 20, 'tile'); if (extras.length === 1) enableNext(); await wait(500)
      }
      await tap(...NEXT); await wait(150)
      await screen('home-waiting', 'fade'); await wait(2400)  // waiting on the group
      await screen('recommendation', 'fade'); await wait(2000)
      await tap(196, 659); await wait(150)                  // Count Me In
      await screen('youre-in'); await wait(1300)
      await tap(196, 327)                                    // Suggest a spot
      await sheet('sheet-spot', 291, 561); await wait(900)
      await tap(196, 502); await swapSheet('sheet-tonchin', 291, 561); await wait(800)   // Tonchin
      await tap(196, 715)                                    // Suggest Tonchin
      await swapSheet('sheet-sent', 409, 443, 'up'); await wait(1500)
      await tap(196, 715); await closeOverlays(); await wait(600)           // Got it
      await tap(196, 451); await wait(150)                  // Take a Photo
      await screen('photo'); await wait(1000)
      await tap(107, 482); await state('photo-added')       // Take photo
      await wait(2600)
    }
  }

  // preload every screen, then start
  stage.style.setProperty('--u', '1px')
  new ResizeObserver(([e]) => stage.style.setProperty('--u', `${e.contentRect.width / W}px`)).observe(stage)
  Promise.all(SCREENS.map((n) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = SRC(n) })))
    .then(() => { root.classList.add('is-ready'); run() })
  sync()
}

document.querySelectorAll('[data-flow]').forEach(mountFlow)

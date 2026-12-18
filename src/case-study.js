// Case study pages: highlight the section you're reading in the "On this page" list.
// The current section is the last one whose top has passed 30% down the viewport; at the very
// bottom of the page the last section wins, since a short final section may never get that high.
const links = [...document.querySelectorAll('.cs-toc a')]
const sections = links.map((a) => document.getElementById(a.hash.slice(1)))
let ticking = false
function update() {
  ticking = false
  const line = innerHeight * 0.3
  let i = 0
  sections.forEach((s, j) => { if (s && s.getBoundingClientRect().top <= line) i = j })
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = sections.length - 1
  links.forEach((a, j) => a.classList.toggle('is-current', j === i))
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }, { passive: true })
addEventListener('resize', update)
update()

// After | Before switches (ConsumerDirect): arrow keys move between the two tabs
document.querySelectorAll('.cd-ab').forEach((box) => {
  const tabs = [...box.querySelectorAll('[role="tab"]')]
  const select = (tab) => tabs.forEach((t) => {
    const on = t === tab
    t.setAttribute('aria-selected', on)
    t.tabIndex = on ? 0 : -1
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on
  })
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t))
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
      select(next)
      next.focus()
    })
  })
})

// Back button: returns to the page the visitor came from. Its link to the Work page is the fallback
// when there is none (a typed address, or a case study opened in a new tab).
const plainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
document.querySelector('.nav-back')?.addEventListener('click', (e) => {
  if (!plainClick(e) || !document.referrer || history.length < 2) return
  e.preventDefault()
  history.back()
})
// Section links replace the history entry, so going back leaves the page instead of changing section
links.forEach((a) => a.addEventListener('click', (e) => {
  if (!plainClick(e)) return
  e.preventDefault()
  location.replace(a.hash)
}))

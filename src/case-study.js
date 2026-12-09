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

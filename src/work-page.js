// Work page: every case study as its own pixel window, side by side.
import { PROJECTS } from './projects.js'

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const grid = document.querySelector('.case-grid')

grid.innerHTML = PROJECTS.map((p, i) => {
  const n = String(i + 1).padStart(2, '0')
  const media = p.video
    ? `<video class="case-video" src="${import.meta.env.BASE_URL}${p.video}" muted loop playsinline ${reduceMotion ? 'controls' : 'autoplay'} preload="metadata" aria-label="${p.title} case study preview"></video>`
    : `<span class="case-soon">case study coming soon</span>`
  const title = p.href ? `<a href="${p.href}">${p.blurb}</a>` : p.blurb
  return `
  <li class="case" style="--video-bg:${p.videoBg || '#1E1E22'}">
    <div class="case-titlebar">
      <span class="case-num">${n}</span>
      <span class="work-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    </div>
    <div class="case-stage">${media}</div>
    <div class="case-body">
      <p class="case-name">${p.title}</p>
      <h2 class="case-title">${title}</h2>
      ${p.meta ? `<p class="case-meta">${p.meta}</p>` : ''}
    </div>
  </li>`
}).join('')

// Only play the videos that are on screen.
if (!reduceMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause()
  }), { threshold: 0.25 })
  grid.querySelectorAll('.case-video').forEach((v) => io.observe(v))
}

import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css                    */import{t as e}from"./projects-B6V5SN7o.js";var t=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,n=document.querySelector(`.case-grid`);if(n.innerHTML=e.map(e=>{let n=e.video?`<video class="case-video" src="/${e.video}" muted loop playsinline ${t?`controls`:`autoplay`} preload="metadata" aria-label="${e.title} case study preview"></video>`:`<span class="case-soon">case study coming soon</span>`,r=e.href?`<a href="${e.href}">${e.blurb}</a>`:e.blurb;return`
  <li class="case" style="--video-bg:${e.videoBg||`#1E1E22`}">
    <div class="case-titlebar">
      <span class="work-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    </div>
    <div class="case-stage">${n}</div>
    <div class="case-body">
      <p class="case-name">${e.title}</p>
      <h2 class="case-title">${r}</h2>
      ${e.meta?`<p class="case-meta">${e.meta}</p>`:``}
    </div>
  </li>`}).join(``),!t&&`IntersectionObserver`in window){let e=new IntersectionObserver(e=>e.forEach(e=>{e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()}),{threshold:.25});n.querySelectorAll(`.case-video`).forEach(t=>e.observe(t))}
# Eric Khuu — Product Design Portfolio

Built with [Vite](https://vite.dev). Live at https://erickhuu02.github.io

**Publish:** `npm run deploy` builds the site and pushes it to the `gh-pages` branch, which GitHub Pages serves.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5174 with hot reload
```

`npm run build` writes the production site to `dist/`; `npm run preview` serves that build.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Homepage: café hero (inline pixel SVG), tracker dialog, Selected work section |
| `src/cafe-hero.css` / `src/cafe-hero.js` | Hero layout and the caffeine tracker behind the café window |
| `src/cafe-anim.css` | The pixel scene's animations |
| `src/work.js` / `src/work.css` | "Selected work" card. Edit `PROJECTS` in `work.js` to add a case study (an `href` adds a "View case study" link) |

New pages: create `something.html` at the root and add it to `build.rollupOptions.input` in `vite.config.js`.

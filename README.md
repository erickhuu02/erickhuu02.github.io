# Eric Khuu — Product Design Portfolio

Built with [Vite](https://vite.dev) + React, deployed to GitHub Pages on every push to `main`.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5174 with hot reload
```

`npm run build` writes the production site to `dist/`; `npm run preview` serves that build.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Homepage (plain HTML + CSS) |
| `src/` | React components, when you add some |

New pages: create `something.html` at the root and add it to `build.rollupOptions.input` in `vite.config.js`.

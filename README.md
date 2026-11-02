# CONWEB — 병·의원 개원 컨설팅 frontend MVP

Korean-language demo site with illustrative content and an in-memory inquiry form. Form entries are neither transmitted nor persisted; use sample values. Reviews and program details are examples, not claims about actual clients or outcomes.

Includes eight home sections, three consulting programs, policy pages, local medical photography, four demo trust metrics, an illustrative consultant profile, case-study reviews, three responsive infographics with restrained Solar line icons, horizontally scrollable reviews with 5-second autoplay, and scroll-triggered text/card/photo/connector animations. Review autoplay pauses for hover, carousel focus and manual interaction, and suspends for hidden tabs, reduced motion and print. Reviews support touch/trackpad scrolling, previous/next buttons and keyboard navigation. Motion respects reduced-motion changes and print, with visible content when browser animation support is unavailable. Terra and Luna implemented the frontend; Claude independently reviews implementation checkpoints.

## Local development

Requires Node.js ^22.12.0, ^24.0.0, or >=26.0.0.

```sh
npm install
npm run dev
npm test -- --run
npm run typecheck
npm run build
npx vite preview --host 127.0.0.1 --port 4173
```

The production output is in `dist`. Images and fonts are served locally from `public`; licensing and sources are documented in `docs/ASSETS.md`. Conweb Sans is a subset, with system fallback for missing characters. Header and footer share an inline CONWEB SVG wordmark; `scripts/build_brand_logos.py` regenerates the font-outlined light/dark logo exports. Browser icons are exported separately in SVG, PNG, ICO and Apple touch PNG formats.

Design tokens, responsive layouts and interaction rules: [DESIGN.md](DESIGN.md). Editable design source is the React/CSS implementation and that specification; no separate Figma file is included. Verification and current counts: [docs/qa.md](docs/qa.md), including production-browser evidence and limitations. Checkpoint history: [docs/implementation.md](docs/implementation.md).

Stage hosting and deployment evidence: [docs/deployment.md](docs/deployment.md).

## Before launch

Replace example copy, reviews and program data in `src/content/site.ts` with verified content, and review both policy drafts with appropriate advisers. A production inquiry API, privacy and security design, and hosting are separate follow-up work. `public/_redirects` provides the client-side route fallback for compatible hosts; other static hosts must configure an equivalent rewrite to `index.html`.

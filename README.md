# CONWEB frontend MVP

Korean-language demo site with illustrative content and an in-memory inquiry form. Form entries are neither transmitted nor persisted; use sample values. Reviews and program details are examples, not claims about actual clients or outcomes.

## Local development

Requires Node.js ^22.12.0, ^24.0.0, or >=26.0.0.

```sh
npm install
npm run dev
npm test -- --run
npm run typecheck
npm run build
```

The production output is in `dist`. Hero images and fonts are served locally from `public`; licensing and sources are documented in `docs/ASSETS.md`. Conweb Sans is a subset, with system fallback for missing characters.

## Before launch

Replace example copy, reviews and program data in `src/content/site.ts` with verified content, and review both policy drafts with appropriate advisers. A production inquiry API, privacy and security design, and hosting are separate follow-up work. Static hosting must rewrite unknown paths such as `/privacy` and `/terms` to `index.html` for client-side routing.
